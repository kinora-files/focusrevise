// Import Anki flashcards: plain-text exports (.txt/.csv/.tsv) and deck packages (.apkg/.colpkg).
// Runs in the main process. Uses only Node built-ins (zlib for zip + zstd, node:sqlite for the collection).
const fs = require('fs');
const os = require('os');
const crypto = require('node:crypto');
const path = require('path');
const zlib = require('zlib');
const { decodeText } = require('./renderer/logic');

// ---------- Text helpers ----------
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻', SUB = '₀₁₂₃₄₅₆₇₈₉₊₋';
// x<sup>2</sup> is x², not x2.
const script = (map, mark) => (_, s) => { const t = s.replace(/<[^>]+>/g, '').trim().replace(/[−–]/g, '-'); return /^[\d+-]+$/.test(t) ? [...t].map(c => map['0123456789+-'.indexOf(c)]).join('') : t ? `${mark}{${t}}` : ''; };
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ndash: '–', mdash: '—', lsquo: '‘', rsquo: '’', ldquo: '“', rdquo: '”', hellip: '…', bull: '•', middot: '·', times: '×', divide: '÷', plusmn: '±', minus: '−', deg: '°',
  le: '≤', ge: '≥', ne: '≠', asymp: '≈', rarr: '→', larr: '←', harr: '↔', uarr: '↑', darr: '↓', pound: '£', euro: '€', frac12: '½', frac14: '¼', frac34: '¾', sup2: '²', sup3: '³', alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', theta: 'θ', lambda: 'λ', mu: 'μ', pi: 'π', sigma: 'σ', omega: 'ω', Delta: 'Δ', Sigma: 'Σ', Omega: 'Ω', eacute: 'é', egrave: 'è', ecirc: 'ê', agrave: 'à', ccedil: 'ç', uuml: 'ü', ouml: 'ö', auml: 'ä', ntilde: 'ñ' };
function htmlToText(s) {
  return String(s || '').replace(/<(style|script)\b[^>]*>[\s\S]*?<\/\1>/gi, '')
    .replace(/<sup[^>]*>(.*?)<\/sup>/gis, script(SUP, '^')).replace(/<sub[^>]*>(.*?)<\/sub>/gis, script(SUB, '_'))
    // Anki's three ways to write maths.
    .replace(/\[\$\$\](.*?)\[\/\$\$\]/gs, '\\[$1\\]').replace(/\[\$\](.*?)\[\/\$\]/gs, '\\($1\\)').replace(/<anki-mathjax[^>]*>(.*?)<\/anki-mathjax>/gis, '\\($1\\)')
    .replace(/\[latex\](.*?)\[\/latex\]/gis, (_, t) => (/\$|\\[([]/.test(t) ? t : `\\(${t}\\)`))
    .replace(/<br\s*\/?>|<\/div>|<\/p>|<\/li>/gi, '\n')
    .replace(/<img[^>]*>/gi, ' [picture] ')
    .replace(/\[sound:[^\]]*\]/g, '')
    // "x < 5 and y > 3" and "a <b then c> d" are maths: a tag has a whole word, or a letter with nothing but settings after it.
    .replace(/<\/?(?:[a-z][\w:-]{2,}(?![\w:-])[^>]*|[a-z][a-z0-9]?(?:\s+[\w:-]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>"']+))*\s*\/?)>|<!--[\s\S]*?-->|<![a-z][^>]*>/gi, '')
    .replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi, (m, e) => {
      if (e[0] !== '#') return ENT[e] ?? ENT[e.toLowerCase()] ?? m;
      const n = /^#x/i.test(e) ? parseInt(e.slice(2), 16) : Number(e.slice(1));
      return n <= 0x10ffff ? String.fromCodePoint(n) : m; // one broken character must not stop the whole import
    })
    .replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
}

// Cloze notes ({{c1::answer::hint}}), as Anki makes them: one card for each number, with only that number's gaps hidden.
// {{c1,2::x}} is a gap on cards 1 and 2, gaps can sit inside gaps, and "}}" inside maths may be part of the maths.
function clozeTree(text) {
  const root = { kids: [] }, stack = [root], nums = new Set(); let maths = '', depth = 0;
  const add = s => { const k = stack.at(-1).kids; if (typeof k.at(-1) === 'string') k[k.length - 1] += s; else k.push(s); };
  for (let i = 0; i < text.length;) {
    const open = /^\{\{c([\d,]+)::/.exec(text.slice(i, i + 40)), two = text.slice(i, i + 2);
    if (open) { const n = { nums: open[1].split(',').filter(Boolean).map(Number), kids: [], src: open[0], maths, depth }; stack.push(n); depth = 0; i += open[0].length; continue; }
    if (!maths && (two === '\\(' || two === '\\[') && text.indexOf(two === '\\(' ? '\\)' : '\\]', i) > 0) { maths = two; depth = 0; } else if (maths && two === (maths === '\\(' ? '\\)' : '\\]')) { maths = ''; }
    if (two === '}}' && stack.length > 1 && !(maths && depth > 0)) {
      const n = stack.pop(); depth = n.depth; n.nums.forEach(x => nums.add(x));
      const at = n.kids.findIndex(k => typeof k === 'string' && k.includes('::')); // the hint comes after "::"
      if (at >= 0) { const [a, ...h] = n.kids[at].split('::'); n.hint = [h.join('::'), ...n.kids.slice(at + 1).map(k => (typeof k === 'string' ? k : ''))].join('').trim(); n.kids = [...n.kids.slice(0, at), a]; }
      stack.at(-1).kids.push(n); i += 2; continue;
    }
    if (maths && text[i] === '{' && text[i - 1] !== '\\') depth++; else if (maths && text[i] === '}' && text[i - 1] !== '\\') depth = Math.max(0, depth - 1);
    add(two === '\\(' || two === '\\)' || two === '\\[' || two === '\\]' ? two : text[i]); i += two === '\\(' || two === '\\)' || two === '\\[' || two === '\\]' ? 2 : 1;
  }
  while (stack.length > 1) { const n = stack.pop(); stack.at(-1).kids.push(n.src, ...n.kids); } // never closed: only text
  return { root, nums: [...nums].sort((a, b) => a - b) };
}
function clozeCards(text) {
  if (!/\{\{c[\d,]+::/.test(text)) return null;
  const { root, nums } = clozeTree(text); if (!nums.length) return null;
  const show = (n, hide) => (typeof n === 'string' ? n : n.nums && hide && (hide === true || n.nums.includes(hide)) ? `[${n.hint || '...'}]` : n.kids.map(k => show(k, hide)).join(''));
  const back = show(root), all = show(root, true);
  if (nums.length === 1) return [{ front: all, back }];
  const note = crypto.createHash('sha1').update(text).digest('hex').slice(0, 10); // keeps the cards of one note apart in a session
  return nums.map(n => ({ front: show(root, n), back, note, all })); // all: how versions before 1.40 imported it, as one card
}

// media(name) -> data URL or null. The first picture on a note goes on the card.
// Returns a list: a note can make more than one card. both: Anki's "Basic (and reversed card)".
function toCards(fields, media, plain, both) {
  const src = media && fields.map(x => String(x).match(/<img[^>]*?src=(?:"([^"]+)"|'([^']+)'|([^\s"'>]+))/i)).find(Boolean); // "it's.jpg" has a ' in it
  const pic = src && (src[1] || src[2] || src[3]).replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&amp;/g, '&'), img = pic ? media(pic) : null;
  const f = fields.map(x => (plain ? String(x || '').trim() : htmlToText(x))).map(x => (img ? x.replace(/\s*\[picture\]\s*/g, ' ').trim() : x));
  if (media && !f[1]) f[1] = f.slice(2).find(Boolean) || ''; // a note type with an empty second box ("Hint") keeps its answer further on
  if (img) { f[0] ||= '(see picture)'; f[1] ||= '(see picture)'; }
  const list = cardsOf(f), [card] = list;
  if (both && card && !card.note && !img && card.front !== card.back) return [card, { front: card.back, back: card.front }];
  return img ? list.map(c => ({ ...c, img, pic })) : list; // pic: its file name tells two cards with the same words apart
}
function cardsOf(f) {
  const cloze = clozeCards(f[0]);
  if (cloze) return f[1] ? cloze.map(c => ({ ...c, back: `${c.back}\n\n${f[1]}` })) : cloze;
  return f[0] && f[1] ? [{ front: f[0], back: f[1] }] : [];
}
// ---------- Card layouts: which boxes of a note go on the front and the back ----------
// "{{Section}}: {{Question}}" with the note's own boxes put in, as Anki shows it.
function fill(fmt, box) {
  let s = String(fmt || ''), was;
  do { was = s; s = s.replace(/\{\{([#^])([^{}]+)\}\}((?:(?!\{\{[#^/])[\s\S])*?)\{\{\/\2\}\}/g, (_, k, n, t) => (!!String(box[n.trim()] || '').trim() === (k === '#') ? t : '')); } while (s !== was);
  return s.replace(/\{\{([^{}]+)\}\}/g, (_, n) => { const name = n.split(':').pop().trim(); return name === 'FrontSide' || /^tts\b/.test(n.trim()) ? '' : String(box[name] ?? box[n.trim()] ?? ''); });
}
const uses = (fmt, name) => [...String(fmt || '').matchAll(/\{\{([^{}]+)\}\}/g)].some(m => m[1].split(':').pop().trim() === name);
// The cards of one note. Most notes are "front, back" and more boxes. Where the layout says otherwise ("Section, Type, Question, Answer")
// the layout decides: taking the first two boxes made every card of a deck the same, and all but one were left out.
function noteCards(fields, media, type, ords) {
  const cards = toCards(fields, media, false, ords.length === 2 && ords[1] === 1 && REVERSED.test(type?.name || ''));
  if (!type?.tmpls?.length || type.flds.length < 2 || fields.some(f => /\{\{c[\d,]+::/.test(f)) || type.tmpls.some(t => /\{\{(?:[^{}]*:)?cloze:/.test(t.q))) return cards;
  const [a, b] = type.flds, plain = t => uses(t.q, a) && uses(t.a, b), box = Object.fromEntries(type.flds.map((n, i) => [n, fields[i] || '']));
  const made = t => { const q = fill(t.q, box); return htmlToText(q) || /<img/i.test(q) ? toCards([q, fill(t.a, box)], media, false, false) : []; };
  const first = type.tmpls[0], one = plain(first);
  const list = one ? cards : made(first).map(c => (cards[0] ? { ...c, wrong: `${cards[0].front}\n${cards[0].back}` } : c)); // wrong: how versions before 1.47 imported it
  if (one && cards.length > 1) return cards; // "and reversed"
  const seen = new Set(list.map(c => `${c.front}\n${c.back}`));
  for (const o of ords) if (o > 0 && type.tmpls[o]) for (const c of made(type.tmpls[o])) { const k = `${c.front}\n${c.back}`; if (!seen.has(k)) { seen.add(k); list.push(c); } }
  return list.length ? list : cards;
}
// Two texts (fields 1 and 2) out of Anki's own packing of a card layout.
function layoutOf(blob) {
  const b = Buffer.from(blob || []), out = ['', '']; let p = 0;
  const varint = () => { let v = 0, sh = 0, x; do { x = b[p++]; v += (x & 127) * 2 ** sh; sh += 7; } while (x & 128 && p < b.length); return v; };
  while (p < b.length) {
    const t = varint(), wt = t & 7;
    if (wt === 2) { const l = varint(), n = t >> 3; if (n === 1 || n === 2) out[n - 1] = b.toString('utf8', p, p + l); p += l; }
    else if (wt === 0) varint(); else if (wt === 5) p += 4; else if (wt === 1) p += 8; else break;
  }
  return { q: out[0], a: out[1] };
}
const withTags = (cards, tags) => { const t = String(tags || '').split(/\s+/).filter(x => x && !/^(leech|marked)$/i.test(x)); return t.length ? cards.map(c => ({ ...c, tags: t })) : cards; };

// ---------- Plain-text export ----------
// Anki headers: #separator:Tab|Comma|Semicolon|Space|Pipe|Colon (or the character), #html:true,
// #notetype column:N, #deck column:N, #tags column:N, #guid column:N (1-based).
const REVERSED = /\breversed?\b/i; // the note type's name
const FRONT = /^\s*(front|question|term|word|prompt)s?\s*$/i, BACK = /^\s*(back|answer|definition|meaning)s?\s*$/i; // names of columns
const SEPS = { tab: '\t', comma: ',', semicolon: ';', space: ' ', pipe: '|', colon: ':' };
function splitLine(line, sep) {
  const out = []; let cur = '', q = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (q) {
      if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; } else if (ch === '"') q = false; else cur += ch;
    } else if (ch === '"' && cur === '') q = true;
    else if (ch === sep) { out.push(cur); cur = ''; } else cur += ch;
  }
  if (q) return line.split(sep); // a " that never closes is only a sign in the text
  out.push(cur);
  return out;
}
// Join physical lines that are inside a quoted field (Anki quotes fields containing newlines).
function records(body, sep) {
  const lines = body.split(/\r?\n/), recs = [], quotes = s => (s.match(/"/g) || []).length;
  for (let i = 0; i < lines.length; i++) {
    let to = i;
    // Only quoted fields can span lines; a stray " inside plain text (e.g. 12" ruler) must not swallow the next lines.
    if (lines[i].startsWith('"') || lines[i].includes(`${sep}"`)) {
      let n = quotes(lines[i]);
      while (n % 2 && to + 1 < lines.length && to - i < 300) n += quotes(lines[++to]);
      if (n % 2) to = i; // it never closes: this line stands alone, and the cards after it are kept
    }
    recs.push(lines.slice(i, to + 1).join('\n')); i = to;
  }
  return recs;
}
function parseText(text, fallbackName) {
  const lines = text.replace(/^﻿/, '').split(/\r?\n/);
  const meta = {};
  let i = 0;
  for (; i < lines.length && lines[i].startsWith('#'); i++) {
    const m = lines[i].match(/^#([\w ]+):(.*)$/);
    if (m) meta[m[1].trim().toLowerCase()] = m[2].trim();
  }
  const body = lines.slice(i).join('\n');
  let sep = meta.separator ? (SEPS[meta.separator.toLowerCase()] ?? meta.separator) : null;
  // The sign that splits the most lines (one answer with a ";" in it must not decide for the whole file).
  if (!sep) { const n = s => body.split(/\r?\n/).filter(l => l.trim() && splitLine(l, s).length > 1).length; sep = ['\t', ';', ','].reduce((a, b) => (n(b) > n(a) ? b : a)); }
  const skip = new Set(['notetype column', 'deck column', 'tags column', 'guid column']
    .map(k => Number(meta[k]) - 1).filter(n => n >= 0));
  const deckCol = Number(meta['deck column']) - 1, tagCol = Number(meta['tags column']) - 1, typeCol = Number(meta['notetype column']) - 1;
  const decks = {}; let first = !i;
  const rows = records(body, sep).filter(r => r.trim()).map(r => splitLine(r, sep));
  // A plain "word, answer" list: a comma inside the answer belongs to the answer.
  const pairs = !meta.separator && sep !== '\t' && rows.filter(r => r.length === 2).length > rows.length / 2;
  // Which columns are the front and the back. Named in a heading, or in Anki's "#columns" line; else the first two that are not
  // there for something else. A file sorted into "Section, Type, Question, Answer" says the same in its first two on every line.
  const free = Array.from({ length: Math.max(0, ...rows.map(r => r.length)) }, (_, n) => n).filter(n => !skip.has(n));
  const at = names => { const f = free.find(n => FRONT.test(names[n] || '')), b = free.find(n => BACK.test(names[n] || '')); return f >= 0 && b >= 0 ? [f, b] : null; };
  const named = !pairs && free.length > 2 && (at(rows[0] || []) || (meta.columns && at(splitLine(meta.columns, sep))));
  let front = named || null;
  if (named && first && at(rows[0])) rows.shift();
  if (!named && !pairs && free.length > 2 && rows.length > 3) {
    const kinds = ns => new Set(rows.map(r => ns.map(n => r[n] || '').join('\t'))).size, enough = rows.length * 0.8;
    if (kinds(free.slice(0, 2)) < rows.length / 2 || (rows.length > 9 && kinds(free.slice(0, 1)) <= rows.length / 5)) { const f = free.find((n, i) => i < free.length - 1 && kinds([n]) >= enough); if (f !== undefined) front = [f, free[free.indexOf(f) + 1]]; }
  }
  const wrongOf = (cols, c) => { const [w] = toCards(cols.filter((_, n) => !skip.has(n)), null, meta.html === 'false'); return w && w.back !== c.back ? { ...c, wrong: `${w.front}\n${w.back}` } : c; };
  for (const row of rows) {
    const cols = pairs && row.length > 2 ? [row[0], row.slice(1).join(sep)] : row, head = first; first = false;
    // A table's heading row ("Question, Answer") is not a card.
    if (head && FRONT.test(cols[0]) && BACK.test(cols[1] || '')) continue;
    let cards = toCards(front ? front.map(n => cols[n]) : cols.filter((_, n) => !skip.has(n)), null, meta.html === 'false', REVERSED.test(cols[typeCol] || meta.notetype || ''));
    if (front) cards = cards.map(c => wrongOf(cols, c));
    if (!cards.length) continue;
    const name = deckCol >= 0 && cols[deckCol] ? cols[deckCol].trim() : fallbackName; // keeps Anki's "Parent::Child" tree
    (decks[name] ||= []).push(...withTags(cards, cols[tagCol]));
  }
  return Object.entries(decks).map(([name, cards]) => ({ name, cards }));
}

// ---------- .apkg (zip) ----------
function unzip(buf) {
  let eocd = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65557); i--) if (buf.readUInt32LE(i) === 0x06054b50) { eocd = i; break; }
  if (eocd < 0) throw new Error('This is not a valid Anki package.');
  const count = buf.readUInt16LE(eocd + 10);
  let p = buf.readUInt32LE(eocd + 16);
  const files = {};
  for (let n = 0; n < count; n++) {
    if (buf.readUInt32LE(p) !== 0x02014b50) break;
    const method = buf.readUInt16LE(p + 10), size = buf.readUInt32LE(p + 20);
    const nameLen = buf.readUInt16LE(p + 28), extraLen = buf.readUInt16LE(p + 30), commentLen = buf.readUInt16LE(p + 32);
    const local = buf.readUInt32LE(p + 42);
    const name = buf.toString('utf8', p + 46, p + 46 + nameLen);
    const start = local + 30 + buf.readUInt16LE(local + 26) + buf.readUInt16LE(local + 28);
    const raw = buf.subarray(start, start + size);
    files[name] = () => (method === 8 ? zlib.inflateRawSync(raw) : raw);
    p += 46 + nameLen + extraLen + commentLen;
  }
  return files;
}

// Media index: file name in the note -> zip entry name ("0", "1", ...).
// Old packages: JSON {"0": "pic.jpg"}. New ones: zstd-compressed protobuf (repeated entry { string name = 1 }).
function mediaIndex(files) {
  if (!files.media) return {};
  let raw = files.media();
  try { return Object.fromEntries(Object.entries(JSON.parse(raw.toString('utf8'))).map(([k, v]) => [v, k])); } catch { /* new format */ }
  try { raw = zlib.zstdDecompressSync(raw); } catch { return {}; }
  const out = {}; let p = 0, idx = 0;
  const varint = () => { let v = 0, sh = 0, b; do { b = raw[p++]; v += (b & 127) * 2 ** sh; sh += 7; } while (b & 128 && p < raw.length); return v; };
  while (p < raw.length) {
    if (varint() !== 10) break; // field 1, length-delimited
    const end = varint() + p;
    while (p < end) {
      const t = varint(), wt = t & 7;
      if (wt === 2) { const l = varint(); if (t >> 3 === 1) out[raw.toString('utf8', p, p + l)] = String(idx); p += l; }
      else if (wt === 0) varint(); else if (wt === 5) p += 4; else if (wt === 1) p += 8; else break;
    }
    p = end; idx++;
  }
  return out;
}
const MIME = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', gif: 'image/gif', webp: 'image/webp', bmp: 'image/bmp' };
const MAX_PICS = 300, MAX_PIC_BYTES = 3e6; // the renderer shrinks each one before saving
function mediaReader(files) {
  const index = mediaIndex(files); let used = 0;
  return name => {
    let n = name; try { n = decodeURIComponent(name); } catch { /* keep */ }
    const entry = files[index[n] ?? index[name]], mime = MIME[(n.split('.').pop() || '').toLowerCase()];
    if (!entry || !mime || used >= MAX_PICS) return null;
    let b;
    try {
      b = entry();
      if (b.length >= 4 && b.readUInt32LE(0) === 0xfd2fb528) b = zlib.zstdDecompressSync(b); // new packages compress each file
    } catch { return null; } // one damaged picture must not stop the whole import
    if (b.length > MAX_PIC_BYTES) return null;
    used++;
    return `data:${mime};base64,${b.toString('base64')}`;
  };
}

function readCollection(db, fallbackName, media) {
  const { DatabaseSync } = require('node:sqlite');
  const tmp = path.join(os.tmpdir(), `focusrevise-anki-${process.pid}-${Date.now()}.db`);
  let d;
  try {
    fs.writeFileSync(tmp, db);
    d = new DatabaseSync(tmp, { readOnly: true });
    const deckNames = {};
    try { for (const r of d.prepare('SELECT id, name FROM decks').all()) deckNames[r.id] = String(r.name).replace(/\x1f/g, '::'); }
    catch { // older collections keep decks as JSON in the col table
      try { for (const x of Object.values(JSON.parse(d.prepare('SELECT decks FROM col').get().decks))) deckNames[x.id] = String(x.name); } catch { /* none */ }
    }
    const get = more => d.prepare(`SELECT n.flds AS flds, ${more} MIN(c.did) AS did FROM notes n LEFT JOIN cards c ON c.nid = n.id GROUP BY n.rowid`).all();
    let rows; try { rows = get("n.tags AS tags, n.mid AS mid, GROUP_CONCAT(DISTINCT c.ord) AS ords,"); } catch { rows = get(''); } // a cut-down file from another app
    const types = {};
    try {
      for (const r of d.prepare('SELECT id, name FROM notetypes').all()) types[r.id] = { name: String(r.name), flds: [], tmpls: [] };
      try {
        for (const r of d.prepare('SELECT ntid, ord, name FROM fields').all()) if (types[r.ntid]) types[r.ntid].flds[r.ord] = String(r.name);
        for (const r of d.prepare('SELECT ntid, ord, config FROM templates').all()) if (types[r.ntid]) types[r.ntid].tmpls[r.ord] = layoutOf(r.config);
      } catch { /* the name alone will do */ }
    } catch {
      try {
        for (const x of Object.values(JSON.parse(d.prepare('SELECT models FROM col').get().models))) {
          const inOrder = l => [...(l || [])].sort((a, b) => (a.ord ?? 0) - (b.ord ?? 0));
          types[x.id] = { name: String(x.name), flds: inOrder(x.flds).map(f => String(f.name)), tmpls: inOrder(x.tmpls).map(t => ({ q: t.qfmt, a: t.afmt })) };
        }
      } catch { /* none */ }
    }
    const decks = {};
    for (const r of rows) {
      const cards = noteCards(String(r.flds).split('\x1f'), media, types[r.mid], String(r.ords ?? '').split(',').filter(Boolean).map(Number).sort((a, b) => a - b));
      if (!cards.length) continue;
      const name = deckNames[r.did] && deckNames[r.did] !== 'Default' ? deckNames[r.did] : fallbackName;
      (decks[name] ||= []).push(...withTags(cards, r.tags));
    }
    return Object.entries(decks).map(([name, cards]) => ({ name, cards }));
  } finally { d?.close(); fs.rmSync(tmp, { force: true }); }
}

function parseApkg(buf, fallbackName) {
  const files = unzip(buf);
  // Newest format first: collection.anki21b is zstd-compressed. collection.anki2 in new exports is only a placeholder.
  if (files['collection.anki21b']) return readCollection(zlib.zstdDecompressSync(files['collection.anki21b']()), fallbackName, mediaReader(files));
  const legacy = files['collection.anki21'] || files['collection.anki2'];
  if (!legacy) throw new Error('No cards found in this Anki package.');
  return readCollection(legacy(), fallbackName, mediaReader(files));
}

function importFile(file) {
  const name = path.basename(file).replace(/\.[^.]+$/, '');
  const buf = fs.readFileSync(file);
  let decks;
  if (/\.(apkg|colpkg)$/i.test(file)) {
    try { decks = parseApkg(buf, name); }
    catch (e) { throw /Anki package/.test(e.message) ? e : new Error('This Anki file is damaged or did not finish downloading. Export it from Anki again.'); }
  } else decks = parseText(decodeText(buf), name);
  if (!decks.length) throw new Error('No cards found. Each line needs a front and a back, separated by a tab (Anki style).');
  return decks;
}

// The folders a file sits in, outermost first, without the drive or the user's own home folder.
function foldersOf(file, home = os.homedir()) {
  const dir = path.dirname(path.resolve(file)), rel = path.relative(home, dir);
  const inHome = rel !== '..' && !rel.startsWith('..' + path.sep) && !path.isAbsolute(rel);
  return (inHome ? rel : path.relative(path.parse(dir).root, dir)).split(path.sep).filter(Boolean);
}
// Every card file in a folder and the folders inside it. Shortcuts and hidden folders are not followed.
// shortcut: stops at 500 files and 8 folders deep, raise if someone has more.
function cardFiles(root) {
  const out = [];
  const walk = (dir, depth) => {
    let list; try { list = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; } // a folder Windows won't open
    for (const e of list.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }))) {
      if (out.length >= 500 || e.name.startsWith('.') || e.name.startsWith('~$')) continue;
      const f = path.join(dir, e.name);
      if (e.isDirectory()) { if (depth < 8) walk(f, depth + 1); }
      else if (e.isFile() && /\.(apkg|colpkg|txt|tsv|csv)$/i.test(e.name)) out.push(f);
    }
  };
  walk(root, 0);
  return out;
}
// A folder can hold ordinary notes and tables too: a text file counts as cards only if it has Anki's header, or most lines have a tab.
function looksLikeCards(file) {
  if (/\.(apkg|colpkg)$/i.test(file)) return true;
  const text = decodeText(fs.readFileSync(file)), lines = text.split(/\r?\n/).filter(l => l.trim());
  return /^#(separator|html|deck|notetype)\b/i.test(text.replace(/^\uFEFF/, '')) || (lines.length > 0 && lines.filter(l => /\S\t+\S/.test(l)).length >= lines.length / 2)
    || (/\.csv$/i.test(file) && /^\W*(front|question|term|word)\W*[,;]/i.test(lines[0] || ''));
}

module.exports = { foldersOf, cardFiles, looksLikeCards, importFile, parseText, parseApkg, htmlToText, clozeCards, unzip };
