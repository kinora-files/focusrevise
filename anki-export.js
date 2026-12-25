// Export FocusRevise decks as an Anki package (.apkg, the classic format every Anki version imports).
// Main process only. Node built-ins: node:sqlite for the collection, zlib for the zip.
const fs = require('fs');
const os = require('os');
const path = require('path');
const zlib = require('zlib');
const crypto = require('crypto');
const { mathSegments, isCloze, clozeSides } = require('./renderer/logic');

const SCHEMA = `
CREATE TABLE col (id integer primary key, crt integer not null, mod integer not null, scm integer not null, ver integer not null, dty integer not null, usn integer not null, ls integer not null, conf text not null, models text not null, decks text not null, dconf text not null, tags text not null);
CREATE TABLE notes (id integer primary key, guid text not null, mid integer not null, mod integer not null, usn integer not null, tags text not null, flds text not null, sfld integer not null, csum integer not null, flags integer not null, data text not null);
CREATE TABLE cards (id integer primary key, nid integer not null, did integer not null, ord integer not null, mod integer not null, usn integer not null, type integer not null, queue integer not null, due integer not null, ivl integer not null, factor integer not null, reps integer not null, lapses integer not null, left integer not null, odue integer not null, odid integer not null, flags integer not null, data text not null);
CREATE TABLE revlog (id integer primary key, cid integer not null, usn integer not null, ease integer not null, ivl integer not null, lastIvl integer not null, factor integer not null, time integer not null, type integer not null);
CREATE TABLE graves (usn integer not null, oid integer not null, type integer not null);`;

const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\n/g, '<br>');

// Anki shows maths only between \( \) or \[ \]: $x^2$ would stay as typed. "$5" is money and stays.
function ankiMaths(t) {
  const s = String(t ?? ''); if (!s.includes('$')) return s;
  const parts = mathSegments(s);
  return parts.some(p => p.tex !== undefined) ? parts.map(p => (p.tex === undefined ? p.text : p.display ? `\\[${p.tex}\\]` : `\\(${p.tex}\\)`)).join('') : s;
}

function zip(entries) {
  const parts = [], dir = [];
  let off = 0;
  for (const [name, data] of entries) {
    const n = Buffer.from(name), raw = Buffer.from(data), comp = zlib.deflateRawSync(raw), crc = zlib.crc32(raw);
    const h = Buffer.alloc(30);
    h.writeUInt32LE(0x04034b50, 0); h.writeUInt16LE(20, 4); h.writeUInt16LE(8, 8); h.writeUInt32LE(crc, 14);
    h.writeUInt32LE(comp.length, 18); h.writeUInt32LE(raw.length, 22); h.writeUInt16LE(n.length, 26);
    const c = Buffer.alloc(46);
    c.writeUInt32LE(0x02014b50, 0); c.writeUInt16LE(20, 4); c.writeUInt16LE(20, 6); c.writeUInt16LE(8, 10); c.writeUInt32LE(crc, 16);
    c.writeUInt32LE(comp.length, 20); c.writeUInt32LE(raw.length, 24); c.writeUInt16LE(n.length, 28); c.writeUInt32LE(off, 42);
    parts.push(h, n, comp); dir.push(c, n); off += 30 + n.length + comp.length;
  }
  const d = Buffer.concat(dir), e = Buffer.alloc(22);
  e.writeUInt32LE(0x06054b50, 0); e.writeUInt16LE(entries.length, 8); e.writeUInt16LE(entries.length, 10); e.writeUInt32LE(d.length, 12); e.writeUInt32LE(off, 16);
  return Buffer.concat([...parts, d, e]);
}

// decks: [{name, cards: [{front, back, img?}]}]
function buildApkg(decks) {
  const { DatabaseSync } = require('node:sqlite');
  const tmp = path.join(os.tmpdir(), `focusrevise-export-${process.pid}-${Date.now()}.anki2`);
  const db = new DatabaseSync(tmp);
  try {
    db.exec(SCHEMA);
    const now = Date.now(), sec = Math.floor(now / 1000), mid = 1719000000001; // always the same card type: with a new one each time, Anki skips the cards it already has instead of updating them
    const model = { id: mid, name: 'FocusRevise Basic', type: 0, mod: sec, usn: -1, sortf: 0, did: 1, tags: [], vers: [], req: [[0, 'all', [0]]],
      tmpls: [{ name: 'Card 1', ord: 0, qfmt: '{{Front}}', afmt: '{{FrontSide}}<hr id=answer>{{Back}}', did: null, bqfmt: '', bafmt: '' }],
      flds: ['Front', 'Back'].map((name, ord) => ({ name, ord, sticky: false, rtl: false, font: 'Arial', size: 20, media: [] })),
      css: '.card { font-family: Arial; font-size: 22px; text-align: center; color: black; background-color: white; } img { max-width: 90%; }',
      latexPre: '\\documentclass[12pt]{article}\n\\special{papersize=3in,5in}\n\\usepackage{amssymb,amsmath}\n\\pagestyle{empty}\n\\setlength{\\parindent}{0in}\n\\begin{document}\n', latexPost: '\\end{document}' };
    const deckObj = (id, name) => ({ id, name, mod: sec, usn: -1, lrnToday: [0, 0], revToday: [0, 0], newToday: [0, 0], timeToday: [0, 0], collapsed: false, browserCollapsed: false, desc: '', dyn: 0, conf: 1, extendNew: 10, extendRev: 50 });
    const deckJson = { 1: deckObj(1, 'Default') };
    const dconf = { 1: { id: 1, name: 'Default', mod: 0, usn: 0, maxTaken: 60, autoplay: true, timer: 0, replayq: true, dyn: false,
      new: { delays: [1, 10], ints: [1, 4, 0], initialFactor: 2500, order: 1, perDay: 20, bury: false },
      rev: { perDay: 200, ease4: 1.3, ivlFct: 1, maxIvl: 36500, bury: false, hardFactor: 1.2 },
      lapse: { delays: [10], mult: 0, minInt: 1, leechFails: 8, leechAction: 1 } } };
    const media = {}, files = [];
    const insNote = db.prepare('INSERT INTO notes VALUES (?, ?, ?, ?, -1, ?, ?, ?, ?, 0, \'\')');
    const insCard = db.prepare('INSERT INTO cards VALUES (?, ?, ?, 0, ?, -1, 0, 0, ?, 0, 0, 0, 0, 0, 0, 0, 0, \'\')');
    let id = now, due = 0, n = 0;
    decks.forEach((d, i) => {
      const did = now + 1000 + i;
      deckJson[did] = deckObj(did, ['FocusRevise', ...String(d.group || '').split('::').filter(Boolean), String(d.name || 'Deck').replace(/::/g, ' ')].join('::'));
      for (const c of d.cards || []) {
        // A fill-the-gap card goes as question and answer: "{{glucose}}" on the front would give it away.
        const [f, b] = isCloze(c.front) ? clozeSides(c.front, c.back) : [c.front, c.back];
        let back = esc(ankiMaths(b));
        const m = /^data:image\/(png|jpe?g|gif|webp);base64,(.+)$/.exec(c.img || '');
        // Named after the picture itself: "focusrevise-0.jpg" from another export would be a different picture.
        if (m) { const pic = Buffer.from(m[2], 'base64'), f = `focusrevise-${crypto.createHash('sha1').update(pic).digest('hex').slice(0, 12)}.${m[1].replace('jpeg', 'jpg')}`; if (!Object.values(media).includes(f)) { media[files.length] = f; files.push([String(files.length), pic]); } back += `<br><img src="${f}">`; }
        const front = esc(ankiMaths(f)), nid = ++id, cid = ++id;
        const csum = parseInt(crypto.createHash('sha1').update(String(c.front ?? '')).digest('hex').slice(0, 8), 16);
        // The same card always has the same id, so exporting again updates it in Anki instead of adding a second one.
        insNote.run(nid, c.id ? crypto.createHash('sha1').update(`focusrevise:${c.id}`).digest('base64').slice(0, 10) : crypto.randomBytes(8).toString('base64').slice(0, 10), mid, sec, c.tags?.length ? ` ${c.tags.join(' ')} ` : '', `${front}\x1f${back}`, front, csum);
        insCard.run(cid, nid, did, sec, ++due);
        n++;
      }
    });
    db.prepare('INSERT INTO col VALUES (1, ?, ?, ?, 11, 0, 0, 0, ?, ?, ?, ?, \'{}\')').run(sec - (sec % 86400), now, now,
      JSON.stringify({ nextPos: due + 1, curDeck: 1, sortType: 'noteFld', sortBackwards: false, addToCur: true }), JSON.stringify({ [mid]: model }), JSON.stringify(deckJson), JSON.stringify(dconf));
    db.close();
    const out = zip([['collection.anki2', fs.readFileSync(tmp)], ['media', JSON.stringify(media)], ...files]);
    return { buf: out, count: n };
  } finally { try { db.close(); } catch { /* closed */ } fs.rmSync(tmp, { force: true }); }
}

module.exports = { buildApkg, zip };
