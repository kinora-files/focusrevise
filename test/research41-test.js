// Maths read aloud, equations with charges, graph formulas, syllables, the calendar file and search: found by the 41st round of checks.
const assert = require('assert');
const L = require('../renderer/logic.js'), L2 = require('../renderer/logic2.js'), L3 = require('../renderer/logic3.js'), G = require('../renderer/graph.js');
const bad = [], t = (name, fn) => { try { fn(); } catch (e) { bad.push(name + ': ' + String(e.message).slice(0, 200)); } };
t('one reading, one sum', () => {
  for (const [tex, said] of [
    ['\\frac{1}{x+1}', 'the fraction, 1, over x plus 1, end fraction'], ['\\frac{1}{x}+1', '1 over x plus 1'], ['\\sqrt{x+1}+2', 'the square root of x plus 1, end root, plus 2'],
    ['\\frac{3}{4}', '3 quarters'], ['\\sin^{-1}(x)', 'inverse sine of x'], ['f^{-1}(x)', 'f inverse of x'], ["f''(x)", 'f double dash of x'], ['|x-2|<3', 'the modulus of x minus 2, end modulus, is less than 3'],
    ['P(A|B)', 'P of open bracket, A given B, close bracket'], ['\\log_{2}(8)', 'log base 2 of 8'], ['\\frac{d^2y}{dx^2}', 'd squared y by d x squared'], ['\\begin{pmatrix}1\\\\2\\end{pmatrix}', 'the column vector 1, 2'], ['3\\times10^{-4}', '3 times 10 to the power minus 4']]) assert.strictEqual(L.speakTex(tex), said);
  assert.strictEqual(L.speakable('CO₂ at 5 × 10⁻³ m, x² ≤ 4'), 'CO2 at 5 times 10 to the power minus 3 m, x squared is less than or equal to 4');
});
t('charges balance too', () => {
  const b = s => L3.balance(s).text;
  assert.strictEqual(b('MnO4^- + H^+ + Fe^2+ -> Mn^2+ + Fe^3+ + H2O'), 'MnO4⁻ + 8H⁺ + 5Fe²⁺ → Mn²⁺ + 5Fe³⁺ + 4H2O');
  assert.strictEqual(b('Fe2+ + Cl2 -> Fe3+ + Cl-'), '2Fe²⁺ + Cl2 → 2Fe³⁺ + 2Cl⁻'); assert.strictEqual(b('Cu^{2+} + 2e^{-} → Cu'), 'Cu²⁺ + 2e⁻ → Cu'); assert.strictEqual(b('Ag+(aq) + Cl-(aq) -> AgCl(s)'), 'Ag⁺ + Cl⁻ → AgCl');
  assert.throws(() => b('Cu + 2e- -> Cu')); assert.throws(() => b('Fe2+ -> Fe3+'));
});
t('graph formulas as pupils write them', () => {
  for (const [s, x, v] of [['sin 2x', 1, Math.sin(2)], ['cos²x', 1, Math.cos(1) ** 2], ['|x-1|+|x+2|', 3, 7], ['log_2(x)', 8, 3], ['ln|x|', -2, Math.log(2)], ['y = \\frac{1}{x}', 4, 0.25], ['√x', 9, 3], ['cosec x', 1, 1 / Math.sin(1)], ['3x² − 2', 2, 10]]) assert(Math.abs(G.compileFn(s)(x) - v) < 1e-9, s);
  for (const s of ['|x', 'sin', 'constructor', 'sin()', 'log_']) assert.strictEqual(G.compileFn(s), null, s);
  assert.strictEqual(L2.wrongSum({ model_answer: '\\(\\arccos(0.5) = 60\\)' }), null); // degrees
});
t('syllables', () => { for (const [w, s] of Object.entries({ science: 'sci-ence', created: 'cre-a-ted', little: 'lit-tle', movement: 'move-ment', social: 'so-cial', behaviour: 'be-ha-viour', walked: 'walked', wanted: 'wan-ted' })) assert.strictEqual(L2.syllables(w).join('-'), s); });
t('calendar lines are short enough', () => {
  const f = L3.ics([{ id: 'a', date: '2027-05-10', title: 'Économie é '.repeat(20), note: '📈'.repeat(100) }]);
  assert(f.split('\r\n').every(l => Buffer.byteLength(l) <= 75)); assert(f.replace(/\r\n /g, '').includes('Économie é '.repeat(20).trim())); assert(!f.includes('\uFFFD'));
});
t('opposites are not slips', () => { for (const p of ['inflation deflation', 'elastic inelastic', 'microeconomics macroeconomics']) assert(!L2.closeWord(...p.split(' ')), p); assert(L2.closeWord('necesary', 'necessary')); assert(L2.closeWord('lpan', 'plan')); });
t('a sure thing', () => { assert.strictEqual(L2.binomial(10, 1, 10), 1); assert.strictEqual(L2.binomial(10, 1, 3), 0); });
assert.deepStrictEqual(bad, []);
console.log('research41 ok');
