const crypto = require('crypto');
const Note = require('../models/note.model');
const { noteText } = require('./note-text');

// If the model or the note's text changes, the stored embedding is out of date.
function embeddingKey(note, model) {
  return crypto.createHash('sha256').update(`${model}\n${noteText(note)}`).digest('hex');
}

// Runs when the AI is used, not on save, so saving never waits for the provider.
async function ensureEmbeddings(notes, { embedder, embeddingModel }) {
  const stale = notes.filter((note) => note.embeddingKey !== embeddingKey(note, embeddingModel));
  if (stale.length === 0) return notes;

  const vectors = await embedder.embed(stale.map(noteText), 'document');
  stale.forEach((note, i) => {
    note.embedding = vectors[i];
    note.embeddingKey = embeddingKey(note, embeddingModel);
  });
  // Making an embedding isn't an edit of the note.
  await Note.bulkWrite(
    stale.map((note) => ({
      updateOne: {
        filter: { _id: note._id },
        update: { $set: { embedding: note.embedding, embeddingKey: note.embeddingKey } },
        timestamps: false,
      },
    }))
  );
  return notes;
}

async function notesWithEmbeddings(userId, ai) {
  const notes = await Note.find({ userId, deletedAt: null }).select('+embedding +embeddingKey').lean();
  return ensureEmbeddings(notes, ai);
}

module.exports = { embeddingKey, ensureEmbeddings, notesWithEmbeddings };
