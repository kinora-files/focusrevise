/* global state, save, render, toast, esc, opts, actions, changeActions, views, slots, hooks, current, go, Logic, Logic2, askAI, aiError, speak:writable,
   explainUI, markerUI, Logic3, allBank, todayStr, uid, record, logActivity, ctxFields, readForm, $, view, str, renderMath, searchUI, LEVELS, SUBJECTS */
'use strict';
// v1.5 AI features: voice tutor, natural offline voices, offline speech-to-text, answers checked with web sources, Ask my notes,
// search by meaning, cut out a question from the screen, step-by-step method marks, YouTube notes, audio lessons,
// "make it simpler/harder" and brain dumps.
(() => {
  const S = state, L = window.api?.local;
  S.notes ||= []; Object.assign(S.settings, { voice: 'system', stt: 'auto', ...S.settings });
  const STYLE = 'The student has ADHD and/or dyslexia: short sentences (under 15 words), plain words, one idea at a time, UK exam board specification. Never invent facts. Write maths in LaTeX inside \\( \\).';
  const ctx = () => explainUI.ctx || { subject: S.settings.subject, level: S.settings.level, board: S.settings.board, topic: explainUI.topic };
  const lvl = l => Logic.LEVEL_NAMES[l] || l;
  const local = { status: null, progress: {} };
  const refreshLocal = () => L?.status().then(s => { local.status = s; if (current === 'settings') render(); }).catch(() => {});
  L?.onProgress(p => {
    local.progress[p.kind] = p.pct;
    const el = $(`#lp-${p.kind}`); if (el) el.textContent = `Downloading… ${p.pct}%`;
    if (p.pct >= 100) setTimeout(refreshLocal, 1500);
  });

  // ---------- Speech to text: Groq when online, the on-device model offline (or if chosen) ----------
  async function toSamples(blob) {
    const ctxA = new AudioContext();
    const buf = await ctxA.decodeAudioData(await blob.arrayBuffer()); ctxA.close();
    const off = new OfflineAudioContext(1, Math.ceil(buf.duration * 16000), 16000);
    const src = off.createBufferSource(); src.buffer = buf; src.connect(off.destination); src.start();
    return (await off.startRendering()).getChannelData(0);
  }
  window.speechToText = async blob => {
    const useLocal = S.settings.stt === 'local' || !navigator.onLine;
    if (!useLocal) {
      const r = await window.api.transcribe(await blob.arrayBuffer(), 'audio/webm');
      if (r.ok || !L) return r;
    }
    if (!L) return { ok: false, error: 'Voice typing needs the internet. Offline, press Windows + H.' };
    if (!local.status?.stt) toast('Getting the offline speech model ready (about 80 MB, first time only)…');
    const samples = await toSamples(blob);
    const r = await L.transcribe(new Uint8Array(samples.buffer));
    if (r.ok) refreshLocal();
    // Whisper "hears" these in silence or noise.
    if (r.ok && /^\W*(you|thank you|thanks for watching|bye)\W*$/i.test(r.data)) return { ok: false, error: "I couldn't make out any words. Try again, a bit closer to the microphone." };
    return r.ok ? { ok: true, text: r.data } : { ok: false, error: `Offline voice typing didn't work: ${r.error}` };
  };

  // ---------- Natural voice (Kokoro, on this PC) ----------
  const nat = { token: 0, ctx: null, src: null };
  const baseCancel = speechSynthesis.cancel.bind(speechSynthesis);
  const baseSpeak = speak;
  async function naturalSpeak(text, onEnd) {
    const my = ++nat.token;
    baseCancel(); try { nat.src?.stop(); } catch { /* idle */ }
    const said = Logic.speakable(text).replace(/_{3,}/g, ' blank ');
    const parts = Logic.sentences(said).flatMap(s => (s.length > 300 ? s.match(/.{1,300}(\s|$)/g) : [s])).filter(s => s.trim());
    if (!parts.length) { onEnd?.(); return; }
    nat.ctx ||= new AudioContext();
    let bar = $('#karaoke');
    if (S.settings.karaoke) {
      if (!bar) { bar = document.createElement('div'); bar.id = 'karaoke'; document.body.append(bar); }
      bar.innerHTML = '<button class="btn ghost small kara-x" title="Stop">✕</button><div class="kara-text"></div>';
      const box = bar.querySelector('.kara-text');
      parts.forEach((p, i) => { const s = document.createElement('span'); s.textContent = p + ' '; s.dataset.i = i; box.append(s); });
      bar.querySelector('.kara-x').onclick = () => stopNatural();
    }
    if (!local.status?.voice) toast('Getting the natural voice ready (about 90 MB, first time only)…');
    const make = i => (i < parts.length ? L.speak(parts[i], S.settings.voiceName || 'bf_emma') : Promise.resolve(null));
    let next = make(0);
    for (let i = 0; i < parts.length; i++) {
      const r = await next;
      if (my !== nat.token) return;
      if (!r?.ok) { toast(`Natural voice didn't work (${r?.error || 'error'}). Using the Windows voice.`); bar?.remove(); baseSpeak(parts.slice(i).join(' '), onEnd); return; }
      next = make(i + 1); // make the next sentence while this one plays
      const f = new Float32Array(new Uint8Array(r.data.samples).buffer);
      const buf = nat.ctx.createBuffer(1, f.length, r.data.rate); buf.copyToChannel(f, 0);
      bar?.querySelectorAll('span').forEach(s => s.classList.toggle('now', Number(s.dataset.i) === i));
      await new Promise(ok => {
        const src = nat.src = nat.ctx.createBufferSource(); src.buffer = buf; src.playbackRate.value = S.settings.voiceRate;
        src.connect(nat.ctx.destination); src.onended = ok; src.start();
      });
      if (my !== nat.token) return;
    }
    if (local.status && !local.status.voice) refreshLocal();
    bar?.remove(); onEnd?.();
  }
  function stopNatural() { nat.token++; try { nat.src?.stop(); } catch { /* not playing */ } $('#karaoke')?.remove(); }
  // eslint-disable-next-line no-global-assign
  speak = function (text, onEnd) {
    if (S.settings.voice === 'natural' && L && text) return naturalSpeak(text, onEnd);
    stopNatural();
    return baseSpeak(text, onEnd);
  };
  // Anything that stops the Windows voice also stops the natural voice.
  speechSynthesis.cancel = () => { if (S.settings.voice === 'natural') { nat.token++; try { nat.src?.stop(); } catch { /* idle */ } } baseCancel(); };

  slots.settings = [...(slots.settings || []), () => {
    if (!L) return '';
    if (!local.status) refreshLocal();
    const st = local.status || {};
    const row = (k, name, size) => `<li>${name} (${size}): ${st[k] ? '✔ ready, works offline' : `<span id="lp-${k}">${local.progress[k] ? `Downloading… ${local.progress[k]}%` : 'downloads the first time you use it'}</span>`}</li>`;
    return `<div class="card stack"><h2 style="margin-top:0">Voices and on-device AI</h2>
      <div class="row"><div class="grow"><label>Read-aloud voice</label><select data-act-change="set" name="voice">${opts([['system', 'Windows voice (instant)'], ['natural', 'Natural voice (on this PC, sounds human, a little slower)']], S.settings.voice)}</select></div>
      ${S.settings.voice === 'natural' ? `<div class="grow"><label>Natural voice</label><select data-act-change="set" name="voiceName">${opts([['bf_emma', 'Emma (British)'], ['bf_isabella', 'Isabella (British)'], ['bm_george', 'George (British)'], ['bm_lewis', 'Lewis (British)'], ['af_heart', 'Heart (American)']], S.settings.voiceName || 'bf_emma')}</select></div>` : ''}</div>
      <div><label>Voice typing</label><select data-act-change="set" name="stt">${opts([['auto', 'Online (Groq) when connected, on this PC when offline'], ['local', 'Always on this PC (private, slower)']], S.settings.stt)}</select></div>
      <p>These run on this PC. Nothing you say or read is sent anywhere. Each downloads once:</p>
      <ul>${row('voice', 'Natural voice', '90 MB')}${row('stt', 'Offline voice typing', '80 MB')}${row('embed', 'Search by meaning', '25 MB')}</ul>
      <div class="row"><button class="btn ghost small" data-act="voice-test">🔊 Try the voice</button>${Object.values(st).some(Boolean) ? '<button class="btn ghost small" data-act="local-remove">Delete downloaded models</button>' : ''}</div></div>`;
  }];
  actions['voice-test'] = () => speak('Hi! This is how I sound. Osmosis is the movement of water across a partially permeable membrane.');
  actions['local-remove'] = async () => { if (!confirm('Delete the downloaded voice and AI models? They download again when needed.')) return; await L.remove(); local.status = null; render(); };

  // ---------- Voice tutor ----------
  const tutor = { topic: '', msgs: [], log: [], state: 'idle', rec: null, stream: null };
  views.tutor = () => `<h1>🗣️ Talk to a tutor</h1>
    <p class="lead">Talk through a topic out loud. The tutor asks you questions, listens, and helps you get there yourself. Great when reading is tiring.</p>
    ${tutor.msgs.length ? '' : `<form id="tutor-form" class="card stack">${ctxFields()}
      <div><label>Topic</label><input name="topic" required placeholder="e.g. Price elasticity of demand" value="${esc(tutor.topic)}"></div>
      <button class="btn" type="submit">🎙️ Start talking</button>
      <p class="muted">Uses your microphone. Your voice is turned into text (online with Groq, or on this PC if you chose that in Settings), then the free AI replies out loud.</p></form>`}
    ${tutor.msgs.length ? `<div class="card stack" aria-live="polite">${tutor.log.map(m => `<p class="${m.who === 'you' ? 'tutor-you' : 'tutor-ai'}"><b>${m.who === 'you' ? 'You' : 'Tutor'}:</b> ${esc(m.text)}</p>`).join('')}
      <div class="row"><button class="btn big" data-act="tutor-talk" ${['thinking', 'speaking'].includes(tutor.state) ? 'disabled' : ''}>${tutor.state === 'listening' ? '⏹ I\'ve finished' : tutor.state === 'thinking' ? 'Thinking…' : tutor.state === 'speaking' ? '🔊 Speaking…' : '🎙️ Talk (or press Space)'}</button>
      <button class="btn ghost" data-act="tutor-type">⌨️ Type instead</button><button class="btn ghost" data-act="tutor-end">End and save</button></div>
      <p class="muted" style="margin:0">It stops listening by itself when you go quiet.</p></div>` : ''}`;
  async function tutorSay(text) {
    tutor.log.push({ who: 'ai', text }); tutor.state = 'speaking'; render();
    await new Promise(ok => speak(text, ok));
    if (tutor.state === 'speaking') { tutor.state = 'idle'; if (current === 'tutor') render(); }
  }
  async function tutorReply(said) {
    tutor.log.push({ who: 'you', text: said }); tutor.msgs.push({ role: 'user', content: said }); tutor.state = 'thinking'; render();
    try {
      const reply = String(await askAI(tutor.msgs, { json: false })).replace(/\\\(|\\\)/g, '').trim();
      tutor.msgs.push({ role: 'assistant', content: reply }); logActivity();
      await tutorSay(reply);
    } catch (e) { tutor.state = 'idle'; render(); toast(e.message); }
  }
  async function tutorListen() {
    if (tutor.rec) { tutor.rec.stop(); return; }
    let stream; try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch { toast('No microphone found, or it was blocked. Use "Type instead".'); return; }
    const chunks = [], rec = new MediaRecorder(stream, { mimeType: 'audio/webm' });
    Object.assign(tutor, { rec, stream, state: 'listening' }); render();
    // Stop by itself after 1.8 s of quiet (once you have started talking).
    const ac = new AudioContext(), an = ac.createAnalyser(); ac.createMediaStreamSource(stream).connect(an);
    const data = new Uint8Array(an.fftSize); let spoke = false, quietSince = Date.now(), started = Date.now();
    const watch = setInterval(() => {
      an.getByteTimeDomainData(data);
      const loud = Math.max(...data.map(v => Math.abs(v - 128))) > 12;
      if (loud) { spoke = true; quietSince = Date.now(); }
      if ((spoke && Date.now() - quietSince > 1800) || Date.now() - started > 90000) rec.stop();
    }, 150);
    rec.ondataavailable = e => chunks.push(e.data);
    rec.onstop = async () => {
      clearInterval(watch); ac.close(); stream.getTracks().forEach(t => t.stop()); tutor.rec = null;
      const blob = new Blob(chunks, { type: 'audio/webm' });
      if (!spoke || blob.size < 1500) { tutor.state = 'idle'; render(); toast("I didn't hear anything. Press Talk and try again."); return; }
      tutor.state = 'thinking'; render();
      const r = await window.speechToText(blob);
      if (!r.ok || !r.text) { tutor.state = 'idle'; render(); toast(r.error || "I couldn't make out the words."); return; }
      tutorReply(r.text);
    };
    rec.start();
  }
  Object.assign(actions, {
    'tutor-talk': tutorListen,
    'tutor-type': () => { const t = prompt('Type your answer to the tutor:'); if (t?.trim()) tutorReply(t.trim()); },
    'tutor-end': () => {
      speechSynthesis.cancel();
      if (tutor.log.length > 2) {
        S.notes.unshift({ id: uid(), name: `Tutor chat: ${tutor.topic} (${todayStr()})`, pages: [tutor.log.map(m => `${m.who === 'you' ? 'Me' : 'Tutor'}: ${m.text}`).join('\n')], chunks: Logic2.chunkPages([tutor.log.map(m => m.text).join(' ')]) });
        save(); toast('Saved in My notes.');
      }
      Object.assign(tutor, { msgs: [], log: [], state: 'idle' }); render();
    },
  });
  hooks.key.push(e => {
    if (current === 'tutor' && e.code === 'Space' && tutor.msgs.length && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName) && ['idle', 'listening'].includes(tutor.state)) { e.preventDefault(); tutorListen(); return true; }
    return false;
  });

  // ---------- Notes and brain dump (one page) ----------
  // Notes are typed here (or on the phone app, kept in step by Sync) or added from PDF/text files.
  // A brain dump is checked against the notes you pick, not the AI's own knowledge.
  S.noteTomb ||= [];
  const dump = { topic: '', end: 0, text: '', result: null, ctx: null, notes: '', names: [] };
  const notesUI = { q: '', answer: null, hits: [], sel: new Set(), edit: null, filter: '' };
  const noteText = n => (n.typed ? n.text : n.pages.join('\n\n')) || '';
  const touch = n => { n.updated = Date.now(); n.pages = [n.text]; n.chunks = Logic2.chunkPages(n.pages); };
  views.dump = () => views.notes();
  const editor = n => `<form id="note-edit" class="card stack" data-id="${esc(n.id)}"><div class="row">
      <div class="grow"><label>Title</label><input name="name" required value="${esc(n.name)}" placeholder="e.g. Elasticity"></div>
      <div><label>Subject</label><select name="subject">${opts(SUBJECTS.map(x => [x, x]), n.subject || S.settings.subject)}</select></div></div>
    <label>Notes</label><textarea name="text" rows="14" placeholder="Type your notes. Short lines are fine.">${esc(n.text)}</textarea>
    <div class="row"><button class="btn" type="submit">💾 Save</button><button class="btn ghost small" type="button" data-act="dictate" data-target="#note-edit textarea">🎤 Say it</button>
      <div class="grow"></div><button class="btn ghost small" type="button" data-act="note-cancel">Cancel</button></div></form>`;
  const dumpCard = () => dump.end ? `<div class="card stack" id="dump-card"><div class="row"><h2 class="grow" style="margin:0">🧠 ${esc(dump.topic)}</h2><b id="dump-left"></b></div>
      <p class="muted">Checked against: ${esc(dump.names.join(', '))}. Don't look at them now!</p>
      <textarea id="dump-text" rows="12" placeholder="Everything you remember: key words, facts, examples, diagrams in words…">${esc(dump.text)}</textarea>
      <div class="row"><button class="btn" data-act="dump-check">✔ Check against my notes</button><button class="btn ghost small" data-act="dictate" data-target="#dump-text">🎤 Say it</button>
        <div class="grow"></div><button class="btn ghost small" data-act="dump-stop">Stop</button></div></div>`
    : `<form id="dump-form" class="card stack"><h3 style="margin:0">🧠 Brain dump from my notes</h3>
      <p class="muted" style="margin:0">${notesUI.sel.size ? `Using the ${notesUI.sel.size} note${notesUI.sel.size === 1 ? '' : 's'} you ticked.` : 'Tick notes above, or leave them all unticked to use the parts of your notes about this topic.'} You get 5 minutes to write everything you remember, then it shows what you missed from your notes.</p>
      ${ctxFields()}<div><label>Topic</label><input name="topic" value="${esc(dump.topic)}" placeholder="e.g. Price elasticity of demand (optional if you ticked notes)"></div>
      <button class="btn" type="submit">⏱ Start 5 minutes</button></form>`;
  const dumpResult = () => {
    const r = dump.result;
    return `<div class="card"><h2 style="margin-top:0">You remembered ${r.score ?? '?'}% of the key points in your notes</h2>${r.offline ? '<p class="muted">Checked on this device by matching key words (AI was not available).</p>' : ''}
      <h3>✅ You remembered</h3><ul>${(r.covered || []).map(x => `<li>${esc(str(x))}</li>`).join('') || '<li>Nothing yet: that\'s fine, try again.</li>'}</ul>
      <h3>❌ You missed</h3><ul>${(r.missed || []).map(x => `<li>${esc(str(x))}</li>`).join('') || '<li>Nothing. Great work!</li>'}</ul>
      ${(r.wrong || []).length ? `<h3>⚠️ Check these (they don't match your notes)</h3><ul>${r.wrong.map(x => `<li>${esc(str(x))}</li>`).join('')}</ul>` : ''}
      <div class="row"><button class="btn ghost" data-act="dump-cards">🃏 Make flashcards for what I missed</button><button class="btn ghost" data-act="dump-again">Try again</button></div></div>`;
  };
  views.notes = () => {
    if (notesUI.edit) return `<h1>📒 ${notesUI.edit.name ? 'Edit note' : 'New note'}</h1>${editor(notesUI.edit)}`;
    const shown = S.notes.filter(n => !notesUI.filter || `${n.name} ${n.subject || ''}`.toLowerCase().includes(notesUI.filter.toLowerCase()));
    return `<h1>📒 Notes and brain dump</h1>
    <p class="lead">Write notes here or on your phone. Tick some notes, then do a brain dump: it is checked against your own notes.</p>
    <div class="card row"><button class="btn" data-act="note-new">✏️ New note</button><button class="btn ghost" data-act="notes-add">➕ Add a PDF or text file</button>
      ${window.api?.syncInfo || window.FR_MOBILE ? '<button class="btn ghost" data-act="go" data-view="settings" title="Phone app sync">📱 Phone sync</button>' : ''}
      <div class="grow"></div>${S.notes.length > 6 ? `<input data-act-change="note-filter" value="${esc(notesUI.filter)}" placeholder="Find a note…" style="width:180px" aria-label="Find a note">` : ''}</div>
    ${S.notes.length ? `<div class="card">${shown.map(n => `<div class="task"><label class="grow"><input type="checkbox" data-act-change="note-sel" data-id="${esc(n.id)}" ${notesUI.sel.has(n.id) ? 'checked' : ''}>
        ${n.typed ? '✏️' : '📄'} ${esc(n.name)} <span class="muted">· ${esc(n.subject || '')}${n.typed ? ` · ${noteText(n).split(/\s+/).filter(Boolean).length} words` : ` · ${n.pages.length} page${n.pages.length === 1 ? '' : 's'}`}</span></label>
        ${n.typed ? `<button class="btn ghost small" data-act="note-open" data-id="${esc(n.id)}">Edit</button>` : ''}
        <button class="btn ghost small" data-act="notes-del" data-id="${esc(n.id)}" aria-label="Delete ${esc(n.name)}">✕</button></div>`).join('')}
        ${notesUI.sel.size ? `<p class="muted">${notesUI.sel.size} ticked · <button class="link" data-act="note-unsel">Untick all</button></p>` : ''}</div>`
      : '<div class="card"><p>No notes yet. Press <b>New note</b> to write one.</p></div>'}
    ${S.notes.length ? dumpCard() : ''}
    <div id="dump-out">${dump.result ? dumpResult() : ''}</div>
    ${S.notes.length ? `<form id="notes-form" class="card stack"><label>Ask your notes</label><div class="row"><div class="grow"><input name="q" required value="${esc(notesUI.q)}" placeholder="e.g. What are the stages of mitosis?"></div>
        <button class="btn" type="submit">Ask</button></div>
        <label><input type="checkbox" name="offline"> Just show the matching parts (no AI)</label></form>` : ''}
    <div id="notes-out">${notesUI.answer ? `<div class="card"><div class="row"><h3 class="grow" style="margin:0">Answer</h3><button class="btn ghost small" data-act="speak">🔊 Read aloud</button></div><p style="white-space:pre-wrap">${esc(notesUI.answer)}</p></div>` : ''}
      ${notesUI.hits.length ? `<h3>From your notes</h3>${notesUI.hits.map((h, i) => `<details class="card" ${i ? '' : 'open'}><summary>[${i + 1}] ${esc(h.name)}, page ${h.page}</summary><p>${esc(h.text)}</p></details>`).join('')}` : ''}</div>`;
  };
  setInterval(() => {
    if (!dump.end) return;
    const left = Math.round((dump.end - Date.now()) / 1000), el = $('#dump-left');
    if (el) el.textContent = left > 0 ? `⏱ ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}` : "⏱ Time's up: check it when ready";
  }, 1000);
  const allChunks = () => S.notes.flatMap(n => (n.chunks || []).map(c => ({ ...c, name: n.name })));
  async function findChunks(q, top = 5) {
    const chunks = allChunks();
    let hits = Logic2.searchChunks(chunks, q, top * 2);
    // With the on-device model ready, re-rank by meaning (finds "cell division" for "mitosis").
    if (L && local.status?.embed && chunks.length) {
      const pool = hits.length >= top ? hits : chunks.slice(0, 200);
      const r = await L.embed([q, ...pool.map(c => c.text)]);
      if (r.ok) { const [qv, ...vs] = r.data; hits = pool.map((c, i) => ({ ...c, score: Logic2.cosine(qv, vs[i]) })).sort((a, b) => b.score - a.score); }
    }
    return hits.slice(0, top);
  }
  async function startDump(d) {
    const picked = S.notes.filter(n => notesUI.sel.has(n.id));
    let text, names;
    if (picked.length) { text = picked.map(n => `## ${n.name}\n${noteText(n)}`).join('\n\n'); names = picked.map(n => n.name); }
    else {
      if (!d.topic.trim()) { toast('Tick some notes, or type a topic.'); return; }
      const hits = await findChunks(d.topic, 8);
      if (!hits.length) { toast("Your notes don't seem to cover that topic. Tick the notes to use instead."); return; }
      text = hits.map(h => h.text).join('\n'); names = [...new Set(hits.map(h => h.name))];
    }
    Object.assign(dump, { topic: d.topic.trim() || names.join(', ').slice(0, 80), ctx: d, end: Date.now() + 300000, text: '', result: null, notes: text.slice(0, 14000), names });
    render(); $('#dump-text')?.focus();
  }
  Object.assign(actions, {
    'dump-check': async el => {
      dump.text = $('#dump-text').value.trim();
      if (dump.text.length < 10) { toast('Write a little more first.'); return; }
      const c = dump.ctx;
      try {
        dump.result = await askAI([{ role: 'system', content: `You are a strict but kind UK examiner. Use ONLY the student's own notes as the answer key: never add facts that are not in the notes. ${STYLE}` },
          { role: 'user', content: `Topic: ${dump.topic} (${c.subject}, ${lvl(c.level)}). From the NOTES below, list the 8-12 most important points (each one short, in the notes' own words where possible). Then compare them with the student's brain dump. Reply as JSON: {"covered": [key points they remembered], "missed": [key points from the notes they missed], "wrong": [anything in the brain dump that contradicts the notes, with what the notes say], "score": percent of the key points covered}.\n\nNOTES:\n"""${dump.notes}"""\n\nBRAIN DUMP:\n"""${dump.text.slice(0, 6000)}"""` }], { btn: el });
      } catch (e) {
        dump.result = { ...Logic3.dumpCheck(dump.notes, dump.text), offline: true };
      }
      record(c.subject, dump.topic, Number(dump.result.score) || 0, 'dump');
      dump.end = 0; render();
    },
    'dump-stop': () => { dump.end = 0; render(); },
    'dump-cards': () => {
      const missed = (dump.result?.missed || []).map(str).filter(Boolean);
      const deck = { id: uid(), name: `Brain dump: ${dump.topic}`.slice(0, 60), subject: dump.ctx.subject, cards: missed.map(m => ({ id: uid(), front: `${dump.topic}: what's the key point about "${m.split(/\s+/).slice(0, 4).join(' ')}…"?`, back: m, box: 1 })) };
      S.decks.push(deck); save(); toast(`${deck.cards.length} cards added to "${deck.name}".`);
    },
    'dump-again': () => { Object.assign(dump, { result: null, text: '', end: Date.now() + 300000 }); render(); },
    'note-new': () => { notesUI.edit = { id: uid(), name: '', text: '', subject: S.settings.subject, typed: true, isNew: true }; render(); $('#note-edit input')?.focus(); },
    'note-open': el => { const n = S.notes.find(x => x.id === el.dataset.id); if (n) { notesUI.edit = { ...n }; render(); } },
    'note-cancel': () => { notesUI.edit = null; render(); },
    'note-unsel': () => { notesUI.sel.clear(); render(); },
    'notes-add': async () => {
      const r = await window.api.notesPick();
      if (!r.ok) { toast(r.error); return; }
      for (const f of r.data) {
        if (f.error) { toast(`${f.name}: ${f.error}`); continue; }
        const pages = f.pages.map(p => String(p).replace(/\s+/g, ' ').trim());
        if (!pages.join('').trim()) { toast(`${f.name} has no text (it may be scanned).`); continue; }
        S.notes.push({ id: uid(), name: f.name, subject: S.settings.subject, pages: pages.map(p => p.slice(0, 20000)), chunks: Logic2.chunkPages(pages) });
      }
      save(); render();
    },
    'notes-del': el => {
      const n = S.notes.find(x => x.id === el.dataset.id);
      if (!n || !confirm(`Delete "${n.name}"?`)) return;
      S.notes = S.notes.filter(x => x.id !== n.id); notesUI.sel.delete(n.id);
      if (n.typed) S.noteTomb = [...S.noteTomb.filter(t => t.id !== n.id), { id: n.id, deleted: true, updated: Date.now() }].slice(-500);
      save(); render(); window.noteSync?.();
    },
  });
  Object.assign(changeActions, {
    'note-sel': el => { if (el.checked) notesUI.sel.add(el.dataset.id); else notesUI.sel.delete(el.dataset.id); render(); },
    'note-filter': el => { notesUI.filter = el.value; render(); },
  });
  view.addEventListener('input', e => { if (e.target.id === 'dump-text') dump.text = e.target.value; });
  view.addEventListener('submit', e => {
    if (e.target.id !== 'note-edit') return;
    e.preventDefault(); e.stopImmediatePropagation();
    const d = Object.fromEntries(new FormData(e.target)), n = { ...notesUI.edit, name: d.name.trim().slice(0, 120), subject: d.subject, text: d.text.slice(0, 100000), typed: true };
    delete n.isNew; touch(n);
    S.notes = S.notes.some(x => x.id === n.id) ? S.notes.map(x => (x.id === n.id ? n : x)) : [n, ...S.notes];
    notesUI.edit = null; save(); render(); toast('Note saved.'); window.noteSync?.();
  }, true);
  // Notes typed on the phone arrive here (see sync in desk.js / the phone app).
  window.noteMerge = incoming => {
    const typed = S.notes.filter(n => n.typed).map(n => ({ id: n.id, name: n.name, subject: n.subject, text: n.text, updated: n.updated || 0 }));
    const merged = Logic3.mergeNotes([...typed, ...S.noteTomb], incoming);
    const live = merged.filter(n => !n.deleted), dead = merged.filter(n => n.deleted);
    const files = S.notes.filter(n => !n.typed && !dead.some(t => t.id === n.id));
    const byId = new Map(S.notes.map(n => [n.id, n]));
    S.notes = [...live.map(n => { const o = byId.get(n.id); if (o && o.updated === n.updated) return o; const x = { ...n, typed: true }; x.pages = [x.text]; x.chunks = Logic2.chunkPages(x.pages); return x; }), ...files];
    S.noteTomb = dead.slice(-500);
    save(); if (current === 'notes' && !notesUI.edit) render();
    return merged;
  };

  view.addEventListener('submit', async e => {
    const f = e.target;
    if (!['notes-form', 'tutor-form', 'dump-form', 'yt-form'].includes(f.id)) return;
    e.preventDefault(); e.stopImmediatePropagation();
    const btn = f.querySelector('[type=submit]');
    if (f.id === 'notes-form') {
      const d = Object.fromEntries(new FormData(f)); notesUI.q = d.q.trim();
      notesUI.hits = await findChunks(notesUI.q); notesUI.answer = null;
      if (!notesUI.hits.length) { notesUI.answer = "I couldn't find that in your notes. Try other words, or use Explain a topic."; render(); return; }
      if (!d.offline) {
        try {
          notesUI.answer = String(await askAI([{ role: 'system', content: `Answer ONLY from the student's notes below. ${STYLE} After each fact put the source number like [1]. If the notes don't say, write "Your notes don't cover this."` },
            { role: 'user', content: `Question: ${notesUI.q}\n\nNotes:\n${notesUI.hits.map((h, i) => `[${i + 1}] (${h.name}, page ${h.page}) ${h.text}`).join('\n\n')}` }], { json: false, btn, cache: true })).replace(/\\\(|\\\)/g, '');
        } catch (err) { notesUI.answer = null; render(); $('#notes-out').insertAdjacentHTML('afterbegin', aiError(err)); return; }
      }
      render();
    } else if (f.id === 'tutor-form') {
      const d = readForm(f); tutor.topic = d.topic.trim();
      tutor.msgs = [{ role: 'system', content: `You are a warm, patient UK tutor talking OUT LOUD with a ${lvl(d.level)} ${d.subject} student (${d.board}) about "${tutor.topic}". ${STYLE}
Rules: reply in 1-3 short spoken sentences (no lists, no markdown, no LaTeX: say maths in words). Ask ONE question at a time. Start with an easy question about what they already know.
Use the Socratic method: don't lecture; give a hint if they're stuck; praise what's right, gently fix what's wrong with the correct fact. Every few turns, ask an exam-style question.` }];
      tutor.log = []; tutor.state = 'thinking'; render();
      try {
        const first = String(await askAI([...tutor.msgs, { role: 'user', content: 'Start the session.' }], { json: false })).replace(/\\\(|\\\)/g, '');
        tutor.msgs.push({ role: 'user', content: 'Start the session.' }, { role: 'assistant', content: first });
        await tutorSay(first);
      } catch (err) { tutor.msgs = []; tutor.state = 'idle'; render(); toast(err.message); }
    } else if (f.id === 'dump-form') {
      await startDump(readForm(f));
    } else if (f.id === 'yt-form') {
      await ytLearn(new FormData(f).get('url'), btn);
    }
  }, true);

  // ---------- Search by meaning (search page) ----------
  hooks.render.push(() => {
    if (current !== 'search' || !searchUI.q.trim() || $('#meaning-btn')) return;
    view.querySelector('h1')?.insertAdjacentHTML('afterend', `<div class="row"><button id="meaning-btn" class="btn ghost small" data-act="meaning">🧠 Search by meaning (finds related ideas, not just the same words)</button></div><div id="meaning-out"></div>`);
  });
  actions.meaning = async el => {
    if (!L) return;
    const items = [...S.decks.flatMap(d => d.cards.map(c => ({ kind: '🃏', text: `${c.front} — ${c.back}`, where: d.name, view: 'cards' }))),
      ...allBank().map(q => ({ kind: '📝', text: q.question, where: `${q.subject} · ${q.topic}`, view: 'library' })),
      ...allChunks().map(c => ({ kind: '📒', text: c.text, where: `${c.name}, page ${c.page}`, view: 'notes' }))];
    if (!items.length) return;
    el.disabled = true; el.innerHTML = '<span class="spinner"></span>' + (local.status?.embed ? 'Searching…' : 'Getting the meaning model ready (25 MB, first time only)…');
    const q = searchUI.q.trim(), vecs = [];
    let qv = null;
    for (let i = 0; i < items.length; i += 63) {
      const r = await L.embed(i ? items.slice(i, i + 63).map(x => x.text) : [q, ...items.slice(0, 63).map(x => x.text)]);
      if (!r.ok) { toast(r.error); el.disabled = false; return; }
      if (!i) { qv = r.data[0]; vecs.push(...r.data.slice(1)); } else vecs.push(...r.data);
    }
    refreshLocal();
    const top = items.map((x, i) => ({ ...x, score: Logic2.cosine(qv, vecs[i]) })).sort((a, b) => b.score - a.score).slice(0, 15).filter(x => x.score > 0.25);
    $('#meaning-out').innerHTML = `<div class="card">${top.length ? top.map(x => `<div class="task"><span class="grow">${x.kind} ${esc(x.text.length > 160 ? x.text.slice(0, 157) + '…' : x.text)} <span class="muted">· ${esc(x.where)}</span></span>
      <button class="btn small" data-act="go" data-view="${x.view}">Open</button></div>`).join('') : '<p class="muted">Nothing related found.</p>'}</div>`;
    el.remove();
  };

  // ---------- Explanation tools: check with sources, simpler/harder, audio lesson ----------
  slots.explainTools = [...(slots.explainTools || []), () => `<button class="btn ghost small" data-act="ground">🔎 Check with a source</button>
    <button class="btn ghost small" data-act="lesson">🎧 Listen as a short lesson</button>
    <label class="small-label">Reading level <select data-act-change="reword" style="width:auto"><option value="">Change…</option><option value="simpler">Simpler (age 11)</option><option value="much simpler">Much simpler (age 9)</option><option value="more detailed, A* standard">More detailed (top grades)</option></select></label>`];
  const exText = () => { const r = explainUI.data; return r ? [r.title, r.big_idea, ...(r.steps || []).map(s => `${s.heading}: ${s.text}`)].join('\n') : ''; };
  const out = () => view.querySelector('.plus-out');
  actions.ground = async el => {
    const c = ctx(), key = `ground:${c.subject}:${explainUI.topic}`;
    let r = S.aiCache[key]?.data;
    if (!r) {
      el.disabled = true; el.innerHTML = '<span class="spinner"></span>Checking…';
      try {
        // Free source: the matching Wikipedia articles (Gemini's web search isn't on the free plan).
        const W = 'https://en.wikipedia.org/w/api.php?format=json&formatversion=2&action=query';
        const found = await window.api.netGet(`${W}&list=search&srlimit=2&srsearch=${encodeURIComponent(`${explainUI.topic} ${c.subject}`)}`);
        if (!found.ok) throw new Error(navigator.onLine ? 'Could not reach Wikipedia.' : "You're offline.");
        const titles = JSON.parse(found.data).query.search.map(x => x.title);
        if (!titles.length) throw new Error('No matching Wikipedia article found.');
        const pages = await window.api.netGet(`${W}&prop=extracts&explaintext=1&exsectionformat=plain&titles=${encodeURIComponent(titles.join('|'))}`);
        const src = JSON.parse(pages.data).query.pages.map(p => ({ title: p.title, text: String(p.extract || '').slice(0, 7000) })).filter(p => p.text);
        const text = await askAI([{ role: 'system', content: `You check revision notes against a source. ${STYLE}` },
          { role: 'user', content: `Check this ${lvl(c.level)} ${c.subject} (${c.board}) explanation of "${explainUI.topic}" against the Wikipedia text below. Reply in plain text: first "Looks right ✔" or "Needs fixing ⚠", then up to 5 short bullet points: anything wrong, missing, or more detailed than the exam needs. Only use the source; if it doesn't cover something, say "not in the source".\n\nExplanation:\n${exText()}\n\nSource:\n${src.map(p => `## ${p.title}\n${p.text}`).join('\n\n')}` }], { json: false });
        r = { text: String(text).replace(/\\\(|\\\)/g, ''), sources: src.map(p => ({ title: `Wikipedia: ${p.title}`, uri: `https://en.wikipedia.org/wiki/${encodeURIComponent(p.title.replace(/ /g, '_'))}` })) };
        S.aiCache[key] = { t: Date.now(), data: r }; save();
      } catch (e) { out().innerHTML = aiError(e); return; }
      finally { el.disabled = false; el.textContent = '🔎 Check with a source'; }
    }
    out().innerHTML = `<div class="card"><h3 style="margin-top:0">🔎 Checked against a source</h3><p style="white-space:pre-wrap">${esc(r.text)}</p>
      <p class="muted">Wikipedia is a good check but not your exam board's specification: if they disagree, go with your textbook or teacher.</p>
      ${r.sources.length ? `<p class="muted">Sources:</p><ul>${r.sources.slice(0, 8).map(s => `<li><button class="link" data-act="ext" data-url="${esc(s.uri)}">${esc(s.title || 'source')}</button></li>`).join('')}</ul>` : '<p class="muted">No web sources came back for this one.</p>'}</div>`;
  };
  changeActions.reword = async el => {
    const how = el.value; if (!how) return; el.value = '';
    out().innerHTML = '<div class="card"><span class="spinner"></span>Rewriting…</div>';
    try {
      const t = await askAI([{ role: 'system', content: STYLE }, { role: 'user', content: `Rewrite this explanation to be ${how}. Keep it accurate for ${lvl(ctx().level)} ${ctx().subject}. Plain text, short paragraphs.\n\n${exText()}` }], { json: false, cache: true, light: true });
      out().innerHTML = `<div class="card"><div class="row"><h3 class="grow" style="margin:0">${esc(how[0].toUpperCase() + how.slice(1))}</h3><button class="btn ghost small" data-act="speak">🔊 Read aloud</button></div><p style="white-space:pre-wrap">${esc(t)}</p></div>`;
    } catch (e) { out().innerHTML = aiError(e); }
  };
  actions.lesson = async el => {
    try {
      const r = await askAI([{ role: 'system', content: `You write short spoken revision lessons, like a friendly podcast. ${STYLE} No LaTeX: say maths in words.` },
        { role: 'user', content: `Write a 3-4 minute spoken lesson on "${explainUI.topic}" (${lvl(ctx().level)} ${ctx().subject}, ${ctx().board}). Hook, 4-6 short sections, a memory trick, then 3 quick quiz questions with a pause and the answers. JSON: {"title": string, "parts": [string, ...]}` }], { btn: el, cache: true });
      const parts = (r.parts || []).map(str).filter(Boolean);
      if (!parts.length) throw new Error('The AI did not write a lesson. Try again.');
      out().innerHTML = `<div class="card stack"><h3 style="margin:0">🎧 ${esc(r.title || explainUI.topic)}</h3><div class="row"><button class="btn" data-act="lesson-play">▶ Play</button><button class="btn ghost" data-act="lesson-stop">⏹ Stop</button></div>
        <ol class="lesson">${parts.map(p => `<li>${esc(p)}</li>`).join('')}</ol></div>`;
      lessonParts = parts;
    } catch (e) { out().innerHTML = aiError(e); }
  };
  let lessonParts = [], lessonTok = 0;
  actions['lesson-play'] = () => {
    const tok = ++lessonTok;
    const play = i => { if (tok !== lessonTok || i >= lessonParts.length) return; $$('.lesson li').forEach((li, j) => li.classList.toggle('now', j === i)); speak(lessonParts[i], () => setTimeout(() => play(i + 1), 600)); };
    play(0);
  };
  actions['lesson-stop'] = () => { lessonTok++; speechSynthesis.cancel(); };
  const $$ = sel => [...document.querySelectorAll(sel)];

  // ---------- Learn from a YouTube video ----------
  const yt = { data: null, url: '' };
  slots.explain = [...(slots.explain || []), () => `<details class="card"><summary><b>▶ Learn from a YouTube video</b> (paste a link to a public lesson video)</summary>
    <form id="yt-form" class="row" style="margin-top:8px"><div class="grow"><input name="url" required placeholder="https://www.youtube.com/watch?v=…" value="${esc(yt.url)}"></div><button class="btn" type="submit">Make notes</button></form>
    <div id="yt-out">${yt.data ? ytView() : ''}</div></details>`];
  const ytView = () => `<h3>${esc(yt.data.title || 'Video notes')}</h3><h4>Key points</h4><ul>${(yt.data.points || []).map(p => `<li>${esc(str(p))}</li>`).join('')}</ul>
    ${(yt.data.cards || []).length ? `<button class="btn ghost small" data-act="yt-cards">🃏 Add ${yt.data.cards.length} flashcards</button>` : ''}`;
  async function ytLearn(url, btn) {
    url = String(url).trim();
    if (!/^https:\/\/(www\.)?(youtube\.com\/(watch\?v=|shorts\/)|youtu\.be\/)[\w-]{6,}/.test(url)) { toast('Paste a YouTube link like https://www.youtube.com/watch?v=…'); return; }
    yt.url = url; btn.disabled = true; btn.innerHTML = '<span class="spinner"></span>Watching…';
    const res = await window.api.gemini([{ text: `Make revision notes from this video for a ${lvl(S.settings.level)} ${S.settings.subject} student. ${STYLE} Reply ONLY as JSON: {"title": string, "points": [8-12 short key points], "cards": [{"front": question, "back": short answer}] (6-10 cards)}` }, { file_data: { file_uri: url } }]);
    btn.disabled = false; btn.textContent = 'Make notes';
    if (!res.ok) { $('#yt-out').innerHTML = aiError({ message: res.error + ' (Only public videos work.)', limit: res.limit }); return; }
    try { const t = res.data.text; yt.data = JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1)); } catch { yt.data = { title: 'Video notes', points: res.data.text.split('\n').filter(Boolean), cards: [] }; }
    $('#yt-out').innerHTML = ytView();
  }
  actions['yt-cards'] = () => {
    const cards = (yt.data.cards || []).filter(c => c.front && c.back).map(c => ({ id: uid(), front: String(c.front), back: String(c.back), box: 1 }));
    S.decks.push({ id: uid(), name: `Video: ${yt.data.title || 'notes'}`.slice(0, 60), subject: S.settings.subject, cards }); save(); toast(`${cards.length} cards added.`);
  };

  // ---------- Method marks: mark maths/science working step by step ----------
  slots.marker = [...(slots.marker || []), () => `<div class="card row"><span class="grow">🧮 <b>Calculation?</b> Get your working marked line by line, with method marks (M1, A1), even if the final answer is wrong.</span>
    <button class="btn small" data-act="steps-mark">Mark my working</button></div><div id="steps-out"></div>`];
  actions['steps-mark'] = async el => {
    const f = $('#mark-form'); const d = f ? Object.fromEntries(new FormData(f)) : {};
    const question = (d.question || markerUI.question || '').trim(), typed = (d.typed || markerUI.typed || '').trim();
    if (!question || (!typed && !markerUI.answer.length)) { toast('Type the question, and add your working (typed or a photo) first.'); return; }
    const content = [{ type: 'text', text: `Question (${d.marks || markerUI.marks || '?'} marks, ${lvl(d.level || S.settings.level)} ${d.subject || S.settings.subject}): ${question}
${d.scheme ? 'Mark scheme: ' + d.scheme : ''}
Student's working: ${typed || '(see photos)'}
Mark the working step by step like a UK examiner: method marks (M) for correct methods even if numbers slip later, accuracy marks (A) for correct values, B marks for independent facts. Follow through errors fairly (ft). ${STYLE}
JSON: {"steps": [{"line": what the student wrote (LaTeX ok), "ok": true/false, "mark": "M1"/"A1"/"B1"/"" , "comment": short}], "awarded": number, "max": number, "fix": the first mistake and how to fix it, "model": a short correct full working}` }, ...markerUI.answer.map(url => ({ type: 'image_url', image_url: { url } }))];
    try {
      const r = await askAI([{ role: 'user', content }], { btn: el });
      $('#steps-out').innerHTML = `<div class="card"><h3 style="margin-top:0">Your working: ${esc(r.awarded)} / ${esc(r.max)}</h3>
        ${(r.steps || []).map(s => `<div class="task"><span>${s.ok ? '✅' : '❌'}</span><span class="grow">${esc(s.line)} <span class="muted">${esc(s.comment || '')}</span></span>${s.mark ? `<span class="tag">${esc(s.mark)}</span>` : ''}</div>`).join('')}
        ${r.fix ? `<p><b>Fix:</b> ${esc(r.fix)}</p>` : ''}${r.model ? `<details><summary>Model working</summary><p style="white-space:pre-wrap">${esc(r.model)}</p></details>` : ''}</div>`;
    } catch (e) { $('#steps-out').innerHTML = aiError(e); }
  };

  // ---------- Cut out a question from the screen ----------
  if (!window.api?.web) $('.side-tools')?.insertAdjacentHTML('beforeend', '<button id="snip-btn" class="btn ghost small" title="Cut out a question from the screen (e.g. a past paper PDF)" aria-label="Cut out from screen">✂️</button>');
  $('#snip-btn')?.addEventListener('click', snip);
  async function snip() {
    const r = await window.api.screenGrab();
    if (!r.ok) { toast("Couldn't capture the screen."); return; }
    const o = document.createElement('div'); o.id = 'snip';
    o.innerHTML = `<div class="snip-bar">Drag a box around the question, then pick what to do. <button class="btn ghost small" data-s="x">Cancel</button></div><div class="snip-wrap"><img src="${r.data}" alt="Screen"><div class="snip-box" hidden></div></div>`;
    document.body.append(o);
    const img = o.querySelector('img'), box = o.querySelector('.snip-box');
    let a = null, rect = null;
    img.addEventListener('mousedown', e => { e.preventDefault(); const b = img.getBoundingClientRect(); a = [e.clientX - b.left, e.clientY - b.top]; box.hidden = false; });
    o.addEventListener('mousemove', e => {
      if (!a) return; const b = img.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top;
      rect = [Math.min(a[0], x), Math.min(a[1], y), Math.abs(x - a[0]), Math.abs(y - a[1])];
      Object.assign(box.style, { left: rect[0] + 'px', top: rect[1] + 'px', width: rect[2] + 'px', height: rect[3] + 'px' });
    });
    o.addEventListener('mouseup', () => {
      if (!a || !rect || rect[2] < 20 || rect[3] < 20) { a = null; return; }
      a = null;
      o.querySelector('.snip-bar').innerHTML = `What should I do with it? <button class="btn small" data-s="explain">💡 Explain / solve it</button><button class="btn small" data-s="cards">🃏 Make flashcards</button><button class="btn small" data-s="mark">📷 Mark my answer to it</button><button class="btn ghost small" data-s="x">Cancel</button>`;
    });
    o.addEventListener('click', async e => {
      const k = e.target.dataset?.s; if (!k) return;
      if (k === 'x') { o.remove(); return; }
      const sc = img.naturalWidth / img.getBoundingClientRect().width, c = document.createElement('canvas');
      c.width = rect[2] * sc; c.height = rect[3] * sc;
      c.getContext('2d').drawImage(img, rect[0] * sc, rect[1] * sc, c.width, c.height, 0, 0, c.width, c.height);
      const url = c.toDataURL('image/jpeg', 0.9);
      o.remove();
      if (k === 'mark') { markerUI.answer = []; markerUI.caseImg = [...markerUI.caseImg, url]; go('marker'); toast('Added as a case study / question photo. Type the question and add your answer.'); return; }
      snipAsk(url, k);
    });
  }
  async function snipAsk(url, kind) {
    const o = document.createElement('div'); o.id = 'calm';
    o.innerHTML = `<div class="calm-box stack" style="text-align:left;max-width:760px;max-height:85vh;overflow:auto"><img src="${url}" alt="Your cut-out" style="max-width:100%;border:1px solid var(--line)"><div class="snip-out"><span class="spinner"></span>Thinking…</div><div class="row"><button class="btn ghost" data-s="x">Close</button></div></div>`;
    document.body.append(o);
    o.addEventListener('click', e => { if (e.target.dataset?.s === 'x') o.remove(); });
    const box = o.querySelector('.snip-out');
    try {
      if (kind === 'explain') {
        const r = await askAI([{ role: 'user', content: [{ type: 'text', text: `This is a picture of an exam question or notes for a ${lvl(S.settings.level)} student. ${STYLE} If it's a question, explain what it is asking, then solve it step by step and give exam tips. If it's notes, explain them simply. JSON: {"what": string, "steps": [string], "answer": string, "tips": [string]}` }, { type: 'image_url', image_url: { url } }] }]);
        box.innerHTML = `<p><b>${esc(r.what || '')}</b></p><ol>${(r.steps || []).map(s => `<li>${esc(str(s))}</li>`).join('')}</ol>${r.answer ? `<p><b>Answer:</b> ${esc(r.answer)}</p>` : ''}${(r.tips || []).length ? `<p class="muted">${r.tips.map(t => esc(str(t))).join(' · ')}</p>` : ''}
          <button class="btn ghost small" data-act="speak">🔊 Read aloud</button>`;
      } else {
        const r = await askAI([{ role: 'user', content: [{ type: 'text', text: `Make 5-10 exam flashcards from this picture for a ${lvl(S.settings.level)} student. JSON: {"title": short deck name, "cards": [{"front": question, "back": short answer}]}` }, { type: 'image_url', image_url: { url } }] }]);
        const cards = (r.cards || []).filter(c => c.front && c.back).map(c => ({ id: uid(), front: String(c.front), back: String(c.back), box: 1 }));
        S.decks.push({ id: uid(), name: String(r.title || 'From the screen').slice(0, 60), subject: S.settings.subject, cards }); save();
        box.innerHTML = `<p>✅ ${cards.length} cards added to <b>${esc(r.title || 'From the screen')}</b>.</p>`;
      }
      renderMath(box);
    } catch (e) { box.innerHTML = aiError(e); }
  }
})();
