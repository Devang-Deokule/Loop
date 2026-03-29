const router   = require('express').Router();
const auth     = require('../middleware/auth');
const validate = require('../middleware/validate');
const { logWeight, getProgress } = require('../controllers/progressController');

router.post('/weight', auth, validate({
  weight: { required: true, type: 'number', min: 20, max: 500 },
}), logWeight);

router.get('/', auth, getProgress);

module.exports = router;
