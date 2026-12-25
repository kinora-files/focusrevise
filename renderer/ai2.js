/* global Logic, state, save, render, toast, esc, actions, slots, current, markerUI, speak, $, view, str, renderMath, renderMark */
'use strict';
// v1.6 AI that lasts: the offline tutor (a small language model on this PC), a second AI opinion on marking,
// and reading photos on this PC (no internet) for the marker and "read my writing aloud".
(() => {
  const S = state, L = window.api?.local;
  Object.assign(S.settings, { offlineAI: true, secondOpinion: true, ...S.settings });
  const st = { status: null, pct: null, busy: false };
  const refresh = () => L?.status().then(s => { st.status = s; if (current === 'settings') render(); }).catch(() => {});
  refresh();
  L?.onProgress(p => {
    if (p.kind !== 'llm') return;
    st.pct = p.pct;
    const el = $('#llm-pct'); if (el) el.textContent = `Downloading… ${p.pct}%`;
    if (p.pct >= 100) setTimeout(refresh, 2000);
  });

  // ---------- Offline tutor ----------
  // askAI() calls this when there is no internet or the free AI's daily limit is used up.
  const hasImage = msgs => msgs.some(m => Array.isArray(m.content) && m.content.some(c => c.type === 'image_url'));
  window.localAsk = async (messages, { json = true, btn, note } = {}) => {
    if (hasImage(messages)) throw new Error("The offline tutor can't read photos. Type the text instead, or try again when you're online.");
    const old = btn?.innerHTML;
    if (btn) { btn.disabled = true; btn.innerHTML = '<span class="spinner"></span>Offline tutor thinking… (slower)'; }
    if (note) toast('The online AI is not available, so the offline tutor on this PC is answering. It is slower and can make more mistakes.');
    try {
      const r = await L.chat(messages, { json, max: json ? 900 : 600, gpu: S.settings.llmGpu });
      if (!r.ok) throw new Error(r.error || 'The offline tutor could not answer.');
      return r.data;
    } finally { if (btn) { btn.disabled = false; btn.innerHTML = old; } }
  };
  window.localAsk.ready = () => !!(L && S.settings.offlineAI && st.status?.llm);

  // ---------- Second opinion on marking ----------
  window.secondOpinion = async (msgs, first, marks, type, bands) => {
    if (!S.settings.secondOpinion || !navigator.onLine) return;
    const box = document.createElement('div');
    box.className = 'card second-op'; box.innerHTML = '<span class="spinner"></span>Getting a second opinion from a different AI…';
    $('#mark-out')?.append(box);
    try {
      const r = await window.api.chat({ provider: S.settings.provider, model: '' }, [...msgs], { json: true, alt: true, not: msgs.by, schema: msgs.schema, effort: msgs.effort });
      if (markerUI.last?.r !== first || !markerUI.html) { box.remove(); return; } // a newer answer was marked meanwhile
      if (!r.ok) { box.remove(); return; }
      const a1 = Number(first.awarded) || 0, a2 = Logic.cleanMark({ ...r.data, type }, marks, bands).awarded;
      const gap = Math.abs(a1 - a2), big = gap >= Math.max(2, Math.ceil((Number(marks) || 0) * 0.25));
      box.className = `card second-op ${big ? 'warn-box' : 'good-box'}`;
      box.innerHTML = big
        ? `<b>⚠️ The AIs disagree.</b> A second AI gave <b>${a2}/${marks}</b> (first: ${a1}/${marks}). Marking this answer is hard: check it against the mark scheme or ask your teacher.${r.data?.feedback || r.data?.summary ? `<p class="muted">Second AI: ${esc(str(r.data.feedback || r.data.summary)).slice(0, 400)}</p>` : ''}`
        : `✅ A second AI agrees: <b>${a2}/${marks}</b>.`;
      // The student may have opened another page or the bulk tab meanwhile: keep the result with the single mark.
      const out = current === 'marker' && !markerUI.bulk && $('#mark-out');
      if (out && !out.contains(box)) out.append(box);
      markerUI.html = out ? out.innerHTML : markerUI.html + box.outerHTML;
    } catch { box.remove(); }
  };

  // ---------- Settings: offline tutor and AI checks ----------
  slots.settings = [...(slots.settings || []), () => {
    const s = st.status || {};
    // The offline tutor and photo reader are Windows programs: the phone and web versions only get the second check.
    if (!L) return `<div class="card"><h3>🔍 AI checks</h3>
      <label><input type="checkbox" data-act-change="set" name="secondOpinion" ${S.settings.secondOpinion ? 'checked' : ''}> Ask a second, different AI to check each marked answer (uses one more AI go)</label></div>`;
    return `<div class="card"><h3>🧠 Offline tutor and AI checks</h3>
      <p class="muted">The offline tutor is a small AI that runs on this PC. When there's no internet, or the free AI's daily limit is used up, it answers instead. It is slower (a few words a second) and makes more mistakes than the online AI, and it can't read photos.</p>
      ${s.llm ? '<p>✅ Offline tutor downloaded.</p>'
        : `<div class="row"><button class="btn" data-act="llm-get">⬇ Download the offline tutor (1.8 GB, once)</button><span class="muted" id="llm-pct">${st.pct != null ? `Downloading… ${st.pct}%` : ''}</span></div>`}
      <label><input type="checkbox" data-act-change="set" name="offlineAI" ${S.settings.offlineAI ? 'checked' : ''}> Use the offline tutor when the online AI isn't available</label>
      <label><input type="checkbox" data-act-change="set" name="secondOpinion" ${S.settings.secondOpinion ? 'checked' : ''}> Ask a second, different AI to check each marked answer (uses one more AI go)</label>
      <label><input type="checkbox" data-act-change="set" name="llmGpu" ${S.settings.llmGpu ? 'checked' : ''}> Run the offline tutor on the graphics card (only faster on gaming laptops; on most school laptops it is much slower). Restart the app after changing.</label>
      ${s.llm ? '<div class="row"><button class="btn ghost small" data-act="llm-test">Try the offline tutor</button></div><div id="llm-out"></div>' : ''}</div>`;
  }];
  actions['llm-get'] = async el => {
    if (!confirm('Download the offline tutor? It is about 1.8 GB, so use Wi-Fi. It downloads once and is kept on this PC.')) return;
    el.disabled = true; el.innerHTML = '<span class="spinner"></span>Downloading…';
    const r = await L.chat([{ role: 'user', content: 'Say "ready" and nothing else.' }], { json: false, max: 5, gpu: S.settings.llmGpu });
    await refresh();
    toast(r.ok ? '✅ Offline tutor ready.' : `Download failed: ${r.error}`);
    render();
  };
  actions['llm-test'] = async el => {
    const out = $('#llm-out'); let text = '';
    const off = L.onToken ? (t => { text += t; if (out) out.textContent = text; }) : null;
    tokenSink = off;
    el.disabled = true; el.innerHTML = '<span class="spinner"></span>Thinking…';
    const r = await L.chat([{ role: 'system', content: 'You are a GCSE tutor. Short sentences.' }, { role: 'user', content: 'Explain osmosis in 3 short steps.' }], { json: false, max: 200, gpu: S.settings.llmGpu });
    tokenSink = null; el.disabled = false; el.textContent = 'Try the offline tutor';
    if (out) out.textContent = r.ok ? r.data : r.error;
  };
  let tokenSink = null;
  L?.onToken?.(t => tokenSink?.(t));

  // ---------- Read a photo on this PC (no internet, no AI limit) ----------
  slots.marker = [...(slots.marker || []), () => L && markerUI.answer?.length ? `<div class="card row"><span class="grow">📷 <b>No internet, or the AI is resting?</b> Read your photo on this PC instead (works best with neat writing or print).</span>
    <button class="btn ghost small" data-act="ocr-read">Read photo on this PC</button><button class="btn ghost small" data-act="ocr-speak">🔊 Read my writing aloud</button></div>` : ''];
  async function ocrAll(el) {
    const old = el.innerHTML;
    el.disabled = true; el.innerHTML = '<span class="spinner"></span>Reading… (first time gets a 10 MB file)';
    try {
      const parts = [];
      for (const img of markerUI.answer) { const r = await L.ocr(img); if (!r.ok) throw new Error(r.error); parts.push(r.data); }
      const conf = Math.round(parts.reduce((a, p) => a + p.confidence, 0) / parts.length);
      return { text: parts.map(p => p.text).join('\n\n'), conf };
    } finally { el.disabled = false; el.innerHTML = old; }
  }
  actions['ocr-read'] = async el => {
    syncMarkerForm(); if (!keepTyped()) return;
    try {
      const { text, conf } = await ocrAll(el);
      if (!text.trim()) { toast("Couldn't find any writing. Try a clearer, closer photo."); return; }
      const box = $('#mark-form [name=typed]'); if (box) { box.value = text; markerUI.typed = text; box.focus(); }
      toast(conf < 60 ? 'Read it, but some words may be wrong (messy writing is hard offline). Check and fix the text.' : 'Check the text matches what you wrote, then press Mark it.');
    } catch (e) { toast(e.message); }
  };
  actions['ocr-speak'] = async el => {
    try {
      const { text } = await ocrAll(el);
      if (!text.trim()) { toast("Couldn't find any writing to read."); return; }
      speak(text);
    } catch (e) { toast(e.message); }
  };
})();
