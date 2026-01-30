const express = require('express');
const router = express.Router();
const { healthCheck } = require('../controllers/healthController');
const { createPaste, getPaste } = require('../controllers/pasteController');
const { validateCreatePaste, validatePasteId } = require('../middleware/validation');

// Health check endpoint
router.get('/healthz', healthCheck);

// Create a new paste
router.post('/pastes', validateCreatePaste, createPaste);

// Get paste by ID
router.get('/pastes/:id', validatePasteId, getPaste);

module.exports = router;