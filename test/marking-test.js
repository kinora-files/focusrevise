// New marking helpers: highlighted words, photo check, mistakes by kind, reply shapes, and the shared AI connector.
'use strict';
const assert = require('assert');
const L = require('../renderer/logic.js');
const ai = require('../ai.js');

const hits = (a, q) => L.markedWords(a, q).filter(b => b.hit).map(b => b.t);
assert.deepStrictEqual(hits('The big surface area\nmeans faster osmosis.', ['big  Surface area means', 'not there']), ['big surface area\nmeans']);
assert.deepStrictEqual(hits("it's 5 (five) + 2", ['"it’s 5 (five) +"']), ["it's 5 (five) +"]);
assert.deepStrictEqual(hits('one two three four', ['one two ... four']), ['one two', 'four']);
assert.strictEqual(L.markedWords('a <b> c', ['<b>']).map(b => b.t).join(''), 'a <b> c');
assert.deepStrictEqual(hits('abc', ['', null, '..', 'a']), []);

const photo = f => { const w = 60, h = 60, p = new Uint8ClampedArray(w * h * 4); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) p.fill(f(x, y), (y * w + x) * 4, (y * w + x) * 4 + 3); return L.photoCheck(p, w, h); };
assert.strictEqual(photo(() => 20), 'dark');
assert.strictEqual(photo((x, y) => 150 + x + y / 2), 'blurry');
assert.strictEqual(photo(x => (x % 6 ? 220 : 40)), '');

assert.deepStrictEqual(L.mistakesIn({ type: 'points', points: [{ point: 'a', awarded: true }, { point: 'b', awarded: false, lost: 'misread' }, { point: 'c', awarded: false, lost: 'none' }] }),
  [{ point: 'b', type: 'read' }, { point: 'c', type: 'gap' }]);
assert.deepStrictEqual(L.mistakesIn({ type: 'levels', ao_comments: [{ ao: 'AO1 Knowledge', fix: 'x' }, { ao: 'AO3', fix: 'y' }, { ao: 'AO2', fix: '' }] }).map(m => m.type), ['gap', 'technique']);
assert.ok(['read', 'gap', 'technique'].every(k => require('../renderer/logic2.js').MISTAKES[k]), 'kinds the mistake notebook knows');

const paper = L.cleanPaper([{ n: 'Q1(a)', question: 'Cut off', marks: 2, scheme: ['x (1)'] }, { n: '1 (a)', question: 'Cut off here, the whole question', marks: 2, scheme: [] }, { n: '2', question: 'No marks shown', marks: 0, scheme: ['a', 'b', 'c'] }, { n: '3', question: '' }, null]);
assert.deepStrictEqual(paper.map(q => [q.n, q.marks, q.guessed, q.scheme.length, q.question]), [['1 (a)', 2, false, 1, 'Cut off here, the whole question'], ['2', 3, true, 3, 'No marks shown']]);
const pieces = L.paperPieces(['a'.repeat(50), 'b'.repeat(60), 'c'.repeat(10)], 100, 5);
assert.deepStrictEqual(pieces.map(p => p.length), [50, 79]); assert.ok(pieces[1].startsWith('aaaaa\n\nb'));

// Every shape is one the strict format accepts: all parts required, nothing extra.
const strict = s => { if (s.type === 'object') { assert.deepStrictEqual(s.required, Object.keys(s.properties)); assert.strictEqual(s.additionalProperties, false); Object.values(s.properties).forEach(strict); } if (s.type === 'array') strict(s.items); (s.anyOf || []).forEach(strict); };
for (const k of ['flashcards', 'mcq', 'practice', 'bulkSplit', 'bulkNumbers', 'transcribe', 'paperSplit']) strict(L.shapeOf(k));
strict(L.shapeOf('mark', { type: 'levels' })); strict(L.shapeOf('mark', { type: 'points' }));

(async () => {
  const real = global.fetch, msgs = [{ role: 'user', content: 'hi' }], calls = [];
  const reply = (status, body, headers = {}) => new Response(typeof body === 'string' ? body : JSON.stringify(body), { status, headers });
  const ok = text => reply(200, { choices: [{ message: { content: text } }] });
  const use = list => { calls.length = 0; global.fetch = async (url, o) => { if (o.signal?.aborted) throw new DOMException('x', 'AbortError'); calls.push({ url: String(url), body: JSON.parse(o.body) }); const r = list[Math.min(calls.length - 1, list.length - 1)]; return typeof r === 'function' ? r(o) : r; }; };
  const schema = L.shapeOf('flashcards'), key = 'k';

  // A refused shape falls back to plain JSON, and that model isn't asked with a shape again.
  use([reply(400, { error: { message: 'response_format json_schema is not supported' } }), () => ok('{"cards":[]}')]);
  assert.deepStrictEqual(await ai.chat({ provider: 'groq', key, model: 'test-model' }, msgs, { json: true, schema }), { cards: [] });
  assert.deepStrictEqual(calls.map(c => c.body.response_format.type), ['json_schema', 'json_object']);
  use([() => ok('{"cards":[]}')]); await ai.chat({ provider: 'groq', key, model: 'test-model' }, msgs, { json: true, schema });
  assert.strictEqual(calls[0].body.response_format.type, 'json_object');

  // Answers arrive a piece at a time, even when a piece is cut in the middle of a letter.
  const sse = new TextEncoder().encode('data: {"choices":[{"delta":{"content":"caf"}}]}\n\ndata: {"choices":[{"delta":{"content":"é ok"}}]}\n\ndata: [DONE]\n\n');
  use([() => new Response(new ReadableStream({ start(c) { for (let i = 0; i < sse.length; i += 7) c.enqueue(sse.slice(i, i + 7)); c.close(); } }), { status: 200, headers: { 'content-type': 'text/event-stream' } })]);
  const seen = []; assert.strictEqual(await ai.chat({ provider: 'gemini', key }, msgs, { onToken: t => seen.push(t) }), 'café ok');
  assert.strictEqual(seen.at(-1), 'café ok');

  // Cancel stops it and doesn't try the backups.
  const ctl = new AbortController();
  use([o => new Promise((_, no) => { const stop = () => no(new DOMException('x', 'AbortError')); o.signal.addEventListener('abort', stop); setTimeout(() => ctl.abort(), 20); })]);
  const tries = [{ provider: 'gemini', key }, { provider: 'groq', key }];
  const c = await ai.chatWithBackups(tries, msgs, { signal: ctl.signal }, () => {});
  assert.ok(c.cancelled && calls.length === 1, 'cancel');

  // Photos: Groq's photo model is the backup, and gets at most 3 photos.
  const pic = { type: 'image_url', image_url: { url: 'data:image/jpeg;base64,AA' } }, withPics = n => [{ role: 'user', content: [{ type: 'text', text: 'x' }, ...Array(n).fill(pic)] }];
  const list = p => ({ gemini: ['g'], groq: ['q'] }[p] || []);
  assert.ok(ai.planTries({ provider: 'gemini' }, withPics(2), {}, list).some(t => t.provider === 'groq'), 'groq reads photos');
  assert.ok(!ai.planTries({ provider: 'gemini' }, withPics(4), {}, list).some(t => t.provider === 'groq'), 'not more than 3');
  global.fetch = real;
  console.log('marking test passed');
})().catch(e => { console.error(e); process.exit(1); });
