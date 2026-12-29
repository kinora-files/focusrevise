// A file whose first boxes are labels (Section, Type) keeps every card: 456 cards once came in as 45.
const assert = require('assert'), fs = require('fs'), os = require('os'), path = require('path'), zlib = require('zlib');
const { DatabaseSync } = require('node:sqlite');
const A = require('../anki.js'), { zip } = require('../anki-export.js');
const SECTIONS = Array.from({ length: 15 }, (_, i) => `${i + 1} Section`), TYPES = ['Concepts', 'Calculations', 'Real-world'];
const notes = SECTIONS.flatMap(s => TYPES.flatMap(t => Array.from({ length: 10 }, (_, k) => [s, t, `Question ${s} ${t} ${k}?`, `Answer ${k}`])));
const total = decks => decks.reduce((n, d) => n + new Set(d.cards.map(c => c.front + '\n' + c.back)).size, 0);

const pb = (n, t) => { const b = Buffer.from(t), l = []; let v = b.length; do { l.push((v & 127) | (v > 127 ? 128 : 0)); v >>= 7; } while (v); return Buffer.concat([Buffer.from([n << 3 | 2, ...l]), b]); };
function pack(newFormat, flds, tmpls, rows, ords = [0], name = 'Business') {
  const f = path.join(os.tmpdir(), `fr-layout-${process.pid}-${Date.now()}.db`), db = new DatabaseSync(f);
  db.exec('BEGIN; CREATE TABLE notes (id INTEGER PRIMARY KEY, mid INTEGER, tags TEXT, flds TEXT); CREATE TABLE cards (id INTEGER PRIMARY KEY, nid INTEGER, did INTEGER, ord INTEGER)');
  const names = [...new Set(rows.map(r => `Marketing::${r[0]}::${r[1]}`))];
  if (newFormat) {
    db.exec('CREATE TABLE decks (id INTEGER, name TEXT); CREATE TABLE notetypes (id INTEGER, name TEXT); CREATE TABLE fields (ntid INTEGER, ord INTEGER, name TEXT); CREATE TABLE templates (ntid INTEGER, ord INTEGER, name TEXT, config BLOB)');
    names.forEach((n, i) => db.prepare('INSERT INTO decks VALUES (?, ?)').run(i + 1, n.replace(/::/g, '\x1f')));
    db.prepare('INSERT INTO notetypes VALUES (7, ?)').run(name);
    flds.forEach((n, i) => db.prepare('INSERT INTO fields VALUES (7, ?, ?)').run(i, n));
    tmpls.forEach(([q, a], i) => db.prepare('INSERT INTO templates VALUES (7, ?, ?, ?)').run(i, 'Card', Buffer.concat([pb(1, q), pb(2, a)])));
  } else {
    db.exec('CREATE TABLE col (decks TEXT, models TEXT)');
    db.prepare('INSERT INTO col VALUES (?, ?)').run(JSON.stringify(Object.fromEntries(names.map((n, i) => [i + 1, { id: i + 1, name: n }]))),
      JSON.stringify({ 7: { id: 7, name, flds: flds.map((n, ord) => ({ name: n, ord })), tmpls: tmpls.map(([qfmt, afmt], ord) => ({ qfmt, afmt, ord })) } }));
  }
  rows.forEach((r, i) => { db.prepare('INSERT INTO notes VALUES (?, 7, ?, ?)').run(i + 1, '', r.join('\x1f')); ords.forEach(o => db.prepare('INSERT INTO cards VALUES (NULL, ?, ?, ?)').run(i + 1, names.indexOf(`Marketing::${r[0]}::${r[1]}`) + 1, o)); });
  db.exec('COMMIT'); db.close(); const b = fs.readFileSync(f); fs.rmSync(f);
  return A.parseApkg(zip(newFormat ? [['collection.anki2', Buffer.from('x')], ['collection.anki21b', zlib.zstdCompressSync(b)]] : [['collection.anki2', b]]), 'f');
}
for (const nf of [false, true]) {
  let d = pack(nf, ['Section', 'Type', 'Question', 'Answer'], [['{{#Section}}<div>{{Section}}</div>{{/Section}}{{Question}}', '{{FrontSide}}<hr id=answer>{{Answer}}']], notes);
  assert.strictEqual(d.length, 45); assert.strictEqual(total(d), 450, 'every card is kept');
  assert.strictEqual(d[0].name, 'Marketing::1 Section::Concepts');
  assert.deepStrictEqual(d[0].cards[0], { front: '1 Section\nQuestion 1 Section Concepts 0?', back: 'Answer 0', wrong: '1 Section\nConcepts' });
  // An ordinary note stays exactly as it was, so a file imported again adds nothing.
  d = pack(nf, ['Front', 'Back', 'Extra'], [['{{Front}}', '{{FrontSide}}<hr>{{Back}}<br>{{Extra}}']], [['a', 'b', 'more']]);
  assert.deepStrictEqual(d[0].cards, [{ front: 'a', back: 'b' }]);
  d = pack(nf, ['Front', 'Back'], [['{{Front}}', '{{Back}}'], ['{{Back}}', '{{Front}}']], [['a', 'b']], [0, 1], 'Basic (and reversed card)');
  assert.deepStrictEqual(d[0].cards, [{ front: 'a', back: 'b' }, { front: 'b', back: 'a' }]);
  // Several cards from one note.
  d = pack(nf, ['Firm', 'Fact', 'Date'], [['What about {{Firm}}?', '{{Fact}}'], ['When: {{Firm}}?', '{{Date}}']], [['Tesco', 'Big', '1919']], [0, 1]);
  assert.deepStrictEqual(d[0].cards.map(c => [c.front, c.back]), [['Tesco', 'Big'], ['When: Tesco?', '1919']]);
  d = pack(nf, ['Text', 'Extra'], [['{{cloze:Text}}', '{{cloze:Text}}<br>{{Extra}}']], [['{{c1::Price}} and {{c2::place}}', '']], [0, 1], 'Cloze');
  assert.strictEqual(d[0].cards.length, 2);
}
// The same table as text: with a heading, with Anki's "#columns" line, and with neither.
const rows = notes.map(r => r.join('\t')).join('\n');
for (const [head, deckCol] of [['Section\tType\tQuestion\tAnswer\n', 0], ['#separator:tab\n#columns:Section\tType\tQuestion\tAnswer\n', 0], ['', 0], ['#separator:tab\n#html:true\n#deck column:1\n', 1]]) {
  const d = A.parseText(head + rows, 'f');
  assert.strictEqual(total(d), 450, head); assert.strictEqual(d.length, deckCol ? 15 : 1);
  assert.deepStrictEqual([d[0].cards[0].front, d[0].cards[0].back], ['Question 1 Section Concepts 0?', 'Answer 0']);
}
// Front and back first, labels after: as before.
assert.deepStrictEqual(A.parseText('q1\ta1\tx\ty\nq2\ta2\tx\ty\nq3\ta3\tx\ty\nq4\ta4\tx\ty', 'f')[0].cards[0], { front: 'q1', back: 'a1' });
console.log('import layout test passed');
