const mongoose = require('mongoose');

// Responds 404 for ids that can't exist, instead of letting Mongoose throw a CastError.
function validateObjectId(paramName) {
  return (req, res, next) => {
    if (!mongoose.isValidObjectId(req.params[paramName])) {
      return res.status(404).json({ error: true, message: 'Note not found' });
    }
    next();
  };
}

module.exports = { validateObjectId };
