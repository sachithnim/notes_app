const crypto = require('crypto');
const Note = require('../models/note.model');
const { noteText } = require('./note-text');

// A fingerprint of what an embedding was made from: the embedding model and
// the note's text. If either changes, the stored embedding is out of date.
function embeddingKey(note, model) {
  return crypto.createHash('sha256').update(`${model}\n${noteText(note)}`).digest('hex');
}

// Makes sure every note in `notes` has an up-to-date embedding: the ones
// that are new, edited, or made with another model are embedded together
// in one go and saved. Fills in note.embedding and returns the notes.
//
// This runs when the AI is used, not when a note is saved, so saving never
// waits for (or fails because of) the embedding provider.
async function ensureEmbeddings(notes, { embedder, embeddingModel }) {
  const stale = notes.filter((note) => note.embeddingKey !== embeddingKey(note, embeddingModel));
  if (stale.length === 0) return notes;

  const vectors = await embedder.embed(stale.map(noteText), 'document');
  stale.forEach((note, i) => {
    note.embedding = vectors[i];
    note.embeddingKey = embeddingKey(note, embeddingModel);
  });
  // timestamps: false - making an embedding is not an edit of the note.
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

// The user's notes (not in Trash), each with an up-to-date embedding.
async function notesWithEmbeddings(userId, ai) {
  const notes = await Note.find({ userId, deletedAt: null }).select('+embedding +embeddingKey').lean();
  return ensureEmbeddings(notes, ai);
}

module.exports = { embeddingKey, ensureEmbeddings, notesWithEmbeddings };
