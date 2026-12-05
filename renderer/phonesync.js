/* global state, hooks, actions, current, view, render, toast, esc, go */
'use strict';
// Phone app <-> PC notes sync. On the PC: Settings shows the address and pairing code (server in sync.js).
// In the phone app (window.FR_MOBILE, set only in the Android build): enter them once, then notes sync by themselves
// whenever the phone and PC are on the same Wi-Fi. The phone app also checks GitHub for a newer phone app.
(() => {
  const S = state, M = window.FR_MOBILE, PC = window.api?.syncInfo;
  if (!M && !PC) return;
  const ago = t => { if (!t) return 'not yet'; const m = Math.round((Date.now() - t) / 60000); return m < 1 ? 'just now' : m < 60 ? `${m} min ago` : new Date(t).toLocaleString(); };

  // ---------- PC ----------
  if (PC) {
    let info = null;
    hooks.render.push(() => {
      if (current !== 'settings' || view.querySelector('#sync-card')) return;
      view.querySelector('h1')?.insertAdjacentHTML('afterend', '<div class="card stack" id="sync-card"><h2 style="margin-top:0">📱 Phone app</h2><p class="muted">Loading…</p></div>');
      window.api.syncInfo().then(i => {
        info = i; const box = view.querySelector('#sync-card'); if (!box) return;
        box.innerHTML = `<h2 style="margin-top:0">📱 Phone app</h2>
          <p>Write notes on your phone and see them here (and the other way round). Install the phone app (the .apk file on the download page), open <b>Settings → Sync with my PC</b> and type:</p>
          <p style="font-size:1.3em">Address: <b>${i.ips.map(ip => esc(`${ip}:${i.port}`)).join('</b> or <b>') || 'no Wi-Fi found'}</b><br>Code: <b style="letter-spacing:2px">${esc(i.code)}</b></p>
          <p class="muted">The phone and this PC must be on the same Wi-Fi, with FocusRevise open here. Last sync: ${ago(i.lastSync)}. If Windows asks about the firewall, allow private networks.</p>
          <div class="row"><button class="btn ghost small" data-act="ext" data-url="https://github.com/kinora-files/focusrevise/releases/latest">Download the phone app</button>
            <button class="btn ghost small" data-act="sync-reset">Make a new code (unlinks phones)</button></div>`;
      });
    });
    actions['sync-reset'] = async () => { if (!confirm('Make a new code? Phones using the old code stop syncing until you type the new one.')) return; await window.api.syncReset(); render(); };
    return;
  }

  // ---------- Phone app ----------
  const KEY = 'fr-sync';
  const cfg = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
  const setCfg = c => localStorage.setItem(KEY, JSON.stringify({ ...cfg(), ...c }));
  const sync = { busy: false, error: '', update: null };
  async function syncNow(manual) {
    const c = cfg();
    if (!c.host || !c.code || sync.busy || !window.noteMerge) return;
    sync.busy = true;
    try {
      const notes = [...S.notes.filter(n => n.typed).map(n => ({ id: n.id, name: n.name, subject: n.subject, text: n.text, updated: n.updated || 0 })), ...(S.noteTomb || [])];
      const host = /:\d+$/.test(c.host) ? c.host : `${c.host}:47821`;
      const r = await fetch(`http://${host}/fr/notes`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Code': c.code }, body: JSON.stringify({ notes }), signal: AbortSignal.timeout(10000) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || `PC said ${r.status}`);
      window.noteMerge(d.notes || []);
      setCfg({ last: Date.now() }); sync.error = '';
      if (manual) toast('Notes synced with your PC.');
    } catch (e) {
      sync.error = /abort|timeout|fetch|network/i.test(e.message) ? "Can't reach your PC. Is it on the same Wi-Fi with FocusRevise open?" : e.message;
      if (manual) toast(sync.error);
    } finally { sync.busy = false; if (current === 'settings') render(); }
  }
  let t = 0;
  window.noteSync = () => { clearTimeout(t); t = setTimeout(syncNow, 1500); };
  setTimeout(syncNow, 2000); setInterval(syncNow, 60000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) syncNow(); });

  // Newer phone app on GitHub? (The Android app can't update itself: it offers the download.)
  const newer = (a, b) => { const x = a.split('.').map(Number), y = b.split('.').map(Number); for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); return false; };
  fetch('https://api.github.com/repos/kinora-files/focusrevise/releases/latest').then(r => r.json()).then(rel => {
    const v = String(rel.tag_name || '').replace(/^v/, ''), apk = (rel.assets || []).find(a => /\.apk$/.test(a.name));
    if (v && apk && newer(v, M.version)) { sync.update = { v, url: apk.browser_download_url }; toast(`Phone app ${v} is out: Settings → Download`); if (current === 'settings') render(); }
  }).catch(() => {});

  hooks.render.push(() => {
    if (current !== 'settings' || view.querySelector('#sync-card')) return;
    const c = cfg();
    view.querySelector('h1')?.insertAdjacentHTML('afterend', `<div class="card stack" id="sync-card"><h2 style="margin-top:0">📱 Sync with my PC</h2>
      ${sync.update ? `<p class="good-box">New phone app ${esc(sync.update.v)} is out. <a class="btn small" href="${esc(sync.update.url)}" target="_blank" rel="noopener">Download</a> then open it to install.</p>` : `<p class="muted">Phone app ${esc(M.version)}.</p>`}
      <p>On your PC open FocusRevise → Settings → Phone app. Type the address and code it shows.</p>
      <form id="sync-form" class="stack"><div><label>Address</label><input name="host" required value="${esc(c.host || '')}" placeholder="e.g. 192.168.1.20:47821" inputmode="url"></div>
        <div><label>Code</label><input name="code" required value="${esc(c.code || '')}" placeholder="10 letters and numbers" autocapitalize="characters"></div>
        <div class="row"><button class="btn" type="submit">Save and sync now</button></div></form>
      <p class="muted">Last sync: ${ago(c.last)}${sync.busy ? ' · syncing…' : ''}${sync.error ? `<br>⚠️ ${esc(sync.error)}` : ''}</p></div>`);
  });
  view.addEventListener('submit', e => {
    if (e.target.id !== 'sync-form') return;
    e.preventDefault(); e.stopImmediatePropagation();
    const d = Object.fromEntries(new FormData(e.target));
    setCfg({ host: d.host.trim().replace(/^https?:\/\//, '').replace(/\/.*$/, ''), code: d.code.trim().toUpperCase().replace(/[^A-Z0-9]/g, '') });
    syncNow(true);
  }, true);
})();
