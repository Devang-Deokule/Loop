const WorkoutSession = require('../models/WorkoutSession');
const User           = require('../models/User');
const { sendPush }   = require('../services/pushService');

// POST /workout/start
const startWorkout = async (req, res, next) => {
  try {
    const { name, forceNew = false } = req.body;

    // Check for existing active session
    const existing = await WorkoutSession.findOne({
      userId: req.user.uid,
      status: 'active',
    });

    if (existing && !forceNew) {
      // Return 409 — let the client decide what to do
      return res.status(409).json({
        error: 'Active session exists',
        sessionId: existing._id,
        message: 'Send forceNew: true to discard it and start fresh',
      });
    }

    if (existing && forceNew) {
      existing.status    = 'completed';
      existing.finishedAt = new Date();
      await existing.save();
    }

    const session = await WorkoutSession.create({
      userId: req.user.uid,
      name: name || 'Workout',
    });

    res.status(201).json(session);
  } catch (err) {
    next(err);
  }
};

// POST /workout/add-exercise
const addExercise = async (req, res, next) => {
  try {
    const { sessionId, exerciseName, targetMuscle } = req.body;

    if (!sessionId || !exerciseName) {
      return res.status(400).json({ error: 'sessionId and exerciseName are required' });
    }

    const session = await WorkoutSession.findOneAndUpdate(
      { _id: sessionId, userId: req.user.uid, status: 'active' },
      { $push: { exercises: { exerciseName, targetMuscle: targetMuscle || '', sets: [] } } },
      { new: true }
    );

    if (!session) return res.status(404).json({ error: 'Active session not found' });

    res.json(session);
  } catch (err) {
    next(err);
  }
};

// POST /workout/add-set
const addSet = async (req, res, next) => {
  try {
    const { sessionId, exerciseId, weight, reps } = req.body;
    // weight and reps validated + coerced by validate middleware

    const session = await WorkoutSession.findOne({
      _id: sessionId,
      userId: req.user.uid, // ownership check
      status: 'active',
    });

    if (!session) return res.status(404).json({ error: 'Active session not found' });

    const exercise = session.exercises.id(exerciseId);
    if (!exercise) return res.status(404).json({ error: 'Exercise not found' });

    exercise.sets.push({
      setNumber: exercise.sets.length + 1,
      weight,
      reps,
      completed: true,
    });

    await session.save();
    res.json(session);
  } catch (err) {
    next(err);
  }
};

// POST /workout/finish
const finishWorkout = async (req, res, next) => {
  try {
    const { sessionId } = req.body;
    if (!sessionId) return res.status(400).json({ error: 'sessionId is required' });

    // Find the session first to validate exercises
    const existing = await WorkoutSession.findOne({
      _id: sessionId,
      userId: req.user.uid, // ownership check
      status: 'active',
    });

    if (!existing) {
      return res.status(404).json({ error: 'Active session not found or not yours' });
    }

    if (existing.exercises.length === 0) {
      return res.status(400).json({ error: 'Add at least one exercise before finishing' });
    }

    const finishedAt = new Date();
    const duration   = Math.round((finishedAt - existing.startedAt) / 60000);

    existing.status     = 'completed';
    existing.finishedAt = finishedAt;
    existing.duration   = duration;
    await existing.save();

    // Send push notification
    const dbUser = await User.findOne({ firebaseUid: req.user.uid });
    if (dbUser?.expoPushToken) {
      await sendPush(
        dbUser.expoPushToken,
        '💪 Workout done!',
        `${existing.name} logged — ${duration} min. Great work.`
      );
    }

    res.json({ message: 'Workout saved', session: existing });
  } catch (err) {
    next(err);
  }
};

// GET /workout/history?page=1&limit=20
const getHistory = async (req, res, next) => {
  try {
    const page  = Math.max(1, parseInt(req.query.page)  || 1);
    const limit = Math.min(50, parseInt(req.query.limit) || 20);
    const skip  = (page - 1) * limit;

    const [sessions, total] = await Promise.all([
      WorkoutSession.find({ userId: req.user.uid, status: 'completed' })
        .sort({ finishedAt: -1 })
        .skip(skip)
        .limit(limit),
      WorkoutSession.countDocuments({ userId: req.user.uid, status: 'completed' }),
    ]);

    res.json({
      sessions,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (err) {
    next(err);
  }
};

// GET /workout/active
const getActiveSession = async (req, res, next) => {
  try {
    const session = await WorkoutSession.findOne({
      userId: req.user.uid,
      status: 'active',
    });
    res.json(session || null);
  } catch (err) {
    next(err);
  }
};

module.exports = { startWorkout, addExercise, addSet, finishWorkout, getHistory, getActiveSession };
