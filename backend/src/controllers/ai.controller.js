const { getAi } = require('../ai');
const { notesWithEmbeddings } = require('../ai/embeddings');
const { mostSimilar } = require('../ai/vectors');

// How many related notes to show, and how alike a note must be to count.
// 0.5 is a starting point: raise it if unrelated notes show up, lower it
// if obviously related ones are missing.
const RELATED_LIMIT = 3;
const RELATED_MIN_SCORE = 0.5;

// A note as the app gets it: without the embedding fields.
function publicNote(note) {
  const copy = { ...note };
  delete copy.embedding;
  delete copy.embeddingKey;
  delete copy.__v;
  return copy;
}

// Whether this server has AI set up, so the app knows to show its buttons.
function aiStatus(req, res) {
  return res.json({ error: false, enabled: getAi() !== null });
}

// The notes whose meaning is closest to this one (not in Trash).
async function relatedNotes(req, res) {
  const notes = await notesWithEmbeddings(req.user.userId, req.ai);
  const note = notes.find((n) => n._id.equals(req.params.noteId));
  if (!note) return res.status(404).json({ error: true, message: 'Note not found' });

  const related = mostSimilar(
    note.embedding,
    notes.filter((n) => n !== note),
    { vectorOf: (n) => n.embedding, limit: RELATED_LIMIT, minScore: RELATED_MIN_SCORE }
  );
  return res.json({ error: false, notes: related.map(({ item }) => publicNote(item)) });
}

module.exports = { aiStatus, relatedNotes, publicNote, RELATED_MIN_SCORE };
