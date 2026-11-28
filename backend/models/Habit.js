const mongoose = require('mongoose');

const habitSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User', // relationship: Habit -> User
      required: true,
    },
    title: {
      type: String,
      required: [true, 'Habit ka title zaroori hai'],
      trim: true,
      minlength: [2, 'Title kam se kam 2 characters ka ho'],
      maxlength: [80, 'Title 80 characters se zyada nahi ho sakta'],
    },
    description: { type: String, trim: true, maxlength: 300, default: '' },
    frequency: {
      type: String,
      enum: { values: ['daily', 'weekly'], message: 'Frequency daily ya weekly honi chahiye' },
      default: 'daily',
    },
    // Ek hafte me kitne din ye habit karni hai (1-7).
    // daily habit me hamesha 7 (har din), weekly me user ka chuna hua number.
    target: {
      type: Number,
      min: [1, 'Target kam se kam 1 ho'],
      max: [7, 'Target 7 se zyada nahi ho sakta'],
      default: 7,
    },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

habitSchema.pre('validate', function setDailyTarget() {
  if (this.frequency === 'daily') this.target = 7;
});

// User ki habits jaldi nikalne ke liye index
habitSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model('Habit', habitSchema);
