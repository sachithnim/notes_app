const mongoose = require('mongoose');

const MAX_TAGS = 20;
// Colour *names*, not hex codes: the frontend decides how each one looks, so a
// dark theme can use different shades without changing stored notes.
const NOTE_COLORS = ['default', 'red', 'orange', 'yellow', 'green', 'blue', 'purple', 'pink'];
// A text note has content; a checklist note has items instead.
const NOTE_TYPES = ['text', 'checklist'];
const MAX_ITEMS = 100;
// How long a deleted note stays in Trash before it is removed for good.
const TRASH_DAYS = 30;

// One line of a checklist. Each gets an _id, so it can be ticked on its own.
const itemSchema = new mongoose.Schema({
  text: { type: String, required: true, trim: true, maxlength: 500 },
  done: { type: Boolean, default: false },
});

const noteSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    type: {
      type: String,
      enum: { values: NOTE_TYPES, message: `type must be one of: ${NOTE_TYPES.join(', ')}` },
      default: 'text',
    },
    // Required for text notes only: see the pre-validate hook below.
    content: { type: String, default: '', maxlength: 20000 },
    items: {
      type: [itemSchema],
      default: [],
      validate: {
        validator: (items) => items.length <= MAX_ITEMS,
        message: `A checklist can have at most ${MAX_ITEMS} items`,
      },
    },
    tags: {
      type: [{ type: String, trim: true, maxlength: 30 }],
      default: [],
      validate: {
        validator: (tags) => tags.length <= MAX_TAGS,
        message: `A note can have at most ${MAX_TAGS} tags`,
      },
    },
    isPinned: { type: Boolean, default: false },
    // Archived notes are hidden from the main list but not deleted.
    isArchived: { type: Boolean, default: false },
    color: {
      type: String,
      enum: { values: NOTE_COLORS, message: `color must be one of: ${NOTE_COLORS.join(', ')}` },
      default: 'default',
    },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    // When the note was moved to Trash; null while it isn't in Trash.
    deletedAt: { type: Date, default: null },
    // The note's meaning as numbers, for "Ask my notes" and related notes
    // (see src/ai/embeddings.js), and a fingerprint of the text and model it
    // was made from, so a changed note gets a new one. select: false keeps
    // both out of every query unless asked for: the app never needs them.
    embedding: { type: [Number], default: undefined, select: false },
    embeddingKey: { type: String, select: false },
  },
  { timestamps: { createdAt: 'createdOn', updatedAt: 'updatedOn' } }
);

// Rules about the whole note, checked on every save. (Field validators only
// run for fields that changed, so they'd miss e.g. switching to "text"
// without content.) The other type's field is emptied, so a converted note
// doesn't keep hidden leftovers.
noteSchema.pre('validate', function checkType() {
  if (this.type === 'checklist') {
    this.content = '';
    if (this.items.length === 0) this.invalidate('items', 'A checklist needs at least one item');
  } else {
    this.items = [];
    if (!this.content?.trim()) this.invalidate('content', 'Content is required');
  }
});

// Matches the default list order (pinned first, then newest), so a page of
// notes is read from the index instead of sorting all the user's notes in
// memory. It also starts with userId, so it serves every "this user's notes"
// query and replaces the old single userId index.
// _id is last because the sort uses it as a tie-breaker; without it MongoDB
// still has to sort in memory.
noteSchema.index({ userId: 1, isPinned: -1, createdOn: -1, _id: -1 });

// A TTL ("time to live") index: MongoDB itself removes a note TRASH_DAYS
// after its deletedAt. Notes with deletedAt null (not in Trash) are never
// removed. The cleanup runs about once a minute, so expect a little delay.
noteSchema.index({ deletedAt: 1 }, { expireAfterSeconds: TRASH_DAYS * 24 * 60 * 60 });

noteSchema.set('toJSON', {
  transform(doc, ret) {
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model('Note', noteSchema);
module.exports.NOTE_COLORS = NOTE_COLORS;
module.exports.NOTE_TYPES = NOTE_TYPES;
module.exports.MAX_ITEMS = MAX_ITEMS;
module.exports.TRASH_DAYS = TRASH_DAYS;
