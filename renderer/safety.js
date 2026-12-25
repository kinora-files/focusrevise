/* global state, save, render, toast, esc, uid, slots, actions, $ */
'use strict';
// Undo for everything that gets deleted: a button straight after, and 30 days in Settings.
// Works by comparing before and after, so a new kind of delete only needs adding to the list at the bottom.
(() => {
  const S = state, DAYS = 30, MAX = 200;
  S.trash = (S.trash || []).filter(t => Date.now() - t.at < DAYS * 864e5);
  const KINDS = { decks: 'deck', tasks: 'task', exams: 'exam date', bank: 'question', notes: 'note', diagrams: 'diagram', pastPapers: 'paper score', mistakes: 'mistake', paperRuns: 'past paper', quotes: 'quote', defs: 'definition' };
  const nameOf = o => String(o.name || o.title || o.term || o.text || o.front || o.question || o.subject || '').slice(0, 60);
  const lists = () => Object.fromEntries(Object.keys(KINDS).map(k => [k, [...(S[k] || [])]]));
  const bar = $('#toast');
  bar?.addEventListener('click', e => { const b = e.target.closest('[data-undo]'); if (b) { bar.classList.remove('show'); restore(b.dataset.undo); } });

  // Runs a delete, and keeps what it removed.
  window.undoable = run => {
    const before = lists(), cards = new Map(before.decks.map(d => [d, [...(d.cards || [])]])), results = S.results;
    run();
    const items = [];
    for (const k of Object.keys(KINDS)) {
      const left = new Set((S[k] || []).map(o => o.id));
      before[k].forEach((o, at) => { if (!left.has(o.id)) items.push({ k, o: k === 'decks' ? { ...o, cards: cards.get(o) } : o, at }); });
    }
    const now = new Set(S.decks.flatMap(d => d.cards.map(c => c.id)));
    for (const [d, list] of cards) if (S.decks.some(x => x.id === d.id)) list.forEach((c, at) => { if (!now.has(c.id)) items.push({ k: 'card', o: c, at, deck: d.id, deckName: d.name, subject: d.subject }); });
    const scores = results !== S.results && results.length > S.results.length ? results.filter(r => !S.results.includes(r)) : null; // only what went: a copy of all scores each time filled the storage
    if (!items.length && !scores) return;
    const n = items.length, kind = n && (items[0].k === 'card' ? 'card' : KINDS[items[0].k]);
    const t = { id: uid(), at: Date.now(), what: scores && !n ? 'your scores' : n === 1 ? `${kind} "${nameOf(items[0].o)}"` : `${n} ${kind}s`, items, ...(scores ? { scores } : {}) };
    S.trash = [t, ...S.trash].slice(0, MAX); save();
    toast(`Deleted ${t.what}.`);
    bar.insertAdjacentHTML('beforeend', `<button data-undo="${t.id}">Undo</button>`);
    clearTimeout(toast.t); toast.t = setTimeout(() => bar.classList.remove('show'), 8000);
  };
  function restore(id) {
    const t = S.trash.find(x => x.id === id); if (!t) return;
    for (const { k, o, at, deck, deckName, subject } of t.items) {
      let list;
      if (k === 'card') {
        let d = S.decks.find(x => x.id === deck);
        if (!d) { d = { id: deck, name: deckName, subject, cards: [] }; S.decks.push(d); }
        list = d.cards;
      } else list = S[k] ||= [];
      if (!list.some(x => x.id === o.id)) list.splice(Math.min(at, list.length), 0, o);
      if (S.gone) delete S.gone[o.id];
      // Notes also sync over Wi-Fi: the note has to be newer than its "deleted" mark.
      if (k === 'notes' && o.typed) { o.updated = Logic3.laterThan(o.updated, (S.noteTomb || []).find(x => x.id === o.id)?.updated); S.noteTomb = (S.noteTomb || []).filter(x => x.id !== o.id); }
    }
    if (t.scores) {
      const have = new Set(S.results.map(r => JSON.stringify(r)));
      S.results = [...t.scores.filter(r => !have.has(JSON.stringify(r))), ...S.results].sort((a, b) => String(a.date).localeCompare(String(b.date)));
      if (S.cleared && !t.items.length) delete S.cleared.results;
    }
    S.trash = S.trash.filter(x => x !== t); save(); render(); toast(`Back again: ${t.what}.`);
  }
  actions['trash-back'] = el => restore(el.dataset.id);
  actions['trash-empty'] = () => { if (confirm("Delete these for good? They can't be brought back.")) { S.trash = []; save(); render(); } };
  slots.settings = [...(slots.settings || []), () => `<div class="card"><h3 style="margin-top:0">🗑️ Recently deleted</h3>${S.trash.length
    ? `<p class="muted">Kept for ${DAYS} days.</p>${S.trash.slice(0, 40).map(t => `<div class="task"><span class="grow">${esc(t.what)} <span class="muted">· ${new Date(t.at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</span></span><button class="btn ghost small" data-act="trash-back" data-id="${esc(t.id)}">Bring back</button></div>`).join('')}
      <button class="link" data-act="trash-empty">Delete these for good</button>` : `<p class="muted">Nothing. Anything you delete can be brought back for ${DAYS} days.</p>`}</div>`];

  for (const name of ['task-del', 'task-clear', 'exam-del', 'deck-del', 'folder-wipe', 'card-del', 'bank-del', 'cb-del', 'dg-del', 'notes-del', 'pp-del', 'mk-del', 'paper-del', 'results-clear', 'q-del', 'def-del']) {
    const run = actions[name]; if (!run) { console.error('safety.js: no action', name); continue; }
    actions[name] = (...a) => window.undoable(() => run(...a));
  }
})();
