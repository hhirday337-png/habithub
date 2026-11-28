// Streak logic ka chhota test (database ki zarurat nahi): npm run test:streak
const assert = require('assert');
const { calculateStreaks } = require('../utils/streak');
const { parseDateOnly } = require('../utils/dates');

const d = (s) => parseDateOnly(s);
const daily = { frequency: 'daily', target: 7 };
const weekly = (target) => ({ frequency: 'weekly', target });

// aaj = 2026-11-28
const today = d('2026-11-28');

// 1) Koi check-in nahi
assert.deepStrictEqual(calculateStreaks(daily, [], today), { currentStreak: 0, longestStreak: 0, unit: 'days' });

// 2) Aaj tak lagataar 3 din
let r = calculateStreaks(daily, [d('2026-11-26'), d('2026-11-27'), d('2026-11-28')], today);
assert.strictEqual(r.currentStreak, 3);
assert.strictEqual(r.longestStreak, 3);

// 3) Aaj baaki hai par kal tak ki streak zinda hai
r = calculateStreaks(daily, [d('2026-11-25'), d('2026-11-26'), d('2026-11-27')], today);
assert.strictEqual(r.currentStreak, 3);

// 4) Ek din chhoot gaya => current 0, longest purani wali
r = calculateStreaks(daily, [d('2026-11-20'), d('2026-11-21'), d('2026-11-22'), d('2026-11-23'), d('2026-11-26')], today);
assert.strictEqual(r.currentStreak, 0);
assert.strictEqual(r.longestStreak, 4);

// 5) Beech me gap: longest alag, current alag
r = calculateStreaks(
  daily,
  [d('2026-11-01'), d('2026-11-02'), d('2026-11-03'), d('2026-11-04'), d('2026-11-05'), d('2026-11-27'), d('2026-11-28')],
  today
);
assert.strictEqual(r.currentStreak, 2);
assert.strictEqual(r.longestStreak, 5);

// 6) Duplicate dates ek hi gini jaati hain
r = calculateStreaks(daily, [d('2026-11-28'), d('2026-11-28')], today);
assert.strictEqual(r.currentStreak, 1);

// 7) Month/year boundary (30 Nov -> 1 Dec)
r = calculateStreaks(daily, [d('2026-11-30'), d('2026-12-01'), d('2026-12-02')], d('2026-12-02'));
assert.strictEqual(r.currentStreak, 3);

// 8) Weekly habit (target 2/hafta): 2026-11-23 (Mon) se hafta shuru
//    hafta 16-22 Nov: 2 check-in, hafta 23-29 Nov: 2 check-in => 2 hafte ki streak
r = calculateStreaks(weekly(2), [d('2026-11-17'), d('2026-11-20'), d('2026-11-24'), d('2026-11-28')], today);
assert.strictEqual(r.currentStreak, 2);
assert.strictEqual(r.longestStreak, 2);
assert.strictEqual(r.unit, 'weeks');

// 9) Weekly: is hafte abhi target poora nahi, par pichla hafta poora => streak zinda
r = calculateStreaks(weekly(2), [d('2026-11-17'), d('2026-11-20'), d('2026-11-24')], today);
assert.strictEqual(r.currentStreak, 1);

// 10) Weekly: hafte me target se kam check-in => hafta count nahi hota
r = calculateStreaks(weekly(3), [d('2026-11-24'), d('2026-11-25')], today);
assert.strictEqual(r.currentStreak, 0);
assert.strictEqual(r.longestStreak, 0);

console.log('Streak tests: sab pass ✅');
