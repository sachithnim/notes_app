const mongoose = require('mongoose');

const MAX_TAGS = 20;
// Colour *names*, not hex codes: the frontend decides how each one looks, so a
// dark theme can use different shades without changing stored notes.
const NOTE_COLORS = ['default', 'red', 'orange', 'yellow', 'green', 'blue', 'purple', 'pink'];

const noteSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    content: { type: String, required: true, maxlength: 20000 },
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
  },
  { timestamps: { createdAt: 'createdOn', updatedAt: 'updatedOn' } }
);

// Matches the default list order (pinned first, then newest), so a page of
// notes is read from the index instead of sorting all the user's notes in
// memory. It also starts with userId, so it serves every "this user's notes"
// query and replaces the old single userId index.
// _id is last because the sort uses it as a tie-breaker; without it MongoDB
// still has to sort in memory.
noteSchema.index({ userId: 1, isPinned: -1, createdOn: -1, _id: -1 });

noteSchema.set('toJSON', {
  transform(doc, ret) {
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model('Note', noteSchema);
module.exports.NOTE_COLORS = NOTE_COLORS;
