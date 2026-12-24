// What came out of the v1.38 study of open projects: card timing (FSRS-6), question flaws, marker evidence and hints.
'use strict';
const assert = require('assert');
const L = require('../renderer/logic.js'), L2 = require('../renderer/logic2.js'), L3 = require('../renderer/logic3.js');
const bad = [], t = (name, f) => { try { f(); } catch (e) { bad.push(`${name}: ${e.message.split('\n').slice(0, 4).join(' ')}`); } };
const T0 = Date.UTC(2026, 0, 5), play = (grades, gaps) => { let c = {}, now = T0; grades.forEach((g, i) => { now += gaps[i] * L2.DAY; c = L2.fsrs(c, g, now); }); return c; };

t('card timing gives the same numbers as the official FSRS-6 test', () => {
  const c = play(['again', 'good', 'good', 'good', 'good', 'good'], [0, 0, 1, 3, 8, 21]);
  assert(Math.abs(c.s - 53.62691) < 0.02, `stability ${c.s}`); assert(Math.abs(c.d - 6.3574867) < 0.002, `difficulty ${c.d}`);
});
t('recall is 90% when the gap equals the stability', () => { for (const s of [0.5, 3, 40]) assert(Math.abs(L2.recall(s, s) - 0.9) < 1e-9); });
t('a better grade never gives a shorter gap', () => {
  for (const gap of [0, 1, 4, 30]) for (const s of [0.3, 3, 50]) for (const d of [1, 5, 10]) {
    const day = g => L2.fsrs({ s, d, last: T0 }, g, T0 + gap * L2.DAY).days, x = ['again', 'hard', 'good', 'easy'].map(day);
    assert(x.every((v, i) => !i || v >= x[i - 1]), `${gap} ${s} ${d}: ${x}`); assert(x.every(v => Number.isFinite(v) && v <= 365));
  }
});
t('gaps spread out, stay near and never jump an exam', () => {
  const ids = Array.from({ length: 200 }, (_, i) => `c${i}x`);
  const days = ids.map(id => L2.spreadGap(20, id)); assert(new Set(days).size >= 5); assert(days.every(d => d >= 17 && d <= 23), `${Math.min(...days)}-${Math.max(...days)}`);
  assert(ids.every(id => L2.spreadGap(1, id) === 1 && L2.spreadGap(2, id) === 2));
  for (const left of [22, 30, 60]) { const e = ids.map(id => L2.spreadGap(200, id, left)); assert(e.every(d => d >= 1 && d < left && left - d <= 21), `${left}: ${Math.min(...e)}-${Math.max(...e)}`); assert(new Set(e).size >= 15); }
  assert.strictEqual(L2.spreadGap(2, 'a', 30), 2); assert(L2.spreadGap(9, 'a', 5) > 5); // just seen, 5 days to go: no extra round
});
t('multiple choice: options that give the answer away are dropped', () => {
  for (const [o, a] of [[['a', 'b', 'All of the above', 'c'], 2], [['Both A and B', 'x', 'y', 'z'], 0], [['0.5', '\\(\\frac{1}{2}\\)', '2', '3'], 0], [['5', '5.0', '6', '7'], 0], [['short', 'also short', 'x'.repeat(90), 'tiny'], 2]]) assert(L.flawed(o, a), o.join(' | '));
  for (const o of [['A AND B', 'NOT A', 'A OR B', 'NOT B'], ['Goods A and B are complements', 'x', 'y', 'z'], ['None, because the price is below it', '4', '5', '6'], ['-2', '2', '0', '1/2']]) assert(!L.flawed(o, 0), o.join(' | '));
  global.window = global; require('../renderer/mcq.js'); require('../renderer/mcq2.js');
  assert.deepStrictEqual(MCQ.filter(q => L.flawed(q.o, q.a)).map(q => q.q), []);
});
t('multiple choice: numbers go from small to large, as in real papers', () => {
  const s = (o, a) => { const q = L.shuffleOptions({ options: o, answer: a }); assert.strictEqual(q.options[q.answer], o[a]); return q.options.join(' '); };
  assert.strictEqual(s(['−0.5', '−2.0', '−0.125', '−1.25'], 0), '−2.0 −1.25 −0.5 −0.125'); assert.strictEqual(s(['£4m', '£3m', '£12m', '£1,000m'], 2), '£3m £4m £12m £1,000m');
  assert.strictEqual(L.numberOrder(['5 N', '5 J', '6 N', '7 N']), null); assert.strictEqual(L.numberOrder(['x^2', 'x^3', 'x^4', 'x^5']), null);
});
t('hints: one step at a time, never the whole answer', () => {
  const calc = L.hints({ type: 'calc', marks: 4, topic: 'x', question: 'Calculate it.', mark_scheme: ['M1 for 2 × 3 (1)', 'A1 for 6 (1)', 'M1 for 6 ÷ 2 (1)', 'A1 for 3 (1)'] });
  assert.deepStrictEqual(calc.slice(1), ['First step: 2 × 3', 'Next step: 6']); assert(!calc.join().includes('6 ÷ 2'));
  const pts = L.hints({ type: 'points', marks: 2, question: 'Explain why.', mark_scheme: ['The active site changes its shape (1)', 'so the substrate no longer fits (1)'] });
  assert.strictEqual(pts.length, 3); assert(!pts.join().includes('no longer fits'));
  assert.strictEqual(L.hints({ type: 'points', marks: 1, question: 'State one.', mark_scheme: ['Osmosis (1)'] }).join().includes('Osmosis'), false);
});
t('a quote the marker made up is noticed', () => {
  const a = 'A weaker pound means materials cost more, so each unit costs more to make.';
  assert(L.madeUp('the firm gains from economies of scale in purchasing', a)); assert(!L.madeUp('materials cost more so each unit costs more', a)); assert(!L.madeUp('diagram shows supply shifting left clearly', a)); assert(!L.madeUp('6', a));
});
t('typed cards: same idea in other words, and the opposite', () => {
  const s = L3.answerScore;
  for (const [x, y] of [['demand goes up', 'demand rises'], ['the next best alternative given up', 'the next best alternative forgone'], ['costs that stay the same when output changes', 'Fixed costs do not change with output'], ['as price rises, demand falls', 'demand falls and price rises'], ['MC = MR', 'MR = MC']]) assert(s(x, y) >= 60, `${x}: ${s(x, y)}`);
  for (const [x, y] of [['AD shifts left', 'AD shifts right'], ['MR > MC', 'MR = MC'], ['type I error', 'type 2 error'], ['It is not a public good', 'It is a public good'], ['possible lower interest rates and higher taxes in future', 'possible higher interest rates and higher taxes in future']]) assert(s(x, y) < 60, `${x}: ${s(x, y)}`);
});

assert.deepStrictEqual(bad, []);
console.log('research 1.38 test passed');
