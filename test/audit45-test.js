// The sixth audit (1.45): a cut-off answer, "teach it back" that is copied, and daily copies with a wrong date.
'use strict';
const assert = require('assert'), fs = require('fs'), os = require('os'), path = require('path');
const L = require('../renderer/logic.js'), ai = require('../ai.js');

// Copied from the page, or said in the student's own words (key terms and all).
const page = 'Price elasticity of demand measures how much the quantity demanded responds when the price of a good changes. A good with many substitutes is more elastic, because buyers can switch away easily.';
assert(L.copied(page, page)); assert(L.copied('Price elasticity of demand measures how much the quantity demanded responds when the price of a good changes, so there.', page));
assert(!L.copied('Elasticity tells you how strongly buyers react to a new price. If there are lots of other brands they just swap, so demand for it drops a lot.', page));
assert(!L.copied('price elasticity of demand', page)); assert(!L.copied('', '')); assert(!L.copied(page, ''));

(async () => {
  // An answer that stops half way is not passed on as a whole one: the next free AI is asked.
  const real = global.fetch, seen = [];
  const sse = (text, end) => new Response(`data: {"choices":[{"delta":{"content":"${text}"}}]}\n\n${end}`, { status: 200, headers: { 'content-type': 'text/event-stream' } });
  const run = async ends => { seen.length = 0; global.fetch = async url => { seen.push(String(url)); return sse(`part ${seen.length}`, ends[Math.min(seen.length, ends.length) - 1]); };
    return ai.chatWithBackups([{ provider: 'gemini', key: 'k' }, { provider: 'groq', key: 'k' }], [{ role: 'user', content: 'hi' }], { onToken() {} }, () => {}); };
  const whole = await run(['data: [DONE]\n\n']); assert(whole.ok && seen.length === 1, JSON.stringify(whole));
  const other = await run(['data: {"choices":[{"delta":{},"finish_reason":"stop"}]}\n\n']); assert(other.ok && seen.length === 1, 'a finish_reason is an end too');
  const cut = await run(['', 'data: [DONE]\n\n']); assert(cut.ok && seen.length > 1 && !/part 1$/.test(cut.data), JSON.stringify([cut, seen]));
  global.fetch = real;

  // A copy dated in the future (the PC's clock was wrong) does not push out the real ones.
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'fr-a45-')), src = fs.readFileSync(path.join(__dirname, '../store.js'), 'utf8');
  const line = src.match(/const copies = [^\n]+/)[0], copies = new Function('fs', 'day', `${line}; return copies;`)(fs, () => '2026-12-25');
  for (const d of ['2026-12-23', '2026-12-25', '2031-01-01', '2026-12-24']) fs.writeFileSync(path.join(dir, `FocusRevise-backup-${d}.json`), '{}');
  assert.deepStrictEqual(copies(dir).map(f => f.slice(19, 29)), ['2026-12-25', '2026-12-24', '2026-12-23', '2031-01-01']);
  fs.rmSync(dir, { recursive: true, force: true });
  console.log('audit 45 test passed');
})().catch(e => { console.error(e); process.exit(1); });
