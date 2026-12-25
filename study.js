/* global state, save, render, toast, esc, opts, actions, changeActions, views, slots, hooks, current, go, Logic, Logic2, BANK, allBank,
   practiceUI, mcqUI, timer, timerReset, timerToggle, todayStr, uid, pctTag, gradeTag, record, logActivity, streakDays, notify, speak, $, view, SUBJECTS, LEVELS */
'use strict';
// v1.5: safety and backups (Settings), learning science (mixed practice, confidence, mistakes, past papers, timing, predicted grades)
// and ADHD/dyslexia tools (word highlighting, reading styles, overwhelm button, streak freeze, XP, screen mask, time guesses).
(() => {
  const S = state;
  S.confidence ||= []; S.mistakes ||= []; S.pastPapers ||= []; S.timeLog ||= []; S.freeze ||= { tokens: 0, frozen: [], earned: 0 }; S.bonusXp ||= 0;
  Object.assign(S.settings, { karaoke: true, readStyle: 'off', autoMove: true, qTimer: false, ...S.settings });
  const $$ = sel => [...document.querySelectorAll(sel)];

  // ---------- Settings: backups, fair use, report a problem ----------
  const safety = { folder: null, usage: null, copies: [] };
  const DEVICE = window.FR_MOBILE ? 'phone' : window.api?.web ? 'browser' : 'PC';
  const refreshSafety = () => Promise.all([window.api?.store?.folder?.(), window.api?.aiUsage?.(S.settings.provider), window.api?.store?.copies?.()]).then(([f, u, c]) => {
    const now = { folder: f || '', usage: u || null, copies: c || [] }, changed = JSON.stringify(now) !== JSON.stringify(safety);
    Object.assign(safety, now);
    if (changed && current === 'settings') render();
  }).catch(() => {});
  slots.settings = [...(slots.settings || []), () => {
    if (!window.api?.store) return '<div class="card"><h2 style="margin-top:0">Your data (web version)</h2><p>Your work is saved in this browser only. Use "Save backup file" above now and then, and do not clear your browser data.</p></div>';
    refreshSafety(); // redraws only if something changed
    const u = safety.usage;
    return `${!window.api.store.pickFolder ? `<div class="card stack"><h2 style="margin-top:0">Automatic backups</h2>
      <p>Your work saves by itself on this ${DEVICE}, with a copy of each of the last 7 days you used it. ${DEVICE === 'phone' ? 'Removing the app deletes them' : 'Clearing your browser data deletes them'}: turn on Google backup, or use "Save backup file", to keep one somewhere else.</p>
      ${safety.copies.length ? `<div class="row"><select id="copy-pick" aria-label="Daily copy">${safety.copies.map(c => `<option value="${esc(c)}">${esc(new Date(c.slice(5) + 'T12:00').toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }))}</option>`).join('')}</select><button class="btn ghost small" data-act="copy-back">Go back to this copy</button></div>` : ''}</div>` : `<div class="card stack"><h2 style="margin-top:0">Automatic backups</h2>
      <p>Your work saves by itself in a file on this PC, and the app keeps a copy of each of the last 14 days.</p>
      <div class="row"><button class="btn ghost small" data-act="bk-open">Open the daily copies</button></div>
      <p><b>Copy to another folder too</b> (e.g. your OneDrive or a USB stick), so your work is safe if this PC breaks and you can carry on from another PC.
      ${safety.folder ? `<br>Now copying to: <code>${esc(safety.folder)}</code>` : ''}</p>
      <div class="row"><button class="btn ghost small" data-act="bk-folder">${safety.folder ? 'Change folder' : 'Choose a folder'}</button>
      ${safety.folder ? '<button class="btn ghost small" data-act="bk-stop">Stop copying there</button>' : ''}</div>
      <p class="muted" style="margin:0">To carry on from another PC: install FocusRevise there, then Settings → Load backup file, and pick the newest file in that folder.</p></div>`}
      ${u && !u.own ? `<div class="card"><h2 style="margin-top:0">Fair use of the free AI</h2><p>The built-in AI is shared by every student. This ${DEVICE} has used it <b>${u.used}</b> of <b>${u.cap}</b> times today. It resets at midnight.</p>
        <span class="bar"><span style="width:${Math.min(100, (u.used / u.cap) * 100)}%" class="${u.used / u.cap > 0.8 ? 'warn' : 'good'}"></span></span>
        <p class="muted" style="margin-bottom:0">Saved explanations, flashcards, the question bank and multiple choice don't use it. With your own free key (above) there is no limit.</p></div>` : ''}
      <div class="card stack"><h2 style="margin-top:0">Report a problem</h2>
        <p>Opens a page on GitHub with the app version and the error log filled in (no answers or personal details). It is public: read it before you press Submit, and don't add your name.</p>
        <div class="row"><button class="btn ghost small" data-act="report-problem">🐞 Report a problem</button></div></div>`;
  }];
  Object.assign(actions, {
    'copy-back': async () => {
      const day = $('#copy-pick')?.value, text = day && await window.api.store.readCopy(day);
      if (!text || !confirm('Go back to this copy? Everything you did after it is replaced.')) return;
      let old; try { old = JSON.stringify(Logic.freshen(fromSaved(JSON.parse(text)))); } catch { toast('This copy is damaged and will not open. Pick another day.'); return; }
      if (!await window.api.store.save(old)) return;
      localStorage.removeItem('fr-sync-seen'); clearTimeout(save.t); save.t = 0; location.reload();
    },
    'bk-open': () => window.api.store.openBackups(),
    'bk-folder': async () => { safety.folder = await window.api.store.pickFolder(); save(); render(); if (safety.folder) toast('Backups will be copied there each day.'); },
    'bk-stop': async () => { safety.folder = await window.api.store.clearFolder(); render(); },
    'report-problem': async () => {
      // The log is public there: take out the Windows user name. Kept short, or the web address is too long for GitHub.
      const log = ((await window.api.logTail?.()) || '').replace(/(Users|home)([\\/]+)[^\\/\r\n]+(?=[\\/])/gi, '$1$2…');
      const version = window.FR_MOBILE?.version || (await window.api.updateStatus?.())?.current || 'web version';
      const body = `**What happened?**\n\n\n**What did you expect?**\n\n\n---\nApp page: ${current}\nVersion: ${version}\nDevice: ${navigator.userAgent.match(/Windows NT [\d.]+|Android [\d.]+|iPhone OS [\d_]+|Mac OS X [\d_.]+|Linux/)?.[0] || ''}\n\n<details><summary>Error log (last lines)</summary>\n\n\`\`\`\n${log.slice(-2500)}\n\`\`\`\n</details>`;
      window.api.openExternal(`https://github.com/kinora-files/focusrevise/issues/new?title=${encodeURIComponent('Problem: ')}&body=${encodeURIComponent(body)}`);
    },
  });

  // ---------- Planner: missed tasks move to today ----------
  // At the start, and when a new day begins with the app still open.
  const newDay = () => {
    const r = S.settings.autoMove ? Logic2.reschedule(S.tasks, todayStr(), { perDay: Math.max(3, Number(S.settings.goal) || 4), exams: S.exams }) : {};
    if (r.moved) { S.tasks = r.tasks; save(); setTimeout(() => toast(`${r.moved} unfinished task${r.moved === 1 ? '' : 's'} from earlier moved to ${r.later ? 'today and the next days, a few a day' : 'today'}. No stress: do what you can.`), 1500); }
    const active = new Set([...Object.keys(S.activity), ...Object.keys(S.focusLog), ...S.results.map(r => r.date)]);
    const f = Logic2.autoFreeze(active, S.freeze.frozen, todayStr(), S.freeze.tokens);
    if (f.used) { Object.assign(S.freeze, { frozen: f.frozen.slice(-60), tokens: f.tokens }); save(); setTimeout(() => toast('🧊 A streak freeze saved your streak for yesterday.'), 2500); }
  };
  newDay();
  let dayNow = todayStr();
  setInterval(() => { if (todayStr() === dayNow) return; dayNow = todayStr(); newDay(); if (['home', 'planner'].includes(current) && !document.querySelector('.overlay, #view input:focus, #view textarea:focus')) render(); }, 60000);

  // ---------- Streak freeze and XP ----------
  const earnFreeze = () => {
    const s = streakDays(), weeks = Math.floor(s / 7);
    if (weeks > (S.freeze.earned || 0)) {
      S.freeze.earned = weeks;
      if (S.freeze.tokens < 2) { S.freeze.tokens++; toast(`🧊 ${s} days in a row! You earned a streak freeze: if you miss one day, your streak is kept.`); }
      save();
    } else S.freeze.earned = weeks; // a new, shorter streak earns again from its first week
  };
  const xpNow = () => Logic2.xp({ actions: Object.values(S.activity).reduce((a, b) => a + b, 0), blocks: Object.values(S.focusLog).reduce((a, b) => a + b, 0),
    scores: S.results.length, badges: (S.badges || []).length, bonus: S.bonusXp });
  const BONUS = ['Brain bonus! +25 XP for showing up.', 'Lucky card! +25 XP.', 'Surprise! +25 XP for keeping going.', 'Mystery bonus: +25 XP. Nice one.'];
  // eslint-disable-next-line no-global-assign
  const baseLog = logActivity;
  logActivity = function () {
    const before = xpNow().level;
    baseLog();
    if (Math.random() < 0.06) { S.bonusXp += 25; save(); toast('✨ ' + BONUS[Math.floor(Math.random() * BONUS.length)]); }
    if (xpNow().level > before) setTimeout(() => toast(`⭐ Level ${xpNow().level}! Keep it up.`), 600);
    earnFreeze();
  };
  slots.home = [...(slots.home || []), () => {
    const l = xpNow();
    return `<div class="card"><div class="big-num">⭐ Level ${l.level}</div>${l.total} XP · ${l.next - l.total} to the next level
      <span class="bar"><span style="width:${l.pct}%" class="good"></span></span>
      <p class="muted" style="margin:6px 0 0">🧊 Streak freezes: ${S.freeze.tokens} of 2 (earn one every 7 days in a row).</p></div>`;
  }];

  // ---------- Mixed practice (interleaving) ----------
  slots.practice = [...(slots.practice || []), () => `<div class="card row"><span class="grow">🔀 <b>Mixed practice</b>: short questions from different topics, mixed together. Mixing makes you pick the right method, which is what exams test. Uses the question bank (no AI).</span>
    <button class="btn small" data-act="mix-go">Mix my ${esc(S.settings.subject)} topics</button></div>
    <label class="row"><input type="checkbox" data-act-change="set" name="qTimer" ${S.settings.qTimer ? 'checked' : ''}> ⏱️ Time each question (about 1 minute per mark at GCSE, 1.2 at A-level)</label>`];
  actions['mix-go'] = () => {
    const s = S.settings, weak = new Set(Logic.weakTopics(S.results).filter(r => r.subject === s.subject).slice(0, 6).map(r => r.topic.toLowerCase()));
    const pool = Logic.unseenFirst(allBank().filter(q => q.subject === s.subject && q.level === s.level && Number(q.marks) <= 6), S.seen);
    const byTopic = {};
    pool.forEach(q => { (byTopic[q.topic] ||= []).push(q); });
    // Weak topics first, then one question per topic in turn, so no two in a row share a topic.
    const topics = Object.keys(byTopic).sort((a, b) => weak.has(b.toLowerCase()) - weak.has(a.toLowerCase()));
    const qs = [];
    for (let round = 0; qs.length < 8 && round < 3; round++) topics.forEach(t => { if (qs.length < 8 && byTopic[t][round]) qs.push(byTopic[t][round]); });
    if (qs.length < 3) { toast(`Not enough ${s.subject} questions in the bank to mix. Try another subject, or use the form below.`); return; }
    S.seen = [...new Set([...S.seen, ...qs.map(q => q.id)])].slice(-2000); save();
    Object.assign(practiceUI, { topic: 'Mixed', ctx: { subject: s.subject, level: s.level, board: s.board, topic: 'Mixed' }, data: { questions: qs }, html: '', mockEnd: 0 });
    render(); $('#practice-out')?.scrollIntoView({ behavior: 'smooth' });
  };

  // ---------- Time each question ----------
  const qt = {};
  hooks.render.push(() => {
    if (!S.settings.qTimer || !['practice', 'library', 'mock'].includes(current)) return;
    $$('[data-src][data-i]').forEach(card => {
      if (card.querySelector('.qtimer')) return;
      const head = card.querySelector('.row'); const marks = Number((card.querySelector('.tag')?.textContent.match(/\d+/) || [0])[0]);
      if (!head || !marks) return;
      const q = qList(card.dataset.src)[card.dataset.i], mins = extraTime(Logic.mockMinutes(marks, q?.level || S.settings.level)); // the question's own level, and the student's extra time
      const key = card.dataset.src + card.dataset.i + (q?.id || ''); // a new question must not take over the old one's time
      head.insertAdjacentHTML('beforeend', `<button class="btn ghost small qtimer" data-act="qt-go" data-k="${key}" data-mins="${mins}">⏱️ ${mins} min</button>`);
      if (qt[key]) qtDraw(key);
    });
  });
  const qtDraw = key => {
    const b = document.querySelector(`.qtimer[data-k="${key}"]`); if (!b || !qt[key]) return;
    const left = Math.round((qt[key].end - Date.now()) / 1000);
    b.textContent = left >= 0 ? `⏱️ ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}` : `⏱️ ${Math.ceil(-left / 60)} min over`;
    b.classList.toggle('over', left < 0);
  };
  actions['qt-go'] = el => {
    const k = el.dataset.k;
    if (qt[k]) { delete qt[k]; el.textContent = `⏱️ ${el.dataset.mins} min`; el.classList.remove('over'); return; }
    qt[k] = { end: Date.now() + Number(el.dataset.mins) * 60000 }; qtDraw(k);
  };
  setInterval(() => Object.keys(qt).forEach(qtDraw), 1000);

  // ---------- Confidence before answering (multiple choice, learn mode) ----------
  const conf = { sure: [] };
  hooks.render.push(() => {
    if (current !== 'mcq' || mcqUI.phase !== 'test') return;
    if (conf.qs !== mcqUI.qs) { conf.qs = mcqUI.qs; conf.sure = []; } // a new test, not a redraw of question 1 (that lost its rating)
    const opts = view.querySelector('.mcq-opt')?.parentElement;
    if (!opts || mcqUI.picks[mcqUI.i] != null && mcqUI.mode === 'learn') return;
    const v = conf.sure[mcqUI.i];
    opts.insertAdjacentHTML('beforebegin', `<div class="row conf-row"><span class="muted">How sure are you?</span>
      <button class="btn ghost small ${v === true ? 'on' : ''}" data-act="conf" data-v="1" aria-pressed="${v === true}">😎 Sure</button>
      <button class="btn ghost small ${v === false ? 'on' : ''}" data-act="conf" data-v="0" aria-pressed="${v === false}">🤔 Guessing</button></div>`);
  });
  actions.conf = el => { conf.sure[mcqUI.i] = el.dataset.v === '1'; render(); };
  const baseFinish = actions['mcq-finish'];
  actions['mcq-finish'] = el => {
    const m = mcqUI, wasTest = m.phase === 'test';
    baseFinish(el);
    if (!wasTest || m.phase !== 'done' || m.again) return; // the second time round the answers are known
    const rated = m.qs.map((q, i) => ({ sure: m.picks[i] == null ? undefined : conf.sure[i], right: m.picks[i] === q.answer })).filter(x => x.sure !== undefined);
    if (rated.length) { S.confidence = [...S.confidence, ...rated.map(x => ({ ...x, date: todayStr() }))].slice(-400); save(); render(); }
  };

  // ---------- Mistake notebook ----------
  hooks.render.push(() => {
    if (current !== 'mcq' || mcqUI.phase !== 'done') return;
    const m = mcqUI;
    const box = view.querySelector('.card h2')?.parentElement;
    const rated = m.qs.map((q, i) => ({ sure: m.picks[i] == null ? undefined : conf.sure[i], right: m.picks[i] === q.answer })).filter(x => x.sure !== undefined);
    if (box && rated.length && !box.querySelector('.calib')) {
      const c = Logic2.calibration(rated);
      box.insertAdjacentHTML('beforeend', `<p class="calib">😎 When you felt sure you were right <b>${c.sure ?? '–'}%</b> of the time. 🤔 When guessing: <b>${c.unsure ?? '–'}%</b>.
        ${c.sure !== null && c.sure < 70 ? 'You were sure but wrong quite often: slow down and check the question.' : c.unsure !== null && c.unsure > 60 ? 'You know more than you think. Trust yourself a bit more.' : ''}</p>`);
    }
    $$('.card.bad-box').forEach((card, n) => {
      if (card.querySelector('.why-sel')) return;
      const wrong = m.qs.map((q, i) => i).filter(i => m.picks[i] !== m.qs[i].answer)[n];
      if (wrong === undefined) return;
      const q = m.qs[wrong], saved = S.mistakes.find(x => x.question === q.question);
      card.insertAdjacentHTML('beforeend', `<label class="row why-sel">Why did I get it wrong? <select data-act-change="why" data-i="${wrong}" style="width:auto">
        <option value="">Pick one</option>${opts(Object.entries(Logic2.MISTAKES), saved?.why || '')}</select></label>`);
    });
  });
  changeActions.why = el => {
    const q = mcqUI.qs[Number(el.dataset.i)];
    S.mistakes = S.mistakes.filter(x => x.question !== q.question);
    if (el.value) S.mistakes.unshift({ id: uid(), date: todayStr(), subject: mcqUI.ctx.subject, topic: q.topic || mcqUI.ctx.topic || '', question: q.question, why: el.value });
    S.mistakes = S.mistakes.slice(0, 300); save(); toast('Saved to your mistake notebook (My progress).');
  };
  const TIPS = { slip: 'Slips: re-read your answer once before moving on, and underline key numbers.', gap: 'Knowledge gaps: make flashcards for these topics, or use Explain.',
    read: 'Misreading: underline the command word and key words before answering.', time: 'Timing: practise with "Time each question" on.', technique: 'Technique: plan with the Essay planner, and check what the command word wants.' };

  // ---------- Past papers, predicted grades, mistakes, confidence: My progress ----------
  const spark = pts => {
    if (pts.length < 2) return '';
    const w = 160, h = 40, xs = pts.map((p, i) => [(i / (pts.length - 1)) * w, h - (p / 100) * h]);
    return `<svg width="${w}" height="${h}" role="img" aria-label="Trend: ${pts.join(', ')} percent"><polyline fill="none" stroke="var(--accent)" stroke-width="3" points="${xs.map(p => p.join(',')).join(' ')}"/></svg>`;
  };
  const ragFor = subject => {
    const lists = Object.entries(S.checklist || {}).filter(([k]) => k.split('|')[0] === subject).flatMap(([, v]) => v);
    return lists.length ? { total: lists.length, green: lists.filter(t => t.rag === 'g').length, amber: lists.filter(t => t.rag === 'a').length } : null;
  };
  slots.progress = [...(slots.progress || []), () => {
    const subjects = [...new Set([...S.results.map(r => r.subject), ...S.mocks.map(m => m.subject), ...S.pastPapers.map(p => p.subject)])].filter(Boolean);
    const preds = subjects.map(sub => {
      const papers = S.pastPapers.filter(p => p.subject === sub).map(p => ({ pct: p.pct, date: p.date }));
      const pct = Logic2.predicted({ mocks: [...papers, ...S.mocks.filter(m => m.subject === sub)], results: S.results.filter(r => r.subject === sub), rag: ragFor(sub) });
      const lv = S.pastPapers.find(p => p.subject === sub)?.level || S.mocks.find(m => m.subject === sub)?.level || S.settings.level;
      return pct === null ? '' : `<div class="task"><span class="grow"><b>${esc(sub)}</b></span>${pctTag(pct)} ${gradeTag(pct, lv)}</div>`;
    }).join('');
    const c = Logic2.calibration(S.confidence.slice(-100)), ms = Logic2.mistakeSummary(S.mistakes);
    const bySub = {};
    S.pastPapers.forEach(p => (bySub[p.subject] ||= []).push(p));
    return `${preds ? `<div class="card"><h2 style="margin-top:0">Predicted grades</h2>${preds}
        <p class="muted" style="margin-bottom:0">From your past papers and mock exams (count most), recent scores and green checklist topics. An estimate, not a promise: it changes as you revise.</p></div>` : ''}
      <details class="card"><summary><b>📄 Past paper tracker</b> (${S.pastPapers.length})</summary>
        <form id="pp-form" class="row" style="margin-top:10px">
          <div class="grow"><label>Paper</label><input name="name" required placeholder="e.g. AQA June 2024 Paper 1"></div>
          <div><label>Subject</label><select name="subject">${opts(SUBJECTS.map(x => [x, x]), S.settings.subject)}</select></div>
          <div><label>Level</label><select name="level">${opts(LEVELS, S.settings.level)}</select></div>
          <div style="width:90px"><label>Score</label><input name="got" type="number" min="0" required></div>
          <div style="width:90px"><label>Out of</label><input name="max" type="number" min="1" required></div>
          <div><label>Date</label><input name="date" type="date" value="${todayStr()}"></div>
          <button class="btn" type="submit">Add</button></form>
        ${Object.entries(bySub).map(([sub, ps]) => `<h3>${esc(sub)} ${spark(ps.slice().sort((a, b) => a.date.localeCompare(b.date)).map(p => p.pct))}</h3>
          ${ps.slice().sort((a, b) => b.date.localeCompare(a.date)).map(p => `<div class="task"><span class="grow">${esc(p.name)} <span class="muted">· ${esc(p.date)}</span></span>
            <span class="tag">${p.got} / ${p.max}</span>${pctTag(p.pct)} ${gradeTag(p.pct, p.level)}<button class="btn ghost small" data-act="pp-del" data-id="${p.id}" aria-label="Delete">✕</button></div>`).join('')}`).join('')}
        <p class="muted">Download past papers free from your exam board's website, do them timed, mark with the mark scheme, then add the score here.</p></details>
      <details class="card"><summary><b>📓 Mistake notebook</b> (${S.mistakes.length})</summary>
        ${ms.length ? `<p>Most common: <b>${esc(Logic2.MISTAKES[ms[0][0]])}</b> (${ms[0][1]}). ${esc(TIPS[ms[0][0]] || '')}</p>
          <p class="muted">${ms.map(([k, n]) => `${esc(Logic2.MISTAKES[k])}: ${n}`).join(' · ')}</p>
          ${S.mistakes.slice(0, 15).map(x => `<div class="task"><span class="grow">${esc(x.question.length > 110 ? x.question.slice(0, 107) + '…' : x.question)} <span class="muted">· ${esc(x.topic || x.subject)}</span></span>
            <span class="tag">${esc(Logic2.MISTAKES[x.why])}</span><button class="btn ghost small" data-act="mk-del" data-id="${x.id}" aria-label="Delete">✕</button></div>`).join('')}`
        : '<p class="muted">Marks you lose in marked answers are sorted here by kind. After a multiple-choice test, pick why you got each wrong answer wrong. Patterns show here.</p>'}</details>
      ${c.n >= 5 ? `<div class="card"><b>😎 Confidence check</b> (last ${c.n} rated answers): right <b>${c.sure ?? '–'}%</b> when sure, <b>${c.unsure ?? '–'}%</b> when guessing.</div>` : ''}`;
  }];
  view.addEventListener('submit', e => {
    if (e.target.id !== 'pp-form') return;
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.target)), got = Number(d.got), max = Number(d.max);
    if (got > max) { toast('The score is more than the total.'); return; }
    if (d.date > todayStr()) { toast('That date is in the future. Check the year.'); return; }
    const pct = Math.round((got / max) * 100);
    S.pastPapers.unshift({ id: uid(), name: d.name.trim(), subject: d.subject, level: d.level, got, max, pct, date: d.date || todayStr() });
    record(d.subject, 'Past paper', pct, 'paper'); toast(`Saved: ${pct}%`); render();
  }, true);
  actions['pp-del'] = el => {
    const p = S.pastPapers.find(x => x.id === el.dataset.id), at = p ? S.results.findLastIndex(r => r.kind === 'paper' && r.subject === p.subject && r.pct === p.pct) : -1;
    S.pastPapers = S.pastPapers.filter(x => x !== p); if (at >= 0) S.results = S.results.filter((_, i) => i !== at); // a score typed wrong must not stay in the averages
    save(); render();
  };
  actions['mk-del'] = el => { S.mistakes = S.mistakes.filter(p => p.id !== el.dataset.id); save(); render(); };

  // ---------- Time blindness: guess how long, then see how long it took ----------
  const tt = { start: 0, est: 0, what: '' };
  slots.focus = [...(slots.focus || []), () => {
    const r = Logic2.estimateRatio(S.timeLog);
    return `<div class="card stack"><h3 style="margin:0">⌛ How long will it really take?</h3>
      ${tt.start ? `<p>Doing: <b>${esc(tt.what || 'a task')}</b>. You guessed <b>${tt.est} min</b>. Started at ${new Date(tt.start).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}.</p>
        <div class="row"><button class="btn" data-act="tt-done">✔ Done</button><button class="btn ghost small" data-act="tt-cancel">Cancel</button></div>`
      : `<div class="row"><div class="grow"><input id="tt-what" placeholder="Task, e.g. 10 maths questions"></div>
        <label>My guess <input id="tt-est" type="number" min="1" max="300" value="20" style="width:80px"> min</label><button class="btn small" data-act="tt-go">Start</button></div>`}
      ${r ? `<p class="muted" style="margin:0">On average things take you <b>${r}×</b> your guess${r > 1.2 ? ': plan extra time.' : r < 0.8 ? ': you are quicker than you think!' : ': good guessing.'}</p>` : '<p class="muted" style="margin:0">Guessing and checking helps with time blindness.</p>'}</div>`;
  }];
  Object.assign(actions, {
    'tt-go': () => { Object.assign(tt, { start: Date.now(), est: Math.max(1, Math.min(300, Math.round(Number($('#tt-est').value)) || 20)), what: $('#tt-what').value.trim() }); render(); },
    'tt-cancel': () => { tt.start = 0; render(); },
    'tt-done': () => {
      const actual = Math.max(1, Math.round((Date.now() - tt.start) / 60000));
      if (actual > 600) { tt.start = 0; toast('That was started too long ago to count. Start it again next time.'); render(); return; } // the app was left open overnight
      S.timeLog = [...S.timeLog, { est: tt.est, actual, date: todayStr() }].slice(-50); tt.start = 0; save(); logActivity();
      toast(`Took ${actual} min (you guessed ${tt.est}).`); render();
    },
  });

  // ---------- Read aloud with each word highlighted ----------
  const baseSpeak = speak;
  // eslint-disable-next-line no-global-assign
  speak = function (text, onEnd) {
    const bar = $('#karaoke');
    if (!S.settings.karaoke || !text || text.length < 2) { bar?.remove(); return baseSpeak(text, onEnd); }
    const said = Logic.speakable(text).replace(/_{3,}/g, ' blank ');
    let el = bar;
    if (!el) { el = document.createElement('div'); el.id = 'karaoke'; el.setAttribute('aria-hidden', 'true'); document.body.append(el); }
    const spans = [], parts = said.split(/(\s+)/);
    let pos = 0;
    el.innerHTML = '<button class="btn ghost small kara-x" title="Stop">✕</button><div class="kara-text"></div>';
    const box = el.querySelector('.kara-text');
    parts.forEach(p => { const s = document.createElement('span'); s.textContent = p; s.dataset.at = pos; pos += p.length; box.append(s); if (p.trim()) spans.push(s); });
    el.querySelector('.kara-x').onclick = () => { if ($('[data-act=listen-stop]')) actions['listen-stop'](); actions['lesson-stop']?.(); speechSynthesis.cancel(); el.remove(); };
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(said);
    u.rate = S.settings.voiceRate;
    const v = speechSynthesis.getVoices().find(x => x.lang === 'en-GB'); if (v) u.voice = v;
    u.onboundary = e => {
      if (e.name && e.name !== 'word') return;
      const hit = spans.filter(s => Number(s.dataset.at) <= e.charIndex).pop();
      spans.forEach(s => s.classList.toggle('now', s === hit));
      hit?.scrollIntoView({ block: 'nearest' });
    };
    // Stopped on purpose, or something else is read now: what came next (the lesson's next part, the next card) must not start and talk over it.
    u.onend = u.onerror = e => { if (u.ended) return; u.ended = true; if (speak.now === u) el.remove(); if (!['canceled', 'interrupted'].includes(e?.error)) onEnd?.(); };
    speak.now = u; // also keeps it in memory: Chrome may forget it, and then onend never comes
    speechSynthesis.speak(u);
  };

  // ---------- Reading styles: bold word starts or coloured syllables ----------
  const SKIP = 'script, style, textarea, input, select, option, code, pre, .katex, svg, button, .rs, #karaoke, .no-rs';
  function styleText(root) {
    const mode = S.settings.readStyle;
    if (mode === 'off' || !root || root.nodeType !== 1 || root.closest(SKIP)) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => /[a-z]{2}/i.test(n.data) && !n.parentElement.closest(SKIP) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT });
    const nodes = []; while (walker.nextNode()) nodes.push(walker.currentNode);
    for (const n of nodes) {
      const wrap = document.createElement('span'); wrap.className = /\S{28,}/.test(n.data) ? 'rs long-word' : 'rs'; // one word in many parts must still break
      n.data.split(/(\s+|[^\sA-Za-z']+)/).forEach(w => {
        if (!/^[A-Za-z']{2,}$/.test(w)) { wrap.append(w); return; }
        if (mode === 'bold') { const [a, b] = Logic2.boldStart(w); const s = document.createElement('b'); s.textContent = a; wrap.append(s, b); }
        else Logic2.syllables(w).forEach((p, i) => { const s = document.createElement('span'); s.className = i % 2 ? 'syl2' : 'syl1'; s.textContent = p; wrap.append(s); });
      });
      n.replaceWith(wrap);
    }
  }
  hooks.render.push(() => styleText(view));
  new MutationObserver(ms => { if (S.settings.readStyle === 'off') return; for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1 && !n.classList.contains('rs')) styleText(n); })
    .observe(view, { childList: true, subtree: true });
  slots.settings = [...slots.settings, () => `<div class="card stack"><h2 style="margin-top:0">Reading help</h2>
    <div><label>Reading style</label><select data-act-change="set" name="readStyle">${opts([['off', 'Normal'], ['bold', 'Bold the start of each word'], ['syll', 'Colour the syllables']], S.settings.readStyle)}</select></div>
    <label><input type="checkbox" data-act-change="set" name="karaoke" ${S.settings.karaoke ? 'checked' : ''}> Show the words, highlighted one by one, while reading aloud</label>
    <label><input type="checkbox" data-act-change="set" name="autoMove" ${S.settings.autoMove ? 'checked' : ''}> Move unfinished planner tasks from past days to today</label>
    <p class="muted" style="margin:0">Screen mask (🔦 in the sidebar or Alt+M): dims everything except a strip around your mouse.</p></div>`];

  // ---------- "I'm overwhelmed" and screen mask buttons ----------
  const tools = $('.side-tools');
  tools?.insertAdjacentHTML('afterbegin', `<button id="calm-btn" class="btn ghost small" title="I'm overwhelmed: show just one small step" aria-label="I'm overwhelmed">🫧</button>
    <button id="mask-btn" class="btn ghost small" title="Screen mask (Alt+M)" aria-label="Screen mask" aria-pressed="false">🔦</button>`);
  function calm() {
    const next = S.tasks.find(t => !t.done && (!t.day || t.day <= todayStr())) || S.tasks.find(t => !t.done);
    const due = S.decks.reduce((n, d) => n + d.cards.filter(c => Logic.isDue(c)).length, 0);
    const step = next ? `Just this: <b>${esc(next.text)}</b>.<br>Only for 5 minutes. You can stop after that.` : due ? `Just this: review <b>5 flashcards</b>. That's all.` : 'Just this: write down <b>one thing</b> you remember from your last lesson.';
    const o = document.createElement('div'); o.id = 'calm'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', 'One small step');
    o.innerHTML = `<div class="calm-box"><div class="breathe" aria-hidden="true"></div><p class="calm-say">Breathe in… and out. You don't have to do everything.</p>
      <p style="font-size:1.3em">${step}</p>
      <div class="row" style="justify-content:center"><button class="btn big" data-calm="go">▶ Start 5 minutes</button><button class="btn ghost" data-calm="x">Close</button></div></div>`;
    document.body.append(o);
    o.addEventListener('click', e => {
      const k = e.target.dataset.calm; if (!k) return;
      o.remove();
      if (k === 'go') {
        if (next) timer.intention = next.text;
        go('focus');
        if (timer.phase === 'work' && timer.left < timer.total) { if (!timer.running) timerToggle(); return; } // a block is under way: carry on with it
        if (timer.running) timerToggle();
        timerReset('work'); timer.total = timer.left = 300; timerToggle(); render();
      }
    });
    o.querySelector('[data-calm=go]').focus();
  }
  $('#calm-btn')?.addEventListener('click', calm);
  const mask = { on: false };
  function setMask(on) {
    mask.on = on; $('#mask-btn')?.setAttribute('aria-pressed', on);
    $$('.mask').forEach(m => m.remove());
    if (on) document.body.insertAdjacentHTML('beforeend', '<div class="mask mask-top"></div><div class="mask mask-bot"></div>');
  }
  $('#mask-btn')?.addEventListener('click', () => setMask(!mask.on));
  document.addEventListener('mousemove', e => {
    if (!mask.on) return;
    const band = Math.max(70, S.settings.size * 4);
    $('.mask-top').style.height = Math.max(0, e.clientY - band / 2) + 'px';
    $('.mask-bot').style.top = (e.clientY + band / 2) + 'px';
  }, { passive: true });
  hooks.key.push(e => {
    if (e.altKey && e.key.toLowerCase() === 'm') { setMask(!mask.on); return true; }
    // Escape = the box's own close button, so a rest break restarts the clock and the phone link is switched off.
    if (e.key === 'Escape' && $('#calm')) { const b = $('#calm').querySelector('[data-r],[data-q],[data-n=x],[data-calm=x],[data-w=x],[data-s=x],[data-m=x]'); if (b) b.click(); else $('#calm').remove(); return true; }
    return false;
  });
})();
