const { getAi } = require('../ai');
const { notesWithEmbeddings } = require('../ai/embeddings');
const { mostSimilar } = require('../ai/vectors');
const { noteText } = require('../ai/note-text');

// How many related notes to show, and how alike a note must be to count.
// 0.5 is a starting point: raise it if unrelated notes show up, lower it
// if obviously related ones are missing.
const RELATED_LIMIT = 3;
const RELATED_MIN_SCORE = 0.5;

// "Ask my notes": how many of the closest notes Claude reads, and how alike
// a note must be to the question to be worth sending at all.
const ASK_NOTE_LIMIT = 8;
const ASK_MIN_SCORE = 0.25;
const MAX_QUESTION_LENGTH = 500;
const NOTHING_FOUND = "I couldn't find anything about that in your notes.";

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

// Answers a question from the user's notes. This is "retrieval-augmented
// generation": find the notes closest to the question (retrieval), then
// let Claude write the answer from those notes only (generation).
async function askNotes(req, res) {
  const { question } = req.body || {};
  if (typeof question !== 'string' || !question.trim()) {
    return res.status(400).json({ error: true, message: 'Please type a question' });
  }
  if (question.trim().length > MAX_QUESTION_LENGTH) {
    return res.status(400).json({
      error: true,
      message: `A question can be at most ${MAX_QUESTION_LENGTH} characters`,
    });
  }

  const notes = await notesWithEmbeddings(req.user.userId, req.ai);
  const [questionVector] = await req.ai.embedder.embed([question.trim()], 'query');
  const closest = mostSimilar(questionVector, notes, {
    vectorOf: (n) => n.embedding,
    limit: ASK_NOTE_LIMIT,
    minScore: ASK_MIN_SCORE,
  }).map(({ item }) => item);

  // Nothing related: say so without paying for a call to Claude.
  if (closest.length === 0) return res.json({ error: false, answer: NOTHING_FOUND, notes: [] });

  const { answer, citedIds } = await req.ai.answerer.answer({
    question: question.trim(),
    notes: closest.map((n) => ({ id: String(n._id), title: n.title, text: noteText(n) })),
  });
  const cited = citedIds.map((id) => closest.find((n) => String(n._id) === id));
  return res.json({ error: false, answer, notes: cited.map(publicNote) });
}

module.exports = { aiStatus, relatedNotes, askNotes, publicNote, RELATED_MIN_SCORE };
