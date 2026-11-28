const express = require('express');
const {
  listHabits,
  createHabit,
  getHabit,
  updateHabit,
  deleteHabit,
  getHabitCheckIns,
  getHabitStreak,
} = require('../controllers/habitController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect); // is file ke saare routes protected hain

router.route('/').get(listHabits).post(createHabit);
router.route('/:id').get(getHabit).put(updateHabit).delete(deleteHabit);
router.get('/:id/checkins', getHabitCheckIns);
router.get('/:id/streak', getHabitStreak);

module.exports = router;
