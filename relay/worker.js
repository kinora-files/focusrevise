// The key relay (optional): a small free Cloudflare Worker that holds the AI keys, so they are not inside the app.
// The app sends its request here with a token; the relay swaps the token for a real key and passes the answer back as it
// arrives. If the token leaks, change it here and in the next app version: the AI keys themselves never leave Cloudflare.
// Set-up: RELAY-SETUP.md. Nothing the student writes is stored or logged.
const G = 'https://generativelanguage.googleapis.com/v1beta';
const SERVICES = {
  gemini: { url: `${G}/openai`, allow: /^\/chat\/completions$/, keys: 'GEMINI_KEYS' },
  'gemini-native': { url: G, allow: /^\/models\/gemini-[\w.-]+:generateContent$/, keys: 'GEMINI_KEYS', header: 'x-goog-api-key' },
  groq: { url: 'https://api.groq.com/openai/v1', allow: /^\/(chat\/completions|audio\/transcriptions)$/, keys: 'GROQ_KEYS' },
};
const MAX = 20e6; // bytes: a set of photos
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, content-type, x-goog-api-key', 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Max-Age': '86400' };
const say = (status, message, more = {}) => new Response(JSON.stringify({ error: { code: status, message } }), { status, headers: { ...CORS, 'Content-Type': 'application/json', ...more } });

async function same(a, b) { // compares the token without giving away how much of it was right
  const h = async t => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)));
  const [x, y] = await Promise.all([h(a), h(b)]);
  return x.reduce((n, v, i) => n | (v ^ y[i]), 0) === 0;
}

export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
    const { pathname } = new URL(request.url), [, name, ...rest] = pathname.split('/'), path = `/${rest.join('/')}`;
    const service = Object.hasOwn(SERVICES, name) ? SERVICES[name] : null;
    if (request.method !== 'POST' || !service?.allow.test(path)) return say(404, 'Not found');
    const token = (request.headers.get('authorization') || '').replace(/^Bearer\s+/i, '') || request.headers.get('x-goog-api-key') || '';
    if (!env.APP_TOKEN || !await same(token, env.APP_TOKEN)) return say(401, 'This version of the app is too old. Please update it.');
    const ip = request.headers.get('cf-connecting-ip') || 'unknown';
    if (env.LIMIT && !(await env.LIMIT.limit({ key: ip })).success) return say(429, 'Too many requests. Try again in a minute.', { 'Retry-After': '60' });
    if (Number(request.headers.get('content-length')) > MAX) return say(413, 'Too big. Use fewer photos.');
    const body = await request.arrayBuffer();
    if (body.byteLength > MAX) return say(413, 'Too big. Use fewer photos.');

    const keys = String(env[service.keys] || '').split(',').map(k => k.trim()).filter(Boolean);
    if (!keys.length) return say(503, 'The relay has no key for this service.');
    const from = Math.floor(Math.random() * keys.length); let last;
    for (let i = 0; i < keys.length; i++) { // a key that is used up for today: the next one
      const key = keys[(from + i) % keys.length];
      try {
        last = await fetch(service.url + path, { method: 'POST', body, headers: { 'Content-Type': request.headers.get('content-type') || 'application/json', ...(service.header ? { [service.header]: key } : { Authorization: `Bearer ${key}` }) } });
      } catch { last = null; continue; } // no answer from the AI service: try once more with the next key
      if (![401, 403, 429].includes(last.status)) break;
      if (i < keys.length - 1) await last.body?.cancel();
    }
    if (!last) return say(502, 'The AI service did not answer. Try again in a minute.');
    const headers = new Headers(CORS);
    for (const h of ['content-type', 'retry-after']) if (last.headers.get(h)) headers.set(h, last.headers.get(h));
    return new Response(last.body, { status: last.status, headers });
  },
};
