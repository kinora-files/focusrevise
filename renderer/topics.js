/* global setCourse, save, state, Logic, esc, hooks, current, Logic2, allBank, mcqPool, qList, mcqUI, $, view */
'use strict';
// Every question shows its difficulty in stars and the chapters it covers (Edexcel Pure Maths chapters at A-level),
// and topic boxes get a "Pick topics" list (multi-select) for the chosen subject and level.
(() => {
  const S = state;
  const starTag = (n, about) => `<span class="stars" role="img" aria-label="Difficulty: ${about ? 'about ' : ''}${n} out of 5 stars">${'★'.repeat(n)}${'☆'.repeat(5 - n)}</span>${about ? ' <span class="muted">(estimate)</span>' : ''}`;
  const tagLine = q => {
    const topics = [...new Set([q.topic, ...(q.topics || [])].map(t => String(t || '').trim()).filter(Boolean))];
    const ch = Logic2.chapters(q), st = Logic.stars(q), names = ch.list.length ? ch.list : topics;
    if (!names.length && !st) return '';
    return `<p class="qtopics">${st ? `${starTag(st.n, st.about)}<br>` : ''}${names.length ? `📘 <b>Chapters:</b> ${names.map(esc).join(' · ')}${ch.about && ch.list.length ? ' <span class="muted">(a guess)</span>' : ''}` : ''}${q.source === 'ai' && q.checked != null ? `<br><span class="muted">${q.checked ? '✔ Double-checked by AI' : '⚠️ Not double-checked: look at the answer carefully'}</span>` : ''}</p>`;
  };
  window.qInfo = tagLine;
  // Top of a practice paper: how hard it is overall, and every chapter in it.
  window.paperTop = qs => {
    const st = qs.map(Logic.stars).filter(Boolean); if (qs.length < 2 || !st.length) return '';
    const names = [...new Set(qs.flatMap(q => { const c = Logic2.chapters(q).list; return c.length ? c : [String(q.topic || '').trim()]; }).filter(Boolean))];
    return `<div class="card paper-top">${starTag(Math.round(st.reduce((n, s) => n + s.n, 0) / st.length), st.some(s => s.about))} <span class="muted">overall · ${qs.length} questions</span><br>📘 <b>Chapters covered:</b> ${names.map(esc).join(' · ')}</div>`;
  };
  hooks.render.push(() => {
    view.querySelectorAll('[data-src][data-i]').forEach(card => {
      if (card.querySelector('.qtopics')) return;
      const q = qList(card.dataset.src)[Number(card.dataset.i)];
      const head = card.querySelector('.row');
      if (q && head) head.insertAdjacentHTML('beforebegin', tagLine(q));
    });
    if (current === 'mcq' && mcqUI.phase === 'test' && !view.querySelector('.qtopics')) {
      const q = mcqUI.qs[mcqUI.i], box = view.querySelector('.card.stack');
      if (q && box) box.insertAdjacentHTML('afterbegin', tagLine({ ...q, subject: q.subject || mcqUI.ctx?.subject, level: q.level || mcqUI.ctx?.level }));
    }
  });

  // ---------- Pick topics from a list ----------
  // A-level Maths: the chapters of the book, in book order. Everything else: the topics this app knows, A to Z.
  const isBook = (subject, level) => subject === 'Maths' && level === 'alevel';
  const isNew = (subject, level) => subject === 'Business' && level === 'alevel' && window.TOPIC_LIST.newBusiness;
  function topicsFor(subject, level) {
    if (isBook(subject, level)) return Logic2.BOOK.map(b => b.label);
    const built = window.TOPIC_LIST?.[subject] || {};
    const names = [
      ...(built[level === 'alevel' ? 'alevel' : 'gcse'] || []),
      ...[...allBank(), ...mcqPool()].filter(q => q.subject === subject && q.level === level && !(q.source === 'bank' && isNew(subject, level))).map(q => q.topic),
      ...Object.entries(S.checklist || {}).filter(([k]) => k.startsWith(`${subject}|${level}|`)).flatMap(([, v]) => v.map(t => t.t)),
    ];
    const seen = new Map();
    names.map(n => String(n || '').trim()).filter(n => n && n.length < 60).forEach(n => { if (!seen.has(n.toLowerCase())) seen.set(n.toLowerCase(), n); });
    const list = [...seen.values()].sort((a, b) => a.localeCompare(b));
    return list;
  }
  hooks.render.push(() => {
    view.querySelectorAll('form').forEach(f => {
      const inp = f.querySelector('input[name=topic]');
      if (!inp || !f.querySelector('select[name=subject]') || f.querySelector('.tp-btn')) return;
      inp.insertAdjacentHTML('afterend', '<button type="button" class="btn ghost small tp-btn" aria-expanded="false">📋 Pick topics or chapters from a list</button><div class="tp-box card" hidden></div>');
    });
  });
  const chosen = inp => new Set(inp.value.split(/\s*[,;]\s*/).map(s => s.trim().toLowerCase()).filter(Boolean));
  // A comma in a name would split it into two topics.
  const clean = Logic.plainTopic;
  function drawBox(f) {
    const box = f.querySelector('.tp-box'), inp = f.querySelector('input[name=topic]'), board = f.querySelector('[name=board]')?.value || S.settings.board;
    setCourse(board);
    const at = [f.querySelector('[name=subject]').value, f.querySelector('[name=level]')?.value || S.settings.level], book = isBook(...at), list = topicsFor(...at), heads = at[1] === 'alevel' && window.TOPIC_LIST.groups(at[0]);
    const have = chosen(inp), filter = (box.dataset.q || '').toLowerCase();
    const item = (label, value) => `<label class="tp-item"><input type="checkbox" value="${esc(value)}" ${have.has(value.toLowerCase()) ? 'checked' : ''}> ${esc(label)}</label>`;
    const groups = l => [...new Set(Logic2.BOOK.map(b => b.group))].map(g => [g, Logic2.BOOK.filter(b => b.group === g && l.includes(b.label))]).filter(([, bs]) => bs.length)
      .map(([g, bs]) => `<h4 class="tp-h">${esc(g)}</h4><div class="tp-grid">${bs.map(b => item(`${b.c}. ${b.t}`, b.label)).join('')}</div>`).join('');
    // Topics in course order under headings; anything else the app knows goes last.
    const inOrder = l => { const inIt = new Set(heads.flatMap(([, ts]) => ts)); return [...heads, ['More topics', l.filter(t => !inIt.has(t))]].map(([g, ts]) => [g, ts.filter(t => l.includes(t))]).filter(([, ts]) => ts.length)
      .map(([g, ts]) => `<h4 class="tp-h">${esc(g)}</h4><div class="tp-grid">${ts.map(t => item(t, clean(t))).join('')}</div>`).join(''); };
    const shown = list.filter(t => !filter || t.toLowerCase().includes(filter));
    const course = at[0] !== 'Business' || at[1] !== 'alevel' ? '' : board === 'AQA' ? `<label class="tp-course">Which AQA course? <select class="tp-spec">${[['', 'New (7138): exams from 2028'], ['old', 'Old (7132): last exams in 2027']].map(([v, t]) => `<option value="${v}" ${!!v === !!S.settings.oldBusiness ? 'selected' : ''}>${t}</option>`).join('')}</select></label>`
      : '<p class="muted" style="margin:0 0 6px">With AQA? Change the exam board above to see its new course.</p>';
    box.innerHTML = `${course}<div class="row"><div class="grow"><input class="tp-q" placeholder="Filter the list…" value="${esc(box.dataset.q || '')}" aria-label="Filter topics"></div>
      <button type="button" class="btn ghost small tp-clear">Clear</button><button type="button" class="btn small tp-done">Done</button></div>
      <p class="muted" style="margin:6px 0">${book ? 'The chapters of the A-level Maths books. Questions stay inside the chapters you tick.' : `${list.length} topics.`} Type in the filter box to find one fast.</p>
      ${shown.length ? book ? groups(shown) : heads ? inOrder(shown) : `<div class="tp-grid">${shown.map(t => item(t, clean(t))).join('')}</div>` : '<p class="muted">No topics saved for this subject yet. Type one in the box, or add some on the Topic checklist page.</p>'}
      <p class="muted" style="margin:6px 0 0">Tick as many as you like: they go into the topic box, separated by commas.</p>`;
  }
  view.addEventListener('click', e => {
    const f = e.target.closest('form'); if (!f) return;
    const box = f.querySelector('.tp-box'), inp = f.querySelector('input[name=topic]');
    if (e.target.closest('.tp-btn')) { box.hidden = !box.hidden; e.target.closest('.tp-btn').setAttribute('aria-expanded', !box.hidden); if (!box.hidden) { drawBox(f); box.querySelector('.tp-q')?.focus(); } }
    else if (e.target.closest('.tp-done')) { box.hidden = true; inp.focus(); }
    else if (e.target.closest('.tp-clear')) { inp.value = ''; drawBox(f); }
  });
  view.addEventListener('change', e => {
    if (e.target.matches('.tp-item input')) {
      const f = e.target.closest('form'), inp = f.querySelector('input[name=topic]');
      const parts = inp.value.split(/\s*[,;]\s*/).map(s => s.trim()).filter(Boolean);
      const v = e.target.value, i = parts.findIndex(p => p.toLowerCase() === v.toLowerCase());
      if (e.target.checked && i < 0) parts.push(v); else if (!e.target.checked && i >= 0) parts.splice(i, 1);
      inp.value = parts.join(', ');
      inp.dispatchEvent(new Event('input', { bubbles: true }));
    } else if (e.target.matches('.tp-spec')) {
      S.settings.oldBusiness = !!e.target.value; save(); drawBox(e.target.closest('form')); e.target.closest('form')?.querySelector('.tp-spec')?.focus();
    } else if (e.target.matches('select[name=subject], select[name=level], select[name=board]')) {
      const box = e.target.closest('form')?.querySelector('.tp-box'); if (box && !box.hidden) drawBox(e.target.closest('form'));
    }
  }, true);
  view.addEventListener('input', e => {
    if (!e.target.matches('.tp-q')) return;
    const f = e.target.closest('form'), box = f.querySelector('.tp-box'), pos = e.target.selectionStart;
    box.dataset.q = e.target.value; drawBox(f);
    const q = box.querySelector('.tp-q'); q.focus(); q.setSelectionRange(pos, pos);
  });
  // Enter in the filter box must not submit the form.
  view.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('.tp-q')) e.preventDefault(); }, true);
})();
