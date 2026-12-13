const mongoose = require('mongoose');
const Note = require('../models/note.model');
const { isNonEmptyString } = require('../utils/validation');
const { parsePagination } = require('../utils/pagination');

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

// Trash lists the most recently deleted notes first, whatever ?sort says.
const TRASH_ORDER = 'trash';

function findSorted(filter, sort) {
  if (sort === TRASH_ORDER) return Note.find(filter).sort({ deletedAt: -1, _id: -1 });
  const query = Note.find(filter).sort(getSortOrder(sort));
  return sort === 'title' ? query.collation(TITLE_COLLATION) : query;
}

// One page of notes, plus the total for the same filter so the app can say
// "20 of 57" and knows whether there is more to load.
async function findPage(filter, sort, { page, limit, skip }) {
  const [notes, total] = await Promise.all([
    findSorted(filter, sort).skip(skip).limit(limit),
    Note.countDocuments(filter),
  ]);
  return { notes, total, page, limit, hasMore: skip + notes.length < total };
}

const SORT_ERROR = `sort must be one of: ${Object.keys(SORT_OPTIONS).join(', ')}`;

// "true" or "false" from the query string; leaving it out means false.
// Returns null for any other value.
function parseBoolean(value) {
  if (value === undefined || value === 'false') return false;
  if (value === 'true') return true;
  return null;
}

// Notes in Trash are left out of everything except the Trash itself.
// null also matches notes saved before Trash existed (no deletedAt at all).
const NOT_IN_TRASH = { deletedAt: null };
const IN_TRASH = { deletedAt: { $ne: null } };

// The note in the URL, if it belongs to the logged-in user and isn't in
// Trash. Filtering by userId means users can never touch someone else's
// note; a note in Trash can't be changed until it is restored.
function ownNote(req) {
  return { _id: req.params.noteId, userId: req.user.userId, ...NOT_IN_TRASH };
}

// Which notes a list shows: ?trashed=true is the Trash (archived or not);
// otherwise ?archived=true is the archive and the default is the main list.
// "$ne: true" instead of "false" so notes saved before archiving existed
// (no isArchived field at all) still count as active.
function viewFilter({ archived, trashed }) {
  if (trashed) return IN_TRASH;
  return { ...NOT_IN_TRASH, isArchived: archived ? true : { $ne: true } };
}

// Reads ?sort, ?archived, ?trashed, ?page and ?limit, shared by the list and
// search routes. Returns { view, sort, pagination }, or { error } with a
// message for the first invalid value.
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

// Checklist items from a request: [{ text, done?, _id? }]. Text is trimmed
// and blank lines dropped; an existing item keeps its _id, so it can still
// be ticked by id after an edit. Returns null if the shape is wrong.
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

  // Load, change, save (not one update query), so the model checks the
  // note as a whole: e.g. a checklist must keep at least one item.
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

// Moves the note to Trash; nothing else about it changes, so restoring
// brings it back exactly as it was (pinned, archived, same edit time).
async function deleteNote(req, res) {
  const note = await Note.findOneAndUpdate(
    ownNote(req),
    { deletedAt: new Date() },
    { returnDocument: 'after', timestamps: false }
  );
  if (!note) return notFound(res);
  return res.json({ error: false, note, message: 'Note moved to Trash' });
}

// Takes a note out of Trash, back to where it was (main list or archive).
async function restoreNote(req, res) {
  const note = await Note.findOneAndUpdate(
    { _id: req.params.noteId, userId: req.user.userId, ...IN_TRASH },
    { deletedAt: null },
    { returnDocument: 'after', timestamps: false }
  );
  if (!note) return notFound(res);
  return res.json({ error: false, note, message: 'Note restored from Trash' });
}

// Removes a note for good. Only notes already in Trash, so a single wrong
// request can't skip the Trash.
async function deleteNoteForever(req, res) {
  const note = await Note.findOneAndDelete({
    _id: req.params.noteId,
    userId: req.user.userId,
    ...IN_TRASH,
  });
  if (!note) return notFound(res);
  return res.json({ error: false, message: 'Note deleted forever' });
}

// Removes every note in the user's Trash for good.
async function emptyTrash(req, res) {
  const { deletedCount } = await Note.deleteMany({ userId: req.user.userId, ...IN_TRASH });
  return res.json({ error: false, deletedCount, message: 'Trash emptied' });
}

async function updateNotePinned(req, res) {
  const { isPinned } = req.body || {};
  if (typeof isPinned !== 'boolean') return badRequest(res, 'isPinned must be true or false');

  // timestamps: false keeps updatedOn as is: pinning is not an edit of the note,
  // so it shouldn't show up as "Edited just now".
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

  // Archiving also unpins: a pinned note hidden in the archive makes no sense.
  // Like pinning, it isn't an edit, so updatedOn stays the same.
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

// Tick or untick one checklist item. One atomic update ($ is the matched
// item), so two quick ticks on different items can't overwrite each other.
// It changes the note's contents, so updatedOn moves ("Edited just now").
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
