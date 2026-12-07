const Note = require('../models/note.model');
const { isNonEmptyString } = require('../utils/validation');

// Pinned notes always come first; `sort` orders the notes within each group.
// _id is the last tie-breaker so notes with equal values keep a stable order.
const SORT_OPTIONS = {
  newest: { isPinned: -1, createdOn: -1, _id: -1 },
  oldest: { isPinned: -1, createdOn: 1, _id: 1 },
  updated: { isPinned: -1, updatedOn: -1, _id: -1 },
  title: { isPinned: -1, title: 1, _id: 1 },
};
const DEFAULT_SORT = 'newest';
// Compare titles like people do: "apple" next to "Apple", "Note 2" before "Note 10".
const TITLE_COLLATION = { locale: 'en', strength: 2, numericOrdering: true };

// Returns the Mongo sort for ?sort=..., or null for an unknown value.
function getSortOrder(sort = DEFAULT_SORT) {
  return Object.hasOwn(SORT_OPTIONS, sort) ? SORT_OPTIONS[sort] : null;
}

function findSorted(filter, sort) {
  const query = Note.find(filter).sort(getSortOrder(sort));
  return sort === 'title' ? query.collation(TITLE_COLLATION) : query;
}

const SORT_ERROR = `sort must be one of: ${Object.keys(SORT_OPTIONS).join(', ')}`;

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
  const { title, content, tags = [], color } = req.body || {};

  if (!isNonEmptyString(title)) return badRequest(res, 'Title is required');
  if (!isNonEmptyString(content)) return badRequest(res, 'Content is required');

  const cleanTags = normalizeTags(tags);
  if (!cleanTags) return badRequest(res, 'Tags must be an array of strings');

  try {
    const note = await Note.create({
      title,
      content,
      tags: cleanTags,
      color,
      userId: req.user.userId,
    });
    return res.status(201).json({ error: false, note, message: 'Note added successfully' });
  } catch (err) {
    if (handleValidationError(err, res)) return;
    throw err;
  }
}

async function editNote(req, res) {
  const { title, content, tags, isPinned, color } = req.body || {};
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

  if (color !== undefined) updates.color = color; // checked by the schema's enum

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
  const { sort } = req.query;
  if (!getSortOrder(sort)) return badRequest(res, SORT_ERROR);

  const notes = await findSorted({ userId: req.user.userId }, sort);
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
  const { query, sort } = req.query;
  if (!isNonEmptyString(query)) return badRequest(res, 'Search query is required');
  if (!getSortOrder(sort)) return badRequest(res, SORT_ERROR);

  const pattern = new RegExp(escapeRegex(query.trim()), 'i');
  const notes = await findSorted(
    {
      userId: req.user.userId,
      $or: [{ title: pattern }, { content: pattern }, { tags: pattern }],
    },
    sort
  );

  return res.json({ error: false, notes, message: 'Notes matching the search query retrieved' });
}

module.exports = { addNote, editNote, getAllNotes, deleteNote, updateNotePinned, searchNotes };
