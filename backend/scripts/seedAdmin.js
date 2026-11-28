// Usage: npm run seed:admin
// .env ke ADMIN_NAME / ADMIN_EMAIL / ADMIN_PASSWORD se admin user banata hai.
// (Public register se admin nahi ban sakta, isliye ye script chahiye.)
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');

(async () => {
  try {
    await connectDB();
    const email = (process.env.ADMIN_EMAIL || 'admin@habithub.com').toLowerCase();
    const existing = await User.findOne({ email });
    if (existing) {
      existing.role = 'admin';
      await existing.save();
      console.log(`${email} ab admin hai (user pehle se tha).`);
    } else {
      await User.create({
        name: process.env.ADMIN_NAME || 'Admin',
        email,
        password: process.env.ADMIN_PASSWORD || 'Admin@123',
        role: 'admin',
      });
      console.log(`Admin ban gaya: ${email}`);
    }
  } catch (err) {
    console.error('Seed fail:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
})();
