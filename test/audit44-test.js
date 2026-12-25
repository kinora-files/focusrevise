// The fifth audit (1.44): the phone's card page, and the clocks of two devices.
'use strict';
const assert = require('assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const L3 = require('../renderer/logic3.js');

// Notes: an edit is always later than the note it changes, whatever the clocks say.
const ahead = Date.now() + 5 * 864e5;
assert(L3.laterThan(ahead) > ahead); assert(L3.laterThan(undefined, NaN, 5) >= Date.now() - 1000);
const old = { id: 'n', text: 'old', updated: ahead };
for (const pair of [[old, { id: 'n', text: 'new', updated: L3.laterThan(ahead) }], [{ id: 'n', deleted: true, updated: L3.laterThan(ahead) }, old]]) {
  const want = pair.find(x => x !== old); assert.deepStrictEqual(L3.mergeNotes([pair[0]], [pair[1]]), L3.mergeNotes([pair[1]], [pair[0]])); assert.strictEqual(L3.mergeNotes([pair[0]], [pair[1]])[0].text, want.text);
}

// The phone's page: never "All done" before the cards came, and maths is shown as the app made it.
const html = fs.readFileSync(path.join(__dirname, '../renderer/phone.html'), 'utf8'), code = html.match(/<script>([\s\S]*?)<\/script>/)[1];
const el = () => ({ textContent: '', innerHTML: '', className: '', dataset: {}, style: {}, classList: { toggle() {}, add() {}, remove() {} }, kids: [], append(...k) { this.kids.push(...k); }, addEventListener() {}, querySelectorAll: () => [], setAttribute() {} });
const text = x => x.textContent + x.innerHTML + x.kids.map(text).join('');
(async () => {
  for (const fails of [true, false]) {
    const all = new Map(), get = s => { if (!all.has(s)) all.set(s, el()); return all.get(s); };
    const ctx = { document: { querySelector: get, getElementById: get, querySelectorAll: () => [], createElement: el, addEventListener() {} }, location: { search: '?t=x' }, URLSearchParams, encodeURIComponent, setInterval: () => 0, setTimeout: () => 0, clearTimeout() {}, crypto, console,
      fetch: async () => { if (fails) throw new Error('no link'); return { ok: true, json: async () => [{ id: 'a', deck: 'D', front: '<math><mfrac></mfrac></math>', back: 'B' }] }; } };
    ctx.window = ctx; vm.runInNewContext(code, ctx); await new Promise(r => setTimeout(r, 20));
    const shown = [...all.values()].map(text).join(' ');
    assert(!/All done/.test(shown), shown); assert(fails ? /Could not load/.test(shown) : /<mfrac>/.test(shown), shown);
  }
  console.log('audit 44 test passed');
})().catch(e => { console.error(e); process.exit(1); });
