const mongoose = require('mongoose');
const Note = require('../models/note.model');
const { isNonEmptyString } = require('../utils/validation');
const { parsePagination } = require('../utils/pagination');

// Pinned first; _id breaks ties so equal values keep a stable order.
const SORT_OPTIONS = {
  newest: { isPinned: -1, createdOn: -1, _id: -1 },
  oldest: { isPinned: -1, createdOn: 1, _id: 1 },
  updated: { isPinned: -1, updatedOn: -1, _id: -1 },
  title: { isPinned: -1, title: 1, _id: 1 },
};
const DEFAULT_SORT = 'newest';
// Compare titles like people do: "apple" next to "Apple", "Note 2" before "Note 10".
const TITLE_COLLATION = { locale: 'en', strength: 2, numericOrdering: true };

function getSortOrder(sort = DEFAULT_SORT) {
  return Object.hasOwn(SORT_OPTIONS, sort) ? SORT_OPTIONS[sort] : null;
}

// Trash lists the most recently deleted notes first, whatever ?sort says.
const TRASH_ORDER = 'trash';

function findSorted(filter, sort) {
  if (sort === TRASH_ORDER) return Note.find(filter).sort({ deletedAt: -1, _id: -1 });
  const query = Note.find(filter).sort(getSortOrder(sort));
  return sort === 'title' ? query.collation(TITLE_COLLATION) : query;
}

async function findPage(filter, sort, { page, limit, skip }) {
  const [notes, total] = await Promise.all([
    findSorted(filter, sort).skip(skip).limit(limit),
    Note.countDocuments(filter),
  ]);
  return { notes, total, page, limit, hasMore: skip + notes.length < total };
}

const SORT_ERROR = `sort must be one of: ${Object.keys(SORT_OPTIONS).join(', ')}`;

// Missing means false; anything but "true" or "false" gives null.
function parseBoolean(value) {
  if (value === undefined || value === 'false') return false;
  if (value === 'true') return true;
  return null;
}

// null also matches notes saved before Trash existed.
const NOT_IN_TRASH = { deletedAt: null };
const IN_TRASH = { deletedAt: { $ne: null } };

// Filtering by userId keeps users out of each other's notes.
function ownNote(req) {
  return { _id: req.params.noteId, userId: req.user.userId, ...NOT_IN_TRASH };
}

// $ne: true, so notes saved before archiving existed still count as active.
function viewFilter({ archived, trashed }) {
  if (trashed) return IN_TRASH;
  return { ...NOT_IN_TRASH, isArchived: archived ? true : { $ne: true } };
}

function parseListQuery(query) {
  const { sort } = query;
  if (!getSortOrder(sort)) return { error: SORT_ERROR };
  const archived = parseBoolean(query.archived);
  if (archived === null) return { error: 'archived must be true or false' };
  const trashed = parseBoolean(query.trashed);
  if (trashed === null) return { error: 'trashed must be true or false' };
  const pagination = parsePagination(query);
  if (pagination.error) return { error: pagination.error };
  return {
    view: viewFilter({ archived, trashed }),
    sort: trashed ? TRASH_ORDER : sort,
    pagination,
  };
}

const ITEMS_SHAPE_ERROR = 'items must be a list of { text, done } objects';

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

// An existing item keeps its _id, so it can still be ticked by id after an edit.
function normalizeItems(items) {
  if (!Array.isArray(items)) return null;
  const valid = items.every(
    (item) =>
      item &&
      typeof item === 'object' &&
      typeof item.text === 'string' &&
      (item.done === undefined || typeof item.done === 'boolean') &&
      (item._id === undefined || mongoose.isValidObjectId(item._id))
  );
  if (!valid) return null;
  return items
    .map(({ _id, text, done = false }) => ({ ...(_id && { _id }), text: text.trim(), done }))
    .filter((item) => item.text);
}

// Escape user input so characters like "." or "(" are matched literally.
function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function handleValidationError(err, res) {
  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors)[0]?.message || 'Invalid note';
    badRequest(res, message);
    return true;
  }
  return false;
}

async function addNote(req, res) {
  const { title, content, tags = [], color, type = 'text', items = [] } = req.body || {};

  if (!isNonEmptyString(title)) return badRequest(res, 'Title is required');
  if (type === 'text' && !isNonEmptyString(content)) return badRequest(res, 'Content is required');

  const cleanTags = normalizeTags(tags);
  if (!cleanTags) return badRequest(res, 'Tags must be an array of strings');
  const cleanItems = normalizeItems(items);
  if (!cleanItems) return badRequest(res, ITEMS_SHAPE_ERROR);

  try {
    const note = await Note.create({
      title,
      type,
      content: type === 'text' ? content : '',
      items: cleanItems,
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
  const { title, content, tags, isPinned, color, type, items } = req.body || {};
  const updates = {};

  if (title !== undefined) {
    if (!isNonEmptyString(title)) return badRequest(res, 'Title cannot be empty');
    updates.title = title;
  }
  if (type !== undefined) updates.type = type; // checked by the schema's enum
  // Converting to a checklist may send empty content; the model clears it anyway.
  if (content !== undefined && type !== 'checklist') {
    if (!isNonEmptyString(content)) return badRequest(res, 'Content cannot be empty');
    updates.content = content;
  }
  if (items !== undefined) {
    const cleanItems = normalizeItems(items);
    if (!cleanItems) return badRequest(res, ITEMS_SHAPE_ERROR);
    updates.items = cleanItems;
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

  const note = await Note.findOne(ownNote(req));
  if (!note) return notFound(res);

  // Load and save (not an update query) so the model validates the whole note.
  note.set(updates);
  try {
    await note.save();
    return res.json({ error: false, note, message: 'Note updated successfully' });
  } catch (err) {
    if (handleValidationError(err, res)) return;
    throw err;
  }
}

async function getAllNotes(req, res) {
  const { error, view, sort, pagination } = parseListQuery(req.query);
  if (error) return badRequest(res, error);

  const result = await findPage({ userId: req.user.userId, ...view }, sort, pagination);
  return res.json({ error: false, ...result, message: 'All notes retrieved successfully' });
}

// Only sets deletedAt, so restoring brings the note back exactly as it was.
async function deleteNote(req, res) {
  const note = await Note.findOneAndUpdate(
    ownNote(req),
    { deletedAt: new Date() },
    { returnDocument: 'after', timestamps: false }
  );
  if (!note) return notFound(res);
  return res.json({ error: false, note, message: 'Note moved to Trash' });
}

async function restoreNote(req, res) {
  const note = await Note.findOneAndUpdate(
    { _id: req.params.noteId, userId: req.user.userId, ...IN_TRASH },
    { deletedAt: null },
    { returnDocument: 'after', timestamps: false }
  );
  if (!note) return notFound(res);
  return res.json({ error: false, note, message: 'Note restored from Trash' });
}

// Only notes already in Trash, so one wrong request can't skip it.
async function deleteNoteForever(req, res) {
  const note = await Note.findOneAndDelete({
    _id: req.params.noteId,
    userId: req.user.userId,
    ...IN_TRASH,
  });
  if (!note) return notFound(res);
  return res.json({ error: false, message: 'Note deleted forever' });
}

async function emptyTrash(req, res) {
  const { deletedCount } = await Note.deleteMany({ userId: req.user.userId, ...IN_TRASH });
  return res.json({ error: false, deletedCount, message: 'Trash emptied' });
}

async function updateNotePinned(req, res) {
  const { isPinned } = req.body || {};
  if (typeof isPinned !== 'boolean') return badRequest(res, 'isPinned must be true or false');

  // Pinning isn't an edit, so updatedOn stays.
  const note = await Note.findOneAndUpdate(
    ownNote(req),
    { isPinned },
    { returnDocument: 'after', timestamps: false }
  );
  if (!note) return notFound(res);
  return res.json({ error: false, note, message: 'Note updated successfully' });
}

async function updateNoteArchived(req, res) {
  const { isArchived } = req.body || {};
  if (typeof isArchived !== 'boolean') return badRequest(res, 'isArchived must be true or false');

  // Archiving unpins too; like pinning, it isn't an edit.
  const updates = isArchived ? { isArchived, isPinned: false } : { isArchived };
  const note = await Note.findOneAndUpdate(
    ownNote(req),
    updates,
    { returnDocument: 'after', timestamps: false }
  );
  if (!note) return notFound(res);
  return res.json({
    error: false,
    note,
    message: isArchived ? 'Note archived' : 'Note restored',
  });
}

// One atomic update, so two quick ticks on different items can't overwrite each other.
async function updateNoteItem(req, res) {
  const { done } = req.body || {};
  if (typeof done !== 'boolean') return badRequest(res, 'done must be true or false');

  const { itemId } = req.params;
  const note = await Note.findOneAndUpdate(
    { ...ownNote(req), 'items._id': itemId },
    { $set: { 'items.$.done': done } },
    { returnDocument: 'after' }
  );
  if (note) return res.json({ error: false, note, message: done ? 'Item done' : 'Item not done' });

  const noteExists = await Note.exists(ownNote(req));
  return res
    .status(404)
    .json({ error: true, message: noteExists ? 'Item not found' : 'Note not found' });
}

async function searchNotes(req, res) {
  const { query } = req.query;
  if (!isNonEmptyString(query)) return badRequest(res, 'Search query is required');
  const { error, view, sort, pagination } = parseListQuery(req.query);
  if (error) return badRequest(res, error);

  const pattern = new RegExp(escapeRegex(query.trim()), 'i');
  const result = await findPage(
    {
      userId: req.user.userId,
      ...view,
      $or: [{ title: pattern }, { content: pattern }, { tags: pattern }, { 'items.text': pattern }],
    },
    sort,
    pagination
  );

  return res.json({
    error: false,
    ...result,
    message: 'Notes matching the search query retrieved',
  });
}

module.exports = {
  updateNoteItem,
  addNote,
  editNote,
  getAllNotes,
  deleteNote,
  restoreNote,
  deleteNoteForever,
  emptyTrash,
  updateNotePinned,
  updateNoteArchived,
  searchNotes,
};
