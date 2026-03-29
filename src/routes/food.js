const router   = require('express').Router();
const auth     = require('../middleware/auth');
const validate = require('../middleware/validate');
const { getTodayLog, addFood, deleteFood } = require('../controllers/foodController');

router.get('/today', auth, getTodayLog);

router.post('/add', auth, validate({
  name:     { required: true, type: 'string' },
  calories: { required: true, type: 'number', min: 0, max: 10000 },
  protein:  { required: true, type: 'number', min: 0, max: 1000 },
  meal:     { required: true, enum: ['breakfast', 'lunch', 'dinner', 'snack'] },
}), addFood);

router.delete('/item/:itemId', auth, deleteFood);

module.exports = router;
