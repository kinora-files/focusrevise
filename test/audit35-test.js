// Bugs and loopholes found in the v1.35 audit: the relay password, locked saves, bad web addresses, Anki, gap cards, command words, dates.
'use strict';
const assert = require('assert');
const fs = require('fs');
const http = require('http');
const os = require('os');
const path = require('path');
const ai = require('../ai.js'), anki = require('../anki.js'), L = require('../renderer/logic.js'), L2 = require('../renderer/logic2.js'), L3 = require('../renderer/logic3.js');

(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'fr-audit35-')), realFetch = globalThis.fetch;
  try {
    // ---------- The relay's password goes to the relay only ----------
    const asked = []; globalThis.fetch = async (url, o) => { asked.push([String(url), JSON.stringify(o?.headers || {})]); return { ok: false, status: 418, text: async () => 'no', json: async () => ({}) }; };
    await assert.rejects(ai.listModels({ provider: 'gemini', base: 'https://relay.test', key: 'relay-password' }));
    assert.strictEqual(asked.length, 0, 'no model list is asked for with the relay password');
    // An error that every key would give is not asked again with every key.
    await assert.rejects(ai.gemini(['a', 'b', 'c'], [{ text: 'hi' }]));
    assert.strictEqual(asked.length, 1, 'one try, not one for each key and model: ' + asked.length);
    globalThis.fetch = realFetch;

    // ---------- A save file that can't be opened OR moved is never written over ----------
    const data = n => JSON.stringify({ settings: {}, tasks: [], decks: [], results: [], n }), d = path.join(dir, 'a'); fs.mkdirSync(d);
    let s = require('../store.js').setup(d, () => {}); s.save(data(1));
    const file = path.join(d, fs.readdirSync(d).find(f => f.endsWith('.json'))); fs.writeFileSync(file, data(2));
    const { readFileSync: read, renameSync: move } = fs; let locked = true; const busy = () => Object.assign(new Error('locked'), { code: 'EBUSY' });
    fs.readFileSync = (f, ...a) => { if (locked && f === file) throw busy(); return read(f, ...a); };
    fs.renameSync = (a, b) => { if (locked && (a === file || b === file)) throw busy(); return move(a, b); };
    try {
      s = require('../store.js').setup(d, () => {}); assert.strictEqual(JSON.parse(s.load()).n, 1, 'the daily copy is used');
      assert.strictEqual(s.save(data(3)), false, 'still locked: the app says it is not saved');
      locked = false; assert.strictEqual(read(file, 'utf8'), data(2), 'the newer work is still there');
      assert.strictEqual(s.save(data(4)), true);
      assert(fs.readdirSync(d).some(f => f.startsWith('data-damaged-') && read(path.join(d, f), 'utf8') === data(2)), 'and is kept aside');
    } finally { fs.readFileSync = read; fs.renameSync = move; }

    // ---------- A broken web address gets an answer (it used to hang) ----------
    const raw = port => new Promise((ok, no) => { const r = http.request({ port, host: '127.0.0.1', path: '//', timeout: 3000 }, x => { x.resume(); ok(x.statusCode); }); r.on('timeout', () => { r.destroy(); no(new Error('no answer')); }); r.on('error', no); r.end(); });
    assert.strictEqual(URL.canParse('//', 'http://x'), false);
    for (const f of ['sync.js', 'google.js', 'desk.js', 'desk2.js']) assert(/URL\.canParse\(req\.url/.test(read(path.join(__dirname, '..', f), 'utf8')), f);
    const srv = http.createServer((req, res) => { if (!URL.canParse(req.url, 'http://x')) { res.writeHead(400).end(); return; } res.end(); }); await new Promise(r => srv.listen(0, '127.0.0.1', r));
    assert.strictEqual(await raw(srv.address().port), 400); srv.close();

    // ---------- Anki ----------
    assert.strictEqual(anki.htmlToText('x < 5 and y > 3'), 'x < 5 and y > 3', 'maths is not a tag');
    assert.strictEqual(anki.htmlToText('<b class="a">hi</b><br/>there<!-- note -->').replace(/\s+/g, ' ').trim(), 'hi there');
    const plain = anki.parseText('#separator:tab\n#html:false\na <b> tag\tmakes text bold\n', 'x')[0].cards[0]; assert.strictEqual(plain.front, 'a <b> tag');
    const { DatabaseSync } = require('node:sqlite'), { buildApkg } = require('../anki-export.js');
    assert(DatabaseSync && buildApkg);
    assert(/sha1'\)\.update\(`focusrevise:\$\{c\.id\}`\)/.test(read(path.join(__dirname, '../anki-export.js'), 'utf8')), 'the same card keeps its id in Anki');
  } finally { globalThis.fetch = realFetch; fs.rmSync(dir, { recursive: true, force: true }); }

  // ---------- Gap cards ----------
  for (const t of ['\\(\\frac{{x}}{2}\\)', '\\(e^{{2x}}\\)', 'a_{{n}}', '\\sqrt{{x}}']) assert(!L.isCloze(t), t);
  for (const t of ['The {{mitochondria}} makes ATP', '{{c1::Paris}} is a city', '\\(x\\) is {{three}}']) { assert(L.isCloze(t), t); assert(!L.clozeSides(t)[0].includes('{{'), t); }

  // ---------- Command words ----------
  assert.strictEqual(L.commandWord('The role of the state has grown. Evaluate the case for less regulation.').word, 'evaluate');
  assert.strictEqual(L.commandWord('(a) Calculate the PED. (b) Explain what it means.').word, 'calculate');
  assert.strictEqual(L.commandWord('Using the data, explain why prices rose.').word, 'explain');

  // ---------- Dates, not the order of adding ----------
  const r = (date, pct) => ({ subject: 'Maths', topic: 'Surds', date, pct });
  assert.strictEqual(L.weakTopics([r('2026-05-01', 90), r('2026-05-02', 90), r('2026-05-03', 90), r('2026-01-01', 0)])[0].avg, 90, 'an old score put back is still old');
  assert.strictEqual(L2.predicted({ results: [...Array(15)].map((_, i) => r(`2026-05-${10 + i}`, 80)).concat([...Array(15)].map(() => r('2025-01-01', 0))) }), 80);
  const w = L.weekSummary({ results: [r('2026-05-02', 20)], exams: [], red: [{ topic: 'PED', subject: 'Economics' }] }, '2026-05-03');
  assert.strictEqual(w.planSubjects.length, w.plan.length); assert.strictEqual(w.planSubjects[w.plan.findIndex(x => /PED/.test(x))], 'Economics', "a red topic goes under its own subject");

  // ---------- The AI sends words, or a number, where a list belongs ----------
  assert.deepStrictEqual(L.extractJson('{"missing":"units","steps":"no","cards":7,"points":["a"],"n":1}'), { missing: ['units'], steps: [], cards: [], points: ['a'], n: 1 });

  // ---------- Maths questions, personal timing, calendar ----------
  for (let s = 1; s < 400; s++) { const q = L3.makeQuestion('quadratic', s), a = String(q.answer).match(/-?\d+(\.\d+)?/g); assert(a.length > 1 && a[0] !== a[1], `two different answers: ${q.answer}`); }
  // Reviews made with the app's own forgetting curve must not pull the timing away from it.
  const W = L2.W.slice(), log = []; let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < 3000; i++) { const g = 1 + i % 4, days = 1 + Math.floor(rnd() * 30); log.push({ first: g, days, ok: rnd() < Math.pow(1 + 19 / 81 * days / W[g - 1], -0.5), n: 1 }); }
  const fit = L3.fitFsrs(log, W.slice()); for (const g of [1, 2, 3]) assert(fit.weights[g] / W[g] > 0.5 && fit.weights[g] / W[g] < 2, `grade ${g + 1}: ${W[g]} became ${fit.weights[g]}`);
  console.log('audit 1.35 ok');
})().catch(e => { console.error(e); process.exit(1); });
