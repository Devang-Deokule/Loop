const router = require('express').Router();
const auth   = require('../middleware/auth');
const { scanFood } = require('../controllers/ocrController');

// Rate limiting for this route is applied in app.js (tighter limit)
router.post('/scan', auth, scanFood);

module.exports = router;
