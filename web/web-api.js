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

  // Fair use of the built-in keys (phone app), the same daily numbers as the Windows app (main.js).
  const CAP = { n: 80, light: 400 }, USE = 'fr-usage';
  function usage(add = '') {
    const day = new Date().toLocaleDateString('en-CA');
    let u = {}; try { u = JSON.parse(localStorage.getItem(USE)) || {}; } catch { /* first use */ }
    if (u.day !== day) u = { day, n: 0, light: 0 };
    if (add) { u[add]++; try { localStorage.setItem(USE, JSON.stringify(u)); } catch { /* storage full: not counted */ } }
    return u;
  }
  const LITE = 'gemini-flash-lite-latest';
  // The same order of attempts as the Windows app: the chosen AI, its quicker model when busy, then the backup (Groq).
  async function chat(cfg, messages, opts = {}) {
    const id = PROVIDERS[cfg.provider] ? cfg.provider : 'gemini', own = !!stored()[id], photo = messages.some(m => Array.isArray(m.content) && m.content.some(c => c.type === 'image_url'));
    const backup = id !== 'groq' && !photo && keys().groq ? { provider: 'groq', model: '' } : null; // Groq can't read photos
    const main = { provider: id, model: cfg.model || (opts.light && id === 'gemini' ? LITE : '') };
    // Second opinion on marking: must be a different AI, or it would only be agreeing with itself.
    if (opts.alt) return backup ? chatOnce(backup, messages, opts) : { ok: false, error: 'No second AI available.' };
    const kind = opts.light ? 'light' : 'n';
    if (!own && usage()[kind] >= CAP[kind]) return { ok: false, limit: true, error: `You've used the free AI ${CAP[kind]} times today for ${opts.light ? 'quick jobs like marking flashcards' : 'bigger jobs like marking answers'}, which is your fair share of the shared free AI. It resets tomorrow. Everything that doesn't need the AI still works.` };
    let r = await chatOnce(main, messages, opts);
    if (!r.ok && r.busy && id === 'gemini' && main.model !== LITE) r = await chatOnce({ provider: id, model: LITE }, messages, opts);
    if (!r.ok && backup && !r.offline) { const b = await chatOnce(backup, messages, opts); if (b.ok) r = b; }
    if (r.ok && !own) usage(kind);
    return r;
  }
  async function chatOnce(cfg, messages, opts = {}) {
    const p = PROVIDERS[cfg.provider], key = keys()[cfg.provider];
    if (!key) return { ok: false, error: 'The web version needs your own free AI key: Settings → Free AI helper. (The Windows app works without one.)' };
    const body = { model: cfg.model || p.defaultModel, messages, temperature: 0.2 };
    if (!body.model) return { ok: false, error: 'Pick a model in Settings (press "Load models").' };
    if (opts.json) body.response_format = { type: 'json_object' };
    try {
      const r = await fetch(`${p.baseUrl}/chat/completions`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` }, body: JSON.stringify(body), signal: AbortSignal.timeout(60000) });
      const t = await r.text();
      if (!r.ok) {
        const badKey = r.status === 401 || r.status === 403 || (r.status === 400 && /api[ _]?key/i.test(t));
        return { ok: false, limit: r.status === 429, busy: r.status === 429 || r.status >= 500, error: r.status === 429 ? 'The free AI has reached its limit for now. Try again later.'
          : badKey ? (stored()[cfg.provider] ? 'Your API key was rejected. Check it in Settings.' : 'The free AI is not working right now. Try again later, or check for an app update.')
            : r.status >= 500 ? 'The free AI is very busy right now. Wait a minute and try again. Your answer is still here.' : `AI error (${r.status}).` };
      }
      const c = JSON.parse(t).choices?.[0]?.message?.content;
      const text = Array.isArray(c) ? c.map(x => x.text || '').join('') : c;
      if (!String(text || '').trim()) return { ok: false, error: 'The AI gave an empty answer. Try again.' };
      return { ok: true, data: opts.json ? window.Logic.extractJson(text) : text };
    } catch (e) {
      if (e.name === 'TimeoutError') return { ok: false, busy: true, error: 'The AI took too long to answer. Try again.' };
      if (e instanceof TypeError) return { ok: false, offline: !navigator.onLine, error: 'No internet connection, or the AI service is down.' };
      return { ok: false, error: 'The AI did not return the expected format. Try again.' };
    }
  }

  window.api = {
    web: true,
    providers: async () => Object.fromEntries(Object.entries(PROVIDERS).map(([id, p]) => [id, { ...p, hasKey: !!keys()[id], ownKey: !!stored()[id] }])),
    setKey: async (provider, key) => { const k = stored(); if (key) k[provider] = key; else delete k[provider]; localStorage.setItem(KEYS, JSON.stringify(k)); return true; },
    chat,
    models: async cfg => {
      const p = PROVIDERS[cfg.provider], key = keys()[cfg.provider];
      if (!p) return { ok: false, error: 'That AI works in the Windows app only.' };
      try {
        const r = await fetch(`${p.baseUrl}/models`, { headers: key ? { Authorization: `Bearer ${key}` } : {}, signal: AbortSignal.timeout(20000) });
        if (!r.ok) return { ok: false, error: [400, 401, 403].includes(r.status) ? 'Your API key was rejected. Check it in Settings.' : `AI error (${r.status}).` };
        const ids = ((await r.json()).data || []).map(m => String(m.id).replace(/^models\//, ''));
        return { ok: true, data: cfg.provider === 'openrouter' ? ids.filter(i => i.endsWith(':free')) : ids }; // OpenRouter lists paid models too
      } catch { return { ok: false, error: 'Could not reach the AI service. Check your internet.' }; }
    },
    openExternal: async url => { if (/^https:\/\//i.test(url)) window.open(url, '_blank', 'noopener'); },
    libraryImport: async () => [], libraryOpen: async () => 'Only in the Windows app', libraryRemove: async () => true,
    cardsImport: () => only('Importing Anki decks'),
    updateStatus: async () => ({ state: 'web' }), updateCheck: async () => ({ state: 'web' }), updateInstall: async () => {},
    showLog: async () => {}, logTail: async () => '',
    transcribe: () => only('Voice typing (in the browser, press Windows + H or use your device\'s dictation)'),
    // Opens the page in a new tab and prints it (choose "Save as PDF"). Android's app view can't print.
    savePdf: async html => {
      if (window.FR_MOBILE) return { ok: false, error: 'PDFs are made in the Windows app or the web version.' };
      const t = window.open('', '_blank');
      if (!t) return { ok: false, error: 'The browser blocked the new tab. Allow pop-ups for this page and try again.' };
      t.document.write(html); t.document.close(); setTimeout(() => t.print(), 800);
      return { ok: true };
    },
    aiUsage: async () => null,
    gemini: () => only('This'),
    netGet: async (url, as) => {
      try {
        const u = new URL(url); if (u.protocol !== 'https:' || !NET_OK.includes(u.hostname)) return { ok: false, error: 'Not allowed' };
        if (['en.wikipedia.org', 'commons.wikimedia.org'].includes(u.hostname)) u.searchParams.set('origin', '*');
        const r = await fetch(u, { signal: AbortSignal.timeout(20000) }); if (!r.ok) return { ok: false, status: r.status, error: r.status === 404 ? 'Not found' : `Error ${r.status}` };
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
      if (upd.state === 'downloading') return upd; // don't lose the progress bar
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
