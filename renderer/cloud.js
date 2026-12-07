/* global state, save, flushSave, render, toast, esc, actions, views, current, Logic2, fromSaved */
'use strict';
// Cloud backup: sign in with Google, and everything is backed up, encrypted, to a hidden app folder in the student's
// own Google Drive (drive.appdata: the app can't see their other files, and they can't see or delete these by accident).
// - Each device writes its own file (dev-<id>.frb), so a phone with less on it never overwrites the PC's backup.
// - Plus one copy a day per device (snap-<id>-<date>.frb), the last 30 kept: a mistake can be undone for a month.
// - Packing: caches and search indexes that the app rebuilds are left out, then gzip, then AES-256-GCM.
//   File = "FRB1" + 12-byte IV + ciphertext (with its 16-byte tag), as WebCrypto makes it.
// - The key (random, 256-bit) is a file in the same Drive folder, so signing in on a new device restores everything
//   with nothing to remember. A copy of a backup file on its own is unreadable.
// api.google is in preload.js + google.js (Windows: tokens never reach this page) and web/web-api.js (Android).
(() => {
  const A = window.api?.google;
  if (!A) return; // web version: no sign-in
  const S = state, DRIVE = 'https://www.googleapis.com/drive/v3/files', UP = 'https://www.googleapis.com/upload/drive/v3/files';
  const C = { st: { ready: false, signedIn: false, email: '' }, busy: '', last: Number(localStorage.getItem('fr-cloud-last')) || 0, err: '', list: null };
  const dev = localStorage.getItem('fr-dev') || (() => { const d = crypto.getRandomValues(new Uint8Array(6)).reduce((s, b) => s + b.toString(16).padStart(2, '0'), ''); localStorage.setItem('fr-dev', d); return d; })();
  const devName = window.FR_MOBILE ? 'Phone' : 'Windows PC';
  const enc = new TextEncoder(), dec = new TextDecoder();
  const b64 = u8 => btoa(String.fromCharCode(...u8)), unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const concat = (...parts) => { const u = parts.map(p => (typeof p === 'string' ? enc.encode(p) : p)), out = new Uint8Array(u.reduce((n, p) => n + p.length, 0)); let i = 0; u.forEach(p => { out.set(p, i); i += p.length; }); return out; };
  const day = () => new Date().toLocaleDateString('en-CA');

  // ---------- Drive ----------
  async function call(method, url, body, headers = {}) {
    const r = await A.http(method, url, headers, body);
    if (r.status >= 400) {
      let m = ''; try { m = JSON.parse(dec.decode(r.body)).error?.message; } catch { /* not JSON */ }
      throw new Error(r.status === 403 && /quota|storage/i.test(m || '') ? 'Your Google Drive is full.' : m || `Google Drive said ${r.status}`);
    }
    return r;
  }
  const json = r => (r.body.length ? JSON.parse(dec.decode(r.body)) : {});
  async function files() {
    const out = []; let page = '';
    do {
      const q = new URLSearchParams({ spaces: 'appDataFolder', fields: 'nextPageToken,files(id,name,modifiedTime,createdTime,size,appProperties)', pageSize: '1000', ...(page ? { pageToken: page } : {}) });
      const j = json(await call('GET', `${DRIVE}?${q}`)); out.push(...(j.files || [])); page = j.nextPageToken;
    } while (page);
    return out;
  }
  // Small files in one request; big ones (over ~4 MB, e.g. notes with many pictures) as a resumable upload.
  async function upload(meta, bytes, id) {
    if (bytes.length < 4e6) {
      const b = 'fr' + Math.random().toString(36).slice(2);
      const body = concat(`--${b}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(meta)}\r\n--${b}\r\nContent-Type: application/octet-stream\r\n\r\n`, bytes, `\r\n--${b}--`);
      return json(await call(id ? 'PATCH' : 'POST', `${UP}${id ? '/' + id : ''}?uploadType=multipart&fields=id`, body, { 'Content-Type': `multipart/related; boundary=${b}` }));
    }
    const start = await call(id ? 'PATCH' : 'POST', `${UP}${id ? '/' + id : ''}?uploadType=resumable&fields=id`, JSON.stringify(meta), { 'Content-Type': 'application/json; charset=UTF-8', 'X-Upload-Content-Type': 'application/octet-stream' });
    if (!start.location) throw new Error('Google Drive did not accept the upload.');
    return json(await call('PUT', start.location, bytes, { 'Content-Type': 'application/octet-stream' }));
  }

  // ---------- Key and packing ----------
  const keys = {}; // kid -> CryptoKey
  async function keyFor(list, kid) {
    const kf = list.filter(f => /^fr-key-\w+\.json$/.test(f.name)).sort((a, b) => a.createdTime.localeCompare(b.createdTime));
    if (!kid) kid = kf[0]?.name.slice(7, -5);
    if (kid && keys[kid]) return { kid, key: keys[kid] };
    const f = kf.find(x => x.name === `fr-key-${kid}.json`);
    let raw;
    if (f) raw = unb64(json(await call('GET', `${DRIVE}/${f.id}?alt=media`)).k);
    else if (!kid || !kf.length) { // first sign-in anywhere: make the key
      raw = crypto.getRandomValues(new Uint8Array(32)); kid = Date.now().toString(36);
      await upload({ name: `fr-key-${kid}.json`, parents: ['appDataFolder'] }, enc.encode(JSON.stringify({ v: 1, k: b64(raw) })));
    } else throw new Error('The key for this backup is missing.');
    keys[kid] = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']);
    return { kid, key: keys[kid] };
  }
  const pipe = async (bytes, stream) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer());
  // What gets backed up: everything except what the app can rebuild (AI answer cache, data cache, note search chunks).
  function slim() {
    const o = { ...S, aiCache: {}, dataCache: {} };
    o.notes = (S.notes || []).map(n => { const m = { ...n }; delete m.chunks; if (m.pages?.length === 1 && m.pages[0] === m.text) delete m.pages; return m; });
    return JSON.stringify(o);
  }
  function unslim(o) {
    (o.notes || []).forEach(n => { n.pages ||= [n.text || '']; n.chunks = Logic2.chunkPages(n.pages); });
    return o;
  }
  async function pack(text, key) {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const z = await pipe(enc.encode(text), new CompressionStream('gzip'));
    return concat('FRB1', iv, new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, z)));
  }
  async function unpack(bytes, key) {
    if (dec.decode(bytes.slice(0, 4)) !== 'FRB1') throw new Error('Not a FocusRevise backup.');
    const z = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes.slice(4, 16) }, key, bytes.slice(16)));
    return dec.decode(await pipe(z, new DecompressionStream('gzip')));
  }

  // ---------- Backup and restore ----------
  let lastSent = '', dirty = true, timer = 0;
  const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return `${s.length}:${h >>> 0}`; };
  async function backup(force) {
    if (!C.st.signedIn || C.busy) return false;
    const text = slim(), h = hash(text);
    if (!force && h === lastSent) { dirty = false; return true; }
    C.busy = 'Backing up…'; C.err = ''; paint();
    try {
      const list = await files(), { kid, key } = await keyFor(list), bytes = await pack(text, key);
      const meta = { name: `dev-${dev}.frb`, appProperties: { dev, name: devName, at: String(Date.now()), kid, raw: String(text.length) } };
      const mine = list.find(f => f.name === meta.name);
      const id = (await upload(mine ? meta : { ...meta, parents: ['appDataFolder'] }, bytes, mine?.id)).id || mine?.id;
      // One copy a day (a server-side copy: nothing uploaded twice), the last 30 kept.
      const snap = `snap-${dev}-${day()}.frb`, snaps = list.filter(f => f.name.startsWith(`snap-${dev}-`));
      const today = snaps.find(f => f.name === snap);
      if (today) await call('DELETE', `${DRIVE}/${today.id}`);
      await call('POST', `${DRIVE}/${id}/copy?fields=id`, JSON.stringify({ name: snap, parents: ['appDataFolder'], appProperties: meta.appProperties }), { 'Content-Type': 'application/json' });
      for (const f of snaps.filter(f => f.name !== snap).sort((a, b) => b.name.localeCompare(a.name)).slice(29)) await call('DELETE', `${DRIVE}/${f.id}`);
      lastSent = h; dirty = false; C.last = Date.now(); C.list = null; localStorage.setItem('fr-cloud-last', String(C.last));
      return true;
    } catch (e) { C.err = e.message || String(e); return false; } finally { C.busy = ''; paint(); }
  }
  async function loadList() {
    C.busy = 'Looking for backups…'; paint();
    try {
      const list = await files();
      C.list = list.filter(f => /^(dev|snap)-/.test(f.name)).map(f => ({ id: f.id, snap: f.name.startsWith('snap'), mine: f.appProperties?.dev === dev, name: f.appProperties?.name || 'Device', at: Number(f.appProperties?.at) || Date.parse(f.modifiedTime), size: Number(f.size) || 0, kid: f.appProperties?.kid, all: list }))
        .sort((a, b) => a.snap - b.snap || b.at - a.at);
    } catch (e) { C.err = e.message; } finally { C.busy = ''; paint(); }
  }
  async function restore(id) {
    const f = C.list?.find(x => x.id === id); if (!f) return;
    if (!confirm(`Replace everything on this device with the backup from ${f.name}, ${new Date(f.at).toLocaleString()}?\n\nWhat's on this device now is backed up first, so you can come back to it.`)) return;
    C.busy = 'Restoring…'; C.err = ''; paint();
    try {
      const { key } = await keyFor(f.all, f.kid), data = await unpack((await call('GET', `${DRIVE}/${id}?alt=media`)).body, key);
      // This device's data now goes to its own copy first (not over dev-<id>, which may be the file being restored).
      try {
        const now = await keyFor(f.all), text = slim();
        await upload({ name: `snap-${dev}-${day()}-before-restore-${Date.now()}.frb`, parents: ['appDataFolder'], appProperties: { dev, name: `${devName} (before restore)`, at: String(Date.now()), kid: now.kid, raw: String(text.length) } }, await pack(text, now.key));
      } catch (e) { if (!confirm(`This device's data could not be backed up first (${e.message}). Replace it anyway?`)) throw new Error('Restore cancelled.'); }
      const parsed = unslim(JSON.parse(data));
      Object.keys(S).forEach(k => delete S[k]); Object.assign(S, fromSaved(parsed));
      if (save() === false) throw new Error('This device ran out of space for the backup.');
      flushSave(); lastSent = '';
      toast('Restored. Reloading…'); setTimeout(() => location.reload(), 600);
    } catch (e) { C.err = e.message; C.busy = ''; paint(); }
  }

  // Back up a minute and a half after the last change, and straight away when the app is hidden or closed.
  const orig = save;
  // eslint-disable-next-line no-global-assign
  save = function (...a) { const r = orig.apply(this, a); if (C.st.signedIn) { dirty = true; clearTimeout(timer); timer = setTimeout(() => backup(), 90000); } return r; };
  document.addEventListener('visibilitychange', () => { if (document.hidden && dirty) backup(); });
  setInterval(() => { if (dirty) backup(); }, 15 * 60000);

  // ---------- Settings card ----------
  const ago = t => { if (!t) return 'never'; const m = Math.round((Date.now() - t) / 60000); return m < 1 ? 'just now' : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} h ago` : new Date(t).toLocaleDateString(); };
  const kb = n => (n > 1e6 ? `${(n / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1e3))} KB`);
  // Its own page with a button near the top of the menu, which also shows the backup state at a glance.
  function navButton() {
    if (!C.st.ready) return;
    let b = document.querySelector('.nav[data-view=cloud]');
    if (!b) { document.querySelector('.nav[data-view=home]')?.insertAdjacentHTML('afterend', '<button class="nav" data-view="cloud">☁️ <span></span></button>'); b = document.querySelector('.nav[data-view=cloud]'); }
    if (b) b.querySelector('span').textContent = !C.st.signedIn ? 'Sign in with Google' : C.err ? 'Backup: problem' : C.busy ? 'Backing up…' : 'Backed up ✓';
  }
  function paint() { navButton(); if (current === 'cloud') render(); }
  views.cloud = () => `<h1>☁️ Backup and sign-in</h1>${card() || '<p>Google sign-in is not set up in this copy of the app.</p>'}`;
  function card() {
    if (!C.st.ready) return '';
    const st = C.st;
    if (!st.signedIn) return `<div class="card stack" id="cloud-card"><h3>☁️ Never lose your work</h3>
      <p>Sign in with Google and everything (cards, notes, plans, progress) is backed up to your own Google Drive, encrypted, by itself. On a new PC or phone, sign in and it all comes back.</p>
      <p class="muted" style="margin:0">Free. FocusRevise only gets a private app folder in your Drive: it can't see your other files, and nobody but you can read the backup.</p>
      <div class="row"><button class="btn" data-act="cloud-in" ${C.busy ? 'disabled' : ''}>${C.busy || 'Sign in with Google'}</button></div>${C.err ? `<p class="bad-text">${esc(C.err)}</p>` : ''}</div>`;
    const L = C.list, devs = L?.filter(f => !f.snap) || [], snaps = L?.filter(f => f.snap) || [];
    const row = f => `<div class="task"><span class="grow">${f.mine ? '<b>This device</b>' : esc(f.name)} · ${new Date(f.at).toLocaleString()} <span class="muted">(${kb(f.size)})</span></span><button class="btn ghost small" data-act="cloud-restore" data-id="${esc(f.id)}" ${C.busy ? 'disabled' : ''}>Restore</button></div>`;
    return `<div class="card stack" id="cloud-card"><h3>☁️ Cloud backup</h3>
      <p style="margin:0">Signed in as <b>${esc(st.email || 'your Google account')}</b>. Backed up: <b>${C.busy || ago(C.last)}</b>${C.err ? ` · <span class="bad-text">${esc(C.err)}</span>` : ''}</p>
      <p class="muted" style="margin:0">Backs up by itself after changes. Encrypted (AES-256) and compressed before it leaves this device. One copy a day is kept for 30 days.</p>
      <div class="row"><button class="btn" data-act="cloud-now" ${C.busy ? 'disabled' : ''}>Back up now</button><button class="btn ghost" data-act="cloud-list" ${C.busy ? 'disabled' : ''}>Restore a backup…</button><button class="link" data-act="cloud-out">Sign out</button></div>
      ${L ? `<details open><summary>Latest backup of each device</summary>${devs.map(row).join('') || '<p class="muted">No backups yet.</p>'}</details>
        ${snaps.length ? `<details><summary>Older daily copies (${snaps.length})</summary>${snaps.map(row).join('')}</details>` : ''}` : ''}</div>`;
  }

  Object.assign(actions, {
    'cloud-in': async () => {
      C.busy = 'Opening Google…'; C.err = ''; paint();
      const r = await A.signIn();
      C.busy = '';
      if (!r.ok) { C.err = r.error; paint(); return; }
      C.st = await A.status(); paint(); toast(`Signed in as ${r.email || 'Google'}.`);
      await loadList();
      // Fresh device and a backup exists elsewhere: offer it before backing up this empty one.
      const empty = !S.decks.some(d => d.cards.length) && !(S.notes || []).length && !S.tasks.length;
      if (empty && C.list?.some(f => !f.snap && !f.mine)) { toast('Found your backup: press Restore to bring it to this device.'); return; }
      backup(true);
    },
    'cloud-out': async () => { if (!confirm('Sign out of Google? Backups stop on this device (the ones in your Drive stay).')) return; await A.signOut(); C.st = await A.status(); C.list = null; render(); },
    'cloud-now': async () => { if (await backup(true)) toast('Backed up.'); },
    'cloud-list': () => loadList(),
    'cloud-restore': el => restore(el.dataset.id),
  });

  A.status().then(s => { C.st = s; if (s.signedIn) setTimeout(() => backup(), 20000); paint(); }).catch(() => {});
})();
