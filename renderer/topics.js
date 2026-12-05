/* global state, esc, hooks, current, Logic2, allBank, mcqPool, qList, mcqUI, $, view */
'use strict';
// Topics: every question shows all the topics it covers (and the Edexcel Pure Maths chapter at A-level),
// and topic boxes get a "Pick topics" list (multi-select) for the chosen subject and level.
(() => {
  const S = state;
  const tagLine = q => {
    const topics = [...new Set([q.topic, ...(q.topics || [])].map(t => String(t || '').trim()).filter(Boolean))];
    const chapters = q.subject === 'Maths' && q.level === 'alevel' ? Logic2.pureChapters(q) : [];
    if (!topics.length && !chapters.length) return '';
    return `<p class="qtopics muted">${topics.length ? `Covers: <b>${topics.map(esc).join(', ')}</b>` : ''}
      ${chapters.length ? `<br>📘 Edexcel Pure (approx.): ${chapters.map(c => `Year ${c.y}, Ch ${c.c} ${esc(c.t)}`).join(' · ')}` : ''}</p>`;
  };
  hooks.render.push(() => {
    view.querySelectorAll('[data-src][data-i]').forEach(card => {
      if (card.querySelector('.qtopics')) return;
      const q = qList(card.dataset.src)[Number(card.dataset.i)];
      const head = card.querySelector('.row');
      if (q && head) head.insertAdjacentHTML('afterend', tagLine(q));
    });
    if (current === 'mcq' && mcqUI.phase === 'test' && !view.querySelector('.qtopics')) {
      const q = mcqUI.qs[mcqUI.i], box = view.querySelector('.card.stack');
      if (q && box) box.insertAdjacentHTML('afterbegin', tagLine({ ...q, subject: q.subject || mcqUI.ctx?.subject, level: q.level || mcqUI.ctx?.level }));
    }
  });

  // ---------- Pick topics from a list ----------
  function topicsFor(subject, level) {
    const built = window.TOPIC_LIST?.[subject] || {};
    const names = [
      ...(built[level === 'alevel' ? 'alevel' : 'gcse'] || []),
      ...(subject === 'Maths' && level === 'alevel' ? Logic2.PURE.map(c => c[2]) : []),
      ...[...allBank(), ...mcqPool()].filter(q => q.subject === subject && q.level === level).map(q => q.topic),
      ...Object.entries(S.checklist || {}).filter(([k]) => k.startsWith(`${subject}|${level}|`)).flatMap(([, v]) => v.map(t => t.t)),
    ];
    const seen = new Map();
    names.map(n => String(n || '').trim()).filter(n => n && n.length < 60).forEach(n => { if (!seen.has(n.toLowerCase())) seen.set(n.toLowerCase(), n); });
    const list = [...seen.values()].sort((a, b) => a.localeCompare(b));
    return { chapters: [], list };
  }
  hooks.render.push(() => {
    view.querySelectorAll('form').forEach(f => {
      const inp = f.querySelector('input[name=topic]');
      if (!inp || !f.querySelector('select[name=subject]') || f.querySelector('.tp-btn')) return;
      inp.insertAdjacentHTML('afterend', '<button type="button" class="btn ghost small tp-btn" aria-expanded="false">📋 Pick topics from a list</button><div class="tp-box card" hidden></div>');
    });
  });
  const chosen = inp => new Set(inp.value.split(/\s*[,;]\s*/).map(s => s.trim().toLowerCase()).filter(Boolean));
  // "Graphs and transformations" would be split into two topics: drop the "and".
  const clean = t => t.replace(/\s+and\s+/gi, ' ');
  function drawBox(f) {
    const box = f.querySelector('.tp-box'), inp = f.querySelector('input[name=topic]');
    const { chapters, list } = topicsFor(f.querySelector('[name=subject]').value, f.querySelector('[name=level]')?.value || S.settings.level);
    const have = chosen(inp), filter = (box.dataset.q || '').toLowerCase();
    const item = (label, value) => `<label class="tp-item"><input type="checkbox" value="${esc(value)}" ${have.has(value.toLowerCase()) ? 'checked' : ''}> ${esc(label)}</label>`;
    const shown = list.filter(t => !filter || t.toLowerCase().includes(filter));
    box.innerHTML = `<div class="row"><div class="grow"><input class="tp-q" placeholder="Filter the list…" value="${esc(box.dataset.q || '')}" aria-label="Filter topics"></div>
      <button type="button" class="btn ghost small tp-clear">Clear</button><button type="button" class="btn small tp-done">Done</button></div>
      ${chapters.length ? `<h4 style="margin:8px 0 4px">📘 Edexcel Pure Maths chapters</h4><div class="tp-grid">${chapters.filter(c => !filter || c.t.toLowerCase().includes(filter)).map(c => item(`Y${c.y} Ch ${c.c}: ${c.t}`, clean(c.t))).join('')}</div>` : ''}
      <p class="muted" style="margin:6px 0">${list.length} topics. Type in the filter box to find one fast.</p>
      ${shown.length ? `<div class="tp-grid">${shown.map(t => item(t, clean(t))).join('')}</div>` : '<p class="muted">No topics saved for this subject yet. Type one in the box, or add some on the Topic checklist page.</p>'}
      <p class="muted" style="margin:6px 0 0">Tick as many as you like: they go into the topic box, separated by commas.</p>`;
  }
  view.addEventListener('click', e => {
    const f = e.target.closest('form'); if (!f) return;
    const box = f.querySelector('.tp-box'), inp = f.querySelector('input[name=topic]');
    if (e.target.closest('.tp-btn')) { box.hidden = !box.hidden; e.target.setAttribute('aria-expanded', !box.hidden); if (!box.hidden) { drawBox(f); box.querySelector('.tp-q')?.focus(); } }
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
    } else if (e.target.matches('select[name=subject], select[name=level]')) {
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
