/* global state, save, render, toast, esc, opts, actions, slots, views, hooks, current, cardsUI, mockUI, practiceUI, speak, Logic, Logic2, Logic3, $ */
'use strict';
// v1.6: memory timing fitted to the student's own reviews (FSRS), exam access arrangements in mocks
// (extra time, rest breaks, reader), the beta update channel and a "what's new" screen after an update.
(() => {
  const S = state, A = window.api;
  Object.assign(S.settings, { accessExtra: 0, accessRest: false, accessReader: false, beta: false, ...S.settings });
  S.reviewLog ||= [];

  // ---------- Personal memory timing ----------
  // Logs the first real review of each new card (grade when learnt, gap in days, remembered or not). From 400 reviews
  // the starting gaps are fitted to this student, and kept only if they predict their memory better than the defaults.
  if (S.settings.fsrsStart) Logic2.setStart(S.settings.fsrsStart);
  const G = { again: 1, hard: 2, good: 3, easy: 4 };
  function refit(manual) {
    if (S.reviewLog.length < 400) { if (manual) toast(`Needs 400 reviews first (you have ${S.reviewLog.length}).`); return; }
    Logic2.setStart(null);
    const fresh = Logic3.fitFsrs(S.reviewLog, Logic2.W.slice());
    if (fresh && fresh.loss < fresh.before - 1e-4) { S.settings.fsrsStart = fresh.weights.slice(0, 4).map(x => +x.toFixed(3)); Logic2.setStart(S.settings.fsrsStart); if (manual) toast('✅ Card timing now fitted to your memory.'); }
    else { S.settings.fsrsStart = null; if (manual) toast('The standard timing already fits you best. Nothing changed.'); }
    S.settings.fsrsFitAt = S.reviewLog.length; save();
  }
  const oldGrade = actions.grade;
  actions.grade = el => {
    const c0 = cardsUI.queue[0], deck = c0 && deckOf(c0.id), cram = cardsUI.cram;
    const prev = c0 && { fg: c0.fg, rn: c0.rn || 0, last: c0.last, s: c0.s, box: c0.box };
    oldGrade(el);
    if (!c0 || cram || !deck || !S.settings.smart) return;
    const c = deck.cards.find(x => x.id === c0.id); if (!c) return;
    const g = G[el.dataset.g] || 3;
    if (!prev.fg) { if (!prev.s && (prev.box || 1) <= 1) { c.fg = g; c.rn = 0; save(); } return; } // only brand-new cards
    const days = prev.last != null ? (Logic.today() - prev.last) / Logic.DAY : -1;
    if (prev.rn === 0 && days >= 1) {
      const entry = { first: prev.fg, days: +days.toFixed(2), ok: g > 1, n: 1 }, h = cardsUI.history.at(-1); if (h) h.log = entry;
      const cut = Math.max(0, S.reviewLog.length + 1 - 5000); // dropping the oldest moves the mark of the last fit too, or it would never fit again
      S.reviewLog = [...S.reviewLog.slice(cut), entry]; S.settings.fsrsFitAt = Math.max(0, (S.settings.fsrsFitAt || 0) - cut);
      if (S.reviewLog.length >= 400 && S.reviewLog.length - (S.settings.fsrsFitAt || 0) >= 100) refit(false);
    }
    if (days >= 1) c.rn = prev.rn + 1;
    c.fg = prev.fg; save();
  };
  const oldUndo = actions['card-undo'];
  actions['card-undo'] = el => { const log = cardsUI.history.at(-1)?.log; if (log) S.reviewLog = S.reviewLog.filter(x => x !== log); oldUndo(el); };
  actions['fsrs-fit'] = () => { refit(true); render(); };

  // ---------- Access arrangements in mocks ----------
  const pct = () => Number(S.settings.accessExtra) || 0;
  hooks.render.push(() => {
    if (mockUI.phase !== 'test') { if (mockUI.accX && mockUI.planned) mockUI.mins = mockUI.planned; mockUI.accX = 0; return; } // the form offers the normal length again
    if (!mockUI.accX) {
      mockUI.accX = 1; mockUI.planned = mockUI.mins;
      if (pct()) { mockUI.ends += mockUI.mins * 60000 * pct() / 100; mockUI.mins = Math.round(mockUI.mins * (1 + pct() / 100)); render(); return; }
    }
  });
  // Rest break: the clock stops while the student rests.
  let rest = 0;
  actions['acc-rest'] = () => {
    rest = Date.now();
    // The end time moves on while resting. Adding the gap only at the end let the time run out during the break.
    const hold = () => { const gap = Date.now() - rest; rest += gap; if (mockUI.phase === 'test') mockUI.ends += gap; if (practiceUI.mockEnd) practiceUI.mockEnd += gap; if (mcqUI.phase === 'test') mcqUI.ends += gap; };
    const id = setInterval(hold, 250);
    const o = document.createElement('div'); o.id = 'calm'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', 'Rest break');
    o.innerHTML = '<div class="calm-box"><h2 style="margin-top:0">⏸ Rest break</h2><p>The clock is stopped. Look away from the page, stretch, breathe slowly. Come back when you are ready.</p><button class="btn big" data-r="go">Carry on</button></div>';
    document.body.append(o);
    o.querySelector('[data-r]').onclick = () => {
      clearInterval(id); hold(); o.remove(); render();
    };
    o.querySelector('[data-r]').focus();
  };
  actions['acc-read'] = el => speak(el.dataset.text || el.closest('.card')?.innerText || '');
  hooks.render.push(() => {
    const timed = (current === 'mock' && mockUI.phase === 'test') || (current === 'practice' && practiceUI.mockEnd) || (current === 'mcq' && mcqUI.phase === 'test' && mcqUI.mode !== 'learn');
    if (!timed) return;
    if (S.settings.accessRest) document.querySelectorAll('.mock-bar').forEach(b => { if (!b.querySelector('[data-act=acc-rest]')) b.insertAdjacentHTML('beforeend', '<button class="btn ghost small" data-act="acc-rest">⏸ Rest break</button>'); });
    if (S.settings.accessReader) document.querySelectorAll('#view .card').forEach(c => {
      const p = c.querySelector(':scope > p'); if (!p || c.querySelector('[data-act=acc-read]')) return;
      const opts = [...c.querySelectorAll('.mcq-opt')].map(o => o.innerText).join('. ');
      p.insertAdjacentHTML('afterend', `<div><button class="btn ghost small" data-act="acc-read" data-text="${esc(p.innerText + (opts ? `. ${opts}` : ''))}">🔊 Read the question</button></div>`);
    });
  });
  const accessCard = () => `<div class="card stack"><h3 style="margin:0">♿ My access arrangements</h3>
    <p class="muted" style="margin:0">Practise with what you get in the real exam (ask your SENCo if you're not sure).</p>
    <label>Extra time <select data-act-change="set" name="accessExtra" style="width:auto">${opts([[0, 'None'], [10, '10%'], [25, '25%'], [50, '50%']], pct())}</select></label>
    <label><input type="checkbox" data-act-change="set" name="accessRest" ${S.settings.accessRest ? 'checked' : ''}> Rest breaks (the clock stops)</label>
    <label><input type="checkbox" data-act-change="set" name="accessReader" ${S.settings.accessReader ? 'checked' : ''}> Reader (a button reads each question aloud)</label></div>`;
  const oldMock = views.mock;
  views.mock = () => { const h = oldMock(); return mockUI.phase === 'setup' || !mockUI.phase ? h + accessCard() : h; };

  // ---------- Settings: memory timing and test versions ----------
  slots.settings = [...(slots.settings || []), () => {
    const n = S.reviewLog.length;
    return `<div class="card stack"><h3>🧪 Memory timing and test versions</h3>
      <p style="margin:0">${S.settings.fsrsStart ? '✅ Flashcard timing is fitted to your own memory.' : n >= 400 ? 'You have enough reviews to fit the timing to your memory.' : `After 400 reviews of new cards, the timing fits itself to your memory (${n} so far).`}</p>
      ${n >= 400 ? '<div class="row"><button class="btn ghost small" data-act="fsrs-fit">Fit it now</button></div>' : ''}
      ${A?.updateBeta ? `<label><input type="checkbox" data-act-change="set" name="beta" ${S.settings.beta ? 'checked' : ''}> Get test versions early (beta). They have new things first, and sometimes bugs.</label>` : ''}
      <div class="row"><button class="btn ghost small" data-act="whats-new">What's new in this version</button></div></div>`;
  }];
  let betaSent = null;
  const syncBeta = () => { if (A?.updateBeta && betaSent !== !!S.settings.beta) { betaSent = !!S.settings.beta; A.updateBeta(betaSent); } };
  hooks.render.push(syncBeta); syncBeta();

  // ---------- What's new ----------
  const NEWS = {
    '1.6.0': ['🧠 An offline tutor: a small AI on your PC answers when there is no internet or the free AI is busy (optional 1.8 GB download).',
      '➗ Maths lab: unlimited questions checked properly, a checker for every line of working, graph transformations and GeoGebra.',
      '🔬 Science: periodic table, equation balancer, units and significant figures, all GCSE required practicals.',
      '📖 English and humanities: set texts to read and search, a quote bank, essay marking skill by skill, unseen poems, history sources, climate graphs and maps.',
      '▶ "Just start", study together on the same Wi-Fi, a distraction nudge, hyperfocus guard, rewards, coloured overlays and wind-down mode.',
      '📤 Export to Anki, paste from Quizlet, specification PDF to checklist, calendar export, progress report PDF, copy to another PC, timer and tasks on your phone.',
      '♿ Access arrangements in mocks: extra time, rest breaks and a reader.'],
    '1.13.0': ['⭐ Daily cards (Flashcards → Daily cards): every folder gives you 10 cards a day, the ones you are most likely to get wrong.',
      '📚 Miss a day and they stack up, so nothing gets skipped.',
      '📁 Every new folder gets its own daily cards straight away.'],
    '1.13.1': ['🎯 Exam-question flashcards are now marked like the examiner: one mark per point in the mark scheme, and differences must be compared directly.',
      '📷 Use camera now works in the phone app (Android asks once to allow it).'],
    '1.14.0': ['📚 Bulk marking (Mark my answer → Bulk): send many questions, your numbered answers and the mark scheme, and get them all marked at once.',
      '📷 Type each part or add photos of it.'],
    '1.14.1': ['📷 Use camera opens the back camera first, with a button to switch to the front one.'],
    '1.15.0': ['🎯 Single and bulk marking now use the same marker, so the same answer gets the same mark in both.',
      '💾 Safer work: a damaged save file is repaired from the newest daily copy, and a restored backup stays restored after a sync.',
      '⏱️ The focus timer keeps the right time when your phone or PC sleeps, and rest breaks really stop the clock.',
      '➗ Fairer scores: copying the question back, guessing twice or changing your answer after seeing it no longer counts.',
      '🛠️ About 100 other fixes.'],
    '1.16.0': ['📱 Phone app repaired: Notes, Brain dump and the tutor open again, and Read aloud works.',
      '🔔 Phone: real reminders (even when the app is closed), a page scanner, voice typing, PDF notes, and saving or sharing your files.',
      '🏠 Home shows one thing to do now, and a short plan for today: cards due, topics to retest, weak topics and your own tasks.',
      '🔁 Topics you score under 60% on come back after 2, 7 and 21 days. My progress shows which topics are ready for the exam.',
      '📄 Past papers (Practice questions → Do a past paper): add the PDF and mark scheme, answer one question at a time, get each one marked.',
      '✍️ Marking highlights the words that earned marks, and "I disagree" gets a second check.',
      '🃏 Every lost mark becomes a flashcard and goes in your mistake notebook.',
      '✖ Cancel button while the AI works. If the AI is busy or you are offline, your answer is saved and marked later by itself.',
      '↩️ Undo: anything you delete can be brought back for 30 days (Settings).',
      '📦 The Windows app is about a third smaller.'],
    '1.16.1': ['➗ Maths questions now look like a real exam paper: parts (a), (b), (c) with marks, "Show that" and "Hence", and method and accuracy marks.',
      '🧭 A shorter menu: the main pages first, everything else under "More pages". Search still finds every page.'],
    '1.17.0': ['⭐ Every question shows how hard it is (1 to 5 stars) and which chapters it covers. Practice papers show both at the top too.',
      '🆕 Practice papers use questions you have not seen before. The app throws away any that are too close to ones you have had, or to past papers you added.',
      '✔ Every question the AI writes is now answered a second time and checked before you see it. The app also checks the sums itself. If a question could not be checked, it says so.',
      '🎓 Maths stays inside your course (no Further Maths in A-level Maths), in the style of real A-level papers.'],
    '1.18.0': ['💾 Safer work: if the save file is locked or missing, the app waits or uses the newest daily copy, and tells you. One bad backup no longer stops the sync.',
      '🎓 Mock exams: "Get this answer AI-marked" now brings your answer with it, and the mark counts in your mock total.',
      '➗ The maths checker no longer gets stuck, understands degrees, ln and log, and says when it could not read a line.',
      '🎯 Fairer scores: the same answer or past paper is never counted twice, and extra time works in multiple-choice exams.',
      '✍️ Essay plans and drafts, poem answers and source answers stay when you leave the page.',
      '🃏 Anki: maths and powers come in properly, and importing the same file again only adds new cards.',
      '🛠️ About 100 fixes in all.'],
    '1.18.1': ['🔑 The free AI now goes through the app\'s own small server (on Cloudflare), which passes your question or photo on to the AI and does not save it. It keeps the shared AI keys out of the app. Your own key, if you use one, still goes straight to the AI.'],
    '1.19.0': ['↺ Daily cards have a Reset button: 10 fresh cards, with stacked cards and today\'s ticks cleared. Your cards, scores and review dates stay.',
      '📐 Questions no longer mention a "Figure 1" that is not there. Saved questions are tidied too.'],
    '1.20.0': ['📐 Triangle questions now come with a drawing, made from the lengths and angles in the question. Saved questions get one too. If two triangles would fit, there is no drawing.'],
    '1.21.0': ['📐 Sector and circle questions now come with a drawing too: sectors, circle theorems, tangents and circles on axes. Saved questions get one as well. If two different pictures would fit, there is no drawing.'],
    '1.22.0': ['📐 Solids and joined shapes now come with a drawing too: cylinders, cones, spheres, pyramids, prisms, cuboids, and shapes made from two parts. Saved questions get one as well. If the app is not sure, there is no drawing.'],
    '1.23.0': [
      '📄 Practice questions: save your questions as a PDF test paper, with space to write your answers. The mark scheme saves as a separate PDF.',
      '📘 A-level Maths: pick chapters from the Edexcel books (Pure, and Statistics and Mechanics, Years 1 and 2). Questions now stay inside the chapters you tick.',
    ],
    '1.24.0': [
      '📘 A-level Maths: 90 new exam-style questions and 45 multiple-choice questions, for every chapter of the Edexcel books. They work offline.',
      '🎯 Questions are shared between the chapters you tick, "Easier" and "Harder" mean it, and you can ask for 12 questions at once.',
      '📷 New button: Mark my paper from photos. Do your test paper on paper, then add photos of your answers. Scores are saved by chapter.',
      '✔ Fairer maths marking: rounding costs one mark at most.',
    ],
    '1.25.0': [
      '✨ A new, calmer look on every page, with line icons and clearer buttons. All 10 background colours are redone.',
      '📈 Home shows today at a glance: focus, days in a row, cards due and your next exam. My progress has a 12-week chart.',
      '⏱️ The focus timer has a full screen mode. On a PC, press Ctrl + K to jump to any page.',
      '📱 On a phone, a bar at the bottom opens Home, Cards, Practice and Focus.',
      '⚙️ The standard font has changed. Liked the old one? Pick Verdana in Settings, under Reading comfort.',
    ],
    '1.25.1': [
      '📄 Test paper PDF: questions come one after another, with no answer lines. Write your answers on your own lined paper.',
      '🔍 Fractions and powers are bigger in the test paper and mark scheme PDFs.',
    ],
    '1.26.0': [
      '📘 A-level Economics, Business and Psychology: 131 new questions, written for this app. They work offline.',
      '🎯 Long answers in these subjects are marked with the real exam levels (Edexcel and AQA). In Edexcel Economics, evaluation has its own marks.',
      '📚 Economics, Business and Psychology topics are now in course order, under headings. New questions stay closer to the topic you tick.',
      '📈 Economics diagrams are checked. If the points are in the wrong place, the diagram is left out.',
      '📝 "Include long ones" now goes up to 25 marks.',
    ],
    '1.27.0': [
      '📁 Imported flashcards now sort themselves. Import from psychC and they go in Psychology › psychC, with no dragging.',
      '🃏 New button in the Windows app: Import a folder. Pick your whole Psychology folder and every deck goes in with the same folders.',
      '📤 Export to Anki now keeps your folders.',
    ],
    '1.28.0': [
      '📝 New questions and explanations now target the mistakes examiners say students really make, in Maths, Economics, Business and Psychology.',
      '📐 Maths questions follow the real Edexcel paper design, and hypothesis test questions with a wrong critical region are thrown away.',
      '🎯 Edexcel Economics 8-mark questions are marked by points, like the real paper. A curve with the wrong label no longer gets its marks.',
    ],
    '1.29.0': [
      '📈 34 standard Economics diagrams are built in, so an explanation shows the right one with every point in the right place.',
      '📚 Explanations, flashcards and mind maps now cover what the exam asks for in each topic. Essay plans follow the marks for each skill.',
      '🧮 Fairer maths marking: working you skipped still counts when the next line proves it. Small powers in photos are read more carefully.',
      '📐 Maths no longer shows as code inside a sentence or on a flashcard.',
      '📱 A long web link no longer pushes a page off the screen, and My progress fits on tablets.',
      '🗑️ Delete decks fast: press the ✕ next to a deck or a whole folder in the deck list. Undo brings it back.',
    ],
    '1.30.0': [
      '📚 Many more questions: every A-level Economics, Business and Psychology topic now has its own quiz and written questions, and Maths has twice as many quiz questions.',
      '🎯 Pick a topic from the list and you only get questions on that topic.',
      '📝 Notes for every A-level topic in those three subjects, tips on where marks are lost, and 11 new essays with full model answers.',
      '✅ Essay marking gives strong answers fairer marks. It can still be too kind to weaker essays, so use the mark as a guide.',
      '📱 Quiz answers with maths in them no longer get jumbled or run off the phone screen. A backup AI also answers sooner when the main one is stuck.',
    ],
    '1.31.0': [
      '📚 251 more quiz questions and 91 more written questions for Maths, Economics, Business and Psychology.',
      '📊 New 8-mark Economics questions with data, long essays on topics like tariffs and cartels, Business calculations and Psychology questions about real situations.',
      '🎯 Every Economics, Business and Psychology topic now has a tip on where marks are lost.',
      '🧮 Better tips for 19 Maths chapters, based on what examiners say students get wrong.',
    ],
    '1.32.0': [
      '🃏 753 ready-made flashcards for A-level Economics, Business, Psychology and Maths. Open Flashcards, press "Ready-made A-level flashcards" and add the parts you want. They work offline.',
      '📚 The free AI is used up? "Explain a topic" now shows a short lesson from the app itself for these four subjects, with the key facts and where marks are lost.',
      '✅ Typed flashcard answers: "price falls" no longer counts as right when the answer is "price rises", even without the AI.',
      '🛠️ Fixes: a damaged save no longer stops the app from opening, long diagram titles are not cut off, and very big text fits the screen better.',
    ],
    '1.33.0': [
      '📝 104 new exam questions for A-level Economics, Business and Psychology, worth 8 to 12 marks, with mark schemes and model answers. Economics and Business questions change to suit AQA or Edexcel.',
      '📊 10 new Economics diagrams, such as elasticity, the multiplier, the trade cycle and contestable markets.',
      '🔎 The AI cannot mark right now? The app shows which mark scheme points it can see in your answer, and marks it later when the AI is back.',
      '🛠️ Fixes: My progress opens much faster when you have a lot of results, and a damaged save blocks fewer pages.',
    ],
    '1.34.0': [
      '🔁 Questions with new numbers: 103 kinds for A-level, covering every Maths chapter, plus Economics, Business and Psychology calculations. They work offline, with a mark scheme and a worked answer.',
      '✏️ New button: "Same question, new numbers", so you can practise the same method again.',
      '📝 Maths mock exams use these questions when the built-in ones run out.',
      '🛠️ Fixes: "Mark it myself" gave 2 marks for each tick on built-in Maths questions, and now gives 1. A full-mark Maths answer no longer gets a comment about a lost mark.',
    ],
    '1.35.0': [
      '🛡️ Your work is safer: a save file that is busy is never written over, two open tabs no longer undo each other, and a full device makes room by itself.',
      '📈 Home, Flashcards and the Planner open much faster when you have many cards.',
      '⏱️ Fairer timing: IGCSE tests use the right time, extra time also counts for single questions, and a 5-minute focus block counts as 5 minutes.',
      '🛠️ About 90 fixes. For example: a test asks before it stops, a photo no longer replaces your typed answer without asking, and a deleted past paper takes its score with it.',
    ],
    '1.36.0': [
      '✅ Cancel now really cancels: a stopped AI job no longer starts a mock exam or scores a brain dump.',
      '🛡️ Safer work: the web version opens your newest backup if its main save is lost, and an old past paper goes to Recently deleted.',
      '🃏 Better Anki files: commas, maths signs and cards with an empty box are kept when you import.',
      '🛠️ About 70 fixes. For example: an answer from your phone counts once, decimals in the maths checker are exact, and missed tasks move on a new day even if the app stayed open.',
    ],
    '1.37.0': [
      '✅ Fairer maths checking: answers like (2, -3), fractions from the maths keyboard and x1 = 2, x2 = -3 are accepted, and a wrong inequality is no longer marked right.',
      '📈 Check your working now reads two answers on one line, plus or minus signs and inequalities. Graphs draw more kinds of functions.',
      '🛡️ Deleted quotes and definitions can be brought back, and moving a folder keeps the cards you finished today.',
      '🛠️ Nearly 60 fixes. For example: 298 K equals 25 °C, equations with (g) and (l) balance, and a reminder set for a time already gone waits until tomorrow.',
    ],
    '1.38.0': [
      '💡 New Hint button on questions: up to 3 small steps when you are stuck. It works without the internet.',
      '✅ Maths answers can be typed in many more ways, like sin²x, 2½ or x < −4. Typed flashcards know that "goes up" means "rises", and that "left" is not "right".',
      '📈 Flashcards use a newer timing method and plan around your exam date, so more is fresh on the day. Some card dates will move.',
      '🛠️ Fairer multiple choice, a tutor that does not agree with wrong answers, a warning when the marker quotes something you did not write, and long formulas that fit the phone with large text.',
    ],
    '1.39.0': [
      '✅ The Maths lab now checks your answers and every line of your working on phones and the web too, without the internet.',
      '🛠️ A formula turned round the right way, like v = u + at to t = (v − u)/a, is no longer marked wrong.',
      '💡 Multiple choice questions you got wrong come back the next day, then after 2, 7 and 21 days. Mixed tests show which topic is weak.',
      '📈 Flashcards move to quieter days, search finds words with spelling slips and your notes, and pages fit better with big text.',
    ],
    '1.40.0': [
      '🃏 Anki notes with several gaps now make one card for each gap, with their tags. Cards from the same note stay apart, so one does not give away the next.',
      '✅ Units can be written your way: kJ mol⁻¹ and kJ/mol are the same, and so are J/kg°C, N m and £3 million. Typed cards take PED for price elasticity of demand.',
      '📋 Pasted cards can be tables, "Q: … A: …" lines, "word :: meaning" or answers over several lines.',
      '📅 Missed tasks are shared over the next days, before your exam, not all put on today.',
    ],
    '1.41.0': [
      '🔊 Maths is read aloud clearly: you hear where each fraction, root and power ends. Signs such as x², ≤ and CO₂ are read properly too.',
      '🧪 The equation balancer now does ions and electrons, such as Fe2+ + Cl2 -> Fe3+ + Cl-, and checks the charge.',
      '📈 Graphs take more formulas: |x|, sin 2x, cos²x, log_2(x), sec x and √x. Coloured syllables are right more often.',
      '🗣️ The voice tutor stays kind but does not agree with a wrong idea. Search no longer mixes up opposites such as inflation and deflation.',
    ],
    '1.42.0': [
      '✨ A calmer look. Home shows the one thing to do now, then what comes after that. On a wide screen your progress sits beside it.',
      '📅 Each subject has its own quiet colour in the planner, decks, exams and progress. The week is easier to read and dates are in words.',
      '📝 Shorter forms: your level and exam board are one line. Press Change to pick another.',
      '📱 Better on small phones: more room for the words, and Start on the focus timer shows without scrolling.',
    ],
    '1.43.0': [
      '📝 Fairer marking of short answers. Listing two answers or writing "rises or falls" no longer gets full marks, and right answers such as √25 for 5 are accepted.',
      '🔎 A second opinion on your mark now always comes from a different AI.',
      '🃏 Safer cards: picture cards are kept when you import from Anki, line breaks stay when you edit, and tags go with your deck when you export.',
      '🔧 Many small fixes to past papers, learn mode, the planner, backups and keyboard shortcuts.',
    ],
    '1.44.0': [
      '📝 Your typing is safer. Answers you have not marked yet, "Teach it back" and essay plans are no longer cleared without asking.',
      '🔎 Fairer scores. A missing score from the AI is never saved as 0, and a test waits for you to open its page before the clock starts.',
      '🃏 Review on my phone now shows maths properly, and quick search opens the deck you pick.',
      '🔧 Many small fixes to sync, extra time, reading aloud and search. Please update all your devices.',
    ],
    '1.45.0': [
      '📝 Pick up where you left off. If the app closes, your running test, typed answer and focus timer come back when you open it.',
      '🔎 Fairer scores. "I disagree" now corrects the total of a whole set, a test with no answers is not saved as 0, and your first mark counts in a past paper.',
      '🃏 A mark or explanation that comes late never lands on another question. English set texts are now kept on the phone and the web.',
      '🔧 Many small fixes to Google backup, sync, the voice tutor and the study room. Please update all your devices.',
    ],
    '1.46.0': [
      '🔁 New button: Similar question. Get the same type of question with different numbers, right under the one you did.',
      '✅ Clearer mark schemes. Marks sit under the part they belong to, fractions and roots no longer break, and answers show one step on each line.',
    ],
    '1.47.0': [
      '🤖 The AI no longer thinks and then stops. When the free AI is busy, the app quickly asks another one, and a problem stays on the screen long enough to read.',
      '⏱️ Pasting long text is quick now, in answers and in notes.',
      '🃏 Flashcard files with their own card layout now bring in every card. If a file gave you only one card in each deck, import it again.',
      '🔁 Resetting your daily cards now gives you different cards.',
      '🔘 Multiple choice is harder and stays on your topic. You can also choose the difficulty.',
      '📝 Business A-level: the new AQA course (7138), with exam-style case studies and 6, 9 and 15 mark questions. On the old course? Choose Old (7132) where you pick topics.',
    ],
  };
  // since: the version used before; everything new after it is listed (students often skip versions).
  const num = (a, b) => a.localeCompare(b, 'en', { numeric: true });
  const newsSince = (since, v) => Object.keys(NEWS).filter(k => num(k, since) > 0 && num(k, v) <= 0).reverse().flatMap(k => NEWS[k]);
  function showNews(v, items = NEWS[v] || Object.values(NEWS).pop()) {
    const o = document.createElement('div'); o.id = 'calm'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', "What's new");
    o.innerHTML = `<div class="calm-box" style="text-align:left;max-width:640px"><h2 style="margin-top:0">🎉 What's new in version ${esc(v)}</h2><ul>${items.map(i => `<li>${esc(i)}</li>`).join('')}</ul>
      <div class="row"><button class="btn" data-n="x">Got it</button><button class="btn ghost" data-n="read">🔊 Read aloud</button></div></div>`;
    document.body.append(o);
    o.querySelector('[data-n=x]').onclick = () => o.remove();
    o.querySelector('[data-n=read]').onclick = () => speak(items.join('\n'));
    o.querySelector('[data-n=x]').focus();
  }
  actions['whats-new'] = () => A?.updateStatus?.().then(s => showNews(s.current)) ?? showNews(Object.keys(NEWS).pop());
  A?.updateStatus?.().then(s => {
    const v = s?.current; if (!v) return;
    // Someone who used an older version (activity saved) sees the news once; brand-new students don't.
    const before = S.settings.seenVersion || (Object.keys(S.activity || {}).length ? 'older' : '');
    const items = before === 'older' ? NEWS[v] || [] : before ? newsSince(before, v) : [];
    if (items.length) setTimeout(() => showNews(v, items), 1500);
    if (S.settings.seenVersion !== v) { S.settings.seenVersion = v; save(); }
  }).catch(() => {});
})();
