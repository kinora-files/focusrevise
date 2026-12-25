// The fourth audit (1.43): guesses that scored as right, right answers that were refused, and work that could be lost.
'use strict';
const assert = require('assert'), fs = require('fs'), os = require('os'), path = require('path'), zlib = require('zlib');
const { DatabaseSync } = require('node:sqlite');
const L = require('../renderer/logic.js'), L3 = require('../renderer/logic3.js'), ai = require('../ai.js'), Anki = require('../anki.js'), { buildApkg, zip } = require('../anki-export.js');
const bad = [], t = (name, f) => { try { f(); } catch (e) { bad.push(`${name}: ${e.message.split('\n')[0]}`); } };

t('one number', () => {
  const q = { kind: 'number', value: 5 }, is = (a, want) => assert.strictEqual(L3.quickCheck(q, a), want, a);
  for (const a of ['5', 'x = 5', '5.0', '10/2', '√25', '\\sqrt{25}', '-(-5)', '2 + 3', '(5)', '5 cm^2', 'about 5', '5 (3 s.f.)', '5, 1 d.p.']) is(a, true);
  for (const a of ['5, 6', '5 and 6', '5; 7', '5 6', '±5', '5²', '5^2', '5e2', '5!', '√5', '5 or 6']) is(a, false);
});
t('pairs, sets and intervals', () => {
  const pair = { kind: 'pair', values: { x: 2, y: -3 } }, set = { kind: 'set', values: [2, -3] }, ineq = { kind: 'ineq', values: [2, 5], inside: true }, out = { ...ineq, inside: false };
  assert.strictEqual(L3.quickCheck(pair, 'X = 2, Y = -3'), true); assert.strictEqual(L3.quickCheck(pair, 'x = 2, y = -3, y = 4'), false);
  assert.strictEqual(L3.quickCheck(set, 'x = 2, -3, 2'), true); assert.strictEqual(L3.quickCheck(set, '2, -3, 4'), false);
  for (const a of ['x ∈ (2, 5)', 'x in (2,5)', '(2, 5)', '{x : 2 < x < 5}']) assert.strictEqual(L3.quickCheck(ineq, a), true, a);
  for (const a of ['x ∈ [2, 5]', '(2, 6)', '(5, 2)', '2, 5']) assert.strictEqual(L3.quickCheck(ineq, a), false, a);
  assert.strictEqual(L3.quickCheck(out, '(-∞, 2) ∪ (5, ∞)'), true);
});
t('money', () => {
  const same = (a, b) => L3.checkQuantity(a, b).ok;
  for (const [a, b] of [['5p', '£0.05'], ['50 pence', '£0.50'], ['£5m', '£5 million'], ['5p', '5p']]) assert(same(a, b), a);
  for (const [a, b] of [['$5', '£5'], ['€5', '$5'], ['5p', '£5'], ['5', '£5']]) assert(!same(a, b), `${a} is not ${b}`);
});
t('both ways is not an answer', () => {
  const s = L3.typedScore;
  for (const [a, b] of [['demand rises or falls', 'demand rises'], ['increase/decrease', 'increase'], ['positive and negative', 'positive'], ['shifts left right', 'shifts right'], ['elastic or inelastic', 'inelastic']]) assert(s(a, b) <= 40, `${a}: ${s(a, b)}`);
  for (const [a, b] of [['demand rises. Falls in price cause it', 'demand rises'], ['price rises and quantity falls', 'price rises and quantity falls'], ['1st', 'first'], ['café', 'cafe']]) assert(s(a, b) >= 60, `${a}: ${s(a, b)}`);
});
t('question numbers', () => {
  const ns = list => L.cleanPaper(list.map(([n, question]) => ({ n, question, marks: 1 }))).map(q => q.n);
  assert.deepStrictEqual(ns([['1.1', 'one'], ['11', 'two']]), ['1.1', '11']); assert.strictEqual(ns([['2', 'one'], ['', 'two'], ['', 'two']]).length, 2);
  assert.strictEqual(new Set(['1(a)', '1a', 'Q1 (a)', '1.a'].map(L.questionKey)).size, 1); assert.strictEqual(L.questionKey('0 1 . 1'), L.questionKey('01.1'));
});
t('a shared question keeps its chapters and stars', () => {
  const q = { subject: 'Maths', level: 'alevel', topic: 'Proof', marks: 1, type: 'points', question: 'Why?', mark_scheme: ['Because (1)'], stars: 4, chapters: ['1.7 Proof'], topics: ['Proof'], graph: { title: 'g' } }, [r] = L.cleanQuestions([q]);
  assert.strictEqual(r.stars, 4); assert.deepStrictEqual([r.chapters, r.topics, r.graph], [q.chapters, q.topics, q.graph]);
  const [p] = L.cleanQuestions([{ ...q, stars: 99, chapters: 'x', graph: 'x' }]); assert(!('stars' in p) && !('chapters' in p) && !('graph' in p));
});
t('the second opinion is never the AI that marked it', () => {
  const by = opts => new Set(ai.planTries({ provider: 'gemini' }, [], { alt: true, ...opts }, p => (['gemini', 'groq'].includes(p) ? ['k'] : [])).map(x => x.provider));
  assert.deepStrictEqual([...by({})], ['groq']); assert.deepStrictEqual([...by({ not: 'groq' })], ['gemini']);
});
t('pasted cards on one line', () => {
  assert.deepStrictEqual(L3.pasteCards('Q: What is PED? A: How much demand reacts\nQ: Vitamin A. Why? A: Sight'), [['What is PED?', 'How much demand reacts'], ['Vitamin A. Why?', 'Sight']]);
});
t('Anki: pictures and tags', () => {
  const f = path.join(os.tmpdir(), `fr-a43-${process.pid}.db`), db = new DatabaseSync(f);
  db.exec('CREATE TABLE notes (id INTEGER, flds TEXT); CREATE TABLE cards (id INTEGER, nid INTEGER, did INTEGER);');
  const add = db.prepare('INSERT INTO notes VALUES (?, ?)'); add.run(1, '<img src="it\'s.png">\x1fName it'); add.run(2, '<img src="a&amp;b.png">\x1fName it'); add.run(3, '<img src="broken.png">\x1fLast');
  db.close(); const col = fs.readFileSync(f); fs.rmSync(f);
  const files = { 'collection.anki2': col, media: Buffer.from(JSON.stringify({ 0: "it's.png", 1: 'a&b.png', 2: 'broken.png' })), 0: Buffer.from('one'), 1: Buffer.from('two'), 2: Buffer.from([0x28, 0xb5, 0x2f, 0xfd, 1, 2]) };
  const [{ cards }] = Anki.parseApkg(zip(Object.entries(files)), 'x');
  assert.deepStrictEqual(cards.map(c => c.pic), ["it's.png", 'a&b.png', undefined]); assert.strictEqual(cards[2].back, 'Last');
  const [back] = Anki.parseApkg(buildApkg([{ name: 'D', cards: [{ id: 'a', front: 'F', back: 'B', tags: ['paper1', 'hard'] }] }]).buf, 'x');
  assert.deepStrictEqual(back.cards[0].tags, ['paper1', 'hard']);
});
t('a daily copy that failed is tried again', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'fr-a43-'));
  try {
    const s = require('../store.js').setup(dir, () => {}); fs.rmSync(s.backups, { recursive: true, force: true }); fs.writeFileSync(s.backups, 'in the way');
    assert.strictEqual(s.save('{"n":1}'), true); fs.rmSync(s.backups); assert.strictEqual(s.save('{"n":2}'), true);
    assert.strictEqual(fs.readdirSync(s.backups).length, 1);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});
assert.deepStrictEqual(bad, []);
console.log('audit 43 test passed');
