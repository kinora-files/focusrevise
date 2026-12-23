// Bugs and loopholes found in the v1.36 audit: Anki files, Google sign-in, locked saves, the phone link, offline marking.
'use strict';
const assert = require('assert');
const fs = require('fs');
const Module = require('module');
const os = require('os');
const path = require('path');
const { DatabaseSync } = require('node:sqlite');
const anki = require('../anki.js'), exp = require('../anki-export.js'), L = require('../renderer/logic.js'), L3 = require('../renderer/logic3.js');

(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'fr-audit36-')), realFetch = globalThis.fetch;
  try {
    // ---------- The offline tutor reads the AI's answer with a function that exists ----------
    const worker = fs.readFileSync(path.join(__dirname, '../local-ai-worker.js'), 'utf8'), from = worker.match(/require\('([^']+)'\)\.extractJson/)[1];
    assert.strictEqual(typeof require(path.join(__dirname, '..', from)).extractJson, 'function');

    // ---------- Anki: text ----------
    assert.strictEqual(anki.htmlToText('if a <b then c> d'), 'if a <b then c> d', 'maths is not a tag');
    assert.strictEqual(anki.htmlToText('<b>bold</b> <span style="x">s</span> <a href="u">l</a><!-- no --> <i class=\'z\'>i</i>'), 'bold s l i');
    assert.strictEqual(anki.htmlToText('<style>.card{color:red}</style>Osmosis &rarr; &Delta;x &ge; 2&deg;'), 'Osmosis → Δx ≥ 2°');
    const cards = t => anki.parseText(t, 'd').flatMap(d => d.cards);
    assert.deepStrictEqual(cards('PED,a measure of demand\nFactors,land, labour, capital\nGDP,output').map(c => c.back), ['a measure of demand', 'land, labour, capital', 'output'], 'a comma in the answer');
    assert.deepStrictEqual(cards('a,b,c\nd,e,f').map(c => c.back), ['b', 'e'], 'a real three-column table keeps its columns');
    assert.deepStrictEqual(cards('"12 ruler\tlong\nq2\ta2\nq3\ta3').map(c => c.back), ['long', 'a2', 'a3'], 'a " that never closes');
    assert.deepStrictEqual(cards('"two\nlines"\tb').map(c => c.front), ['two\nlines']);
    const t0 = Date.now(); cards('"x\ty\n'.repeat(1) + 'q\t"a\n'.repeat(20001)); assert(Date.now() - t0 < 3000, 'a big file full of odd quotes is still quick');

    // ---------- Anki: packages ----------
    const pack = [{ name: 'D', cards: [{ id: 'c1', front: 'f', back: 'b', img: 'data:image/png;base64,QUJD' }, { id: 'c2', front: 'g', back: 'h', img: 'data:image/png;base64,QUJD' }] }];
    const open = buf => { const f = path.join(dir, `x${Math.random()}.db`); fs.writeFileSync(f, anki.unzip(buf)['collection.anki2']()); const d = new DatabaseSync(f, { readOnly: true }); const r = d.prepare('SELECT guid, mid FROM notes ORDER BY guid').all().map(x => `${x.guid} ${x.mid}`); d.close(); return r; };
    const one = exp.buildApkg(pack); await new Promise(r => setTimeout(r, 5)); assert.deepStrictEqual(open(exp.buildApkg(pack).buf), open(one.buf), 'the same cards, of the same card type');
    assert.deepStrictEqual(Object.values(JSON.parse(anki.unzip(one.buf).media())).length, 1, 'one picture used twice is packed once');
    const f = path.join(dir, 'h.db'), db = new DatabaseSync(f); db.exec("CREATE TABLE notes(id, flds); CREATE TABLE cards(id, nid, did); CREATE TABLE col(decks)");
    db.prepare('INSERT INTO notes VALUES (1, ?)').run('Front\x1f\x1fThe answer'); db.exec("INSERT INTO cards VALUES (1, 1, 1); INSERT INTO col VALUES ('{}')"); db.close();
    assert.strictEqual(anki.parseApkg(exp.zip([['collection.anki2', fs.readFileSync(f)]]), 'x')[0].cards[0].back, 'The answer', 'an empty second box');

    // ---------- A save file held for a moment by an antivirus ----------
    const move = fs.renameSync; let held = 2; fs.renameSync = (a, b) => { if (held-- > 0) throw Object.assign(new Error('held'), { code: 'EPERM' }); return move(a, b); };
    try { assert.strictEqual(require('../store.js').setup(dir, () => {}).save('{"decks":[]}'), true); } finally { fs.renameSync = move; }

    // ---------- Google ----------
    const box = { encryptString: s => Buffer.from(s), decryptString: b => b.toString() }, file = path.join(dir, 'g.json');
    let answer, opened; const say = o => ({ ok: true, status: 200, json: async () => o });
    globalThis.fetch = (u, o) => (/oauth2\.googleapis\.com\/token/.test(u) ? answer(u, o) : /revoke/.test(u) ? Promise.resolve(say({})) : realFetch(u, o));
    const g = require('../google.js').setup({ file, client: () => ({ id: 'i' }), safeStorage: box, openUrl: u => opened(u) });
    const signIn = scope => { answer = async () => say({ access_token: 'a', refresh_token: 'r', scope }); opened = u => { const q = new URL(u).searchParams; realFetch(`${q.get('redirect_uri')}?state=${q.get('state')}&code=1`).then(r => r.text()); }; return g.signIn(); };
    const no = await signIn('email'); assert(!no.ok && /box ticked/.test(no.error), 'signed in without the Drive permission'); assert(!g.status().signedIn);
    assert((await signIn('email https://www.googleapis.com/auth/drive.appdata')).ok);
    // Signed out while Google is still answering: the late answer does not sign back in.
    const g2 = require('../google.js').setup({ file, client: () => ({ id: 'i' }), safeStorage: box, openUrl() {} });
    let reply; answer = () => new Promise(r => { reply = () => r(say({ access_token: 'late' })); });
    const wait = assert.rejects(g2.request('GET', 'https://www.googleapis.com/drive/v3/files'), /Not signed in/); await new Promise(r => setTimeout(r, 20)); await g2.signOut(); reply(); await wait;
    globalThis.fetch = realFetch;

    // ---------- Phone link: an answer sent twice counts once ----------
    const on = {}, sent = [], load = Module._load;
    const any = new Proxy(function () {}, { get: (_t, k) => (k === Symbol.toPrimitive ? () => '' : any), apply: () => any, construct: () => any }); // stands for every part of Electron the phone link does not need
    const fake = new Proxy({}, { get: (_t, k) => (k === 'ipcMain' ? { on: (n, h) => { on[n] = h; }, handle: (n, h) => { on[n] = h; } } : any) });
    Module._load = function (n, ...a) { return n === 'electron' ? fake : load.call(this, n, ...a); };
    try {
      const desk = require('../desk.js');
      if (desk.lanIps().length) {
        desk.setup({ log() {}, mainWindow: () => ({ isDestroyed: () => false, webContents: { send: (n, x) => sent.push([n, x]) } }) });
        const r = await on['phone:start'](null, [{ id: 'c', deck: 'd', front: 'f', back: 'b' }]);
        const post = b => fetch(r.url.replace('/?', '/grade?'), { method: 'POST', body: JSON.stringify(b) }).then(x => x.status);
        for (const n of ['p-1', 'p-1', 'p-2']) assert.strictEqual(await post({ id: 'c', grade: 'good', n }), 204);
        on['phone:stop'](); assert.strictEqual(sent.filter(x => x[0] === 'phone:grade').length, 2);
      }
    } finally { Module._load = load; }

    // ---------- Offline marking: words that only start the same ----------
    assert(L3.answerScore('interest rates', 'international trade') < 50); assert(L3.answerScore('macroeconomics', 'macrophages') < 50);
    for (const [a, b] of [['production', 'produce'], ['international', 'internationally'], ['competition', 'compete'], ['interest', 'interests']]) assert.strictEqual(L3.answerScore(a, b), 100, `${a} ${b}`);
    assert.strictEqual(L.moveBefore([1, 2, 3], 1, 3).join(), '2,1,3');
    console.log('audit 1.36 ok');
  } finally { globalThis.fetch = realFetch; fs.rmSync(dir, { recursive: true, force: true }); }
  process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
