const mongoose = require('mongoose');

const weightLogSchema = new mongoose.Schema({
  userId: { type: String, required: true }, // Firebase UID
  weight: { type: Number, required: true, min: 20, max: 500 }, // kg
  date:   { type: String, required: true }, // "YYYY-MM-DD"
}, { timestamps: true });

// One weight entry per user per day
weightLogSchema.index({ userId: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('WeightLog', weightLogSchema);
