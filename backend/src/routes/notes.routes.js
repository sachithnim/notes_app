const express = require('express');
const notes = require('../controllers/notes.controller');
const { authenticateToken } = require('../middleware/auth');
const { validateObjectId } = require('../middleware/validate-object-id');

const router = express.Router();
const withNoteId = [authenticateToken, validateObjectId('noteId')];

router.post('/add-note', authenticateToken, notes.addNote);
router.put('/edit-note/:noteId', withNoteId, notes.editNote);
router.get('/get-all-notes', authenticateToken, notes.getAllNotes);
router.delete('/delete-note/:noteId', withNoteId, notes.deleteNote);
router.put('/restore-note/:noteId', withNoteId, notes.restoreNote);
router.delete('/delete-note-forever/:noteId', withNoteId, notes.deleteNoteForever);
router.delete('/empty-trash', authenticateToken, notes.emptyTrash);
router.put('/update-note-pinned/:noteId', withNoteId, notes.updateNotePinned);
router.put('/update-note-archived/:noteId', withNoteId, notes.updateNoteArchived);
router.put(
  '/update-note-item/:noteId/:itemId',
  withNoteId,
  validateObjectId('itemId', 'Item not found'),
  notes.updateNoteItem
);
router.get('/search-notes', authenticateToken, notes.searchNotes);

module.exports = router;
