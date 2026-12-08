const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { MAX_NAME_LENGTH } = require('../utils/validation');

const SALT_ROUNDS = 10;

const userSchema = new mongoose.Schema({
  fullName: { type: String, required: true, trim: true, maxlength: MAX_NAME_LENGTH },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },
  // select: false keeps the hash out of query results unless explicitly requested.
  password: { type: String, required: true, select: false },
  // Every login token carries the version it was issued with. Raising this
  // number ends all existing sessions (password change, "log out everywhere").
  tokenVersion: { type: Number, default: 0, select: false },
  // Date.now (not Date.now()) so the default is computed for each new document.
  createdOn: { type: Date, default: Date.now },
});

userSchema.pre('save', async function hashPassword() {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, SALT_ROUNDS);
});

userSchema.methods.comparePassword = function comparePassword(candidate) {
  return bcrypt.compare(candidate, this.password);
};

userSchema.set('toJSON', {
  transform(doc, ret) {
    delete ret.password;
    delete ret.tokenVersion;
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model('User', userSchema);
