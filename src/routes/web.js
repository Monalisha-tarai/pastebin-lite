const express = require('express');
const router = express.Router();
const { viewPasteWeb } = require('../controllers/pasteController');
const { validatePasteId } = require('../middleware/validation');

// Home page 
router.get('/', (req, res) => {
    res.sendFile('index.html', { root: './public' });
});

// View paste
router.get('/p/:id', validatePasteId, viewPasteWeb);

module.exports = router;