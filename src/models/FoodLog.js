const mongoose = require('mongoose');

const foodItemSchema = new mongoose.Schema({
  name:     { type: String, required: true },
  calories: { type: Number, required: true, min: 0 },
  protein:  { type: Number, required: true, min: 0 },
  meal:     { type: String, enum: ['breakfast', 'lunch', 'dinner', 'snack'], required: true },
  addedAt:  { type: Date, default: Date.now },
});

// One document = one day per user
const foodLogSchema = new mongoose.Schema({
  userId: { type: String, required: true }, // Firebase UID
  date:   { type: String, required: true }, // "YYYY-MM-DD"
  items:  [foodItemSchema],
}, { timestamps: true });

// Enforce one log per user per day
foodLogSchema.index({ userId: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('FoodLog', foodLogSchema);
