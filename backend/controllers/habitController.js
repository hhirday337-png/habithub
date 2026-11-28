const Habit = require('../models/Habit');
const CheckIn = require('../models/CheckIn');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { todayDate, toDateKey } = require('../utils/dates');
const { calculateStreaks } = require('../utils/streak');

// Sirf logged-in user ki apni habit (dusre ki habit => 404)
const findOwnHabit = async (id, userId) => {
  const habit = await Habit.findOne({ _id: id, user: userId });
  if (!habit) throw new ApiError(404, 'Habit nahi mili');
  return habit;
};

// GET /api/habits  -> habits + currentStreak, longestStreak, checkedToday
const listHabits = asyncHandler(async (req, res) => {
  const habits = await Habit.find({ user: req.user._id }).sort({ createdAt: -1 });
  const checkIns = await CheckIn.find({ habit: { $in: habits.map((h) => h._id) } })
    .select('habit date')
    .lean();

  const byHabit = new Map();
  checkIns.forEach((c) => {
    const key = String(c.habit);
    if (!byHabit.has(key)) byHabit.set(key, []);
    byHabit.get(key).push(c);
  });

  const today = todayDate();
  const todayKey = toDateKey(today);

  const data = habits.map((h) => {
    const mine = byHabit.get(String(h._id)) || [];
    const todays = mine.find((c) => toDateKey(c.date) === todayKey);
    const streaks = calculateStreaks(h, mine.map((c) => c.date), today);
    return {
      ...h.toObject(),
      ...streaks,
      totalCheckIns: mine.length,
      checkedToday: Boolean(todays),
      todayCheckInId: todays ? todays._id : null,
    };
  });

  res.json({ success: true, count: data.length, data });
});

// POST /api/habits
const createHabit = asyncHandler(async (req, res) => {
  const { title, description, frequency, target } = req.body;
  const habit = await Habit.create({ user: req.user._id, title, description, frequency, target });
  res.status(201).json({ success: true, data: habit });
});

// GET /api/habits/:id
const getHabit = asyncHandler(async (req, res) => {
  const habit = await findOwnHabit(req.params.id, req.user._id);
  res.json({ success: true, data: habit });
});

// PUT /api/habits/:id
const updateHabit = asyncHandler(async (req, res) => {
  const habit = await findOwnHabit(req.params.id, req.user._id);
  ['title', 'description', 'frequency', 'target', 'isActive'].forEach((field) => {
    if (req.body[field] !== undefined) habit[field] = req.body[field];
  });
  await habit.save(); // validators yahan bhi chalte hain
  res.json({ success: true, data: habit });
});

// DELETE /api/habits/:id  (uske saare check-ins bhi hat jaate hain)
const deleteHabit = asyncHandler(async (req, res) => {
  const habit = await findOwnHabit(req.params.id, req.user._id);
  await CheckIn.deleteMany({ habit: habit._id });
  await habit.deleteOne();
  res.json({ success: true, message: 'Habit delete ho gayi' });
});

// GET /api/habits/:id/checkins
const getHabitCheckIns = asyncHandler(async (req, res) => {
  const habit = await findOwnHabit(req.params.id, req.user._id);
  const checkIns = await CheckIn.find({ habit: habit._id }).sort({ date: -1 }).lean();
  res.json({
    success: true,
    count: checkIns.length,
    data: checkIns.map((c) => ({ _id: c._id, date: toDateKey(c.date) })),
  });
});

// GET /api/habits/:id/streak  -> current + longest streak
const getHabitStreak = asyncHandler(async (req, res) => {
  const habit = await findOwnHabit(req.params.id, req.user._id);
  const checkIns = await CheckIn.find({ habit: habit._id }).select('date').lean();
  const streaks = calculateStreaks(habit, checkIns.map((c) => c.date), todayDate());
  res.json({
    success: true,
    data: { habitId: habit._id, title: habit.title, frequency: habit.frequency, ...streaks },
  });
});

module.exports = {
  listHabits,
  createHabit,
  getHabit,
  updateHabit,
  deleteHabit,
  getHabitCheckIns,
  getHabitStreak,
};
