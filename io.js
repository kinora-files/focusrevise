/* global state, save, flushSave, fromSaved, render, toast, esc, actions, slots, views, current, timer, fmt, todayStr, uid, ckKey, Logic, Logic3, streakDays, dueCount, $ */
'use strict';
// v1.6 getting work in and out: Anki .apkg export, paste from Quizlet or a spreadsheet, exam specification PDF to the
// topic checklist, calendar (.ics) export, progress report PDF, copy everything to another PC on the same Wi-Fi,
// and Today's tasks and the timer on the phone.
(() => {
  const S = state, A = window.api;

  // ---------- Flashcards: Anki export and paste ----------
  const ui = { paste: false };
  slots.cards = [...(slots.cards || []), () => `<div class="row">
    ${A.cardsExport ? `<button class="btn ghost small" data-act="apkg-export" ${S.decks.length ? '' : 'disabled'}>⬇ Export to Anki (.apkg)</button>` : ''}
    <button class="btn ghost small" data-act="paste-open">📋 Paste from Quizlet or a spreadsheet</button></div>
    ${ui.paste ? `<form id="paste-form" class="card stack"><h3 style="margin:0">📋 Paste cards</h3>
      <p class="muted" style="margin:0">In Quizlet: ⋯ → Export → Copy text. From Excel or Google Sheets: copy two columns (front, back). One card per line.</p>
      <input name="name" placeholder="Deck name" required><textarea name="text" rows="8" placeholder="photosynthesis&#9;how plants make glucose using light&#10;mitochondria&#9;where respiration happens"></textarea>
      <div class="row"><button class="btn" type="submit">Make cards</button><button class="btn ghost" type="button" data-act="paste-open">Cancel</button><span id="paste-n" class="muted"></span></div></form>` : ''}`];
  // Tab (Quizlet, spreadsheets), then " - ", then comma or semicolon (CSV with quotes).
  function parseCards(text) {
    const lines = String(text).replace(/\r/g, '').split('\n').filter(l => l.trim());
    const csv = (l, sep) => { const out = []; let cur = '', q = false; for (const ch of l) { if (ch === '"') q = !q; else if (ch === sep && !q) { out.push(cur); cur = ''; } else cur += ch; } out.push(cur); return out; };
    return lines.map(l => {
      // Each line picks its own separator, so a mixed paste still works.
      const sep = l.includes('\t') ? '\t' : / - /.test(l) ? ' - ' : l.includes(';') && !l.includes(',') ? ';' : ',';
      const p = sep === ',' || sep === ';' ? csv(l, sep) : (() => { const i = l.indexOf(sep); return [l.slice(0, i), l.slice(i + sep.length)]; })();
      return [String(p[0] || '').trim(), p.slice(1).join(sep === ',' ? ', ' : ' ').trim()];
    }).filter(([f, b]) => f && b);
  }
  view.addEventListener('input', e => { if (e.target.form?.id === 'paste-form' && e.target.name === 'text') { const n = parseCards(e.target.value).length; $('#paste-n').textContent = n ? `${n} cards found` : ''; } });

  // ---------- Topic checklist from the exam specification ----------
  const oldCk = views.checklist;
  const spec = { list: null };
  views.checklist = () => `${oldCk()}<div class="card stack"><h3 style="margin:0">📄 Topics from the specification</h3>
    <p style="margin:0">Download your exam board's specification PDF (free on their website), then pick it here. The numbered topics are read on this PC and added to the checklist above.</p>
    <div class="row"><button class="btn ghost small" data-act="spec-pick">Choose the specification PDF</button></div>
    ${spec.list ? (spec.list.length ? `<p>${spec.list.length} topics found. Untick any you don't take.</p><div class="spec-list">${spec.list.map((p, i) => `<label><input type="checkbox" data-i="${i}" checked> <b>${esc(p.code)}</b> ${esc(p.title)}</label>`).join('')}</div>
      <div class="row"><button class="btn" data-act="spec-add">Add ticked topics</button></div>` : '<p>No numbered topics found in that PDF. Some specifications are pictures, not text: type the topics instead.</p>') : ''}</div>`;

  // ---------- Calendar export and progress report ----------
  slots.progress = [...(slots.progress || []), () => `<div class="card stack"><h3 style="margin:0">📤 Share your plan and progress</h3>
    <div class="row"><button class="btn ghost small" data-act="ics-export">📅 Exams and plan to my calendar (.ics)</button>
    <button class="btn ghost small" data-act="report-pdf">📄 Progress report (PDF)</button></div>
    <p class="muted" style="margin:0">The calendar file opens in Outlook, Google Calendar or a phone. The report is handy for parents, tutors or a SENCo.</p></div>`];
  function reportHtml() {
    const days = [...Array(28)].map((_, i) => { const d = new Date(); d.setDate(d.getDate() - 27 + i); return d.toLocaleDateString('en-CA'); });
    const blocks = days.reduce((n, d) => n + (S.focusLog[d] || 0), 0), recent = S.results.filter(r => r.date >= days[0]);
    const weak = Logic.weakTopics(S.results).slice(0, 8), strong = Logic.weakTopics(S.results).slice(-5).reverse();
    const cards = S.decks.reduce((n, d) => n + d.cards.length, 0);
    const ck = Object.entries(S.checklist).map(([k, list]) => { const [sub, lv] = k.split('|'); const c = x => list.filter(t => t.rag === x).length; return `<tr><td>${esc(sub)} (${esc(lv)})</td><td>${c('g')}</td><td>${c('a')}</td><td>${c('r')}</td><td>${list.length}</td></tr>`; }).join('');
    const row = r => `<tr><td>${esc(r.subject)}</td><td>${esc(r.topic)}</td><td>${r.avg}%</td><td>${r.n}</td></tr>`;
    return `<!DOCTYPE html><html><head><meta charset="UTF-8"><style>body{font-family:Verdana,sans-serif;font-size:11pt;line-height:1.5;color:#222}h1{color:#2E6DB4}table{border-collapse:collapse;width:100%;margin:6px 0 14px}td,th{border:1px solid #ccc;padding:4px 8px;text-align:left}.big{font-size:20pt;font-weight:bold;color:#2E6DB4}.grid{display:flex;gap:24px}</style></head><body>
      <h1>FocusRevise progress report</h1><p>${new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })} · last 4 weeks</p>
      <div class="grid"><div><div class="big">${blocks}</div>focus blocks</div><div><div class="big">${streakDays()}</div>day streak</div><div><div class="big">${recent.length}</div>questions and quizzes marked</div><div><div class="big">${cards}</div>flashcards (${dueCount()} due)</div></div>
      <h2>Topics to work on</h2>${weak.length ? `<table><tr><th>Subject</th><th>Topic</th><th>Recent average</th><th>Times tested</th></tr>${weak.map(row).join('')}</table>` : '<p>No marked work yet.</p>'}
      ${strong.length > 2 ? `<h2>Strongest topics</h2><table><tr><th>Subject</th><th>Topic</th><th>Recent average</th><th>Times tested</th></tr>${strong.map(row).join('')}</table>` : ''}
      ${ck ? `<h2>Topic checklist (green / amber / red)</h2><table><tr><th>Course</th><th>Green</th><th>Amber</th><th>Red</th><th>Total</th></tr>${ck}</table>` : ''}
      <h2>Upcoming exams</h2>${S.exams.filter(e => Logic.daysUntil(e.date) >= 0).sort((a, b) => a.date.localeCompare(b.date)).map(e => `<p>${esc(e.subject)} ${esc(e.paper || '')}: ${esc(e.date)} (${Logic.daysUntil(e.date)} days)</p>`).join('') || '<p>None added.</p>'}
      <p style="color:#666;font-size:9pt">Scores come from AI marking and quizzes in the app: a guide, not a teacher's assessment.</p></body></html>`;
  }

  // ---------- Copy everything to another PC (same Wi-Fi) ----------
  const copy = { share: null };
  slots.settings = [...(slots.settings || []), () => A.lan ? `<div class="card stack"><h3>🔁 Copy my work to another PC</h3>
    <p class="muted" style="margin:0">Both PCs on the same Wi-Fi. On the PC that has your work, press Send. On the other PC, type the address and code. The code works once.</p>
    ${copy.share ? `<p>Ready. On the other PC type: address <b>${esc(copy.share.address)}</b>, code <b>${esc(copy.share.code)}</b> <button class="btn ghost small" data-act="copy-stop">Cancel</button></p>`
      : `<div class="row"><button class="btn ghost small" data-act="copy-send">📤 Send from this PC</button><span>or receive:</span><input id="copy-addr" placeholder="192.168.1.20:51234" style="width:170px"><input id="copy-code" placeholder="6-digit code" style="width:110px" inputmode="numeric"><button class="btn ghost small" data-act="copy-get">📥 Receive</button></div>`}</div>` : ''];
  A.lan?.onPeer(p => { if (p.done && copy.share) { copy.share = null; toast('✅ Your work was copied to the other PC.'); if (current === 'settings') render(); } });

  // ---------- Phone: today's tasks and the timer ----------
  const D = A.desk;
  if (D?.phoneExtra) {
    setInterval(() => D.phoneExtra({
      timer: timer.running ? `${timer.phase === 'work' ? '🎯 Focus' : '☕ Break'}: ${fmt(Math.max(0, timer.left))} left${timer.intention ? ` · ${timer.intention}` : ''}` : `⏸ Paused: ${fmt(Math.max(0, timer.left))}`,
      running: timer.running, tasks: S.tasks.filter(t => t.day === todayStr()).map(t => ({ id: t.id, text: t.text, done: t.done })),
    }), 3000);
    D.onPhoneTask(id => { const t = S.tasks.find(x => x.id === id); if (t) { t.done = !t.done; save(); if (['planner', 'home'].includes(current)) render(); } });
  }

  // ---------- Actions ----------
  view.addEventListener('submit', e => {
    if (e.target.id !== 'paste-form') return;
    e.preventDefault(); e.stopImmediatePropagation();
    const d = Object.fromEntries(new FormData(e.target)), cards = parseCards(d.text);
    if (!cards.length) { toast('No cards found. Put the front and back on one line, separated by a tab or a comma.'); return; }
    S.decks.push({ id: uid(), name: d.name.trim().slice(0, 60), subject: S.settings.subject, cards: cards.map(([front, back]) => ({ id: uid(), front, back, box: 1 })) });
    ui.paste = false; save(); render(); toast(`🃏 ${cards.length} cards added.`);
  }, true);
  Object.assign(actions, {
    'paste-open': () => { ui.paste = !ui.paste; render(); },
    'apkg-export': async el => {
      el.disabled = true;
      const r = await A.cardsExport(S.decks.map(d => ({ name: d.name, cards: d.cards.map(c => ({ front: c.front, back: c.back, img: c.img })) })), `FocusRevise cards ${todayStr()}`);
      el.disabled = false;
      if (!r.ok) toast(r.error); else if (r.data) toast(`✅ ${r.data} cards saved. Double-click the file to open it in Anki.`);
    },
    'spec-pick': async el => {
      el.disabled = true; el.innerHTML = '<span class="spinner"></span>Reading…';
      const r = await A.notesPick(); el.disabled = false; el.textContent = 'Choose the specification PDF';
      if (!r.ok || !r.data.length) { if (!r.ok) toast(r.error); return; }
      spec.list = Logic3.specPoints(r.data.flatMap(f => f.pages || []).join('\n')); render();
    },
    'spec-add': () => {
      const list = S.checklist[ckKey()] ||= [], have = new Set(list.map(t => t.t.toLowerCase()));
      const add = [...document.querySelectorAll('.spec-list input:checked')].map(i => spec.list[Number(i.dataset.i)]).map(p => `${p.code} ${p.title}`).filter(t => !have.has(t.toLowerCase()));
      list.push(...add.map(t => ({ t, rag: '' }))); spec.list = null; save(); render(); toast(`${add.length} topics added. Now rate each one red, amber or green.`);
    },
    'ics-export': async () => {
      const ev = [...S.exams.map(e => ({ id: e.id, date: e.date, title: `📝 ${e.subject} exam ${e.paper || ''}`.trim() })),
        ...S.tasks.filter(t => !t.done && t.day >= todayStr()).map(t => ({ id: t.id, date: t.day, title: `${t.subject ? `${t.subject}: ` : ''}${t.text}` }))];
      if (!ev.length) { toast('Add exams or planned tasks first.'); return; }
      const text = Logic3.ics(ev);
      if (A.saveFile) { if (await A.saveFile('focusrevise.ics', text)) toast('📅 Saved. Open the file to add it to your calendar.'); }
      else { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'text/calendar' })); a.download = 'focusrevise.ics'; a.click(); }
    },
    'report-pdf': async el => {
      el.disabled = true;
      try { const r = await A.savePdf(reportHtml(), `FocusRevise report ${todayStr()}.pdf`); if (r?.error) toast(r.error); }
      finally { el.disabled = false; }
    },
    'copy-send': async () => {
      flushSave();
      const r = await A.lan.share('copy', JSON.parse(JSON.stringify(S)));
      if (!r.ok) { toast(r.error); return; }
      copy.share = r; toast('If Windows asks about the firewall, allow "Private networks".'); render();
    },
    'copy-stop': async () => { await A.lan.stop(); copy.share = null; render(); },
    'copy-get': async el => {
      const address = $('#copy-addr').value.trim(), code = $('#copy-code').value.trim();
      el.disabled = true; const r = await A.lan.pull(address, ['/data', { code }]); el.disabled = false;
      if (!r.ok) { toast(r.error); return; }
      const data = r.data;
      if (!data?.settings || !Array.isArray(data.tasks)) { toast("That didn't look like FocusRevise work."); return; }
      const n = data.decks?.reduce((a, d) => a + d.cards.length, 0) || 0;
      if (!confirm(`Replace everything on this PC with the other PC's work (${data.decks?.length || 0} decks, ${n} cards, ${data.tasks.length} tasks)? Save a backup first if this PC has work you want to keep.`)) return;
      state = fromSaved(data); save(); flushSave(); toast('✅ Copied. Restarting the page…'); setTimeout(() => location.reload(), 800);
    },
  });
})();
