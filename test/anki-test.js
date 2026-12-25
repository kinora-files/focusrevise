// Anki import tests (run by selftest.js). Builds real .apkg files (old and new format) in a temp folder.
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const zlib = require('zlib');
const { DatabaseSync } = require('node:sqlite');
const A = require('../anki.js');

// Plain text, Anki headers, tab separator, HTML, quoted multi-line field, cloze, stray quote
let d = A.parseText('#separator:tab\n#html:true\n#deck column:3\nMitosis<br>is?\tCell division\tBio::Cells\n"Two\nlines"\tYes\tBio::Cells\n{{c1::Osmosis}} moves water\t\tBio\nA 12" ruler\tis 30 cm\tBio\n', 'f');
assert.strictEqual(d.length, 2);
assert.strictEqual(d[0].name, 'Bio::Cells');
assert.deepStrictEqual(d[0].cards[0], { front: 'Mitosis\nis?', back: 'Cell division' });
assert.strictEqual(d[0].cards[1].front, 'Two\nlines');
assert.deepStrictEqual(d[1].cards[0], { front: '[...] moves water', back: 'Osmosis moves water' });
assert.deepStrictEqual(d[1].cards[1], { front: 'A 12" ruler', back: 'is 30 cm' });
// Auto-detect separators, entity decoding
assert.deepStrictEqual(A.parseText('a;b\nc;d', 'x')[0].cards, [{ front: 'a', back: 'b' }, { front: 'c', back: 'd' }]);
assert.strictEqual(A.parseText('#separator:Pipe\nH&amp;M|x', 'x')[0].cards[0].front, 'H&M');

// Minimal zip writer (stored, no compression) for the .apkg fixtures
function zip(files) {
  const locals = [], centrals = []; let off = 0;
  for (const [name, data] of Object.entries(files)) {
    const n = Buffer.from(name);
    const lh = Buffer.alloc(30); lh.writeUInt32LE(0x04034b50, 0); lh.writeUInt32LE(data.length, 18); lh.writeUInt32LE(data.length, 22); lh.writeUInt16LE(n.length, 26);
    const ch = Buffer.alloc(46); ch.writeUInt32LE(0x02014b50, 0); ch.writeUInt32LE(data.length, 20); ch.writeUInt32LE(data.length, 24); ch.writeUInt16LE(n.length, 28); ch.writeUInt32LE(off, 42);
    locals.push(lh, n, data); centrals.push(ch, n); off += 30 + n.length + data.length;
  }
  const cd = Buffer.concat(centrals), end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(centrals.length / 2, 8); end.writeUInt16LE(centrals.length / 2, 10); end.writeUInt32LE(cd.length, 12); end.writeUInt32LE(off, 16);
  return Buffer.concat([...locals, cd, end]);
}
function makeDb(newFormat) {
  const f = path.join(os.tmpdir(), `fr-test-${newFormat}-${Date.now()}.db`);
  const db = new DatabaseSync(f);
  db.exec('CREATE TABLE notes (id INTEGER, flds TEXT); CREATE TABLE cards (id INTEGER, nid INTEGER, did INTEGER);');
  if (newFormat) { db.exec('CREATE TABLE decks (id INTEGER, name TEXT)'); db.prepare('INSERT INTO decks VALUES (?, ?)').run(5, 'Chem\x1fBonding'); }
  else { db.exec('CREATE TABLE col (decks TEXT)'); db.prepare('INSERT INTO col VALUES (?)').run(JSON.stringify({ 5: { id: 5, name: 'Chem::Bonding' } })); }
  db.prepare('INSERT INTO notes VALUES (1, ?)').run('Ionic bond?\x1fTransfer of electrons');
  db.prepare('INSERT INTO cards VALUES (10, 1, 5)').run();
  db.prepare('INSERT INTO cards VALUES (11, 1, 5)').run(); // two cards, one note: import once
  db.close();
  const buf = fs.readFileSync(f); fs.rmSync(f); return buf;
}
for (const newFormat of [false, true]) {
  const db = makeDb(newFormat);
  const files = newFormat ? { 'collection.anki2': Buffer.from('placeholder'), 'collection.anki21b': zlib.zstdCompressSync(db) } : { 'collection.anki2': db };
  const decks = A.parseApkg(zip(files), 'file');
  assert.deepStrictEqual(decks, [{ name: 'Chem::Bonding', cards: [{ front: 'Ionic bond?', back: 'Transfer of electrons' }] }]);
}
assert.throws(() => A.parseApkg(Buffer.from('not a zip'), 'x'), /not a valid/);

// Pictures: old packages (JSON media map) and new ones (zstd protobuf map, zstd files)
for (const newFormat of [false, true]) {
  const f = path.join(os.tmpdir(), `fr-img-${newFormat}-${Date.now()}.db`);
  const db = new DatabaseSync(f);
  db.exec('CREATE TABLE notes (id INTEGER, flds TEXT); CREATE TABLE cards (id INTEGER, nid INTEGER, did INTEGER);');
  db.prepare('INSERT INTO notes VALUES (1, ?)').run('<img src="cell%20a.png">\x1fNucleus');
  db.close();
  const col = fs.readFileSync(f); fs.rmSync(f);
  const png = Buffer.from('89504e470d0a1a0a', 'hex');
  const name = Buffer.from('cell a.png');
  const proto = Buffer.concat([Buffer.from([10, name.length + 2, 10, name.length]), name]);
  const files = newFormat
    ? { 'collection.anki21b': zlib.zstdCompressSync(col), media: zlib.zstdCompressSync(proto), 0: zlib.zstdCompressSync(png) }
    : { 'collection.anki2': col, media: Buffer.from(JSON.stringify({ 0: 'cell a.png' })), 0: png };
  const [deck] = A.parseApkg(zip(files), 'pics');
  assert.deepStrictEqual(deck.cards[0], { front: '(see picture)', back: 'Nucleus', img: 'data:image/png;base64,' + png.toString('base64'), pic: 'cell%20a.png' });
}
