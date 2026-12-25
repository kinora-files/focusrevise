/* global state, save, render, toast, esc, opts, actions, changeActions, views, slots, hooks, current, go, Logic, Logic2, Graph, lastField, insertText,
   speak, uid, $, view, graphBox */
'use strict';
// v1.5 course tools: economics diagram lab, real economic data (World Bank), 3D molecules (PubChem), PhET simulations,
// maths keyboard (MathLive), word helper (dictionary, syllables, sounds-like), linking words and synonyms, command-word drill.
(() => {
  const S = state;
  S.dataCache ||= {}; // the 30 newest: it grew for ever, and is part of every save
  if (Object.keys(S.dataCache).length > 30) S.dataCache = Object.fromEntries(Object.entries(S.dataCache).sort((a, b) => (b[1]?.t || 0) - (a[1]?.t || 0)).slice(0, 30));
  const net = (url, as) => window.api.netGet(url, as);
  const scripts = {}; // one wait for each: a second press while it loads waits too, and one that failed is tried again
  const loadScript = src => scripts[src] ||= new Promise((ok, bad) => {
    const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => { delete scripts[src]; s.remove(); bad(new Error('Could not load ' + src)); }; document.head.append(s);
  });

  // ---------- Diagram lab (economics) ----------
  const lab = { kind: 'sd', d: 0, s: 0, tax: 0, ctl: 'none', ctlP: 5, ad: 0, sras: 0, lras: 0, ind: 'FP.CPI.TOTL.ZG', c1: 'GBR', c2: '' };
  function sdDiagram() {
    const base = Logic2.equilibrium(10, 1, 2, 0.8), now = Logic2.equilibrium(10 + lab.d, 1, 2 - lab.s + lab.tax, 0.8);
    const line = (label, a, b) => ({ label, points: [[0, a], [Math.min(10, a / b), Math.max(0, a - b * Math.min(10, a / b))]] });
    const sup = (label, c) => ({ label, points: [[0, c], [10, c + 8]] });
    const lines = [line('D', 10, 1), sup('S', 2)];
    if (lab.d) lines.push(line('D2', 10 + lab.d, 1));
    if (lab.s || lab.tax) lines.push(sup(lab.tax ? 'S + tax' : 'S2', 2 - lab.s + lab.tax));
    const points = [{ x: base.q, y: base.p, label: 'E1' }];
    const none = now.q <= 0; // supply starts above the most anyone would pay
    if ((lab.d || lab.s || lab.tax) && !none) points.push({ x: now.q, y: now.p, label: 'E2' });
    let note = '';
    if (lab.ctl !== 'none') {
      const p = Number(lab.ctlP);
      lines.push({ label: lab.ctl === 'max' ? 'Max price' : 'Min price', points: [[0, p], [10, p]], dashed: true });
      const qd = 10 + lab.d - p, qs = (p - 2 + lab.s - lab.tax) / 0.8;
      if (lab.ctl === 'max' && p < now.p) note = `A maximum price below equilibrium causes a <b>shortage</b>: demand ${qd.toFixed(1)} but supply only ${Math.max(0, qs).toFixed(1)}.`;
      else if (lab.ctl === 'min' && p > now.p) note = `A minimum price above equilibrium causes a <b>surplus</b>: supply ${qs.toFixed(1)} but demand only ${Math.max(0, qd).toFixed(1)}.`;
      else note = `This ${lab.ctl === 'max' ? 'maximum' : 'minimum'} price has no effect: it is ${lab.ctl === 'max' ? 'above' : 'below'} the equilibrium price.`;
    }
    const dir = (a, b) => (b > a + 0.01 ? 'rises' : b < a - 0.01 ? 'falls' : 'stays the same');
    const words = [];
    if (lab.d) words.push(`Demand ${lab.d > 0 ? 'increases (shifts right)' : 'decreases (shifts left)'}: e.g. ${lab.d > 0 ? 'higher incomes for a normal good, a successful advert, a substitute got dearer' : 'lower incomes, a complement got dearer, tastes changed'}.`);
    if (lab.s) words.push(`Supply ${lab.s > 0 ? 'increases (shifts right)' : 'decreases (shifts left)'}: e.g. ${lab.s > 0 ? 'lower costs, better technology, a subsidy' : 'higher costs (wages, raw materials), bad weather'}.`);
    // Who pays: against the price without the tax (demand or supply may have moved as well).
    if (lab.tax && !none) { const up = now.p - Logic2.equilibrium(10 + lab.d, 1, 2 - lab.s, 0.8).p; words.push(`An indirect tax of ${lab.tax} per unit shifts supply up by the tax. The tax makes the price ${up.toFixed(2)} higher, so consumers pay that part of it and producers the rest (${(lab.tax - up).toFixed(2)}).`); }
    if (none) words.push('The curves no longer cross: even the lowest supply price is more than anyone will pay, so nothing is sold.');
    else if (words.length) words.push(`Equilibrium price ${dir(base.p, now.p)} (${base.p} → ${now.p}) and quantity ${dir(base.q, now.q)} (${base.q} → ${now.q}).`);
    return { g: { title: 'Supply and demand', x_label: 'Quantity', y_label: 'Price', x: [0, 10], y: [0, 12], numbers: false, lines, points }, text: [...words, note].filter(Boolean) };
  }
  function adasDiagram() {
    const base = Logic2.equilibrium(10, 1, 2, 0.8), now = Logic2.equilibrium(10 + lab.ad, 1, 2 - lab.sras, 0.8), yf = 5 + Number(lab.lras);
    const lines = [{ label: 'AD', points: [[0, 10], [10, 0]] }, { label: 'SRAS', points: [[0, 2], [10, 10]] }, { label: 'LRAS', points: [[yf, 0], [yf, 12]] }];
    if (lab.ad) lines.push({ label: 'AD2', points: [[0, 10 + lab.ad], [10, lab.ad]] });
    if (lab.sras) lines.push({ label: 'SRAS2', points: [[0, 2 - lab.sras], [10, 10 - lab.sras]] });
    const points = [{ x: base.q, y: base.p, label: 'E1' }];
    if (lab.ad || lab.sras) points.push({ x: now.q, y: now.p, label: 'E2' });
    const words = [];
    if (lab.ad) words.push(`AD ${lab.ad > 0 ? 'rises' : 'falls'} (C + I + G + X − M ${lab.ad > 0 ? 'up' : 'down'}, e.g. ${lab.ad > 0 ? 'lower interest rates, tax cuts, more government spending' : 'higher interest rates, falling confidence, a recession abroad'}).`);
    if (lab.sras) words.push(`SRAS ${lab.sras > 0 ? 'rises (shifts right): lower costs, e.g. cheaper oil' : 'falls (shifts left): higher costs, e.g. dearer oil or wages (cost-push inflation)'}.`);
    if (words.length) words.push(`Price level ${now.p > base.p ? 'rises' : now.p < base.p ? 'falls' : 'is unchanged'} (${base.p} → ${now.p}); real output ${now.q > base.q ? 'rises' : now.q < base.q ? 'falls' : 'is unchanged'} (${base.q} → ${now.q}).`);
    words.push(now.q > yf + 0.05 ? 'Output is above full capacity (LRAS): a positive output gap, so inflation pressure.' : now.q < yf - 0.05 ? 'Output is below full capacity (LRAS): a negative output gap, so unemployment.' : 'Output is at full capacity.');
    if (lab.lras) words.push(`LRAS ${lab.lras > 0 ? 'shifts right: more productive capacity (education, technology, investment)' : 'shifts left: less capacity'}.`);
    return { g: { title: 'AD/AS', x_label: 'Real output (GDP)', y_label: 'Price level', x: [0, 10], y: [0, 12], numbers: false, lines, points }, text: words };
  }
  const slider = (name, label, min, max, step = 0.5) => `<label>${label} <input type="range" min="${min}" max="${max}" step="${step}" value="${lab[name]}" data-act-change="lab" name="${name}" style="width:160px"></label>`;
  const IND = [['FP.CPI.TOTL.ZG', 'Inflation (CPI, % a year)'], ['SL.UEM.TOTL.ZS', 'Unemployment (% of workforce)'], ['NY.GDP.MKTP.KD.ZG', 'Economic growth (real GDP, % a year)'],
    ['NY.GDP.PCAP.CD', 'GDP per person (US$)'], ['BN.CAB.XOKA.GD.ZS', 'Current account balance (% of GDP)'], ['GC.DOD.TOTL.GD.ZS', 'Government debt (% of GDP)'],
    ['NE.EXP.GNFS.ZS', 'Exports (% of GDP)'], ['SI.POV.GINI', 'Inequality (Gini index)'], ['FR.INR.LEND', 'Lending interest rate (%)']];
  const COUNTRIES = [['GBR', 'United Kingdom'], ['USA', 'United States'], ['DEU', 'Germany'], ['FRA', 'France'], ['EUU', 'European Union'], ['JPN', 'Japan'], ['CHN', 'China'], ['IND', 'India'], ['BRA', 'Brazil'], ['NGA', 'Nigeria']];
  views.lab = () => {
    const d = lab.kind === 'sd' ? sdDiagram() : adasDiagram();
    return `<h1>📉 Diagrams and data</h1>
      <p class="lead">Move the sliders and watch the diagram change. Then see real figures to use as evidence in your answers.</p>
      <div class="card stack"><div class="row"><button class="btn ${lab.kind === 'sd' ? '' : 'ghost'} small" data-act="lab-kind" data-k="sd">Supply and demand</button>
        <button class="btn ${lab.kind === 'adas' ? '' : 'ghost'} small" data-act="lab-kind" data-k="adas">AD/AS (macro)</button><button class="btn ghost small" data-act="lab-reset">Reset</button></div>
        ${graphBox(d.g)}
        <div class="row">${lab.kind === 'sd' ? `${slider('d', 'Demand (left: less, right: more)', -4, 4)}${slider('s', 'Supply (left: less, right: more)', -4, 4)}${slider('tax', 'Tax per unit', 0, 4)}
          <label>Price control <select data-act-change="lab" name="ctl" style="width:auto">${opts([['none', 'None'], ['max', 'Maximum price'], ['min', 'Minimum price']], lab.ctl)}</select></label>
          ${lab.ctl !== 'none' ? slider('ctlP', 'at price', 1, 11) : ''}`
        : `${slider('ad', 'AD (left: less, right: more)', -4, 4)}${slider('sras', 'SRAS (left: less, right: more)', -4, 4)}${slider('lras', 'LRAS (left: less, right: more)', -3, 3)}`}</div>
        <ul>${d.text.map(t => `<li>${t}</li>`).join('')}</ul>
        <p class="muted" style="margin:0">Draw it in the exam: label the axes, every curve, the old and new equilibrium, and the change in price and quantity.</p></div>
      <div class="card stack"><h2 style="margin-top:0">📊 Real economic data</h2>
        <div class="row"><label>Measure <select data-act-change="lab" name="ind" style="width:auto">${opts(IND, lab.ind)}</select></label>
          <label>Country <select data-act-change="lab" name="c1" style="width:auto">${opts(COUNTRIES, lab.c1)}</select></label>
          <label>Compare with <select data-act-change="lab" name="c2" style="width:auto">${opts([['', 'Nobody'], ...COUNTRIES], lab.c2)}</select></label>
          <button class="btn small" data-act="wb-load">Show</button></div>
        <div id="wb-out"></div>
        <p class="muted" style="margin:0">Data: World Bank Open Data (free, CC BY 4.0). Saved after the first look, so it works offline. The newest year can be missing for some countries.</p></div>`;
  };
  Object.assign(actions, {
    'lab-kind': el => { lab.kind = el.dataset.k; render(); },
    'lab-reset': () => { Object.assign(lab, { d: 0, s: 0, tax: 0, ctl: 'none', ad: 0, sras: 0, lras: 0 }); render(); },
    'wb-load': async el => {
      const box = $('#wb-out'); el.disabled = true; box.innerHTML = '<span class="spinner"></span>Loading…';
      const series = [], ind = lab.ind; // the lists can be changed while it loads
      for (const c of new Set([lab.c1, lab.c2].filter(Boolean))) {
        const key = `wb:${c}:${ind}`;
        let rows = S.dataCache[key]?.rows;
        if (!rows || Date.now() - S.dataCache[key].t > 7 * 864e5) {
          const r = await net(`https://api.worldbank.org/v2/country/${c}/indicator/${ind}?format=json&per_page=80&date=1990:2030`);
          if (r.ok) { try { rows = (JSON.parse(r.data)[1] || []).filter(x => x.value !== null).map(x => [Number(x.date), +Number(x.value).toFixed(2)]).sort((a, b) => a[0] - b[0]); S.dataCache[key] = { t: Date.now(), rows }; save(); } catch { /* bad data */ } }
        }
        if (rows?.length) series.push({ c, rows });
      }
      el.disabled = false;
      if (!series.length) { box.innerHTML = '<p>No data found (or you are offline and haven\'t looked at this before).</p>'; return; }
      const all = series.flatMap(s => s.rows), ys = all.map(r => r[1]);
      const lo = Math.min(0, ...ys), hi = Math.max(...ys);
      const name = id => COUNTRIES.find(x => x[0] === id)?.[1] || id;
      const title = IND.find(x => x[0] === ind)[1];
      const g = { title, x_label: 'Year', y_label: (title.match(/\((.*)\)/) || [, ''])[1], x: [Math.min(...all.map(r => r[0])), Math.max(...all.map(r => r[0]))], y: [Math.floor(lo), Math.ceil(hi + (hi - lo) * 0.1)], numbers: true,
        lines: series.map((s, i) => ({ label: name(s.c), points: s.rows, dashed: i > 0 })) };
      box.innerHTML = graphBox(g) + series.map(s => { const last = s.rows[s.rows.length - 1], prev = s.rows[s.rows.length - 2]; return `<p><b>${esc(name(s.c))}</b>: ${last[1]} in ${last[0]}${prev ? ` (${last[1] > prev[1] ? 'up' : last[1] < prev[1] ? 'down' : 'same'} from ${prev[1]} in ${prev[0]})` : ''}. Highest ${Math.max(...s.rows.map(r => r[1]))}, lowest ${Math.min(...s.rows.map(r => r[1]))} since ${s.rows[0][0]}.</p>`; }).join('');
    },
  });
  changeActions.lab = el => { lab[el.name] = el.type === 'range' ? Number(el.value) : el.value; if (el.type === 'range' || el.name === 'ctl') render(); };

  // ---------- Science tools: 3D molecules and PhET simulations ----------
  const sci = { mol: '', info: null };
  const PHET = [['Physics', [['circuit-construction-kit-dc', 'Circuits (DC)'], ['wave-on-a-string', 'Waves on a string'], ['projectile-motion', 'Projectile motion'], ['forces-and-motion-basics', 'Forces and motion'],
    ['energy-skate-park-basics', 'Energy (skate park)'], ['bending-light', 'Refraction (bending light)'], ['density', 'Density'], ['masses-and-springs', 'Springs (Hooke\'s law)'], ['gas-properties', 'Gas pressure and temperature']]],
  ['Chemistry', [['build-an-atom', 'Build an atom'], ['isotopes-and-atomic-mass', 'Isotopes'], ['balancing-chemical-equations', 'Balancing equations'], ['states-of-matter', 'States of matter'],
    ['ph-scale', 'pH scale'], ['concentration', 'Concentration'], ['molecule-shapes', 'Molecule shapes'], ['reactants-products-and-leftovers', 'Limiting reactants']]],
  ['Biology', [['natural-selection', 'Natural selection'], ['gene-expression-essentials', 'Gene expression']]]];
  views.sci = () => `<h1>🔬 Science tools</h1>
    <div class="card stack"><h2 style="margin-top:0">🧪 Molecules in 3D</h2>
      <form id="mol-form" class="row"><div class="grow"><input name="m" required placeholder="e.g. glucose, ethanol, methane, caffeine" value="${esc(sci.mol)}"></div><button class="btn" type="submit">Show</button></form>
      <div id="mol-out">${sci.info ? molInfo() : ''}</div><div id="mol-3d" class="mol-3d" ${sci.info?.sdf ? '' : 'hidden'}></div>
      <p class="muted" style="margin:0">Drag to turn it, scroll to zoom. Data from PubChem (free, US National Library of Medicine).</p></div>
    <div class="card"><h2 style="margin-top:0">🎮 Simulations (PhET)</h2><p>Free interactive experiments from the University of Colorado. They open in your web browser.</p>
      ${PHET.map(([sub, sims]) => `<h3>${sub}</h3><div class="row">${sims.map(([id, name]) => `<button class="btn ghost small" data-act="ext" data-url="https://phet.colorado.edu/en/simulations/${id}">${esc(name)}</button>`).join('')}</div>`).join('')}
      <p class="muted">PhET Interactive Simulations, University of Colorado Boulder, phet.colorado.edu (CC BY 4.0).</p></div>`;
  const molInfo = () => `<p><b>${esc(sci.info.name)}</b>: formula <b>${esc(sci.info.formula)}</b>, relative formula mass (Mr) ${esc(sci.info.mass)}${sci.info.iupac ? ` · IUPAC name: ${esc(sci.info.iupac)}` : ''}</p>${sci.info.png ? `<img src="${sci.info.png}" alt="Structure of ${esc(sci.info.name)}" style="max-width:260px;background:#fff">` : ''}`;
  view.addEventListener('submit', async e => {
    if (e.target.id !== 'mol-form') return;
    e.preventDefault(); e.stopImmediatePropagation();
    const name = new FormData(e.target).get('m').trim(); sci.mol = name;
    const out = $('#mol-out'), box = $('#mol-3d'), btn = e.target.querySelector('button'); btn.disabled = true; out.innerHTML = '<span class="spinner"></span>Looking it up…';
    const base = `https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/name/${encodeURIComponent(name)}`;
    const [p, sdf3, png] = await Promise.all([net(`${base}/property/MolecularFormula,MolecularWeight,IUPACName/JSON`), net(`${base}/SDF?record_type=3d`), net(`${base}/PNG`, 'image')]);
    btn.disabled = false;
    let pr; try { pr = JSON.parse(p.data).PropertyTable.Properties[0]; } catch { /* an error page, or nothing found */ }
    if (!pr) { sci.info = null; out.innerHTML = `<p>${p.error === 'Not found' ? `PubChem doesn't know "${esc(name)}". Check the spelling, or try the chemical name.` : esc(p.error || 'PubChem sent something the app could not read. Try again later.')}</p>`; box.hidden = true; return; }
    sci.info = { name, formula: pr.MolecularFormula, mass: Number(pr.MolecularWeight).toFixed(1), iupac: pr.IUPACName, png: png.ok ? png.data : '' };
    out.innerHTML = molInfo();
    const sdf = sdf3.ok ? sdf3.data : (await net(`${base}/SDF`)).data;
    sci.info.sdf = sdf; await draw3d();
  }, true);
  async function draw3d() {
    const box = $('#mol-3d'), sdf = sci.info?.sdf; sci.box = box; if (!box) return;
    box.hidden = !sdf; box.innerHTML = '';
    if (!sdf) return;
    try {
      await loadScript('vendor/3dmol/3Dmol-min.js');
      const v = window.$3Dmol.createViewer(box, { backgroundColor: 'white' });
      v.addModel(sdf, 'sdf'); v.setStyle({}, { stick: { radius: 0.15 }, sphere: { scale: 0.25 } }); v.zoomTo(); v.render();
    } catch (err) { box.innerHTML = `<p class="muted">3D view not available on this PC (${esc(err.message)}).</p>`; }
  }
  // The page is built again after each visit: the drawing goes back in (it was an empty box).
  hooks.render.push(() => { if (current !== 'sci' || !sci.info?.sdf) return; if (sci.box) $('#mol-3d').replaceWith(sci.box); else draw3d(); });

  // ---------- Maths keyboard (MathLive) ----------
  $('.side-tools')?.insertAdjacentHTML('beforeend', '<button id="math-btn" class="btn ghost small" title="Maths keyboard: type fractions, powers and roots" aria-label="Maths keyboard">∑</button>');
  $('#math-btn')?.addEventListener('click', mathKeyboard);
  async function mathKeyboard() {
    const target = lastField && document.contains(lastField) ? lastField : null;
    if (!target) { toast('Click in the answer box first, then press ∑.'); return; }
    try { await loadScript('vendor/mathlive/mathlive.min.js'); } catch (e) { toast(e.message); return; }
    const ML = window.MathLive;
    if (ML?.MathfieldElement) { ML.MathfieldElement.fontsDirectory = 'vendor/katex/fonts'; ML.MathfieldElement.soundsDirectory = null; }
    const o = document.createElement('div'); o.id = 'calm';
    o.innerHTML = `<div class="calm-box stack" style="text-align:left;width:min(680px,92vw)"><h2 style="margin:0">∑ Maths keyboard</h2>
      <p class="muted" style="margin:0">Type normally: / makes a fraction, ^ a power, sqrt a square root. Or use the on-screen keyboard.</p>
      <math-field id="mf" style="font-size:1.6em;padding:8px;border:2px solid var(--accent);border-radius:10px;display:block" math-virtual-keyboard-policy="auto"></math-field>
      <div class="row"><button class="btn" data-m="ok">Put it in my answer</button><button class="btn ghost" data-m="x">Cancel</button></div></div>`;
    document.body.append(o);
    const mf = o.querySelector('#mf');
    setTimeout(() => mf.focus(), 50);
    o.addEventListener('click', e => {
      const k = e.target.dataset?.m; if (!k) return;
      if (k === 'ok' && mf.value.trim()) insertText(target, `\\(${mf.value}\\)`);
      window.mathVirtualKeyboard?.hide?.(); o.remove();
    });
  }

  // ---------- Word helper: select a word to see its meaning ----------
  const wh = document.createElement('button'); wh.id = 'word-help'; wh.className = 'btn small'; wh.hidden = true; wh.textContent = '📖 What does it mean?';
  document.body.append(wh);
  document.addEventListener('mouseup', e => {
    if (e.target === wh) return;
    setTimeout(() => {
      const sel = window.getSelection(), w = String(sel || '').trim();
      if (!/^[A-Za-z][A-Za-z'-]{1,29}$/.test(w) || !view.contains(sel.anchorNode)) { wh.hidden = true; return; }
      const r = sel.getRangeAt(0).getBoundingClientRect();
      Object.assign(wh.style, { left: Math.min(innerWidth - 220, r.left) + 'px', top: (r.bottom + 6) + 'px' }); wh.hidden = false; wh.dataset.w = w.toLowerCase();
    }, 10);
  });
  wh.addEventListener('click', () => { wh.hidden = true; wordHelp(wh.dataset.w); });
  async function wordHelp(word) {
    const o = document.createElement('div'); o.id = 'calm';
    o.innerHTML = `<div class="calm-box stack" style="text-align:left;width:min(600px,92vw)"><div class="row"><h2 class="grow" style="margin:0">📖 ${esc(word)}</h2><button class="btn ghost small" data-w="say">🔊</button></div>
      <p class="syll-big">${Logic2.syllables(word).map((s, i) => `<span class="${i % 2 ? 'syl2' : 'syl1'}">${esc(s)}</span>`).join('<span class="muted">·</span>')}</p>
      <div class="wh-out"><span class="spinner"></span>Looking it up…</div><div class="row"><button class="btn ghost small" data-w="card">🃏 Make a flashcard</button><button class="btn ghost" data-w="x">Close</button></div></div>`;
    document.body.append(o);
    let meaning = '';
    o.addEventListener('click', e => {
      const k = e.target.dataset?.w;
      if (k === 'x') o.remove();
      if (k === 'say') speak(word);
      if (k === 'card') {
        if (meaning) addCards('Word meanings', S.settings.subject, [{ front: `What does "${word}" mean?`, back: meaning }]); else toast('No meaning found yet, so there is nothing to put on the card.');
      }
    });
    const [d, sl] = await Promise.all([net(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`), net(`https://api.datamuse.com/words?sl=${encodeURIComponent(word)}&max=6`)]);
    const box = o.querySelector('.wh-out');
    let html = '';
    try {
      const e = JSON.parse(d.data)[0];
      const defs = e.meanings.flatMap(m => m.definitions.slice(0, 2).map(x => ({ pos: m.partOfSpeech, def: x.definition, ex: x.example }))).slice(0, 4);
      meaning = defs[0]?.def || '';
      html += `${e.phonetic ? `<p class="muted">Sounds like: ${esc(e.phonetic)}</p>` : ''}<ol>${defs.map(x => `<li><i>${esc(x.pos)}</i>: ${esc(x.def)}${x.ex ? `<br><span class="muted">"${esc(x.ex)}"</span>` : ''}</li>`).join('')}</ol>`;
    } catch { html += `<p>${d.ok ? 'No meaning found.' : navigator.onLine ? 'No meaning found. Check the spelling below.' : 'You are offline.'}</p>`; }
    try {
      const alts = JSON.parse(sl.data).map(x => x.word).filter(x => x !== word).slice(0, 5);
      if (alts.length) html += `<p class="muted">Did you mean (sounds similar): ${alts.map(esc).join(', ')}</p>`;
    } catch { /* offline */ }
    box.innerHTML = html + '<p class="muted" style="font-size:.8em">Free Dictionary API (Wiktionary) and Datamuse.</p>';
  }

  // ---------- Essay planner: linking words and better words ----------
  const LINKS = [['Adding a point', 'Furthermore, Moreover, In addition, Also'], ['Explaining', 'This means that, As a result, Therefore, This leads to, Consequently'],
    ['Evidence', 'For example, For instance, This is shown by, According to'], ['Other side', 'However, On the other hand, Although, Despite this, Conversely'],
    ['Judging', 'Overall, On balance, The most important factor is, It depends on, In the short run… but in the long run…']];
  hooks.render.push(() => {
    if (current !== 'essay' || $('#links-card')) return;
    view.insertAdjacentHTML('beforeend', `<details id="links-card" class="card"><summary><b>🔗 Linking words and better words</b></summary>
      ${LINKS.map(([h, w]) => `<p><b>${h}:</b> ${esc(w)}</p>`).join('')}
      <form id="syn-form" class="row"><div class="grow"><input name="w" placeholder="Find a better word for… (e.g. big, show, bad)"></div><button class="btn small" type="submit">Find</button></form><div id="syn-out"></div></details>`);
  });
  view.addEventListener('submit', async e => {
    if (e.target.id !== 'syn-form') return;
    e.preventDefault(); e.stopImmediatePropagation();
    const w = new FormData(e.target).get('w').trim(); if (!w) return;
    const r = await net(`https://api.datamuse.com/words?ml=${encodeURIComponent(w)}&max=12`);
    let words = [];
    try { words = JSON.parse(r.data).map(x => x.word); } catch { /* offline */ }
    const out = $('#syn-out'); if (out) out.innerHTML = words.length ? `<p>${words.map(esc).join(' · ')}</p>` : `<p class="muted">${r.ok ? 'Nothing found.' : 'Needs the internet.'}</p>`;
  }, true);

  // ---------- Command-word drill ----------
  slots.practice = [...(slots.practice || []), () => `<div class="card row"><span class="grow">🎯 <b>Command word drill</b>: Explain, Evaluate, Assess… know exactly what each one wants (2 minutes, no AI).</span><button class="btn small" data-act="cw-go">Start drill</button></div>`];
  const cw = { qs: [], i: 0, right: 0 };
  actions['cw-go'] = () => {
    const mix = Logic.shuffle, pool = mix(Logic2.COMMANDS).slice(0, 8);
    cw.qs = pool.map(([word, def]) => ({ def, word, opts: mix([word, ...mix(Logic2.COMMANDS.filter(c => c[0] !== word)).slice(0, 3).map(c => c[0])]) }));
    cw.i = 0; cw.right = 0; drawCw();
  };
  function drawCw(picked) {
    let o = $('#cw'); if (!o) { o = document.createElement('div'); o.id = 'cw'; document.body.append(o); }
    if (cw.i >= cw.qs.length) {
      o.innerHTML = `<div class="calm-box"><h2>${cw.right} / ${cw.qs.length}</h2><p>${cw.right >= 7 ? 'Brilliant: you know your command words.' : 'Go through the ones you missed, then try again.'}</p>
        <div class="row" style="justify-content:center"><button class="btn" data-c="again">Again</button><button class="btn ghost" data-c="x">Close</button></div></div>`;
    } else {
      const q = cw.qs[cw.i];
      o.innerHTML = `<div class="calm-box stack"><p class="muted">${cw.i + 1} of ${cw.qs.length}</p><p style="font-size:1.2em">Which command word means:<br><b>"${esc(q.def)}"</b></p>
        <div class="stack">${q.opts.map(w => `<button class="mcq-opt ${picked ? (w === q.word ? 'right' : w === picked ? 'wrong' : '') : ''}" data-c="pick" data-w="${esc(w)}" ${picked ? 'disabled' : ''}>${esc(w)}</button>`).join('')}</div>
        ${picked ? '<button class="btn" data-c="next">Next →</button>' : ''}<button class="btn ghost small" data-c="x">Stop</button></div>`;
    }
    o.onclick = e => {
      const k = e.target.dataset?.c; if (!k) return;
      if (k === 'x') o.remove();
      else if (k === 'again') actions['cw-go']();
      else if (k === 'pick') { if (e.target.dataset.w === cw.qs[cw.i].word) cw.right++; drawCw(e.target.dataset.w); }
      else if (k === 'next') { cw.i++; drawCw(); }
    };
  }
})();
