/* global state, save, render, toast, esc, uid, opts, todayStr, views, slots, actions, current, askAI, aiJob, aiError, markAnswer, renderMark, record, chooseImages, readForm, SUBJECTS, LEVELS, BOARDS, Logic, $, view */
'use strict';
// A real past paper, question by question: the AI finds the questions in the paper and its mark scheme, the student answers
// them one at a time, and each is marked by the same marker as "Mark my answer".
(() => {
  const S = state;
  S.paperRuns ||= [];
  // Photos stay in memory only: they would make the saved data very big.
  const P = { run: null, i: 0, paper: [], scheme: [], paperImg: [], schemeImg: [], img: {}, names: {}, err: '' };
  const run = () => S.paperRuns.find(r => r.id === P.run);
  // The first mark counts: an answer put right after reading the feedback is good practice, not a better paper.
  const total = r => { const d = r.qs.filter(q => q.awarded != null); return { done: d.length, got: d.reduce((n, q) => n + (q.first ?? q.awarded), 0), max: d.reduce((n, q) => n + q.marks, 0), all: r.qs.reduce((n, q) => n + q.marks, 0) }; };
  slots.practice = [() => '<div class="card row"><span class="grow">📄 <b>Do a past paper</b>: add the paper and its mark scheme. Answer one question at a time and get each one marked.</span><button class="btn small" data-act="go" data-view="paper">Open</button></div>', ...(slots.practice || [])];

  const addRow = (key, label) => {
    const pages = P[key], img = P[`${key}Img`];
    return `<div><b>${label}</b><div class="row" style="margin-top:6px"><button class="btn ghost small" type="button" data-act="paper-pdf" data-key="${key}">📎 Choose PDF</button><button class="btn ghost small" type="button" data-act="paper-img" data-key="${key}">📷 Add photos</button>
      <span class="muted">${pages.length ? `✔ ${esc(P.names[key] || 'PDF')} (${many(pages.length, 'page')})` : ''}${img.length ? ` ✔ ${many(img.length, 'photo')}` : ''}</span>
      ${pages.length || img.length ? `<button class="link" type="button" data-act="paper-clear" data-key="${key}">Remove</button>` : ''}</div></div>`;
  };
  const listView = () => {
    const s = S.settings;
    return `<h1>📄 Past paper</h1><p class="lead">Add a paper and its mark scheme. The AI finds the questions, you answer them one by one, and each is marked with the real mark scheme.</p>
      <form id="paper-form" class="card stack"><div class="row">
        <div><label>Subject</label><select name="subject">${opts(SUBJECTS.map(x => [x, x]), s.subject)}</select></div>
        <div><label>Level</label><select name="level">${opts(LEVELS, s.level)}</select></div>
        <div><label>Exam board</label><select name="board">${opts(BOARDS.map(b => [b.id, b.name]), s.board)}</select></div></div>
        ${addRow('paper', '1. The question paper')}${addRow('scheme', '2. The mark scheme (best results with it)')}
        <button class="btn" type="submit">Find the questions</button><p class="muted" style="margin:0">Papers are free on your exam board's website. Pictures and graphs in a PDF can't be read: add a photo of that page instead.</p></form>
      <div id="paper-out">${P.err}</div>
      ${S.paperRuns.length ? `<h2>Your papers</h2><div class="card">${S.paperRuns.map(x => { const t = total(x); return `<div class="task"><span class="grow"><b>${esc(x.title)}</b> <span class="muted">· ${esc(x.subject)} · ${t.done} of ${x.qs.length} answered${t.max ? ` · ${t.got}/${t.max}` : ''}</span></span>
        <button class="btn small" data-act="paper-open" data-id="${esc(x.id)}">${t.done && t.done < x.qs.length ? 'Carry on' : 'Open'}</button><button class="btn ghost small" data-act="paper-del" data-id="${esc(x.id)}" aria-label="Delete ${esc(x.title)}">✕</button></div>`; }).join('')}</div>` : ''}`;
  };
  views.paper = () => {
    const r = run(); if (!r) return listView();
    const t = total(r), q = r.qs[P.i], imgs = P.img[q.n] || [];
    return `<div class="row"><h1 class="grow">${esc(r.title)}</h1><button class="btn ghost small" data-act="paper-close">Back to papers</button></div>
      <p class="lead">${t.done} of ${r.qs.length} answered${t.done ? ` · <b>${t.got} / ${t.max}</b>` : ''}. The whole paper is ${t.all} marks (about ${extraTime(Logic.mockMinutes(t.all, r.level))} minutes).</p>
      <nav class="paper-nav" aria-label="Questions">${r.qs.map((x, i) => `<button class="btn ${x.awarded != null ? '' : 'ghost'} small" data-act="paper-jump" data-i="${i}" ${i === P.i ? 'aria-current="true"' : ''} aria-label="Question ${esc(x.n)}${x.awarded != null ? `, ${x.awarded} of ${x.marks}` : ''}">${esc(x.n)}</button>`).join('')}</nav>
      <form id="paper-q" class="card stack">${window.qInfo({ ...q, mark_scheme: q.scheme, subject: r.subject, level: r.level })}<div class="row"><h2 class="grow" style="margin:0">Question ${esc(q.n)}</h2><span class="tag">${many(q.marks, 'mark')}${q.guessed ? ' (a guess: not shown on the paper)' : ''}</span></div>
        ${q.case ? `<div class="case" style="white-space:pre-wrap">${esc(q.case)}</div>` : ''}<p style="white-space:pre-wrap">${esc(q.question)}</p>
        <label>Your answer<textarea name="answer" rows="7">${esc(q.answer || '')}</textarea></label>
        <div class="row"><button class="btn ghost small" type="button" data-act="paper-ans">📷 Photo of my answer</button>${imgs.length ? `<span class="muted">✔ ${many(imgs.length, 'photo')}</span>` : ''}</div>
        <div class="row"><button class="btn" type="submit">${q.awarded != null ? 'Mark it again' : 'Mark it'}</button>
          <button class="btn ghost" type="button" data-act="paper-jump" data-i="${P.i - 1}" ${P.i ? '' : 'disabled'}>← Back</button><button class="btn ghost" type="button" data-act="paper-jump" data-i="${P.i + 1}" ${P.i < r.qs.length - 1 ? '' : 'disabled'}>Next →</button></div></form>
      <div id="paper-out" aria-live="polite">${q.html || ''}</div>
      ${t.done && !r.saved ? `<div class="card row"><span class="grow">Finished? Save <b>${t.got} / ${t.max}</b> to My progress${t.done < r.qs.length ? ` (only the ${many(t.done, 'question')} you answered)` : ''}.</span><button class="btn" data-act="paper-done">Save my score</button></div>` : ''}`;
  };

  const keep = () => { const r = run(), box = $('#paper-q [name=answer]'); if (r && box) { const q = r.qs[P.i]; if ((q.answer || '') !== box.value) { q.answer = box.value; save(); } } };
  view.addEventListener('input', e => { if (e.target.closest('#paper-q')) keep(); });
  const keepForm = () => { const f = $('#paper-form'); if (f) { const d = readForm(f); Object.assign(S.settings, { subject: d.subject, level: d.level, board: d.board }); } };
  const photos = (list, name) => list.flatMap(url => [{ type: 'text', text: name }, { type: 'image_url', image_url: { url } }]);
  Object.assign(actions, {
    'paper-pdf': async el => {
      keepForm(); const key = el.dataset.key, r = await window.api.notesPick(), f = r?.data?.[0];
      if (!r?.ok) { toast(r?.error || 'Could not open the file.'); return; }
      if (!f) return;
      if (f.error || f.pages.join('').trim().length < 100) { toast('This PDF has no text in it (it is a scan). Add photos of the pages instead.'); return; }
      P[key] = f.pages; P.names[key] = f.name; if (current === 'paper') render();
    },
    'paper-img': el => { keepForm(); chooseImages(list => { P[`${el.dataset.key}Img`].push(...list); if (current === 'paper') render(); }); },
    'paper-clear': el => { keepForm(); P[el.dataset.key] = []; P[`${el.dataset.key}Img`] = []; render(); },
    'paper-open': el => { const r = S.paperRuns.find(x => x.id === el.dataset.id); if (!r) return; Object.assign(P, { run: r.id, i: Math.max(0, r.qs.findIndex(q => q.awarded == null)), img: {} }); render(); scrollTo(0, 0); },
    'paper-close': () => { keep(); P.run = null; render(); },
    'paper-del': el => { S.paperRuns = S.paperRuns.filter(r => r.id !== el.dataset.id); save(); render(); },
    'paper-jump': el => { keep(); const i = Number(el.dataset.i); if (run()?.qs[i]) { P.i = i; render(); $('#paper-q')?.scrollIntoView({ block: 'nearest' }); } },
    'paper-ans': () => { keep(); const n = run()?.qs[P.i]?.n; if (n == null) return; chooseImages(list => { P.img[n] = [...(P.img[n] || []), ...list]; if (current === 'paper') render(); }); },
    'paper-done': () => {
      const r = run(), t = total(r); if (!t.max) return;
      const pct = Math.round(t.got / t.max * 100);
      // Saved before, then more questions marked: the same paper, so its score is put right, not counted twice.
      const old = S.pastPapers.find(p => p.id === r.ppId);
      if (old) {
        const score = S.results.findLast(x => x.kind === 'paper' && x.subject === r.subject && x.pct === old.pct); if (score) score.pct = pct;
        Object.assign(old, { got: t.got, max: t.max, pct, date: todayStr() });
      } else {
        r.ppId = uid();
        S.pastPapers.unshift({ id: r.ppId, name: r.title, subject: r.subject, level: r.level, got: t.got, max: t.max, pct, date: todayStr() });
        record(r.subject, 'Past paper', pct, 'paper');
      }
      r.saved = true; save(); render(); toast(`Saved: ${pct}%. See My progress.`);
    },
  });

  async function findQuestions(f) {
    keepForm();
    const s = S.settings, about = { subject: s.subject, level: s.level, board: s.board };
    if (!P.paper.length && !P.paperImg.length) { toast('Add the question paper first.'); return; }
    const job = aiJob(f.querySelector('[type=submit]')), scheme = P.scheme.join('\n').slice(0, 60000), name = P.names.paper;
    // Text in pieces, photos three at a time; the mark scheme goes with every piece.
    const parts = P.paper.length ? Logic.paperPieces(P.paper).map(text => ({ text, img: [] })) : [];
    for (let i = 0; i < P.paperImg.length; i += 3) parts.push({ text: '', img: P.paperImg.slice(i, i + 3) });
    const found = []; let title = '', failed = 0, last = null;
    try {
      for (let i = 0; i < parts.length; i++) {
        const out = current === 'paper' && !P.run ? $('#paper-out') : null;
        if (out) out.innerHTML = `<div class="card" role="status"><span class="spinner"></span>Reading part ${i + 1} of ${parts.length}… ${found.length ? `${Logic.cleanPaper(found).length} questions so far.` : 'This can take a minute or two.'}</div>`;
        const msgs = Logic.PROMPTS.paperSplit(parts[i].text, scheme, i === 0), img = [...photos(parts[i].img, 'Exam paper photo:'), ...photos(P.schemeImg, 'Mark scheme photo:')];
        if (img.length) msgs[1].content = [{ type: 'text', text: msgs[1].content }, ...img];
        try {
          const r = await askAI(msgs, { job, cache: true, check: x => Array.isArray(x?.questions) });
          found.push(...(r?.questions || [])); title ||= typeof r?.title === 'string' ? r.title.trim() : '';
        } catch (e) { if (e.cancelled || e.limit) throw e; failed++; last = e; }
      }
      const qs = Logic.cleanPaper(found);
      if (!qs.length) throw last || new Error('No questions were found. Check that you chose the question paper, or add photos of its pages.');
      const r = { id: uid(), title: (title || name?.replace(/\.\w+$/, '') || `${about.subject} paper`).slice(0, 100), ...about, date: todayStr(), qs };
      const full = S.paperRuns.length >= 12;
      window.undoable(() => { S.paperRuns = [r, ...S.paperRuns].slice(0, 12); }); save(); // the oldest goes to Recently deleted, with its answers
      Object.assign(P, { paper: [], scheme: [], paperImg: [], schemeImg: [], names: {}, err: '' }, P.run ? {} : { run: r.id, i: 0, img: {} }); // working in another paper meanwhile: stay in it
      toast((failed ? `Found ${many(qs.length, 'question')}, but ${many(failed, 'part')} of the paper could not be read.` : `Found ${many(qs.length, 'question')}.`) + (full ? ' Your oldest paper moved to Recently deleted (Settings).' : ''));
    } catch (e) { P.err = aiError(e); } finally { job.end(); }
    if (current === 'paper') render();
  }
  async function markQuestion(f) {
    keep();
    const r = run(), i = P.i, q = r.qs[i], imgs = P.img[q.n] || [], typed = (q.answer || '').trim();
    if (!typed && !imgs.length) { toast('Write your answer, or add a photo of it.'); return; }
    const bands = q.type === 'levels' ? Logic.schemeBands(q.scheme, q.marks) || Logic.defaultBands(q.marks, r) : [];
    const msgs = Logic.PROMPTS.mark({ subject: r.subject, level: r.level, board: r.board, question: q.question, marks: q.marks, type: q.type, bands, markScheme: q.scheme.join('\n'), caseStudy: q.case, hasAnswerImages: imgs.length > 0, answer: typed || '(see the photos)' });
    if (imgs.length) msgs[1].content = [{ type: 'text', text: msgs[1].content }, ...photos(imgs, "Photo of the student's handwritten answer:")];
    const here = () => current === 'paper' && P.run === r.id && P.i === i;
    try {
      const m = await markAnswer(msgs, q.marks, q.type, bands, { btn: f.querySelector('[type=submit]'), answer: typed }), again = q.awarded != null, work = `${imgs.length}|${typed}`;
      if (!again) q.work = work;
      const first = !again || q.work === work ? m.awarded : q.first ?? q.awarded; // the very same work marked again: the newest mark
      if (first !== (q.first ?? q.awarded)) r.saved = false;
      Object.assign(q, { first, awarded: m.awarded, html: `${again && first !== m.awarded ? `<p class="muted">Your first mark, ${first} out of ${q.marks}, still counts in the paper's score.</p>` : ''}${renderMark(m, bands)}` });
      if (!again) { record(r.subject, q.topic, m.awarded / q.marks * 100, 'mark'); window.logMistakes(m, { subject: r.subject, topic: q.topic, question: q.question }); }
      save();
      if (here()) { keep(); render(); $('#paper-out')?.scrollIntoView({ behavior: 'smooth' }); }
    } catch (e) { if (here() && $('#paper-out')) $('#paper-out').innerHTML = aiError(e); }
  }
  view.addEventListener('submit', e => {
    if (!['paper-form', 'paper-q'].includes(e.target.id)) return;
    e.preventDefault(); e.stopImmediatePropagation();
    (e.target.id === 'paper-form' ? findQuestions : markQuestion)(e.target);
  }, true);
})();
