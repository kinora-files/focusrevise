// Bugs found in the v1.15 audit: damaged save files, AI replies, clocks, answer-check loopholes, restore and sync.
'use strict';
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const vm = require('vm');
const L = require('../renderer/logic.js'), L3 = require('../renderer/logic3.js');
const ai = require('../ai.js');

// ---------- Saved data ----------
{
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'fr-store-')), make = () => require('../store.js').setup(dir, () => {});
  try {
    let s = make();
    assert.strictEqual(s.load(), null, 'new student: nothing saved');
    assert.strictEqual(s.save('{"decks":[1]}'), true); s = make();
    s.save('{"decks":[1,2]}');
    const copy = fs.readdirSync(path.join(dir, 'backups'))[0];
    assert.strictEqual(fs.readFileSync(path.join(dir, 'backups', copy), 'utf8'), '{"decks":[1]}', "a restart doesn't replace today's copy");
    assert.strictEqual(s.load(), '{"decks":[1,2]}');
    const file = fs.readdirSync(dir).find(f => fs.statSync(path.join(dir, f)).isFile() && fs.readFileSync(path.join(dir, f), 'utf8') === '{"decks":[1,2]}');
    for (const bad of ['', '{"decks":[1,', '\0\0\0']) {
      fs.writeFileSync(path.join(dir, file), bad);
      assert.strictEqual(make().load(), '{"decks":[1]}', 'damaged file: the daily copy is used');
    }
    assert(fs.readdirSync(dir).some(f => f.startsWith('data-damaged-')), 'the damaged file is kept');
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}

// ---------- AI replies ----------
assert.deepStrictEqual(L.extractJson('{"a":"use ```code``` here"}'), { a: 'use ```code``` here' });
assert.deepStrictEqual(L.extractJson('Sure!\n```json\n{"a":1}\n```'), { a: 1 });
assert.throws(() => L.extractJson(''), /empty/);
assert.strictEqual(L.cleanMark({ points: [{ awarded: 'false', marks: 1 }, { awarded: true, marks: 1 }, { awarded: 'true', marks: 1 }] }, 4).awarded, 2, '"false" is not a mark');
const mcq = answer => L.cleanMCQ([{ question: 'Q', options: ['a', 'b', 'c', 'd'], answer, explanation: 'Plants wait for light.' }]);
assert.strictEqual(mcq('B')[0].answer, 1); assert.strictEqual(mcq(2)[0].answer, 2);
for (const none of [null, '', undefined, 'E', 7]) assert.strictEqual(mcq(none).length, 0, 'no valid answer key');

// ---------- Days, shuffles ----------
assert.strictEqual(L.daysUntil(new Date().toLocaleDateString('en-CA')), 0);
{ const d = new Date(); d.setDate(d.getDate() + 200); assert.strictEqual(L.daysUntil(d.toLocaleDateString('en-CA')), 200, 'right across a clock change'); }
assert.deepStrictEqual([0, 1, 5].map(L.inDays), ['today', 'tomorrow', 'in 5 days']);
assert.deepStrictEqual(L.shuffle([1, 2, 3, 4]).sort(), [1, 2, 3, 4]);

// ---------- Maths answers: right value but not what was asked ----------
const gen = (k, re) => { for (let s = 1; s < 500; s++) { const q = L3.makeQuestion(k, s); if (!re || re.test(q.q)) return q; } };
const asked = q => q.q.match(/\\\((.*)\\\)/)[1].replace(/\^\{(-?\d+)\}/g, '^$1');
for (let seed = 1; seed < 60; seed++) for (const k of ['expand', 'factorise', 'surd', 'indices', 'square']) {
  const q = L3.makeQuestion(k, seed);
  assert.notStrictEqual(L3.quickCheck(q, q.answer), false, `${k}: the right answer ${q.answer} passes`);
  assert.notStrictEqual(L3.quickCheck(q, `\\(${q.answer}\\)`), false, `${k}: also from the maths keyboard`);
}
assert.strictEqual(L3.quickCheck(gen('expand'), asked(gen('expand'))), false, 'question copied back');
assert.strictEqual(L3.quickCheck(gen('factorise'), '(x^2 + 5x + 6)'), false);
assert.strictEqual(L3.quickCheck(gen('factorise'), 'x(x + 5) + 6'), false);
assert.strictEqual(L3.quickCheck(gen('square'), '(x^2 + 6x + 5)'), false);
assert.strictEqual(L3.quickCheck(gen('indices'), '(x^5 * x^3) / x^2'), false);
const num = { kind: 'number', value: 5 };
assert.strictEqual(L3.quickCheck(num, 'x = 5'), true); assert.strictEqual(L3.quickCheck(num, '3x = 15, x = 5'), true);
assert.strictEqual(L3.quickCheck(num, '5 or 7'), false, 'two guesses'); assert.strictEqual(L3.quickCheck({ kind: 'number', value: 1200 }, '1,200'), true);
assert(L3.answerScore('Enzymes are not used up', 'Enzymes are used up') <= 60, 'the opposite is not a match');
assert.strictEqual(L3.answerScore('Enzymes are not used up', 'Enzymes are not used up'), 100);

// ---------- Wrong clocks and versions ----------
{ const old = { id: 'n', text: 'old', updated: 9e12 }, edit = { id: 'n', text: 'new', updated: L3.laterThan(old.updated) };
  assert.strictEqual(L3.mergeNotes([edit], [old])[0].text, 'new', 'an edit of a note from a clock that is ahead wins'); assert.strictEqual(L3.mergeNotes([old], [edit])[0].text, 'new'); }
{ const { newer } = require('../updater.js');
  assert(newer('1.15.0', '1.15.0-beta.2')); assert(!newer('1.15.0-beta.2', '1.15.0')); assert(newer('1.15.0-beta.10', '1.15.0-beta.9')); assert(!newer('1.15.0', '1.15.0')); }
{ const s = L.freshen({ decks: [{ id: 'd', u: 1, cards: [{ id: 'c', u: 1 }] }], gone: { c: 5 } }, 99);
  assert.deepStrictEqual(s, { decks: [{ id: 'd', u: 99, cards: [{ id: 'c', u: 99 }] }], gone: {} }); }

// ---------- AI backups: one bad provider must not end the request ----------
(async () => {
  const real = global.fetch, hits = [];
  ai.retry.ms = 1;
  const reply = (status, text) => ({ ok: status < 400, status, text: async () => text, headers: { get: () => null } });
  global.fetch = async url => { const g = /groq/.test(url); hits.push(g ? 'groq' : 'gemini'); return g ? reply(200, JSON.stringify({ choices: [{ message: { content: '{"ok":true}' } }] })) : reply(200, '<html>Wi-Fi login</html>'); };
  try {
    const r = await ai.chatWithBackups([{ provider: 'gemini', model: '', key: 'a' }, { provider: 'gemini', model: '', key: 'b' }, { provider: 'groq', model: '', key: 'c' }], [{ role: 'user', content: 'hi' }], { json: true });
    assert.deepStrictEqual(r.data, { ok: true }); assert(hits.includes('groq'));
  } finally { global.fetch = real; }

  // ---------- Phone: the daily share, and no second opinion from the same AI ----------
  const store = { 'fr-usage': JSON.stringify({ day: new Date().toLocaleDateString('en-CA'), n: 80, light: 0 }) }; let asks = 0;
  const ctx = { console, URL, TextDecoder, setTimeout, clearTimeout, AbortSignal, AbortController, atob, navigator: { onLine: true },
    localStorage: { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = v; }, removeItem() {} },
    fetch: async () => { asks++; return reply(200, JSON.stringify({ choices: [{ message: { content: '{"x":"\\\\frac"}' } }] })); } };
  ctx.window = { Logic: L, FR_MOBILE: { version: '1', k: btoa([...'{"gemini":"k"}'].reverse().join('')) } };
  vm.createContext(ctx); for (const f of ['ai.js', 'web/web-api.js']) vm.runInContext(fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), ctx);
  const chat = o => ctx.window.api.chat({ provider: 'gemini', model: '' }, [{ role: 'user', content: 'hi' }], { json: true, ...o });
  assert.strictEqual((await chat()).limit, true); assert.strictEqual(asks, 0, 'over the daily share: nothing sent');
  assert.strictEqual((await chat({ light: true })).ok, true); assert.strictEqual(JSON.parse(store['fr-usage']).light, 1);
  assert.strictEqual((await chat({ alt: true })).ok, false);
  // With a key relay: its password goes to the relay only, so the model list is not asked for.
  ctx.window.FR_MOBILE.k = btoa([...'{"relay":{"url":"https://r.test","token":"t"}}'].reverse().join('')); asks = 0;
  assert.match((await ctx.window.api.models({ provider: 'gemini' })).error, /your own free key/); assert.strictEqual(asks, 0);
  console.log('robust test passed');
})().catch(e => { console.error(e); process.exit(1); });
