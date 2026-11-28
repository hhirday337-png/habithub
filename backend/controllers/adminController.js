const User = require('../models/User');
const Habit = require('../models/Habit');
const CheckIn = require('../models/CheckIn');
const asyncHandler = require('../utils/asyncHandler');
const { todayDate, addDays } = require('../utils/dates');

// GET /api/admin/activity  (sirf admin)
// Har user ke total habits, total check-ins aur last check-in date + overall totals
const getActivity = asyncHandler(async (req, res) => {
  const users = await User.aggregate([
    {
      $lookup: {
        from: 'habits',
        let: { uid: '$_id' },
        pipeline: [
          { $match: { $expr: { $eq: ['$user', '$$uid'] } } },
          { $count: 'n' },
        ],
        as: 'habitCount',
      },
    },
    {
      $lookup: {
        from: 'checkins',
        let: { uid: '$_id' },
        pipeline: [
          { $match: { $expr: { $eq: ['$user', '$$uid'] } } },
          { $group: { _id: null, n: { $sum: 1 }, last: { $max: '$date' } } },
        ],
        as: 'checkInStats',
      },
    },
    {
      $project: {
        _id: 0,
        userId: '$_id',
        name: 1,
        email: 1,
        role: 1,
        joinedAt: '$createdAt',
        totalHabits: { $ifNull: [{ $arrayElemAt: ['$habitCount.n', 0] }, 0] },
        totalCheckIns: { $ifNull: [{ $arrayElemAt: ['$checkInStats.n', 0] }, 0] },
        lastCheckIn: { $arrayElemAt: ['$checkInStats.last', 0] },
      },
    },
    { $sort: { totalCheckIns: -1, name: 1 } },
  ]);

  const weekAgo = addDays(todayDate(), -6);
  const [totalUsers, totalHabits, totalCheckIns, checkInsLast7Days] = await Promise.all([
    User.countDocuments(),
    Habit.countDocuments(),
    CheckIn.countDocuments(),
    CheckIn.countDocuments({ date: { $gte: weekAgo } }),
  ]);

  res.json({
    success: true,
    totals: { totalUsers, totalHabits, totalCheckIns, checkInsLast7Days },
    users,
  });
});

module.exports = { getActivity };
