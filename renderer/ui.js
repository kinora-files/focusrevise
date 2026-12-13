/* global hooks, view, current, go */
'use strict';
// Ease-of-use helpers that work on any page's HTML, so no page has to change:
// - Settings: a "find a setting" box, a button per section to jump to it, and sections that fold open and shut
//   (open ones are remembered). Long pages of settings become a short list of titles.
// - A short fade when moving to another page.
(() => {
  const OPEN = 'fr-set-open';
  const opened = () => { try { return new Set(JSON.parse(localStorage.getItem(OPEN)) || []); } catch { return new Set(); } };
  let find = '';
  const title = card => card.querySelector(':scope > h2, :scope > h3');
  const keyOf = card => (title(card)?.textContent || '').replace(/[^\p{L}\p{N} ]/gu, '').trim();

  let hadFocus = false;
  function settings() {
    const cards = [...view.querySelectorAll(':scope > .card')].filter(title);
    if (cards.length < 3) return;
    const open = opened();
    cards.forEach((c, i) => {
      c.classList.add('fold');
      c.id ||= `set-${i}`;
      const h = title(c);
      h.classList.add('fold-head');
      Object.assign(h, { tabIndex: 0 }); h.setAttribute('role', 'button');
      const on = open.has(keyOf(c));
      c.classList.toggle('open', on); h.setAttribute('aria-expanded', String(on));
    });
    const bar = document.createElement('div');
    bar.className = 'set-bar';
    bar.innerHTML = `<input id="set-find" type="search" placeholder="🔍 Find a setting, e.g. font, reminder, backup" aria-label="Find a setting" autocomplete="off">
      <div class="set-chips">${cards.map(c => `<button type="button" data-jump="${c.id}">${title(c).textContent.trim()}</button>`).join('')}</div>`;
    cards[0].before(bar);
    const box = bar.querySelector('#set-find');
    box.value = find;
    if (find) filter(cards, hadFocus);
  }
  // Shows only sections whose text has every typed word, opened, so the setting is right there.
  function filter(cards, keepFocus) {
    const words = find.toLowerCase().split(/\s+/).filter(Boolean);
    cards.forEach(c => {
      const hit = words.every(w => c.textContent.toLowerCase().includes(w) || [...c.querySelectorAll('input,select,textarea')].some(i => (i.placeholder || '').toLowerCase().includes(w)));
      c.hidden = !hit;
      if (words.length) c.classList.toggle('open', hit);
    });
    if (!words.length) { const open = opened(); cards.forEach(c => c.classList.toggle('open', open.has(keyOf(c)))); }
    if (keepFocus) { const b = view.querySelector('#set-find'); b?.focus(); b?.setSelectionRange(find.length, find.length); }
  }
  function toggle(card, force) {
    const on = force ?? !card.classList.contains('open'), open = opened(), k = keyOf(card);
    card.classList.toggle('open', on); title(card)?.setAttribute('aria-expanded', String(on));
    if (on) open.add(k); else open.delete(k);
    localStorage.setItem(OPEN, JSON.stringify([...open]));
  }

  hooks.render.push(() => { if (current === 'settings') settings(); else { find = ''; hadFocus = false; } });
  // A label written just before (or in the same block as) its box is tied to it, so screen readers say it and a tap on it works.
  let labelId = 0;
  hooks.render.push(() => view.querySelectorAll('label:not([for])').forEach(l => {
    if (l.querySelector('input, select, textarea')) return;
    let box = l.nextElementSibling;
    if (box && !box.matches('input, select, textarea')) box = box.matches('label') ? null : box.querySelector('input, select, textarea');
    if (box && !box.labels?.length) { box.id ||= `f-${++labelId}`; l.htmlFor = box.id; }
  }));
  // Put the cursor back in the search box after a redraw only if it was there.
  document.addEventListener('focusin', e => { hadFocus = e.target.id === 'set-find'; });
  view.addEventListener('click', e => {
    const jump = e.target.closest('[data-jump]');
    if (jump) { const c = document.getElementById(jump.dataset.jump); if (c) { c.hidden = false; toggle(c, true); c.scrollIntoView({ behavior: 'smooth', block: 'start' }); } return; }
    const h = e.target.closest('.fold-head');
    if (h && !e.target.closest('button, a, input, select, label')) toggle(h.parentElement);
  });
  view.addEventListener('keydown', e => {
    const h = e.target.closest?.('.fold-head');
    if (h && e.target === h && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); toggle(h.parentElement); }
  });
  view.addEventListener('input', e => {
    if (e.target.id !== 'set-find') return;
    find = e.target.value; hadFocus = true;
    filter([...view.querySelectorAll(':scope > .card.fold')]);
  });

  // Fade only when changing page (not on every redraw, which would flicker).
  const goTo = go;
  // eslint-disable-next-line no-global-assign
  go = function (...a) { view.classList.add('fade'); clearTimeout(go.t); go.t = setTimeout(() => view.classList.remove('fade'), 300); return goTo.apply(this, a); };
})();
