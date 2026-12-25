/* global state, save, render, toast, esc, opts, actions, changeActions, views, current, askAI, graphBox, speak, $, view, uid */
'use strict';
// v1.6 English and humanities: set texts to read and search (Project Gutenberg, public domain), quote bank, essay marking
// by assessment objective, timed essay pace guide, unseen poetry (PoetryDB), history sources (Wikimedia Commons),
// geography places (OpenStreetMap map, Open-Meteo climate graph) and a definitions bank.
(() => {
  const S = state;
  S.quotes ||= []; S.defs ||= [];
  const net = (url, as) => window.api.netGet(url, as);
  const ui = { tab: 'texts', text: null, page: 0, find: '', found: null, qWork: '', poem: null, poemOut: '', src: null, srcList: null, place: null, placeOut: '', defSub: '', quiz: null, pace: null };

  // Saved book text lives in IndexedDB (too big for the main save file), so books open offline after the first time.
  const idb = (() => {
    let db;
    const open = () => db || (db = new Promise((ok, bad) => { const r = indexedDB.open(window.api.phone || window.api.web ? 'focusrevise-texts' : 'focusrevise', 1); /* on the phone and the web the student's work already has that name */ r.onupgradeneeded = () => r.result.createObjectStore('texts'); r.onsuccess = () => ok(r.result); r.onerror = () => bad(r.error); }));
    const tx = async (mode, fn) => { const d = await open(); return new Promise((ok, bad) => { const t = d.transaction('texts', mode), r = fn(t.objectStore('texts')); t.oncomplete = () => ok(r.result); t.onerror = () => bad(t.error); }); };
    return { get: k => tx('readonly', s => s.get(k)), put: (k, v) => tx('readwrite', s => s.put(v, k)) };
  })();

  // Gutenberg ebook numbers, checked. An Inspector Calls, Blood Brothers, Lord of the Flies and modern poetry anthologies are
  // still in copyright, so they are not here: use your own copy and save quotes by hand.
  const TEXTS = [[46, 'A Christmas Carol', 'Charles Dickens'], [43, 'Jekyll and Hyde', 'R. L. Stevenson'], [84, 'Frankenstein', 'Mary Shelley'], [1400, 'Great Expectations', 'Charles Dickens'],
    [2097, 'The Sign of the Four', 'Arthur Conan Doyle'], [1342, 'Pride and Prejudice', 'Jane Austen'], [1260, 'Jane Eyre', 'Charlotte Brontë'], [35, 'The Time Machine', 'H. G. Wells'],
    [36, 'The War of the Worlds', 'H. G. Wells'], [98, 'A Tale of Two Cities', 'Charles Dickens'], [768, 'Wuthering Heights', 'Emily Brontë'], [174, 'The Picture of Dorian Gray', 'Oscar Wilde'],
    [1533, 'Macbeth', 'Shakespeare'], [1513, 'Romeo and Juliet', 'Shakespeare'], [23042, 'The Tempest', 'Shakespeare'], [2243, 'The Merchant of Venice', 'Shakespeare'],
    [2240, 'Much Ado About Nothing', 'Shakespeare'], [1522, 'Julius Caesar', 'Shakespeare'], [1531, 'Othello', 'Shakespeare'], [1524, 'Hamlet', 'Shakespeare']];
  const work = id => TEXTS.find(t => t[0] === id);
  const PER = 30; // paragraphs per page
  let paras = [];
  async function openText(id) {
    let raw = await idb.get(id).catch(() => null);
    if (!raw) {
      const r = await net(`https://www.gutenberg.org/cache/epub/${id}/pg${id}.txt`);
      if (!r.ok) throw new Error(r.error === 'No internet connection.' ? 'Connect to the internet once to get this book. After that it opens offline.' : r.error === 'Not allowed' ? 'Set texts work in the Windows app.' : r.error);
      raw = r.data; const a = raw.search(/\*\*\* ?START OF/i), b = raw.search(/\*\*\* ?END OF/i);
      if (a >= 0) raw = raw.slice(raw.indexOf('\n', a) + 1, b > a ? b : undefined);
      await idb.put(id, raw).catch(() => {});
    }
    paras = raw.replace(/\r/g, '').split(/\n\s*\n/).map(p => p.replace(/\s*\n\s*/g, ' ').trim()).filter(Boolean);
    ui.text = id; ui.page = 0; ui.found = null;
  }

  const tabs = [['texts', '📚 Set texts'], ['quotes', '💬 Quote bank'], ['essay', '🧾 Essay marker'], ['pace', '⏳ Timed essay'], ['poetry', '🪶 Unseen poetry'], ['sources', '🏛️ History sources'], ['places', '🌍 Places'], ['defs', '📖 Definitions']];
  views.english = () => `<h1>📖 English and humanities</h1>
    <div class="row">${tabs.map(([k, n]) => `<button class="btn ${ui.tab === k ? '' : 'ghost'} small" data-act="en-tab" data-k="${k}">${n}</button>`).join('')}</div>
    ${{ texts: textsView, quotes: quotesView, essay: essayView, pace: paceView, poetry: poetryView, sources: sourcesView, places: placesView, defs: defsView }[ui.tab]()}`;

  // ---------- Set texts ----------
  function textsView() {
    if (!ui.text) return `<div class="card stack"><p>Read and search the full text. Out-of-copyright books only (Project Gutenberg, free). Downloaded once, then works offline.</p>
      <div class="row">${TEXTS.map(([id, t, a]) => `<button class="btn ghost small" data-act="en-open" data-id="${id}" title="${esc(a)}">${esc(t)}</button>`).join('')}</div>
      <p class="muted" style="margin:0">Not here (still in copyright): An Inspector Calls, Blood Brothers, Lord of the Flies, modern poems. Use your own copy and add quotes in the Quote bank.</p></div>`;
    const [, title, author] = work(ui.text), pages = Math.ceil(paras.length / PER);
    const list = ui.found ? ui.found.map(i => `<li><button class="link" data-act="en-goto" data-i="${i}">p${Math.floor(i / PER) + 1}</button> ${mark(paras[i])} <button class="btn ghost small" data-act="en-save-para" data-i="${i}">Save quote</button></li>`).join('')
      : paras.slice(ui.page * PER, (ui.page + 1) * PER).map((p, j) => `<p class="read-para" data-i="${ui.page * PER + j}">${esc(p)}</p>`).join('');
    return `<div class="card stack"><div class="row"><b class="grow">${esc(title)} — ${esc(author)}</b><button class="btn ghost small" data-act="en-close">All books</button></div>
      <form id="en-find" class="row"><div class="grow"><input name="w" value="${esc(ui.find)}" placeholder="Find a word or name, e.g. light, Scrooge, blood"></div><button class="btn" type="submit">Find</button>${ui.found ? '<button class="btn ghost" type="button" data-act="en-unfind">Back to reading</button>' : ''}</form>
      ${ui.found ? `<p>${ui.found.length} places${ui.found.length >= 80 ? ' (first 80)' : ''}.</p><ol class="stack">${list}</ol>`
        : `<div class="row"><button class="btn ghost small" data-act="en-page" data-d="-1" ${ui.page ? '' : 'disabled'}>◀</button><span>Page ${ui.page + 1} of ${pages}</span><button class="btn ghost small" data-act="en-page" data-d="1" ${ui.page < pages - 1 ? '' : 'disabled'}>▶</button>
          <button class="btn ghost small" data-act="en-read">🔊 Read this page</button><button class="btn ghost small" data-act="en-save-sel">💬 Save the words I selected as a quote</button></div><div class="reader">${list}</div>`}</div>`;
  }
  const mark = p => { const w = ui.find.trim(); const at = p.toLowerCase().indexOf(w.toLowerCase()), s = p.length > 400 ? p.slice(Math.max(0, at - 150), at + 250) : p;
    return w ? s.split(new RegExp(`(${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi')).map((x, i) => (i % 2 ? `<mark>${esc(x)}</mark>` : esc(x))).join('') : esc(s); };
  async function addQuote(text) {
    text = text.trim().replace(/\s+/g, ' ');
    if (!text) { toast('Select some words in the book first.'); return; }
    const theme = await askText('Theme or character for this quote (e.g. guilt, Scrooge, power)?', '') ?? '';
    S.quotes.push({ id: uid(), text: text.slice(0, 600), work: ui.text ? work(ui.text)[1] : '', theme: theme.slice(0, 60), note: '' }); save();
    toast('💬 Saved to your Quote bank.');
  }

  // ---------- Quote bank ----------
  function quotesView() {
    const works = [...new Set(S.quotes.map(q => q.work).filter(Boolean))];
    const list = S.quotes.filter(q => !ui.qWork || q.work === ui.qWork);
    const qz = ui.quiz?.kind === 'quote' ? ui.quiz : null;
    return `<div class="card stack"><h2 style="margin-top:0">💬 Quote bank</h2>
      <form id="q-add" class="stack"><textarea name="text" rows="2" placeholder="Type a quote (or save one from Set texts)"></textarea>
        <div class="row"><input name="work" placeholder="Book or poem" list="q-works" style="width:auto"><datalist id="q-works">${[...new Set([...works, ...TEXTS.map(t => t[1])])].map(w => `<option value="${esc(w)}">`).join('')}</datalist>
        <input name="theme" placeholder="Theme or character" style="width:auto"><button class="btn" type="submit">Add</button></div></form>
      <div class="row"><label>Show <select data-act-change="en" name="qWork" style="width:auto">${opts([['', `All (${S.quotes.length})`], ...works.map(w => [w, w])], ui.qWork)}</select></label>
        <button class="btn ghost small" data-act="q-quiz" ${list.length ? '' : 'disabled'}>🧠 Test me (fill the gap)</button><button class="btn ghost small" data-act="q-cards" ${list.length ? '' : 'disabled'}>🃏 Make flashcards</button></div>
      ${qz ? `<div class="card"><p style="font-size:1.15em">"${esc(qz.shown)}"</p><p class="muted">${esc(qz.q.work)}${qz.q.theme ? ` · ${esc(qz.q.theme)}` : ''}</p>
        <form id="q-quiz" class="row"><div class="grow"><input name="a" autocomplete="off" placeholder="The missing word"></div><button class="btn" type="submit">Check</button></form></div>` : ''}
      <ul class="stack">${list.map(q => `<li><b>"${esc(q.text)}"</b> <span class="muted">${esc(q.work)}${q.theme ? ` · ${esc(q.theme)}` : ''}</span>
        <button class="btn ghost small" data-act="q-explain" data-id="${q.id}">💡 Explain it</button><button class="btn ghost small" data-act="q-del" data-id="${q.id}" aria-label="Delete quote">🗑</button>
        ${q.note ? `<div class="case">${q.note}</div>` : ''}</li>`).join('') || '<li class="muted">No quotes yet.</li>'}</ul></div>`;
  }
  const other = (list, last) => { const l = list.length > 1 ? list.filter(x => x !== last) : list; return l[Math.floor(Math.random() * l.length)]; }; // not the same one twice in a row
  function quoteQuiz(list) {
    if (!list.length) { ui.quiz = null; return; }
    const q = other(list, ui.quiz?.q), words = q.text.split(/\s+/);
    const best = words.map((w, i) => [(w.match(/[\p{L}'’-]+/gu) || []).sort((a, b) => b.length - a.length)[0] || '', i]).filter(([w]) => w).sort((a, b) => b[0].length - a[0].length).slice(0, 2);
    const idx = best[Math.floor(Math.random() * best.filter(([w]) => w.length > 3).length)] || best[0] || [words[0], 0]; // one of the two longest words
    ui.quiz = { kind: 'quote', q, want: idx[0], shown: words.map((w, i) => (i === idx[1] ? w.replace(idx[0], '_'.repeat(Math.max(4, idx[0].length))) : w)).join(' ') };
  }

  // ---------- Essay marker (by assessment objective) ----------
  const AOS = {
    'English Literature': ['AO1: personal response, ideas and quotes', 'AO2: how the writer uses language, form and structure', 'AO3: context (when and why it was written)', 'AO4: spelling, punctuation and grammar'],
    'English Language': ['AO1: find and summarise information', 'AO2: analyse language and structure', 'AO3: compare writers\' ideas', 'AO4: evaluate critically', 'AO5: content and organisation of your writing', 'AO6: sentences, vocabulary, spelling and punctuation'],
    History: ['AO1: knowledge and understanding', 'AO2: explain and analyse (cause, consequence, change, significance)', 'AO3: analyse and evaluate sources', 'AO4: analyse and evaluate interpretations'],
    Geography: ['AO1: knowledge of places and processes', 'AO2: understanding of concepts', 'AO3: apply knowledge to judge and evaluate', 'AO4: skills (maps, data, graphs)'],
    'Religious Studies': ['AO1: knowledge and understanding of beliefs and teachings', 'AO2: analyse and evaluate, with different points of view'],
  };
  function essayView() {
    const e = S.essayDraft ||= { subject: 'English Literature', question: '', marks: 30, text: '' };
    return `<form id="ao-form" class="card stack"><h2 style="margin-top:0">🧾 Mark my essay, skill by skill</h2>
      <p class="muted" style="margin:0">See how you did on each assessment objective (AO), so you know exactly which skill to work on.</p>
      <div class="row"><label>Subject <select name="subject" style="width:auto">${opts(Object.keys(AOS).map(k => [k, k]), e.subject)}</select></label><label>Marks <input name="marks" type="number" min="4" max="60" value="${e.marks}" style="width:80px"></label></div>
      <input name="question" placeholder="The question, e.g. How does Dickens present Scrooge as a changed character?" value="${esc(e.question)}">
      <textarea name="text" rows="12" placeholder="Paste or type your essay">${esc(e.text)}</textarea>
      <div class="row"><button class="btn" type="submit">Mark it</button></div><div id="ao-out">${ui.aoOut || ''}</div></form>`;
  }

  // ---------- Timed essay pace guide ----------
  function paceView() {
    const p = ui.pace;
    if (p?.start) {
      const left = Math.max(0, p.end - Date.now()), used = (Date.now() - p.start) / 60000, now = p.plan.find(s => used < s.to) || p.plan[p.plan.length - 1];
      return `<div class="card stack" id="pace-live"><h2 style="margin-top:0">⏳ ${Math.floor(left / 60000)}:${String(Math.floor(left / 1000) % 60).padStart(2, '0')} left</h2>
        <p style="font-size:1.3em">Now: <b>${esc(now.what)}</b></p>
        <ol>${p.plan.map(s => `<li style="${s === now ? 'font-weight:bold' : used >= s.to ? 'opacity:.5;text-decoration:line-through' : ''}">${esc(s.what)} — until minute ${Math.round(s.to)}</li>`).join('')}</ol>
        <div class="row"><button class="btn ghost" data-act="pace-stop">Stop</button></div></div>`;
    }
    return `<form id="pace-form" class="card stack"><h2 style="margin-top:0">⏳ Timed essay pace guide</h2>
      <p>Tells you what to be doing each minute, so you don't run out of time on the last paragraph.</p>
      <div class="row"><label>Minutes <input name="mins" type="number" min="5" max="120" value="${p?.mins || 45}" style="width:80px"></label>
        <label>Main paragraphs <input name="paras" type="number" min="1" max="8" value="${p?.paras || 4}" style="width:80px"></label><button class="btn" type="submit">Start</button></div>
      <p class="muted" style="margin:0">Rule of thumb: about 1 minute per mark. Access arrangement (25% extra time)? Add it to the minutes.</p></form>`;
  }
  let paceTimer = null, paceNow = '';
  function startPace(mins, n) {
    const plan = [], plan10 = mins * 0.1, check = mins * 0.08, intro = mins * 0.07, concl = mins * 0.07, per = (mins - plan10 - check - intro - concl) / n;
    let t = plan10; plan.push({ what: 'Plan: pick your argument and 3-5 quotes or examples', to: t });
    plan.push({ what: 'Introduction: answer the question in one or two sentences', to: (t += intro) });
    for (let i = 1; i <= n; i++) plan.push({ what: `Paragraph ${i}: point, evidence, analysis, link back`, to: (t += per) });
    plan.push({ what: 'Conclusion: your overall answer', to: (t += concl) }, { what: 'Check: spelling, capitals, full stops, missing words', to: mins });
    ui.pace = { mins, paras: n, plan, start: Date.now(), end: Date.now() + mins * 60000 };
    paceNow = '';
    clearInterval(paceTimer);
    paceTimer = setInterval(() => {
      const p = ui.pace; if (!p?.start) { clearInterval(paceTimer); return; }
      const used = (Date.now() - p.start) / 60000, now = (p.plan.find(s => used < s.to) || p.plan[p.plan.length - 1]).what;
      if (now !== paceNow) { if (paceNow) toast(`⏳ Move on: ${now}`); paceNow = now; }
      if (Date.now() >= p.end) { clearInterval(paceTimer); p.start = 0; toast('⏰ Time is up. Pens down!'); }
      if (current === 'english' && ui.tab === 'pace') render();
    }, 5000);
  }

  // ---------- Unseen poetry ----------
  function poetryView() {
    const p = ui.poem;
    return `<div class="card stack"><h2 style="margin-top:0">🪶 Unseen poetry</h2>
      <p class="muted" style="margin:0">A random short poem from PoetryDB (older, out-of-copyright poets). Read it twice, then answer: what is it about, and how does the poet make you feel that?</p>
      <div class="row"><button class="btn" data-act="poem-new">${p ? 'Another poem' : 'Give me a poem'}</button>${p ? '<button class="btn ghost small" data-act="poem-read">🔊 Read it aloud</button>' : ''}</div>
      ${p ? `<div class="poem"><h3 style="margin:0">${esc(p.title)}</h3><p class="muted">${esc(p.author)}</p><pre class="poem-text">${esc(p.lines.join('\n'))}</pre></div>
        <p><b>Question:</b> In "${esc(p.title)}", how does the poet present ${esc(p.focus)}? [24 marks]</p>
        <ul class="muted"><li>What is it about? What changes?</li><li>Pick 3 words or images. What do they suggest?</li><li>Form and structure: lines, rhyme, stanzas, any shift?</li><li>How does it make the reader feel, and why?</li></ul>
        <textarea id="poem-ans" rows="8" placeholder="Your answer">${esc(ui.poemAns || '')}</textarea><div class="row"><button class="btn" data-act="poem-mark">Mark it</button></div><div id="poem-out">${ui.poemOut}</div>` : ''}</div>`;
  }

  // ---------- History sources ----------
  function sourcesView() {
    const s = ui.src;
    return `<div class="card stack"><h2 style="margin-top:0">🏛️ History sources</h2>
      <form id="src-find" class="row"><div class="grow"><input name="q" placeholder="e.g. suffragette poster, Battle of the Somme, Nazi propaganda, Cold War cartoon"></div><button class="btn" type="submit">Find sources</button></form>
      ${ui.srcList ? `<div class="row">${ui.srcList.map((x, i) => `<button class="btn ghost small" data-act="src-pick" data-i="${i}">${esc(x.title.slice(0, 50))}</button>`).join('') || 'Nothing found. Try other words.'}</div>` : ''}
      ${s ? `<div class="row" style="align-items:flex-start"><img src="${s.img}" alt="${esc(s.title)}" style="max-width:340px;max-height:420px;background:#fff;border-radius:6px">
        <div class="grow stack"><b>${esc(s.title)}</b><span><b>Made by:</b> ${esc(s.artist || 'unknown')}</span><span><b>Date:</b> ${esc(s.date || 'unknown')}</span><span class="muted">${esc(s.desc.slice(0, 500))}</span>
        <span class="muted">Wikimedia Commons · ${esc(s.licence || '')}</span></div></div>
        <p><b>Think: NOP</b> — <b>N</b>ature (what kind of source?), <b>O</b>rigin (who made it, when?), <b>P</b>urpose (why was it made?).</p>
        <input id="src-enq" placeholder="Enquiry, e.g. How useful is this source for studying women's campaign for the vote?" value="How useful is this source for an enquiry into ${esc(s.topic)}?">
        <textarea id="src-ans" rows="7" placeholder="Your answer: content, provenance (NOP) and your own knowledge">${esc(ui.srcAns || '')}</textarea><div class="row"><button class="btn" data-act="src-mark">Mark it (8 marks)</button></div><div id="src-out">${ui.srcOut || ''}</div>` : ''}</div>`;
  }
  const strip = h => String(h || '').replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/\s+/g, ' ').trim();

  // ---------- Places (geography case studies) ----------
  // Facts are not built in (they go out of date and differ by exam board): the AI suggests them and you check your textbook.
  const PLACES = [['Boscastle flood (2004)', 50.69, -4.69, 'flood'], ['Somerset Levels floods (2014)', 51.07, -2.88, 'flood'], ['Typhoon Haiyan, Philippines (2013)', 11.24, 125.0, 'tropical storm'],
    ['Nepal earthquake (2015)', 28.23, 84.73, 'earthquake'], ['Christchurch earthquake, New Zealand (2011)', -43.58, 172.68, 'earthquake'], ['Holderness coast erosion', 53.85, -0.15, 'coast'],
    ['Lake District (glacial landscape)', 54.46, -3.09, 'glaciation'], ['Amazon rainforest', -3.47, -62.37, 'ecosystem'], ['Thar Desert, India', 27.0, 71.0, 'hot desert'],
    ['Rio de Janeiro, Brazil', -22.91, -43.17, 'city (NEE)'], ['Lagos, Nigeria', 6.52, 3.38, 'city (LIC/NEE)'], ['Mumbai, India', 19.08, 72.88, 'city (NEE)'],
    ['London (Olympic regeneration)', 51.54, -0.01, 'UK city'], ['Bristol', 51.45, -2.59, 'UK city'], ['Svalbard (cold environment)', 78.22, 15.65, 'cold environment']];
  function placesView() {
    const p = ui.place;
    return `<div class="card stack"><h2 style="margin-top:0">🌍 Places and case studies</h2>
      <div class="row">${PLACES.map((x, i) => `<button class="btn ghost small" data-act="pl-pick" data-i="${i}">${esc(x[0])}</button>`).join('')}</div>
      <form id="pl-find" class="row"><div class="grow"><input name="q" placeholder="Or any place, e.g. Sheffield, Lima, Cairo"></div><button class="btn" type="submit">Go</button></form>
      ${p ? `<h3 style="margin:0">${esc(p.name)}</h3>
        <iframe title="Map of ${esc(p.name)}" src="https://www.openstreetmap.org/export/embed.html?bbox=${p.lon - 1.5},${p.lat - 1},${p.lon + 1.5},${p.lat + 1}&layer=mapnik&marker=${p.lat},${p.lon}" style="width:100%;height:340px;border:0;border-radius:8px"></iframe>
        <p class="muted" style="margin:0">Map © OpenStreetMap contributors.</p>
        <div class="row"><button class="btn ghost small" data-act="pl-climate">🌡️ Climate graph</button><button class="btn ghost small" data-act="pl-facts">📝 Case study facts (AI)</button></div>
        <div id="pl-out">${ui.placeOut}</div>` : ''}</div>`;
  }

  // ---------- Definitions bank ----------
  function defsView() {
    const subs = [...new Set(S.defs.map(d => d.subject))], list = S.defs.filter(d => !ui.defSub || d.subject === ui.defSub);
    const qz = ui.quiz?.kind === 'def' ? ui.quiz : null;
    return `<div class="card stack"><h2 style="margin-top:0">📖 Definitions bank</h2>
      <p class="muted" style="margin:0">Key words you must define exactly (e.g. "osmosis", "opportunity cost", "secularisation").</p>
      <form id="def-get" class="row"><input name="subject" placeholder="Subject" value="${esc(S.settings.subject || '')}" style="width:auto"><div class="grow"><input name="topic" placeholder="Topic, e.g. cell transport, market failure"></div><button class="btn" type="submit">Get key definitions (AI)</button></form>
      <form id="def-add" class="row"><input name="term" placeholder="Word" style="width:auto"><div class="grow"><input name="def" placeholder="Its definition"></div><button class="btn ghost" type="submit">Add</button></form>
      <div class="row"><label>Show <select data-act-change="en" name="defSub" style="width:auto">${opts([['', `All (${S.defs.length})`], ...subs.map(s => [s, s])], ui.defSub)}</select></label>
        <button class="btn ghost small" data-act="def-quiz" ${list.length ? '' : 'disabled'}>🧠 Test me</button><button class="btn ghost small" data-act="def-cards" ${list.length ? '' : 'disabled'}>🃏 Make flashcards</button></div>
      ${qz ? `<div class="card"><p style="font-size:1.15em">Define: <b>${esc(qz.d.term)}</b></p><form id="def-quiz" class="row"><div class="grow"><input name="a" autocomplete="off" placeholder="Type the definition"></div><button class="btn" type="submit">Check</button></form><div id="def-q-out"></div></div>` : ''}
      <dl>${list.map(d => `<dt><b>${esc(d.term)}</b> <span class="muted">${esc(d.subject)}</span> <button class="btn ghost small" data-act="def-del" data-id="${d.id}" aria-label="Delete">🗑</button></dt><dd>${esc(d.def)}</dd>`).join('') || '<p class="muted">No definitions yet.</p>'}</dl></div>`;
  }
  const STOP = new Set('the a an of to and or in on is are be by for with that this it as at from which its their they when into than more less can'.split(' '));
  const keyWords = s => [...new Set(String(s).toLowerCase().match(/[a-z]{3,}/g) || [])].filter(w => !STOP.has(w));

  // What is typed stays when the page is redrawn or left.
  view.addEventListener('input', e => {
    if (e.target.id === 'poem-ans') ui.poemAns = e.target.value;
    else if (e.target.id === 'src-ans') ui.srcAns = e.target.value;
    else if (e.target.form?.id === 'ao-form' && e.target.name) { S.essayDraft[e.target.name] = e.target.name === 'marks' ? Number(e.target.value) || 30 : e.target.value; save(); }
  });
  const show = () => { if (current === 'english') render(); }; // after waiting: never redraw another page the student went to
  const put = (sel, html) => { const o = $(sel); if (o) o.innerHTML = html; }; // the student may have left the page
  const score = (n, max) => Math.max(0, Math.min(max, Math.round(Number(n) || 0))); // an AI can give 30 out of 24

  // ---------- Forms ----------
  view.addEventListener('submit', async e => {
    const f = e.target, id = f.id, d = Object.fromEntries(new FormData(f));
    if (!['en-find', 'q-add', 'q-quiz', 'ao-form', 'pace-form', 'src-find', 'pl-find', 'def-get', 'def-add', 'def-quiz'].includes(id)) return;
    e.preventDefault(); e.stopImmediatePropagation();
    const btn = f.querySelector('[type=submit]');
    try {
      if (id === 'en-find') {
        ui.find = d.w.trim(); if (!ui.find) return;
        const w = ui.find.toLowerCase(); ui.found = [];
        paras.forEach((p, i) => { if (ui.found.length < 80 && p.toLowerCase().includes(w)) ui.found.push(i); });
        render();
      } else if (id === 'q-add') {
        if (!d.text.trim()) return;
        S.quotes.push({ id: uid(), text: d.text.trim().slice(0, 600), work: d.work.trim(), theme: d.theme.trim(), note: '' }); save(); render();
      } else if (id === 'q-quiz') {
        if (!d.a.trim()) { toast('Type the missing word first.'); return; } // an empty box is not revision: it kept the streak
        const norm = s => s.trim().toLowerCase().replace(/’/g, "'").replace(/^['-]+|['-]+$/g, ''), right = norm(d.a) === norm(ui.quiz.want); logActivity();
        toast(right ? '✅ Right!' : `It was "${ui.quiz.want}".`);
        quoteQuiz(S.quotes.filter(q => !ui.qWork || q.work === ui.qWork)); render(); $('#q-quiz input')?.focus();
      } else if (id === 'ao-form') {
        Object.assign(S.essayDraft, { subject: d.subject, marks: Number(d.marks) || 30, question: d.question, text: d.text }); save();
        if ((d.text.match(/\S+/g) || []).length < 40) { toast('Write a bit more first (at least 40 words).'); return; }
        const aos = AOS[d.subject];
        const r = await askAI([{ role: 'system', content: `You are a fair, encouraging GCSE/A-level ${d.subject} examiner. Mark against these assessment objectives: ${aos.join('; ')}. Use short, plain sentences (the student may have dyslexia). Reply as JSON: {"aos": [{"ao": "AO1", "score": number, "max": number, "good": string, "improve": string}], "total": number, "max": number, "next_step": string}. The maxima must add up to ${d.marks}; weight them as the exam board usually does.` },
          { role: 'user', content: `Question: ${d.question || '(not given)'}\n\nEssay:\n${d.text.slice(0, 12000)}` }], { btn });
        const list = (Array.isArray(r.aos) ? r.aos : []).filter(a => Number(a?.max) > 0).map(a => ({ ...a, max: Math.round(Number(a.max)), score: score(a.score, Math.round(Number(a.max))) }));
        const outOf = Number(d.marks) || 30, sum = k => list.reduce((n, a) => n + a[k], 0);
        const total = list.length && sum('max') === outOf ? sum('score') : score(r.total, outOf); // the total is the sum of the skills
        const rows = list.map(a => `<tr><td><b>${esc(String(a.ao))}</b></td><td>${a.score}/${a.max}</td><td>✅ ${esc(String(a.good || ''))}<br>➡️ ${esc(String(a.improve || ''))}</td></tr>`).join('');
        ui.aoOut = `<h3>${total}/${outOf}</h3><table class="table"><tbody>${rows}</tbody></table><p><b>Your next step:</b> ${esc(String(r.next_step || ''))}</p><p class="muted">AI marking is a guide. Your teacher's mark is the real one.</p>`;
        logActivity(); put('#ao-out', ui.aoOut);
      } else if (id === 'pace-form') {
        startPace(Math.max(5, Math.min(120, Number(d.mins) || 45)), Math.max(1, Math.min(8, Number(d.paras) || 4))); render();
      } else if (id === 'src-find') {
        const q = d.q.trim(); if (!q) return;
        btn.disabled = true;
        const r = await net(`https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrsearch=${encodeURIComponent(q + ' filetype:bitmap')}&gsrlimit=8&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=600&format=json`);
        btn.disabled = false;
        if (!r.ok) { toast(r.error); return; }
        let pages = {}; try { pages = JSON.parse(r.data).query?.pages || {}; } catch { /* an error page */ }
        pages = Object.values(pages).sort((a, b) => a.index - b.index);
        ui.srcList = pages.map(p => { const i = p.imageinfo?.[0] || {}, m = i.extmetadata || {}; return { topic: q, title: strip(m.ObjectName?.value) || p.title.replace(/^File:|\.\w+$/g, ''), thumb: i.thumburl, artist: strip(m.Artist?.value), date: strip(m.DateTimeOriginal?.value), desc: strip(m.ImageDescription?.value), licence: strip(m.LicenseShortName?.value) }; }).filter(x => x.thumb);
        ui.src = null; show();
      } else if (id === 'pl-find') {
        const q = d.q.trim(); if (!q) return;
        const r = await net(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=1&language=en`);
        let g; try { g = r.ok && JSON.parse(r.data).results?.[0]; } catch { /* an error page */ }
        if (!g) { toast(r.ok ? 'Place not found.' : r.error); return; }
        ui.place = { name: `${g.name}${g.country ? `, ${g.country}` : ''}`, lat: g.latitude, lon: g.longitude, kind: 'place' }; ui.placeOut = ''; show();
      } else if (id === 'def-get') {
        if (!d.topic.trim()) return;
        const r = await askAI([{ role: 'system', content: 'You write exam-ready definitions for UK GCSE and A-level students. Use the wording mark schemes reward, in one short sentence each. Reply as JSON: {"terms": [{"term": string, "definition": string}]}' },
          { role: 'user', content: `8 to 12 key terms for ${d.subject || 'GCSE'}: ${d.topic}.` }], { btn, light: true, cache: true });
        const sub = (d.subject || 'General').trim(), known = new Set(S.defs.filter(x => x.subject === sub).map(x => x.term.toLowerCase())); // "demand" in Economics is not "demand" in Biology
        const add = (Array.isArray(r.terms) ? r.terms : []).filter(t => { const k = String(t?.term || '').trim().toLowerCase(); return k && t.definition && !known.has(k) && known.add(k); }).map(t => ({ id: uid(), subject: (d.subject || 'General').trim(), term: String(t.term).slice(0, 80), def: String(t.definition).slice(0, 400) }));
        S.defs.push(...add); save(); ui.defSub = (d.subject || 'General').trim(); show(); toast(`${add.length} definitions added. Check them against your textbook.`);
      } else if (id === 'def-add') {
        if (!d.term.trim() || !d.def.trim()) return;
        S.defs.push({ id: uid(), subject: ui.defSub || S.settings.subject || 'General', term: d.term.trim(), def: d.def.trim() }); save(); render();
      } else if (id === 'def-quiz') {
        if (!d.a.trim()) { toast('Type the definition first.'); return; }
        const want = keyWords(ui.quiz.d.def), got = new Set(keyWords(d.a)), hit = want.filter(w => got.has(w) || [...got].some(g => g.length > 4 && (g.startsWith(w.slice(0, 5)) || w.startsWith(g.slice(0, 5)))));
        const same = s => String(s).toLowerCase().replace(/[^a-z0-9]/g, '');
        const pct = want.length ? Math.round((hit.length / want.length) * 100) : same(d.a) === same(ui.quiz.d.def) ? 100 : 0;
        $('#def-q-out').innerHTML = `<div class="${pct >= 60 ? 'good-box' : 'warn-box'}">${pct >= 60 ? '✅ Good' : '🤏 Not quite'}: you used ${hit.length} of ${want.length} key words.<br><b>Definition:</b> ${esc(ui.quiz.d.def)}<br>${want.filter(w => !hit.includes(w)).length ? `Missing: ${want.filter(w => !hit.includes(w)).map(esc).join(', ')}` : ''}</div><button class="btn small" data-act="def-quiz">Next</button>`; logActivity();
      }
    } catch (err) { toast(err.message); if (btn) btn.disabled = false; }
  }, true);

  const toCards = (name, cards) => addCards(name, S.settings.subject, cards.map(([front, back]) => ({ front, back }))); // pressing again adds only new ones
  Object.assign(actions, {
    'en-tab': el => { ui.tab = el.dataset.k; ui.quiz = null; render(); },
    'en-open': async el => { el.disabled = true; el.innerHTML = '<span class="spinner"></span>Getting the book…'; try { await openText(Number(el.dataset.id)); show(); } catch (e) { toast(e.message); el.disabled = false; el.textContent = work(Number(el.dataset.id))[1]; } },
    'en-close': () => { ui.text = null; paras = []; render(); },
    'en-page': el => { ui.page += Number(el.dataset.d); render(); view.scrollTop = 0; },
    'en-goto': el => { ui.page = Math.floor(Number(el.dataset.i) / PER); ui.found = null; render(); document.querySelector(`.read-para[data-i="${el.dataset.i}"]`)?.scrollIntoView({ block: 'center' }); },
    'en-unfind': () => { ui.found = null; render(); },
    'en-read': () => speak(paras.slice(ui.page * PER, (ui.page + 1) * PER).join('\n\n')),
    'en-save-sel': () => addQuote(String(window.getSelection())),
    'en-save-para': el => { const p = paras[Number(el.dataset.i)], w = ui.find.toLowerCase(), i = p.toLowerCase().indexOf(w); const s = p.lastIndexOf('.', i) + 1, end = p.indexOf('.', i + w.length); addQuote(p.slice(s, end < 0 ? undefined : end + 1)); },
    'q-del': el => { S.quotes = S.quotes.filter(q => q.id !== el.dataset.id); save(); render(); },
    'q-quiz': () => { quoteQuiz(S.quotes.filter(q => !ui.qWork || q.work === ui.qWork)); render(); $('#q-quiz input')?.focus(); },
    'q-cards': () => { const l = S.quotes.filter(q => !ui.qWork || q.work === ui.qWork); toCards(`Quotes${ui.qWork ? `: ${ui.qWork}` : ''}`, l.map(q => [`Finish the quote (${q.work}${q.theme ? `, ${q.theme}` : ''}): "${q.text.split(/\s+/).slice(0, 4).join(' ')}…"`, q.text])); },
    'q-explain': async el => {
      const q = S.quotes.find(x => x.id === el.dataset.id);
      try {
        const r = await askAI([{ role: 'system', content: 'You help GCSE English students analyse quotes. Plain short sentences. Reply as JSON: {"meaning": string, "techniques": [{"name": string, "effect": string}], "themes": [string], "context": string}' },
          { role: 'user', content: `Quote from ${q.work || 'a set text'}: "${q.text}"` }], { btn: el, light: true, cache: true });
        q.note = `<b>Meaning:</b> ${esc(String(r.meaning || ''))}<br>${(r.techniques || []).map(t => `<b>${esc(String(t.name))}</b>: ${esc(String(t.effect))}`).join('<br>')}${r.themes?.length ? `<br><b>Themes:</b> ${r.themes.map(t => esc(String(t))).join(', ')}` : ''}${r.context ? `<br><b>Context:</b> ${esc(String(r.context))}` : ''}`;
        save(); show();
      } catch (e) { toast(e.message); }
    },
    'pace-stop': () => { ui.pace.start = 0; clearInterval(paceTimer); render(); },
    'poem-new': async el => {
      el.disabled = true; el.innerHTML = '<span class="spinner"></span>Finding a poem…';
      const r = await net('https://poetrydb.org/random/20');
      el.disabled = false;
      if (!r.ok) { toast(r.error); el.textContent = 'Give me a poem'; return; }
      let list = []; try { list = JSON.parse(r.data).filter(p => Number(p.linecount) >= 6 && Number(p.linecount) <= 32); } catch { /* the poem site sent an error page */ }
      const p = list[0]; if (!p) { toast('No short poem this time. Try again.'); el.textContent = 'Another poem'; return; }
      const FOCUS = ['their feelings', 'the speaker\'s experience', 'nature', 'time', 'love', 'loss'];
      ui.poem = { title: p.title, author: p.author, lines: p.lines, focus: FOCUS[Math.floor(Math.random() * FOCUS.length)] }; ui.poemOut = ui.poemAns = ''; show();
    },
    'poem-read': () => speak(`${ui.poem.title}, by ${ui.poem.author}. ${ui.poem.lines.join('\n')}`),
    'poem-mark': async el => {
      const ans = $('#poem-ans').value; if ((ans.match(/\S+/g) || []).length < 30) { toast('Write a bit more first.'); return; }
      try {
        const p = ui.poem, r = await askAI([{ role: 'system', content: 'You mark GCSE English Literature unseen poetry answers out of 24 (AO1 ideas and quotes 12, AO2 language, form and structure 12). Be encouraging; short plain sentences. Reply as JSON: {"score": number, "good": string, "improve": string, "model_point": string}' },
          { role: 'user', content: `Poem "${p.title}" by ${p.author}:\n${p.lines.join('\n')}\n\nQuestion: how does the poet present ${p.focus}?\n\nAnswer:\n${ans.slice(0, 8000)}` }], { btn: el });
        if (ui.poem !== p) return; // another poem was opened meanwhile
        ui.poemOut = `<div class="card"><h3 style="margin-top:0">${score(r.score, 24)}/24</h3><p>✅ ${esc(String(r.good || ''))}</p><p>➡️ ${esc(String(r.improve || ''))}</p>${r.model_point ? `<p><b>A strong point you could make:</b> ${esc(String(r.model_point))}</p>` : ''}</div>`;
        logActivity(); put('#poem-out', ui.poemOut);
      } catch (e) { toast(e.message); }
    },
    'src-pick': async el => {
      const s = ui.srcList[Number(el.dataset.i)];
      el.disabled = true; const img = await net(s.thumb, 'image'); el.disabled = false;
      if (!img.ok) { toast(img.error); return; }
      ui.src = { ...s, img: img.data }; ui.srcAns = ui.srcOut = ''; show();
    },
    'src-mark': async el => {
      const s = ui.src, ans = $('#src-ans').value, enq = $('#src-enq').value;
      if ((ans.match(/\S+/g) || []).length < 30) { toast('Write a bit more first.'); return; }
      try {
        const r = await askAI([{ role: 'system', content: 'You mark GCSE History "how useful is this source" answers out of 8: credit content, provenance (nature, origin, purpose) and own contextual knowledge. Short plain sentences. Reply as JSON: {"score": number, "good": string, "improve": string}' },
          { role: 'user', content: `Source: ${s.title}. Made by: ${s.artist || 'unknown'}. Date: ${s.date || 'unknown'}. Description: ${s.desc.slice(0, 800)}\nEnquiry: ${enq}\n\nAnswer:\n${ans.slice(0, 6000)}` }], { btn: el });
        if (ui.src !== s) return;
        ui.srcOut = `<div class="card"><h3 style="margin-top:0">${score(r.score, 8)}/8</h3><p>✅ ${esc(String(r.good || ''))}</p><p>➡️ ${esc(String(r.improve || ''))}</p></div>`;
        logActivity(); put('#src-out', ui.srcOut);
      } catch (e) { toast(e.message); }
    },
    'pl-pick': el => { const [name, lat, lon, kind] = PLACES[Number(el.dataset.i)]; ui.place = { name, lat, lon, kind }; ui.placeOut = ''; render(); },
    'pl-climate': async el => {
      const p = ui.place, key = `clim:${p.lat.toFixed(1)},${p.lon.toFixed(1)}`;
      let m = S.dataCache?.[key]?.m;
      if (!m) {
        el.disabled = true; el.innerHTML = '<span class="spinner"></span>Getting 10 years of weather…';
        const r = await net(`https://archive-api.open-meteo.com/v1/archive?latitude=${p.lat}&longitude=${p.lon}&start_date=2014-01-01&end_date=2023-12-31&daily=temperature_2m_mean,precipitation_sum&timezone=auto`);
        el.disabled = false; el.textContent = '🌡️ Climate graph';
        if (!r.ok) { toast(r.error); return; }
        let dd; try { dd = JSON.parse(r.data).daily; } catch { /* an error page */ }
        if (!Array.isArray(dd?.time) || !dd.temperature_2m_mean || !dd.precipitation_sum) { toast('The weather site sent no data. Try again later.'); return; }
        const t = Array(12).fill(0), rain = Array(12).fill(0), n = Array(12).fill(0);
        dd.time.forEach((day, i) => { const mo = Number(day.slice(5, 7)) - 1; if (dd.temperature_2m_mean[i] != null) { t[mo] += dd.temperature_2m_mean[i]; n[mo]++; } rain[mo] += dd.precipitation_sum[i] || 0; });
        m = t.map((v, i) => [+(v / (n[i] || 1)).toFixed(1), +(rain[i] / 10).toFixed(0)]);
        (S.dataCache ||= {})[key] = { t: Date.now(), m }; save();
      }
      if (ui.place !== p) return; // another place was opened meanwhile
      const MO = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' '), maxR = Math.max(...m.map(x => x[1]), 10), lo = Math.min(0, ...m.map(x => x[0]));
      const bars = m.map(([, r], i) => `<div title="${MO[i]}: ${r} mm" style="flex:1;display:flex;flex-direction:column;justify-content:flex-end;align-items:center"><div style="width:70%;height:${(r / maxR) * 120}px;background:#5b9bd5"></div><small>${MO[i]}</small></div>`).join('');
      ui.placeOut = `<h3>Climate of ${esc(p.name)} (average 2014–2023)</h3>${graphBox({ title: 'Average temperature', x_label: 'Month', y_label: '°C', x: [1, 12], y: [Math.floor(lo), Math.ceil(Math.max(...m.map(x => x[0])) + 2)], numbers: true, lines: [{ label: '°C', points: m.map((x, i) => [i + 1, x[0]]), curve: true }] })}
        <p><b>Rainfall (mm a month)</b></p><div style="display:flex;gap:2px;align-items:flex-end;height:140px;max-width:520px">${bars}</div>
        <p>Warmest month: ${MO[m.findIndex(x => x[0] === Math.max(...m.map(y => y[0])))]} (${Math.max(...m.map(x => x[0]))} °C) · coldest: ${Math.min(...m.map(x => x[0]))} °C · range ${(Math.max(...m.map(x => x[0])) - Math.min(...m.map(x => x[0]))).toFixed(1)} °C · total rain ${m.reduce((a, x) => a + x[1], 0)} mm a year.</p>
        <p class="muted">Weather data: Open-Meteo (ERA5), free, CC BY 4.0.</p>`;
      put('#pl-out', ui.placeOut);
    },
    'pl-facts': async el => {
      const p = ui.place;
      try {
        const r = await askAI([{ role: 'system', content: 'You help UK GCSE Geography students learn case studies. Only give facts you are confident about; say "check your textbook" for any number you are unsure of. Reply as JSON: {"summary": string, "sections": [{"heading": string, "points": [string]}]}' },
          { role: 'user', content: `Case study: ${p.name} (${p.kind}). Give the usual exam headings (e.g. causes, effects, responses; or opportunities and challenges) with 3-5 short facts each.` }], { btn: el, cache: true });
        if (ui.place !== p) return;
        ui.placeOut = `<div class="card"><p>${esc(String(r.summary || ''))}</p>${(r.sections || []).map(s => `<h4>${esc(String(s.heading))}</h4><ul>${(s.points || []).map(x => `<li>${esc(String(x))}</li>`).join('')}</ul>`).join('')}<p class="muted">From the AI: check the numbers against your textbook or teacher's notes.</p></div>`;
        put('#pl-out', ui.placeOut);
      } catch (e) { toast(e.message); }
    },
    'def-del': el => { S.defs = S.defs.filter(d => d.id !== el.dataset.id); save(); render(); },
    'def-quiz': () => { const l = S.defs.filter(d => !ui.defSub || d.subject === ui.defSub); ui.quiz = l.length ? { kind: 'def', d: other(l, ui.quiz?.d) } : null; render(); $('#def-quiz input')?.focus(); },
    'def-cards': () => { const l = S.defs.filter(d => !ui.defSub || d.subject === ui.defSub); toCards(`Definitions${ui.defSub ? `: ${ui.defSub}` : ''}`, l.map(d => [`Define: ${d.term}`, d.def])); },
  });
  changeActions.en = el => { ui[el.name] = el.value; ui.quiz = null; render(); };
  document.querySelector('.nav[data-view=lab]')?.insertAdjacentHTML('beforebegin', '<button class="nav" data-view="english">📖 <span>English and humanities</span></button>');
})();
