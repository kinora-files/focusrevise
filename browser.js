/* global state, save, render, toast, esc, opts, actions, changeActions, views, slots, Logic, view, go, cardTags, moveCard */
'use strict';
// Card browser, like Anki's: every card in one list. Search (with tag:, deck:, is: filters), sort, tick many cards,
// then move, tag, suspend, reset or delete them together. Suspended cards never come up (Logic.isDue).
(() => {
  const S = state;
  const B = { q: '', sort: 'deck', sel: new Set(), limit: 200 };
  const all = () => S.decks.flatMap(d => d.cards.map(c => ({ c, d })));
  const status = c => (c.susp ? 'suspended' : !c.due ? 'new' : (c.lapses || 0) >= Logic.TRICKY ? 'tricky' : Logic.isDue(c) ? 'due' : 'later');
  // "cell tag:paper1 deck:bio is:due -is:suspended": every part must match; a leading - means "not".
  function matches({ c, d }, q) {
    return String(q).toLowerCase().split(/\s+/).filter(Boolean).every(tok => {
      const not = tok.startsWith('-'), t = not ? tok.slice(1) : tok, [k, v] = t.includes(':') ? t.split(/:(.*)/) : ['', t];
      const ok = k === 'tag' ? (c.tags || []).some(x => x.startsWith(v))
        : k === 'deck' ? `${d.group || ''} ${d.name}`.toLowerCase().includes(v)
        : k === 'is' ? status(c) === v || (v === 'due' && Logic.isDue(c))
        : `${c.front} ${c.back}`.toLowerCase().includes(t);
      return not ? !ok : ok;
    });
  }
  const dueAt = c => (c.susp ? Number.MAX_VALUE : c.due || Number.MAX_SAFE_INTEGER); // new cards after the due ones, suspended last
  const SORTS = { deck: () => 0, front: (a, b) => a.c.front.localeCompare(b.c.front), due: (a, b) => dueAt(a.c) - dueAt(b.c), lapses: (a, b) => (b.c.lapses || 0) - (a.c.lapses || 0) };
  const shown = () => all().filter(x => matches(x, B.q)).sort(SORTS[B.sort]);
  const when = c => { if (c.susp) return 'suspended'; if (!c.due) return 'new'; const n = Math.round((c.due - Logic.today()) / Logic.DAY); return n <= 0 ? 'due' : `in ${n}d`; };

  views.cardbrowse = () => {
    const every = all(), ids = new Set(every.map(x => x.c.id)), list = shown(), tags = [...new Set(every.flatMap(x => x.c.tags || []))].sort();
    B.sel.forEach(id => { if (!ids.has(id)) B.sel.delete(id); });
    const n = B.sel.size, hidden = n - list.slice(0, B.limit).filter(x => B.sel.has(x.c.id)).length, allTicked = list.length && list.slice(0, B.limit).every(x => B.sel.has(x.c.id));
    return `<div class="cb-page"><h1>🔎 Browse and organise cards</h1>
      <p class="lead">Every card in every deck. Search, tick cards, then move, tag, suspend or delete them in one go.</p>
      <div class="row"><button class="btn ghost small" data-act="go" data-view="cards">← Back to decks</button></div>
      <div class="card stack"><div class="row"><div class="grow"><input id="cb-q" value="${esc(B.q)}" placeholder="Search, e.g. mitosis   tag:paper1   deck:biology   is:due" aria-label="Search cards" autocomplete="off"></div>
        <label>Sort <select data-act-change="cb-sort" style="width:auto">${opts([['deck', 'Deck order'], ['front', 'Front A-Z'], ['due', 'Due soonest'], ['lapses', 'Most forgotten']], B.sort)}</select></label></div>
        <p class="muted" style="margin:0">Filters: <button class="link" data-act="cb-add" data-t="is:due">is:due</button> · <button class="link" data-act="cb-add" data-t="is:new">is:new</button> ·
          <button class="link" data-act="cb-add" data-t="is:tricky">is:tricky</button> · <button class="link" data-act="cb-add" data-t="is:suspended">is:suspended</button>
          ${tags.length ? ` · Tags: ${tags.map(t => `<button class="link" data-act="cb-add" data-t="tag:${esc(t)}">#${esc(t)}</button>`).join(' ')}` : ''} · Put - in front for "not", e.g. -is:suspended</p></div>
      ${n ? `<div class="card row good-box" style="position:sticky;top:0;z-index:5"><b>${n} ticked${hidden ? ` <span class="bad-text">(${hidden} not shown below)</span>` : ''}</b>
        <select id="cb-to" style="width:auto" aria-label="Move to deck">${opts(S.decks.map(d => [d.id, (d.group ? d.group + ' › ' : '') + d.name]), S.decks[0]?.id)}</select><button class="btn small" data-act="cb-move">Move</button>
        <input id="cb-tag" placeholder="tag" style="width:110px" aria-label="Tag"><button class="btn ghost small" data-act="cb-tag" data-add="1">+ Tag</button><button class="btn ghost small" data-act="cb-tag">− Tag</button>
        <button class="btn ghost small" data-act="cb-susp" data-v="1">Suspend</button><button class="btn ghost small" data-act="cb-susp">Unsuspend</button>
        <button class="btn ghost small" data-act="cb-reset" title="They come back as new cards">Forget</button><button class="btn bad small" data-act="cb-del">Delete</button>
        <button class="link" data-act="cb-none">Untick all</button></div>` : ''}
      <div class="card"><div class="row"><label><input type="checkbox" data-act-change="cb-all" ${allTicked ? 'checked' : ''}> Tick all shown</label><span class="muted grow" style="text-align:right">${list.length} card${list.length === 1 ? '' : 's'}</span></div>
        ${list.slice(0, B.limit).map(({ c, d }) => `<div class="task" ${c.susp ? 'style="opacity:.6"' : ''}><label class="grow" style="min-width:0"><input type="checkbox" data-act-change="cb-sel" data-id="${esc(c.id)}" ${B.sel.has(c.id) ? 'checked' : ''}>
            <b>${esc(c.front)}</b> — ${esc(c.back)}<br><span class="muted">${esc(d.name)}${(c.tags || []).map(t => ` <span class="tag">#${esc(t)}</span>`).join('')}</span></label>
            <span class="tag">${when(c)}</span>${(c.lapses || 0) >= Logic.TRICKY ? '<span class="tag tag-bad">tricky</span>' : ''}
            <button class="btn ghost small" data-act="card-edit" data-deck="${esc(d.id)}" data-id="${esc(c.id)}" aria-label="Edit">✎</button></div>`).join('') || '<p class="muted">No cards match.</p>'}
        ${list.length > B.limit ? `<button class="btn ghost" data-act="cb-more">Show more (${list.length - B.limit} hidden)</button>` : ''}</div></div>`;
  };

  const ticked = () => all().filter(x => B.sel.has(x.c.id));
  const done = msg => { save(); render(); toast(msg); };
  Object.assign(actions, {
    'cb-add': el => { B.q = `${B.q} ${el.dataset.t}`.trim(); render(); },
    'cb-more': () => { B.limit += 300; render(); },
    'cb-none': () => { B.sel.clear(); render(); },
    'cb-move': () => {
      const to = view.querySelector('#cb-to').value, list = ticked().filter(x => x.d.id !== to);
      list.forEach(x => moveCard(x.d.id, x.c.id, to, null));
      done(`${list.length} card${list.length === 1 ? '' : 's'} moved.`);
    },
    'cb-tag': el => {
      const t = cardTags(view.querySelector('#cb-tag').value)[0]; if (!t) { toast('Type a tag first.'); return; }
      ticked().forEach(({ c }) => { const s = new Set(c.tags || []); if (el.dataset.add) s.add(t); else s.delete(t); c.tags = [...s]; if (!c.tags.length) delete c.tags; });
      done(el.dataset.add ? `Tagged #${t}.` : `#${t} removed.`);
    },
    'cb-susp': el => { ticked().forEach(({ c }) => { if (el.dataset.v) c.susp = true; else delete c.susp; }); done(el.dataset.v ? 'Suspended: they won\'t come up until you unsuspend them.' : 'Unsuspended.'); },
    'cb-reset': () => {
      if (!confirm(`Forget ${B.sel.size} card${B.sel.size === 1 ? "" : "s"}? Their review history is cleared and they come back as new cards.`)) return;
      ticked().forEach(({ c }) => { ['due', 'lapses', 's', 'd', 'last', 'fg', 'rn', 'hist', 'retries', 'lastSeen'].forEach(k => delete c[k]); c.box = 1; });
      done('They are new cards again.');
    },
    'cb-del': () => {
      if (!confirm(`Delete ${B.sel.size} card${B.sel.size === 1 ? "" : "s"}?`)) return;
      const ids = new Set(B.sel); S.decks.forEach(d => { d.cards = d.cards.filter(c => !ids.has(c.id)); }); B.sel.clear();
      done('Deleted.');
    },
  });
  Object.assign(changeActions, {
    'cb-sel': el => { if (el.checked) B.sel.add(el.dataset.id); else B.sel.delete(el.dataset.id); render(); },
    'cb-all': el => { shown().slice(0, B.limit).forEach(({ c }) => (el.checked ? B.sel.add(c.id) : B.sel.delete(c.id))); render(); },
    'cb-sort': el => { B.sort = el.value; render(); },
  });
  // Search as you type, keeping the cursor in the box.
  let t = 0;
  view.addEventListener('input', e => {
    if (e.target.id !== 'cb-q') return;
    B.q = e.target.value; clearTimeout(t);
    t = setTimeout(() => { const pos = e.target.selectionStart; render(); const box = view.querySelector('#cb-q'); box?.focus(); box?.setSelectionRange(pos, pos); }, 250);
  });
})();
