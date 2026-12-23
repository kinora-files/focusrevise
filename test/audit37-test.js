// The third audit (1.37): answers a student really types, and small traps in planning and import.
'use strict';
const assert = require('assert');
const L = require('../renderer/logic.js'), L2 = require('../renderer/logic2.js'), L3 = require('../renderer/logic3.js'), G = require('../renderer/graph.js');
const bad = [], t = (name, f) => { try { f(); } catch (e) { bad.push(`${name}: ${e.message.split('\n')[0]}`); } };
const same = (a, b, sf) => L3.checkQuantity(a, b, sf).ok;

t('units', () => {
  for (const [a, b] of [['298 K', '25 °C'], ['1000 mm3', '1 cm3'], ['2,500 J', '2.5 kJ'], ['−5 m', '-5 m'], ['100 cm2', '0.01 m2'], ['9.8 ms^-2', '9.8 m/s2'], ['9.8 m s⁻²', '9.8 m/s^2'], ['25 C', '25 °C'], ['3 μF', '3 µF']]) assert(same(a, b), `${a} = ${b}`);
  for (const [a, b] of [['25 K', '25 °C'], ['273 K', '25 °C'], ['5 g', '5 kg'], ['30 °C', '25 °C'], ['5 km2', '5000 m2'], ['3 C', '3 V']]) assert(!same(a, b), `${a} is not ${b}`);
});
t('significant figures', () => {
  assert(same('1200 J', '1204 J', 3)); assert(same('1200 J', '1204 J', 2)); assert(!same('1204 J', '1204 J', 3)); assert(!same('0.050 m', '0.05 m', 1)); assert(!same('1.2 J', '1.2 J', 3));
});
t('two answers', () => {
  const q = { kind: 'set', values: [2, -3] };
  for (const a of ['x1 = 2, x2 = -3', 'x_1 = 2, x_2 = -3', 'x_{1}=2 or x_{2}=-3', 'x = 2 or x = -3', '-3, 2']) assert.strictEqual(L3.quickCheck(q, a), true, a);
  assert.strictEqual(L3.quickCheck(q, 'x1 = 2, x2 = 3'), false);
  assert.strictEqual(L3.quickCheck({ kind: 'pair', values: { x: 2, y: -3 } }, '(2, -3)'), true);
  assert.strictEqual(L3.quickCheck({ kind: 'pair', values: { x: 2, y: -3 } }, '(-3, 2)'), false);
});
t('inequalities are tried on numbers', () => {
  const inside = { kind: 'ineq', values: [2, 5], inside: true }, out = { ...inside, inside: false };
  for (const a of ['2 < x < 5', '5 > x > 2', 'x > 2, x < 5', 'x > 2 and x < 5']) { assert.strictEqual(L3.quickCheck(inside, a), true, a); assert.strictEqual(L3.quickCheck(out, a.replace(' and ', ' and ').replace(', ', ' and ')), false, a); }
  for (const a of ['x < 2 or x > 5', 'x > 5, x < 2', 'x < 2 ∪ x > 5']) assert.strictEqual(L3.quickCheck(out, a), true, a);
  for (const a of ['2 > x > 5', 'x > 2 or x < 5', '2 <= x <= 5', '2, 5', 'x < 2 or x > 5']) assert.strictEqual(L3.quickCheck(inside, a), false, a);
});
t('what the maths keyboard writes', () => {
  const S = L3.toSympy;
  for (const [a, b] of [['\\frac12', '((1)/(2))'], ['\\sqrt2', 'sqrt(2)'], ['\\dfrac{x^{2}}{3}', '((x^(2))/(3))'], ['\\frac{x^{2}}{\\sqrt{x}}', '((x^(2))/(sqrt(x)))'], ['\\exponentialE^{2x}', 'e^(2x)'], ['|x|', 'abs(x)'], ['x \\leq 3', 'x <= 3'], ['x=\\pm2', 'x=±2']]) assert.strictEqual(S(a), b);
});
t('equations with states, both ways, and brackets', () => {
  assert.strictEqual(L3.balance('H2(g) + O2(g) -> H2O(l)').text, '2H2 + O2 → 2H2O'); assert.strictEqual(L3.balance('N2 + H2 ⇌ NH3').text, 'N2 + 3H2 → 2NH3');
  assert.strictEqual(L3.balance('N2 + H2 <=> NH3').text, 'N2 + 3H2 → 2NH3');
  for (const e of ['Fe)2O3 + H2 -> Fe + H2O', 'Ca(OH2 + HCl -> CaCl2 + H2O', 'H2 + O2 -> H2O -> H2']) assert.throws(() => L3.balance(e), e);
});
t('made-up questions never say "+ 0" or "1x"', () => {

  for (const k of Object.keys(L3.GEN)) for (let i = 0; i < 400; i++) { const q = L3.makeQuestion(k, i), all = `${q.q} ${q.show || ''}`; assert(!/[+-] 0(?![.\d])|(?<![\d.])1[xt](?![a-z])|x - 0\)|\+ -|- -/.test(all), `${k}: ${all}`); }
});
t('quick check of an answer: numbers are values', () => {
  const s = L3.answerScore;
  assert.strictEqual(s('-5', '5'), 0); assert.strictEqual(s('1000', '1,000'), 100); assert.strictEqual(s('50%', '50'), 100); assert.strictEqual(s('0.50', '.5'), 100); assert.strictEqual(s('£2,000', '2000'), 100); assert.strictEqual(s('3.5', '35'), 0);
});
t('specification: page numbers of the contents page are not topics', () => {
  assert.deepStrictEqual(L3.specPoints('Contents\n3.1 Costs and revenue 14\n3.2 Year 13 ..... 20\n3.1 Costs and revenue\nText').map(p => p.title), ['Costs and revenue']);
});
t('calendar: a second export updates, not doubles', () => {
  const id = x => x.match(/UID:(.*)/g).join(); const e = [{ id: 'a', date: '2027-05-01', title: 'A' }, { id: 'b', date: '2027-05-02', title: 'B' }];
  assert.strictEqual(id(L3.ics(e)).split(',')[1].trim(), id(L3.ics(e.slice(1))).trim());
});
t('planning', () => {
  assert.strictEqual(L2.estimateRatio([{ est: 1, actual: 300 }, { est: 10, actual: 12 }, { est: 10, actual: 10 }]), 1.2); assert.strictEqual(L2.estimateRatio([{ est: 1, actual: 300 }]), 5);
  assert.strictEqual(L2.chunkPages([Array(160).fill('w').join(' ')]).length, 1); assert.strictEqual(L2.chunkPages([Array(400).fill('w').join(' ')]).length, 3); assert.strictEqual(L2.chunkPages(['one']).length, 1);
  assert.strictEqual(L2.xp({ bonus: 60 }).level, 2);
});
t('AI replies with a comma too many', () => {
  assert.deepStrictEqual(L.extractJson('{"a":[1,2,],}'), { a: [1, 2] }); assert.deepStrictEqual(L.extractJson('{"a":"x,]"}'), { a: 'x,]' });
});
t('maths read aloud', () => {
  assert.strictEqual(L.speakTex('\\frac{x^2}{3}'), 'x squared over 3'); assert.strictEqual(L.speakTex('\\sqrt[3]{8}'), 'cube root of 8'); assert.strictEqual(L.speakTex('\\int_0^1 x'), 'integral from 0 to 1 of x'); assert.strictEqual(L.speakTex('30^\\circ'), '30 degrees'); assert.strictEqual(L.speakTex('x^{20}'), 'x to the power 20');
});
t('graphs', () => {
  const near = (s, x, y) => assert(Math.abs(G.compileFn(s)(x) - y) < 1e-9, s);
  near('xe^x', 1, Math.E); near('sin^2(x)', 1, Math.sin(1) ** 2); near('xsin(2(x+1))', 1, Math.sin(4)); assert.strictEqual(G.compileFn('foo(x)'), null); assert.strictEqual(G.compileFn('sin^-1(x)'), null);
  const { y } = G.clean({ points: [{ x: 1, y: -2 }, { x: 2, y: -10 }] }); assert(y[0] < -10 && y[1] >= -2);
});
assert.deepStrictEqual(bad, []);
console.log('audit 37 test passed');
