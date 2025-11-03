const express = require('express');
const router = express.Router();
const historyController = require('../controllers/historyController');

// Get paginated history
router.get('/', historyController.getHistory);

// Get specific diagnosis
router.get('/:id', historyController.getDiagnosisById);

// Get notes for a diagnosis
router.get('/:id/notes', historyController.getDiagnosisNotes);

// Add a note to a diagnosis
router.post('/:id/notes', historyController.addDiagnosisNote);

// Delete a note
router.delete('/:id/notes/:noteId', historyController.deleteDiagnosisNote);

module.exports = router;