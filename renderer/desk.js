/* global state, save, render, toast, esc, opts, actions, slots, hooks, current, timer, timerToggle, drawTimer, fmt, dueCount, uid, todayStr, idle, nextCard, $, SUBJECTS */
'use strict';
// v1.5 desktop extras (renderer side): tray and taskbar status, mini timer, quick add (Ctrl+Alt+N), start with Windows,
// real system idle time for the nudge, pause on sleep, and the phone companion.
(() => {
  const D = window.api?.desk;
  if (!D) return;
  const ui = { login: null, mini: false, phone: null };

  // ---------- Status for the tray, taskbar and mini timer ----------
  let lastSent = '';
  const sendStatus = () => {
    const due = dueCount();
    const time = fmt(Math.max(0, timer.left));
    const text = timer.running ? `⏱ ${time} ${timer.phase === 'work' ? 'focus' : 'break'} · ${due} cards due` : `FocusRevise · ${due} cards due`;
    const s = { text, running: timer.running, time, phase: timer.phase, frac: timer.total ? 1 - timer.left / timer.total : -1 };
    const k = JSON.stringify(s);
    if (k !== lastSent) { lastSent = k; D.status(s); }
  };
  const baseDraw = drawTimer;
  // eslint-disable-next-line no-global-assign
  drawTimer = function () { baseDraw(); sendStatus(); };
  hooks.render.push(sendStatus);
  sendStatus();

  // ---------- Commands from the tray, hotkey, mini timer and Windows ----------
  D.onCmd(cmd => {
    if (cmd === 'timer') { timer.intention = $('#t-intent')?.value || timer.intention; timerToggle(); if (current === 'focus') render(); }
    else if (cmd === 'quick') quickAdd();
    else if (cmd === 'suspend' && timer.running) { timerToggle(); toast('Timer paused while the PC was asleep or locked.'); if (current === 'focus') render(); }
  });
  D.onMini(on => { ui.mini = on; if (['focus', 'settings'].includes(current)) render(); });

  // The nudge uses the whole PC's idle time, so working in Word or a PDF doesn't count as "away".
  setInterval(() => {
    if (!timer.running) return;
    D.idle().then(secs => { if (Number.isFinite(secs)) idle.last = Math.max(idle.last, Date.now() - secs * 1000); }).catch(() => {});
  }, 5000);

  // ---------- Quick add ----------
  function quickAdd() {
    if ($('#quick')) { $('#quick [name=a]').focus(); return; }
    const o = document.createElement('div'); o.id = 'quick'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', 'Quick add');
    const decks = state.decks.map(d => [d.id, d.name]);
    o.innerHTML = `<form class="calm-box stack" style="text-align:left;width:min(560px,90vw)">
      <h2 style="margin:0">➕ Quick add</h2>
      <div class="row"><label><input type="radio" name="kind" value="card" checked> Flashcard</label><label><input type="radio" name="kind" value="task"> Task</label></div>
      <div class="q-card"><label>Front (question)</label><input name="a" autocomplete="off">
        <label>Back (answer)</label><input name="b" autocomplete="off">
        <label>Deck</label><select name="deck">${opts([['new', '➕ New deck: Quick cards'], ...decks], decks[0]?.[0] || 'new')}</select></div>
      <div class="q-task" hidden><label>What do you need to do?</label><input name="t" autocomplete="off">
        <label>Subject</label><select name="subject">${opts(SUBJECTS.map(x => [x, x]), state.settings.subject)}</select>
        <label><input type="checkbox" name="today" checked> Do it today</label></div>
      <div class="row"><button class="btn" type="submit">Add</button><button class="btn ghost" type="button" data-q="x">Close</button>
        <span class="muted">Ctrl+Alt+N opens this from anywhere.</span></div></form>`;
    document.body.append(o);
    const f = o.querySelector('form');
    const kind = () => f.kind.value;
    f.addEventListener('change', () => {
      o.querySelector('.q-card').hidden = kind() !== 'card'; o.querySelector('.q-task').hidden = kind() !== 'task';
      (kind() === 'task' ? f.t : f.a).focus();
    });
    o.querySelector('[data-q=x]').onclick = () => o.remove();
    f.addEventListener('submit', e => {
      e.preventDefault();
      const a = (kind() === 'task' ? f.t : f.a).value.trim(); if (!a) return;
      if (kind() === 'task') {
        state.tasks.push({ id: uid(), subject: f.subject.value, text: a, day: f.today.checked ? todayStr() : '', done: false });
        toast('Task added.');
      } else {
        if (!f.b.value.trim() && !Logic.isCloze(a)) { toast('Add the answer on the back.'); f.b.focus(); return; }
        let deck = state.decks.find(d => d.id === f.deck.value);
        if (!deck) { deck = state.decks.find(d => d.name === 'Quick cards') || { id: uid(), name: 'Quick cards', subject: state.settings.subject, cards: [] }; if (!state.decks.includes(deck)) state.decks.push(deck); }
        deck.cards.push({ id: uid(), front: a, back: f.b.value.trim(), box: 1 });
        toast(`Card added to ${deck.name}.`);
      }
      save(); f.a.value = ''; f.b.value = ''; f.t.value = ''; (kind() === 'task' ? f.t : f.a).focus();
      if (['home', 'planner', 'cards'].includes(current)) render();
    });
    f.a.focus();
  }
  hooks.key.push(e => { if (e.key === 'Escape' && $('#quick')) { $('#quick').remove(); return true; } return false; });

  // ---------- Settings and focus page ----------
  const loadLogin = () => D.login().then(v => { if (v !== ui.login) { ui.login = v; if (current === 'settings') render(); } });
  slots.settings = [...(slots.settings || []), () => {
    if (ui.login === null) loadLogin();
    return `<div class="card stack"><h2 style="margin-top:0">Desktop</h2>
      ${ui.login === null ? '' : `<label><input type="checkbox" data-act="login-toggle" ${ui.login ? 'checked' : ''}> Start FocusRevise when Windows starts (it waits in the tray, so daily reminders work)</label>`}
      <div class="row"><button class="btn ghost small" data-act="mini-toggle">${ui.mini ? 'Close' : 'Show'} the mini timer on top of other windows</button></div>
      <p class="muted" style="margin:0">Ctrl+Alt+N adds a flashcard or task from anywhere. The tray icon (bottom right of the screen) shows the timer and cards due. The focus timer pauses when the PC sleeps or locks.</p></div>`;
  }];
  slots.focus = [...(slots.focus || []), () => `<div class="row"><button class="btn ghost small" data-act="mini-toggle">⏱ ${ui.mini ? 'Close the mini timer' : 'Mini timer on top (so you see it in other apps)'}</button></div>`];
  actions['login-toggle'] = el => D.login(el.checked).then(v => { ui.login = v; toast(v ? 'FocusRevise will start with Windows.' : 'FocusRevise will not start with Windows.'); render(); });
  actions['mini-toggle'] = () => D.mini(!ui.mini).then(on => { ui.mini = on; render(); });

  // ---------- Phone companion ----------
  // Maths goes as MathML, which phone browsers draw by themselves; everything else is plain, escaped text.
  const rich = t => Logic.mathSegments(t).map(s => { if (s.tex === undefined) return esc(s.text); try { return katex.renderToString(s.tex, { output: 'mathml', throwOnError: true, displayMode: s.display, strict: 'ignore' }); } catch { return esc(s.tex); } }).join('');
  slots.cards = [...(slots.cards || []), () => `<div class="row"><button class="btn ghost small" data-act="phone-open">📱 Review on my phone</button></div>`];
  actions['phone-open'] = async el => {
    if (el.disabled || $('#calm')) return;
    const cards = state.decks.flatMap(d => d.cards.filter(c => Logic.isDue(c)).map(c => { const [front, back] = cardSides(c); return { id: c.id, deck: d.name, front: rich(front + (c.img ? '\n(This card has a picture: look at it on the PC.)' : '')), back: rich(back) }; }));
    if (!cards.length) { toast('No cards are due right now. Come back later, or study a deck here.'); return; }
    el.disabled = true;
    const r = await D.phoneStart(cards); el.disabled = false;
    if (!r.ok) { toast(r.error); return; }
    const o = document.createElement('div'); o.id = 'calm'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', 'Review on your phone');
    o.innerHTML = `<div class="calm-box"><h2 style="margin-top:0">📱 Review on your phone</h2>
      <p>Your phone must be on the <b>same Wi-Fi</b> as this PC. Open the phone camera and point it at this code:</p>
      <img src="${r.qr}" alt="QR code" width="260" height="260">
      <p class="muted" style="font-size:.8em;word-break:break-all">${esc(r.url)}</p>
      <p>${r.count} due card${r.count === 1 ? '' : 's'}. Your answers are saved here as you go. Windows may ask to allow FocusRevise on private networks: say yes.</p>
      <button class="btn" data-q="stop">Finish (stop the phone link)</button></div>`;
    document.body.append(o);
    o.querySelector('[data-q=stop]').onclick = () => { D.phoneStop(); o.remove(); render(); };
  };
  D.onPhoneGrade(({ id, grade }) => {
    for (const d of state.decks) {
      const i = d.cards.findIndex(c => c.id === id);
      if (i >= 0) { d.cards[i] = gradeAway(d.cards[i], grade); logActivity(); break; }
    }
  });
})();
