const router = require('express').Router();
const auth   = require('../middleware/auth');
const { registerUser, updatePushToken } = require('../controllers/userController');

router.post('/register',    auth, registerUser);
router.patch('/push-token', auth, updatePushToken);

module.exports = router;
