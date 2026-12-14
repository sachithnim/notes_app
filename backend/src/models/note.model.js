const mongoose = require('mongoose');

const MAX_TAGS = 20;
// Colour names, not hex codes: the frontend picks the shades for each theme.
const NOTE_COLORS = ['default', 'red', 'orange', 'yellow', 'green', 'blue', 'purple', 'pink'];
const NOTE_TYPES = ['text', 'checklist'];
const MAX_ITEMS = 100;
const TRASH_DAYS = 30;

// Each item gets an _id, so it can be ticked on its own.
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
    isArchived: { type: Boolean, default: false },
    color: {
      type: String,
      enum: { values: NOTE_COLORS, message: `color must be one of: ${NOTE_COLORS.join(', ')}` },
      default: 'default',
    },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    deletedAt: { type: Date, default: null },
    // For the AI features (src/ai/embeddings.js); select: false keeps them out of normal queries.
    embedding: { type: [Number], default: undefined, select: false },
    embeddingKey: { type: String, select: false },
  },
  { timestamps: { createdAt: 'createdOn', updatedAt: 'updatedOn' } }
);

// Field validators only run for changed fields, so whole-note rules go here.
noteSchema.pre('validate', function checkType() {
  if (this.type === 'checklist') {
    this.content = '';
    if (this.items.length === 0) this.invalidate('items', 'A checklist needs at least one item');
  } else {
    this.items = [];
    if (!this.content?.trim()) this.invalidate('content', 'Content is required');
  }
});

// Matches the default list order, so a page is read from the index, not sorted in memory.
noteSchema.index({ userId: 1, isPinned: -1, createdOn: -1, _id: -1 });

// TTL index: MongoDB removes a note TRASH_DAYS after deletedAt (checked about once a minute).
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
