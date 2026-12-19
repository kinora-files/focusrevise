// The key relay (relay/worker.js): only lets the app in, only to the AI addresses it needs, and never shows a key.
import assert from 'node:assert';
import worker from '../relay/worker.js';

const env = { APP_TOKEN: 'secret-token', GEMINI_KEYS: 'K1, K2', GROQ_KEYS: 'Q1' };
let sent = [], answer;
globalThis.fetch = async (url, o) => { sent.push({ url: String(url), ...o }); return answer(o); };
const call = (path, o = {}, e = env) => { sent = []; return worker.fetch(new Request(`https://relay.test${path}`, { method: 'POST', body: '{"a":1}', headers: { authorization: 'Bearer secret-token', 'content-type': 'application/json' }, ...o }), e); };
answer = () => new Response('data: hi\n\n', { status: 200, headers: { 'content-type': 'text/event-stream', 'set-cookie': 'x=1' } });

let r = await call('/gemini/chat/completions');
assert.strictEqual(r.status, 200); assert.strictEqual(await r.text(), 'data: hi\n\n');
assert.strictEqual(sent[0].url, 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions');
assert.match(sent[0].headers.Authorization, /^Bearer K[12]$/);
assert.strictEqual(r.headers.get('set-cookie'), null); assert.strictEqual(r.headers.get('access-control-allow-origin'), '*');

for (const [path, o, status] of [['/gemini/chat/completions', { headers: {} }, 401], ['/gemini/chat/completions', { headers: { authorization: 'Bearer secret-tokem' } }, 401], ['/gemini/files', {}, 404], ['/gemini/../files', {}, 404],
  ['/constructor/x', {}, 404], ['/gemini-native/models/gemini-x:generateContent/../../files', {}, 404], ['/groq/chat/completions', { method: 'GET', body: undefined }, 404]]) {
  r = await call(path, o); assert.strictEqual(r.status, status, path); assert.strictEqual(sent.length, 0, path);
}
assert.strictEqual((await call('/gemini/chat/completions', {}, { ...env, APP_TOKEN: '' })).status, 401, 'no token set: closed');
assert.strictEqual((await call('/gemini/chat/completions', {}, { ...env, LIMIT: { limit: async () => ({ success: false }) } })).status, 429);
assert.strictEqual((await call('/gemini/chat/completions', { method: 'OPTIONS', body: undefined, headers: {} })).status, 204);

// One key used up: the next one is tried.
answer = o => new Response('{}', { status: /K1/.test(o.headers['x-goog-api-key']) ? 429 : 200 });
for (let i = 0; i < 8; i++) { r = await call('/gemini-native/models/gemini-flash-latest:generateContent', { headers: { 'x-goog-api-key': 'secret-token' } }); assert.strictEqual(r.status, 200); }
answer = () => new Response('busy', { status: 429, headers: { 'retry-after': '9' } });
r = await call('/groq/chat/completions'); assert.strictEqual(r.status, 429); assert.strictEqual(r.headers.get('retry-after'), '9'); assert.strictEqual(sent.length, 1);
// The AI service does not answer at all: a clear message, not a crash.
answer = () => { throw new TypeError('fetch failed'); };
r = await call('/gemini/chat/completions'); assert.strictEqual(r.status, 502); assert.strictEqual(sent.length, 2, 'every key was tried');
console.log('relay test passed');
