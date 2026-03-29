const mongoose = require('mongoose');

const setSchema = new mongoose.Schema({
  setNumber: { type: Number, required: true },
  weight:    { type: Number, required: true, min: 0 },  // kg
  reps:      { type: Number, required: true, min: 1 },
  completed: { type: Boolean, default: true },
});

const exerciseLogSchema = new mongoose.Schema({
  exerciseName: { type: String, required: true },
  targetMuscle: { type: String, default: '' },
  sets:         [setSchema],
});

const workoutSessionSchema = new mongoose.Schema({
  userId:     { type: String, required: true },
  name:       { type: String, default: 'Workout' },
  status:     { type: String, enum: ['active', 'completed'], default: 'active' },
  exercises:  [exerciseLogSchema],
  startedAt:  { type: Date, default: Date.now },
  finishedAt: { type: Date, default: null },
  duration:   { type: Number, default: 0 }, // minutes
}, { timestamps: true });

module.exports = mongoose.model('WorkoutSession', workoutSessionSchema);
