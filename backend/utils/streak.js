const { dayNumber } = require('./dates');

// Sorted unique numbers me se current aur longest "consecutive run" nikalta hai.
// current = us run ki length jo `now` ya `now - 1` par khatam hota hai
// (yaani aaj check-in baaki ho to streak toot'ti nahi, kal tak chalti rehti hai)
const runStreaks = (units, now) => {
  if (units.length === 0) return { current: 0, longest: 0 };

  let longest = 1;
  let run = 1;
  for (let i = 1; i < units.length; i += 1) {
    run = units[i] === units[i - 1] + 1 ? run + 1 : 1;
    if (run > longest) longest = run;
  }

  let current = 0;
  const last = units[units.length - 1];
  if (last === now || last === now - 1) {
    current = 1;
    for (let i = units.length - 2; i >= 0; i -= 1) {
      if (units[i] === units[i + 1] - 1) current += 1;
      else break;
    }
  }
  return { current, longest };
};

// Daily habit: har din ek check-in => din-wise streak
const dailyStreaks = (dates, today) => {
  const days = [...new Set(dates.map(dayNumber))].sort((a, b) => a - b);
  return runStreaks(days, dayNumber(today));
};

// Weekly habit: hafta (Monday se Sunday) tab count hota hai jab us hafte
// ke check-ins >= target. Streak = lagataar kitne hafte target poora hua.
// 1970-01-01 Thursday tha, isliye (day + 3) / 7 se Monday-based week number milta hai.
const weekNumber = (dayNum) => Math.floor((dayNum + 3) / 7);

const weeklyStreaks = (dates, target, today) => {
  const perWeek = new Map();
  [...new Set(dates.map(dayNumber))].forEach((d) => {
    const w = weekNumber(d);
    perWeek.set(w, (perWeek.get(w) || 0) + 1);
  });
  const weeks = [...perWeek.entries()]
    .filter(([, count]) => count >= target)
    .map(([w]) => w)
    .sort((a, b) => a - b);
  return runStreaks(weeks, weekNumber(dayNumber(today)));
};

const calculateStreaks = (habit, dates, today) => {
  const result =
    habit.frequency === 'weekly'
      ? weeklyStreaks(dates, habit.target, today)
      : dailyStreaks(dates, today);
  return { currentStreak: result.current, longestStreak: result.longest, unit: habit.frequency === 'weekly' ? 'weeks' : 'days' };
};

module.exports = { calculateStreaks, dailyStreaks, weeklyStreaks, runStreaks };
