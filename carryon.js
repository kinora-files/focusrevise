/* global mockUI, mcqUI, practiceUI, markerUI, explainUI, syncMarkerForm, timer, timerToggle, timerReset, toast, current, DEVICE */
'use strict';
// Work that is under way and not in the save file yet: a mock exam, a multiple-choice test, a set of practice questions,
// an answer typed but not marked, and the focus timer. Android closes apps that are in the background (opening the camera is
// enough), and a PC can restart. A copy is kept on this device and taken up again when the app opens.
(() => {
  const KEY = 'fr-open', HOUR = 36e5;
  const box = DEVICE === 'browser' ? sessionStorage : localStorage; // in a browser each tab has its own
  const pick = (o, keys) => Object.fromEntries(keys.map(k => [k, o[k]]));
  const MOCK = ['phase', 'mcqs', 'written', 'picks', 'answers', 'ctx', 'mins', 'planned', 'accX', 'ends', 'topic'], TEST = ['phase', 'qs', 'i', 'picks', 'mode', 'ctx', 'ends', 'topic', 'count', 'again'];
  const SET = ['topic', 'ctx', 'data', 'mockEnd', 'difficulty', 'count', 'maxMarks', 'useBank'], ANSWER = ['topic', 'question', 'marks', 'qtype', 'bands', 'caseText', 'scheme', 'typed', 'bulk', 'bq', 'ba', 'bs', 'fromQ'];
  function open() {
    const o = {};
    if (current === 'marker') syncMarkerForm();
    if (mockUI.phase === 'test' || (mockUI.phase === 'done' && !mockUI.saved)) o.mock = pick(mockUI, MOCK);
    if (mcqUI.phase === 'test') o.mcq = pick(mcqUI, TEST);
    if (practiceUI.data) o.practice = pick(practiceUI, SET);
    if ((!markerUI.html && String(markerUI.typed || '').trim()) || (!markerUI.bhtml && String(markerUI.ba || '').trim())) o.marker = pick(markerUI, ANSWER);
    if (explainUI.said && !explainUI.teachHtml) o.teach = pick(explainUI, ['topic', 'said']);
    if (timer.left < timer.total) o.timer = { ...pick(timer, ['phase', 'total', 'intention', 'idea']), ...(timer.running ? { end: timer.at + timer.left * 1000 } : { left: timer.left }) };
    return o;
  }
  let last = '';
  function keep() {
    const t = JSON.stringify(open()); if (t === last) return;
    try { if (t === '{}') box.removeItem(KEY); else box.setItem(KEY, JSON.stringify({ t: Date.now(), ...JSON.parse(t) })); last = t; } catch { /* storage full: only this safety copy is missed */ }
  }
  // Takes it up again. Returns the page to open when a clock is running, or ''.
  window.carryOn = () => {
    let o = null; try { o = JSON.parse(box.getItem(KEY)); } catch { /* damaged: start clean */ }
    setInterval(keep, 3000);
    window.addEventListener('pagehide', keep); document.addEventListener('visibilitychange', () => { if (document.hidden) keep(); });
    const now = Date.now(), list = x => Array.isArray(x);
    if (!o || !(now - o.t < 24 * HOUR)) return '';
    let page = '';
    if (o.practice && list(o.practice.data?.questions)) {
      Object.assign(practiceUI, o.practice);
      if (practiceUI.mockEnd > now) page = 'practice'; else practiceUI.mockEnd = 0;
    }
    // A timed test that ran out while the app was closed is not scored: nobody was there to answer it.
    if (o.mcq && list(o.mcq.qs) && list(o.mcq.picks) && (o.mcq.mode === 'learn' || o.mcq.ends > now)) { Object.assign(mcqUI, o.mcq); if (o.mcq.mode !== 'learn') page = 'mcq'; }
    if (o.mock && list(o.mock.mcqs) && list(o.mock.written) && list(o.mock.answers) && o.mock.ctx) { Object.assign(mockUI, o.mock); page = 'mock'; }
    if (o.marker) { Object.assign(markerUI, o.marker); markerUI.fromQ = mockUI.written?.find(q => q.question === o.marker.fromQ?.question) || o.marker.fromQ || null; }
    if (o.teach) Object.assign(explainUI, o.teach);
    if (o.timer?.total > 0) {
      const { end, left, ...rest } = o.timer, to = Math.round((end - now) / 1000);
      // Over while a phone had closed the app (its notification came): the block counts. On a PC the app was closed on purpose.
      if (left > 0 || to > 0 || (DEVICE === 'phone' && to > -3600)) {
        timerReset(rest.phase === 'break' ? 'break' : 'work'); Object.assign(timer, rest, { left: left || Math.max(1, to) });
        if (end) timerToggle();
      }
    }
    if (page) setTimeout(() => toast('The app was closed while this was open. Carry on where you left off: the clock kept running.', 7000), 800);
    return page;
  };
})();
