// Bugs found in the v1.17 audit: files that are locked or missing, old text files, Anki in and out, links, grades, AI streams.
'use strict';
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const vm = require('vm');
const L = require('../renderer/logic.js'), L2 = require('../renderer/logic2.js'), anki = require('../anki.js'), { buildApkg } = require('../anki-export.js');

(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'fr-audit-'));
  try {
    // ---------- Saved data ----------
    const make = d => { fs.mkdirSync(d, { recursive: true }); return require('../store.js').setup(d, () => {}); };
    assert.strictEqual(make(path.join(dir, 'new')).load(), null, 'a new student starts empty');
    const data = n => JSON.stringify({ settings: {}, tasks: [], decks: [], results: [], n });
    let s = make(path.join(dir, 'a')); assert.strictEqual(s.save(data(1)), true);
    const file = path.join(dir, 'a', fs.readdirSync(path.join(dir, 'a')).find(f => f.endsWith('.json')));
    assert.ok(fs.existsSync(file) && fs.readdirSync(s.backups).length, 'there is a daily copy');
    fs.unlinkSync(file); s = make(path.join(dir, 'a'));
    assert.strictEqual(JSON.parse(s.load()).n, 1, 'data file gone: the newest daily copy is used');
    assert.match(s.restored(), /^\d{4}-\d\d-\d\d$/, 'and the student is told which day');
    const read = fs.readFileSync; let locked = 2;
    fs.readFileSync = (f, ...a) => { if (f === file && locked-- > 0) throw Object.assign(new Error('busy'), { code: 'EBUSY' }); return read(f, ...a); };
    try { s = make(path.join(dir, 'a')); assert.strictEqual(JSON.parse(s.load()).n, 1); } finally { fs.readFileSync = read; }
    assert.strictEqual(s.restored(), '', 'a file busy for a moment is waited for, not replaced');

    // ---------- Text files from other programs ----------
    const text = 'café – £5\tnaïve';
    assert.strictEqual(L.decodeText(Buffer.from(text)), text);
    assert.strictEqual(L.decodeText(Buffer.from('\uFEFF' + text, 'utf16le')), text, 'Notepad "Unicode"');
    assert.strictEqual(L.decodeText(Buffer.from([0x63, 0x61, 0x66, 0xE9, 0x20, 0xA3, 0x35])), 'café £5', 'old Windows text');

    // ---------- Anki ----------
    assert.strictEqual(anki.htmlToText('x<sup>2</sup> + H<sub>2</sub>O + e<sup>kt</sup>'), 'x² + H₂O + e^{kt}');
    assert.strictEqual(anki.htmlToText('[$]x^2[/$] and <anki-mathjax>y</anki-mathjax>'), '\\(x^2\\) and \\(y\\)');
    const cards = anki.parseText('Question,Answer\nosmosis,"water; moving"\ndiffusion,spreading out\n', 'x')[0].cards;
    assert.deepStrictEqual(cards.map(c => [c.front, c.back]), [['osmosis', 'water; moving'], ['diffusion', 'spreading out']], 'heading row left out, one ";" does not decide');
    fs.writeFileSync(path.join(dir, 'bad.apkg'), 'PK not really');
    assert.throws(() => anki.importFile(path.join(dir, 'bad.apkg')), /damaged|Anki package/);
    const back = anki.parseApkg(buildApkg([{ name: 'D', cards: [{ front: 'Plants make {{glucose}}', back: '' }, { front: 'Solve $x^2=4$ for $5', back: '2' }] }]).buf, 'D')[0].cards;
    assert.ok(!/glucose/.test(back[0].front) && /glucose/.test(back[0].back), 'the gap is hidden on the front');
    assert.ok(back[1].front.includes('\\(x^2=4\\)'), back[1].front);
    const hash = [{ front: '#hashtag', back: 'a' }, { front: 'b', back: 'c' }];
    assert.deepStrictEqual(anki.parseText(L.ankiText(hash), 'd')[0].cards, hash, 'a card starting with # is not read as a comment');
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }

  // ---------- YouTube links ----------
  const want = 'https://www.youtube.com/watch?v=dQw4w9WgXcQ';
  for (const u of [want, 'http://m.youtube.com/watch?app=desktop&v=dQw4w9WgXcQ', 'youtu.be/dQw4w9WgXcQ?t=40', 'https://www.youtube.com/live/dQw4w9WgXcQ?si=1', ' https://youtube.com/shorts/dQw4w9WgXcQ ']) assert.strictEqual(L.youtubeLink(u), want, u);
  for (const u of ['', 'hello', 'https://evil.com/watch?v=dQw4w9WgXcQ', 'https://youtube.com.evil.com/watch?v=dQw4w9WgXcQ', 'https://www.youtube.com/']) assert.strictEqual(L.youtubeLink(u), '', u);

  // ---------- Predicted grade: the newest papers count, whatever order they were typed in ----------
  const papers = [{ pct: 10, date: '2020-01-01' }, { pct: 80, date: '2026-01-03' }, { pct: 80, date: '2026-01-02' }, { pct: 80, date: '2026-01-01' }];
  assert.strictEqual(L2.predicted({ mocks: papers }), 80);

  // ---------- AI replies that break off ----------
  const A = require('../ai.js'), stream = body => new Response(body, { status: 200, headers: { 'content-type': 'text/event-stream' } });
  const old = globalThis.fetch; Object.assign(A.retry || {}, { ms: 1, total: 3000, second: 1 });
  const piece = t => `data: ${JSON.stringify({ choices: [{ delta: { content: t } }] })}\n\n`;
  try {
    let seen = '';
    globalThis.fetch = async () => stream(piece('one ') + `data: ${JSON.stringify({ choices: [{ delta: { content: 'two' }, finish_reason: 'stop' }] })}`);
    const r = await A.chat({ provider: 'gemini', key: 'k' }, [{ role: 'user', content: 'hi' }], { onToken: t => { seen = t; } });
    assert.strictEqual(r, 'one two', 'the last line counts without a line break'); assert.strictEqual(seen, 'one two');
  } finally { globalThis.fetch = old; }

  // ---------- Phone: work done while the database would not open is put back with the rest ----------
  const code = fs.readFileSync(path.join(__dirname, '..', 'web', 'web-api.js'), 'utf8').replace(/\r/g, ''), add = code.match(/ {2}function addNew[\s\S]*?\n {2}\}\n/)[0];
  const addNew = vm.runInNewContext(`(() => { ${add} return addNew; })()`);
  const both = JSON.parse(addNew(JSON.stringify({ decks: [{ id: 'a' }], settings: { font: 'x' } }), JSON.stringify({ decks: [{ id: 'a' }, { id: 'b' }], results: [{ pct: 5 }], settings: { font: 'y' } })));
  assert.deepStrictEqual(both, { decks: [{ id: 'a' }, { id: 'b' }], settings: { font: 'x' }, results: [{ pct: 5 }] });

  console.log('audit 1.18 test passed');
})().catch(e => { console.error(e); process.exit(1); });
