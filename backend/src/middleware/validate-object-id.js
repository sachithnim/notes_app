const mongoose = require('mongoose');

// Responds 404 for ids that can't exist, instead of letting Mongoose throw a CastError.
function validateObjectId(paramName, message = 'Note not found') {
  return (req, res, next) => {
    if (!mongoose.isValidObjectId(req.params[paramName])) {
      return res.status(404).json({ error: true, message });
    }
    next();
  };
}

module.exports = { validateObjectId };
