const Note = require('../models/note.model');
const { isNonEmptyString } = require('../utils/validation');

// Pinned notes first, newest first within each group.
const SORT_ORDER = { isPinned: -1, createdOn: -1 };

function badRequest(res, message) {
  return res.status(400).json({ error: true, message });
}

function notFound(res) {
  return res.status(404).json({ error: true, message: 'Note not found' });
}

function normalizeTags(tags) {
  if (!Array.isArray(tags)) return null;
  const cleaned = tags.filter((t) => typeof t === 'string').map((t) => t.trim()).filter(Boolean);
  return [...new Set(cleaned)];
}

// Escape user input so characters like "." or "(" are matched literally.
function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Mongoose validation errors (too long, too many tags) become 400s.
function handleValidationError(err, res) {
  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors)[0]?.message || 'Invalid note';
    badRequest(res, message);
    return true;
  }
  return false;
}

async function addNote(req, res) {
  const { title, content, tags = [] } = req.body || {};

  if (!isNonEmptyString(title)) return badRequest(res, 'Title is required');
  if (!isNonEmptyString(content)) return badRequest(res, 'Content is required');

  const cleanTags = normalizeTags(tags);
  if (!cleanTags) return badRequest(res, 'Tags must be an array of strings');

  try {
    const note = await Note.create({ title, content, tags: cleanTags, userId: req.user.userId });
    return res.status(201).json({ error: false, note, message: 'Note added successfully' });
  } catch (err) {
    if (handleValidationError(err, res)) return;
    throw err;
  }
}

async function editNote(req, res) {
  const { title, content, tags, isPinned } = req.body || {};
  const updates = {};

  if (title !== undefined) {
    if (!isNonEmptyString(title)) return badRequest(res, 'Title cannot be empty');
    updates.title = title;
  }
  if (content !== undefined) {
    if (!isNonEmptyString(content)) return badRequest(res, 'Content cannot be empty');
    updates.content = content;
  }
  if (tags !== undefined) {
    const cleanTags = normalizeTags(tags);
    if (!cleanTags) return badRequest(res, 'Tags must be an array of strings');
    updates.tags = cleanTags;
  }
  if (isPinned !== undefined) {
    if (typeof isPinned !== 'boolean') return badRequest(res, 'isPinned must be true or false');
    updates.isPinned = isPinned;
  }

  if (Object.keys(updates).length === 0) return badRequest(res, 'No changes provided');

  try {
    // Filtering by userId means users can never edit someone else's note.
    const note = await Note.findOneAndUpdate(
      { _id: req.params.noteId, userId: req.user.userId },
      updates,
      { returnDocument: 'after', runValidators: true }
    );
    if (!note) return notFound(res);
    return res.json({ error: false, note, message: 'Note updated successfully' });
  } catch (err) {
    if (handleValidationError(err, res)) return;
    throw err;
  }
}

async function getAllNotes(req, res) {
  const notes = await Note.find({ userId: req.user.userId }).sort(SORT_ORDER);
  return res.json({ error: false, notes, message: 'All notes retrieved successfully' });
}

async function deleteNote(req, res) {
  const note = await Note.findOneAndDelete({ _id: req.params.noteId, userId: req.user.userId });
  if (!note) return notFound(res);
  return res.json({ error: false, message: 'Note deleted successfully' });
}

async function updateNotePinned(req, res) {
  const { isPinned } = req.body || {};
  if (typeof isPinned !== 'boolean') return badRequest(res, 'isPinned must be true or false');

  // timestamps: false keeps updatedOn as is: pinning is not an edit of the note,
  // so it shouldn't show up as "Edited just now".
  const note = await Note.findOneAndUpdate(
    { _id: req.params.noteId, userId: req.user.userId },
    { isPinned },
    { returnDocument: 'after', timestamps: false }
  );
  if (!note) return notFound(res);
  return res.json({ error: false, note, message: 'Note updated successfully' });
}

async function searchNotes(req, res) {
  const { query } = req.query;
  if (!isNonEmptyString(query)) return badRequest(res, 'Search query is required');

  const pattern = new RegExp(escapeRegex(query.trim()), 'i');
  const notes = await Note.find({
    userId: req.user.userId,
    $or: [{ title: pattern }, { content: pattern }, { tags: pattern }],
  }).sort(SORT_ORDER);

  return res.json({ error: false, notes, message: 'Notes matching the search query retrieved' });
}

module.exports = { addNote, editNote, getAllNotes, deleteNote, updateNotePinned, searchNotes };
