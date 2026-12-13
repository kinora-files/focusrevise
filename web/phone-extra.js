/* global state, save, toast, esc, go, current, timer, timerReset, hooks, notify, Logic, $, mockUI, practiceUI, todayStr, todayPlan */
'use strict';
// Loaded last in the phone and web versions (web/boot.js). Phone app only: reminders while the app is closed,
// the Back button, keeping the screen on, and choosing where a file goes.
(() => {
  const PH = window.api?.phone;
  if (!window.FR_MOBILE) return;

  // ---------- Back button (MainActivity.java asks; true = dealt with here) ----------
  const past = [], goTo = go;
  // eslint-disable-next-line no-global-assign
  go = function (name, ...a) {
    if (name !== current && !go.back) { past.push(current); if (past.length > 30) past.shift(); }
    return goTo.call(this, name, ...a);
  };
  window.frBack = () => {
    const box = $('.overlay, #calm, #quick, #cw, #tour');
    if (box) {
      const before = document.body.childElementCount;
      box.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      if (box.isConnected && document.body.childElementCount === before && box.id !== 'tour') box.remove();
      return true;
    }
    if (!past.length) { if (current === 'home') return false; past.push('home'); }
    go.back = true;
    try { go(past.pop()); } finally { go.back = false; }
    return true;
  };

  // ---------- Save or share ----------
  window.phoneFile = (name, data, type) => new Promise(done => {
    const box = document.createElement('div');
    box.className = 'overlay'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Save or share');
    box.innerHTML = `<div class="card stack"><h2 style="margin:0">${esc(name)}</h2><button class="btn" data-how="save">💾 Save on this phone or Drive</button><button class="btn ghost" data-how="share">📤 Share</button><button class="btn ghost" data-how="">Cancel</button></div>`;
    const end = ok => { box.remove(); done(ok); };
    box.onkeydown = e => { if (e.key === 'Escape') { e.stopPropagation(); end(false); } };
    box.onclick = async e => {
      const b = e.target.closest('[data-how]'); if (!b) return;
      if (!b.dataset.how) { end(false); return; }
      b.disabled = true;
      try { const ok = await PH.file(name, data, type, b.dataset.how); if (ok && b.dataset.how === 'save') toast('Saved ✔'); end(ok); } catch (err) { toast(err.message || 'Could not save the file.'); end(false); }
    };
    document.body.append(box); box.querySelector('button').focus();
  });

  // ---------- Keep the screen on while the timer or a timed test runs ----------
  let on = false;
  setInterval(() => {
    const want = !document.hidden && ((timer.running && timer.phase === 'work') || mockUI.phase === 'test' || !!practiceUI.mockEnd);
    if (want !== on) { on = want; PH?.keepOn(on); }
  }, 2000);

  // ---------- Reminders ----------
  // Android shows these even when the app is closed. They are worked out again each time the app is left, for the next 7 days.
  const N = PH?.notifications;
  // eslint-disable-next-line no-global-assign
  notify = (title, body) => { toast(`${title} ${body || ''}`); }; // the app is open: a message on the page is enough
  if (!N) return;
  const CHANNEL = 'revise';
  N.createChannel({ id: CHANNEL, name: 'Revision reminders', importance: 4 }).catch(() => {});
  const allowed = async ask => {
    let p = (await N.checkPermissions()).display;
    if (p !== 'granted' && ask) p = (await N.requestPermissions()).display;
    return p === 'granted';
  };
  const dateAt = (day, hhmm) => new Date(`${day}T${hhmm}:00`);
  function plan(now = new Date()) {
    const s = state.settings, out = [], add = (id, at, title, body) => { if (at > now) out.push({ id, title, body, channelId: CHANNEL, schedule: { at, allowWhileIdle: true } }); };
    const cards = state.decks.flatMap(d => d.cards);
    if (s.remindAt) {
      for (let i = 0; i < 7; i++) {
        const d = new Date(now); d.setDate(d.getDate() + i);
        const day = d.toLocaleDateString('en-CA'), at = dateAt(day, s.remindAt);
        if (day === s.lastRemind) continue;
        const due = cards.filter(c => Logic.isDue(c, at.getTime())).length, tasks = state.tasks.filter(t => !t.done && t.day === day).length;
        const body = [tasks && `${tasks} task${tasks === 1 ? '' : 's'} planned.`, due && `${due} flashcard${due === 1 ? '' : 's'} due.`].filter(Boolean).join(' ');
        add(10 + i, at, 'Time to revise 📚', body || 'Start one short focus block.');
      }
    }
    state.exams.filter(e => e.date >= now.toLocaleDateString('en-CA')).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 6).forEach((e, i) => {
      [[7, 'in a week', 'Open your plan and pick the weakest topic first.'], [1, 'tomorrow', 'Light revision, pack your bag, sleep early. You can do this.']].forEach(([n, when, body], j) => {
        const d = dateAt(e.date, '17:00'); d.setDate(d.getDate() - n);
        add(30 + i * 2 + j, d, `${e.subject} exam ${when}`, body);
      });
    });
    if (timer.running) add(90, new Date(timer.at + timer.left * 1000), timer.phase === 'work' ? 'Focus block done! 🎉' : 'Break over', timer.phase === 'work' ? `Take a ${s.brk} minute break.` : 'Ready for the next block?');
    return out;
  }
  window.phonePlan = plan; // for the tests
  const IDS = [...Array(7).keys()].map(i => 10 + i).concat([...Array(12).keys()].map(i => 30 + i), 90);
  let busy = Promise.resolve();
  const sync = () => { busy = busy.then(async () => {
    await N.cancel({ notifications: IDS.map(id => ({ id })) });
    const list = plan();
    if (list.length && await allowed(false)) await N.schedule({ notifications: list });
  }).catch(() => {}); };
  document.addEventListener('visibilitychange', () => { if (document.hidden) sync(); else N.cancel({ notifications: [{ id: 90 }] }).catch(() => {}); });
  sync();
  // Android asks once: the first time the timer runs, or when a reminder time is picked.
  const ask = () => { if (!localStorage.getItem('fr-asked-notify')) { localStorage.setItem('fr-asked-notify', '1'); allowed(true).then(sync); } };
  hooks.tick.push(ask);
  document.addEventListener('change', e => { if (e.target.name === 'remindAt' && e.target.value) { localStorage.removeItem('fr-asked-notify'); ask(); sync(); } });
})();
