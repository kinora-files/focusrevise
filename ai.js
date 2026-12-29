// Free AI connector. Every supported provider speaks the OpenAI-compatible
// chat-completions format, so one code path covers Gemini, OpenRouter, Groq and Ollama.
// Shared: the Windows app loads it in the main process, the phone and web versions as a page script (window.AIChat).
(() => {

const PROVIDERS = {
  gemini: {
    name: 'Google Gemini (free key)',
    baseUrl: 'https://generativelanguage.googleapis.com/v1beta/openai',
    keyUrl: 'https://aistudio.google.com/app/apikey',
    needsKey: true,
    vision: true,
    defaultModel: 'gemini-flash-latest',
  },
  openrouter: {
    name: 'OpenRouter (free models)',
    baseUrl: 'https://openrouter.ai/api/v1',
    keyUrl: 'https://openrouter.ai/keys',
    needsKey: true,
    vision: true,
    defaultModel: '', // free model list changes: user picks via Load models
  },
  groq: {
    name: 'Groq (free, very fast)',
    baseUrl: 'https://api.groq.com/openai/v1',
    keyUrl: 'https://console.groq.com/keys',
    needsKey: true,
    vision: true,
    visionModel: 'qwen/qwen3.8-27b', // its usual model can't see photos
    maxImages: 3,
    defaultModel: 'openai/gpt-oss-120b',
  },
  cerebras: {
    name: 'Cerebras (free, very fast, text only)',
    baseUrl: 'https://api.cerebras.ai/v1',
    keyUrl: 'https://cloud.cerebras.ai',
    needsKey: true,
    vision: false,
    defaultModel: 'gpt-oss-120b',
  },
  mistral: {
    name: 'Mistral (free plan)',
    baseUrl: 'https://api.mistral.ai/v1',
    keyUrl: 'https://console.mistral.ai/api-keys',
    needsKey: true,
    vision: true,
    defaultModel: 'mistral-small-latest',
  },
  github: {
    name: 'GitHub Models (free with a GitHub account)',
    baseUrl: 'https://models.github.ai/inference',
    keyUrl: 'https://github.com/settings/personal-access-tokens/new',
    needsKey: true,
    vision: true,
    defaultModel: 'openai/gpt-4.1-mini',
  },
  ollama: {
    name: 'Ollama (offline on this PC)',
    baseUrl: 'http://localhost:11434/v1',
    keyUrl: 'https://ollama.com/download',
    needsKey: false,
    vision: true,
    defaultModel: 'gemma3',
  },
};

const extractJson = t => (typeof module !== 'undefined' && module.exports ? require('./renderer/logic') : window.Logic).extractJson(t);

// wait between retries, longest wait for one reply, and longest to keep starting new tries for one request (tests set them lower)
// second: one second, for waits the AI service itself asks for; patience: the longest such wait worth sitting through
// hedge: how long the main model may stay silent before a spare model is asked the same thing (twice as long when it was told to think hard)
// silent: when none of them has said a word by then (or half as long after its last word), the next AI company is asked
const retry = { ms: 2000, timeout: 60000, total: 150000, second: 1000, patience: 30, hedge: 12000, silent: 40000 };
// Google's spare free models, best first. Each has its own capacity and its own daily limit.
const LITE = 'gemini-flash-lite-latest', SPARES = ['gemini-3-flash-preview', LITE];
const noShape = new Set(); // models that don't take a fixed reply shape
const cancelled = () => Object.assign(new Error('Cancelled.'), { cancelled: true });
const sleep = (ms, signal) => new Promise((ok, no) => {
  if (signal?.aborted) { no(cancelled()); return; }
  const stop = () => { clearTimeout(t); no(cancelled()); };
  const t = setTimeout(() => { signal?.removeEventListener('abort', stop); ok(); }, ms);
  signal?.addEventListener('abort', stop, { once: true });
});
const hasPhoto = messages => messages.some(m => Array.isArray(m.content) && m.content.some(c => c.type === 'image_url'));

// How long a "too many requests" reply asks us to wait, in seconds (0 = it doesn't say, or today's limit is used up).
function waitFor(res, text) {
  if (res.status !== 429 || /per ?day|\bRPD\b|\bTPD\b/i.test(text)) return 0;
  return Math.ceil(Number(res.headers?.get?.('retry-after')) || Number(text.match(/retryDelay"\s*:\s*"([\d.]+)s/)?.[1]) || 0);
}

// opts.onToken(text so far): the reply is streamed, so the student can read it as it is written.
async function post(url, key, body, { signal, onToken } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (key) headers.Authorization = `Bearer ${key}`;
  if (signal?.aborted) throw cancelled();
  // The time limit is for silence: a long answer that keeps arriving is not cut off.
  const c = new AbortController(); let late = false, t;
  const alive = () => { clearTimeout(t); t = setTimeout(() => { late = true; c.abort(); }, retry.timeout); };
  const stop = () => c.abort();
  signal?.addEventListener('abort', stop);
  alive();
  try {
    const res = await fetch(url, { method: 'POST', headers, body: JSON.stringify(onToken ? { ...body, stream: true } : body), signal: c.signal });
    if (!onToken || !res.ok || !res.body?.getReader || !/event-stream/.test(res.headers?.get?.('content-type') || '')) {
      const text = await res.text();
      return { ok: res.ok, status: res.status, text, wait: waitFor(res, text) };
    }
    const reader = res.body.getReader(), dec = new TextDecoder();
    let rest = '', all = '', bad = null, ended = false;
    const line = l => {
      if (!l.startsWith('data:')) return;
      if (l.slice(5).trim() === '[DONE]') { ended = true; return; }
      let d; try { d = JSON.parse(l.slice(5)); } catch { return; }
      if (d.error) bad ||= { ok: false, status: Number(d.error.code) || 503, text: JSON.stringify(d), wait: 0 }; // it broke off half way
      if (d.choices?.[0]?.finish_reason) ended = true;
      const t = d.choices?.[0]?.delta?.content;
      if (t) { all += t; onToken(all); }
    };
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      alive();
      rest += dec.decode(value, { stream: true });
      const lines = rest.split(/\r?\n/); rest = lines.pop();
      lines.forEach(line);
    }
    line(rest); // the last line may have no line break
    if (bad) return bad;
    if (!ended) return { ok: false, status: 503, text: 'The reply stopped half way.', wait: 0 }; // half an answer is not an answer: the backup AI takes over
    return { ok: true, status: 200, text: JSON.stringify({ choices: [{ message: { content: all } }] }), wait: 0 };
  } catch (e) {
    if (signal?.aborted) throw cancelled();
    if (late) throw Object.assign(new Error('too slow'), { name: 'TimeoutError' });
    throw e;
  } finally { clearTimeout(t); signal?.removeEventListener('abort', stop); }
}

function friendlyError(status, text, providerId) {
  // Gemini reports a bad or expired key as 400.
  if (status === 401 || status === 403 || (status === 400 && /api[ _]?key/i.test(text))) return 'Your API key was rejected. Check it in Settings.';
  if (status === 429) return "The free AI has reached its limit for now. It usually works again in a minute, or by tomorrow morning if today's limit is used up. Flashcards, the question bank, multiple choice and marking it yourself still work.";
  if (status === 404) return 'That model was not found. Press "Load models" in Settings and pick one.';
  if (status >= 500) return 'The free AI is very busy right now (this happens at busy times). Wait a minute and try again. Your answer is still here.';
  let msg = text;
  try { msg = JSON.parse(text).error?.message || text; } catch { /* keep raw text */ }
  return `AI error (${status}) from ${PROVIDERS[providerId]?.name || providerId}: ${String(msg).slice(0, 300)}`;
}

/**
 * messages: OpenAI-style [{role, content}] where content may include
 * {type:'image_url', image_url:{url:'data:image/jpeg;base64,...'}} parts.
 * schema: the exact shape the JSON reply must have (Logic.SCHEMAS). effort: how long the AI may think ('low', 'medium', 'high').
 */
async function chat(cfg, messages, { json = false, schema, effort, signal, onToken } = {}) {
  const p = PROVIDERS[cfg.provider];
  if (!p) throw new Error('Pick an AI provider in Settings first.');
  if (p.needsKey && !cfg.key) throw new Error(`Add your free ${p.name} key in Settings first.`);
  const hasImage = hasPhoto(messages);
  if (hasImage && !p.vision) throw new Error(`${p.name} cannot read photos. Switch to Gemini, OpenRouter or Ollama in Settings.`);
  if (p.maxImages && photos(messages) > p.maxImages) throw new Error(`${p.name} can read ${p.maxImages} photos at a time. Use fewer photos.`);

  const url = `${cfg.base || p.baseUrl}/chat/completions`; // cfg.base: the key relay (relay/worker.js), if one is set up
  const model = (hasImage && p.visionModel) || cfg.model || p.defaultModel;
  if (!model) throw new Error('Pick a model in Settings (press "Load models").');
  const body = { model, messages, temperature: 0.2 };
  // How long to think: only for models that have the setting.
  const thinks = /gpt-oss/.test(model) || cfg.provider === 'gemini';
  if (effort && thinks) body.reasoning_effort = effort;
  // The reply's shape, strictest first. A model that refuses one gets the next.
  const formats = json ? [schema && ['gemini', 'groq'].includes(cfg.provider) && !noShape.has(model) && { type: 'json_schema', json_schema: { name: 'reply', strict: true, schema } }, { type: 'json_object' }, null].filter(f => f !== undefined && f !== false) : [];

  const send = async (body, signal, onToken) => {
    for (;;) {
      if (formats[0]) body.response_format = formats[0]; else delete body.response_format;
      // Groq can't stream a fixed format.
      const res = await post(url, cfg.key, body, { signal, onToken: cfg.provider === 'groq' && formats[0]?.json_schema ? null : onToken });
      if (res.ok || res.status !== 400) return res;
      if (body.reasoning_effort && /reasoning|thinking/i.test(res.text)) { delete body.reasoning_effort; continue; }
      if (formats.length > 1 && /response_format|json|schema/i.test(res.text)) {
        // Refused outright (not just one reply that came out wrong): don't ask this model again.
        if (formats[0]?.json_schema && !/validate|generate/i.test(res.text)) noShape.add(model);
        formats.shift(); continue;
      }
      return res;
    }
  };
  const slow = spare => { retry.slowUntil = Date.now() + 600000; retry.spare = spare; };
  // The main model says nothing for a while: ask a spare the same thing, and take the first good reply.
  let asked = false; // the spares were asked too
  // hurry: the main model just said it is overloaded, so the spares are asked closer together.
  const race = async hurry => {
    const models = [body.model, ...SPARES.slice(SPARES.indexOf(body.model) + 1)], hedge = retry.hedge * (hurry ? 1 / 3 : effort === 'high' ? 2 : 1), stops = models.map(() => new AbortController()), stopAll = () => stops.forEach(c => c.abort());
    let live = -1; // the one whose words the student is reading
    let wait, quiet, tooQuiet;
    const silence = new Promise((_, no) => { tooQuiet = () => no(Object.assign(new Error('too slow'), { name: 'TimeoutError' })); });
    silence.catch(() => {});
    const listen = share => { clearTimeout(quiet); if (onToken) quiet = setTimeout(tooQuiet, retry.silent * share * (effort === 'high' ? 1.5 : 1)); };
    const once = i => send({ ...body, model: models[i] }, stops[i].signal, onToken && (t => { if (live < 0) live = i; if (live === i) { listen(0.5); onToken(t); } }));
    // At busy times Google breaks off a reply half way ("high demand"). The lite model says so within seconds, and the next try often works.
    const run = async i => {
      for (let n = 1; ; n++) {
        const x = await once(i);
        if (live === i && !x.ok) { live = -1; listen(1); }
        if (x.ok || x.status < 500 || models[i] !== LITE || n > 3) return x;
        await sleep(retry.ms / 2, stops[i].signal);
      }
    };
    const good = (i, p) => p.then(x => { if (!x.ok) throw x; return [i, x]; });
    signal?.addEventListener('abort', stopAll);
    try {
      listen(1);
      const first = run(0);
      first.catch(() => {});
      if (models.length === 1) return await Promise.race([first, silence]);
      if (await Promise.race([first.then(() => 1, () => 1), new Promise(ok => { wait = setTimeout(ok, hedge); })]) || live === 0) return await Promise.race([first, silence]);
      asked = true;
      // The last one starts when the spare is silent too, or at once when it says no.
      const spare = good(1, run(1)), next = new Promise(ok => { spare.catch(ok); });
      const all = Promise.any([good(0, first), spare,
        ...(models[2] ? [good(2, Promise.race([next, sleep(hedge / 2, stops[2].signal)]).then(() => run(2)))] : [])]);
      all.catch(() => {});
      const [i, x] = await Promise.race([all, silence]);
      if (i) { slow(models[i]); body.model = models[i]; }
      return x;
    } catch (e) {
      const bad = e.errors ? e.errors[0] : e;
      if (bad.status && 'ok' in bad) return bad;
      throw bad;
    } finally { clearTimeout(wait); clearTimeout(quiet); stopAll(); signal?.removeEventListener('abort', stopAll); }
  };
  const busy = s => s >= 500; // 503 "high demand" and other temporary server errors
  let r;
  try {
    const google = cfg.provider === 'gemini', again = () => send(body, signal, onToken);
    // It hung in the last 10 minutes: use a spare now instead of waiting each time.
    if (google && !cfg.model && Date.now() < (retry.slowUntil || 0)) body.model = retry.spare || SPARES[0];
    // It began to answer and then hung: the lite model is much quicker, so try it once before giving up on this key.
    try { r = await (google ? race() : again()); } catch (e) {
      if (e.name !== 'TimeoutError' || !google || asked || body.model === LITE) throw e;
      slow(LITE);
      body.model = LITE; r = await race();
    }
    // Busy or out of quota: go to the spares at once instead of waiting.
    if (google) for (const spare of SPARES.filter(id => id !== body.model)) {
      if (r.ok || !(busy(r.status) || r.status === 429 || (r.status === 404 && body.model === SPARES[0]))) break;
      const main = !cfg.model && !SPARES.includes(body.model) && busy(r.status);
      body.model = spare; r = await race(main);
      if (main && r.ok) slow(body.model); // the main one is overloaded: don't wait for its "busy" on every request
    }
    // Server busy: wait a moment and try again (2 more tries).
    for (let i = 1; i <= 2 && !r.ok && busy(r.status); i++) {
      await sleep(retry.ms * i, signal);
      r = await again();
    }
    const usable = id => /flash/.test(id) && !/image|tts|audio|live|embed|preview|exp/.test(id);
    // Default model retired? Pick a current free 'flash' model automatically and remember it.
    if (!r.ok && r.status === 404 && !cfg.model && cfg.provider === 'gemini') {
      const ids = await listModels(cfg).catch(() => []);
      const pick = ids.find(id => usable(id) && !/lite/.test(id)) || ids.find(id => /flash/.test(id));
      if (pick) { p.defaultModel = pick; body.model = pick; r = await again(); }
    }
    // Groq retires models often: if the default is gone, pick a current chat model and remember it.
    if (!r.ok && r.status === 404 && !cfg.model && cfg.provider === 'groq') {
      const ids = (await listModels(cfg).catch(() => [])).filter(id => !/guard|whisper|orpheus|tts|allam/.test(id));
      const pick = ids.find(id => /gpt-oss-120b/.test(id)) || ids.find(id => /gpt-oss|qwen|llama/.test(id));
      if (pick) { p.defaultModel = pick; body.model = pick; r = await again(); }
    }
    // Still busy: try other free Gemini models (they have separate capacity).
    if (!r.ok && busy(r.status) && cfg.provider === 'gemini') {
      const ids = await listModels(cfg).catch(() => []);
      for (const alt of ids.filter(id => usable(id) && id !== body.model).slice(0, 3)) {
        body.model = alt; r = await again();
        if (r.ok || !busy(r.status)) break;
      }
    }
  } catch (e) {
    if (e.cancelled) throw e;
    // Status 504 lets the backup keys and providers take over.
    if (e.name === 'TimeoutError') throw Object.assign(new Error('The AI took too long to answer. Try again.'), { status: 504, model: body.model });
    if (cfg.provider === 'ollama') throw new Error('Ollama is not running. Install it from ollama.com and open it, then try again.');
    throw new Error('No internet connection, or the AI service is down.');
  }
  if (!r.ok) {
    const badKey = r.status === 400 && /api[ _]?key/i.test(r.text);
    throw Object.assign(new Error(friendlyError(r.status, r.text, cfg.provider)), { status: badKey ? 401 : r.status, model: body.model, wait: r.wait });
  }

  const read = res => {
    let j;
    // A page instead of data: a Wi-Fi login page or a school filter answered, not the AI.
    try { j = JSON.parse(res.text); } catch { throw Object.assign(new Error('Something on this network answered instead of the AI. Is there a Wi-Fi sign-in page, or a school filter?'), { status: 502 }); }
    const content = j.choices?.[0]?.message?.content, out = Array.isArray(content) ? content.map(c => c.text || '').join('') : content;
    if (!String(out || '').trim()) throw Object.assign(new Error('The AI gave an empty answer. Try again.'), { status: 502 });
    return out;
  };
  const text = read(r);
  if (!json) return text;
  try { return extractJson(text); } catch (e) {
    // Broken JSON: ask once more, saying exactly what went wrong, instead of failing the student's request.
    body.messages = [...messages, { role: 'assistant', content: String(text || '').slice(0, 4000) }, { role: 'user', content: `That reply was not valid JSON (${e.message}). Send the same answer again as one valid JSON object only, with backslashes in LaTeX doubled.` }];
    const again = await post(url, cfg.key, body, { signal }).catch(x => { if (x.cancelled) throw x; return null; });
    if (!again?.ok) throw e;
    return extractJson(read(again));
  }
}

// Try each provider+key in turn. Out of quota, key refused or server down: try the next key.
// Anything else (model gone, reply unreadable, one site blocked) won't get better with another key of the same
// provider, so go straight to the next provider.
// Which AIs to ask, in order, with the shared keys: the chosen one first, then the others as backup.
// keysOf(provider) -> its keys. relay: { url, token } when the keys are kept on a server instead of in the app.
const photos = messages => messages.flatMap(m => (Array.isArray(m.content) ? m.content : [])).filter(c => c.type === 'image_url').length;
function planTries(cfg, messages, opts = {}, keysOf, relay) {
  const photo = hasPhoto(messages), usable = p => PROVIDERS[p].needsKey && PROVIDERS[p].defaultModel && (!photo || (PROVIDERS[p].vision && photos(messages) <= (PROVIDERS[p].maxImages || Infinity)));
  const order = [cfg.provider, ...Object.keys(PROVIDERS).filter(p => p !== cfg.provider)].filter(p => PROVIDERS[p] && usable(p));
  let tries = order.flatMap(p => (relay && RELAYED.includes(p) ? [{ key: relay.token, base: `${relay.url}/${p}` }] : keysOf(p).map(key => ({ key })))
    // Easy jobs (flashcards, rewording) use the quicker lite model, so the daily limit of the main model lasts longer.
    .map(k => ({ provider: p, model: (p === cfg.provider && cfg.model) || (opts.light && p === 'gemini' ? 'gemini-flash-lite-latest' : ''), ...k })));
  // Second opinion on marking: must be a different provider, or it would only be agreeing with itself.
  // not: the one that gave the first mark, which is a backup when the usual one was busy.
  if (opts.alt) { const first = opts.not || tries[0]?.provider; tries = tries.filter(t => t.provider !== first); }
  return tries;
}
const RELAYED = ['gemini', 'groq'];

async function chatWithBackups(tries, messages, opts = {}, log = () => {}) {
  let last, limit = false, soonest = null;
  const skip = new Set(), t0 = Date.now();
  for (const t of tries) {
    if (skip.has(t.provider)) continue;
    if (last && Date.now() - t0 > retry.total) break;
    try { return { ok: true, data: await chat(t, messages, opts), by: t.provider }; }
    catch (err) {
      if (err.cancelled) return { ok: false, cancelled: true, error: err.message };
      last = err; limit ||= err.status === 429;
      if (err.wait && (!soonest || err.wait < soonest.wait)) soonest = { t, wait: err.wait };
      log('ai:', t.provider, err.model || t.model || 'default', err.status || '-', err.message.slice(0, 120));
      if (!(err.status === 429 || err.status === 401 || err.status === 403 || err.status >= 500)) skip.add(t.provider);
    }
  }
  // Every AI is busy, but one said when to come back: wait exactly that long, once.
  if (soonest && soonest.wait <= retry.patience) {
    opts.onStatus?.(`The free AI is busy. Trying again in ${soonest.wait} seconds…`);
    try { await sleep(soonest.wait * retry.second, opts.signal); return { ok: true, data: await chat(soonest.t, messages, opts), by: soonest.t.provider }; }
    catch (err) { if (err.cancelled) return { ok: false, cancelled: true, error: err.message }; last = err; }
  }
  return { ok: false, error: limit ? friendlyError(429) : last.message, limit, status: last.status };
}

async function listModels(cfg) {
  if (cfg.base) throw new Error('The relay has no model list.'); // its password must never go to Google or Groq themselves
  const p = PROVIDERS[cfg.provider];
  const headers = cfg.key ? { Authorization: `Bearer ${cfg.key}` } : {};
  const res = await fetch(`${p.baseUrl}/models`, { headers, signal: AbortSignal.timeout(20000) }).catch(() => { throw new Error('Could not reach the AI service. Check your internet.'); });
  if (!res.ok) throw new Error(friendlyError(res.status, await res.text(), cfg.provider));
  const data = await res.json();
  const ids = (data.data || []).map(m => String(m.id).replace(/^models\//, ''));
  // OpenRouter lists paid models too: only show the free ones.
  return cfg.provider === 'openrouter' ? ids.filter(id => id.endsWith(':free')) : ids;
}

// Voice typing: Groq's free Whisper model turns a short recording into text. Tries each key in turn.
async function transcribe(keys, audio, mime = 'audio/webm', base = PROVIDERS.groq.baseUrl) {
  let last;
  for (const key of keys) {
    const form = new FormData();
    form.append('file', new Blob([audio], { type: mime }), `speech.${mime.match(/webm|ogg|wav|mp4/)?.[0] || 'mp4'}`);
    form.append('model', 'whisper-large-v3-turbo');
    form.append('language', 'en');
    form.append('response_format', 'json');
    try {
      const r = await fetch(`${base}/audio/transcriptions`, { method: 'POST', headers: { Authorization: `Bearer ${key}` }, body: form, signal: AbortSignal.timeout(retry.timeout) });
      const text = await r.text();
      if (r.ok) return String(JSON.parse(text).text || '').trim();
      last = Object.assign(new Error(friendlyError(r.status, text, 'groq')), { status: r.status });
      if (![401, 403, 429].includes(r.status) && r.status < 500) break;
    } catch (e) { last = new Error(e.name === 'TimeoutError' ? 'Voice typing took too long. Try a shorter recording.' : 'No internet connection, or the voice typing service is down.'); }
  }
  throw last || new Error('Voice typing needs the free Groq AI.');
}

// Gemini's own API (not the OpenAI-style one) for what only it does: summaries of public YouTube videos.
// Tries each key, then a second model.
// base: the key relay, if one is set up.
async function gemini(keys, parts, base = 'https://generativelanguage.googleapis.com/v1beta', models = ['gemini-flash-latest', 'gemini-flash-lite-latest', 'gemini-3-flash-preview']) {
  let last;
  for (const model of models) {
    for (const key of keys) {
      const body = { contents: [{ parts }], generationConfig: { temperature: 0.2 } };
      try {
        const r = await fetch(`${base}/models/${model}:generateContent`, {
          method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key }, body: JSON.stringify(body), signal: AbortSignal.timeout(retry.timeout * 2) });
        const text = await r.text();
        if (r.ok) {
          const c = JSON.parse(text).candidates?.[0];
          const out = (c?.content?.parts || []).map(p => p.text || '').join('').trim();
          if (!out) throw Object.assign(new Error('The AI gave an empty answer. Try again.'), { status: 500 });
          return { text: out };
        }
        last = Object.assign(new Error(friendlyError(r.status, text, 'gemini')), { status: r.status });
        if (![401, 403, 429, 404].includes(r.status) && r.status < 500 && !(r.status === 400 && /api[ _]?key/i.test(text))) {
          if (r.status === 400) break; // this model can't do it: try the next one
          throw Object.assign(last, { stop: true }); // every other key and model would say the same
        }
      } catch (e) {
        if (e.stop) throw e;
        if (e.name === 'TimeoutError') last = Object.assign(new Error('The AI took too long to answer. Try again.'), { status: 504 });
        else if (e.status) last = e; else last = new Error('No internet connection, or the AI service is down.');
        if (!e.status && e.name !== 'TimeoutError') throw last;
      }
    }
  }
  throw last || new Error('This needs the free Gemini AI.');
}

const api = { gemini, transcribe, PROVIDERS, chat, listModels, retry, chatWithBackups, planTries };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else window.AIChat = api;
})();
