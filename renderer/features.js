/* global Logic, Graph, SUBJECTS, LEVELS, BOARDS, FORMULAS */
'use strict';
// Added in version 1.4: mock exams and grades, topic checklist, mind maps, listening flashcards, daily warm-up,
// formula sheets, essay planner, keyboard moves for flashcards, study buddy, badges and themes, one sentence at a time,
// voice typing, idle nudge, weekly summary, exam revision plans and PDF reports.
// Uses the helpers and state in app.js (loaded first).

// ---------- Estimated grades ----------
const gradeTag = (pct, level) => `<span class="tag" title="An estimate from typical grade boundaries. Real boundaries change every year.">≈ grade ${esc(Logic.grade(pct, level))}</span>`;
const gradeUI = { got: '', max: '', level: '' };
function gradeCalc() {
  const g = gradeUI, lv = g.level || state.settings.level, pct = Number(g.max) > 0 ? (Number(g.got) / Number(g.max)) * 100 : null;
  return `<details class="card" ${g.open ? 'open' : ''}><summary><b>🎓 Turn a mark into a grade</b></summary>
    <div class="row" style="margin-top:10px"><label>My mark <input type="number" min="0" data-act-change="grade-calc" name="got" value="${esc(g.got)}" style="width:100px"></label>
      <label>Out of <input type="number" min="1" data-act-change="grade-calc" name="max" value="${esc(g.max)}" style="width:100px"></label>
      <label>Level <select data-act-change="grade-calc" name="level">${opts(LEVELS, lv)}</select></label>
      ${pct !== null && pct >= 0 && pct <= 100 ? `<span class="big-num" style="font-size:1.4em">${Math.round(pct)}% ≈ grade ${esc(Logic.grade(pct, lv))}</span>` : pct !== null ? '<span class="bad-text">The mark must be between 0 and the total.</span>' : ''}</div>
    <p class="muted">An estimate using typical grade boundaries. Real boundaries change every year and for every paper: check your board's published boundaries.</p></details>`;
}

// ---------- Mock exams: multiple choice + written questions, timed, with a grade at the end ----------
const mockUI = { phase: 'setup', mcqs: [], written: [], picks: [], answers: [], ends: 0, ctx: null, mins: 45, topic: '', saved: false };
views.mock = () => {
  const m = mockUI;
  if (m.ready) { const begin = m.ready; m.ready = null; if (m.phase !== 'test') begin(); }
  if (m.phase === 'test') return mockTestView();
  if (m.phase === 'done') return mockDoneView();
  return `<h1>Mock exam</h1>
    <p class="lead">A timed paper like the real exam: multiple choice, then written questions. You mark the written answers with the mark scheme and get an estimated grade.</p>
    <form id="mock-form" class="card stack">${ctxFields()}
      <div><label>Topics (optional: leave empty for the whole course)</label><input name="topic" value="${esc(m.topic)}" placeholder="e.g. Elasticity, market failure"></div>
      <label>Length <select name="mins" style="width:auto">${opts([[20, '20 minutes'], [45, '45 minutes'], [90, '90 minutes']], Number(m.mins))}</select></label>
      <button class="btn" type="submit">Start mock exam</button>
      <p class="muted">Built-in questions come first (works offline). If there are not enough, the AI writes more. Type your answers in the boxes, or write on paper.</p></form>
    ${state.mocks.length ? `<div class="card"><h3 style="margin-top:0">Past mock exams</h3>${state.mocks.slice(0, 12).map(x => `<div class="task">
      <span class="grow">${esc(x.date)} · ${esc(x.subject)}${x.topic ? ` · ${esc(x.topic)}` : ''}</span>${pctTag(x.pct)}<span class="tag">≈ grade ${esc(x.grade)}</span></div>`).join('')}</div>` : ''}`;
};
async function mockStart(d, btn) {
  const from = current;
  const mins = Number(d.mins) || 45, target = Math.max(8, Math.round(mins / (d.level === 'alevel' ? 1.2 : 1)));
  const ctx = { subject: d.subject, level: d.level, board: d.board, topic: d.topic.trim() };
  const mcqs = Logic.spread(Logic2.wrongFirst(Logic.unseenFirst(Logic.mcqMatch(mcqPool(), ctx), state.mcqSeen), state.mcqWrong, todayStr(), target * 0.25), ctx.topic, Math.round(target * 0.25));
  const maxMarks = mins <= 20 ? 9 : 25;
  // Written questions: unseen first, added until the paper's marks are reached. Copies, so marks from before don't show.
  const pick = (list, left) => {
    const out = [];
    for (const q of list) { if (left <= 0) break; if (Number(q.marks) <= left) { out.push({ ...q, got: undefined }); left -= Number(q.marks); } }
    return out;
  };
  const inBank = Logic.unseenFirst(Logic.bankMatch(allBank(), { ...ctx, maxMarks }), state.seen), had = new Set(state.seen);
  const fresh = inBank.filter(q => !had.has(q.id) && likePaper(ctx, maxMarks)(q));
  let written = pick(Logic.spread(fresh, ctx.topic, fresh.length), target - mcqs.length);
  if (Logic.isMaths(ctx.subject)) { const left = target - mcqs.length - written.reduce((n, q) => n + Number(q.marks), 0); if (left > target * 0.3) written = [...written, ...pick(Logic.spread(freshQs(ctx, maxMarks), ctx.topic, 99), left)]; }
  const gap = () => target - mcqs.length - written.reduce((n, q) => n + Number(q.marks), 0), short = gap();
  if (short > target * 0.3 && (navigator.onLine || state.settings.provider === 'ollama')) {
    try {
      written = [...written, ...pick(await writeQuestions(ctx, Math.min(6, Math.ceil(short / 6)), Math.min(maxMarks, short), 'mixed', btn, written), short)];
    } catch (e) { if (e.cancelled) return; if (!mcqs.length && !written.length && !inBank.length) { toast(e.message); return; } }
  }
  written = [...written, ...pick(inBank.filter(q => !written.some(w => w.id === q.id)), gap())]; // questions done before only fill what is left
  if (!mcqs.length && !written.length) { toast('No questions found for this subject and level. Try leaving the topic empty.'); return; }
  written.sort((a, b) => a.marks - b.marks);
  startTest(mockUI, from, 'Your mock exam', () => Object.assign(mockUI, { phase: 'test', mcqs: mcqs.map(q => Logic.shuffleOptions(q)), written, picks: [], answers: [], ctx, mins, saved: false, ends: Date.now() + mins * 60000 }));
}
const mockMarks = () => mockUI.mcqs.length + mockUI.written.reduce((n, q) => n + Number(q.marks), 0);
function mockTestView() {
  const m = mockUI;
  return `<h1>Mock exam <span class="muted" style="font-size:.6em">${esc(m.ctx.subject)} · ${mockMarks()} marks · ${m.mins} minutes</span></h1>
    <div class="card warn-box row mock-bar"><b class="grow">⏱️ <span id="mockx-clock">${mcqClockOf(m.ends)}</span> left</b>
      <button class="btn small" data-act="mockx-finish">I've finished: mark it</button></div>
    ${window.paperTop(m.written)}
    ${m.mcqs.length ? `<h2>Section A: multiple choice (${m.mcqs.length} marks)</h2>${m.mcqs.map((q, i) => `<div class="card stack">
      <b>A${i + 1}.</b>${q.data ? `<div class="mcq-data">${esc(q.data)}</div>` : ''}${figureBox(q)}<p class="q-text" style="margin:0">${esc(q.question)}</p>
      <div class="stack">${q.options.map((o, j) => `<button class="mcq-opt ${m.picks[i] === j ? 'picked' : ''}" data-act="mockx-pick" data-i="${i}" data-j="${j}" aria-pressed="${m.picks[i] === j}"><b>${LETTERS[j]}</b> <span>${esc(o)}</span></button>`).join('')}</div></div>`).join('')}` : ''}
    ${m.written.length ? `<h2>Section B: written questions</h2>${m.written.map((q, i) => `<div class="card stack">${window.qInfo(q)}
      <div class="row"><b class="grow">B${i + 1}.</b><span class="tag">${esc(q.marks)} mark${Number(q.marks) === 1 ? '' : 's'}</span></div>
      ${caseHtml(q, m.written[i - 1])}${figureBox(q)}<p class="q-text" style="margin:0">${esc(q.question)}</p>${cmdTip(q.question)}
      <textarea class="mockx-ans" data-i="${i}" rows="${Math.min(14, 3 + Number(q.marks))}" placeholder="Your answer (or write it on paper)">${esc(m.answers[i] || '')}</textarea>
      <div class="row"><button type="button" class="btn ghost small" data-act="dictate" data-target='.mockx-ans[data-i="${i}"]'>🎤 Speak</button></div></div>`).join('')}` : ''}
    <div class="row"><button class="btn big" data-act="mockx-finish">I've finished: mark it</button><button class="btn ghost" data-act="mockx-quit">Give up</button></div>`;
}
const mcqClockOf = ends => { const left = Math.max(0, Math.round((ends - Date.now()) / 1000)); return `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`; };
setInterval(() => {
  if (mockUI.phase !== 'test') return;
  if (Date.now() >= mockUI.ends) { chime(); notify('Time is up! ⏱️', 'Pens down. Now mark your mock exam.'); mockFinish(true); return; }
  const c = $('#mockx-clock'); if (c) c.textContent = mcqClockOf(mockUI.ends);
}, 1000);
function mockFinish(timeUp) {
  const m = mockUI;
  if (!timeUp && Date.now() < m.ends && !confirm('Finish the mock exam now and mark it?')) return;
  state.mcqSeen = [...new Set([...m.mcqs.map(q => q.id), ...state.mcqSeen])].slice(0, 2000);
  state.seen = [...new Set([...state.seen, ...m.written.map(q => q.id)])].slice(-2000);
  mcqNote(m.mcqs, m.picks);
  save(); m.phase = 'done';
  if (current === 'mock') { render(); view.scrollTop = 0; }
  mockScored();
}
function mockScore() {
  const m = mockUI, mcqRight = m.mcqs.filter((q, i) => m.picks[i] === q.answer).length;
  const marked = m.written.filter(q => q.got !== undefined), got = mcqRight + marked.reduce((n, q) => n + q.got, 0);
  return { mcqRight, marked: marked.length, got, max: mockMarks(), done: marked.length === m.written.length };
}
function mockTotal() {
  const s = mockScore(), m = mockUI, pct = s.max ? (s.got / s.max) * 100 : 0;
  return `<h2 style="margin:0">${s.done ? `${s.got} / ${s.max} ${pctTag(Math.round(pct))} ${gradeTag(pct, m.ctx.level)}` : 'Mark your written answers below'}</h2>
    <p>Multiple choice: <b>${s.mcqRight} / ${m.mcqs.length}</b>.${m.written.length ? ` Written questions marked: <b>${s.marked} of ${m.written.length}</b>.` : ''}</p>
    ${s.done ? `<p>${pct >= 70 ? 'Excellent work.' : pct >= 50 ? 'Good effort. Look at what you missed below.' : 'Keep going: read the mark schemes below, then try the hard questions again.'}</p>` : '<p class="muted">Be honest, like a real examiner: tick only what your answer clearly says.</p>'}`;
}
// Called after each written answer is marked: updates the total and saves the result once everything is marked.
function mockScored() {
  const s = mockScore(), m = mockUI, el = $('#mockx-total');
  if (el) el.innerHTML = mockTotal();
  if (!s.done || m.saved) return;
  const pct = s.max ? Math.round((s.got / s.max) * 100) : 0;
  m.saved = true;
  state.mocks = [{ date: todayStr(), subject: m.ctx.subject, level: m.ctx.level, topic: m.ctx.topic, pct, grade: Logic.grade(pct, m.ctx.level) }, ...state.mocks].slice(0, 50);
  record(m.ctx.subject, m.ctx.topic || 'Mock exam', pct, 'mock');
  toast(`Mock exam: ${pct}%, about grade ${Logic.grade(pct, m.ctx.level)}. Saved to My progress.`);
  if (current === 'mock') render();
}
function mockDoneView() {
  const m = mockUI;
  return `<h1>Mock exam: results</h1>
    <div class="card" id="mockx-total">${mockTotal()}</div>
    <div class="row"><button class="btn ghost" data-act="mockx-new">New mock exam</button></div>
    ${m.written.length ? `<h2>Section B: mark your answers</h2>${m.written.map((q, i) => `<div class="card" data-src="mock" data-i="${i}">
      <div class="row"><h3 class="grow" style="margin:0">B${i + 1} <span class="muted" style="font-weight:normal">· ${esc(q.topic)}</span></h3><span class="tag">${esc(q.marks)} marks</span></div>
      <p class="q-text" style="margin-top:8px">${esc(q.question)}</p>
      <div class="case"><b>Your answer:</b> <span style="white-space:pre-wrap">${esc(m.answers[i] || '(written on paper)')}</span></div>
      <div class="self">${q.got !== undefined ? `<div class="card"><b>${q.got} / ${esc(q.marks)}</b> saved.</div>` : selfMarkBox(q)}</div>
      <details style="margin-top:8px"><summary>Show mark scheme</summary>${schemeHtml(q)}</details>
      ${q.model_answer ? `<details><summary>Show model answer</summary>${answerHtml(q)}</details>` : ''}
      ${m.answers[i] ? '<button class="btn ghost small" data-act="mockx-ai">✍️ Get this answer AI-marked instead</button>' : ''}</div>`).join('')}` : ''}
    ${m.mcqs.length ? `<h2>Section A: multiple choice</h2>${m.mcqs.map((q, i) => { const p = m.picks[i], ok = p === q.answer; return `<div class="card ${ok ? '' : 'bad-box'}">
      <b>${ok ? '✅' : '❌'} A${i + 1}. ${esc(q.question)}</b>${q.data ? `<div class="mcq-data">${esc(q.data)}</div>` : ''}
      <p>Your answer: <b>${p == null ? 'none' : `${LETTERS[p]} ${esc(q.options[p])}`}</b>${ok ? '' : `<br>Right answer: <b>${LETTERS[q.answer]} ${esc(q.options[q.answer])}</b>`}</p>
      <p class="muted">${esc(q.why)}</p></div>`; }).join('')}` : ''}`;
}
Object.assign(actions, {
  'mockx-pick': el => {
    const i = Number(el.dataset.i), j = Number(el.dataset.j);
    mockUI.picks[i] = j;
    el.parentElement.querySelectorAll('.mcq-opt').forEach((b, k) => { b.classList.toggle('picked', k === j); b.setAttribute('aria-pressed', String(k === j)); });
  },
  'mockx-finish': () => mockFinish(false),
  'mockx-quit': () => { if (confirm('Stop this mock exam? Your answers will be lost.')) { mockUI.phase = 'setup'; render(); } },
  'mockx-new': () => { if (!mockUI.saved && !confirm('This mock exam is not marked yet, so its score is not saved. Start a new one anyway?')) return; mockUI.phase = 'setup'; render(); },
  'mockx-ai': el => {
    const i = Number(el.closest('[data-src]').dataset.i), typed = mockUI.answers[i] || '';
    actions['q-mark'](el);
    const box = $('#mark-form [name=typed]'); if (box) { box.value = typed; markerUI.typed = typed; } // into the box: a redraw reads the form back
  },
});
view.addEventListener('input', e => {
  if (e.target.classList.contains('mockx-ans')) mockUI.answers[e.target.dataset.i] = e.target.value;
  if (e.target.classList.contains('essay-box')) essayUI.boxes[e.target.name] = e.target.value;
  if (e.target.classList.contains('warm-ans')) warmUI.answer = e.target.value;
});

// ---------- Daily 5-minute warm-up: 3 flashcards, 1 multiple-choice question, 1 short question ----------
const warmUI = { steps: [], i: 0, flipped: false, pick: null, short: [], answer: '' };
function warmCard() {
  const done = state.warmups[todayStr()];
  return `<div class="card"><h3 style="margin-top:0">🌅 5-minute warm-up</h3>
    <p class="muted" style="margin-bottom:8px">3 flashcards, 1 multiple-choice question and 1 short question. A quick way to get started.</p>
    ${done ? '<p style="margin:0 0 8px">✅ Done today. Nice!</p>' : ''}<button class="btn small" data-act="warm-start">${done ? 'Do another' : 'Start warm-up'}</button></div>`;
}
function warmStart() {
  const s = state.settings;
  const due = state.decks.flatMap(d => d.cards.filter(c => Logic.isDue(c)).map(c => ({ deck: d.id, card: c })));
  const pool = due.length ? due : state.decks.flatMap(d => d.cards.filter(c => !c.susp).map(c => ({ deck: d.id, card: c })));
  const cards = Logic.shuffle(pool).slice(0, 3).map(x => ({ type: 'card', ...x, review: due.length > 0 }));
  const mcq = Logic2.wrongFirst(Logic.unseenFirst(Logic.mcqMatch(mcqPool(), { subject: s.subject, level: s.level, topic: '' }), state.mcqSeen), state.mcqWrong, todayStr(), 1)[0];
  // The shortest question there is (1-4 marks if possible), unseen first.
  const short = Logic.unseenFirst(Logic.bankMatch(allBank(), { subject: s.subject, level: s.level, topic: '', maxMarks: 40 }), state.seen)
    .sort((a, b) => Math.max(4, a.marks) - Math.max(4, b.marks))[0];
  warmUI.short = short ? [{ ...short, got: undefined }] : [];
  warmUI.steps = [...cards, mcq && { type: 'mcq', q: Logic.shuffleOptions(mcq) }, short && { type: 'short' }].filter(Boolean);
  if (!warmUI.steps.length) { toast(`Make some flashcards first, or pick a subject with built-in questions (now: ${s.subject}).`); return; }
  Object.assign(warmUI, { i: 0, flipped: false, pick: null, answer: '' });
  go('warmup');
}
views.warmup = () => {
  const w = warmUI, step = w.steps[w.i], n = w.steps.length;
  if (!n) return '<h1>🌅 Warm-up</h1><div class="card"><p>Three cards, one multiple choice and one short question to get going.</p><button class="btn" data-act="warm-start">Start</button></div>'; // opened from a link or the Back button
  const head = `<h1>🌅 Warm-up <span class="muted" style="font-size:.6em">Step ${Math.min(w.i + 1, n)} of ${n}</span></h1>
    <span class="bar" style="margin-bottom:16px"><span style="width:${(w.i / n) * 100}%" class="good"></span></span>`;
  if (!step) {
    if (!state.warmups[todayStr()]) { state.warmups[todayStr()] = 1; logActivity(); }
    return `${head}<div class="card good-box"><h2 style="margin-top:0">Warm-up done! 🎉</h2><p>Your brain is switched on. Now is a great time for a focus block.</p>
      <div class="row"><button class="btn" data-act="go" data-view="focus">⏱️ Start a focus block</button><button class="btn ghost" data-act="go" data-view="home">Home</button></div></div>`;
  }
  const next = `<button class="btn" data-act="warm-next">Next →</button>`;
  if (step.type === 'card') {
    const [q, a] = cardSides(step.card);
    return `${head}<div class="card flash" data-act="warm-flip"><div>${w.flipped ? `<div class="muted">${esc(q)}</div><div class="back" style="margin-top:12px">${esc(a)}</div>` : `<div>${esc(q)}</div>`}</div></div>
      <div class="row">${w.flipped ? `<button class="btn bad" data-act="warm-grade" data-g="again">1 · Didn't know</button>
        <button class="btn ghost" data-act="warm-grade" data-g="hard">2 · Hard</button><button class="btn good" data-act="warm-grade" data-g="good">3 · Knew it</button>`
        : '<button class="btn" data-act="warm-flip">Show answer</button>'}<button class="btn ghost small" data-act="speak">🔊 Read aloud</button></div>`;
  }
  if (step.type === 'mcq') {
    const q = step.q, shown = w.pick != null;
    return `${head}<div class="card stack">${q.data ? `<div class="mcq-data">${esc(q.data)}</div>` : ''}${figureBox(q)}
      <p style="font-size:1.1em"><b>${esc(q.question)}</b></p>
      <div class="stack">${q.options.map((o, j) => `<button class="mcq-opt ${shown ? (j === q.answer ? 'right' : j === w.pick ? 'wrong' : '') : ''}" data-act="warm-pick" data-j="${j}" ${shown ? 'disabled' : ''}><b>${LETTERS[j]}</b> <span>${esc(o)}</span></button>`).join('')}</div>
      ${shown ? `<div class="card ${w.pick === q.answer ? 'good-box' : 'bad-box'}"><b>${w.pick === q.answer ? '✅ Correct' : `❌ The answer is ${LETTERS[q.answer]}`}</b><p>${esc(q.why)}</p></div><div class="row">${next}</div>` : ''}</div>`;
  }
  const q = w.short[0];
  return `${head}<div class="card stack" data-src="warm" data-i="0">
    <div class="row"><b class="grow">Short question · ${esc(q.topic)}</b><span class="tag">${esc(q.marks)} mark${Number(q.marks) === 1 ? '' : 's'}</span></div>
    ${caseHtml(q)}${figureBox(q)}<p class="q-text" style="margin:0">${esc(q.question)}</p>
    <textarea class="warm-ans" rows="3" placeholder="Your answer">${esc(w.answer)}</textarea>
    <div class="row"><button class="btn small" data-act="q-self">✔ Check with the mark scheme</button>${next}</div><div class="self"></div></div>`;
};
Object.assign(actions, {
  'warm-start': () => warmStart(),
  'warm-flip': () => { warmUI.flipped = !warmUI.flipped; render(); },
  'warm-grade': el => {
    const step = warmUI.steps[warmUI.i], deck = state.decks.find(d => d.id === step.deck);
    if (step.review && deck) deck.cards = deck.cards.map(c => (c.id === step.card.id ? gradeAway(c, el.dataset.g) : c));
    logActivity(); actions['warm-next']();
  },
  'warm-pick': el => {
    const step = warmUI.steps[warmUI.i]; warmUI.pick = Number(el.dataset.j);
    state.mcqSeen = [...new Set([step.q.id, ...state.mcqSeen])].slice(0, 2000); mcqNote([step.q], [warmUI.pick]); logActivity(); render();
  },
  'warm-next': () => {
    if (warmUI.steps[warmUI.i]?.type === 'short') state.seen = [...new Set([...state.seen, warmUI.short[0].id])].slice(-2000);
    Object.assign(warmUI, { i: warmUI.i + 1, flipped: false, pick: null }); save(); render();
  },
});

// The keys written on the warm-up's buttons.
hooks.key.push(e => {
  const step = warmUI.steps[warmUI.i];
  if (current !== 'warmup' || step?.type !== 'card' || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('.overlay, #tour, #calm, #quick') || /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return false;
  const g = warmUI.flipped && { 1: 'again', 2: 'hard', 3: 'good' }[e.key];
  if (g) { actions['warm-grade']({ dataset: { g } }); return true; }
  if (e.code !== 'Space' || view.contains(document.activeElement) && document.activeElement.closest('button')) return false;
  e.preventDefault(); actions['warm-flip'](); return true;
});

// ---------- Topic checklist (red / amber / green) ----------
const ckKey = (s = state.settings) => `${s.subject}|${s.level}|${s.board}`;
const RAG = { r: 'Red: not confident', a: 'Amber: getting there', g: 'Green: confident' };
const bankTopics = (subject, level) => [...new Set([...((window.TOPIC_LIST?.[subject] || {})[level === 'alevel' ? 'alevel' : 'gcse'] || []),
  ...[...allBank(), ...mcqPool()].filter(q => q.subject === subject && q.level === level).map(q => String(q.topic).trim()).filter(Boolean)])];
function addTopics(key, names) {
  const list = state.checklist[key] ||= [], have = new Set(list.map(t => t.t.toLowerCase()));
  let n = 0;
  for (const t of names.map(x => String(x).trim().slice(0, 80)).filter(Boolean)) if (!have.has(t.toLowerCase())) { list.push({ t, rag: '' }); have.add(t.toLowerCase()); n++; }
  save(); return n;
}
views.checklist = () => {
  const s = state.settings, list = state.checklist[ckKey()] || [];
  const scores = Object.fromEntries(Logic.weakTopics(state.results).filter(r => r.subject === s.subject).map(r => [r.topic.toLowerCase(), r.avg]));
  const count = c => list.filter(t => t.rag === c).length;
  return `<h1>Topic checklist</h1>
    <p class="lead">Rate every topic in your course red, amber or green. Revise the reds first. Your exam revision plan starts with your red topics.</p>
    <div class="card row">
      <label>Subject <select data-act-change="ck-ctx" name="subject">${opts(SUBJECTS.map(x => [x, x]), s.subject)}</select></label>
      <label>Level <select data-act-change="ck-ctx" name="level">${opts(LEVELS, s.level)}</select></label>
      <label>Exam board <select data-act-change="ck-ctx" name="board">${opts(BOARDS.map(b => [b.id, b.name]), s.board)}</select></label></div>
    ${list.length ? `<div class="card"><p><b>${count('g')} green · ${count('a')} amber · ${count('r')} red</b> · ${list.length - count('g') - count('a') - count('r')} not rated yet</p>
      <span class="bar rag-bar"><span style="width:${(count('g') / list.length) * 100}%" class="good"></span><span style="width:${(count('a') / list.length) * 100}%" class="warn"></span><span style="width:${(count('r') / list.length) * 100}%" class="bad"></span></span>
      ${list.map((t, i) => `<div class="task"><span class="grow">${esc(t.t)} ${scores[t.t.toLowerCase()] !== undefined ? pctTag(scores[t.t.toLowerCase()]) : ''}</span>
        <span class="rag-set" role="group" aria-label="How confident are you?">${Object.entries(RAG).map(([c, name]) => `<button class="rag rag-${c} ${t.rag === c ? 'on' : ''}" data-act="ck-rag" data-i="${i}" data-c="${c}" aria-pressed="${t.rag === c}" title="${name}" aria-label="${esc(t.t)}: ${name}">${{ r: 'R', a: 'A', g: 'G' }[c]}</button>`).join('')}</span>
        <button class="btn ghost small" data-act="weak-go" data-to="explain" data-subject="${esc(s.subject)}" data-topic="${esc(t.t)}" title="Explain this topic">💡</button>
        <button class="btn ghost small" data-act="weak-go" data-to="practice" data-subject="${esc(s.subject)}" data-topic="${esc(t.t)}" title="Practice questions">📝</button>
        <button class="btn ghost small" data-act="ck-del" data-i="${i}" aria-label="Remove ${esc(t.t)}">✕</button></div>`).join('')}</div>`
    : `<div class="card"><p>No topics yet for ${esc(s.subject)} (${esc(Logic.LEVEL_NAMES[s.level] || s.level)}, ${esc(s.board)}). Add them below.</p></div>`}
    <div class="card stack"><h3 style="margin-top:0">Add topics</h3>
      <div class="row"><button class="btn" data-act="ck-ai">✨ Get my exam board's topic list (AI)</button>
        <button class="btn ghost" data-act="ck-bank">Add the common topics list (offline)</button></div>
      <form id="ck-form" class="row"><div class="grow"><input name="t" required placeholder="Type a topic, e.g. Monopoly"></div><button class="btn ghost" type="submit">Add</button></form>
      <p class="muted">AI lists can be wrong or out of date: check them against your exam board's specification (free on their website).</p>
      ${list.length ? '<button class="link" data-act="ck-clear">Remove all topics</button>' : ''}</div>`;
};
Object.assign(actions, {
  'ck-rag': el => { const t = state.checklist[ckKey()]?.[el.dataset.i]; if (!t) { render(); return; } t.rag = t.rag === el.dataset.c ? '' : el.dataset.c; save(); render(); },
  'ck-del': el => { state.checklist[ckKey()]?.splice(Number(el.dataset.i), 1); save(); render(); },
  'ck-clear': () => { if (confirm('Remove every topic from this checklist?')) { state.checklist[ckKey()] = []; save(); render(); /* empty, not gone: sync would bring a missing list back */ } },
  'ck-bank': () => { const s = state.settings, n = addTopics(ckKey(), bankTopics(s.subject, s.level)); render(); toast(n ? `Added ${n} topics.` : 'No new topics for this subject.'); },
  'ck-ai': async el => {
    const s = state.settings, key = ckKey(); // the subject can be changed while the AI writes
    try {
      const r = await askAI(Logic.PROMPTS.checklist(s.subject, s.level, s.board), { btn: el, cache: true });
      const n = addTopics(key, (r.topics || []).map(str)); if (current === 'checklist') render(); toast(n ? `Added ${n} topics. Check them against your specification.` : 'No new topics found.');
    } catch (e) { toast(e.message); }
  },
});
Object.assign(changeActions, {
  'ck-ctx': el => { state.settings[el.name] = el.value; save(); render(); },
  'grade-calc': el => { gradeUI[el.name] = el.value; gradeUI.open = true; render(); },
});
// Topics for a revision plan: red, then weak scores, then amber, then not rated, then topics from the bank.
function planTopics(subject) {
  const level = state.settings.level, seen = new Set(), out = [];
  const add = t => { const k = String(t).toLowerCase(); if (t && !seen.has(k)) { seen.add(k); out.push(t); } };
  const ck = Object.entries(state.checklist).filter(([k]) => k.startsWith(`${subject}|${level}|`)).flatMap(([, l]) => l);
  ck.filter(t => t.rag === 'r').forEach(t => add(t.t));
  Logic.weakTopics(state.results).filter(r => r.subject === subject && r.avg < 70 && !Logic.GENERIC_TOPIC.test(r.topic)).forEach(r => add(r.topic));
  ck.filter(t => t.rag === 'a').forEach(t => add(t.t));
  ck.filter(t => !t.rag).forEach(t => add(t.t));
  if (!ck.length) bankTopics(subject, level).forEach(add);
  return out;
}
const redTopics = () => Object.entries(state.checklist).flatMap(([k, l]) => l.filter(t => t.rag === 'r').map(t => ({ subject: k.split('|')[0], topic: t.t })));

// ---------- Exam revision plans ----------
// Adds planner tasks, leaving out ones already planned for that day (the button pressed twice). Returns how many were new.
function addTasks(list) {
  const have = new Set(state.tasks.map(t => `${t.day}|${t.text}`)), fresh = list.filter(t => !have.has(`${t.day}|${t.text}`));
  state.tasks.push(...fresh.map(t => ({ id: uid(), done: false, ...t }))); save();
  return fresh.length;
}
actions['exam-plan'] = el => {
  const e = state.exams.find(x => x.id === el.dataset.id); if (!e) { render(); return; } // deleted on another device
  const plan = Logic.examPlan(e, planTopics(e.subject), todayStr());
  if (!plan.length) { toast('The exam is too soon for a plan. Do a mock exam instead.'); return; }
  const topics = planTopics(e.subject).length;
  if (!confirm(`Add ${plan.length} revision tasks for ${e.subject}, one a day until ${dayName(plan[plan.length - 1].day)}?${topics ? '' : '\n\nTip: add topics in the Topic checklist first, so each day has a topic.'}\nYou can delete any task you don't want.`)) return;
  const n = addTasks(plan); render(); toast(n ? `Added ${n} tasks. See them in the week view.` : 'This plan is already in your planner.');
};

// ---------- Formula sheets ----------
const fUI = { subject: '', level: '' };
const formulaSheet = (sub, lv) => FORMULAS[`${sub}|${lv === 'igcse' ? 'gcse' : lv}`] || null;
views.formulas = () => {
  const s = state.settings, sub = fUI.subject || s.subject, lv = fUI.level || s.level, sheet = formulaSheet(sub, lv);
  const has = [...new Set(Object.keys(FORMULAS).map(k => k.split('|')[0]))];
  return `<h1>Formula sheets</h1>
    <p class="lead">The formulas you need, in one place. Turn them into flashcards to learn them.</p>
    <div class="card row"><label>Subject <select data-act-change="f-ctx" name="subject">${opts(SUBJECTS.map(x => [x, x]), sub)}</select></label>
      <label>Level <select data-act-change="f-ctx" name="level">${opts(LEVELS, lv)}</select></label></div>
    ${sheet ? `<div id="formula-sheet">${sheet.map(sec => `<div class="card"><div class="row"><h2 class="grow" style="margin:0">${esc(sec.h)}</h2>${speakBtn}</div>
        ${sec.items.map(([name, tex]) => `<div class="task formula-row"><span class="grow">${esc(name)}</span><span class="formula">\\(\\displaystyle ${esc(tex)}\\)</span></div>`).join('')}</div>`).join('')}</div>
      <div class="row"><button class="btn" data-act="f-cards">🃏 Make flashcards from this sheet</button><button class="btn ghost" data-act="f-pdf">🖨️ Save as PDF</button></div>
      <p class="muted">Exam boards differ a little. Check your own board's formula or equation sheet to see which formulas you are given and which you must learn.</p>`
    : `<div class="card"><p>No formula sheet for ${esc(sub)} (${esc(Logic.LEVEL_NAMES[lv] || lv)}) yet.</p><p class="muted">Sheets so far: ${esc(has.join(', '))}.</p></div>`}`;
};
Object.assign(changeActions, { 'f-ctx': el => { fUI[el.name] = el.value; render(); } });
Object.assign(actions, {
  'f-cards': () => {
    const s = state.settings, sub = fUI.subject || s.subject, lv = fUI.level || s.level, name = `Formulas: ${sub} (${Logic.LEVEL_NAMES[lv] || lv})`;
    if (state.decks.some(d => d.name === name)) { toast(`You already have the deck "${name}".`); return; }
    state.decks.push({ id: uid(), name, subject: sub, cards: formulaSheet(sub, lv).flatMap(sec => sec.items.map(([n, tex]) => ({ id: uid(), front: `Formula: ${n}`, back: `\\(${tex}\\)`, box: 1 }))) });
    save(); toast(`Deck "${name}" made. Find it in Flashcards.`);
  },
  'f-pdf': () => {
    const s = state.settings, sub = fUI.subject || s.subject, lv = fUI.level || s.level, box = $('#formula-sheet').cloneNode(true);
    box.querySelectorAll('button').forEach(b => b.remove());
    savePdf(`Formula sheet: ${sub} (${Logic.LEVEL_NAMES[lv] || lv})`, box.innerHTML, `FocusRevise formulas - ${sub}.pdf`);
  },
});
// Save HTML as a PDF (main process lays it out with JavaScript off).
function savePdf(title, body, file) {
  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${esc(title)}</title><link rel="stylesheet" href="vendor/katex/katex.min.css">
    <style>body{font-family:Verdana,sans-serif;font-size:10.5pt;color:#222;line-height:1.5} h1{color:#2F6FB0;font-size:18pt} h2{font-size:13pt;margin:16px 0 6px}
    .card{border:1px solid #ccc;border-radius:8px;padding:8px 14px;margin-bottom:10px;break-inside:avoid} .task,.row{display:flex;gap:12px;align-items:center;justify-content:space-between;padding:3px 0}
    table{border-collapse:collapse;width:100%} td,th{border:1px solid #ccc;padding:4px 8px;text-align:left;vertical-align:top} th{background:#EEF4FB}
    .muted{color:#555;font-size:9pt} .tag{border:1px solid #bbb;border-radius:10px;padding:0 6px;font-size:9pt} .r{color:#B03A2E} .a{color:#8A6D00} .g{color:#2E7D4F}</style></head>
    <body><h1>${esc(title)}</h1>${body}<p class="muted">Made with FocusRevise on ${esc(new Date().toLocaleDateString('en-GB'))}.</p></body></html>`;
  window.api.savePdf(html, file).then(r => { if (r.ok) { if (!r.print) toast('PDF saved and opened.'); } else if (r.error) toast(`Could not save the PDF: ${r.error}`); });
}

// The practice questions on screen as a paper to print: one after another, no answer lines (students write on their own lined paper). The mark scheme is a separate file.
function paperHtml(qs, ctx, answers) {
  const marks = qs.reduce((n, q) => n + (Number(q.marks) || 0), 0), many = n => `${n} mark${Number(n) === 1 ? '' : 's'}`;
  const chapters = [...new Set(qs.flatMap(q => { const c = Logic2.chapters(q).list; return c.length ? c : [String(q.topic || '').trim()]; }).filter(Boolean))];
  const css = `<style>.q{margin:0 0 24px;break-inside:avoid}.t{white-space:pre-line;margin:6px 0;line-height:1.7}.katex-base:has(.mfrac){margin:7px 0}.end{text-align:right;font-weight:bold;margin:8px 0}.graph-box{break-inside:avoid;margin:8px 0}.graph{display:block;width:100%;max-width:420px;height:auto}.case{border:1px solid #999;padding:8px 12px;margin:6px 0}.case-text{white-space:pre-line;margin:6px 0}.case table{border-collapse:collapse;margin:6px 0}.case td,.case th{border:1px solid #999;padding:4px 10px;text-align:left}.top td{height:26px}h3{margin:0;font-size:11.5pt;break-after:avoid}</style>`;
  const q1 = (q, i) => answers
    ? `<div class="q"><h3>Question ${i + 1} (${many(q.marks)})</h3>${schemeHtml(q)}${q.model_answer ? `<b>Model answer</b>${answerHtml(q)}` : ''}</div>`
    : `<div class="q"><h3>Question ${i + 1}</h3>${q.case_study && q.case_study === qs[i - 1]?.case_study ? '<p><i>Use the same case study as the question before.</i></p>' : caseHtml(q)}${figureBox(q)}<div class="t">${esc(q.question)}</div><div class="end">(Total for Question ${i + 1}: ${many(q.marks)})</div></div>`;
  const box = document.createElement('div');
  box.innerHTML = css + (answers ? '' : `<table class="top"><tr><td>Name:</td><td>Date:</td></tr><tr><td>Time: ${extraTime(Logic.mockMinutes(marks, ctx.level))} minutes</td><td>Mark: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;/ ${marks}</td></tr></table>
    <p>Answer all ${qs.length} questions on your own lined paper. Write the question number next to each answer. Show your working. Marks are in brackets.</p>`) + `<p class="muted">Chapters: ${chapters.map(esc).join(' · ')}</p>` + qs.map(q1).join('');
  renderMath(box, true);
  return box.innerHTML;
}
Object.assign(actions, {
  // The test paper was done on paper: its questions and mark scheme go into bulk marking, so only photos of the answers are needed.
  'paper-mark': () => {
    const qs = practiceUI.data?.questions || [], M = markerUI; if (!qs.length) return;
    if (M.busy) { toast('Still marking the last set. Try again when it is done.'); return; }
    if ((M.ba.trim() || M.baImg.length) && !confirm('Bulk marking already has answers in it. Clear them and mark this paper?')) return;
    const num = (q, i, body) => `Question ${i + 1} (${q.marks} mark${Number(q.marks) === 1 ? '' : 's'})\n${body}`;
    Object.assign(M, { bulk: true, ctx: practiceUI.ctx, paper: qs.map(q => q.topic), ba: '', bqImg: [], baImg: [], bsImg: [], bhtml: '',
      bq: qs.map((q, i) => num(q, i, [q.case_study, q.graph && `Graph shown: ${JSON.stringify(q.graph).slice(0, 700)}`, q.question].filter(Boolean).join('\n'))).join('\n\n'),
      bs: qs.map((q, i) => num(q, i, (q.mark_scheme || []).join('\n'))).join('\n\n') });
    go('marker');
    toast('The questions and mark scheme are in. Now add photos of your answers, then press "Mark them all".');
  },
  'paper-save': el => {
    const qs = practiceUI.data?.questions || []; if (!qs.length) return;
    const answers = !!el.dataset.answers, ctx = { subject: qs[0].subject, level: qs[0].level }, name = `${ctx.subject} (${Logic.LEVEL_NAMES[ctx.level] || ctx.level})`;
    savePdf(`${answers ? 'Mark scheme' : 'Practice test paper'}: ${name}`, paperHtml(qs, ctx, answers), `FocusRevise ${answers ? 'mark scheme' : 'test paper'} - ${ctx.subject} ${todayStr()}.pdf`);
  },
});

// ---------- Essay planner (PEEL) ----------
const essayUI = { question: '', marks: '', caseText: '', plan: null, shown: false, boxes: {} }; // boxes: what the student typed
const JUDGE = /\b(evaluate|assess|discuss|to what extent|justify|recommend|how far|consider whether|examine)\b/i;
const EVAL_TIPS = ['It depends on… (how big, how long, who is affected)', 'In the short run… but in the long run…', 'However, this assumes…', 'The most important factor is… because…', 'This is more likely if…'];
views.essay = () => `<h1>Essay planner</h1>
  <p class="lead">Plan a long answer before you write it: Point, Evidence, Explain, Link (PEEL), plus evaluation where the question needs a judgement.</p>
  <form id="essay-form" class="card stack">${ctxFields()}
    <div class="row"><div class="grow"><label>Question</label><textarea name="question" required rows="3" placeholder="e.g. Evaluate the impact of a minimum wage on unemployment.">${esc(essayUI.question)}</textarea></div>
      <div style="width:120px"><label>Marks</label><input name="marks" type="number" min="4" max="40" required value="${esc(essayUI.marks)}"></div></div>
    <div><label>Case study or extract (optional)</label><textarea name="caseText" rows="3">${esc(essayUI.caseText)}</textarea></div>
    <div class="row"><button class="btn" type="submit">✨ Plan it with AI</button><button class="btn ghost" type="button" data-act="essay-blank">Blank PEEL plan (no AI)</button></div></form>
  <div id="essay-out">${essayUI.shown ? essayFrame() : ''}</div>`;
const dropPlan = () => !Object.values(essayUI.boxes).some(x => String(x).trim()) || confirm('Start a new plan? What you typed in the boxes is cleared.');
function essayFrame() {
  const p = essayUI.plan || {}, marks = Number(essayUI.marks) || 12, q = essayUI.question;
  const n = marks <= 9 ? 2 : marks <= 16 ? 3 : 4;
  const paras = Array.isArray(p.paragraphs) && p.paragraphs.length ? p.paragraphs.slice(0, 5) : Array.from({ length: n }, () => ({}));
  const judge = JUDGE.test(q) || paras.some(x => str(x.evaluate));
  const box = (name, label, val, ph) => `<div><label>${label}</label><textarea class="essay-box" name="${name}" rows="2" placeholder="${esc(ph)}">${esc(essayUI.boxes[name] ?? str(val))}</textarea></div>`;
  return `<div class="card stack" id="essay-frame">
    ${cmdTip(q)}${p.command ? `<p><b>What the question wants:</b> ${esc(str(p.command))}</p>` : ''}
    <p class="muted">⏱️ ${esc(str(p.timing) || `About ${extraTime(Logic.mockMinutes(marks, state.settings.level))} minutes: spend the first few planning.`)}</p>
    ${box('intro', 'Introduction', p.intro, 'Define the key terms. Say what you will argue.')}
    ${paras.map((x, i) => `<div class="card step stack"><h3 style="margin:0">Paragraph ${i + 1}</h3>
      ${box(`p${i}`, 'P · Point', x.point, 'One clear point that answers the question')}
      ${box(`e${i}`, 'E · Evidence', x.evidence, 'A fact, example, figure or detail from the case study')}
      ${box(`x${i}`, 'E · Explain', x.explain, 'Because… which means… so…')}
      ${box(`l${i}`, 'L · Link', x.link, 'This shows that… (back to the question)')}
      ${judge ? box(`v${i}`, 'Evaluate', x.evaluate, 'However… it depends on…') : ''}</div>`).join('')}
    ${box('concl', judge ? 'Conclusion and judgement' : 'Conclusion', p.conclusion, judge ? 'Your overall answer, and the one thing it depends on most' : 'Sum up your answer in one or two sentences')}
    ${judge ? `<div class="case"><b>Ways to evaluate:</b>${list(EVAL_TIPS)}</div>` : ''}
    <div class="row"><button class="btn" data-act="essay-mark">✍️ Join my boxes into an answer and get it marked</button>${speakBtn}</div>
    <p class="muted">Write full sentences in the boxes, then press the button. Or use the plan to write the essay on paper.${essayUI.plan ? ' The AI plan is a starting point: change anything you disagree with.' : ''}</p></div>`;
}
Object.assign(actions, {
  'essay-blank': () => { if (!dropPlan()) return; const f = $('#essay-form'), d = readForm(f); Object.assign(essayUI, { question: d.question.trim(), marks: d.marks, caseText: d.caseText, plan: null, shown: true, boxes: {} }); render(); $('#essay-out')?.scrollIntoView({ behavior: 'smooth' }); },
  'essay-mark': () => {
    const v = name => ($(`#essay-frame [name="${name}"]`)?.value || '').trim();
    const n = $$('#essay-frame .step').length;
    const text = [v('intro'), ...Array.from({ length: n }, (_, i) => ['p', 'e', 'x', 'l', 'v'].map(k => v(k + i)).filter(Boolean).join(' ')), v('concl')].filter(Boolean).join('\n\n');
    if (text.split(/\s+/).length < 15) { toast('Write a bit more in the boxes first.'); return; }
    const marks = Number(essayUI.marks) || '';
    Object.assign(markerUI, { topic: '', question: essayUI.question, marks, qtype: marks >= 8 ? 'levels' : 'auto', bands: '', caseText: essayUI.caseText || '', scheme: '', typed: text, answer: [], diagramImg: [], caseImg: [], schemeImg: [], html: '', fromQ: null });
    go('marker');
  },
});
const $$ = sel => [...document.querySelectorAll(sel)];

// ---------- Mind maps ----------
actions.mindmap = async el => {
  const c = explainUI.ctx, r = explainUI.data, out = el.parentElement.querySelector('.mindmap-out');
  let spec;
  try { spec = await askAI(Logic.PROMPTS.mindmap(c.topic, c.subject, c.level, c.board), { btn: el, cache: true, light: true }); }
  catch (e) {
    if (e.cancelled) return;
    // No AI: build the map from the explanation already on screen.
    spec = { centre: r.title || c.topic, branches: [...(r.steps || []).slice(0, 5).map(s => ({ label: s.heading, children: [] })), { label: 'Key words', children: (r.key_terms || []).slice(0, 4).map(k => k.term) }] };
  }
  const svg = Graph.mindmap(spec);
  out.innerHTML = svg ? `<div class="graph-box">${svg}</div>` : '<p class="muted">Could not make a mind map for this topic.</p>';
  el.remove();
  keepExplain();
};

// ---------- Flashcards: listen hands-free, read aloud automatically, keyboard moves ----------
const listen = { on: false, token: 0 };
function listenStep() {
  if (!listen.on || !cardsUI.studying) return;
  const card = cardsUI.queue[0];
  if (!card) { listen.on = false; render(); return; }
  const my = ++listen.token, [q, a] = cardSides(card);
  cardsUI.flipped = false; render();
  const later = (ms, fn) => setTimeout(() => { if (listen.on && my === listen.token) fn(); }, ms);
  speak(q, () => later(3000, () => {
    cardsUI.flipped = true; render();
    speak(a, () => later(2000, () => { cardsUI.queue.shift(); logActivity(); listenStep(); }));
  }));
}
function listenStop() { listen.on = false; listen.token++; speechSynthesis.cancel(); }
Object.assign(actions, {
  listen: el => { actions.study({ dataset: { id: el.dataset.id, cram: '1' } }); listen.on = true; listenStep(); },
  'listen-stop': () => { listenStop(); render(); },
});
const studyExit = actions['study-exit'];
actions['study-exit'] = el => { listenStop(); studyExit(el); };
hooks.render.push(() => {
  if (current !== 'cards' || !cardsUI.studying) { if (listen.on) listenStop(); return; }
  if (!state.settings.cardSpeak || listen.on) return;
  const c = cardsUI.queue[0], k = c ? c.id + cardsUI.flipped : '';
  if (k && k !== cardsUI.spoken) { cardsUI.spoken = k; const [q, a] = cardSides(c); speak(cardsUI.flipped ? a : q); }
});
// Keyboard: Tab to a deck or card, arrows to move between them, Enter to study, Alt + arrows to move them.
hooks.key.push(e => {
  if (e.key === 'Escape' && listen.on) { listenStop(); render(); return true; }
  const el = document.activeElement;
  if (current !== 'cards' || cardsUI.studying || !el?.dataset) return false;
  const deckId = el.dataset.dragDeck, cardId = el.dataset.dragCard;
  if (!deckId && !cardId) return false;
  const items = $$(deckId ? '[data-drag-deck]' : `[data-drag-card][data-deck="${el.dataset.deck}"]`), at = items.indexOf(el);
  const arrows = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];
  if (!e.altKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
    e.preventDefault(); items[at + (e.key === 'ArrowUp' ? -1 : 1)]?.focus(); return true;
  }
  if (deckId && e.key === 'Enter') {
    e.preventDefault();
    const d = state.decks.find(x => x.id === deckId);
    if (d.cards.some(c => Logic.isDue(c))) actions.study({ dataset: { id: deckId } }); else toast('No cards due in this deck. Use "Practise all" to go through every card.');
    return true;
  }
  if (!e.altKey || !arrows.includes(e.key)) return false;
  e.preventDefault();
  const up = e.key === 'ArrowUp', down = e.key === 'ArrowDown';
  if (deckId) {
    if (!up && !down) return true;
    const order = $$('[data-drag-deck]').map(x => state.decks.find(d => d.id === x.dataset.dragDeck));
    const deck = order[at], target = up ? order[at - 1] : order[at + 1];
    if (!target) return true;
    deck.group = target.group || '';
    const rest = state.decks.filter(d => d !== deck); // down = straight after the next one, wherever that is in the full list
    state.decks = Logic.moveBefore(state.decks, deck, up ? target : rest[rest.indexOf(target) + 1]);
    save(); render(); $(`[data-drag-deck="${deckId}"]`)?.focus(); toast(`Moved "${deck.name}" ${up ? 'up' : 'down'}`);
    return true;
  }
  const from = state.decks.find(d => d.id === el.dataset.deck), card = from.cards.find(c => c.id === cardId);
  if (up || down) {
    const i = from.cards.indexOf(card), target = up ? from.cards[i - 1] : from.cards[i + 2] || null;
    if ((up && i === 0) || (down && i === from.cards.length - 1)) return true;
    from.cards = Logic.moveBefore(from.cards, card, target);
    cardsUI.open = from.id;
  } else {
    const di = state.decks.indexOf(from), to = state.decks[di + (e.key === 'ArrowLeft' ? -1 : 1)];
    if (!to) return true;
    moveCard(from.id, cardId, to.id, null); toast(`Card moved to "${to.name}"`);
  }
  save(); render(); $(`[data-drag-card="${cardId}"]`)?.focus();
  return true;
});

// ---------- Study buddy (body doubling) ----------
const BUDDY = {
  idle: ['Ready when you are. Press Start and I will work alongside you.'],
  work: ["I'm working on my notes too.", 'Still here, working with you.', "One thing at a time. You've got this.", 'Nice and steady.', 'Small steps count. Keep going.', "I'm reading my notes. You do your one thing."],
  break: ["Break time! I'm stretching. You too?", "Get some water. I'll wait here."],
};
function buddyLine() {
  if (!timer.running) return BUDDY.idle[0];
  if (timer.phase === 'work') {
    if (timer.left <= 60) return 'Nearly there: one more minute!';
    if (Math.abs(timer.left - timer.total / 2) < 30) return 'Halfway there! Doing great.';
  }
  const lines = BUDDY[timer.phase === 'work' ? 'work' : 'break'];
  return lines[Math.floor((timer.total - timer.left) / 150) % lines.length];
}
function buddyCard() {
  if (!state.settings.buddy) return '';
  return `<div class="card buddy row"><div class="buddy-face ${timer.running && timer.phase === 'work' ? 'working' : ''}" aria-hidden="true">🧑‍💻</div>
    <p class="grow" id="buddy-line" aria-live="polite" style="margin:0">${esc(buddyLine())}</p></div>`;
}
hooks.tick.push(() => {
  const el = $('#buddy-line');
  if (el && el.textContent !== buddyLine()) el.textContent = buddyLine();
  $('.buddy-face')?.classList.toggle('working', timer.running && timer.phase === 'work');
});

// ---------- Gentle nudge when the computer has not been used for a while in a focus block ----------
const idle = { last: Date.now(), nudged: false };
['mousemove', 'mousedown', 'keydown', 'wheel', 'touchstart'].forEach(ev => document.addEventListener(ev, () => { idle.last = Date.now(); idle.nudged = false; }, { passive: true }));
hooks.tick.push(() => {
  const mins = Number(state.settings.idleNudge) || 0;
  if (!mins || timer.phase !== 'work' || idle.nudged || Date.now() - idle.last < mins * 60000) return;
  idle.nudged = true;
  const msg = `Still with it? If your mind wandered, that's OK. Come back to: ${timer.intention || 'your one thing'}. (Working on paper? Ignore this.)`;
  toast(msg); notify('Gentle nudge 🙂', msg);
});

// ---------- Badges and unlockable themes ----------
function badgeStats() {
  const days = [...Object.keys(state.activity), ...Object.keys(state.focusLog), ...state.results.map(r => r.date)];
  const sum = o => Object.values(o).reduce((a, b) => a + (Number(b) || 0), 0);
  return { days: new Set(days).size, best: Logic.bestStreak(days), blocks: sum(state.focusLog), actions: sum(state.activity),
    mcq: state.results.filter(r => r.kind === 'mcq').length, marked: state.results.filter(r => r.kind === 'mark').length,
    mocks: state.mocks.length, warmups: Object.keys(state.warmups).length, green: Object.values(state.checklist).flat().filter(t => t.rag === 'g').length };
}
const earned = () => Logic.badges(badgeStats()).map(b => ({ ...b, got: b.got || state.badges.includes(b.id) }));
function badgeCard() {
  const all = earned(), got = all.filter(b => b.got).length;
  return `<details class="card" ${got ? '' : 'open'}><summary><b>🏅 Badges: ${got} of ${all.length}</b></summary>
    <div class="badges" style="margin-top:10px">${all.map(b => `<div class="badge-tile ${b.got ? 'got' : ''}" title="${esc(b.need)}"><span class="badge-icon" aria-hidden="true">${b.got ? b.icon : '🔒'}</span>
      <b>${esc(b.name)}</b><span class="muted">${esc(b.need)}${b.theme ? ` · unlocks the ${esc(THEMES[b.theme])} background` : ''}</span></div>`).join('')}</div></details>`;
}
const THEMES = { lavender: 'Lavender', sunset: 'Sunset', mint: 'Mint', night: 'Night sky' };
function tintOptions(sel) {
  const base = [['cream', 'Cream'], ['blue', 'Soft blue'], ['green', 'Soft green'], ['peach', 'Peach'], ['grey', 'Grey'], ['dark', 'Dark']];
  const all = earned();
  return opts(base, sel) + all.filter(b => b.theme).map(b => `<option value="${b.theme}" ${b.got ? '' : 'disabled'} ${b.theme === sel ? 'selected' : ''}>${esc(THEMES[b.theme])}${b.got ? '' : ` (${esc(b.need.toLowerCase())})`}</option>`).join('');
}
hooks.render.push(() => {
  const fresh = Logic.badges(badgeStats()).filter(b => b.got && !state.badges.includes(b.id));
  if (!fresh.length) return;
  state.badges.push(...fresh.map(b => b.id)); save();
  // The very first badge on an existing student's data could be several at once: show one message.
  toast(fresh.length === 1 ? `🏅 New badge: ${fresh[0].icon} ${fresh[0].name}${fresh[0].theme ? ` (new background unlocked: ${THEMES[fresh[0].theme]})` : ''}` : `🏅 You earned ${fresh.length} badges! See them in My progress.`);
});

// ---------- One sentence at a time ----------
const fr = { list: [], i: 0 };
function focusRead(text) {
  fr.list = Logic.sentences(text); fr.i = 0;
  if (fr.list.length) drawFocusRead();
}
function drawFocusRead() {
  let box = $('#focus-read');
  if (!box) {
    box = document.createElement('div'); box.id = 'focus-read'; box.className = 'overlay'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true');
    box.addEventListener('click', e => { const a = e.target.closest('[data-fr]')?.dataset.fr; if (a) frDo(a); else if (e.target === box) frDo('close'); });
    document.body.appendChild(box);
  }
  const last = fr.i === fr.list.length - 1;
  box.innerHTML = `<div class="card tour-card focus-read"><p class="muted">Sentence ${fr.i + 1} of ${fr.list.length}</p>
    <span class="bar"><span style="width:${((fr.i + 1) / fr.list.length) * 100}%" class="good"></span></span>
    <p class="fr-text" aria-live="polite">${esc(fr.list[fr.i])}</p>
    <div class="row"><button class="btn ghost" data-fr="back" ${fr.i ? '' : 'disabled'}>← Back</button><button class="btn" data-fr="next">${last ? 'Finish' : 'Next →'}</button>
      <button class="btn ghost small" data-fr="speak">🔊 Read aloud</button><div class="grow"></div><button class="link" data-fr="close">Close</button></div>
    <p class="muted" style="margin:8px 0 0">Keys: → or Space = next · ← = back · Esc = close</p></div>`;
  box.querySelector('[data-fr=next]').focus();
}
function frDo(a) {
  if (a === 'next' && fr.i < fr.list.length - 1) { fr.i++; drawFocusRead(); } else if (a === 'back' && fr.i) { fr.i--; drawFocusRead(); } else if (a === 'speak') speak(fr.list[fr.i]);
  else if (a === 'close' || a === 'next') { $('#focus-read')?.remove(); speechSynthesis.cancel(); }
}
hooks.key.push(e => {
  if (!$('#focus-read')) return false;
  const a = { ArrowRight: 'next', ' ': 'next', ArrowLeft: 'back', Escape: 'close' }[e.key];
  if (!a || (e.key === ' ' && document.activeElement?.matches('#focus-read button:not([data-fr=next])'))) return false; // Space on another button presses that button
  e.preventDefault(); frDo(a); return true;
});

// ---------- Voice typing (Groq's free speech-to-text) ----------
const mic = { rec: null, target: null };
// Not every phone records webm. Switches the microphone off again if it can't record at all.
function recorder(stream) {
  try {
    const mimeType = ['audio/webm', 'audio/mp4', 'audio/ogg'].find(t => MediaRecorder.isTypeSupported(t));
    return new MediaRecorder(stream, mimeType ? { mimeType } : {});
  } catch { stream.getTracks().forEach(t => t.stop()); toast('This device can\'t record sound here.'); return null; }
}
let lastField = null;
document.addEventListener('focusin', e => { if (e.target.matches('textarea, input:not([type]), input[type=text], input[type=search]') && e.target.id !== 'search') lastField = e.target; });
function micUI(on) { const b = $('#mic-btn'); if (b) { b.setAttribute('aria-pressed', String(on)); b.classList.toggle('recording', on); } $$('[data-act="dictate"]').forEach(x => x.classList.toggle('recording', on)); }
async function dictate(target) {
  if (mic.rec) { mic.rec.stop(); return; }
  if (mic.opening) return; // pressed twice while the microphone starts
  target = target || lastField;
  if (!target || !document.contains(target)) { toast('Click in a text box first, then press 🎤.'); return; }
  let stream; mic.opening = true;
  try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch { toast('No microphone found, or it was blocked.'); return; } finally { mic.opening = false; }
  const chunks = [], rec = recorder(stream); if (!rec) return;
  Object.assign(mic, { rec, target });
  rec.ondataavailable = e => chunks.push(e.data);
  rec.onstop = async () => {
    stream.getTracks().forEach(t => t.stop()); mic.rec = null; micUI(false);
    const blob = new Blob(chunks, { type: rec.mimeType || 'audio/webm' });
    if (blob.size < 1500) { toast("I didn't hear anything. Try again, a bit closer to the microphone."); return; }
    toast('Turning your speech into text…');
    const r = await window.speechToText(blob).catch(() => ({ ok: false, error: "That recording couldn't be read. Please try again." })); // voice.js: Groq online, or the on-device model
    if (!r.ok) { toast(r.error); return; }
    insertText(mic.target, r.text);
  };
  rec.start(); micUI(true); toast('🎤 Listening… press 🎤 again (or Esc) when you finish.');
  setTimeout(() => { if (mic.rec === rec) rec.stop(); }, 120000); // up to 2 minutes at a time
}
function insertText(el, text) {
  if (!text || !document.contains(el)) { toast(text ? 'The text box has gone: open the page again.' : "I couldn't make out any words. Try again."); return; }
  // Rich notes box (contenteditable): add the words at the end.
  if (el.isContentEditable) { el.focus(); getSelection().selectAllChildren(el); getSelection().collapseToEnd(); document.execCommand('insertText', false, ` ${text}`); toast('Added. Check it says what you meant.'); return; }
  const s = el.selectionStart ?? el.value.length, end = el.selectionEnd ?? s, before = el.value.slice(0, s);
  el.value = before + (before && !/\s$/.test(before) ? ' ' : '') + text + el.value.slice(end);
  el.dispatchEvent(new Event('input', { bubbles: true }));
  el.focus(); toast('Added. Check it says what you meant.');
}
actions.dictate = el => { const t = $(el.dataset.target); if (t) t.focus(); dictate(t); };
hooks.key.push(e => { if (e.key === 'Escape' && mic.rec) { mic.rec.stop(); return true; } return false; });

// ---------- Weekly summary and the report for a parent or teacher ----------
// The last 12 weeks, one square a day: darker = more done.
function heatCard() {
  const today = new Date(), back = (today.getDay() + 6) % 7 + 77, cells = [];
  for (let i = back; i >= 0; i--) {
    const d = new Date(today); d.setDate(d.getDate() - i);
    const k = d.toLocaleDateString('en-CA'), n = (state.activity[k] || 0) + (state.focusLog[k] || 0) * 3;
    cells.push([d, n, n ? Math.min(4, Math.ceil(n / 5)) : 0]);
  }
  const days = cells.filter(c => c[1]).length; if (!days) return '';
  return `<div class="card"><h2 style="margin-top:0">Last 12 weeks</h2><div class="heat" role="img" aria-label="${days} days revised in the last 12 weeks">${cells.map(([d, n, l]) =>
    `<span class="h${l}" title="${esc(d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }))}: ${n ? 'revised' : 'rest day'}"></span>`).join('')}</div>
    <p class="muted" style="margin:10px 0 0">${days} ${days === 1 ? 'day' : 'days'} revised. Darker squares are days you did more.</p></div>`;
}
function weekCard() {
  const w = Logic.weekSummary({ focusLog: state.focusLog, activity: state.activity, results: state.results, exams: state.exams, red: redTopics() }, todayStr());
  return `<div class="card"><div class="row"><h2 class="grow" style="margin:0">📅 Your last 7 days</h2>${speakBtn}</div>
    <div class="stats">
      <div><span>Days revised</span><b class="big-num">${w.activeDays} <small>of 7</small></b></div>
      <div><span>Focus blocks</span><b class="big-num">${w.blocks}</b><span>about ${focusMinutes(w.days)} minutes</span></div>
      <div><span>Things done</span><b class="big-num">${w.actions}</b><span>cards, answers, tasks</span></div>
      <div><span>Average score</span><b class="big-num">${w.avg === null ? '–' : w.avg + '%'}</b><span>${w.scores ? `from ${w.scores} ${w.scores === 1 ? 'score' : 'scores'}` : 'no scores yet'}</span></div></div>
    ${w.weak.length ? `<h3>Weakest topics</h3><div class="chips">${w.weak.map(t => `<button class="chip" data-act="weak-go" data-to="practice" data-subject="${esc(t.subject)}" data-topic="${esc(t.topic)}" title="Practise this">${subDot(t.subject)}${esc(t.topic)} ${pctTag(t.avg)}</button>`).join('')}</div>` : ''}
    <h3>Plan for the next 7 days</h3><ol class="plan-list">${w.plan.map(x => `<li>${esc(x)}</li>`).join('')}</ol>
    <button class="btn" data-act="week-plan">Add this plan to my planner</button>
    <details class="hint"><summary>📄 Report for a parent or teacher</summary><div class="row"><div class="grow"><input id="report-name" placeholder="Name on the report (optional)" aria-label="Name on the report"></div>
      <button class="btn ghost" data-act="report">Save as PDF</button></div></details></div>`;
}
actions['week-plan'] = () => {
  const w = Logic.weekSummary({ focusLog: state.focusLog, activity: state.activity, results: state.results, exams: state.exams, red: redTopics() }, todayStr());
  const n = addTasks(w.plan.map((text, i) => {
    const d = new Date(); d.setDate(d.getDate() + 1 + i);
    return { subject: w.planSubjects[i] || state.settings.subject, text, day: d.toLocaleDateString('en-CA') };
  }));
  toast(n ? `Added ${n} tasks, one a day from tomorrow. See them in the Planner.` : 'This plan is already in your planner.');
};
actions.report = () => {
  const name = ($('#report-name')?.value || '').trim().slice(0, 60);
  const days = [...Array(30)].map((_, i) => { const d = new Date(); d.setDate(d.getDate() - i); return d.toLocaleDateString('en-CA'); });
  const blocks = days.reduce((n, d) => n + (state.focusLog[d] || 0), 0), active = days.filter(d => state.focusLog[d] || state.activity[d]).length;
  const stats = badgeStats(), topics = Logic.weakTopics(state.results).slice(0, 30);
  const recent = state.results.filter(r => r.date >= days[29]);
  const rag = Object.entries(state.checklist).filter(([, l]) => l.length).map(([k, l]) => { const [s, lv, b] = k.split('|'); return `<tr><td>${esc(s)} (${esc(Logic.LEVEL_NAMES[lv] || lv)}, ${esc(b)})</td><td class="g">${l.filter(t => t.rag === 'g').length}</td><td class="a">${l.filter(t => t.rag === 'a').length}</td><td class="r">${l.filter(t => t.rag === 'r').length}</td><td>${l.filter(t => !t.rag).length}</td></tr>`; }).join('');
  const exams = state.exams.filter(e => Logic.daysUntil(e.date) >= 0).sort((a, b) => a.date.localeCompare(b.date));
  const body = `${name ? `<p><b>Student:</b> ${esc(name)}</p>` : ''}
    <h2>Last 30 days</h2><table><tr><th>Days revising</th><th>Focus blocks</th><th>Scores recorded</th><th>Current streak</th><th>Best streak</th></tr>
      <tr><td>${active} of 30</td><td>${blocks} (about ${focusMinutes(days)} minutes)</td><td>${recent.length}</td><td>${streakDays()} day${streakDays() === 1 ? "" : "s"}</td><td>${stats.best} day${stats.best === 1 ? "" : "s"}</td></tr></table>
    ${exams.length ? `<h2>Exams coming up</h2><table><tr><th>Subject</th><th>Paper</th><th>Date</th><th>Days left</th></tr>${exams.map(e => `<tr><td>${esc(e.subject)}</td><td>${esc(e.paper || '')}</td><td>${esc(e.date)}</td><td>${Logic.daysUntil(e.date)}</td></tr>`).join('')}</table>` : ''}
    <h2>Topics (weakest first, average of the last 3 tries)</h2>${topics.length ? `<table><tr><th>Subject</th><th>Topic</th><th>Average</th><th>Tries</th><th>Last tried</th></tr>
      ${topics.map(t => `<tr><td>${esc(t.subject)}</td><td>${esc(t.topic)}</td><td class="${t.avg < 50 ? 'r' : t.avg < 70 ? 'a' : 'g'}">${t.avg}%</td><td>${t.n}</td><td>${esc(t.last)}</td></tr>`).join('')}</table>` : '<p>No scores yet.</p>'}
    ${rag ? `<h2>Topic checklist (how confident the student feels)</h2><table><tr><th>Course</th><th>Green</th><th>Amber</th><th>Red</th><th>Not rated</th></tr>${rag}</table>` : ''}
    ${state.mocks.length ? `<h2>Mock exams</h2><table><tr><th>Date</th><th>Subject</th><th>Topics</th><th>Score</th><th>Estimated grade</th></tr>${state.mocks.slice(0, 10).map(m => `<tr><td>${esc(m.date)}</td><td>${esc(m.subject)}</td><td>${esc(m.topic || 'Whole course')}</td><td>${m.pct}%</td><td>${esc(m.grade)}</td></tr>`).join('')}</table>` : ''}
    ${state.marked.length ? `<h2>Recent marked answers</h2><table><tr><th>Date</th><th>Topic</th><th>Mark</th></tr>${state.marked.slice(0, 10).map(m => `<tr><td>${esc(m.date)}</td><td>${esc(m.topic || m.subject)}</td><td>${esc(m.awarded)} / ${esc(m.max)}</td></tr>`).join('')}</table>` : ''}
    <p class="muted">Scores come from the app's marking (AI marking or the student marking against the mark scheme) and are estimates. Estimated grades use typical boundaries, not official ones.</p>`;
  savePdf('FocusRevise progress report', body, `FocusRevise report ${todayStr()}.pdf`);
};

// ---------- Forms on the new pages ----------
view.addEventListener('submit', async e => {
  const f = e.target, btn = f.querySelector('[type=submit]');
  if (f.id === 'mock-form') {
    const d = readForm(f); Object.assign(mockUI, { topic: d.topic.trim(), mins: Number(d.mins) });
    await mockStart(d, btn);
  } else if (f.id === 'ck-form') {
    const n = addTopics(ckKey(), [new FormData(f).get('t')]); render(); if (!n) toast('That topic is already on the list.');
    $('#ck-form [name=t]')?.focus();
  } else if (f.id === 'essay-form') {
    if (!dropPlan()) return;
    const d = readForm(f);
    Object.assign(essayUI, { question: d.question.trim(), marks: d.marks, caseText: d.caseText.trim(), plan: null, shown: false, boxes: {} });
    $('#essay-out').innerHTML = '<div class="card"><span class="spinner"></span>Planning…</div>';
    try {
      essayUI.plan = await askAI(Logic.PROMPTS.essay({ subject: d.subject, level: d.level, board: d.board, question: essayUI.question, marks: d.marks, caseStudy: essayUI.caseText }), { btn, cache: true });
      essayUI.shown = true;
    } catch (err) { if (current === 'essay') $('#essay-out').innerHTML = aiError(err) + '<button class="btn ghost" data-act="essay-blank">Use a blank PEEL plan instead</button>'; return; }
    if (current === 'essay') { render(); $('#essay-out')?.scrollIntoView({ behavior: 'smooth' }); }
  }
});

