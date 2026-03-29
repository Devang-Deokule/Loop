const WeightLog      = require('../models/WeightLog');
const FoodLog        = require('../models/FoodLog');
const WorkoutSession = require('../models/WorkoutSession');

// POST /progress/weight
const logWeight = async (req, res, next) => {
  try {
    const { weight } = req.body;
    // weight validated + coerced by validate middleware

    const today = new Date().toISOString().split('T')[0];

    const log = await WeightLog.findOneAndUpdate(
      { userId: req.user.uid, date: today },
      { weight },
      { new: true, upsert: true }
    );

    res.status(201).json(log);
  } catch (err) {
    next(err);
  }
};

// GET /progress
const getProgress = async (req, res, next) => {
  try {
    const uid = req.user.uid;

    // Last 30 weight entries (oldest first for chart)
    const weights = await WeightLog.find({ userId: uid })
      .sort({ date: 1 })
      .limit(30);

    // Workout count last 7 days
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const workoutCount = await WorkoutSession.countDocuments({
      userId: uid,
      status: 'completed',
      finishedAt: { $gte: sevenDaysAgo },
    });

    // 7-day consistency (which days had food + workout logged)
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      days.push(d.toISOString().split('T')[0]);
    }

    const [foodDays, workoutDays] = await Promise.all([
      FoodLog.find({ userId: uid, date: { $in: days } }).select('date'),
      WorkoutSession.find({
        userId: uid,
        status: 'completed',
        finishedAt: { $gte: sevenDaysAgo },
      }).select('finishedAt'),
    ]);

    const consistency = days.map((day) => ({
      date: day,
      hasFood:    foodDays.some((f) => f.date === day),
      hasWorkout: workoutDays.some(
        (w) => w.finishedAt.toISOString().split('T')[0] === day
      ),
    }));

    res.json({ weights, workoutCount, consistency });
  } catch (err) {
    next(err);
  }
};

module.exports = { logWeight, getProgress };
