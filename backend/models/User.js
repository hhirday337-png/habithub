const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name zaroori hai'],
      trim: true,
      minlength: [2, 'Name kam se kam 2 characters ka ho'],
      maxlength: [50, 'Name 50 characters se zyada nahi ho sakta'],
    },
    email: {
      type: String,
      required: [true, 'Email zaroori hai'],
      unique: true, // unique index
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Sahi email daaliye'],
    },
    password: {
      type: String,
      required: [true, 'Password zaroori hai'],
      minlength: [6, 'Password kam se kam 6 characters ka ho'],
      select: false, // query me by default nahi aata
    },
    role: {
      type: String,
      enum: { values: ['user', 'admin'], message: 'Role sirf user ya admin ho sakta hai' },
      default: 'user',
    },
    // current refresh token ka hash (rotation + logout ke liye)
    refreshTokenHash: { type: String, select: false, default: null },
  },
  { timestamps: true }
);

// Save se pehle password bcrypt se hash
userSchema.pre('save', async function hashPassword() {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 10);
});

userSchema.methods.matchPassword = function matchPassword(plain) {
  return bcrypt.compare(plain, this.password);
};

module.exports = mongoose.model('User', userSchema);
