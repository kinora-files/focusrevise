/* global state, save, render, toast, esc, opts, actions, slots, hooks, current, go, timer, timerToggle, timerReset, fmt, dueCount, todayStr, Logic3, uid, $ */
'use strict';
// v1.6 focus and reading help: "Just start", distraction nudge (which app is in front, checked on this PC only),
// study together on the same Wi-Fi, hyperfocus guard, best focus times, reward menu, taskbar buttons,
// notifications with buttons, coloured overlays, plain view and wind-down mode.
(() => {
  const S = state, F = window.api?.focus, LAN = window.api?.lan, D = window.api?.desk;
  Object.assign(S.settings, { distractWatch: false, hyperGuard: true, hyperMins: 90, overlay: '', plainView: false, windDown: '22:00', rewardsOn: true, ...S.settings });
  S.focusHours ||= [];
  S.rewards ||= ['5 minutes on my phone', 'A snack', 'One song I like', 'A short walk', 'A drink', 'Message a friend'];
  const working = () => timer.running && timer.phase === 'work';
  // Notifications with buttons (Windows); falls back to a plain notification in the web version.
  const handlers = {};
  const ask = (title, body, buttons) => {
    buttons.forEach(b => { handlers[b.id] = b.run; });
    if (F) F.notify(title, body, buttons.map(({ id, text }) => ({ id, text }))); else try { new Notification(title, { body }); } catch { /* off */ }
  };
  F?.onNotify(id => { handlers[id]?.(); });

  // ---------- Just start ----------
  function justStart() {
    const task = S.tasks.find(t => !t.done && t.day === todayStr()) || S.tasks.filter(t => !t.done).sort((a, b) => (a.day || '9').localeCompare(b.day || '9'))[0];
    if (timer.phase === 'work' && timer.left < timer.total) { // half way through a block: carry on with it, don't throw it away
      if (!timer.running) timerToggle();
      toast('▶ Carrying on with the block you already started.'); go(dueCount() ? 'cards' : 'focus'); return;
    }
    timer.running = false; clearInterval(timer.id); timerReset('work');
    timer.total = timer.left = 5 * 60;
    timer.intention = dueCount() ? 'Flashcards that are due' : task ? task.text : 'Anything small for 5 minutes';
    timerToggle();
    toast('▶ Just 5 minutes. You can stop after that, or keep going.');
    go(dueCount() ? 'cards' : 'focus');
  }
  actions['just-start'] = justStart;
  slots.home = [() => `<div class="card row just-start"><button class="btn big" data-act="just-start">▶ Just start</button><span class="grow">Can't get going? Press it: a 5-minute timer starts on the easiest next thing${dueCount() ? ` (${dueCount()} flashcards due)` : ''}. Starting is the hardest part.</span></div>`, ...(slots.home || [])];
  D?.onCmd(cmd => {
    if (cmd === 'start') justStart();
    else if (cmd === 'skip') actions['t-skip']();
  });

  // ---------- Distraction nudge ----------
  const GAMES = /^(discord|steam|steamwebhelper|epicgameslauncher|robloxplayerbeta|minecraft|minecraftlauncher|javaw|fortnite\w*|valorant|leagueclient|battle\.net|whatsapp|telegram|snapchat)$/i;
  const SITES = /youtube|tiktok|instagram|netflix|twitch|reddit|twitter|\bx\.com|snapchat|facebook|roblox|disney\+|prime video|whatsapp|discord/i;
  const allowed = new Set(); let off = 0, strikes = 0, cool = 0, watching = false;
  F?.onApp(({ app, title }) => {
    if (!working() || /^(electron|focusrevise)$/i.test(app)) { strikes = 0; return; }
    const hit = (GAMES.test(app) && app) || (title.match(SITES) || [])[0];
    if (!hit || allowed.has(hit.toLowerCase())) { strikes = 0; return; }
    if (++strikes < 3 || Date.now() < cool) return; // 15 seconds in a row, then at most one nudge every 5 minutes
    strikes = 0; cool = Date.now() + 5 * 60000; off++;
    ask('Back to it? 🎯', `${fmt(Math.max(0, timer.left))} left in this focus block${timer.intention ? `: ${timer.intention}` : ''}.`, [
      { id: 'd-back', text: 'Back to work', run: () => {} },
      { id: 'd-ok', text: "It's for revision", run: () => { allowed.add(hit.toLowerCase()); toast(`OK, ${hit} won't be flagged this session.`); } },
      { id: 'd-break', text: 'Take a break', run: () => { actions['t-skip'](); if (!timer.running) timerToggle(); } }]);
  });
  setInterval(() => {
    const want = !!(F && S.settings.distractWatch && working());
    if (want !== watching) { watching = want; F?.watch(want); if (!want) { strikes = 0; allowed.clear(); } }
  }, 3000);

  // ---------- Hyperfocus guard, best focus times and rewards ----------
  let run = 0, before = 0;
  const guardAt = () => Math.max(45, Math.min(240, Number(S.settings.hyperMins) || 90)) * 60;
  hooks.tick.push(() => {
    if (timer.phase !== 'work') { run = 0; return; }
    // Real seconds: one tick can stand for many when the window is hidden.
    const was = run; run += before > timer.left ? before - timer.left : 1; before = timer.left;
    if (S.settings.hyperGuard && was < guardAt() && run >= guardAt()) {
      ask('Time for a real break 💧', `You've been focusing for ${Math.round(run / 60)} minutes. Water, stretch, look out of a window. Your brain keeps working on it while you rest.`, [
        { id: 'h-break', text: 'Take a break', run: () => { actions['t-skip'](); if (!timer.running) timerToggle(); } },
        { id: 'h-more', text: '15 more minutes', run: () => { run = guardAt() - 15 * 60; } }]);
    }
    if (timer.left === 1) { // the block is about to finish
      logHour({ done: 1 });
      if (S.settings.rewardsOn && S.rewards.length) setTimeout(() => toast(`🎁 Block done! Your reward: ${S.rewards[Math.floor(Math.random() * S.rewards.length)]}`), 1500);
    }
  });
  function logHour(e) { S.focusHours.push({ hour: new Date().getHours(), day: todayStr(), ...e }); S.focusHours = S.focusHours.slice(-600); save(); }
  for (const k of ['t-skip', 't-reset']) {
    const old = actions[k];
    actions[k] = (...a) => { if (timer.phase === 'work' && timer.total - timer.left > 120 && timer.left > 60) logHour({ quit: 1 }); return old(...a); };
  }
  const hourName = h => `${h % 12 || 12}${h < 12 ? 'am' : 'pm'}`;
  slots.progress = [...(slots.progress || []), () => {
    const best = Logic3.bestHours(S.focusHours);
    if (!best.length) return `<div class="card"><h3>🕐 Your best focus times</h3><p class="muted">After a few more focus blocks, this shows the times of day you focus best.</p></div>`;
    const top = best.slice(0, 3), worst = best[best.length - 1];
    return `<div class="card"><h3>🕐 Your best focus times</h3><p>You finish most focus blocks at <b>${top.map(b => hourName(b.hour)).join(', ')}</b>. Plan the hardest work then.</p>
      ${best.length > 3 ? `<p class="muted">Hardest time: ${hourName(worst.hour)} (you stop early more often). Use it for easy jobs like flashcards.</p>` : ''}</div>`;
  }];

  // ---------- Study together (same Wi-Fi) ----------
  const room = { host: null, join: null, peers: [], hostInfo: null, err: '' };
  const friend = `Friend ${Math.floor(10 + Math.random() * 90)}`; // two people who typed no name must not look like one
  const myId = uid(); // two friends can have the same name
  const me = () => ({ id: myId, name: (S.settings.roomName || friend).slice(0, 30), doing: timer.running ? `${timer.phase === 'work' ? '🎯 Focusing' : '☕ On a break'} · ${fmt(Math.max(0, timer.left))} left${timer.intention ? ` · ${timer.intention}` : ''}` : '⏸ Not started' });
  const typing = () => ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName); // a redraw would close or empty it
  LAN?.onPeer(p => {
    if (p.stopped && room.host) { clearInterval(roomTimer); Object.assign(room, { host: null, peers: [] }); toast('The room was closed: too many wrong codes were tried. Start it again for a new code.'); if (current === 'focus') render(); }
    if (p.peers) { room.peers = p.peers; if (current === 'focus' && !typing()) render(); }
  });
  let roomTimer = null;
  async function roomTick() {
    if (room.host) { LAN.update(me()); room.peers = room.peers.filter(p => Date.now() - p.t < 30000); }
    if (room.join) {
      const at = room.join, r = await LAN.pull(at.address, ['/room', { code: at.code, ...me() }]);
      if (room.join !== at) return; // left (or joined another room) meanwhile
      if (r.ok) { room.hostInfo = r.data.host; room.peers = r.data.peers.filter(p => (p.id ? p.id !== myId : p.name !== me().name)); room.err = ''; } else room.err = r.error;
    }
    if (current === 'focus' && !typing()) render();
  }
  slots.focus = [...(slots.focus || []), () => {
    if (!LAN) return '';
    const list = [...(room.hostInfo ? [room.hostInfo] : []), ...room.peers];
    return `<div class="card stack room-card"><h3 style="margin:0">👥 Study together</h3>
      <p class="muted" style="margin:0">Body doubling: see that a friend is working too. Both PCs must be on the same Wi-Fi (home or school). Only names and timers are shared.</p>
      <label>Your name <input name="roomName" data-act-change="set" value="${esc(S.settings.roomName || '')}" style="width:auto" maxlength="30"></label>
      ${room.host ? `<p>Room open. On the other PC, choose <b>Join</b> and type: address <b>${esc(room.host.address)}</b>, code <b>${esc(room.host.code)}</b></p>`
        : room.join ? `<p>In the room at ${esc(room.join.address)}.</p>`
        : `<div class="row"><button class="btn small" data-act="room-host">Start a room</button><span>or join:</span><input id="room-addr" placeholder="192.168.1.20:51234" style="width:170px"><input id="room-code" placeholder="6-digit code" style="width:110px" inputmode="numeric"><button class="btn ghost small" data-act="room-join">Join</button></div>`}
      ${room.err ? `<p class="warn">${esc(room.err)}</p>` : ''}
      ${room.host || room.join ? `<ul>${list.map(p => `<li><b>${esc(p.name)}</b>: ${esc(p.doing)}</li>`).join('') || '<li class="muted">Nobody else yet.</li>'}</ul><div class="row"><button class="btn ghost small" data-act="room-leave">Leave</button></div>` : ''}</div>`;
  }];
  Object.assign(actions, {
    'room-host': async el => {
      el.disabled = true;
      const r = await LAN.share('together', me());
      if (!r.ok) { toast(r.error); el.disabled = false; return; }
      room.host = r; room.peers = []; clearInterval(roomTimer); roomTimer = setInterval(roomTick, 5000);
      toast('If Windows asks about the firewall, allow "Private networks" so friends can join.'); render();
    },
    'room-join': async () => {
      room.join = { address: $('#room-addr').value.trim(), code: $('#room-code').value.trim() };
      await roomTick();
      if (room.err) { room.join = null; toast(room.err); return; }
      clearInterval(roomTimer); roomTimer = setInterval(roomTick, 10000); render();
    },
    'room-leave': async () => { clearInterval(roomTimer); if (room.host) await LAN.stop(); Object.assign(room, { host: null, join: null, peers: [], hostInfo: null, err: '' }); render(); },
  });

  // ---------- Overlays, plain view and wind-down ----------
  const OVERLAYS = [['', 'None'], ['#fff6a8', 'Yellow'], ['#ffd8a8', 'Peach'], ['#ffc8dc', 'Pink'], ['#c8f0c8', 'Green'], ['#c8e4ff', 'Blue'], ['#e0d0ff', 'Lilac'], ['#d8d8d8', 'Grey']];
  const ov = document.createElement('div'); ov.id = 'overlay-tint'; ov.setAttribute('aria-hidden', 'true'); document.body.append(ov);
  const late = () => {
    const w = S.settings.windDown; if (!/^\d\d:\d\d$/.test(w || '')) return false;
    const now = new Date(), hm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    return w < '05:00' ? hm >= w && hm < '05:00' : hm >= w || hm < '05:00'; // "00:30" is late at night, not all day
  };
  let lateToast = '';
  function look() {
    ov.style.background = S.settings.overlay || 'transparent';
    ov.hidden = !S.settings.overlay;
    document.body.classList.toggle('plain-view', !!S.settings.plainView);
    const l = late(); document.body.classList.toggle('wind-down', l);
    if (l && lateToast !== todayStr()) { lateToast = todayStr(); toast('🌙 It\'s late. Sleep fixes memories better than cramming: finish with a few easy cards, then rest.'); }
  }
  hooks.render.push(look); setInterval(look, 60000); look();
  slots.home = [...slots.home, () => (late() ? '<div class="card case">🌙 <b>Wind-down time.</b> Do something light (a few flashcards), then stop. Screens and hard work now make sleep worse, and sleep is when your brain stores what you learned.</div>' : '')];
  slots.settings = [...(slots.settings || []), () => `<div class="card stack"><h3>🧘 Focus and reading help</h3>
    <label>Coloured overlay (some people with dyslexia find a tint makes text calmer) <select data-act-change="set" name="overlay" style="width:auto">${opts(OVERLAYS, S.settings.overlay)}</select></label>
    <label><input type="checkbox" data-act-change="set" name="plainView" ${S.settings.plainView ? 'checked' : ''}> Plain view: hide pictures and decorations, text in one narrow column</label>
    <label>Wind-down from <input type="time" data-act-change="set" name="windDown" value="${esc(S.settings.windDown || '')}" style="width:auto"> (clear it to turn off)</label>
    ${F ? `<label><input type="checkbox" data-act-change="set" name="distractWatch" ${S.settings.distractWatch ? 'checked' : ''}> Distraction nudge: during a focus block, if a game or a site like YouTube or TikTok is in front for 15 seconds, get a gentle reminder. Checked on this PC only; nothing is saved or sent.</label>` : ''}
    <label><input type="checkbox" data-act-change="set" name="hyperGuard" ${S.settings.hyperGuard ? 'checked' : ''}> Hyperfocus guard: remind me to take a break after <input type="number" min="45" max="240" step="15" data-act-change="set" name="hyperMins" aria-label="Minutes before the break reminder" value="${Number(S.settings.hyperMins) || 90}" style="width:70px"> minutes of focus</label>
    <label><input type="checkbox" data-act-change="set" name="rewardsOn" ${S.settings.rewardsOn ? 'checked' : ''}> Give me a reward from my reward menu after each focus block</label>
    <label>My reward menu (one per line)<textarea id="rewards" rows="4">${esc(S.rewards.join('\n'))}</textarea></label>
    <div class="row"><button class="btn ghost small" data-act="rewards-save">Save rewards</button></div></div>`];
  actions['rewards-save'] = () => { S.rewards = $('#rewards').value.split('\n').map(s => s.trim()).filter(Boolean).slice(0, 30); save(); toast('Rewards saved.'); };
})();
