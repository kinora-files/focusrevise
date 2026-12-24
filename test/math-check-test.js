// The maths checker (math-worker.js) run directly, without Electron: traps found in the v1.18 audit.
'use strict';
const assert = require('assert');
const L3 = require('../renderer/logic3.js');

const waiting = new Map(); let onMsg, n = 0;
process.parentPort = { on: (_e, f) => { onMsg = f; }, postMessage: m => { waiting.get(m.id)?.(m); waiting.delete(m.id); } };
require('../math-worker.js');
const run = (op, args) => new Promise((ok, no) => { const id = ++n; waiting.set(id, m => (m.ok ? ok(m.data) : no(new Error(m.error)))); onMsg({ data: { id, op, args } }); });
const same = async (a, b) => (await run('check', { a: L3.toSympy(a), b: L3.toSympy(b) })).equal;

setTimeout(() => { console.error('maths checker took too long'); process.exit(1); }, 100000).unref();
(async () => {
  const bad = [], t = async (name, f) => { try { await f(); } catch (e) { bad.push(`${name}: ${e.message.split('\n')[0]}`); } };
  await t('plain', async () => { assert(await same('2(x+1)', '2x+2')); assert(!await same('2x+1', '2x+2')); assert(await same('x=2', '2')); });
  await t('log is base 10, as at A-level', async () => { assert(await same('log(100)', '2')); assert(await same('log(x^2)', '2log(x)')); assert(await same('ln(e^3)', '3')); });
  await t('degrees inside trig', async () => { assert(await same('sin(30°)', '1/2')); assert(await same('cos 60°', '0.5')); });
  await t('capital letters are letters, not functions', async () => { assert(await same('2S + N', 'N + 2S')); assert(await same('E - Q', '-(Q - E)')); });
  await t('trig equations finish', async () => { assert(await same('sin(x) = 0', '2sin(x) = 0')); });
  await t('a true line is read', async () => { const r = await run('steps', { lines: ['2x = 6', 'x = 3', '6 = 6'] }); assert.strictEqual(r[2].ok, true); const s = await run('steps', { lines: ['2x = 6', '6 = 6', 'x = 3', '6 = 7'] }); assert.deepStrictEqual(s.map(l => l.ok), [true, true, true, false]); });
  await t('real answers, as at school', async () => { assert(await same('x^3 = 8', 'x = 2')); assert(await same('2^x = 8', 'x = 3')); assert(await same('e^x = 5', 'x = ln(5)')); assert(!await same('x^2 = 4', 'x = 2')); assert(!await same('x^2 + 1 = 0', 'x^2 + 2 = 0')); const r = await run('steps', { lines: ['sin(x) = 1/2', 'x = pi/6'] }); assert.strictEqual(r[1].ok, true); });
  await t('a letter before a bracket multiplies', async () => { assert(await same('p(p+1)', 'p^2+p')); assert(await same('\\theta(2+1)', '3θ')); });
  await t('results can be read back', async () => { const d = await run('work', { op: 'integrate', expr: '1/x' }); assert.strictEqual(d, 'ln(x)'); assert((await run('check', { a: d, b: 'ln(x)' })).equal); });
  await t('+ C counts as + c', async () => { const r = await run('antideriv', { a: L3.toSympy('x^2 + C'), b: '2*x' }); assert(r.equal && r.hasC); });
  await t('decimals are exact', async () => { assert(await same('0.1 + 0.2', '0.3')); assert(await same('0.1x + 0.2x', '0.3x')); assert(await same('1.5x = 3', 'x = 2')); assert(!await same('0.33', '1/3')); });
  await t('two answers on one line', async () => { assert(await same('x = 2 or x = -3', 'x^2 + x - 6 = 0')); assert(await same('x = 2, -3', 'x = -3 or x = 2')); assert(await same('x = ±2', 'x^2 = 4')); assert(await same('x = 1,000', '1000')); const r = await run('steps', { lines: ['x^2 + x - 6 = 0', '(x+3)(x-2) = 0', 'x = -3 or x = 2'] }); assert(r.every(l => l.ok)); assert.strictEqual((await run('steps', { lines: ['x^2 + x - 6 = 0', 'x = 3 or x = 2'] }))[1].ok, false); assert(!await same('2 ± √3', '2 + √3')); assert(await same('2 ± √3', '2 - √3, 2 + √3')); });
  await t('inequalities', async () => { assert(await same('2x + 1 > 5', 'x > 2')); assert(await same('-x > -2', 'x < 2')); assert(await same('2x ≤ 6', 'x \\leq 3')); assert(await same('2 < x < 5', '5 > x > 2')); assert(await same('x < 2 or x > 5', 'x > 5 or x < 2')); assert(!await same('x > 2', 'x < 2')); assert(!await same('x ≥ 2', 'x > 2')); assert(!await same('x > 2', 'x = 2')); });
  await t('fractions from the maths keyboard', async () => { assert(await same('\\frac{x^{2}}{3}', 'x^2/3')); assert(await same('\\frac12', '0.5')); assert(await same('\\sqrt[3]{8}', '2')); assert(await same('|x|', 'abs(x)')); });
  await t('text cannot run as code', async () => { for (const s of ['__import__("js")', '().__class__', 'x.subs(x,1)', 'exec("1")', 'lambda: 1', 'x if x else 1; y']) await assert.rejects(run('check', { a: s, b: '1' }), s); });
  assert.deepStrictEqual(bad, []);
  console.log('maths checker test passed'); process.exit(0);
})();
