/* global state, save, render, toast, esc, uid, opts, actions, changeActions, slots, Logic, Logic2, CardBook, SubjectBook, MathsBook, graphBox, speakBtn, videoLinks */
'use strict';
// What the app can teach with no AI: ready-made A-level flashcards (cardbook.js), and a short lesson on a topic made from
// them, for when there is no internet or the free AI's daily limit is used up.
(() => {
  const S = state, topics = CardBook.find;
  // [[section, [topic, ...]], ...] in course order.
  const sections = subject => (subject === 'Maths'
    ? [...new Set(Logic2.BOOK.map(b => b.group))].map(g => [g, Logic2.BOOK.filter(b => b.group === g).map(b => b.label)])
    : window.TOPIC_LIST.groups(subject)) || [];
  const cardsOn = (subject, t) => CardBook.cards(subject, t).filter(c => subject !== 'Business' || !window.TOPIC_LIST.newBusiness || !Logic.oldBusiness(c));
  const cardsFor = (subject, list) => list.flatMap(t => cardsOn(subject, t));
  // Adds the cards that the deck does not have yet. Returns how many.
  function addTo(deck, cards) {
    const had = new Set(deck.cards.map(c => c.front)), fresh = cards.filter(c => !had.has(c.front));
    deck.cards.push(...fresh.map(c => ({ id: uid(), ...c, box: 1 })));
    return fresh.length;
  }
  function deckAt(subject, name) {
    const group = subject, old = S.decks.find(d => d.name === name && (d.group || '') === group);
    if (old) return old;
    const d = { id: uid(), name, group, subject, cards: [] }; S.decks.push(d);
    if (!S.folders.includes(group)) S.folders.push(group);
    return d;
  }
  // For the "Make cards" box in a deck when the AI can't answer.
  window.readyCards = (subject, level, topic, deck) => (level === 'alevel' ? addTo(deck, cardsFor(subject, topics(subject, topic))) : 0);

  // ---------- Flashcards page ----------
  const ui = { open: false, subject: '' };
  slots.cards = [() => {
    const subject = CardBook.subjects.includes(ui.subject) ? ui.subject : CardBook.subjects.includes(S.settings.subject) ? S.settings.subject : CardBook.subjects[0];
    const row = ([name, list]) => {
      const deck = S.decks.find(d => d.name === name && d.group === subject), had = new Set(deck?.cards.map(c => c.front)), cards = cardsFor(subject, list), left = cards.filter(c => !had.has(c.front)).length;
      if (!cards.length) return '';
      return `<div class="row ready-row"><span class="grow"><b>${esc(name)}</b> <span class="muted">${cards.length} cards</span></span>
        ${left ? `<button class="btn ghost small" data-act="ready-add" data-subject="${esc(subject)}" data-name="${esc(name)}" aria-label="Add ${esc(name)}">＋ Add${left < cards.length ? ` ${left} more` : ''}</button>` : '<span class="dl-due">✓ Added</span>'}</div>`;
    };
    return `<div class="row"><button class="btn ghost small" data-act="ready-open" aria-expanded="${ui.open}">📚 Ready-made A-level flashcards</button></div>
      ${ui.open ? `<div class="card stack"><label>Subject <select data-act-change="ready-subject">${opts(CardBook.subjects.map(x => [x, x]), subject)}</select></label>
        <p class="muted" style="margin:0">Written for this app. No AI or internet needed. Add one part at a time: each becomes a deck in your ${esc(subject)} folder.</p>
        ${sections(subject).map(row).join('')}</div>` : ''}`;
  }, ...(slots.cards || [])];
  actions['ready-open'] = () => { ui.open = !ui.open; render(); };
  changeActions['ready-subject'] = el => { ui.subject = el.value; render(); };
  actions['ready-add'] = el => {
    const { subject, name } = el.dataset, list = sections(subject).find(([n]) => n === name)?.[1]; if (!list) return;
    const n = addTo(deckAt(subject, name), cardsFor(subject, list));
    save(); render(); toast(`Added ${n} cards to ${subject} › ${name}`);
  };

  // ---------- Explain a topic without the AI ----------
  // '' when the app has nothing on the topic.
  window.offlineLesson = ({ subject, level, topic } = {}) => {
    const list = level === 'alevel' ? topics(subject, topic).slice(0, 4) : []; if (!list.length) return '';
    const book = subject === 'Maths' ? MathsBook : SubjectBook, picture = subject === 'Economics' && SubjectBook.diagram(list[0]);
    return `<div class="card good-box"><b>📚 Here is what the app knows about this topic.</b> <span class="muted">Written for this app, so no AI was needed.</span></div>
      ${list.map((t, i) => `<div class="card step"><div class="row"><h2 class="grow" style="margin:0">${esc(t)}</h2>${speakBtn}</div>
        ${i === 0 && picture ? graphBox(picture) : ''}
        ${cardsOn(subject, t).map(c => `<p><b>${esc(c.front)}</b><br>${esc(c.back)}</p>`).join('')}
        ${book.note(t) ? `<p><b>What exams ask about:</b> ${esc(book.note(t))}</p>` : ''}
        ${book.lost(t) ? `<p><b>Where marks are lost:</b> ${esc(book.lost(t))}</p>` : ''}
        <div class="row"><button class="btn ghost small" data-act="ready-topic" data-subject="${esc(subject)}" data-topic="${esc(t)}">🃏 Add these as flashcards</button>
          <button class="btn ghost small" data-act="weak-go" data-to="practice" data-subject="${esc(subject)}" data-topic="${esc(Logic.plainTopic(t))}">📝 Practise this topic</button></div></div>`).join('')}
      ${videoLinks({ subject, level, topic: list[0], board: S.settings.board })}`;
  };
  actions['ready-topic'] = el => {
    const { subject, topic } = el.dataset, name = sections(subject).find(([, l]) => l.includes(topic))?.[0]; if (!name) return;
    const n = addTo(deckAt(subject, name), cardsOn(subject, topic));
    save(); toast(n ? `Added ${n} cards to ${subject} › ${name}` : 'You already have these cards.');
  };
})();
