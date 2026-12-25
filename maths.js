/* global state, save, render, toast, esc, opts, actions, changeActions, views, slots, current, Logic3, graphBox, renderMath, askAI, logActivity, $, view, uid */
'use strict';
// v1.6 Maths lab and science tools: unlimited generated questions with exact checking (SymPy on this PC),
// line-by-line working checker, graph transformations, GeoGebra, derivation drills; units and significant figures,
// equation balancer, periodic table, required practicals; diagram label cards for flashcards.
(() => {
  const S = state, M = window.api?.math || window.Algebra.run, exact = !!window.api?.math; // SymPy on the PC; our own checker on the phone and web
  S.mathStats ||= { right: 0, tried: 0 };
  S.diagrams ||= [];
  const L3 = window.Logic3;
  const math = async (op, args) => { const r = await M(op, args); if (!r.ok) throw new Error(r.error || 'The maths checker failed.'); return r.data; };


  // "a/2s" is read as a ÷ 2 × s, as a calculator does. Say so, or a right answer looks wrong for no reason.
  const slashTip = s => { const m = String(s).match(/\/\s*(\d+[a-z]|[a-z]{2,}(?![a-z(]))/i); return m && !/^(sin|cos|tan|ln|log|sqrt|pi)/i.test(m[1]) ? ` <span class="muted">Did you mean /(${esc(m[1])})? Without the brackets, only the first part is on the bottom.</span>` : ''; };

  const ui = { tab: 'practice', kind: 'quadratic', lvl: S.settings.level === 'alevel' ? 'alevel' : 'all', q: null, result: '', fn: 'x^2', a: 1, b: 1, c: 0, d: 0, gg: false, der: 0, order: [], pool: [], derDone: '' };
  // Topics by level; A-level ones are tagged with their Edexcel Pure chapter (Logic2.PURE has the titles).
  const LV = { all: () => true, gcse: g => !g.ch && g.level === 'gcse', y1: g => g.ch?.[0] === 1, y2: g => g.ch?.[0] === 2, alevel: g => g.level === 'alevel' };
  const kindsIn = lvl => Object.entries(L3.GEN).filter(([, g]) => LV[lvl](g)).sort(([, a], [, b]) => (a.ch ? a.ch[0] * 100 + a.ch[1] : 0) - (b.ch ? b.ch[0] * 100 + b.ch[1] : 0));
  const inLevel = k => LV[ui.lvl](L3.GEN[k]);
  const chapter = ch => (window.Logic2?.PURE || []).find(([y, c]) => y === ch[0] && c === ch[1])?.[2] || '';
  const newQ = () => {
    const pool = kindsIn(ui.lvl).map(([k]) => k), kind = ui.kind === 'mix' ? pool[Math.floor(Math.random() * pool.length)] : ui.kind;
    ui.q = L3.makeQuestion(kind, (Math.random() * 2 ** 31) >>> 0); ui.result = '';
  };

  // ---------- Graph transformations ----------
  const BASE = [['x^2', 'y = x²'], ['x^3', 'y = x³'], ['sin(x)', 'y = sin x'], ['cos(x)', 'y = cos x'], ['sqrt(x)', 'y = √x'], ['abs(x)', 'y = |x|'], ['exp(x)', 'y = eˣ'], ['1/x', 'y = 1/x']];
  const num = v => (Number.isInteger(v) ? String(v) : String(+v.toFixed(2)));
  function transform() {
    const { fn, a, b, c, d } = ui;
    const inner = `(${num(b)}*(x+(${num(c)})))`;
    const g = `${num(a)}*(${fn.replace(/(?<![a-z])x(?![a-z])/g, inner)})+(${num(d)})`;
    const words = [];
    if (a === 0) words.push('With <b>a</b> = 0 every y becomes 0, so the graph is squashed flat into a straight line.');
    else if (b === 0) words.push('With <b>b</b> = 0 the x no longer matters, so the graph is a flat line (or nothing at all).');
    if (a !== 1 && a) words.push(a < 0 ? `Reflect in the x-axis${Math.abs(a) !== 1 ? ` and stretch vertically by scale factor ${num(Math.abs(a))}` : ''} (y = <b>a</b>f(x) multiplies every y by ${num(a)}).` : `Stretch vertically by scale factor ${num(a)} (every y is multiplied by ${num(a)}).`);
    if (b !== 1 && b && a) words.push(b < 0 ? `Reflect in the y-axis${Math.abs(b) !== 1 ? ` and stretch horizontally by scale factor ${num(1 / Math.abs(b))}` : ''} (f(<b>b</b>x) does the opposite of what you expect to x).` : `Stretch horizontally by scale factor 1/${num(b)} = ${num(1 / b)} (f(<b>b</b>x) divides every x by ${num(b)}).`);
    if (c || d) words.push(`Translate by the vector (${num(-c)}, ${num(d)}): f(x <b>${c >= 0 ? '+' : '−'} ${num(Math.abs(c))}</b>) moves it ${c > 0 ? 'left' : c < 0 ? 'right' : 'nowhere sideways'}${c ? ` by ${num(Math.abs(c))}` : ''}, and + ${num(d)} outside moves it ${d > 0 ? 'up' : d < 0 ? 'down' : 'nowhere up or down'}${d ? ` by ${num(Math.abs(d))}` : ''}.`);
    if (!words.length) words.push('Move the sliders to transform the graph.');
    return { g: { title: 'Transformations', x_label: 'x', y_label: 'y', x: [-6, 6], y: [-6, 6], numbers: true, lines: [{ label: 'y = f(x)', fn, dashed: true }, { label: 'new', fn: g }] }, words };
  }
  const slider = (name, label, min, max, step) => `<label>${label} <b>${num(ui[name])}</b> <input type="range" min="${min}" max="${max}" step="${step}" value="${ui[name]}" data-act-change="ml" name="${name}" style="width:140px"></label>`;

  // ---------- Views ----------
  const tabs = [['practice', '🎲 Practice'], ['check', '✔️ Check my working'], ['graphs', '📈 Graphs'], ['derive', '🧩 Derivations']];
  views.maths = () => {
    const t = tabs.map(([k, n]) => `<button class="btn ${ui.tab === k ? '' : 'ghost'} small" data-act="ml-tab" data-k="${k}">${n}</button>`).join('');
    return `<h1>➗ Maths lab</h1><p class="lead">Unlimited questions with answers checked properly, and a checker for every line of your working.</p>
      <div class="row">${t}</div>${{ practice: practiceView, check: checkView, graphs: graphsView, derive: deriveView }[ui.tab]()}`;
  };
  function practiceView() {
    if (!ui.q || (ui.kind !== 'mix' && ui.q.type !== ui.kind) || (ui.kind === 'mix' && !inLevel(ui.q.type))) newQ();
    const st = S.mathStats, list = kindsIn(ui.lvl);
    // Grouped like the Edexcel books: GCSE, then Pure Year 1 and Year 2 by chapter.
    const groups = [['gcse', 'GCSE'], [1, 'A-level Year 1 (Edexcel Pure 1)'], [2, 'A-level Year 2 (Edexcel Pure 2)']]
      .map(([y, label]) => [label, list.filter(([, g]) => (y === 'gcse' ? !g.ch : g.ch?.[0] === y))]).filter(([, l]) => l.length);
    const label = g => (g.ch ? `Ch ${g.ch[1]} ${chapter(g.ch)}: ${g.name}` : g.name);
    const sel = `<option value="mix" ${ui.kind === 'mix' ? 'selected' : ''}>🔀 Mixed: any topic below</option>` + groups.map(([gl, l]) => `<optgroup label="${esc(gl)}">${opts(l.map(([k, g]) => [k, label(g)]), ui.kind)}</optgroup>`).join('');
    return `<div class="card stack"><div class="row"><label>Level <select data-act-change="ml" name="lvl" style="width:auto">${opts([['all', 'Everything'], ['gcse', 'GCSE'], ['y1', 'A-level Year 1'], ['y2', 'A-level Year 2'], ['alevel', 'A-level (both years)']], ui.lvl)}</select></label>
        <label style="min-width:0">Topic <select data-act-change="ml" name="kind" style="width:auto;max-width:100%">${sel}</select></label>
        <button class="btn ghost small" data-act="ml-new">New question</button><span class="muted grow" style="text-align:right">${st.right}/${st.tried} right so far</span></div>
      ${ui.q.ch ? `<p class="muted" style="margin:0">📘 Edexcel Pure Year ${ui.q.ch[0]}, Chapter ${ui.q.ch[1]}: ${esc(chapter(ui.q.ch))}${ui.kind === 'mix' ? ` · ${esc(ui.q.name)}` : ''}</p>` : ui.kind === 'mix' ? `<p class="muted" style="margin:0">${esc(ui.q.name)} (GCSE)</p>` : ''}
      <p style="font-size:1.25em">${ui.q.q}</p>
      <form id="ml-form" class="row"><div class="grow"><input name="ans" autocomplete="off" placeholder="Your answer, e.g. 3x^2 - 2x + 1   or   x = 2 or x = -5" aria-label="Your answer"></div><button class="btn" type="submit">Check</button></form>
        <p class="muted" style="margin:0">Type powers with ^ (x^2), fractions with / and brackets. Any correct form counts: 2(x+1) and 2x+2 are both right.</p>
      <div id="ml-result">${ui.result}</div></div>`;
  }
  function checkView() {
    return `<div class="card stack"><h2 style="margin-top:0">✔️ Check every line of working</h2>
      <p>Type your working, one step per line. Each line is checked against the line before, so you can see exactly where it went wrong.</p>
      <textarea id="ml-lines" rows="7" placeholder="2x + 3 = 11&#10;2x = 8&#10;x = 4">${esc(ui.lines || '')}</textarea>
      <div class="row"><button class="btn" data-act="ml-steps">Check my working</button></div><div id="ml-steps-out"></div></div>
      <div class="card stack"><h2 style="margin-top:0">🟰 Are these the same?</h2>
      <div class="row"><div class="grow"><input id="ml-a" placeholder="My answer, e.g. (x-4)(x+1)"></div><div class="grow"><input id="ml-b" placeholder="The answer in the book, e.g. x^2 - 3x - 4"></div>
        <button class="btn" data-act="ml-same">Compare</button></div><div id="ml-same-out"></div>
      <p class="muted" style="margin:0">${exact ? 'Checked on this PC with SymPy (real algebra)' : 'Checked on this device by trying numbers in both'}, no internet needed.</p></div>`;
  }
  function graphsView() {
    const d = transform();
    return `<div class="card stack"><h2 style="margin-top:0">📈 Graph transformations: y = a·f(b(x + c)) + d</h2>
      <div class="row"><label>f(x) <select data-act-change="ml" name="fn" style="width:auto">${opts(BASE, ui.fn)}</select></label><button class="btn ghost small" data-act="ml-reset">Reset</button></div>
      ${graphBox(d.g)}
      <div class="row">${slider('a', 'a', -3, 3, 0.5)}${slider('b', 'b', -3, 3, 0.5)}${slider('c', 'c', -4, 4, 0.5)}${slider('d', 'd', -4, 4, 0.5)}</div>
      <ul>${d.words.map(w => `<li>${w}</li>`).join('')}</ul>
      <p class="muted" style="margin:0">Dashed: the original graph. Rule of thumb: changes inside the bracket affect x and do the opposite of what they look like.</p></div>
      <div class="card stack"><h2 style="margin-top:0">🌐 GeoGebra graphing calculator</h2>
      ${ui.gg ? '<iframe class="gg-frame" src="https://www.geogebra.org/graphing" title="GeoGebra graphing calculator" style="width:100%;height:560px;border:0;border-radius:8px;background:#fff"></iframe>'
        : '<p>Plot anything, find where graphs cross, and drag sliders. GeoGebra is free but runs on GeoGebra\'s website, which uses its own cookies and trackers, and needs the internet.</p><div class="row"><button class="btn" data-act="ml-gg">Open GeoGebra here</button></div>'}</div>`;
  }
  function deriveView() {
    const D = window.DERIVATIONS, d = D[ui.der];
    if (!ui.pool.length && !ui.order.length) ui.pool = Logic.shuffle(d[2].map((_, i) => i));
    const step = i => `<span class="math-step">${d[2][i]}</span>`;
    return `<div class="card stack"><div class="row"><label>Derivation <select data-act-change="ml" name="der" style="width:auto">${opts(D.map((x, i) => [i, `${x[0]}: ${x[1]}`]), ui.der)}</select></label>
        <button class="btn ghost small" data-act="ml-der-reset">Start again</button></div>
      <p>Put the steps in order: click the step that comes next.</p>
      <ol class="stack">${ui.order.map(i => `<li>${step(i)}</li>`).join('')}</ol>
      ${ui.pool.length ? `<div class="stack">${ui.pool.map(i => `<button class="btn ghost" style="text-align:left" data-act="ml-der-pick" data-i="${i}">${step(i)}</button>`).join('')}</div>` : ''}
      <div>${ui.derDone}</div></div>`;
  }

  async function checkAnswer(q, ans) {
    let ok = L3.quickCheck(q, ans);
    if (ok === null) {
      const a = L3.toSympy(ans);
      ok = q.kind === 'antideriv' ? (await math('antideriv', { a, b: q.integrand })).equal : (await math('check', { a, b: q.answer })).equal;
      if (ok && q.kind === 'antideriv' && !/(?<![a-z\\])[ck](?![a-z])/i.test(ans)) return { ok, note: 'Right, but remember the <b>+ c</b>: you lose a mark without it.' };
    }
    return { ok };
  }
  view.addEventListener('submit', async e => {
    if (e.target.id !== 'ml-form') return;
    e.preventDefault(); e.stopImmediatePropagation();
    const ans = new FormData(e.target).get('ans').trim(), out = $('#ml-result'), btn = e.target.querySelector('button');
    if (!ans) return;
    const q = ui.q;
    btn.disabled = true; out.innerHTML = '<span class="spinner"></span>Checking…' + (exact ? ' (the first check takes a few seconds)' : '');
    try {
      const { ok, note } = await checkAnswer(q, ans);
      if (ui.q !== q) return; // a new question was opened meanwhile
      // Each question counts once, and not after the answer was shown.
      if (!q.tried) { q.tried = true; S.mathStats.tried++; logActivity(); } // it is revision today, like any other question
      if (ok && !q.right && !q.seen) { q.right = true; S.mathStats.right++; }
      save();
      ui.result = ok ? `<div class="good-box">✅ Correct! ${note || ''} <button class="btn small" data-act="ml-new">Next question</button></div>`
        : `<div class="warn-box">❌ Not quite. Try again, or <button class="link" data-act="ml-reveal">show the answer</button>.${slashTip(ans)}</div>`;
    } catch (err) { if (ui.q !== q) return; ui.result = `<div class="warn-box">Couldn't read that answer (${esc(err.message)}). Check the brackets and use ^ for powers.</div>`; }
    btn.disabled = false; out.innerHTML = ui.result; renderMath(out);
    if (ui.result.includes('ml-new')) out.querySelector('[data-act=ml-new]')?.focus();
  }, true);

  Object.assign(actions, {
    'ml-tab': el => { ui.tab = el.dataset.k; render(); },
    'ml-new': () => { newQ(); render(); $('#ml-form input')?.focus(); },
    'ml-reveal': () => { ui.q.seen = true; ui.result = `<div class="card">Answer: ${ui.q.show}</div>`; render(); },
    'ml-reset': () => { Object.assign(ui, { a: 1, b: 1, c: 0, d: 0 }); render(); },
    'ml-gg': () => { ui.gg = true; render(); },
    'ml-steps': async el => {
      const lines = (ui.lines = $('#ml-lines').value).split('\n').map(s => s.trim()).filter(Boolean), out = $('#ml-steps-out');
      if (lines.length < 2) { toast('Type at least two lines of working.'); return; }
      el.disabled = true; out.innerHTML = '<span class="spinner"></span>Checking…';
      try {
        const r = await math('steps', { lines: lines.map(L3.toSympy) });
        const bad = r.findIndex(x => x.ok === false), unread = r.filter(x => x.ok === null).length;
        out.innerHTML = `<ol>${r.map((x, i) => `<li>${x.ok === null ? '❓' : x.ok ? '✅' : '❌'} ${esc(lines[i])}${x.ok === false ? ' <b>: this line doesn\'t follow from the line before.</b>' + slashTip(lines[i]) : x.ok === null ? ` <span class="muted">(${esc(x.error)})</span>` : ''}</li>`).join('')}</ol>
          <p>${bad < 0 && unread ? `No mistake found, but ${unread} line${unread === 1 ? '' : 's'} (❓) could not be checked. Write ${unread === 1 ? 'it' : 'them'} a simpler way and check again.` : bad < 0 ? 'Every line follows from the one before. 🎉' : `The first mistake is on line ${bad + 1}. Look at what you did between line ${bad} and line ${bad + 1}.`}</p>`;
      } catch (err) { out.textContent = err.message; }
      el.disabled = false;
    },
    'ml-same': async el => {
      const a = $('#ml-a').value, b = $('#ml-b').value, out = $('#ml-same-out');
      if (!a.trim() || !b.trim()) return;
      el.disabled = true; out.innerHTML = '<span class="spinner"></span>Checking…';
      try { const r = await math('check', { a: L3.toSympy(a), b: L3.toSympy(b) }); out.innerHTML = r.equal ? '<div class="good-box">✅ These are the same.</div>' : '<div class="warn-box">❌ These are different.</div>'; }
      catch (err) { out.innerHTML = `<div class="warn-box">Couldn't read one of them (${esc(err.message)}).</div>`; }
      el.disabled = false;
    },
    'ml-der-reset': () => { ui.order = []; ui.pool = []; ui.derDone = ''; render(); },
    'ml-der-pick': el => {
      const i = Number(el.dataset.i);
      if (i !== ui.order.length) { toast('Not that one yet. What has to happen first?'); el.classList.add('shake'); return; }
      ui.order.push(i); ui.pool = ui.pool.filter(x => x !== i);
      if (!ui.pool.length) ui.derDone = '<div class="good-box">✅ All in order. Try writing it out from memory now.</div>';
      render();
    },
  });
  changeActions.ml = el => {
    const v = el.type === 'range' ? Number(el.value) : el.value;
    if (el.name === 'der') { ui.der = Number(v); ui.order = []; ui.pool = []; ui.derDone = ''; } else ui[el.name] = v;
    // New level: keep the topic if it is in that level, else switch to mixed questions from it.
    if (el.name === 'lvl' && ui.kind !== 'mix' && !inLevel(ui.kind)) ui.kind = 'mix';
    if (el.name === 'kind' || el.name === 'lvl') newQ();
    render();
  };
  let warmed = false; // the checker is warmed up in the background the first time the lab opens
  const nav = document.querySelector('.nav[data-view=sci]');
  nav?.insertAdjacentHTML('beforebegin', '<button class="nav" data-view="maths">➗ <span>Maths lab</span></button>');
  document.addEventListener('click', e => { if (!warmed && e.target.closest?.('[data-view=maths]')) { warmed = true; M('warm', {}).catch(() => {}); } }, true);

  // ---------- Science: units and sig figs, balancer, periodic table, practicals ----------
  const sci = { el: null, prac: 0, pracQ: '' };
  const oldSci = views.sci;
  const KIND = { 'Alkali metal': '#ffc9c9', 'Alkaline earth metal': '#ffe0c2', 'Transition metal': '#fff2c2', 'Post-transition metal': '#dfeccf', Metalloid: '#cdeee6',
    Nonmetal: '#d6ecff', Halogen: '#b9dcff', 'Noble gas': '#e6dcff', Lanthanide: '#ffdcef', Actinide: '#f3d6f7' };
  function table() {
    const cells = [];
    for (const e of window.ELEMENTS) {
      const p = L3.position(e[0]);
      const row = p.f != null ? p.period + 3 : p.period, col = p.f != null ? p.f + 3 : p.group;
      cells.push(`<button class="pt-el" style="grid-row:${row};grid-column:${col};background:${KIND[e[10]] || '#eee'}" data-act="pt" data-z="${e[0]}" title="${esc(e[2])}: ${esc(e[10])}" aria-label="${esc(e[2])}"><small>${e[0]}</small><b>${esc(e[1])}</b></button>`);
    }
    return `<div class="pt-grid">${cells.join('')}</div>`;
  }
  function elInfo() {
    const e = window.ELEMENTS.find(x => x[0] === sci.el);
    if (!e) return '<p class="muted">Click an element.</p>';
    const p = L3.position(e[0]), K = v => (v ? `${Math.round(v - 273)} °C` : '?');
    const shells = (() => { let n = e[0]; const out = []; for (const c of [2, 8, 8, 18]) { if (n <= 0) break; out.push(Math.min(n, c)); n -= c; } return n > 0 ? '' : out.join(','); })();
    return `<p><b style="font-size:1.3em">${esc(e[1])} — ${esc(e[2])}</b><br>Atomic number ${e[0]} (protons and electrons) · relative atomic mass ${esc(String(e[3]))} · ${esc(e[10]).toLowerCase()}, ${p.f != null ? 'f-block' : `group ${p.group}`}, period ${p.period}<br>
      ${shells && e[0] <= 20 ? `Electron shells (GCSE): <b>${shells}</b> · ` : ''}Configuration: ${esc(e[4] || '?')}<br>State at room temperature: ${esc(e[7] || '?')} · melts ${K(e[8])} · boils ${K(e[9])}${e[5] ? ` · electronegativity ${e[5]}` : ''}${e[6] ? ` · charges/oxidation states ${esc(String(e[6]))}` : ''}</p>`;
  }
  const P = () => window.PRACTICALS[sci.prac];
  views.sci = () => {
    const p = P();
    return `${oldSci()}
    <div class="card stack"><h2 style="margin-top:0">⚖️ Balance an equation</h2>
      <div class="row"><div class="grow"><input id="bal-in" placeholder="e.g. CH4 + O2 -> CO2 + H2O, or Fe2+ + Cl2 -> Fe3+ + Cl-"></div><button class="btn" data-act="bal">Balance</button></div><div id="bal-out"></div></div>
    <div class="card stack"><h2 style="margin-top:0">📏 Check units and significant figures</h2>
      <div class="row"><div class="grow"><input id="u-a" placeholder="My answer, e.g. 2500 J"></div><div class="grow"><input id="u-b" placeholder="Correct answer, e.g. 2.5 kJ"></div>
        <label>Sig figs <input id="u-sf" type="number" min="1" max="6" style="width:70px" placeholder="any"></label><button class="btn" data-act="units">Check</button></div><div id="u-out"></div></div>
    <div class="card stack"><h2 style="margin-top:0">🧪 Periodic table</h2>${table()}<div id="pt-info">${elInfo()}</div>
      <p class="row" style="margin:0;gap:6px">${Object.entries(KIND).map(([k, c]) => `<span style="background:${c};color:#222;border-radius:4px;padding:0 6px;font-size:.85em">${k}</span>`).join('')}</p><p class="muted" style="margin:0">Data: PubChem.</p></div>
    <div class="card stack"><h2 style="margin-top:0">🥼 Required practicals</h2>
      <label>Practical <select data-act-change="prac" name="prac" style="width:auto">${opts(window.PRACTICALS.map((x, i) => [i, `${x[0]}: ${x[1]}`]), sci.prac)}</select></label>
      <p><b>Aim:</b> ${esc(p[2])}</p><b>Method</b><ol>${p[3].map(s => `<li>${esc(s)}</li>`).join('')}</ol>
      <p><b>Independent variable</b> (what you change): ${esc(p[4].iv)}<br><b>Dependent variable</b> (what you measure): ${esc(p[4].dv)}<br><b>Control variables</b> (keep the same): ${esc(p[4].control)}</p>
      <p><b>Errors and hazards to mention:</b></p><ul>${p[5].map(s => `<li>${esc(s)}</li>`).join('')}</ul><p><b>How to improve it:</b> ${esc(p[6])}</p>
      <div class="row"><button class="btn ghost small" data-act="prac-q">🎯 Give me an exam question on this practical</button></div><div id="prac-q">${sci.pracQ}</div></div>`;
  };
  Object.assign(actions, {
    bal: () => {
      const out = $('#bal-out');
      try { const r = L3.balance($('#bal-in').value); out.innerHTML = r ? `<p style="font-size:1.2em"><b>${esc(r.text)}</b></p><p class="muted">Check: count each atom${r.charged ? ' and the total charge' : ''} on both sides; they match.</p>` : '<p>Couldn\'t balance that. Check the formulas (capital letter for each element, e.g. Co is cobalt, CO is carbon monoxide).</p>'; }
      catch (e) { out.innerHTML = `<p>${esc(e.message)}</p>`; }
    },
    units: () => {
      const r = L3.checkQuantity($('#u-a').value, $('#u-b').value, $('#u-sf').value);
      $('#u-out').innerHTML = `<div class="${r.ok ? 'good-box' : 'warn-box'}">${r.ok ? '✅' : '❌'} ${r.notes.map(esc).join(' ')}</div>`;
    },
    pt: el => { sci.el = Number(el.dataset.z); $('#pt-info').innerHTML = elInfo(); },
    'prac-mark': () => {
      const q = sci.pracD; if (!q || !window.dropTyped()) return;
      Object.assign(markerUI, { topic: q.topic, question: q.question, marks: q.marks, qtype: 'auto', bands: '', caseText: '', scheme: q.scheme, typed: '', answer: [], diagramImg: [], caseImg: [], schemeImg: [], html: '', fromQ: null });
      if (SUBJECTS.includes(q.subject)) S.settings.subject = q.subject;
      S.settings.level = 'gcse'; save(); go('marker');
    },
    'prac-q': async el => {
      const p = P(), many = x => (Array.isArray(x) ? x : x ? [x] : []).map(String);
      try {
        const d = await askAI([{ role: 'system', content: 'You write GCSE science exam questions. Reply as JSON: {"question": string, "marks": number, "mark_scheme": [string]}' },
          { role: 'user', content: `Write one 4-6 mark exam question about the GCSE ${p[0]} required practical "${p[1]}" (aim: ${p[2]}). Ask about method, variables, errors or improving it.` }], { btn: el, light: true });
        if (P() !== p) return; // another practical was opened meanwhile
        sci.pracQ = `<div class="card"><p><b>${esc(String(d.question || ''))}</b> [${Number(d.marks) || '?'} marks]</p><details><summary>Show mark scheme</summary><ul>${many(d.mark_scheme).map(s => `<li>${esc(s)}</li>`).join('')}</ul></details>
          <button class="btn ghost small" data-act="prac-mark">Write and mark your answer</button></div>`;
        sci.pracD = { subject: p[0], topic: p[1], question: String(d.question || ''), marks: Number(d.marks) || 6, scheme: many(d.mark_scheme).join('\n') };
        const out = $('#prac-q'); if (out) out.innerHTML = sci.pracQ;
      } catch (e) { toast(e.message); }
    },
  });
  changeActions.prac = el => { sci.prac = Number(el.value); sci.pracQ = ''; render(); };

  // ---------- Diagram label cards (image occlusion) ----------
  const dg = { open: null, mode: 'edit', shown: new Set(), ask: null };
  function diagramView(d) {
    const dots = d.labels.map((l, i) => {
      const show = dg.mode === 'edit' || dg.shown.has(i), asked = dg.ask === i;
      return `<button class="dg-dot ${asked ? 'asked' : ''}" style="left:${l.x}%;top:${l.y}%" data-act="dg-dot" data-i="${i}" aria-label="Label ${i + 1}">${show ? esc(l.text) : asked ? '?' : i + 1}</button>`;
    }).join('');
    return `<div class="card stack"><div class="row"><b class="grow">🖼️ ${esc(d.name)}</b>
        <button class="btn ${dg.mode === 'edit' ? '' : 'ghost'} small" data-act="dg-mode" data-m="edit">Edit labels</button><button class="btn ${dg.mode === 'study' ? '' : 'ghost'} small" data-act="dg-mode" data-m="study">Test me</button>
        ${dg.mode === 'edit' ? '<button class="btn ghost small" data-act="dg-del">Delete diagram</button>' : ''}<button class="btn ghost small" data-act="dg-close">Close</button></div>
      <p class="muted" style="margin:0">${dg.mode === 'edit' ? 'Click the picture where a label goes, then type its name. Click a label to delete it.' : dg.ask != null ? `What is <b>?</b> Type it below.` : 'Click a number to reveal it, or press Quiz me.'}</p>
      <div class="dg-wrap" data-act="dg-add"><img src="${esc(d.img)}" alt="${esc(d.name)}" draggable="false">${dots}</div>
      ${dg.mode === 'study' ? `<form id="dg-form" class="row"><div class="grow"><input name="a" autocomplete="off" placeholder="Name of the highlighted part" ${dg.ask == null ? 'disabled' : ''}></div><button class="btn" type="submit" ${dg.ask == null ? 'disabled' : ''}>Check</button><button class="btn ghost" type="button" data-act="dg-quiz">Quiz me</button></form>` : ''}</div>`;
  }
  slots.cards = [...(slots.cards || []), () => {
    const d = S.diagrams.find(x => x.id === dg.open);
    if (d) return diagramView(d);
    return `<div class="card stack"><h3 style="margin:0">🖼️ Diagram label cards</h3><p style="margin:0">Use any diagram (a heart, a cell, a circuit): you hide the labels and test yourself.</p>
      <div class="row">${S.diagrams.map(x => `<button class="btn ghost small" data-act="dg-open" data-id="${x.id}">${esc(x.name)} (${x.labels.length})</button>`).join('')}
      <button class="btn small" data-act="dg-new">+ New from a picture</button></div></div>`;
  }];
  view.addEventListener('submit', e => {
    if (e.target.id !== 'dg-form') return;
    e.preventDefault(); e.stopImmediatePropagation();
    const d = S.diagrams.find(x => x.id === dg.open), a = new FormData(e.target).get('a').trim().toLowerCase(), want = d?.labels[dg.ask]?.text.toLowerCase();
    if (want == null) return;
    const right = a && (a === want || L3.answerScore(a, want) >= 80); // "ventricle" alone is not "left ventricle"
    if (a) logActivity();
    toast(right ? '✅ Right!' : `It was: ${d.labels[dg.ask].text}`);
    dg.shown.add(dg.ask); dg.ask = null; render(); $('#dg-form [data-act=dg-quiz]')?.focus();
  }, true);
  Object.assign(actions, {
    'dg-new': () => {
      const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*';
      inp.onchange = async () => {
        const f = inp.files[0]; if (!f) return;
        try {
          const url = URL.createObjectURL(f), img = await shrink(url, 900).finally(() => URL.revokeObjectURL(url)), name = (await askText('Name this diagram (e.g. The heart):', f.name.replace(/\.\w+$/, '')) || 'Diagram').slice(0, 60);
          const d = { id: uid(), name, img, labels: [] }; S.diagrams.push(d); save(); dg.open = d.id; dg.mode = 'edit'; render();
        } catch (e) { toast(e.message); }
      };
      inp.click();
    },
    'dg-open': el => { dg.open = el.dataset.id; dg.mode = 'study'; dg.shown = new Set(); dg.ask = null; render(); },
    'dg-close': () => { dg.open = null; render(); },
    'dg-del': () => { if (confirm('Delete this diagram and all its labels?')) { S.diagrams = S.diagrams.filter(x => x.id !== dg.open); dg.open = null; save(); render(); } },
    'dg-mode': el => { dg.mode = el.dataset.m; dg.shown = new Set(); dg.ask = null; render(); },
    'dg-add': async (el, e) => {
      if (dg.mode !== 'edit' || e?.target.closest('.dg-dot')) return;
      const r = el.getBoundingClientRect(), x = ((e.clientX - r.left) / r.width) * 100, y = ((e.clientY - r.top) / r.height) * 100;
      const text = await askText('What is here?'); if (!text?.trim()) return;
      S.diagrams.find(d => d.id === dg.open)?.labels.push({ x: +x.toFixed(1), y: +y.toFixed(1), text: text.trim().slice(0, 60) }); save(); render();
    },
    'dg-dot': el => {
      const d = S.diagrams.find(x => x.id === dg.open), i = Number(el.dataset.i); if (!d?.labels[i]) return;
      if (dg.mode === 'edit') {
        if (confirm(`Delete the label "${d.labels[i].text}"?`)) { d.labels.splice(i, 1); save(); render(); }
        return;
      }
      dg.shown.has(i) ? dg.shown.delete(i) : dg.shown.add(i); render();
    },
    'dg-quiz': () => {
      const d = S.diagrams.find(x => x.id === dg.open); if (!d) { dg.open = null; render(); return; } // deleted on another device
      const left = d.labels.map((_, i) => i).filter(i => !dg.shown.has(i));
      if (!left.length) { toast('🎉 You got through every label. Starting again.'); dg.shown = new Set(); dg.ask = null; render(); return; }
      dg.ask = left[Math.floor(Math.random() * left.length)]; render(); $('#dg-form input')?.focus();
    },
  });
})();
