// Version 1.39: the phone's maths checker, mistakes that come back, lighter days and search with slips.
'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const A = require('../renderer/algebra.js'), L2 = require('../renderer/logic2.js'), L3 = require('../renderer/logic3.js');
const T = s => L3.toSympy(s), same = (a, b) => { try { return A.check({ a: T(a), b: T(b) }).equal; } catch { return null; } };

// ---------- The phone's checker gives SymPy's verdicts ----------
const src = fs.readFileSync(path.join(__dirname, 'maths-ways-test.js'), 'utf8');
const pairs = name => src.match(new RegExp(`const ${name} = list\\(String\\.raw\`([\\s\\S]*?)\``))[1].trim().split(/\n| ;; /).map(l => l.trim().split(' ~ '));
for (const [a, b] of pairs('SAME')) assert.strictEqual(same(a, b), true, `${a} is ${b}`);
for (const [a, b] of pairs('DIFFERENT')) assert.strictEqual(same(a, b), false, `${a} is not ${b}`);
for (const [a, b] of pairs('UNREADABLE')) assert.notStrictEqual(same(a, b), true, `${a} can't be read`);
assert.strictEqual(same('0.0000000001', '0.0000000002'), false);
for (const k of Object.keys(L3.GEN)) for (let s = 1; s < 6; s++) {
  const q = L3.makeQuestion(k, s * 977), a = T(String(q.show).replace(/<[^>]*>/g, '')); if (L3.quickCheck(q, String(q.show).replace(/<[^>]*>/g, '')) !== null) continue;
  assert(q.kind === 'antideriv' ? A.antideriv({ a, b: q.integrand }).equal : A.check({ a, b: q.answer }).equal, `${k}: ${q.show}`);
}
assert.strictEqual(A.antideriv({ a: T('x^3 + 2x'), b: '3*x^2+1' }).equal, false); assert.strictEqual(A.antideriv({ a: T('x^3+x+c'), b: '3*x^2+1' }).hasC, true);
const steps = (...l) => A.steps({ lines: l.map(T) }).map(x => x.ok);
assert.deepStrictEqual(steps('2x+3=11', '2x=8', 'x=4'), [true, true, true]); assert.deepStrictEqual(steps('2x+3=11', '2x=14', 'x=7'), [true, false, true]);
assert.deepStrictEqual(steps('x^2=9', 'x=3'), [true, false], 'one root is missing'); assert.deepStrictEqual(steps('-2x<6', 'x<-3'), [true, false], 'the sign turns round');
assert.deepStrictEqual(steps('v = u + at', 'v - u = at', 't = (v-u)/a'), [true, true, true]); assert.deepStrictEqual(steps('v = u + at', 't = (v+u)/a'), [true, false]);
assert.deepStrictEqual(steps('v^2 = u^2 + 2as', 'u = √(v^2 - 2as)'), [true, true]); assert.deepStrictEqual(steps('x+', 'x=2'), [null, true]);
A.run('check', { a: 'x+', b: '1' }).then(r => { assert.strictEqual(r.ok, false); assert(r.error); }).catch(e => { console.error(e); process.exit(1); });

// ---------- Multiple choice mistakes come back ----------
let w = L2.noteAnswer([], 'm1', false, '2026-09-01');
assert.deepStrictEqual(w, [{ id: 'w:m1', n: 0, due: '2026-09-02' }]);
assert.strictEqual(L2.noteAnswer(w, 'm1', true, '2026-09-01'), w, 'right again the same day proves nothing');
const due = []; let day = '2026-09-02'; while (w.length) { w = L2.noteAnswer(w, 'm1', true, day); if (w.length) due.push(day = w[0].due); }
assert.deepStrictEqual(due, ['2026-09-04', '2026-09-11', '2026-10-02'], 'then 2, 7 and 21 days');
assert.strictEqual(L2.noteAnswer([], 'm2', true, '2026-09-01').length, 0);
const pool = [...Array(20)].map((_, i) => ({ id: `m${i}` })), list = [3, 5, 7, 9, 11].map(i => ({ id: `w:m${i}`, n: 0, due: '2026-09-01' }));
const first = L2.wrongFirst(pool, list, '2026-09-02', 9).map(q => q.id); assert.deepStrictEqual(first.slice(0, 4), ['m3', 'm5', 'm7', 'm0']); assert.strictEqual(new Set(first).size, 20);
assert.strictEqual(L2.wrongFirst(pool, list, '2026-08-01', 9)[0].id, 'm0', 'not due yet');
assert.deepStrictEqual(L2.topicScores([{ topic: 'PED', answer: 1 }, { topic: 'ped', answer: 0 }, { topic: 'Tax', answer: 2 }], [1, 3, 2]), [{ topic: 'PED', n: 2, pct: 50 }]);

// ---------- Cards go to a lighter day ----------
const load = []; load[20] = 50; load[19] = 50; load[21] = 1;
for (const id of ['a', 'b', 'c']) { const n = L2.spreadGap(20, id, undefined, load); assert(n >= 17 && n <= 23 && !load[n], `day ${n}`); }
assert.strictEqual(L2.spreadGap(1, 'a', undefined, [0, 99]), 1); const near = L2.spreadGap(200, 'a', 30, []); assert(near < 30 && near >= 10);

// ---------- Note search with a slip ----------
const notes = [{ text: 'Price elasticity of demand measures how quantity responds' }, { text: 'The working memory model has a central executive' }];
for (const q of ['elastisity', 'elasticty', 'elastic', 'eleasticity']) assert.strictEqual(L2.searchChunks(notes, q)[0]?.text, notes[0].text, q);
assert.strictEqual(L2.searchChunks(notes, 'photosynthesis').length, 0); assert(!L2.closeWord('supply', 'demand'));
console.log('research 1.39 test passed');
