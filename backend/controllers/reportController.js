const Habit = require('../models/Habit');
const CheckIn = require('../models/CheckIn');
const asyncHandler = require('../utils/asyncHandler');
const { todayDate, addDays, toDateKey } = require('../utils/dates');

// Last `days` din (aaj shamil) ki completion report - MongoDB aggregation se
const buildReport = async (userId, days) => {
  const end = todayDate();
  const start = addDays(end, -(days - 1));

  // 1) Habit-wise completion %: Habit -> $lookup (us period ke check-ins ginti) -> % nikalo
  const habits = await Habit.aggregate([
    { $match: { user: userId, isActive: true } },
    {
      $lookup: {
        from: 'checkins',
        let: { habitId: '$_id' },
        pipeline: [
          {
            $match: {
              $expr: {
                $and: [
                  { $eq: ['$habit', '$$habitId'] },
                  { $gte: ['$date', start] },
                  { $lte: ['$date', end] },
                ],
              },
            },
          },
          { $count: 'n' },
        ],
        as: 'counted',
      },
    },
    { $addFields: { completed: { $ifNull: [{ $arrayElemAt: ['$counted.n', 0] }, 0] } } },
    // target = ek hafte ka goal, isko period ke hisaab se scale karte hain
    { $addFields: { expected: { $ceil: { $multiply: ['$target', days / 7] } } } },
    {
      $addFields: {
        completionPercent: {
          $min: [100, { $round: [{ $multiply: [{ $divide: ['$completed', '$expected'] }, 100] }, 0] }],
        },
      },
    },
    {
      $project: {
        _id: 0,
        habitId: '$_id',
        title: 1,
        frequency: 1,
        target: 1,
        completed: 1,
        expected: 1,
        completionPercent: 1,
      },
    },
    { $sort: { completionPercent: -1, title: 1 } },
  ]);

  // 2) Din-wise check-in count: $group by date
  const perDayRaw = await CheckIn.aggregate([
    { $match: { user: userId, date: { $gte: start, $lte: end } } },
    { $group: { _id: '$date', count: { $sum: 1 } } },
    { $sort: { _id: 1 } },
  ]);
  const counts = new Map(perDayRaw.map((d) => [toDateKey(d._id), d.count]));
  const perDay = [];
  for (let i = 0; i < days; i += 1) {
    const key = toDateKey(addDays(start, i));
    perDay.push({ date: key, count: counts.get(key) || 0 });
  }

  const totalCompleted = habits.reduce((s, h) => s + h.completed, 0);
  const totalExpected = habits.reduce((s, h) => s + h.expected, 0);

  return {
    period: { from: toDateKey(start), to: toDateKey(end), days },
    summary: {
      totalHabits: habits.length,
      totalCompleted,
      totalExpected,
      overallPercent: totalExpected ? Math.min(100, Math.round((totalCompleted / totalExpected) * 100)) : 0,
    },
    habits,
    perDay,
  };
};

// GET /api/reports/weekly   (last 7 din)
const weeklyReport = asyncHandler(async (req, res) => {
  res.json({ success: true, type: 'weekly', ...(await buildReport(req.user._id, 7)) });
});

// GET /api/reports/monthly  (last 30 din)
const monthlyReport = asyncHandler(async (req, res) => {
  res.json({ success: true, type: 'monthly', ...(await buildReport(req.user._id, 30)) });
});

module.exports = { weeklyReport, monthlyReport };
