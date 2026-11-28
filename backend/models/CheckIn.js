const mongoose = require('mongoose');

const checkInSchema = new mongoose.Schema(
  {
    habit: { type: mongoose.Schema.Types.ObjectId, ref: 'Habit', required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    // sirf din (UTC midnight) - time hamesha 00:00:00
    date: { type: Date, required: [true, 'Date zaroori hai'] },
  },
  { timestamps: true }
);

// Duplicate prevention: ek habit ka ek din me sirf ek check-in
checkInSchema.index({ habit: 1, date: 1 }, { unique: true });
// Reports aur admin queries ke liye
checkInSchema.index({ user: 1, date: -1 });

module.exports = mongoose.model('CheckIn', checkInSchema);
