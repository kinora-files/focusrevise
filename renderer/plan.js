/* global state, save, render, toast, esc, uid, opts, todayStr, dueCount, go, views, slots, actions, changeActions, current, askAI, aiJob, aiError, cardsUI, cardSides, deckOf, markAnswer, renderMark, record, logActivity, chooseImages, readForm, SUBJECTS, LEVELS, BOARDS, Logic, Logic2, $, view */
'use strict';
// Revision that plans itself: today's list on Home, retests and "ready for the exam", splitting cards that won't stick,
// and answering a real past paper question by question.
(() => {
  const S = state;
  S.paperRuns ||= [];

  // ---------- Today ----------
  const same = (a, b) => { const x = a.trim().toLowerCase(), y = String(b || '').trim().toLowerCase(); return x === y || !!(x && y) && (x.includes(y) || y.includes(x)); };
  function today() {
    const day = todayStr(), fresh = Logic2.dayPlan({ results: S.results.filter(r => r.date < day), exams: S.exams, tasks: S.tasks, due: dueCount(), today: day, mins: (Number(S.settings.goal) || 4) * S.settings.work });
    if (S.day?.day !== day) S.day = { day, items: fresh };
    // Tasks planned or deleted since this morning; the rest of the list stays the same all day, so it can be finished.
    S.day.items = S.day.items.filter(i => i.kind !== 'task' || S.tasks.some(t => t.id === i.task));
    fresh.filter(i => ['task', 'cards'].includes(i.kind) && !S.day.items.some(x => x.id === i.id)).forEach(i => S.day.items.push(i));
    if (!S.day.items.length) S.day.items.push({ id: 'quiz', kind: 'quiz', text: `Quick quiz: 5 ${S.settings.subject} questions`, mins: 5, done: false });
    const now = S.results.filter(r => r.date === day);
    for (const i of S.day.items) {
      if (i.kind === 'task') i.done = !!S.tasks.find(t => t.id === i.task)?.done;
      else if (i.kind === 'cards') { const n = dueCount(); if (n) { i.text = `Review ${n} flashcard${n === 1 ? '' : 's'}`; i.done = false; } else i.done = true; }
      else if (i.kind === 'quiz') i.done ||= now.length > 0;
      else i.done ||= now.some(r => r.subject === i.subject && same(String(r.topic), i.topic));
    }
    return S.day.items;
  }
  const VERB = { cards: 'Review now', retest: 'Retest me', weak: 'Start learning', task: 'Start', quiz: 'Start' };
  window.todayCard = () => {
    const items = today(), next = items.find(i => !i.done), left = items.filter(i => !i.done), mins = left.reduce((n, i) => n + i.mins, 0);
    const goBtn = (i, big) => `<button class="btn ${big ? 'big' : 'ghost small'}" data-act="plan-go" data-id="${esc(i.id)}">▶ ${VERB[i.kind]}</button>`;
    const subject = i => i.subject || S.tasks.find(t => t.id === i.task)?.subject || '';
    const tick = i => `<input type="checkbox" data-act-change="plan-tick" data-id="${esc(i.id)}" ${i.done ? 'checked' : ''} aria-label="Done: ${esc(i.text)}">`;
    const rest = items.filter(i => i !== next), done = items.length - left.length;
    return `<div class="card step today">${next ? `<h2 style="margin-top:0">Do this now</h2>
        <p style="font-size:1.2em">${esc(next.text)} <span class="muted">${subDot(subject(next))}${subject(next) ? esc(subject(next)) + ', ' : ''}about ${next.mins} min</span></p>
        <div class="row">${goBtn(next, true)}<label class="today-done">${tick(next)}I've done it</label></div>`
      : '<h2 style="margin-top:0">🎉 All done for today</h2><p>That was the whole plan. Rest, or do a little extra below.</p>'}
      ${rest.length ? `<div class="today-rest"><h3>${next ? 'After that' : 'What you did'}</h3><span class="muted">${done} of ${items.length} done${left.length > 1 ? `, about ${mins} min left` : ''}</span></div>
      <ul>${rest.map(i => `<li class="${i.done ? 'done-item' : ''}">${tick(i)}<span class="grow">${esc(i.text)}${subject(i) ? ` <span class="muted">${subDot(subject(i))}${esc(subject(i))}</span>` : ''}</span>${i.done ? '' : goBtn(i)}</li>`).join('')}</ul>` : ''}
      <button class="link" data-act="go" data-view="planner">Plan a task or add exam dates</button></div>`;
  };
  actions['plan-go'] = el => {
    const i = S.day?.items.find(x => x.id === el.dataset.id); if (!i) { render(); return; }
    if (i.kind === 'cards') go('cards');
    else if (i.kind === 'quiz') go('mcq');
    else if (i.kind === 'task') actions['focus-task']({ dataset: { id: i.task } });
    else actions['weak-go']({ dataset: { to: i.kind === 'retest' ? 'practice' : 'explain', subject: i.subject, topic: i.topic } });
  };
  changeActions['plan-tick'] = el => {
    const i = S.day?.items.find(x => x.id === el.dataset.id); if (!i) return;
    if (i.kind === 'task') { const t = S.tasks.find(x => x.id === i.task); if (t) tickTask(t, el.checked); } else i.done = el.checked;
    if (i.kind === 'cards' && el.checked && dueCount()) { i.done = false; toast('This ticks itself when no cards are due.'); render(); return; } // no streak day for cards not done
    if (el.checked && i.kind !== 'task' && !i.counted) { i.counted = true; logActivity(); }
    save(); render();
  };
  view.addEventListener('toggle', e => { if (e.target.classList?.contains('home-more') && !!S.settings.homeMore !== e.target.open) { S.settings.homeMore = e.target.open; save(); } }, true);

  // ---------- Ready for the exam? (My progress) ----------
  // Worked out once for a page, not once for each topic on it.
  let ready = null;
  const readyNow = () => { if (!ready) { ready = Logic2.readiness(S.results, todayStr()); queueMicrotask(() => { ready = null; }); } return ready; };
  window.readyTag = r => {
    const x = readyNow()[`${r.subject}|${r.topic.toLowerCase()}`]; if (!x) return '';
    return `<span class="tag ${{ ready: 'tag-good', weak: 'tag-bad' }[x.state] || 'tag-warn'}">${{ ready: '✅ ', retest: '🔁 ', weak: '📖 ' }[x.state] || ''}${x.text}</span>`;
  };
  slots.progress = [() => {
    const all = Object.entries(readyNow()); if (!all.length) return '';
    const by = {}; all.forEach(([k, v]) => { const s = k.split('|')[0]; (by[s] ||= [0, 0])[v.state === 'ready' ? 0 : 1]++; });
    return `<div class="card"><h2 style="margin-top:0">Ready for the exam?</h2>${Object.entries(by).map(([s, [a, b]]) => `<p style="margin:6px 0"><b>${esc(s)}</b>: ${a} of ${a + b} topics ready
      <span class="bar"><span style="width:${Math.round(a / (a + b) * 100)}%" class="good"></span></span></p>`).join('')}
      <p class="muted" style="margin-bottom:0">A topic is ready after 3 good tries (70% or more) on different days. Topics under 60% come back 2, 7 and 21 days later, on Home.</p></div>`;
  }, ...(slots.progress || [])];

  // ---------- A card that keeps being forgotten: split it ----------
  actions['card-split'] = async el => {
    const card = cardsUI.queue[0], deck = card && deckOf(card.id); if (!deck) return;
    const [front, back] = Logic.isCloze(card.front) ? Logic.clozeSides(card.front, card.back) : [card.front, card.back]; // not cardSides: with "answer side first" the new cards were saved the wrong way round
    const msgs = Object.assign([{ role: 'system', content: 'You split a flashcard a student keeps forgetting into 2 to 4 smaller ones. Each asks for ONE small fact, in simple words. Use only facts from the card. Together they cover all of it.' },
      { role: 'user', content: `Subject: ${deck.subject}\nFront: ${front}\nBack: ${back}\nReply with ONLY JSON: {"cards": [{"front": string, "back": string}]}` }], { schema: Logic.shapeOf('flashcards') });
    try {
      const r = await askAI(msgs, { btn: el, light: true });
      const cards = (Array.isArray(r?.cards) ? r.cards : []).filter(c => typeof c?.front === 'string' && c.front.trim() && typeof c.back === 'string' && c.back.trim()).slice(0, 4);
      if (cards.length < 2) { toast('This card is already small. Try drawing it, or make up a rhyme.'); return; }
      if (!confirm(`Swap this card for ${cards.length} smaller ones?\n\n${cards.map(c => `• ${c.front} → ${c.back}`).join('\n')}`)) return;
      if (!deck.cards.some(c => c.id === card.id)) return;
      const fresh = cards.map(c => ({ id: uid(), box: 1, front: c.front.trim(), back: c.back.trim(), ...(card.tags ? { tags: card.tags } : {}) }));
      window.undoable(() => { deck.cards = deck.cards.flatMap(c => (c.id === card.id ? fresh : [c])); });
      const here = cardsUI.queue[0]?.id === card.id, rest = cardsUI.queue.filter(c => c.id !== card.id); // the student may be on another card by now
      cardsUI.queue = here ? [...fresh, ...rest] : [...rest.slice(0, 1), ...fresh, ...rest.slice(1)];
      if (here) Object.assign(cardsUI, { flipped: false, typed: '', peeked: false });
      save(); render();
    } catch (e) { if (!e.cancelled) toast(e.message); }
  };
})();
