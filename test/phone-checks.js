/* global state, save, render, go, views, actions, current, view, todayStr, Logic, applySettings, markerUI, aiJob, askAI, timer, changeActions, fromSaved */
// Runs inside the page (see phone-test.js): the newer features, with a pretend AI. Returns what went wrong.
// eslint-disable-next-line no-unused-expressions
(async () => {
  'use strict';
  const out = [], wait = ms => new Promise(r => setTimeout(r, ms)), ok = (what, v) => { if (!v) out.push(what); };
  const until = async f => { for (let i = 0; i < 80 && !f(); i++) await wait(50); return f(); };
  const $ = s => document.querySelector(s), click = s => { const e = typeof s === 'string' ? $(s) : s; if (!e) { out.push(`nothing to press: ${s}`); return; } e.click(); };
  const submit = s => { const f = $(s); if (f) f.requestSubmit(); else out.push(`no form: ${s}`); };
  const keepState = JSON.stringify(state);
  window.confirm = () => true;

  // ---------- A pretend AI ----------
  let answer = null, asked = []; const real = window.api.chat;
  window.api.chat = async (cfg, msgs, opts) => { asked.push({ msgs, opts }); return answer(msgs, opts); };
  const mark = awarded => ({ ok: true, data: { points: [{ point: 'large surface area', evidence: 'big surface', awarded: true, marks: 1, lost: 'none' }, { point: 'thin wall', evidence: awarded > 1 ? 'thin' : '', awarded: awarded > 1, marks: 1, lost: awarded > 1 ? 'none' : 'technique' }], mark_scheme_used: 'official', confidence: 'high', diagram: '', strengths: [], missing: [], next_steps: [], model_answer: 'm', examiner_comment: 'c' } });
  state.settings.secondOpinion = false; state.settings.autoFix = true;
  const fillMarker = text => { go('home'); Object.assign(markerUI, { bulk: false, question: 'How is a root hair cell adapted?', marks: 2, scheme: 'large surface area (1)\nthin wall (1)', typed: text, topic: 'Cells', qtype: 'points', html: '' }); go('marker'); };

  // Mark: the words that earned marks are shown, the lost mark goes in the notebook and becomes a card.
  answer = () => mark(1); state.mistakes = []; state.decks = []; state.results = [];
  fillMarker('It has a big  surface and <b>hairs</b>'); click('[data-act=mark-go]');
  ok('marked', await until(() => $('#mark-out .score')));
  ok('highlight', $('mark.earned')?.textContent === 'big  surface' && !$('#mark-out b > b, .earned b'));
  ok('mistake notebook', state.mistakes.length === 1 && state.mistakes[0].why === 'technique');
  ok('lost mark became a card', state.decks.some(d => d.name === 'Fix: Cells' && d.cards.length === 1));
  ok('asked with a fixed shape and more thinking', asked.at(-1).opts.schema?.type === 'object' && asked.at(-1).opts.effort === 'medium');
  go('progress'); ok('notebook page', /Exam technique/.test(view.textContent) && /Needs work/.test(view.textContent));
  // I disagree
  go('marker'); answer = () => mark(2); click('[data-act=disagree]');
  await until(() => $('.overlay input')); $('.overlay input').value = 'I wrote thin'; submit('.overlay form');
  ok('second check', await until(() => /1 → 2 out of 2/.test(view.textContent)));
  ok('second check corrects My progress', state.results.at(-1)?.pct === 100 && asked.at(-1).opts.effort === 'high');

  // Cancel
  let stopIt; answer = (m, o) => new Promise(r => { stopIt = () => r({ ok: false, cancelled: true }); window.api.chatCancel = id => { if (id === o.id) stopIt(); }; });
  fillMarker('another answer'); click('[data-act=mark-go]');
  ok('Cancel button', await until(() => $('.ai-stop'))); click('.ai-stop');
  ok('cancelled calmly', await until(() => /Stopped/.test($('#mark-out').textContent)) && !$('.ai-stop') && !state.markQueue.length && !$('[data-act=mark-go]').disabled);

  // No AI: saved for later, then marked by itself.
  answer = () => ({ ok: false, limit: true, error: 'limit' });
  fillMarker('a third answer'); click('[data-act=mark-go]');
  ok('waits to be marked', await until(() => /Saved to mark later/.test($('#mark-out').textContent)) && state.markQueue.length === 1);
  await window.runMarkQueue(); ok('still waiting', state.markQueue.length === 1);
  answer = () => mark(2); await window.runMarkQueue();
  ok('marked later', state.markQueue.length === 0 && state.marked[0].awarded === 2);

  // A long bulk set is sorted in batches, and a question the AI left out is shown.
  const ns = Array.from({ length: 12 }, (_, i) => String(i + 1));
  answer = (m, o) => {
    if (o.schema?.properties.numbers) return { ok: true, data: { numbers: ns } };
    if (o.schema?.properties.questions) { const only = m[1].content.match(/ONLY these questions[^:]*: ([^.]+)\./)[1].split(', '); return { ok: true, data: { questions: only.filter(n => n !== '7').map(n => ({ n, question: `Q ${n} text`, marks: 2, case: '', scheme: 'x (1)', answer: 'big surface', drawn: false })) } }; }
    return mark(1);
  };
  markerUI.bulk = true; go('marker'); asked = [];
  $('#bulk-form [name=bq]').value = ns.map(n => `${n}. question ${'x'.repeat(1200)}`).join('\n'); $('#bulk-form [name=ba]').value = ns.join(' ');
  click('[data-act=bulk-go]');
  ok('bulk in batches', await until(() => /Total: 11 \/ 22/.test(view.textContent)) && /1 question not marked/.test(view.textContent) && asked.filter(a => a.opts.schema?.properties.questions).length === 2);
  markerUI.bulk = false;

  // Past paper
  answer = (m, o) => (o.schema?.properties.title ? { ok: true, data: { title: 'June Paper 1', questions: [{ n: '1', question: 'Why?', marks: 2, case: '', scheme: ['a (1)', 'b (1)'], type: 'points', topic: 'Cells' }, { n: '2', question: 'How?', marks: 2, case: 'Fig <i>1</i>', scheme: [], type: 'points', topic: 'Cells' }] } } : mark(1));
  window.api.notesPick = async () => ({ ok: true, data: [{ name: 'p.pdf', pages: ['1. Why? [2 marks] '.repeat(20)] }] });
  go('paper'); click('[data-act=paper-pdf][data-key=paper]'); ok('paper chosen', await until(() => /p\.pdf/.test(view.textContent)));
  submit('#paper-form'); ok('questions found', await until(() => $('#paper-q')) && state.paperRuns[0].qs.length === 2);
  const box = $('#paper-q textarea'); box.value = 'big surface'; box.dispatchEvent(new Event('input', { bubbles: true })); submit('#paper-q');
  ok('paper question marked', await until(() => state.paperRuns[0].qs[0].awarded === 1) && await until(() => /1 \/ 2/.test(view.textContent)));
  click([...document.querySelectorAll('[data-act=paper-jump]')].at(-1)); ok('next question, text is safe', /Question 2/.test(view.textContent) && !view.querySelector('.case i'));
  click('[data-act=paper-done]'); ok('paper score saved', state.pastPapers[0]?.got === 1 && state.pastPapers[0].max === 2);
  click('[data-act=paper-close]');

  // Undo
  click('[data-act=paper-del]'); ok('deleted', !state.paperRuns.length); click('#toast [data-undo]'); ok('undo', state.paperRuns.length === 1);
  state.decks = [{ id: 'd1', name: 'Deck', subject: 'Biology', cards: [{ id: 'c1', front: 'a', back: 'b' }, { id: 'c2', front: 'c', back: 'd' }] }];
  actions['card-del']({ dataset: { deck: 'd1', id: 'c1' } }); actions['deck-del']({ dataset: { id: 'd1' } });
  ok('deck gone', !state.decks.length && state.trash.length === 2);
  go('settings'); click('[data-act=trash-back]'); click('[data-act=trash-back]');
  ok('deck and card back in place', state.decks[0]?.cards.map(c => c.id).join() === 'c1,c2' && !state.trash.length);
  const scores = state.results.length; actions['results-clear'](); ok('scores cleared', !state.results.length); click('#toast [data-undo]'); ok('scores back', state.results.length === scores);

  // Today
  state.decks = []; state.tasks = [{ id: 'k', text: 'Essay plan', subject: 'English', day: todayStr() }]; delete state.day;
  state.results = [{ subject: 'Biology', topic: 'Cells', pct: 20, date: '2020-01-01', kind: 'mark' }];
  go('home'); ok('today: retest, then the task', state.day.items.map(i => i.kind).join() === 'retest,task' && /Retest: Cells/.test(view.textContent));
  click('.today [data-act-change=plan-tick]'); ok('ticked', state.day.items[0].done);
  ok('one main action', document.querySelectorAll('#view .btn.big').length - document.querySelectorAll('#view details:not([open]) .btn.big').length === 1);

  // ---------- The 1.25 look: bottom bar, Ctrl+K box, lists shown as buttons, full-screen timer, icons ----------
  document.querySelector('.tabbar [data-tab=cards]').click(); ok('bottom bar opens a page', current === 'cards' && document.querySelector('.tabbar [aria-current]').dataset.tab === 'cards');
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true }));
  { const box = document.querySelector('#palette input'); ok('Ctrl+K opens', box);
    if (box) { box.value = 'planner'; box.dispatchEvent(new Event('input')); box.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); ok('Ctrl+K goes to the page', current === 'planner' && !document.querySelector('#palette')); } }
  go('practice'); { const sel = view.querySelector('select[name=difficulty]'); sel.parentElement.querySelector('[data-v=harder]').click(); ok('difficulty buttons set the list', sel.value === 'harder' && sel.parentElement.querySelector('.on').dataset.v === 'harder'); }
  go('focus'); { const sel = view.querySelector('select[name=work]'); sel.parentElement.querySelector('[data-v="25"]').click(); ok('timer length buttons save', Number(state.settings.work) === 25); view.querySelector('select[name=work]').parentElement.querySelector('[data-v="15"]').click(); }
  actions.zen(); ok('full screen hides the menu', getComputedStyle(document.querySelector('.tabbar')).display === 'none'); go('home'); ok('leaving the page ends full screen', !document.body.classList.contains('zen'));
  toast('✅ Saved'); for (let i = 0; i < 40 && !document.querySelector('#toast .ic-circlecheck'); i++) await wait(25); { const t = document.querySelector('#toast'); ok('icon in a message, words kept', t.querySelector('.ic-circlecheck') && t.textContent === '✅ Saved'); }
  { const n = document.createElement('div'); n.contentEditable = 'true'; n.textContent = 'my 🔥 note'; view.append(n); await new Promise(r => setTimeout(r, 30)); ok("a student's own emoji stay", !n.querySelector('.ic')); n.remove(); }

  // ---------- Test paper PDF: questions one after another, no answer lines, fractions big enough to read ----------
  { const q = { question: 'Given that \\(f(x) = \\frac{x^3 - 4x}{2x^{\\frac{3}{2}}}\\).\n(a) Write it as \\(ax^p + bx^q\\). [3]\n(b) Find \\(f(8)\\). [3]', marks: 6, mark_scheme: ['M1 for \\(x^{-\\frac{1}{2}}\\)'], subject: 'Maths', level: 'alevel' };
    const box = document.createElement('div'); box.innerHTML = paperHtml([q, q], { subject: 'Maths', level: 'alevel' }, false);
    ok('no answer lines', !box.querySelector('.line') && box.querySelectorAll('.q').length === 2); ok('every part is there', /\(a\)[\s\S]*\[3\][\s\S]*\(b\)[\s\S]*\[3\]/.test(box.querySelector('.t').textContent));
    ok('says to use lined paper', /own lined paper/.test(box.textContent)); ok('big fractions', /displaystyle[\s\S]*\^\{\\tfrac/.test(box.querySelector('annotation').textContent));
    ok('no lines on the mark scheme', /Question 2/.test(paperHtml([q, q], { subject: 'Maths', level: 'alevel' }, true)));
    const bad = MathsBook.questions().filter(m => { const d = document.createElement('div'); d.innerHTML = paperHtml([m], { subject: 'Maths', level: 'alevel' }, false) + paperHtml([m], { subject: 'Maths', level: 'alevel' }, true); const small = document.createElement('div'); small.innerHTML = esc([m.question, ...m.mark_scheme, m.model_answer].join('\n')); renderMath(small); return d.querySelectorAll('.katex').length < small.querySelectorAll('.katex').length; });
    ok('print maths all drawn: ' + bad.map(m => m.id), !bad.length); }

  // ---------- Easy to read: every colour theme, and the biggest text ----------
  const lum = c => { const [r, g, b] = c.map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const rgb = s => { const n = (s.match(/[\d.]+(?:e-?\d+)?/g) || [0, 0, 0, 0]).map(Number); return s.startsWith('color(') ? n.map((v, i) => (i < 3 ? v * 255 : v)) : n; }; // color-mix() gives "color(srgb 0.9 0.9 0.8)"
  const over = (a, b) => { const t = a[3] ?? 1; return [0, 1, 2].map(i => a[i] * t + b[i] * (1 - t)); };
  const back = e => { const layers = []; for (let x = e; x; x = x.parentElement) { const s = getComputedStyle(x); if (s.backgroundImage !== 'none') return null; const c = rgb(s.backgroundColor); if ((c[3] ?? 1) > 0) layers.push(c); if ((c[3] ?? 1) === 1) break; } return layers.reverse().reduce((b, c) => over(c, b), [255, 255, 255]); };
  document.body.classList.add('reduce-motion');
  const style = document.createElement('style'); style.textContent = '* { transition: none !important; animation: none !important; }'; document.head.append(style);
  const tints = ['cream', 'blue', 'green', 'peach', 'grey', 'dark', 'lavender', 'mint', 'sunset', 'night'], seen = new Set();
  for (const tint of tints) {
    state.settings.tint = tint; applySettings();
    for (const v of Object.keys(views)) {
      go(v);
      for (const e of document.querySelectorAll('#view *, .side *, nav *')) {
        if (e.closest('.katex, svg, [disabled], [hidden]') || ![...e.childNodes].some(n => n.nodeType === 3 && n.data.trim()) || !e.getClientRects().length) continue;
        const pic = e.classList.contains('ic'), s = getComputedStyle(e), b = back(pic ? e.parentElement : e); if (!b || Number(s.opacity) < 1) continue;
        const a = lum(over(rgb(s.color), b)), c = lum(b), ratio = (Math.max(a, c) + 0.05) / (Math.min(a, c) + 0.05), size = parseFloat(s.fontSize), big = pic || size >= 24 || (size >= 18.6 && Number(s.fontWeight) >= 700);
        if (ratio < (big ? 3 : 4.5)) { const k = `${tint}: ${e.tagName.toLowerCase()}.${e.className} ${s.color} on ${b.map(Math.round)} = ${ratio.toFixed(2)}`; if (!seen.has(k)) { seen.add(k); if (seen.size <= 25) out.push(`hard to read, ${v}, ${k}`); } }
      }
    }
  }
  state.settings.tint = 'cream'; state.settings.size = 28; applySettings();
  for (const v of Object.keys(views)) {
    go(v);
    const wide = view.scrollWidth > view.clientWidth + 2 && [...view.querySelectorAll('*')].filter(e => e.getBoundingClientRect().right > view.getBoundingClientRect().right + 2 && !e.closest('.katex')).slice(0, 2).map(e => e.outerHTML.slice(0, 120)).join(' | ');
    ok(`biggest text, ${v} is wider than the screen: ${wide}`, !wide);
  }

  // ---------- v1.17 audit: work that used to get lost or counted wrongly ----------
  {
  const type = (sel, v) => { const e = document.querySelector(sel); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); };
  const send = (sel, vals) => { const f = document.querySelector(sel); for (const [k, v] of Object.entries(vals)) f.elements[k].value = v; f.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })); };
  Object.assign(essayUI, { question: 'Evaluate tax', marks: 12, shown: true, boxes: {} }); go('essay'); type('.essay-box[name=p0]', 'my point'); go('home'); go('essay');
  ok('essay plan is lost when the page is left', document.querySelector('.essay-box[name=p0]').value === 'my point');
  window.api.chat = async () => ({ ok: true, data: { type: 'points', awarded: 1, max: 1, points: [{ point: 'a', marks: 1, awarded: true, evidence: 'respiration' }], missing: [], confidence: 'high' } });
  Object.assign(mockUI, { phase: 'done', saved: false, mcqs: [], picks: [], written: [{ id: 'm1', question: 'State one use of glucose.', marks: 1, type: 'points', topic: 'T', subject: 'Biology', level: 'gcse', mark_scheme: ['respiration (1)'] }], answers: ['it is used in respiration'], ctx: { subject: 'Biology', level: 'gcse', topic: '' } });
  go('mock'); document.querySelector('[data-act=mockx-ai]').click();
  ok('mock answer does not reach the marker', document.querySelector('#mark-form [name=typed]').value === 'it is used in respiration');
  await actions['mark-go'](document.querySelector('[data-act=mark-go]'));
  ok('an AI-marked answer does not count in the mock exam', mockUI.saved && mockUI.written[0].got === 1);
  const scores = state.results.length; markerUI.counted = new Set(); await actions['mark-go'](document.querySelector('[data-act=mark-go]'));
  ok('the same answer is counted twice after a restart', state.results.length === scores);
  mockUI.phase = 'setup';
  actions.study({ dataset: { id: 'deleted' } }); actions['card-edit']({ dataset: { deck: 'deleted', id: 'x' } });
  go('planner'); const had = state.exams.length; send('#exam-form', { date: '2020-01-01' }); ok('an exam in the past is accepted', state.exams.length === had);
  go('english'); document.querySelector('[data-act=en-tab][data-k=essay]').click(); window.api.chat = async () => ({ ok: true, data: { aos: [{ ao: 'AO1', score: 30, max: 15 }, { ao: 'AO2', score: 5, max: 15 }], total: 99, max: 30 } });
  send('#ao-form', { marks: 30, text: 'word '.repeat(50) }); await new Promise(r => setTimeout(r, 500));
  ok('an essay can score more than its marks', document.querySelector('#ao-out h3')?.innerText === '20/30');
  }

  // A pasted link with no spaces does not push a page off the screen, and short words are left whole.
  {
    const link = 'https://example.com/' + 'verylongpath'.repeat(8);
    state.tasks.push({ id: 'lw', text: link, subject: 'Maths', day: todayStr() }); state.exams.push({ id: 'lw', subject: 'Maths', paper: link, date: new Date(Date.now() + 3 * 864e5).toLocaleDateString('en-CA') });
    state.decks.push({ id: 'lw', name: link, subject: 'Maths', cards: [{ id: 'lw1', front: link, back: 'Change: \\frac{1}{2} \\times 100 = 50', box: 1 }] });
    for (const v of ['home', 'planner', 'cards', 'cardbrowse']) { go(v); await new Promise(r => setTimeout(r, 60)); ok(`a long link makes ${v} wider than the screen`, view.scrollWidth <= view.clientWidth + 2); }
    ok('a short word is broken up', ![...document.querySelectorAll('.long-word')].some(e => !/\S{28,}/.test(e.textContent)));
  }
  // An Economics explanation shows the built-in diagram, not the AI's wrong one.
  {
    window.api.chat = async () => ({ ok: true, data: { title: 'Monopoly', big_idea: 'One seller.', steps: [], key_terms: [], exam_tips: [], common_mistakes: [], check_questions: [], diagram: { title: 'WRONG', x: [0, 10], y: [0, 10], lines: [{ label: 'MR', points: [[0, 9], [9, 0]] }], points: [{ x: 1, y: 1, label: 'MR = MC' }] } } });
    go('explain'); const f = document.querySelector('#explain-form');
    for (const [k, v] of [['subject', 'Economics'], ['level', 'alevel'], ['topic', 'Monopoly']]) if (f.elements[k]) { f.elements[k].value = v; }
    f.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })); await new Promise(r => setTimeout(r, 400));
    ok('the built-in monopoly diagram is not used: ' + view.innerText.slice(0, 120), /MC = MR, price ?from AR/.test(view.textContent) && !/WRONG/.test(view.textContent));
  }

  // The free AI is used up: Explain still teaches the topic, and the ready-made cards still go in.
  {
    window.api.chat = async () => ({ ok: false, limit: true, error: 'used up' });
    const say = async (subject, topic) => { go('explain'); const f = document.querySelector('#explain-form'); for (const [k, v] of [['subject', subject], ['level', 'alevel'], ['topic', topic]]) f.elements[k].value = v; f.requestSubmit(); await wait(250); };
    state.decks = []; state.folders = [];
    await say('Economics', 'Oligopoly'); ok('no lesson when the AI is used up', /few firms dominate/.test($('#explain-out').textContent) && $('#explain-out .graph-box svg') && /resting/.test($('#explain-out').textContent));
    click('[data-act=ready-topic]'); click('[data-act=ready-topic]'); ok('lesson cards are not added once', state.decks.length === 1 && state.decks[0].cards.length === 3 && state.decks[0].group === 'Economics');
    await say('Economics', 'cats'); ok('a made-up lesson', !$('#explain-out .step'));
    go('cards'); click('[data-act=ready-open]'); const add = document.querySelectorAll('[data-act=ready-add]'); ok('ready-made cards list', add.length >= 9); const want = Number(add[0].closest('.ready-row').textContent.match(/(\d+) cards/)[1]); const name = add[0].dataset.name; add[0].click();
    ok('a part of the ready-made cards', state.decks.find(d => d.name === name)?.cards.length === want); click('[data-act=ready-open]');
    // Leaving the page while the AI rewrites an explanation used to stop with an error.
    window.api.chat = async () => { await wait(80); return { ok: true, data: 'text' }; }; go('explain'); changeActions.reword({ value: 'shorter' }); go('home'); await wait(200);
  }
  // The AI can't mark: the answer is kept for later, and the app says which mark scheme points it can see.
  {
    const chat = window.api.chat, waiting = state.markQueue.length; window.api.chat = async () => ({ ok: false, limit: true, error: 'used up' });
    const q = LongBook.questions('Edexcel').find(x => x.topic === 'Contestable markets'); practiceUI.data = { questions: [q] }; go('practice'); click('[data-act=q-mark]');
    document.querySelector('#mark-form').elements.typed.value = 'Low sunk costs and low barriers to entry mean that new firms can use hit-and-run entry.'; click('[data-act=mark-go]'); await wait(400);
    const out = $('#mark-out').textContent; ok('no word check when the AI is used up', /You seem to have theseLow sunk costs/.test(out) && /could not see these[^]*collude/.test(out) && /not a mark/.test(out) && state.markQueue.length === waiting + 1);
    state.markQueue = []; window.api.chat = chat;
  }
  // Questions with new numbers: they come when the bank is used up, the button changes the numbers, and each tick is one mark.
  {
    const chat = window.api.chat, seen = state.seen; window.api.chat = async () => ({ ok: false, error: 'busy' });
    const t = 'Pure Year 1 Ch 12: Differentiation', ask = async count => { go('practice'); const f = $('#practice-form'); Object.entries({ subject: 'Maths', level: 'alevel', topic: t, count, maxMarks: 25 }).forEach(([k, v]) => { f.elements[k].value = v; }); f.requestSubmit(); for (let i = 0; i < 80 && !(practiceUI.data || practiceUI.html); i++) await wait(50); await wait(50); return practiceUI.data?.questions || []; };
    state.seen = MathsBook.questions().map(q => q.id); const got = await ask(4), fresh = got.filter(q => q.source === 'fresh');
    ok('no questions with new numbers when the bank is used up: ' + got.map(q => q.id + ' ' + q.topic).join(', '), got.length === 4 && fresh.length === 2 && new Set(fresh.map(q => FreshBook.keyOf(q.id))).size === 2 && got.every(q => /Differentiation/.test(q.topic)));
    const again = $('[data-act=q-again]'), card = again.closest('.q-card'), i = card.dataset.i, was = practiceUI.data.questions[i].question; again.click(); await wait(30);
    const now = practiceUI.data.questions[i], box = document.querySelector(`.q-card[data-i="${i}"]`); ok('"new numbers" keeps the old numbers', now.question !== was && FreshBook.keyOf(now.id) && state.seen.includes(now.id));
    box.querySelector('[data-act=q-self]').click(); box.querySelectorAll('[name=pt]')[0].click(); box.querySelector('[data-act=q-self-done]').click(); ok('one tick is not one mark: ' + box.querySelector('.self').textContent.slice(0, 20), box.querySelector('.self').textContent.trim().startsWith('1 / ' + now.marks));
    ok('new-number questions are wider than the screen', view.scrollWidth <= view.clientWidth + 2 && !view.querySelector('.katex-error'));
    practiceUI.data = null; state.seen = seen; window.api.chat = chat;
  }
  // My progress stays quick with years of results.
  {
    const old = state.results; state.results = Array.from({ length: 4000 }, (_, i) => ({ date: '2026-01-' + String(1 + i % 28).padStart(2, '0'), subject: 'Economics', topic: 'Topic ' + i % 100, pct: i % 100, kind: 'mark' }));
    const from = Date.now(); go('progress'); ok('My progress is slow with many results', Date.now() - from < 1500); state.results = old;
  }
  // A damaged save (a deck, note or list with nothing in it) still opens.
  {
    const s = fromSaved({ decks: [{ id: 'a', name: 'A' }, null], notes: [{ id: 'n', name: 'N' }], results: null, focusLog: null, tasks: 'x', settings: null, exams: [{ id: 'e', subject: 'Maths' }], marked: [{ id: 'm' }] });
    ok('a damaged save is not repaired', s.decks.length === 1 && Array.isArray(s.decks[0].cards) && Array.isArray(s.notes[0].pages) && Array.isArray(s.results) && s.tasks.length === 0 && s.exams.length === 0 && s.marked[0].question === '' && typeof s.focusLog === 'object' && s.settings.size > 0);
  }

  // Imported decks can be deleted from the list: one, or a whole folder. Undo brings a folder back whole.
  {
    const mk = (id, group) => ({ id, name: 'Deck ' + id, subject: 'Maths', group, cards: [{ id: id + 'c', front: 'q', back: 'a', box: 1 }] });
    state.decks = [mk('w1', 'Imp'), mk('w2', 'Imp::Unit 1'), mk('w3', 'Imp::Unit 1'), mk('w4', 'Other'), mk('w5', '')]; state.folders = ['Imp', 'Imp::Empty'];
    Object.assign(cardsUI, { open: null, studying: null, tab: '' }); go('cards'); await new Promise(r => setTimeout(r, 60));
    const ids = () => state.decks.map(d => d.id).join(), del = s => document.querySelector(s)?.click();
    ok('the deck list with ✕ is wider than the screen', view.scrollWidth <= view.clientWidth + 2);
    del('.dl-del[data-id=w5]'); ok('✕ does not delete one deck: ' + ids(), ids() === 'w1,w2,w3,w4');
    del('.dl-folder .dl-del[data-path="Imp"]'); ok('✕ does not delete a folder and its decks: ' + ids(), ids() === 'w4' && !folderPaths().some(p => p.startsWith('Imp')));
    del('#toast [data-undo]'); ok('undo does not bring the folder back: ' + ids(), state.decks.length === 4 && folderPaths().includes('Imp::Unit 1') && state.decks.every(d => d.cards.length === 1));
    cardsUI.open = 'folder:Imp'; go('cards'); render(); del('[data-act=folder-del]'); ok('"keep decks" loses decks', state.decks.length === 4 && !folderPaths().includes('Imp'));
    const no = window.confirm; window.confirm = () => false; cardsUI.open = null; render(); del('.dl-del'); window.confirm = no; ok('a deck goes even when the student says no', state.decks.length === 4);
  }

  // ---------- The 1.35 audit ----------
  {
    const no = window.confirm, day = todayStr(); let asked = 0;
    const deck = { id: 'q1', name: 'Audit', subject: 'Maths', cards: [{ id: 'qa', front: 'f1', back: 'b1', box: 1 }, { id: 'qb', front: 'f2', back: 'b2', box: 1 }] };
    // Storage is full: the oldest deleted things make room, and only then is the student told.
    state.trash = [{ id: 1 }, { id: 2 }, { id: 3 }]; state.aiCache = { a: { t: 1, data: 1 } }; state.dataCache = {};
    ok('full storage: saved AI answers go first', makeRoom() && state.trash.length === 3 && !Object.keys(state.aiCache).length);
    makeRoom(); ok('then the oldest deleted things', state.trash.length === 1 && state.trash[0].id === 1); makeRoom(); ok('it stops when nothing is left', makeRoom() === false && !state.trash.length);
    // Cards added twice, and none at all.
    state.decks = [deck]; ok('putCards adds a card twice', putCards('q1', [{ front: 'F1', back: 'b1' }, { front: 'n', back: 'm' }, { front: 'n', back: 'm' }]) === 1 && deck.cards.length === 3);
    ok('no cards makes an empty deck', addCards('Empty one', 'Maths', []) === 0 && state.decks.length === 1);
    // Undo gives today's count back.
    state.activity[day] = 5; cardsUI.graded = new Set(); go('cards'); actions.study({ dataset: { id: 'q1' } }); await wait(30);
    if (cardsUI.queue.length) { actions.grade({ dataset: { g: 'good' } }); const up = state.activity[day]; actions['card-undo'](); ok('undo keeps the count: ' + up + ' ' + state.activity[day], up === 6 && state.activity[day] === 5); } else ok('no cards to study', false);
    actions['study-stop']?.({ dataset: {} }); cardsUI.studying = null;
    // Ticking a task on and off is one piece of work, and it counts wherever it is ticked.
    const t = { id: 't35', text: 'x', day, done: false }; state.activity[day] = 0; tickTask(t, true); tickTask(t, false); tickTask(t, true); ok('a task ticked twice counts twice', state.activity[day] === 1 && t.done);
    // Warm-up: no steps is not a finished warm-up; its grades reach Daily cards.
    state.warmups = {}; warmUI.steps = []; warmUI.i = 0; go('warmup'); ok('an empty warm-up counts as done', !state.warmups[day] && /Start/.test(view.textContent) && !/NaN/.test(view.innerHTML));
    state.daily = { d: { day: Logic.today(), ids: ['qa'], done: [] } }; const g = gradeAway(deck.cards[0], 'good'); ok('a warm-up card is still due in Daily cards', state.daily.d.done.includes('qa') && g.hist.at(-1) === 100); state.daily = {};
    // Real minutes, not blocks times 25.
    state.settings.work = 25; state.focusLog = { a: 2, b: 1 }; state.focusMins = { b: 5 }; ok('focus minutes', focusMinutes(['a', 'b', 'c']) === 55); state.focusLog = {}; state.focusMins = {};
    // "5 minutes" in the middle of a block carries on with it.
    go('focus'); timerReset('work'); timer.left = timer.total - 60; if (timer.running) timerToggle(); const left = timer.left; document.querySelector('#calm-btn')?.click(); document.querySelector('[data-calm=go]')?.click(); ok('a block under way is thrown away: ' + timer.total + ' ' + timer.left, Math.abs(timer.left - left) <= 1 && timer.total > 300 && timer.running); timerToggle(); timerReset('work');
    // Stopping a test: asks, and the answered questions count as seen.
    const qs = ['m1', 'm2'].map(id => ({ id, question: id, options: ['a', 'b'], answer: 0, why: '' })); state.mcqSeen = []; Object.assign(mcqUI, { phase: 'test', mode: 'exam', qs, picks: [0], i: 0, ends: Date.now() + 9e5, ctx: { subject: 'Maths', level: 'igcse', topic: '' } });
    window.confirm = () => { asked++; return false; }; actions['mcq-quit'](); ok('a test stops without asking', asked === 1 && mcqUI.phase === 'test'); window.confirm = () => true; actions['mcq-quit'](); ok('answered questions come up again', mcqUI.phase === 'setup' && state.mcqSeen.join() === 'm1');
    ok('IGCSE gets GCSE time', Math.abs(mcqEnd(20, 'igcse') - mcqEnd(20, 'gcse')) < 50 && mcqEnd(20, 'alevel') > mcqEnd(20, 'igcse') + 60000);
    // Typed words are not replaced by a photo's without asking.
    markerUI.typed = 'my essay'; window.confirm = () => false; ok('typed answer replaced', keepTyped() === false); markerUI.typed = ''; ok('asks for nothing', keepTyped() === true); window.confirm = no;
    // A mistyped past paper goes with its score.
    state.results = [{ date: day, subject: 'Maths', topic: 'Past paper', pct: 7, kind: 'paper' }, { date: day, subject: 'Maths', topic: 'Surds', pct: 7, kind: 'mark' }]; state.pastPapers = [{ id: 'p35', name: 'x', subject: 'Maths', pct: 7 }]; go('progress'); actions['pp-del']({ dataset: { id: 'p35' } }); ok('the wrong paper score stays', state.results.length === 1 && state.results[0].kind === 'mark');
    ok('raw error words', !/map/.test(plainError('x.map is not a function')) && plainError('Type a tag first.') === 'Type a tag first.');
    // Work saved in another tab is taken in; the pages keep the same object.
    const same = state; window.dispatchEvent(new CustomEvent('fr-other-tab', { detail: JSON.stringify({ ...state, tasks: [{ id: 'other', text: 'from the other tab', day, done: false }] }) })); ok('the other tab is not taken in', state === same && state.tasks.some(x => x.id === 'other'));
    window.dispatchEvent(new CustomEvent('fr-other-tab', { detail: '{broken' })); if (window.api.addNew) { const theirs = JSON.stringify(state); state.tasks.push({ id: 'mine', text: 'typed just now', day, done: false }); save(); window.dispatchEvent(new CustomEvent('fr-other-tab', { detail: theirs })); ok('a change made in the same moment is lost', state.tasks.some(x => x.id === 'mine') && save.t); } ok('a broken message does harm', state.tasks.some(x => x.id === 'other'));
  }

  // ---------- The 1.36 audit ----------
  {
    const day = todayStr(), stop = async () => ({ ok: false, cancelled: true }), was = window.confirm; window.confirm = () => true;
    // Cancel means cancel: nothing starts, nothing is scored.
    window.api.chat = stop; mockUI.phase = ''; go('home'); await mockStart({ subject: 'Economics', level: 'alevel', board: 'AQA', topic: 'zzqx no such topic', mins: 90 }, null).catch(() => {}); ok('cancelled mock exam starts', mockUI.phase !== 'test');
    state.notes = [{ id: 'n36', name: 'N', typed: true, subject: 'Maths', text: 'Osmosis moves water. Diffusion moves particles down a gradient.', pages: ['x'], chunks: [], updated: 1 }]; state.results = [];
    window.api.chat = async () => ({ ok: true, data: { sections: [{ heading: 'h', points: ['Osmosis moves water'] }] } });
    go('notes'); changeActions['note-sel']?.({ dataset: { id: 'n36' }, checked: true }); render(); document.querySelector('#dump-form')?.requestSubmit(); await wait(60);
    const box = document.querySelector('#dump-text'); if (box) { box.value = 'osmosis moves water around'; window.api.chat = stop; await actions['dump-check'](document.querySelector('[data-act=dump-check]')); ok('cancelled brain dump is scored', !state.results.length); actions['dump-stop'](); } else ok('no brain dump box', false);
    explainUI.ctx = { topic: 'PED', subject: 'Economics', level: 'alevel', board: 'AQA' }; explainUI.data = { title: 'PED', steps: [], key_terms: [] }; const wrap = document.createElement('div'); wrap.innerHTML = '<button></button><div class="mindmap-out"></div>'; document.body.append(wrap); await actions.mindmap(wrap.firstChild); ok('cancelled mind map is drawn', wrap.children.length === 2 && !wrap.textContent); wrap.remove();
    // The topics go to the subject they were asked for.
    state.checklist = {}; Object.assign(state.settings, { subject: 'Economics', level: 'alevel', board: 'AQA' }); const key = 'Economics|alevel|AQA'; window.api.chat = async () => { await wait(40); return { ok: true, data: { topics: ['T36'] } }; };
    go('checklist'); const asked36 = actions['ck-ai'](document.querySelector('[data-act=ck-ai]')); state.settings.subject = 'Maths'; go('home'); await asked36; ok('topics on the wrong checklist', state.checklist[key]?.length === 1 && Object.keys(state.checklist).length === 1 && current === 'home');
    // Undoing the only answer of the day: not a revision day.
    state.decks = [{ id: 'u1', name: 'U', subject: 'Maths', cards: [{ id: 'ua', front: 'f', back: 'b', box: 1 }] }]; state.activity = {}; cardsUI.graded = new Set(); go('cards'); actions.study({ dataset: { id: 'u1' } }); await wait(30);
    if (cardsUI.queue.length) { actions.grade({ dataset: { g: 'good' } }); actions['card-undo'](); } ok('an undone answer keeps the streak', !(day in state.activity)); cardsUI.studying = null;
    // Photos arriving after the student left do not redraw another page.
    markerUI.answer = []; go('home'); view.dataset.t = '1'; const h = view.firstChild; addImages('answer')(['data:,']); ok('a photo redraws another page', view.firstChild === h && markerUI.answer.length === 1); markerUI.answer = [];
    // Dragging a file or text over the decks is not dragging a deck.
    go('cards'); const row = document.querySelector('[data-deck-drop]'), ev = new Event('dragover', { bubbles: true, cancelable: true }); row?.dispatchEvent(ev); ok('any drag lights up the decks', row && !ev.defaultPrevented && !document.querySelector('.drop-over'));
    // Notes: text after a stray </div> is kept.
    const got = window.noteMerge([{ id: 'h36', name: 'h', subject: '', text: '', html: '<p>one</p></div><p>two</p><script>1</script>', updated: Date.now() }]), note = state.notes.find(n => n.id === 'h36'); ok('text after a stray </div> is lost', got && /one[\s\S]*two/.test(note.text) && !/script/.test(note.html));
    // The oldest paper goes to Recently deleted; empty topics match nothing.
    state.trash = []; state.paperRuns = [{ id: 'old36', title: 'Old', qs: [] }]; window.undoable(() => { state.paperRuns = []; }); ok('a removed paper is gone for good', state.trash[0]?.items[0].o.id === 'old36');
    // The tax sentence compares with the price without the tax.
    go('lab'); ['d', 'tax'].forEach((n, i) => changeActions.lab?.({ name: n, value: ['2', '1'][i], type: 'range', dataset: {} })); const t36 = view.textContent.match(/makes the price ([\d.]+) higher.*?the rest \(([-\d.]+)\)/); ok('tax share: ' + t36?.[0], t36 && Math.abs(Number(t36[1]) + Number(t36[2]) - 1) < 0.02 && Number(t36[1]) < 1 && Number(t36[2]) > 0);
    // 1.43: line breaks stay when a card is edited, and its picture's name is kept.
    state.decks = [{ id: 'd43', name: 'D', subject: 'Maths', cards: [{ id: 'c43', front: 'one\ntwo', back: 'b "q" <i>', box: 1, pic: 'p.png' }] }]; cardsUI.studying = null; cardsUI.open = 'd43'; cardsUI.panels.list = true; go('cards'); await wait(30);
    const holder = document.createElement('div'); holder.innerHTML = '<div class="task"><button data-deck="d43" data-id="c43"></button></div>'; view.append(holder); actions['card-edit'](holder.querySelector('button')); submit('.edit-card'); await wait(30);
    const c43 = state.decks[0].cards[0]; ok('editing a card lost a line break: ' + JSON.stringify(c43), c43.front === 'one\ntwo' && c43.back === 'b "q" <i>' && c43.pic === 'p.png');
    // Cards that are only a picture: each is kept, and the same file again adds nothing.
    const pick = window.api.cardsImport, dot = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', pics = ['a.png', 'b.png'].map(pic => ({ front: '(see picture)', back: 'Name it', img: dot, pic }));
    state.decks = [{ id: 'o43', name: 'Pics', group: '', subject: 'Maths', cards: [{ id: 'old', front: '(see picture)', back: 'Name it', box: 1 }] }]; window.api.cardsImport = async () => ({ ok: true, data: [{ name: 'Pics', cards: pics }] });
    for (let i = 0; i < 2; i++) await actions['anki-import'](document.createElement('button'));
    const n43 = state.decks.flatMap(d => d.cards).map(c => c.pic).join(); ok('picture cards: ' + n43, n43 === 'a.png,b.png');
    const b43 = document.createElement('button'); window.api.cardsImport = async () => { throw new Error('x'); }; await actions['anki-import'](b43); ok('the import button is stuck after an error', !b43.disabled); window.api.cardsImport = pick;
    // A key held down does not run through the questions.
    Object.assign(mcqUI, { phase: 'test', mode: 'learn', again: false, i: 0, picks: [0], ctx: { subject: 'Maths', level: 'alevel', topic: '' }, ends: Date.now() + 1e6, qs: [1, 2, 3].map(n => ({ id: 'k' + n, question: 'Q' + n, options: ['a', 'b', 'c', 'd'], answer: 0, why: '', subject: 'Maths', level: 'alevel', topic: 'T' })) }); go('mcq'); document.activeElement?.blur?.();
    for (let i = 0; i < 4; i++) document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', repeat: i > 0, bubbles: true })); ok('a held key skips questions: ' + mcqUI.i, mcqUI.i === 1);
    state.activity = {}; actions['mcq-quit'](); ok('learning with multiple choice is not a revision day', state.activity[day] === 1);
    // Splitting a card with "answer side first" on keeps the sides the right way round.
    state.settings.cardReverse = true; const ai43 = window.api.chat; let said43 = ''; window.api.chat = async (c, m) => { said43 = m[1].content; return { ok: true, data: { cards: [{ front: 'f1', back: 'b1' }, { front: 'f2', back: 'b2' }] } }; };
    state.decks = [{ id: 's43', name: 'S', subject: 'Maths', cards: [{ id: 'sc', front: 'FRONT43', back: 'BACK43', box: 1 }] }]; go('cards'); actions.study({ dataset: { id: 's43' } }); await wait(30); await actions['card-split'](document.createElement('button')); window.api.chat = ai43; state.settings.cardReverse = false;
    ok('a split card is the wrong way round: ' + said43.slice(0, 90), /Front: FRONT43\nBack: BACK43/.test(said43) && state.decks[0].cards.length === 2); cardsUI.studying = null;
    window.confirm = was;
  }

  // ---------- The 1.44 audit ----------
  {
    const day = todayStr(), was = window.confirm, chat = window.api.chat; let asked = 0; window.confirm = () => { asked++; return false; };
    const q44 = (id, o) => ({ id, subject: 'Economics', level: 'alevel', board: 'AQA', topic: 'T44', marks: 4, type: 'points', question: 'Question ' + id, mark_scheme: ['a (1)'], ...o });
    // Going back to the same question keeps what was typed; another question asks first.
    practiceUI.data = { questions: [q44('a44'), q44('b44')] }; go('practice'); const boxOf = i => { const d = document.createElement('div'); d.innerHTML = '<div data-src="practice" data-i="' + i + '"><button></button></div>'; return d.querySelector('button'); };
    markerUI.typed = ''; markerUI.answer = []; markerUI.html = ''; actions['q-mark'](boxOf(0)); markerUI.typed = 'my long answer'; go('practice'); actions['q-mark'](boxOf(0)); ok('the same question again clears the answer', markerUI.typed === 'my long answer' && !asked && current === 'marker');
    go('practice'); actions['q-mark'](boxOf(1)); ok('another question clears the answer', asked === 1 && markerUI.typed === 'my long answer'); markerUI.typed = '';
    window.confirm = () => true;
    state.bank = [q44('a44'), q44('b44')]; go('practice'); actions['bank-del']({ dataset: { id: 'a44' } }); ok('a removed question stays on the page', practiceUI.data.questions.length === 1 && state.bank.length === 1); practiceUI.data = null;
    // Teach it back: kept while typing, and an answer without a score is not a 0.
    explainUI.ctx = { topic: 'PED', subject: 'Economics', level: 'alevel', board: 'AQA' }; explainUI.data = { title: 'PED', steps: [], key_terms: [] }; explainUI.said = ''; go('explain'); await wait(30);
    const said = document.querySelector('#teach-form [name=said]'); if (said) { said.value = 'elasticity is how much demand reacts'; said.dispatchEvent(new Event('input', { bubbles: true })); ok('teach it back is not kept', /reacts/.test(explainUI.said));
      state.results = []; window.api.chat = async () => ({ ok: true, data: { verdict: 'fine' } }); submit('#teach-form'); await wait(80); ok('no score counts as 0', !state.results.length); } else ok('no teach form', false);
    // A test that is ready while the student is elsewhere waits, clock and all.
    explainUI.data = null; mcqUI.phase = 'setup'; go('mcq'); const real44 = mcqPool; const ctx44 = { subject: 'Economics', level: 'alevel', board: 'AQA', topic: '', count: 5 };
    const p44 = mcqStart(ctx44, null); go('home'); await p44; if (mcqUI.ready) { ok('the test started on another page', current === 'home' && mcqUI.phase !== 'test'); go('mcq'); ok('the test does not start on return', mcqUI.phase === 'test' && mcqUI.ends > Date.now() + 60000 && !mcqUI.ready); } else ok('the built-in test started at once', mcqUI.phase === 'test'); mcqUI.phase = 'setup'; mcqUI.ready = null;
    // Extra time is on the button as well as in the clock.
    state.settings.accessExtra = 25; practiceUI.data = { questions: [q44('c44', { marks: 20 })] }; practiceUI.ctx = { level: 'alevel' }; practiceUI.mockEnd = 0; go('practice'); const mb = document.querySelector('[data-act=mock-start]'); ok('the mini-mock hides the extra time: ' + mb?.dataset.mins, !mb || Number(mb.dataset.mins) === extraTime(Logic.mockMinutes(20, 'alevel'))); state.settings.accessExtra = 0; practiceUI.data = null;
    // The planner's card task can't be ticked while cards are due.
    state.decks = [{ id: 'd44', name: 'Zebra44', subject: 'Maths', cards: [{ id: 'x1', front: 'f', back: 'b', box: 1 }, { id: 'x2', front: 'f', back: 'b', box: 1, susp: true, lapses: 9 }] }]; cardsUI.studying = null; go('home'); document.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true })); const pal = document.querySelector('.pal input'); if (pal) { pal.value = 'zebra44'; pal.dispatchEvent(new Event('input')); pal.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); ok('quick search does not open the deck', current === 'cards' && cardsUI.open === 'd44'); } else ok('no quick search', false); go('cards'); actions['deck-open']({ dataset: { id: 'd44' } }); ok('a set-aside card counts as tricky', !/Tricky 1/.test(view.textContent));
    state.decks[0].cards.shift(); render(); ok('nothing to practise but the button works', document.querySelector('[data-cram="1"]')?.disabled); state.decks = [];
    // Essay plan: typed boxes are not cleared without asking.
    asked = 0; window.confirm = () => { asked++; return false; }; go('essay'); Object.assign(essayUI, { question: 'Evaluate x', marks: 25, shown: true, plan: null, boxes: { p0: 'my point' } }); render(); actions['essay-blank'](); ok('the plan boxes are cleared', asked === 1 && essayUI.boxes.p0 === 'my point'); essayUI.boxes = {}; essayUI.shown = false;
    // Settings search tells a screen reader which cards are open.
    go('settings'); await wait(60); const find = document.querySelector('#set-search, [name=set-search], .set-find input'); if (find) { find.value = 'font'; find.dispatchEvent(new Event('input', { bubbles: true })); await wait(30); const odd = [...document.querySelectorAll('.card[class*=fold], .card.open')].filter(c => { const h = c.querySelector('[aria-expanded]'); return h && !c.hidden && h.getAttribute('aria-expanded') !== String(c.classList.contains('open')); }); ok('a heading says closed while open', !odd.length); }
    // An edit of a note whose time is ahead wins over that note.
    state.notes = [{ id: 'n44', name: 'N', typed: true, subject: 'Maths', text: 'old', pages: ['old'], chunks: [], updated: Date.now() + 864e5 }]; const theirs = { id: 'n44', name: 'N', subject: 'Maths', text: 'new', updated: Logic3.laterThan(state.notes[0].updated) }; window.noteMerge([theirs]); ok('the newer edit of a note loses', state.notes[0].text === 'new');
    window.confirm = was; window.api.chat = chat;
  }

  // ---------- Clear mark schemes and "Similar question" ----------
  {
    const keep = { chat: window.api.chat, bank: state.bank, seen: state.seen }, sum = (n, extra) => ({ id: 's' + n, subject: 'Maths', level: 'gcse', topic: 'Algebra', chapters: [], marks: 2, type: 'calc', question: '(a) Solve \\(x + ' + n + ' = 9\\). [1]\n(b) Write \\(' + n + 'x\\) in full. [1]', case_study: '', graph: null, answer_graph: null, mark_scheme: ['A1 for \\(\\text{\\frac{' + n + '}{x}}\\) (1)', 'B1 for x (1)'], model_answer: '\\(x = 1\\)', source: 'ai', ...extra });
    const q1 = sum(5); state.bank = [q1]; practiceUI.data = { questions: [q1, sum(7)] }; practiceUI.mockEnd = 0; go('practice');
    ok('mark scheme under its parts', view.querySelectorAll('.q-card[data-i="0"] .part-head').length === 2 && /M1 = /.test(view.querySelector('.q-card[data-i="0"]').textContent));
    ok('mended fraction', await until(() => view.querySelector('.q-card[data-i="0"] li .mfrac')));
    window.api.chat = async (c, m) => ({ ok: true, data: /A student has just done/.test(m[1].content) ? { questions: [sum(6)] } : { checks: [{ n: 1, ok: true, stars: 2 }] } });
    click('.q-card[data-i="0"] [data-act=q-similar]');
    ok('similar question goes right under its own', await until(() => practiceUI.data.questions.length === 3) && /\+ 6/.test(practiceUI.data.questions[1].question) && practiceUI.data.questions[1].like === 's5' && state.bank.length === 2);
    practiceUI.data = null; window.api.chat = keep.chat; state.bank = keep.bank; state.seen = keep.seen; go('home');
  }

  // ---------- The 1.45 audit ----------
  {
    const was = window.confirm, chat = window.api.chat; window.confirm = () => true;
    const q45 = (id, more = {}) => ({ id, question: 'Q ' + id, marks: 4, topic: 'PED', subject: 'Economics', level: 'alevel', mark_scheme: ['a'], model_answer: 'm', ...more });
    const late = () => { let go1; window.api.chat = () => new Promise(r => { go1 = r; }); return d => go1({ ok: true, data: d }); };
    const marked = n => ({ points: [{ point: 'p' + n, evidence: '', awarded: true, marks: n, lost: 'none' }, { point: 'gap', evidence: '', awarded: false, marks: 4 - n, lost: 'knowledge' }], mark_scheme_used: 'estimated', confidence: 'high', diagram: '', strengths: [], missing: [], next_steps: [], model_answer: 'm', examiner_comment: 'c' });
    // A mark that comes late does not land on the question that is open by now, but it is kept.
    state.marked = []; state.results = []; state.settings.secondOpinion = false; state.settings.autoFix = false;
    const put = (question, typed) => { go('home'); Object.assign(markerUI, { bulk: false, topic: 'PED', question, marks: 4, qtype: 'points', scheme: '', typed, answer: [], html: '', fromQ: null }); go('marker'); };
    put('First question?', 'my answer'); let send = late(); click('[data-act=mark-go]'); await wait(60);
    put('Second question?', 'x'); send(marked(3)); await until(() => state.marked.length); await wait(60);
    ok('a late mark lands on another question', !markerUI.html && !/p3/.test(document.querySelector('#mark-out')?.innerHTML || '')); ok('a late mark is lost', state.marked[0]?.awarded === 3 && state.marked[0].question === 'First question?');
    // The same for an explanation.
    explainUI.data = null; explainUI.html = ''; explainUI.said = 'old words'; explainUI.teachHtml = 'old score'; explainUI.topic = 'Oligopoly'; go('explain'); const ef = document.querySelector('#explain-form'); ef.querySelector('[name=topic]').value = 'Monopoly'; send = late(); submit('#explain-form'); await wait(60);
    ok('an old teach-it-back score stays for a new topic', !explainUI.teachHtml && !explainUI.said); actions['weak-go']({ dataset: { to: 'explain', topic: 'Inflation' } });
    send({ title: 'Monopoly', big_idea: 'b', steps: [], key_terms: [], exam_tips: [], common_mistakes: [], check_questions: [] }); await wait(80); ok('a late explanation shows under another topic', explainUI.topic === 'Inflation' && !explainUI.data);
    // A running test is never replaced, and one with no answers is not a 0.
    const qs = [{ id: 'm1', question: 'a?', options: ['x', 'y', 'z', 'w'], answer: 0, topic: 'PED' }, { id: 'm2', question: 'b?', options: ['x', 'y', 'z', 'w'], answer: 1, topic: 'PED' }];
    Object.assign(mcqUI, { phase: 'test', qs, i: 1, picks: [2], mode: 'exam', ctx: { subject: 'Economics', topic: 'PED', level: 'alevel' }, ends: Date.now() + 6e5, again: false });
    startTest(mcqUI, 'home', 'Your test', () => { mcqUI.qs = []; }); ok('a running test is replaced', mcqUI.qs.length === 2);
    // Closing the app: a test, a typed answer and the timer come back.
    put('Typed question?', 'half an answer'); Object.assign(timer, { phase: 'work', total: 1500, left: 900, intention: 'PED notes', running: false });
    window.dispatchEvent(new Event('pagehide')); Object.assign(mcqUI, { phase: 'setup', qs: [], picks: [] }); markerUI.typed = ''; markerUI.question = ''; timer.left = timer.total;
    const page = window.carryOn(); ok('the test is gone after a restart: ' + page, page === 'mcq' && mcqUI.phase === 'test' && mcqUI.picks[0] === 2 && mcqUI.i === 1);
    ok('a typed answer is gone after a restart', markerUI.typed === 'half an answer' && markerUI.question === 'Typed question?'); ok('the timer is gone after a restart', timer.left === 900 && timer.intention === 'PED notes');
    // A test that ran out while closed does not come back.
    mcqUI.ends = Date.now() - 1000; window.dispatchEvent(new Event('pagehide')); mcqUI.phase = 'setup'; window.carryOn(); ok('an old test comes back', mcqUI.phase === 'setup');
    state.results = []; Object.assign(mcqUI, { phase: 'test', qs, i: 0, picks: [], mode: 'exam', ends: Date.now() + 6e5, again: false }); go('mcq'); actions['mcq-finish'](); ok('no answers at all is saved as 0%', !state.results.length); mcqUI.phase = 'setup';
    // Minutes of a block that is stopped early count.
    state.focusMins = {}; state.focusLog = {}; Object.assign(timer, { phase: 'work', total: 1500, left: 900, running: false }); go('focus'); actions['t-reset'](); ok('minutes of a stopped block are lost', state.focusMins[todayStr()] === 10); actions['t-reset'](); ok('minutes count twice', state.focusMins[todayStr()] === 10);
    // "I disagree" in a whole set puts the total right.
    const row = (n, a) => ({ n, question: 'Q' + n, awarded: a, max: 4, marks: 4, html: 'h' + n, ctx: window.keepMark({ msgs: [], r: { ...marked(a), type: 'points', awarded: a, max: 4 }, marks: 4, type: 'points', bands: [], question: 'Q' + n, topic: 'PED', subject: 'Economics' }) });
    markerUI.rows = [row('1', 1), row('2', 2)]; markerUI.bulk = true; markerUI.bhtml = renderBulk(markerUI.rows, true); state.marked = [{ id: 'set', date: todayStr(), subject: 'Economics', topic: 'Set', question: 'Set', awarded: 3, max: 8, html: renderBulk(markerUI.rows) }]; go('marker'); render();
    window.api.chat = async () => ({ ok: true, data: marked(4) }); const db = document.createElement('div'); db.innerHTML = window.disagreeBtn(markerUI.rows[0].ctx); view.append(db); actions.disagree(db.querySelector('button')); await until(() => document.querySelector('.overlay input')); if (document.querySelector('.overlay input')) { document.querySelector('.overlay input').value = 'It is there'; submit('.overlay form'); }
    await until(() => state.marked[0].awarded === 6); ok('the total of a set stays wrong: ' + state.marked[0].awarded, state.marked[0].awarded === 6 && /6 \/ 8/.test(document.querySelector('#mark-out')?.textContent || '')); markerUI.bulk = false; markerUI.rows = null; markerUI.bhtml = markerUI.bq = markerUI.ba = markerUI.bs = '';
    put('', ''); go('home'); mcqUI.phase = 'setup'; practiceUI.data = null; explainUI.said = ''; timerReset('work'); window.dispatchEvent(new Event('pagehide')); ok('the safety copy stays when nothing is open', !(localStorage.getItem('fr-open') || sessionStorage.getItem('fr-open')));
    window.confirm = was; window.api.chat = chat;
  }

  // Put everything back for the checks that follow.
  window.api.chat = real; const back0 = JSON.parse(keepState); Object.keys(state).forEach(k => delete state[k]); Object.assign(state, back0); applySettings(); save(); go('home');
  return out;
})();
