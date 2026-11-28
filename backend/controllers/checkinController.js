const Habit = require('../models/Habit');
const CheckIn = require('../models/CheckIn');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { todayDate, parseDateOnly, toDateKey } = require('../utils/dates');
const { calculateStreaks } = require('../utils/streak');

// POST /api/checkins  { habitId, date? }  (date "YYYY-MM-DD", na doge to aaj)
const createCheckIn = asyncHandler(async (req, res) => {
  const { habitId, date } = req.body;
  if (!habitId) throw new ApiError(400, 'habitId zaroori hai');

  const habit = await Habit.findOne({ _id: habitId, user: req.user._id });
  if (!habit) throw new ApiError(404, 'Habit nahi mili');
  if (!habit.isActive) throw new ApiError(400, 'Ye habit inactive hai');

  const today = todayDate();
  let when = today;
  if (date !== undefined) {
    when = parseDateOnly(date);
    if (!when) throw new ApiError(400, 'date ka format YYYY-MM-DD hona chahiye');
    if (when > today) throw new ApiError(400, 'Future ki date ka check-in nahi ho sakta');
  }

  // Duplicate hua to unique compound index error dega -> errorHandler 409 bhejega
  const checkIn = await CheckIn.create({ habit: habit._id, user: req.user._id, date: when });

  const all = await CheckIn.find({ habit: habit._id }).select('date').lean();
  const streaks = calculateStreaks(habit, all.map((c) => c.date), today);

  res.status(201).json({
    success: true,
    data: { _id: checkIn._id, habit: habit._id, date: toDateKey(checkIn.date) },
    streak: streaks,
  });
});

// GET /api/checkins/today -> aaj kin habits ka check-in ho chuka hai
const getTodayCheckIns = asyncHandler(async (req, res) => {
  const today = todayDate();
  const checkIns = await CheckIn.find({ user: req.user._id, date: today }).lean();
  res.json({
    success: true,
    date: toDateKey(today),
    data: checkIns.map((c) => ({ _id: c._id, habit: c.habit })),
  });
});

// DELETE /api/checkins/:id  (galti se check-in ho gaya to undo)
const deleteCheckIn = asyncHandler(async (req, res) => {
  const checkIn = await CheckIn.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!checkIn) throw new ApiError(404, 'Check-in nahi mila');
  res.json({ success: true, message: 'Check-in hata diya gaya' });
});

module.exports = { createCheckIn, getTodayCheckIns, deleteCheckIn };
