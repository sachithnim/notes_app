const mongoose = require('mongoose');

const MAX_TAGS = 20;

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
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  },
  { timestamps: { createdAt: 'createdOn', updatedAt: 'updatedOn' } }
);

noteSchema.set('toJSON', {
  transform(doc, ret) {
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model('Note', noteSchema);
