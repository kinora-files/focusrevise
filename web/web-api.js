// Web version: stands in for the Windows app's window.api (preload.js) in a normal browser.
// Data stays in this browser (localStorage). There are no built-in AI keys on the web: a key stays in this browser only.
// Desktop-only parts (PDF files, screen cut-out, tray, phone link, on-device voices) say so instead of failing.
'use strict';
(() => {
  const PROVIDERS = {
    gemini: { name: 'Google Gemini (free key)', baseUrl: 'https://generativelanguage.googleapis.com/v1beta/openai', keyUrl: 'https://aistudio.google.com/app/apikey', needsKey: true, vision: true, defaultModel: 'gemini-flash-latest' },
    groq: { name: 'Groq (free, text only)', baseUrl: 'https://api.groq.com/openai/v1', keyUrl: 'https://console.groq.com/keys', needsKey: true, vision: false, defaultModel: 'openai/gpt-oss-120b' },
    openrouter: { name: 'OpenRouter (free models)', baseUrl: 'https://openrouter.ai/api/v1', keyUrl: 'https://openrouter.ai/keys', needsKey: true, vision: true, defaultModel: '' },
  };
  const KEYS = 'focusrevise-web-keys';
  // The Android app (only) carries the built-in keys, lightly hidden like the Windows app's (see scripts/build-mobile.js).
  const builtin = () => { try { return JSON.parse(atob(window.FR_MOBILE?.k || '').split('').reverse().join('')); } catch { return {}; } };
  const stored = () => { try { return JSON.parse(localStorage.getItem(KEYS)) || {}; } catch { return {}; } };
  const keys = () => ({ ...builtin(), ...stored() });
  const only = what => Promise.resolve({ ok: false, error: `${what} works in the Windows app (free download from the Releases page).` });
  // Project Gutenberg sends no CORS header, so set texts are Windows-app only.
  const NET_OK = ['api.worldbank.org', 'api.dictionaryapi.dev', 'api.datamuse.com', 'pubchem.ncbi.nlm.nih.gov', 'en.wikipedia.org', 'poetrydb.org',
    'commons.wikimedia.org', 'upload.wikimedia.org', 'thumb.wikimedia.org', 'archive-api.open-meteo.com', 'geocoding-api.open-meteo.com'];

  function extractJson(text) {
    const fenced = String(text).match(/```(?:json)?\s*([\s\S]*?)```/i), body = fenced ? fenced[1] : String(text);
    const a = body.indexOf('{'), b = body.lastIndexOf('}');
    if (a < 0 || b <= a) throw new Error('The AI did not return the expected format. Try again.');
    // Double lone backslashes (LaTeX) that would break JSON.parse.
    return JSON.parse(body.slice(a, b + 1).replace(/\\(?!["\\/bfnrtu])/g, '\\\\'));
  }
  // Phone app: when the first AI is busy or out of free uses, try the backup (Groq), as the Windows app does.
  async function chat(cfg, messages, opts = {}) {
    const r = await chatOnce(cfg, messages, opts);
    if (!r.ok && window.FR_MOBILE && cfg.provider !== 'groq' && builtin().groq && !/internet/.test(r.error)) return chatOnce({ ...cfg, provider: 'groq', model: '' }, messages, opts);
    return r;
  }
  async function chatOnce(cfg, messages, opts = {}) {
    const p = PROVIDERS[cfg.provider] || PROVIDERS.gemini, key = keys()[cfg.provider in PROVIDERS ? cfg.provider : 'gemini'];
    if (!key) return { ok: false, error: 'The web version needs your own free AI key: Settings → Free AI helper. (The Windows app works without one.)' };
    const body = { model: cfg.model || p.defaultModel, messages, temperature: 0.2 };
    if (opts.json) body.response_format = { type: 'json_object' };
    try {
      const r = await fetch(`${p.baseUrl}/chat/completions`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` }, body: JSON.stringify(body) });
      const t = await r.text();
      if (!r.ok) return { ok: false, limit: r.status === 429, error: r.status === 429 ? 'The free AI has reached its limit for now. Try again later.' : r.status === 401 || r.status === 403 ? 'Your API key was rejected. Check it in Settings.' : `AI error (${r.status}).` };
      const c = JSON.parse(t).choices?.[0]?.message?.content;
      const text = Array.isArray(c) ? c.map(x => x.text || '').join('') : c;
      return { ok: true, data: opts.json ? extractJson(text) : text };
    } catch (e) { return { ok: false, error: e instanceof SyntaxError ? 'The AI did not return the expected format. Try again.' : 'No internet connection, or the AI service is down.' }; }
  }

  window.api = {
    web: true,
    providers: async () => Object.fromEntries(Object.entries(PROVIDERS).map(([id, p]) => [id, { ...p, hasKey: !!keys()[id], ownKey: !!stored()[id] }])),
    setKey: async (provider, key) => { const k = stored(); if (key) k[provider] = key; else delete k[provider]; localStorage.setItem(KEYS, JSON.stringify(k)); return true; },
    chat,
    models: async cfg => {
      const p = PROVIDERS[cfg.provider], key = keys()[cfg.provider];
      try { const r = await fetch(`${p.baseUrl}/models`, { headers: key ? { Authorization: `Bearer ${key}` } : {} }); const d = await r.json(); return { ok: true, data: (d.data || []).map(m => String(m.id).replace(/^models\//, '')) }; }
      catch (e) { return { ok: false, error: e.message }; }
    },
    openExternal: async url => { if (/^https:\/\//i.test(url)) window.open(url, '_blank', 'noopener'); },
    libraryImport: async () => [], libraryOpen: async () => 'Only in the Windows app', libraryRemove: async () => true,
    cardsImport: () => only('Importing Anki decks'),
    updateStatus: async () => ({ state: 'web' }), updateCheck: async () => ({ state: 'web' }), updateInstall: async () => {},
    showLog: async () => {}, logTail: async () => '',
    transcribe: () => only('Voice typing (in the browser, press Windows + H or use your device\'s dictation)'),
    // Opens the page in a new tab and prints it (choose "Save as PDF").
    savePdf: async html => { const t = html && window.open('', '_blank'); if (!t) { window.print(); return { ok: true }; } t.document.write(html); t.document.close(); t.onload = () => t.print(); setTimeout(() => t.print(), 800); return { ok: true }; },
    aiUsage: async () => null,
    gemini: () => only('This'),
    netGet: async (url, as) => {
      try {
        const u = new URL(url); if (!NET_OK.includes(u.hostname)) return { ok: false, error: 'Not allowed' };
        if (['en.wikipedia.org', 'commons.wikimedia.org'].includes(u.hostname)) u.searchParams.set('origin', '*');
        const r = await fetch(u); if (!r.ok) return { ok: false, status: r.status, error: r.status === 404 ? 'Not found' : `Error ${r.status}` };
        if (as === 'image') { const b = await r.blob(); return { ok: true, data: await new Promise(ok => { const f = new FileReader(); f.onload = () => ok(f.result); f.readAsDataURL(b); }) }; }
        return { ok: true, data: await r.text() };
      } catch { return { ok: false, error: 'No internet connection.' }; }
    },
    notesPick: () => only('Adding notes files'),
    screenGrab: () => only('Cutting out from the screen'),
    onUpdate: () => {},
  };
  // Phone app only: Google sign-in through the native GoogleDrive plugin (mobile/android/.../GoogleDrivePlugin.java).
  // Same shape as the Windows app's api.google; the access token (1 hour) stays in this closure.
  if (window.FR_MOBILE && window.Capacitor) {
    const G = window.Capacitor.Plugins?.GoogleDrive || window.Capacitor.registerPlugin?.('GoogleDrive');
    const FLAG = 'fr-google', info = () => { try { return JSON.parse(localStorage.getItem(FLAG)) || {}; } catch { return {}; } };
    let tok = null;
    const token = async (interactive = false) => {
      if (tok && Date.now() < tok.until) return tok.token;
      const r = await G.authorize({ interactive });
      tok = { token: r.accessToken, until: Date.now() + 50 * 60 * 1000 };
      return tok.token;
    };
    const request = async (method, url, headers = {}, body) => {
      if (!/^https:\/\/www\.googleapis\.com\/(drive\/v3|upload\/drive\/v3|oauth2\/v3\/userinfo)([/?]|$)/.test(url)) throw new Error('Not a Drive address');
      const go = async () => fetch(url, { method, headers: { ...headers, Authorization: `Bearer ${await token()}` }, body });
      let r = await go();
      if (r.status === 401) { tok = null; r = await go(); }
      return { status: r.status, location: r.headers.get('location') || '', body: new Uint8Array(await r.arrayBuffer()) };
    };
    window.api.google = {
      status: async () => ({ ready: !!G && !!window.FR_MOBILE.google, signedIn: !!info().on, email: info().email || '' }),
      signIn: async () => {
        try {
          await token(true);
          const me = await request('GET', 'https://www.googleapis.com/oauth2/v3/userinfo');
          const email = me.status === 200 ? JSON.parse(new TextDecoder().decode(me.body)).email || '' : '';
          localStorage.setItem(FLAG, JSON.stringify({ on: 1, email }));
          return { ok: true, email };
        } catch (e) { return { ok: false, error: String(e.message || e) }; }
      },
      // shortcut: forgets the sign-in on this phone only; the grant stays in the Google account until removed there.
      signOut: async () => { tok = null; localStorage.removeItem(FLAG); return true; },
      http: request,
    };

    // Phone updates: compare with the latest GitHub release; "Update now" downloads the APK and opens Android's install screen.
    const U = window.Capacitor.Plugins?.AppUpdate || window.Capacitor.registerPlugin?.('AppUpdate');
    const current = window.FR_MOBILE.version || '0';
    const newer = (a, b) => { const x = a.split('.').map(Number), y = b.split('.').map(Number); for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); return false; };
    let upd = { state: 'idle', current, phone: true }, tell = () => {}, first = null;
    const set = s => { upd = { ...upd, note: '', ...s }; tell(upd); return upd; };
    const check = async () => {
      set({ state: 'checking' });
      try {
        const r = await fetch('https://api.github.com/repos/kinora-files/focusrevise/releases/latest');
        if (!r.ok) throw new Error(`GitHub answered ${r.status}`);
        const j = await r.json(), v = String(j.tag_name || '').replace(/^v/, ''), apk = (j.assets || []).find(a => /\.apk$/i.test(a.name));
        return set(apk && newer(v, current) ? { state: 'ready', version: v, page: j.html_url, apk: apk.browser_download_url } : { state: 'none', checked: Date.now() });
      } catch (e) { return set({ state: 'error', error: navigator.onLine ? String(e.message || e) : 'No internet connection.' }); }
    };
    Object.assign(window.api, {
      updateStatus: () => (first ||= check()),
      updateCheck: check,
      updateInstall: async () => {
        if (!upd.apk || !U) return;
        const h = await U.addListener('progress', p => set({ state: 'downloading', percent: p.percent < 0 ? null : p.percent }));
        set({ state: 'downloading', percent: 0 });
        try { await U.install({ url: upd.apk }); set({ state: 'ready', note: 'opened' }); }
        catch (e) { set(/ALLOW/.test(e.message) ? { state: 'ready', note: 'allow' } : { state: 'error', error: String(e.message || e) }); }
        h.remove();
      },
      onUpdate: cb => { tell = cb; },
    });
  }
})();
