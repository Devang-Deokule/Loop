const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  firebaseUid:   { type: String, required: true, unique: true },
  name:          { type: String, required: true },
  email:         { type: String, required: true, unique: true },
  goals: {
    calories: { type: Number, default: 2000 },
    protein:  { type: Number, default: 150 },
  },
  expoPushToken: { type: String, default: null },
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
