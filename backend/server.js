require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/db');
const CheckIn = require('./models/CheckIn');

const PORT = process.env.PORT || 5000;

const start = async () => {
  for (const key of ['MONGO_URI', 'JWT_ACCESS_SECRET', 'JWT_REFRESH_SECRET']) {
    if (!process.env[key]) throw new Error(`${key} .env me set nahi hai (.env.example dekhein)`);
  }
  await connectDB();
  await CheckIn.init(); // unique compound index pakka ban jaye
  app.listen(PORT, () => console.log(`Server chal raha hai: http://localhost:${PORT}`));
};

start().catch((err) => {
  console.error('Server start nahi ho paya:', err.message);
  process.exit(1);
});
