// Daily cards (renderer/logic.js): weakest cards first, unfinished ones and missed days stack up.
'use strict';
const assert = require('assert');
const L = require('../renderer/logic.js');
const D = L.DAY, now = L.today();

// Weakness: low scores, many retries and forgetting rank higher.
const good = { id: 'g', hist: [100, 100, 100], lastSeen: now };
const bad = { id: 'b', hist: [0, 50, 0], retries: 3, lapses: 2, lastSeen: now };
const fresh = { id: 'n' };
assert(L.missChance(bad) > L.missChance(fresh) && L.missChance(fresh) > L.missChance(good), 'bad > new > good');
assert(L.missChance({ ...good, hist: [0, 0, 100] }) < L.missChance({ ...good, hist: [100, 0, 0] }), 'recent scores count most');
assert(L.missChance({ ...good, lastSeen: now - 30 * D }) > L.missChance(good), 'left alone longer = more likely forgotten');
assert(L.missChance({ ...good, retries: 3 }) > L.missChance(good), 'needed retries = harder');

const cards = Array.from({ length: 50 }, (_, i) => ({ id: 'c' + i, hist: [i * 2] })); // c0 is the weakest
let r = L.dailyPlan(null, cards, now);
assert.strictEqual(r.ids.length, 10); assert.strictEqual(r.ids[0], 'c0', 'weakest first');
assert.strictEqual(L.dailyPlan(r, cards, now), r, 'same day: same set');

r.done = r.ids.slice(0, 6); // 4 left unfinished
assert.strictEqual(L.dailyPlan(r, cards, now + D).ids.length, 14, 'next day: 4 carried + 10');
assert.strictEqual(L.dailyPlan(r, cards, now + 3 * D).ids.length, 34, 'two days missed: 4 + 10 + 10 + 10');
r.done = r.ids.slice();
assert.strictEqual(L.dailyPlan(r, cards, now + D).ids.length, 10, 'all done: just today’s 10');
assert.strictEqual(L.dailyPlan(r, cards.slice(0, 5), now + D).ids.length, 5, 'never more than the folder has');
assert.strictEqual(L.dailyPlan(null, [{ id: 's', susp: true }], now).ids.length, 0, 'suspended cards never come up');
assert.strictEqual(L.dailyPlan(undefined, cards, now).ids.length, 10, 'after a reset: 10 again, nothing stacked');
console.log('daily test passed');
