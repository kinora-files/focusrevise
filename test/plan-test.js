// Today's list, retests after 2, 7 and 21 days, "ready for the exam", and checking a backup before trusting it.
'use strict';
const assert = require('assert');
const L = require('../renderer/logic2.js');

const r = (topic, date, pct, subject = 'Biology') => ({ topic, date, pct, subject, kind: 'mark' });
const due = list => L.retests(list).map(x => [x.topic, x.due, x.step]);

// 2 days after the weak score, then 7 and 21 days after it (each counted from when the last retest was done).
assert.deepStrictEqual(due([r('Osmosis', '2026-03-01', 40)]), [['Osmosis', '2026-03-03', 1]]);
assert.deepStrictEqual(due([r('Osmosis', '2026-03-01', 40), r('osmosis ', '2026-03-03', 80)]), [['Osmosis', '2026-03-08', 2]]);
assert.deepStrictEqual(due([r('Osmosis', '2026-03-01', 40), r('Osmosis', '2026-03-03', 80), r('Osmosis', '2026-03-08', 80)]), [['Osmosis', '2026-03-22', 3]]);
assert.deepStrictEqual(due([r('Osmosis', '2026-03-01', 40), r('Osmosis', '2026-03-03', 80), r('Osmosis', '2026-03-08', 80), r('Osmosis', '2026-03-22', 90)]), []);
assert.deepStrictEqual(due([r('Osmosis', '2026-03-01', 40), r('Osmosis', '2026-03-01', 90)]), [['Osmosis', '2026-03-03', 1]], 'right straight after is not a retest');
assert.deepStrictEqual(due([r('Osmosis', '2026-03-03', 80), r('Osmosis', '2026-03-01', 40), r('Osmosis', '2026-03-08', 30)]), [['Osmosis', '2026-03-10', 1]], 'forgotten again: back to the start');
assert.deepStrictEqual(due([r('Osmosis', '2026-03-01', 90), { subject: 'Biology', topic: 'Past paper', pct: 20, date: '2026-03-01' }, { pct: 1 }, null]), []);
assert.deepStrictEqual(due([r('Clocks', '2026-03-27', 40)]), [['Clocks', '2026-03-29', 1]], 'the day the clocks change');

const state = (list, today) => Object.values(L.readiness(list, today))[0].state;
const good = [r('A', '2026-03-01', 80), r('A', '2026-03-02', 75), r('A', '2026-03-05', 90)];
assert.strictEqual(state(good, '2026-03-06'), 'ready');
assert.strictEqual(state(good, '2026-05-06'), 'nearly', 'too long ago');
assert.strictEqual(state(good.map(x => ({ ...x, date: '2026-03-01' })), '2026-03-02'), 'nearly', 'all on one day');
assert.strictEqual(state([r('A', '2026-03-01', 30)], '2026-03-02'), 'weak');
assert.strictEqual(state([r('A', '2026-03-01', 50), r('A', '2026-03-03', 90), r('A', '2026-03-04', 90)], '2026-03-05'), 'retest');

const plan = o => L.dayPlan({ results: [], exams: [], tasks: [], due: 0, today: '2026-03-10', ...o });
assert.deepStrictEqual(plan({}), []);
const full = plan({
  due: 12, mins: 60, results: [r('Osmosis', '2026-03-01', 40), r('Forces', '2026-03-09', 20, 'Physics'), r('Waves', '2026-03-09', 10, 'Maths')],
  exams: [{ subject: 'Physics', date: '2026-03-15' }, { subject: 'Maths', date: '2026-03-01' }], tasks: [{ id: 't', text: 'Essay', day: '2026-03-10', subject: 'English' }, { id: 'd', text: 'x', day: '2026-03-10', done: true }, { id: 'f', text: 'later', day: '2026-03-12' }],
});
assert.deepStrictEqual(full.map(i => i.kind), ['cards', 'retest', 'weak', 'weak', 'task']);
assert.strictEqual(full[2].text, 'Learn: Forces (exam in 5 days)', 'the subject with the near exam comes first');
assert.ok(full.filter(i => i.kind !== 'task').reduce((n, i) => n + i.mins, 0) <= 60);
assert.strictEqual(plan({ mins: 10, due: 50, results: [r('Osmosis', '2026-03-01', 40)] }).length, 1, 'fits the time there is');
assert.strictEqual(new Set(full.map(i => i.id)).size, full.length);

const now = { settings: {}, tasks: [1], results: [1, 2], decks: [{ cards: [1, 2, 3] }], notes: [1] };
assert.deepStrictEqual(L.checkBackup(JSON.stringify(now), now), { decks: 1, cards: 3, tasks: 1, scores: 2, notes: 1 });
assert.throws(() => L.checkBackup('{"settings":{}}'), /missing/);
assert.throws(() => L.checkBackup('{"sett'));
assert.throws(() => L.checkBackup(JSON.stringify({ ...now, decks: [{ cards: [1] }] }), now), /2 cards missing/);
console.log('plan test passed');
