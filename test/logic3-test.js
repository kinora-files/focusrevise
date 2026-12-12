// v1.6 pure helpers: equation balancer, units and significant figures, periodic table positions, generated maths
// questions, answer reading, FSRS fitting, calendar export, specification topics, best focus hours, Anki export.
const assert = require('assert');
const L3 = require('../renderer/logic3.js');
const L2 = require('../renderer/logic2.js');

assert.strictEqual(L3.balance('KMnO4 + HCl -> KCl + MnCl2 + H2O + Cl2').text, '2KMnO4 + 16HCl → 2KCl + 2MnCl2 + 8H2O + 5Cl2');
assert.strictEqual(L3.balance('CH4 + O2 -> CO2 + H2O').text, 'CH4 + 2O2 → CO2 + 2H2O');
assert.deepStrictEqual(L3.atoms('Ca(OH)2'), { Ca: 1, O: 2, H: 2 });
assert.throws(() => L3.balance('H2 + O2'));

assert.strictEqual(L3.sigFigs('0.00250'), 3); assert.strictEqual(L3.roundSig(0.012345, 2), 0.012);
assert.ok(L3.checkQuantity('2500 J', '2.5 kJ').ok);
assert.ok(!L3.checkQuantity('2.5 J', '2.5 kJ').ok);
assert.ok(!L3.checkQuantity('2.50 kJ', '2.5 kJ', 2).ok);

assert.deepStrictEqual(L3.position(26), { period: 4, group: 8 });
assert.deepStrictEqual(L3.position(86), { period: 6, group: 18 });
assert.strictEqual(L3.position(57).f, 0);

for (const k of Object.keys(L3.GEN)) for (let s = 1; s < 60; s++) { const q = L3.makeQuestion(k, s * 7919); assert.ok(q.q && q.answer, k); }
const quad = L3.makeQuestion('quadratic', 42);
assert.strictEqual(L3.quickCheck(quad, `x = ${quad.values[1]} or x = ${quad.values[0]}`), true);
assert.strictEqual(L3.quickCheck(quad, 'x = 999'), false);
assert.strictEqual(L3.quickCheck(L3.makeQuestion('expand', 5), '3x'), null);
assert.strictEqual(L3.toSympy('\\frac{1}{2}x^{3} + \\sqrt{x}'), '((1)/(2))x^(3) + sqrt(x)');
assert.strictEqual(L3.toSympy('dy/dx = 3x²−2'), '3x^2-2');

// FSRS fit: students who forget fast get shorter starting gaps
assert.strictEqual(L3.fitFsrs([], L2.W), null);
const fast = []; for (let i = 0; i < 500; i++) fast.push({ first: 3, days: 1 + (i % 6), ok: i % 6 < 2, n: 1 });
const fit = L3.fitFsrs(fast, L2.W.slice());
assert.ok(fit.loss < fit.before && fit.weights[2] < L2.W[2], JSON.stringify(fit));
assert.ok(L2.setStart(fit.weights.slice(0, 4))); assert.strictEqual(L2.W[2], fit.weights[2]); L2.setStart(null);

const ics = L3.ics([{ date: '2027-05-20', title: 'Biology, paper 1' }, { date: 'bad', title: 'x' }]);
assert.ok(ics.includes('DTSTART;VALUE=DATE:20270520') && ics.includes('SUMMARY:Biology\\, paper 1') && (ics.match(/BEGIN:VEVENT/g) || []).length === 1);

assert.deepStrictEqual(L3.specPoints('4.1.1 Cell structure\nPage 12\n4.1.2 Cell division\n4.1.1 Cell structure').map(p => p.code), ['4.1.1', '4.1.2']);
assert.strictEqual(L3.bestHours([...Array(4)].map(() => ({ hour: 9, done: 1 })).concat([...Array(4)].map(() => ({ hour: 22, quit: 1 }))))[0].hour, 9);

// Anki export: the package reads back with the importer
{ const { buildApkg } = require('../anki-export.js'); const { parseApkg } = require('../anki.js');
  const { buf, count } = buildApkg([{ name: 'Bio', cards: [{ front: 'Osmosis?', back: 'Water <moves>' }] }]);
  assert.strictEqual(count, 1);
  const back = parseApkg(buf, 'x'); assert.strictEqual(back[0].cards[0].back, 'Water <moves>'); }

// Typed answers, brain dump against notes, notes sync merge.
assert.strictEqual(L3.answerScore('mitochondria', 'Mitochondria'), 100);
assert.strictEqual(L3.answerScore('The cost of the next best alternative given up', 'the next best alternative forgone'), 75);
assert.strictEqual(L3.answerScore('mitocondria', 'mitochondria'), 100);
assert.strictEqual(L3.answerScore('', 'osmosis'), 0);
assert.ok(L3.answerScore('water moves across a membrane', 'Osmosis is the movement of water across a partially permeable membrane') >= 40);
const dc = L3.dumpCheck('Osmosis is the diffusion of water across a membrane. Active transport needs energy from respiration.', 'osmosis is water diffusing across a membrane');
assert.deepStrictEqual([dc.covered.length, dc.missed.length, dc.score], [1, 1, 50]);
const mg = L3.mergeNotes([{ id: 'a', text: 'old', updated: 1 }, { id: 'b', text: 'pc', updated: 5 }], [{ id: 'a', text: 'new', updated: 2 }, { id: 'b', deleted: true, updated: 3 }]);
assert.deepStrictEqual(mg.map(n => n.text || 'del'), ['new', 'pc']);
const bs = L3.bestSentences('Neurons are cells. Synaptic transmission is sending information between neurons. The gap is the synaptic cleft. Dogs bark.', 'explain synaptic transmission', 2);
assert.deepStrictEqual(bs, ['Synaptic transmission is sending information between neurons.', 'The gap is the synaptic cleft.']);
// Every generated maths question: no broken text, and its own answer passes the quick check.
for (const k of Object.keys(L3.GEN)) for (let s = 1; s < 200; s++) {
  const q = L3.makeQuestion(k, s * 7919);
  assert.ok(!/undefined|NaN|Infinity/.test(q.q + q.answer + q.show), `${k}: ${q.q}`);
  assert.notStrictEqual(L3.quickCheck(q, q.answer), false, `${k}: ${q.answer}`);
}
const qi = { kind: 'ineq', values: [-4, 3], inside: true };
assert.strictEqual(L3.quickCheck(qi, '-4 < x < 3'), true);
assert.strictEqual(L3.quickCheck(qi, 'x < -4 or x > 3'), false);
// Flashcard mark: AI says 90 but two of three points only partly there -> the points score (75) wins.
assert.strictEqual(L3.cardScore([{ got: 'yes' }, { got: 'partly' }, { got: 'partly' }], 90), 75);
assert.strictEqual(L3.cardScore([{ got: 'yes' }], 92), 92);
assert.strictEqual(L3.cardScore([], 40), 40);
assert.strictEqual(L3.cardScore([{ got: 'no' }, { got: 'yes' }], undefined), 33);

// Mark-scheme cards: marks come from "[N marks]" or the "(1)"s; every point is one mark, capped at the total.
assert.strictEqual(L3.schemeMarks('Explain two differences. [4 marks]', 'a (1) b (1)'), 4);
assert.strictEqual(L3.schemeMarks('Name the parts', 'somatic (1) autonomic (1) motor (1)'), 3);
assert.strictEqual(L3.schemeMarks('What is osmosis?', 'Movement of water'), 0);
const pts = ['yes', 'yes', 'no', 'partly'].map(got => ({ point: 'p', got }));
assert.strictEqual(L3.cardScore(pts, 100, 4), 63);
assert.strictEqual(L3.cardScore([...pts, { point: 'alt', got: 'yes' }, { point: 'alt2', got: 'yes' }], 100, 4), 100);
assert.strictEqual(L3.cardScore(pts, 100), 70); // non-scheme cards: core point counts double, as before
console.log('mark scheme scoring ok');
