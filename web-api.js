// Web version: stands in for the Windows app's window.api (preload.js) in a normal browser.
// Data stays in this browser (localStorage). There are no built-in AI keys on the web: a key stays in this browser only.
// Desktop-only parts (PDF files, screen cut-out, tray, phone link, on-device voices) say so instead of failing.
'use strict';
(() => {
  const AI = window.AIChat; // ai.js: the same connector as the Windows app
  const PROVIDERS = Object.fromEntries(['gemini', 'groq', 'openrouter'].map(id => [id, AI?.PROVIDERS[id]]));
  // The Android app's native helpers (PhonePlugin.java); undefined in a browser.
  const P = window.Capacitor && window.FR_MOBILE ? window.Capacitor.Plugins?.Phone || window.Capacitor.registerPlugin?.('Phone') : undefined;
  const KEYS = 'focusrevise-web-keys';
  // The Android app (only) carries the built-in keys, lightly hidden like the Windows app's (see scripts/build-mobile.js).
  const builtin = () => { try { return JSON.parse(atob(window.FR_MOBILE?.k || '').split('').reverse().join('')); } catch { return {}; } };
  const stored = () => { try { return JSON.parse(localStorage.getItem(KEYS)) || {}; } catch { return {}; } };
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
  // Each phone starts at a different built-in key, so they don't all use up the first one (the same as Windows).
  const seed = () => { let n = localStorage.getItem('fr-seed'); if (!n) { n = String(Math.floor(Math.random() * 1e6)); try { localStorage.setItem('fr-seed', n); } catch { /* full */ } } return Number(n); };
  const keysOf = p => { const own = stored()[p]; if (own) return [own]; const k = [].concat(builtin()[p] || []).filter(Boolean), i = k.length ? seed() % k.length : 0; return [...k.slice(i), ...k.slice(0, i)]; };
  const running = new Map(); let tellChat = () => {};
  async function chat(cfg, messages, opts = {}) {
    const id = PROVIDERS[cfg.provider] ? cfg.provider : 'gemini', own = !!stored()[id], kind = opts.light ? 'light' : 'n';
    const tries = AI.planTries({ ...cfg, provider: id }, messages, opts, keysOf, own ? null : builtin().relay);
    if (opts.alt && !tries.length) return { ok: false, error: 'No second AI available.' };
    if (!tries.length) return { ok: false, error: 'The web version needs your own free AI key: Settings → Free AI helper. (The Windows app works without one.)' };
    if (!own && !opts.alt && usage()[kind] >= CAP[kind]) return { ok: false, limit: true, error: `You've used the free AI ${CAP[kind]} times today for ${opts.light ? 'quick jobs like marking flashcards' : 'bigger jobs like marking answers'}, which is your fair share of the shared free AI. It resets tomorrow. Everything that doesn't need the AI still works.` };
    const ctl = new AbortController(), more = opts.id ? { signal: ctl.signal, onToken: text => tellChat({ id: opts.id, text }), onStatus: status => tellChat({ id: opts.id, status }) } : {};
    if (opts.id) running.set(opts.id, ctl);
    try {
      const r = await AI.chatWithBackups(tries, messages, { ...opts, ...more }, (...a) => note('ai:', ...a));
      if (r.ok && !own && !opts.alt) usage(kind);
      if (!r.ok && !own && !r.limit && [401, 403].includes(r.status)) r.error = 'The free AI is not working right now. Try again later, or check for an app update. Everything that does not need the AI still works.';
      return r;
    } finally { running.delete(opts.id); }
  }
  // The last problems, for "Report a problem" (no keys or answers).
  const notes = [];
  const note = (...a) => { notes.push(`${new Date().toISOString()} ${a.join(' ')}`.slice(0, 300)); if (notes.length > 60) notes.shift(); };
  window.addEventListener?.('error', e => note('error:', e.message, (e.filename || '').split('/').pop(), e.lineno));
  window.addEventListener?.('unhandledrejection', e => note('error:', e.reason?.message || e.reason));

  // ---------- Saved work: the browser's database (IndexedDB), which has room for far more than localStorage's 5 MB ----------
  // Same shape as the Windows app's api.store. boot.js waits for FR_READY before starting the app, so load() can answer at once.
  const OLD = 'focusrevise-v1', ASIDE = 'fr-no-db', good = t => { try { const o = JSON.parse(t); return !!o && typeof o === 'object' && !Array.isArray(o); } catch { return false; } };
  const day = () => new Date().toLocaleDateString('en-CA');
  function addNew(text, aside) {
    const all = JSON.parse(text), key = x => x?.id || JSON.stringify(x);
    for (const [k, v] of Object.entries(JSON.parse(aside))) if (Array.isArray(v) && Array.isArray(all[k] ?? [])) { const have = new Set((all[k] || []).map(key)); all[k] = [...(all[k] || []), ...v.filter(x => !have.has(key(x)))]; }
    return JSON.stringify(all);
  }
  async function openStore() {
    const db = await new Promise((ok, no) => {
      const r = indexedDB.open('focusrevise', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('kv');
      r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
    });
    const run = (mode, f) => new Promise((ok, no) => { const t = db.transaction('kv', mode), q = f(t.objectStore('kv')); t.oncomplete = () => ok(q?.result); t.onerror = t.onabort = () => no(t.error); });
    const copies = async () => (await run('readonly', k => k.getAllKeys())).filter(k => /^copy-/.test(k)).sort().reverse().sort((a, b) => (a.slice(5) > day()) - (b.slice(5) > day())); // a day still to come: the clock was wrong
    let text = await run('readonly', k => k.get('data')), copied = (await copies())[0]; // the newest daily copy
    if (!good(text)) { // damaged or gone: use the newest daily copy that opens
      if (text) { note('store: damaged data'); await run('readwrite', k => k.put(text, 'damaged')); text = null; }
      for (const c of await copies()) { const t = await run('readonly', k => k.get(c)); if (good(t)) { text = t; break; } }
    }
    // Work done while the database would not open (see FR_READY below): put what is new in it back with the rest.
    const aside = localStorage.getItem(ASIDE) && localStorage.getItem(OLD);
    if (text && aside && good(aside)) { text = addNew(text, aside); await run('readwrite', k => k.put(text, 'data')); }
    if (text) { try { localStorage.removeItem(OLD); localStorage.removeItem(ASIDE); localStorage.setItem('fr-db', '1'); } catch { /* not allowed */ } } // moved here at an earlier start
    navigator.storage?.persist?.().catch(() => {}); // ask the browser not to clear it when space is short
    let line = Promise.resolve(); // one save at a time: the day's first one makes a copy first, and a quicker second save was then written over by it
    const write = t => { const before = text; text = t; return line = line.then(() => put(t, before)); };
    const put = async (t, before) => {
      try {
        // The day's first save keeps the work as it was before it (the last 7 days with changes).
        const today = `copy-${day()}`; // asked each time: the app can stay open for days
        if (before && copied !== today) { await run('readwrite', k => k.put(before, today)); copied = today; for (const c of (await copies()).slice(7)) await run('readwrite', k => k.delete(c)); }
        await run('readwrite', k => k.put(t, 'data'));
        tabs?.postMessage(1);
        return true;
      } catch (e) { note('store:', e?.message); window.dispatchEvent(new Event('fr-store-full')); return false; }
    };
    // The app open in two tabs: a save in one is taken in by the other (renderer/app.js), or its old work would be saved over it.
    const tabs = !window.FR_MOBILE && typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('fr-saved') : null;
    if (tabs) tabs.onmessage = async () => { const t = await run('readonly', k => k.get('data')); if (t && t !== text) { text = t; window.dispatchEvent(new CustomEvent('fr-other-tab', { detail: t })); } };
    window.api.store = { load: () => text ?? null, save: write, flush: write, copies, readCopy: c => run('readonly', k => k.get(c)) };
  }

  window.api = {
    web: true, addNew,
    providers: async () => Object.fromEntries(Object.entries(PROVIDERS).map(([id, p]) => [id, { ...p, hasKey: !!keysOf(id).length || !!builtin().relay, ownKey: !!stored()[id] }])),
    setKey: async (provider, key) => { const k = stored(); if (key) k[provider] = key; else delete k[provider]; try { localStorage.setItem(KEYS, JSON.stringify(k)); return true; } catch { return false; } },
    chat,
    chatCancel: id => running.get(id)?.abort(),
    onChat: fn => { tellChat = fn; },
    models: async cfg => {
      const p = PROVIDERS[cfg.provider], key = keysOf(cfg.provider)[0];
      if (!p) return { ok: false, error: 'That AI works in the Windows app only.' };
      if (!key && builtin().relay && ['gemini', 'groq'].includes(cfg.provider)) return { ok: false, error: 'The model list needs your own free key (save it above first). The built-in AI picks its own model.' };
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
    showLog: async () => {}, logTail: async () => notes.join('\n'),
    transcribe: async (audio, mime) => {
      const relay = !stored().groq && builtin().relay, k = relay ? [relay.token] : keysOf('groq');
      if (!k.length) return { ok: false, error: 'Voice typing needs a free Groq key (Settings → Free AI helper), or use your keyboard\'s microphone button.' };
      const own = !!stored().groq;
      if (!own && usage().light >= CAP.light) return { ok: false, limit: true, error: `You've used the free AI ${CAP.light} times today for quick jobs like voice typing. It resets tomorrow.` };
      try { const text = await AI.transcribe(k, audio, mime, relay ? `${relay.url}/groq` : undefined); if (!own) usage('light'); return { ok: true, text }; } catch (e) { return { ok: false, error: e.message }; }
    },
    // Opens the page in a new tab and prints it (choose "Save as PDF"). On the phone: Android's print screen.
    savePdf: async (html, name) => {
      if (P) { try { await P.print({ html, name: String(name || 'FocusRevise').replace(/\.pdf$/i, '') }); return { ok: true, print: true }; } catch (e) { return { ok: false, error: e.message }; } }
      const t = window.open('', '_blank');
      if (!t) return { ok: false, error: 'The browser blocked the new tab. Allow pop-ups for this page and try again.' };
      t.document.write(html); t.document.close(); setTimeout(() => t.print(), 800);
      return { ok: true };
    },
    aiUsage: async p => (window.FR_MOBILE ? { used: usage().n, cap: CAP.n, own: !!stored()[p] } : null),
    gemini: async parts => {
      const relay = !stored().gemini && builtin().relay, k = relay ? [relay.token] : keysOf('gemini');
      if (!k.length) return { ok: false, error: 'This needs a free Gemini key (Settings → Free AI helper).' };
      if (!stored().gemini && usage().n >= CAP.n) return { ok: false, limit: true, error: `You've used the free AI ${CAP.n} times today. It resets tomorrow.` };
      try { const data = await AI.gemini(k, parts, relay ? `${relay.url}/gemini-native` : undefined); if (!stored().gemini) usage('n'); return { ok: true, data }; } catch (e) { return { ok: false, error: e.message, limit: e.status === 429 }; }
    },
    netGet: async (url, as) => {
      try {
        const u = new URL(url); if (u.protocol !== 'https:' || !NET_OK.includes(u.hostname)) return { ok: false, error: 'Not allowed' };
        if (['en.wikipedia.org', 'commons.wikimedia.org'].includes(u.hostname)) u.searchParams.set('origin', '*');
        const r = await fetch(u, { signal: AbortSignal.timeout(20000) }); if (!r.ok) return { ok: false, status: r.status, error: r.status === 404 ? 'Not found' : `Error ${r.status}` };
        if (as === 'image') { const b = await r.blob(); if (!/^image\/(png|jpe?g|gif|webp)/.test(b.type) || b.size > 8e6) return { ok: false, error: 'That picture could not be used.' }; return { ok: true, data: await new Promise(ok => { const f = new FileReader(); f.onload = () => ok(f.result); f.readAsDataURL(b); }) }; }
        return { ok: true, data: await r.text() };
      } catch { return { ok: false, error: 'No internet connection.' }; }
    },
    // Text out of PDFs and text files, read on this device. The PDF reader is only loaded when it is needed.
    notesPick: () => new Promise(done => {
      const inp = document.createElement('input');
      Object.assign(inp, { type: 'file', multiple: true, accept: '.pdf,.txt,.md,application/pdf,text/plain' });
      inp.oncancel = () => done({ ok: true, data: [] });
      inp.onchange = async () => {
        const out = [];
        for (const f of [...inp.files].slice(0, 10)) {
          try { out.push({ name: f.name, pages: /\.pdf$/i.test(f.name) || f.type === 'application/pdf' ? await pdfPages(f) : window.Logic.decodeText(await f.arrayBuffer()).split(/\f|(?:\r?\n){3,}/).slice(0, 400) }); }
          catch (e) { note('notes:', e.message); out.push({ name: f.name, error: 'Could not read this file. If it is a scanned PDF, it has no text to read.' }); }
        }
        done({ ok: true, data: out });
      };
      inp.click();
    }),
    screenGrab: () => only('Cutting out from the screen'),
    onUpdate: () => {},
  };
  async function pdfPages(file) {
    const pdfjs = await import(new URL('vendor/pdfjs/pdf.min.js', document.baseURI).href);
    pdfjs.GlobalWorkerOptions.workerSrc = new URL('vendor/pdfjs/pdf.worker.min.js', document.baseURI).href;
    const doc = await pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()), isEvalSupported: false }).promise, pages = [];
    for (let i = 1; i <= Math.min(doc.numPages, 400); i++) pages.push((await (await doc.getPage(i)).getTextContent()).items.map(x => x.str).join(' '));
    doc.loadingTask.destroy();
    return pages;
  }

  // ---------- Reading aloud where the browser has no voices of its own (Android's app view) ----------
  if (!('speechSynthesis' in window)) {
    let now = null, n = 0;
    const end = (job, type) => { if (now !== job) return; now = null; window.speechSynthesis.speaking = false; job.u[type]?.({}); };
    const next = job => {
      if (now !== job) return;
      const part = job.parts[job.i];
      if (!part) { end(job, 'onend'); return; }
      P.speak({ id: String(job.id * 1000 + job.i), text: part.text, rate: job.u.rate }).catch(e => { note('speech:', e.message); end(job, 'onerror'); });
    };
    P?.addListener('speech', m => {
      const job = now, id = Number(m.id); if (!job || Math.floor(id / 1000) !== job.id || id % 1000 !== job.i) return;
      if (m.type === 'word') job.u.onboundary?.({ name: 'word', charIndex: job.parts[job.i].at + m.at });
      else if (m.type === 'end') { job.i++; next(job); }
      else if (m.type === 'error') end(job, 'onerror');
    });
    window.SpeechSynthesisUtterance = class { constructor(text) { this.text = String(text || ''); this.rate = 1; } };
    window.speechSynthesis = {
      speaking: false, getVoices: () => [],
      speak(u) {
        // Android reads at most 4000 letters at a time: longer texts go in parts, cut after a sentence.
        const parts = []; let at = 0;
        for (const text of u.text.match(/[\s\S]{1,3000}(?:[.!?\n]\s|\s|$)|[\s\S]{1,3000}/g) || []) { parts.push({ text, at }); at += text.length; }
        const job = now = { id: ++n, u, parts, i: 0 };
        if (!P) { setTimeout(() => end(job, 'onerror')); return; }
        this.speaking = true; next(job);
      },
      cancel() { now = null; this.speaking = false; P?.hush().catch(() => {}); },
    };
  }

  // ---------- Phone: save or share a file, and scan pages ----------
  if (P) {
    const b64 = async (data, type) => new Promise(ok => { const f = new FileReader(); f.onload = () => ok(f.result.slice(f.result.indexOf(',') + 1)); f.readAsDataURL(new Blob([data], { type })); });
    const put = async (name, data, type) => {
      const all = await b64(data, type), step = 1.5e6; // in pieces (a multiple of 4 letters), so a big backup never fills the memory
      for (let i = 0; i < all.length || !i; i += step) await P.put({ name, data: all.slice(i, i + step), more: i > 0 });
    };
    window.api.phone = {
      // -> true if it was saved or handed over
      file: async (name, data, type, how) => { await put(name, data, type); if (how === 'share') { await P.share({ name, type }); return true; } return (await P.save({ name, type })).saved; },
      keepOn: on => P.keepOn({ on }).catch(() => {}),
      notifications: window.Capacitor.Plugins?.LocalNotifications,
    };
    window.api.scan = async max => (await P.scan({ max })).images;
  }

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
        const r = await fetch('https://api.github.com/repos/kinora-files/focusrevise/releases/latest', { signal: AbortSignal.timeout(20000) });
        if (!r.ok) throw new Error(`GitHub answered ${r.status}`);
        const j = await r.json(), v = String(j.tag_name || '').replace(/^v/, ''), apk = (j.assets || []).find(a => /\.apk$/i.test(a.name));
        return set(apk && newer(v, current) ? { state: 'ready', version: v, page: j.html_url, apk: apk.browser_download_url } : { state: 'none', checked: Date.now() });
      } catch (e) { return set({ state: 'error', error: navigator.onLine ? (e.name === 'TimeoutError' ? 'The update server took too long. Try again.' : String(e.message || e)) : 'No internet connection.' }); }
    };
    Object.assign(window.api, {
      updateStatus: () => (first ||= check()),
      updateCheck: check,
      updateInstall: async () => {
        if (!upd.apk || !U || upd.state === 'downloading') return; // pressed twice
        const h = await U.addListener('progress', p => set({ state: 'downloading', percent: p.percent < 0 ? null : p.percent }));
        set({ state: 'downloading', percent: 0 });
        try { await U.install({ url: upd.apk }); set({ state: 'ready', note: 'opened' }); }
        catch (e) { set(/ALLOW/.test(e.message) ? { state: 'ready', note: 'allow' } : { state: 'error', error: String(e.message || e) }); }
        h.remove();
      },
      onUpdate: cb => { tell = cb; },
    });
  }

  // Without the database (a private window, or a browser that blocks it) the app uses localStorage, as before.
  window.FR_READY = typeof indexedDB === 'undefined' ? Promise.resolve() : openStore().catch(() => new Promise(ok => setTimeout(ok, 500)).then(openStore)).catch(e => { note('store: no database', e?.message); window.FR_NO_DB = !!localStorage.getItem('fr-db'); try { localStorage.setItem(ASIDE, '1'); } catch { /* not allowed */ } });
})();
