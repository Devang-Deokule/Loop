const router   = require('express').Router();
const auth     = require('../middleware/auth');
const validate = require('../middleware/validate');
const {
  startWorkout, addExercise, addSet,
  finishWorkout, getHistory, getActiveSession,
} = require('../controllers/workoutController');

router.post('/start', auth, validate({
  name: { type: 'string' }, // optional
}), startWorkout);

router.post('/add-exercise', auth, addExercise);

router.post('/add-set', auth, validate({
  sessionId:  { required: true, type: 'string' },
  exerciseId: { required: true, type: 'string' },
  weight:     { required: true, type: 'number', min: 0,  max: 1000 },
  reps:       { required: true, type: 'number', min: 1,  max: 200  },
}), addSet);

router.post('/finish', auth, finishWorkout);
router.get('/history', auth, getHistory);
router.get('/active',  auth, getActiveSession);

module.exports = router;
