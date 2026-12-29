/* global $, state, save, flushSave, render, toast, esc, actions, views, current, Logic2, fromSaved */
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
  // Electron adds "Error invoking remote method ..." in front of what went wrong.
  const plain = e => String(e?.message || e).replace(/^Error invoking remote method '[^']*': (\w*Error: )?/, '');
  const offline = e => !navigator.onLine || /fetch failed|failed to fetch|no internet|network|timeout|timed out|aborted/i.test(plain(e));
  // No internet is not a problem to fix: it says so quietly and tries again later.
  const failed = e => { C.off = offline(e); C.err = C.off ? '' : plain(e); };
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
    const o = { ...S, aiCache: {}, dataCache: {}, markQueue: [] };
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
    let text, h;
    try { if (stamp()) writeSave(); text = slim(); h = hash(text); } catch (e) { failed(e); return false; }
    if (!force && h === lastSent) { dirty = false; return true; }
    C.busy = 'Backing up…'; C.err = ''; paint();
    dirty = false; // a change made while this is uploading marks it again
    try {
      const list = await files(), { kid, key } = await keyFor(list), bytes = await pack(text, key);
      const meta = { name: `dev-${dev}.frb`, appProperties: { dev, name: devName, at: String(Date.now()), kid, raw: String(text.length) } };
      const mine = list.find(f => f.name === meta.name);
      const id = (await upload(mine ? meta : { ...meta, parents: ['appDataFolder'] }, bytes, mine?.id)).id || mine?.id;
      // One copy a day (a server-side copy: nothing uploaded twice), the last 30 kept.
      const snap = `snap-${dev}-${day()}.frb`, snaps = list.filter(f => f.name.startsWith(`snap-${dev}-`));
      const today = snaps.find(f => f.name === snap);
      // Once a day: fetch it back and open it, so a backup that can't be restored is noticed now and not when it is needed.
      if (!today) {
        const back = await unpack((await call('GET', `${DRIVE}/${id}?alt=media`)).body, key).catch(() => '');
        if (hash(back) !== h) throw new Error('The backup did not open again when it was checked. It will be tried again.');
      }
      await call('POST', `${DRIVE}/${id}/copy?fields=id`, JSON.stringify({ name: snap, parents: ['appDataFolder'], appProperties: meta.appProperties }), { 'Content-Type': 'application/json' });
      if (today) await call('DELETE', `${DRIVE}/${today.id}`); // only once the new copy is safely there
      for (const f of snaps.filter(f => f.name !== snap).sort((a, b) => b.name.localeCompare(a.name)).slice(29)) await call('DELETE', `${DRIVE}/${f.id}`);
      lastSent = h; C.last = Date.now(); C.list = null; localStorage.setItem('fr-cloud-last', String(C.last)); C.off = false;
      return true;
    } catch (e) { dirty = true; failed(e); return false; } finally { C.busy = ''; paint(); }
  }
  async function loadList() {
    C.busy = 'Looking for backups…'; paint();
    try {
      const list = await files();
      C.list = list.filter(f => /^(dev|snap)-/.test(f.name)).map(f => ({ id: f.id, snap: f.name.startsWith('snap'), mine: f.appProperties?.dev === dev, name: f.appProperties?.name || 'Device', at: Number(f.appProperties?.at) || Date.parse(f.modifiedTime), size: Number(f.size) || 0, kid: f.appProperties?.kid, all: list }))
        .sort((a, b) => a.snap - b.snap || b.at - a.at);
    } catch (e) { failed(e); if (C.off) toast('No internet connection.'); } finally { C.busy = ''; paint(); }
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
      if (f.snap) Logic.freshen(parsed);
      const mine = { ...S }, put = x => { Object.keys(S).forEach(k => delete S[k]); Object.assign(S, x); };
      put(fromSaved(parsed));
      if (save() === false) { put(mine); save(); throw new Error('This device ran out of space for the backup. Your old work is still here.'); } // in memory as well as on the disk
      await flushSave(); lastSent = ''; localStorage.removeItem(SEEN); lastSeen = null;
      toast('Restored. Reloading…'); setTimeout(() => location.reload(), 600);
    } catch (e) { C.err = offline(e) ? 'No internet connection. Nothing was changed.' : plain(e); C.busy = ''; paint(); }
  }

  // ---------- Sync between devices ----------
  // Every device signed in to the same Google account reads the others' dev-<id>.frb and merges it in.
  // Each item (deck, card, note, task...) carries u = when it last changed on any device; the newest wins, item by item.
  // Deleted items are remembered in S.gone (id -> when) so a merge doesn't bring them back.
  // shortcut: settings, folders (union only) and other non-list data stay per device; folder deletes don't sync.
  const SEEN = 'fr-sync-seen', AT = 'fr-sync-at';
  const readLS = k => { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch { return {}; } };
  const isList = a => Array.isArray(a) && a.length > 0 && a.every(x => x && typeof x === 'object' && typeof x.id === 'string' && x.id);
  const itemHash = (o, deck) => { const { u, cards, chunks, ...rest } = o; return hash((deck || '') + JSON.stringify(rest)); };
  // All items with an id: top-level lists, plus every card (keyed with its deck so moving a card counts as a change).
  function items(s) {
    const out = [];
    for (const [k, v] of Object.entries(s)) if (isList(v)) v.forEach(o => { out.push([o, '', k]); if (k === 'decks') (o.cards || []).forEach(c => out.push([c, o.id, k])); });
    return out;
  }
  // Marks what changed since last time (and what was deleted). first = never stamped: old items count as old (u 1).
  // Returns true if it changed anything (the caller saves, so the change times survive a restart).
  function stamp() {
    const seen = lastSeen || readLS(SEEN), first = !Object.keys(seen).length, now = Date.now(), next = {};
    let changed = false;
    S.gone ||= {};
    for (const [o, deck, k] of items(S)) {
      const h = `${k}|${itemHash(o, deck)}`;
      // Always later than the copy it changes, also when that came from a device whose clock is ahead (its time is kept in seen for a later delete).
      if (seen[o.id]?.split('@')[0] !== h) { const u = first ? o.u || 1 : Logic3.laterThan(o.u, S.gone[o.id]); if (o.u !== u) { o.u = u; changed = true; } }
      next[o.id] = mark(h, o);
    }
    // Gone = its list is still a proper list (or empty) and the id is no longer in it. A list that stopped looking
    // like a list (e.g. one odd entry) never counts as everything deleted.
    if (!first) for (const [id, v] of Object.entries(seen)) {
      const k = v.split('|')[0], list = S[k];
      if (!(id in next) && Array.isArray(list) && (!list.length || isList(list))) { S.gone[id] = Math.max(now, Number(v.split('@')[1]) || 0); changed = true; }
    }
    for (const [id, t] of Object.entries(S.gone)) if (now - t > 120 * 864e5) delete S.gone[id];
    keepSeen(next);
    return changed;
  }
  // This device's storage is full: what was seen is kept in memory until the app closes, so new changes still win. The sync goes on.
  let lastSeen = null;
  const mark = (h, o) => (o.u > Date.now() ? `${h}@${o.u}` : h);
  const keepSeen = next => { try { localStorage.setItem(SEEN, JSON.stringify(next)); lastSeen = null; } catch { localStorage.removeItem(SEEN); lastSeen = next; } };
  function remember() { const next = {}; for (const [o, deck, k] of items(S)) next[o.id] = mark(`${k}|${itemHash(o, deck)}`, o); keepSeen(next); }
  // Newest of each id; ids deleted after their last change are left out.
  function mergeList(mine = [], theirs = [], gone) {
    const byId = new Map(mine.map(o => [o.id, o])), other = new Map(theirs.map(o => [o.id, o])), out = [];
    const keep = o => !(gone[o.id] >= (o.u || 0));
    for (const o of mine) { const t = other.get(o.id); out.push(t && (t.u || 0) > (o.u || 0) ? t : o); }
    for (const t of theirs) if (!byId.has(t.id)) out.push(t);
    return out.filter(keep);
  }
  function merge(r) {
    const gone = { ...S.gone }, cleared = { ...S.cleared };
    for (const [id, t] of Object.entries(r.gone || {})) if (!(gone[id] >= t)) gone[id] = t;
    for (const k of Object.keys(r)) {
      if (['settings', 'gone', 'cleared', 'aiCache', 'dataCache', 'markQueue', 'day'].includes(k)) continue;
      let a = S[k], b = r[k];
      // "Clear my progress" on one device clears the older scores on the other too (they have no ids, so they would come back).
      const mineC = S.cleared?.[k] || '', theirC = r.cleared?.[k] || '';
      if (theirC > mineC && Array.isArray(a)) { a = a.filter(x => !(x?.date <= theirC)); cleared[k] = theirC; }
      else if (mineC > theirC && Array.isArray(b)) b = b.filter(x => !(x?.date <= mineC));
      if (isList(a) || isList(b)) {
        if (a && !Array.isArray(a)) continue;
        if (k === 'decks') {
          S.decks = mergeList(a, b, gone).map(d => {
            const other = (b || []).find(x => x.id === d.id), mineD = (a || []).find(x => x.id === d.id);
            return { ...d, cards: mergeList(mineD?.cards || [], other?.cards || [], gone) };
          });
          // A card moved to another deck on one device: keep only its newest copy.
          const best = new Map();
          S.decks.forEach(d => d.cards.forEach(c => { const x = best.get(c.id); if (!x || (c.u || 0) > (x.u || 0)) best.set(c.id, c); }));
          S.decks.forEach(d => { d.cards = d.cards.filter(c => best.get(c.id) === c); });
        } else S[k] = mergeList(a || [], b || [], gone);
      } else if (Array.isArray(b) && (Array.isArray(a) || a == null)) {
        // Lists without ids (scores, logs): add what's new.
        const have = new Set((a || []).map(x => JSON.stringify(x)));
        const all = [...(a || []), ...b.filter(x => !have.has(JSON.stringify(x)))];
        // Scores in date order: "your last 3 tries" must be the last 3, whichever device they were on.
        if (all.every(x => typeof x?.date === 'string')) all.sort((x, y) => x.date.localeCompare(y.date));
        S[k] = all.slice(-5000);
      } else if (['activity', 'focusLog', 'focusMins'].includes(k) && a && b && typeof b === 'object') {
        // Work per day: the busier device counts, so the streak is the same on both.
        for (const [d, n] of Object.entries(b)) if (Number(n) > (Number(a[d]) || 0)) a[d] = Number(n);
      } else if (k === 'warmups' && a && b && typeof b === 'object') S[k] = { ...b, ...a };
      else if (k === 'checklist' && a && b && typeof b === 'object') {
        // A list this device does not have comes over; in one that both have, ratings fill the topics not rated here.
        // shortcut: topics have no ids, so a topic added to a list that both have stays on its device; give them ids if students ask.
        for (const [c, l] of Object.entries(b)) {
          if (!Array.isArray(l)) continue;
          if (!a[c]) { a[c] = l; continue; }
          const rag = new Map(l.map(t => [String(t?.t).toLowerCase(), t?.rag]));
          a[c].forEach(t => { if (!t.rag) t.rag = rag.get(String(t.t).toLowerCase()) || ''; });
        }
      } else if (a == null) S[k] = b;
    }
    S.gone = gone; if (Object.keys(cleared).length) S.cleared = cleared;
  }
  async function sync(manual) {
    if (!C.st.signedIn || C.busy) return false;
    C.busy = 'Syncing…'; C.err = ''; paint();
    let got = 0;
    try {
      const list = await files(), at = readLS(AT);
      const others = list.filter(f => /^dev-/.test(f.name) && f.appProperties?.dev !== dev && Number(f.appProperties?.at) > (at[f.appProperties?.dev] || 0));
      if (!others.length && stamp()) writeSave();
      if (others.length) {
        // Download everything first, then merge in one go: something the student changes during the download is stamped too.
        const data = [];
        for (const f of others) {
          // One backup that won't open must not stop the sync with the other devices.
          try {
            const { key } = await keyFor(list, f.appProperties.kid);
            data.push(unslim(JSON.parse(await unpack((await call('GET', `${DRIVE}/${f.id}?alt=media`)).body, key))));
          } catch (e) { if (offline(e)) throw e; data.push(null); C.err = `The backup of "${f.appProperties.name || 'a device'}" could not be opened. Open FocusRevise on it to make a new one.`; }
        }
        stamp();
        const before = slim();
        others.forEach((f, i) => { if (!data[i]) return; merge(data[i]); at[f.appProperties.dev] = Number(f.appProperties.at); got++; });
        remember();
        localStorage.setItem(AT, JSON.stringify(at));
        // Don't redraw over something being typed: it shows the changes the next time the page is drawn.
        const typing = ['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName) || document.activeElement?.isContentEditable;
        if (slim() !== before) { C.busy = ''; save(); if (!typing && !$('#view .spinner')) render(); toast('Synced: changes from your other device are here.'); }
      }
      C.off = false; C.synced = Date.now(); localStorage.setItem('fr-cloud-synced', String(C.synced));
      if (manual && !got && !C.err) toast('Up to date.');
      return true;
    } catch (e) { failed(e); if (manual && C.off) toast('No internet connection. It will sync by itself later.'); return false; } finally { C.busy = ''; paint(); }
  }
  C.synced = Number(localStorage.getItem('fr-cloud-synced')) || 0;

  // Back up a minute and a half after the last change, and straight away when the app is hidden or closed.
  const writeSave = save; // the plain save, without planning another backup
  // eslint-disable-next-line no-global-assign
  save = function (...a) { const r = writeSave.apply(this, a); if (C.st.signedIn) { dirty = true; clearTimeout(timer); timer = setTimeout(() => backup(), 90000); } return r; };
  document.addEventListener('visibilitychange', () => { if (document.hidden && dirty) backup(); else if (!document.hidden) sync(); });
  window.addEventListener('online', () => { if (C.off) sync().then(ok => ok && backup()); });
  setInterval(() => { if (dirty) backup(); }, 15 * 60000);
  setInterval(() => { if (!document.hidden) sync(); }, 5 * 60000);

  // ---------- Settings card ----------
  const ago = t => { if (!t) return 'never'; const m = Math.round((Date.now() - t) / 60000); return m < 1 ? 'just now' : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} h ago` : new Date(t).toLocaleDateString(); };
  const kb = n => (n > 1e6 ? `${(n / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1e3))} KB`);
  // Its own page with a button near the top of the menu, which also shows the backup state at a glance.
  function navButton() {
    if (!C.st.ready) return;
    let b = document.querySelector('.nav[data-view=cloud]');
    if (!b) { document.querySelector('.nav[data-view=home]')?.insertAdjacentHTML('afterend', '<button class="nav" data-view="cloud">☁️ <span></span></button>'); b = document.querySelector('.nav[data-view=cloud]'); }
    if (b) b.querySelector('span').textContent = !C.st.signedIn ? 'Sign in with Google' : C.err ? 'Sync: problem' : C.busy ? C.busy : C.off ? 'Offline: syncs later' : C.synced ? 'Synced ✓' : 'Signed in';
  }
  function paint() { navButton(); if (current === 'cloud') render(); }
  views.cloud = () => `<h1>☁️ Backup and sign-in</h1>${card() || '<p>Google sign-in is not set up in this copy of the app.</p>'}`;
  function card() {
    if (!C.st.ready) return '';
    const st = C.st;
    if (!st.signedIn) return `<div class="card stack" id="cloud-card"><h3>☁️ Never lose your work</h3>
      <p>Sign in with Google and everything (cards, notes, plans, progress) is backed up to your own Google Drive, encrypted, by itself. On a new PC or phone, sign in and it all comes back.</p>
      <p class="muted" style="margin:0">Free. FocusRevise only gets a private app folder in your Drive: it can't see your other files, and nobody but you can read the backup.</p>
      <div class="row"><button class="btn" data-act="cloud-in">${C.busy ? 'Waiting for Google… press to open it again' : 'Sign in with Google'}</button></div>${C.err ? `<p class="bad-text">${esc(C.err)}</p>` : ''}</div>`;
    const L = C.list, devs = L?.filter(f => !f.snap) || [], snaps = L?.filter(f => f.snap) || [];
    const row = f => `<div class="task"><span class="grow">${f.mine ? '<b>This device</b>' : esc(f.name)} · ${new Date(f.at).toLocaleString()} <span class="muted">(${kb(f.size)})</span></span><button class="btn ghost small" data-act="cloud-restore" data-id="${esc(f.id)}" ${C.busy ? 'disabled' : ''}>Restore</button></div>`;
    return `<div class="card stack" id="cloud-card"><h3>☁️ Cloud backup</h3>
      <p style="margin:0">Signed in as <b>${esc(st.email || 'your Google account')}</b>. Backed up: <b>${C.busy || ago(C.last)}</b>${C.off ? ' · No internet: it will try again by itself.' : ''}${C.err ? ` · <span class="bad-text">${esc(C.err)}</span>` : ''}</p>
      <p style="margin:0">📱💻 <b>Sync:</b> sign in with this same Google account on your phone and PC, and cards, decks, folders, notes and plans stay the same on both, anywhere (no shared Wi-Fi needed). Last synced: <b>${ago(C.synced)}</b>.</p>
      <p class="muted" style="margin:0">Syncs when you open the app and every 5 minutes; backs up a minute and a half after changes. If the same card was changed on both, the newest change wins. Encrypted (AES-256) and compressed before it leaves this device. One copy a day is kept for 30 days.</p>
      <div class="row"><button class="btn" data-act="cloud-now" ${C.busy ? 'disabled' : ''}>Sync now</button><button class="btn ghost" data-act="cloud-list" ${C.busy ? 'disabled' : ''}>Restore a backup…</button><button class="link" data-act="cloud-out">Sign out</button></div>
      ${L ? `<details open><summary>Latest backup of each device</summary>${devs.map(row).join('') || '<p class="muted">No backups yet.</p>'}</details>
        ${snaps.length ? `<details><summary>Older daily copies (${snaps.length})</summary>${snaps.map(row).join('')}</details>` : ''}` : ''}</div>`;
  }

  Object.assign(actions, {
    'cloud-in': async () => {
      C.busy = 'Opening Google…'; C.err = ''; paint();
      const my = C.try = (C.try || 0) + 1, r = await A.signIn();
      if (my !== C.try) return; // the student pressed it again: that one is in charge
      C.busy = '';
      if (!r.ok) { C.err = r.error; paint(); return; }
      // Another person's account on this device: their work and this work would be mixed for good.
      const was = localStorage.getItem('fr-cloud-user');
      if (was && r.email && was !== r.email && (S.decks.length || S.results.length) && !confirm(`This device has the work of ${was}. Signing in as ${r.email} puts the work of both accounts together. Go on?`)) { await A.signOut(); C.st = await A.status(); paint(); return; }
      if (r.email) { localStorage.setItem('fr-cloud-user', r.email); if (was && was !== r.email) localStorage.removeItem(AT); }
      C.st = await A.status(); paint(); toast(`Signed in as ${r.email || 'Google'}.`);
      // Brings in everything from your other devices, then backs this one up.
      await sync(); backup(true);
    },
    'cloud-out': async () => { if (!confirm('Sign out of Google? Backups stop on this device (the ones in your Drive stay).')) return; await A.signOut(); C.st = await A.status(); C.list = null; render(); },
    'cloud-now': async () => { if (await sync(true) && await backup(true)) toast('Synced and backed up.'); },
    'cloud-list': () => loadList(),
    'cloud-restore': el => restore(el.dataset.id),
  });

  A.status().then(s => { C.st = s; if (s.signedIn) setTimeout(async () => { await sync(); backup(); }, 3000); paint(); }).catch(() => {});
})();
