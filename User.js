const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
  },
  password: {
    type: String,
    required: true,
  },
  // --- EXPANDED USER INFORMATION ---
  age: {
    type: Number,
  },
  gender: {
    type: String,
    default: 'Prefer not to say', // Add a default value
  },
  primaryConcerns: {
    type: [String], // This will be an array of strings, e.g., ["Anxiety", "Stress"]
    default: [],
  },
  therapyStatus: {
    type: String,
    default: 'Not Specified',
  },
  goals: {
    type: String, // A free-text field for user's goals
    default: '',
  },
  // --- We no longer need 'reasonForVisit' ---
}, {
  timestamps: true,
});

const User = mongoose.model('User', UserSchema);

module.exports = User;