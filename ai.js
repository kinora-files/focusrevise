// Free AI connector. Every supported provider speaks the OpenAI-compatible
// chat-completions format, so one code path covers Gemini, OpenRouter, Groq and Ollama.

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
    name: 'Groq (free, text only)',
    baseUrl: 'https://api.groq.com/openai/v1',
    keyUrl: 'https://console.groq.com/keys',
    needsKey: true,
    vision: false,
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

// Pull the first JSON object out of a model reply (handles ```json fences and chatter).
function extractJson(text) {
  if (typeof text !== 'string') throw new Error('Empty AI reply');
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const body = fenced ? fenced[1] : text;
  const start = body.indexOf('{');
  const end = body.lastIndexOf('}');
  if (start === -1 || end <= start) throw new Error('The AI did not return the expected format. Try again.');
  return JSON.parse(fixTexEscapes(body.slice(start, end + 1)));
}
// AI replies often write LaTeX with single backslashes inside JSON strings. Some break JSON.parse (\( \sqrt \pi),
// others silently become control characters (\frac = form feed + "rac", \times = tab + "imes"). Double those backslashes.
// Real JSON escapes are kept: \" \\ \/ \u plus 4 hex digits, \n unless a TeX word follows, \t \f \b \r unless 2+ letters follow.
function fixTexEscapes(s) {
  return s.replace(/\\(?:(\\|"|\/|u[0-9a-fA-F]{4}|n(?!(?:eq|eg|u|abla|ot|ewline)\b)|[tfbr](?![a-zA-Z]{2}))|([\s\S]))/g,
    (m, ok, bad) => (ok !== undefined ? m : '\\\\' + bad));
}

const retry = { ms: 2000, timeout: 60000 }; // wait between retries, and longest wait for one reply (tests set them lower)

async function post(url, key, body) {
  const headers = { 'Content-Type': 'application/json' };
  if (key) headers.Authorization = `Bearer ${key}`;
  const res = await fetch(url, { method: 'POST', headers, body: JSON.stringify(body), signal: AbortSignal.timeout(retry.timeout) });
  const text = await res.text();
  return { ok: res.ok, status: res.status, text };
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
 */
async function chat(cfg, messages, { json = false } = {}) {
  const p = PROVIDERS[cfg.provider];
  if (!p) throw new Error('Pick an AI provider in Settings first.');
  if (p.needsKey && !cfg.key) throw new Error(`Add your free ${p.name} key in Settings first.`);
  const hasImage = messages.some(m => Array.isArray(m.content) && m.content.some(c => c.type === 'image_url'));
  if (hasImage && !p.vision) throw new Error(`${p.name} cannot read photos. Switch to Gemini, OpenRouter or Ollama in Settings.`);

  const url = `${p.baseUrl}/chat/completions`;
  const model = cfg.model || p.defaultModel;
  if (!model) throw new Error('Pick a model in Settings (press "Load models").');
  const body = { model, messages, temperature: 0.2 };
  if (json) body.response_format = { type: 'json_object' };

  const send = async () => {
    let res = await post(url, cfg.key, body);
    // Some free models reject response_format: retry once without it.
    if (!res.ok && json && res.status === 400 && /response_format|json/i.test(res.text)) {
      delete body.response_format;
      res = await post(url, cfg.key, body);
    }
    return res;
  };
  const busy = s => s >= 500; // 503 "high demand" and other temporary server errors
  let r;
  try {
    const lite = 'gemini-flash-lite-latest';
    // Gemini too slow to answer: the lite model is much quicker, so try it once before giving up on this key.
    try { r = await send(); } catch (e) {
      if (e.name !== 'TimeoutError' || cfg.provider !== 'gemini' || body.model === lite) throw e;
      body.model = lite; r = await send();
    }
    // Gemini busy or out of quota: switch to the lite model at once (separate capacity and limit) instead of waiting.
    if (!r.ok && (busy(r.status) || r.status === 429) && cfg.provider === 'gemini' && body.model !== lite) {
      body.model = lite; r = await send();
    }
    // Server busy: wait a moment and try again (2 more tries).
    for (let i = 1; i <= 2 && !r.ok && busy(r.status); i++) {
      await new Promise(ok => setTimeout(ok, retry.ms * i));
      r = await send();
    }
    const usable = id => /flash/.test(id) && !/image|tts|audio|live|embed|preview|exp/.test(id);
    // Default model retired? Pick a current free 'flash' model automatically and remember it.
    if (!r.ok && r.status === 404 && !cfg.model && cfg.provider === 'gemini') {
      const ids = await listModels(cfg).catch(() => []);
      const pick = ids.find(id => usable(id) && !/lite/.test(id)) || ids.find(id => /flash/.test(id));
      if (pick) { p.defaultModel = pick; body.model = pick; r = await send(); }
    }
    // Groq retires models often: if the default is gone, pick a current chat model and remember it.
    if (!r.ok && r.status === 404 && !cfg.model && cfg.provider === 'groq') {
      const ids = (await listModels(cfg).catch(() => [])).filter(id => !/guard|whisper|orpheus|tts|allam/.test(id));
      const pick = ids.find(id => /gpt-oss-120b/.test(id)) || ids.find(id => /gpt-oss|qwen|llama/.test(id));
      if (pick) { p.defaultModel = pick; body.model = pick; r = await send(); }
    }
    // Still busy: try other free Gemini models (they have separate capacity).
    if (!r.ok && busy(r.status) && cfg.provider === 'gemini') {
      const ids = await listModels(cfg).catch(() => []);
      for (const alt of ids.filter(id => usable(id) && id !== body.model).slice(0, 3)) {
        body.model = alt; r = await send();
        if (r.ok || !busy(r.status)) break;
      }
    }
  } catch (e) {
    // Status 504 lets the backup keys and providers take over.
    if (e.name === 'TimeoutError') throw Object.assign(new Error('The AI took too long to answer. Try again.'), { status: 504, model: body.model });
    if (cfg.provider === 'ollama') throw new Error('Ollama is not running. Install it from ollama.com and open it, then try again.');
    throw new Error('No internet connection, or the AI service is down.');
  }
  if (!r.ok) {
    const badKey = r.status === 400 && /api[ _]?key/i.test(r.text);
    throw Object.assign(new Error(friendlyError(r.status, r.text, cfg.provider)), { status: badKey ? 401 : r.status, model: body.model });
  }

  const read = res => {
    const content = JSON.parse(res.text).choices?.[0]?.message?.content;
    return Array.isArray(content) ? content.map(c => c.text || '').join('') : content;
  };
  const text = read(r);
  if (!json) return text;
  try { return extractJson(text); } catch (e) {
    // Broken JSON: ask once more, saying exactly what went wrong, instead of failing the student's request.
    body.messages = [...messages, { role: 'assistant', content: String(text || '').slice(0, 4000) }, { role: 'user', content: `That reply was not valid JSON (${e.message}). Send the same answer again as one valid JSON object only, with backslashes in LaTeX doubled.` }];
    const again = await post(url, cfg.key, body).catch(() => null);
    if (!again?.ok) throw e;
    return extractJson(read(again));
  }
}

// Try each provider+key in turn. Out of quota, key refused or server down: try the next one.
// Anything else (bad photo, no internet) won't get better with another key, so stop.
async function chatWithBackups(tries, messages, opts, log = () => {}) {
  let last, limit = false;
  for (const t of tries) {
    try { return { ok: true, data: await chat(t, messages, opts) }; }
    catch (err) {
      last = err; limit ||= err.status === 429;
      log('ai:', t.provider, err.model || t.model || 'default', err.status || '-', err.message.slice(0, 120));
      if (!(err.status === 429 || err.status === 401 || err.status === 403 || err.status >= 500)) break;
    }
  }
  return { ok: false, error: limit ? friendlyError(429) : last.message, limit };
}

async function listModels(cfg) {
  const p = PROVIDERS[cfg.provider];
  const headers = cfg.key ? { Authorization: `Bearer ${cfg.key}` } : {};
  const res = await fetch(`${p.baseUrl}/models`, { headers });
  if (!res.ok) throw new Error(friendlyError(res.status, await res.text(), cfg.provider));
  const data = await res.json();
  const ids = (data.data || []).map(m => String(m.id).replace(/^models\//, ''));
  // OpenRouter lists paid models too: only show the free ones.
  return cfg.provider === 'openrouter' ? ids.filter(id => id.endsWith(':free')) : ids;
}

// Voice typing: Groq's free Whisper model turns a short recording into text. Tries each key in turn.
async function transcribe(keys, audio, mime = 'audio/webm') {
  let last;
  for (const key of keys) {
    const form = new FormData();
    form.append('file', new Blob([audio], { type: mime }), 'speech.webm');
    form.append('model', 'whisper-large-v3-turbo');
    form.append('language', 'en');
    form.append('response_format', 'json');
    try {
      const r = await fetch(`${PROVIDERS.groq.baseUrl}/audio/transcriptions`, { method: 'POST', headers: { Authorization: `Bearer ${key}` }, body: form, signal: AbortSignal.timeout(retry.timeout) });
      const text = await r.text();
      if (r.ok) return String(JSON.parse(text).text || '').trim();
      last = Object.assign(new Error(friendlyError(r.status, text, 'groq')), { status: r.status });
      if (![401, 403, 429].includes(r.status) && r.status < 500) break;
    } catch (e) { last = e; }
  }
  throw last || new Error('Voice typing needs the free Groq AI.');
}

// Gemini's own API (not the OpenAI-style one) for things only it does: answers checked with Google Search
// (with the web pages used) and summaries of public YouTube videos. Tries each key, then a second model.
async function gemini(keys, parts, { search = false, models = ['gemini-flash-latest', 'gemini-flash-lite-latest', 'gemini-3-flash-preview'] } = {}) {
  let last;
  for (const model of models) {
    for (const key of keys) {
      const body = { contents: [{ parts }], generationConfig: { temperature: 0.2 } };
      if (search) body.tools = [{ google_search: {} }];
      try {
        const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
          method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key }, body: JSON.stringify(body), signal: AbortSignal.timeout(retry.timeout * 2) });
        const text = await r.text();
        if (r.ok) {
          const c = JSON.parse(text).candidates?.[0];
          const out = (c?.content?.parts || []).map(p => p.text || '').join('').trim();
          if (!out) throw Object.assign(new Error('The AI gave an empty answer. Try again.'), { status: 500 });
          const sources = (c.groundingMetadata?.groundingChunks || []).map(g => g.web).filter(w => w?.uri).map(w => ({ title: String(w.title || ''), uri: String(w.uri) }));
          return { text: out, sources, queries: c.groundingMetadata?.webSearchQueries || [] };
        }
        last = Object.assign(new Error(friendlyError(r.status, text, 'gemini')), { status: r.status });
        if (![401, 403, 429, 404].includes(r.status) && r.status < 500 && !(r.status === 400 && /api[ _]?key/i.test(text))) {
          if (r.status === 400) break; // this model can't do it (e.g. no search on the free plan): try the next model
          throw last;
        }
      } catch (e) {
        if (e.name === 'TimeoutError') last = Object.assign(new Error('The AI took too long to answer. Try again.'), { status: 504 });
        else if (e.status) last = e; else last = new Error('No internet connection, or the AI service is down.');
        if (!e.status && e.name !== 'TimeoutError') throw last;
      }
    }
  }
  throw last || new Error('This needs the free Gemini AI.');
}

module.exports = { gemini, transcribe, fixTexEscapes, PROVIDERS, chat, listModels, extractJson, retry, friendlyError, chatWithBackups };
