// Date helpers.
// Check-in ki date hum hamesha "UTC midnight" par normalize karke store karte hain
// (sirf din, time nahi). Is se unique index (habit + date) sahi kaam karta hai.

const DAY_MS = 24 * 60 * 60 * 1000;

const tzOffsetMinutes = () => Number(process.env.TZ_OFFSET_MINUTES ?? 330);

// Server ke configured timezone me "aaj" ki date (UTC midnight Date object)
const todayDate = (now = new Date()) => {
  const local = new Date(now.getTime() + tzOffsetMinutes() * 60000);
  return new Date(Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate()));
};

// "YYYY-MM-DD" string ko Date (UTC midnight) me badalta hai. Galat ho to null.
const parseDateOnly = (str) => {
  if (typeof str !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(str)) return null;
  const d = new Date(`${str}T00:00:00.000Z`);
  if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== str) return null;
  return d;
};

const toDateKey = (date) => new Date(date).toISOString().slice(0, 10);

const addDays = (date, n) => new Date(date.getTime() + n * DAY_MS);

// epoch ke baad kitne din (integer) - streak calculation me kaam aata hai
const dayNumber = (date) => Math.floor(new Date(date).getTime() / DAY_MS);

module.exports = { DAY_MS, todayDate, parseDateOnly, toDateKey, addDays, dayNumber };
