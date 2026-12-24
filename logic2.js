// Pure helpers for the v1.5 features (no DOM), shared with test/selftest.js.
(function (root) {
  const DAY = 86400000;

  // ---------- FSRS-6 spaced repetition (open algorithm, default weights) ----------
  // Each card keeps stability s (days until recall drops to 90%), difficulty d (1-10) and the day it was last seen.
  const W = [0.212, 1.2931, 2.3065, 8.2956, 6.4133, 0.8334, 3.0194, 0.001, 1.8722, 0.1666, 0.796, 1.4835, 0.0614, 0.2629, 1.6483, 0.6014, 1.8729, 0.5425, 0.0912, 0.0658, 0.1542];
  const G = { again: 1, hard: 2, good: 3, easy: 4 };
  const clampD = d => Math.min(10, Math.max(1, d));
  const FACTOR = Math.pow(0.9, -1 / W[20]) - 1;
  const recall = (days, s) => Math.pow(1 + FACTOR * days / s, -W[20]);
  const d0 = g => W[4] - Math.exp(W[5] * (g - 1)) + 1;
  // Old cards (Leitner boxes) get a starting stability from their last gap.
  function fsrsState(card, now, boxes = [1, 3, 7, 21]) {
    if (card.s) return { s: card.s, d: card.d, last: card.last ?? now };
    if (!card.box || card.box <= 1 || !card.due) return null;
    const s = Math.max(1, boxes[card.box - 2] ?? 21);
    return { s, d: 5, last: Math.min(now, card.due - s * DAY) };
  }
  // Returns { s, d, last, days }: days = whole days until the card is due (0 = today, after "again").
  function fsrs(card, grade, now, boxes) {
    const g = G[grade] || 3, st = fsrsState(card, now, boxes);
    let s, d;
    if (!st) { s = W[g - 1]; d = clampD(d0(g)); }
    else {
      const days = Math.max(0, (now - st.last) / DAY), r = recall(days, st.s);
      d = clampD(W[7] * d0(4) + (1 - W[7]) * (st.d - W[6] * (g - 3) * (10 - st.d) / 9));
      if (days < 1) { const up = Math.exp(W[17] * (g - 3 + W[18])) * Math.pow(st.s, -W[19]); s = st.s * (g > 1 ? Math.max(1, up) : up); } // seen again on the same day
      else if (g === 1) s = Math.min(st.s / Math.exp(W[17] * W[18]), W[11] * Math.pow(st.d, -W[12]) * (Math.pow(st.s + 1, W[13]) - 1) * Math.exp(W[14] * (1 - r)));
      else s = st.s * (Math.exp(W[8]) * (11 - st.d) * Math.pow(st.s, -W[9]) * (Math.exp(W[10] * (1 - r)) - 1) * (g === 2 ? W[15] : 1) * (g === 4 ? W[16] : 1) + 1);
    }
    s = Math.max(0.1, s);
    // At 90% wanted recall the gap equals the stability. Cap at a year: exams come sooner.
    const days = g === 1 ? 0 : Math.min(365, Math.max(1, Math.round(s)));
    return { s: +s.toFixed(3), d: +d.toFixed(3), last: now, days };
  }

  // Cards added on one day should not all come back on one day: each gap moves a little, always the same way for one card.
  const hash = s => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
  // examIn: days until this subject's next exam. A gap that would jump over an exam over 3 weeks away ends in the last
  // 3 weeks before it, spread out. Nearer than that the card has just been seen, and once more would only pile up work.
  // load[n]: cards already due in n days. Like Anki, the card goes to the lightest day near its own.
  function spreadGap(days, id, examIn, load) {
    const part = (from, to, by) => by * Math.max(0, Math.min(days, to) - from);
    const by = days < 3 ? 0 : Math.round(1 + part(2.5, 7, 0.15) + part(7, 20, 0.1) + part(20, 1e9, 0.05));
    const h = hash(id), light = (from, to) => {
      const size = to - from + 1; let best = 0;
      for (let k = 0; k < size; k++) { const n = from + (h + k) % size; if (!best || (load[n] || 0) < (load[best] || 0)) best = n; }
      return best;
    };
    let n = !by ? days : load ? light(Math.max(2, days - by), days + by) : Math.max(2, days - by + h % (2 * by + 1));
    if (examIn > 21 && n >= examIn) n = load ? light(examIn - 20, examIn - 1) : Math.max(1, examIn - 1 - (h >>> 3) % 20);
    return n;
  }

  // Personal starting stabilities (fitted from the student's own reviews, v1.6). Null puts the defaults back.
  const W0 = W.slice(0, 4);
  function setStart(s4) { const ok = Array.isArray(s4) && s4.length === 4 && s4.every(x => Number.isFinite(x) && x >= 0.1 && x <= 100); W.splice(0, 4, ...(ok ? s4 : W0)); return ok; }

  // ---------- Streak freeze ----------
  // Missed exactly yesterday but revised the day before, with a freeze saved: yesterday counts (one freeze used).
  function autoFreeze(active, frozen, todayISO, tokens) {
    const day = n => { const d = new Date(todayISO + 'T12:00:00'); d.setDate(d.getDate() - n); return d.toLocaleDateString('en-CA'); };
    const has = x => active.has(x) || frozen.includes(x);
    if (tokens > 0 && !has(day(1)) && has(day(2))) return { frozen: [...frozen, day(1)], tokens: tokens - 1, used: day(1) };
    return { frozen, tokens, used: '' };
  }

  // ---------- XP and levels ----------
  function xp({ actions = 0, blocks = 0, scores = 0, badges = 0, bonus = 0 }) {
    const total = actions * 2 + blocks * 20 + scores * 10 + badges * 50 + bonus;
    const level = Math.floor(Math.sqrt(total / 60)) + 1;
    const next = Math.pow(level, 2) * 60;
    const prev = Math.pow(level - 1, 2) * 60;
    return { total, level, next, pct: Math.round(((total - prev) / (next - prev)) * 100) };
  }

  // ---------- Confidence check ----------
  // How often you were right when you felt sure, and when you didn't.
  function calibration(list) {
    const part = sure => { const xs = list.filter(x => !!x.sure === sure); return xs.length ? Math.round((xs.filter(x => x.right).length / xs.length) * 100) : null; };
    return { sure: part(true), unsure: part(false), n: list.length };
  }

  // ---------- Predicted grade ----------
  // Mocks count most, then recent scores, then how many checklist topics are green.
  function predicted({ mocks = [], results = [], rag = null }) {
    const avg = xs => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
    const newest = [...mocks].sort((a, b) => String(b.date || '').localeCompare(String(a.date || ''))); // an old paper added today is still old
    const parts = [[avg(newest.slice(0, 3).map(m => m.pct)), 0.5], [avg([...results].sort((a, b) => String(a.date || '').localeCompare(String(b.date || ''))).slice(-15).map(r => r.pct)), 0.3],
      [rag && rag.total ? ((rag.green + rag.amber * 0.5) / rag.total) * 100 : null, 0.2]].filter(([v]) => v !== null);
    if (!parts.length) return null;
    const w = parts.reduce((a, [, x]) => a + x, 0);
    return Math.round(parts.reduce((a, [v, x]) => a + v * x, 0) / w);
  }

  // ---------- Reading helpers ----------
  // Rough English syllables (good enough for colouring and the word helper).
  function syllables(word) {
    const w = String(word), s = w.toLowerCase(), n = s.length;
    if (n <= 3 && !/^(ion|via|bio|duo|ego|any|era|ado|ago|idea)$/.test(s) || !/[aeiouy]/.test(s) || !/^[a-z]+$/.test(s)) return /^[a-z]+['’][a-z]+$/.test(s) && n > 4 ? (p => [...p.slice(0, -1), p[p.length - 1] + w.slice(w.search(/['’]/))])(syllables(w.slice(0, w.search(/['’]/)))) : [w];
    // Which letters are vowels here: "y" after a letter with no vowel behind it ("syn", "cy") but not in "loyal"; not the u of "qu" and "gua".
    const isV = i => /[aeiou]/.test(s[i] || '') ? !(s[i] === 'u' && (s[i - 1] === 'q' || (s[i - 1] === 'g' && /[aeio]/.test(s[i + 1] || '') && /^(gue|gui|gua[rn])/.test(s.slice(i - 1))))) : s[i] === 'y' && i > 0 && !/[aeiou]/.test(s[i + 1] || '') || s[i] === 'y' && i > 0 && !/[aeiou]/.test(s[i - 1]);
    // The silent e: "make", "makes", "liked", "movement", "careful", "homework".
    const END = /^(s|d|ment|ments|mental|mentally|ful|fully|less|lessly|lessness|ness|ly|work|land|line|book|shop|room|time|side|some|ways?|proof|keeper|stone|ship|like|wood|ville|light|bridge)?$/;
    const silent = i => s[i] === 'e' && i > 1 && !isV(i - 1) && /[aeiouy]/.test(s.slice(0, i - 1)) && !(i === 2 && !isV(0)) && END.test(s.slice(i + 1)) && !/[^aeiouylr]le$/.test(s.slice(0, i + 1))
      && !(s[i + 1] === 's' && i + 2 === n && /([sxzcg]|sh|ch)$/.test(s.slice(0, i))) && !(s[i + 1] === 'd' && i + 2 === n && /[td]$/.test(s.slice(0, i))) && !(/^(ly|line|like|land|room|time|side|light)$/.test(s.slice(i + 1)) && /[^aeiou][^aeiou]$/.test(s.slice(0, i)) && !/(nc|ns|rg|rs|rv|lv|dg|th|st|rc|ng)$/.test(s.slice(0, i)));
    // Two vowels next to each other that are said apart: "sci-ence", "cre-ate", "vi-o-lin", "du-al", "do-ing".
    const apart = i => {
      const a = s[i], b = s[i + 1], pre = s.slice(0, i), rest = s.slice(i + 1), two = a + b;
      if (/^ing(s|ly)?$/.test(rest)) return true;
      if (two === 'ia') return !(/[cs]$/.test(pre) && /^ans?$/.test(rest)) && (!(/[ctsg]$/.test(pre) && /^a(l|bl[ey])/.test(rest) && !/(so|cel)$/.test(pre)) && !/(marr|carr|parl)$/.test(pre) || /(ss|c|t|d|n|l|r|p|v|b)$/.test(pre) && /^at(e|ed|es|ing|ion|ions|or|ive)$/.test(rest));
      if (two === 'io') return !(/[tscxg]$/.test(pre) && /^(n|us|ns)/.test(rest.slice(1))) && !/(fash|cush)$/.test(pre) && !/^ours?/.test(rest);
      if (two === 'iu' || two === 'ii' || two === 'uu') return true;
      if (two === 'ie') return /^(ence|ences|ent|ents|ently|ency|enc\w+|ent\w+|ety|eties|et|etly)$/.test(rest) && !/[tc]$/.test(pre) && !/^(fr)$/.test(pre) && !/(rev|v)$/.test(pre) || /^(sc|cl|d|qu)$/.test(pre) && /^e(n[tc]|t)/.test(rest) || (/^er(s)?$|^est$/.test(rest) && /[^aeiou]$/.test(pre) && pre.length > 1 && !/^(front|cash|p|t)$/.test(pre) && /[aeiouy]/.test(pre));
      if (two === 'ea') return /(^|[^sbnt])(cr|id|r|ar|oc|cin|nucl|lin|ur|min|br|prot|thr)$/.test(pre) && /^(ate|ated|ates|at[io]\w+|al|als|ally|al[it]\w+|act\w*|n|ns|r)$/.test(rest) && !/^(cr|r|br)(ea)(m|k|d|n|r)?$/.test(pre + 'ea' + rest.slice(1)) || (pre === 'r' && /^(al|act)/.test(rest)) || /^(cr|id|thr|ar)$/.test(pre) && /^a(t|l|s?$)/.test(rest) && !/^(thr|cr)eat(s|en|y)?$/.test(s) && !/treat/.test(s);
      if (two === 'eo') return !/^(p|g|surg|pig|dung|court|gorg)$/.test(pre) || /^(geo|neo)/.test(s) && i < 3;
      if (two === 'ua') return !/[qg]$/.test(pre) && !/^(pers|diss)$/.test(pre);
      if (two === 'ue') return /^(en[tc]|l|ll|t)/.test(rest) && !/[qg]$/.test(pre) && !/^(bl|cl|gl|tr|d)$/.test(pre) || /^(cr|gr|f|d|fl)$/.test(pre) && /^e[lt]/.test(rest);
      if (two === 'uo') return !/q$/.test(pre); if (two === 'ui') return /^i(t(y|ous|ive|ion)|d(s|ity)?$|n(g|s?$|ed?$))/.test(rest) && !/(b|s|fr|r|q)$/.test(pre) || /^(fl)$/.test(pre);
      if (two === 'oe') return /^(p|co|cl|n)$/.test(pre) && /^(e[mtx]|el)/.test(rest); if (two === 'oa') return /^(oxid|ax|gen|koal|bo)/.test(s) && /^a$/.test(rest); if (two === 'oo') return /^c$/.test(pre) && /^o(p|r)/.test(rest) && /^coo(rd|pe)/.test(s) || /^(z)$/.test(pre) && /^olog/.test(rest);
      if (two === 'eu') return /^(us|um|ums)$/.test(rest) && !/^(us)$/.test(s); if (two === 'ei') return /^(ity|ng)/.test(rest) || /^(prot|caff)$/.test(pre) && false || /^(at?h|d)$/.test(pre) && /^i[st]/.test(rest); if (two === 'ae') return false; if (two === 'ao') return true; if (two === 'yi') return true; if (two === 'ay') return false;
      if (a === 'y' && /[aeiou]/.test(b)) return true;
      return false;
    };
    // Each vowel group is one beat, split where the vowels are said apart.
    const beats = [];
    for (let i = 0; i < n; i++) {
      if (!isV(i) || silent(i)) continue;
      const last = beats[beats.length - 1];
      if (last && last[1] === i - 1 && !apart(i - 1)) last[1] = i; else beats.push([i, i]);
    }
    if (beats.length < 2) return [w];
    // Letters between two beats: one goes with the next beat; of more, a pair said together (br, th) or the last one does.
    const cuts = beats.slice(1).map(([from], k) => {
      const start = beats[k][1] + 1, mid = s.slice(start, from); if (mid.length < 2) return mid === 'x' ? from : start;
      if (/^(ck|x)$/.test(mid)) return from; if (/[tdz]l$/.test(mid) && s.slice(from) === 'e') return from - 2; const tail = mid.match(/(sch|thr|chr|phr|shr|scr|spr|str|spl|squ?|[bcdfgkpt]r|[bcfgkps]l|qu|gu|th|ch|sh|ph|wh|dg)$/); // "le" at the end: "ta-ble", "lit-tle"
      if (tail && !(tail[0] === 'dg' && mid === 'dg')) { const at = from - tail[0].length; return at === start && /^(th|ch|sh|ph)$/.test(mid) ? start : at; }
      return from - 1;
    }).map((c, k) => { const m = s.slice(beats[k][1] + 1, c); return /e$/.test(m) || !/e/.test(m) ? c : beats[k][1] + 1 + m.lastIndexOf('e') + 1; }); // never through "move|ment"
    return [0, ...cuts].map((c, k, all) => w.slice(c, all[k + 1] ?? n));
  }
  // Bold the start of each word so the eye finds it: returns [bold, rest].
  const boldStart = word => { const n = word.length <= 3 ? 1 : Math.ceil(word.length * 0.45); return [word.slice(0, n), word.slice(n)]; };

  // ---------- Planner: missed tasks move to today ----------
  // After a week away they don't all land on one day: "perDay" a day, oldest first, and never past the subject's exam.
  function reschedule(tasks, todayISO, { perDay = Infinity, exams = [] } = {}) {
    const load = {}; let later = 0;
    tasks.forEach(t => { if (!t.done && t.day >= todayISO) load[t.day] = (load[t.day] || 0) + 1; });
    const late = tasks.filter(t => !t.done && t.day && t.day < todayISO).sort((a, b) => a.day.localeCompare(b.day)), to = new Map();
    for (const t of late) {
      const end = (exams || []).filter(e => e.subject === t.subject && e.date > todayISO).map(e => addDays(e.date, -1)).sort()[0];
      let day = todayISO; while ((load[day] || 0) >= perDay && (!end || day < end)) day = addDays(day, 1);
      if ((load[day] || 0) >= perDay) day = todayISO; // no room before the exam
      load[day] = (load[day] || 0) + 1; if (day !== todayISO) later++; to.set(t, day);
    }
    return { tasks: tasks.map(t => (to.has(t) ? { ...t, day: to.get(t), moved: (t.moved || 0) + 1 } : t)), moved: late.length, later };
  }

  // ---------- Time blindness: guessed vs real time ----------
  function estimateRatio(log) {
    const xs = log.filter(x => x.est > 0 && x.actual > 0).slice(-20).map(x => Math.min(5, x.actual / x.est)).sort((a, b) => a - b), mid = xs.length >> 1;
    if (!xs.length) return null;
    return +(xs.length % 2 ? xs[mid] : (xs[mid - 1] + xs[mid]) / 2).toFixed(2); // the middle one: a "Done" forgotten overnight must not say 150×
  }

  // ---------- Search notes (BM25, offline) ----------
  const STOP = new Set('the a an and or of to in on for is are was were be by with as at it this that from which what how why when'.split(' '));
  const words = t => String(t).toLowerCase().replace(/[^a-z0-9£%\s-]/g, ' ').split(/\s+/).filter(w => w.length > 1 && !STOP.has(w))
    .map(w => w.replace(/(ing|ed|es|s)$/, '') || w);
  // The same word with a slip in it: 1 wrong, missing, extra or swapped letter in 5 (MiniSearch's rule).
  function closeWord(a, b) {
    const max = Math.round(Math.max(a.length, b.length) * 0.2); if (a === b) return true;
    if (Math.min(a.length, b.length) < 4 || Math.abs(a.length - b.length) > max || /\d/.test(a + b)) return false;
    // Slips hardly ever change the first letter, but opposites do: inflation/deflation, elastic/inelastic, overt/covert.
    if (a[0] !== b[0] && !(a[0] === b[1] && a[1] === b[0]) || ['micro macro', 'hyper hypo', 'inter intra'].some(p => { const [x, y] = p.split(' '); return (a.startsWith(x) && b.startsWith(y)) || (a.startsWith(y) && b.startsWith(x)); })) return false;
    let prev = [], row = Array.from({ length: b.length + 1 }, (_, j) => j);
    for (let i = 1; i <= a.length; i++) {
      const next = [i];
      for (let j = 1; j <= b.length; j++) {
        next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] !== b[j - 1]));
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) next[j] = Math.min(next[j], prev[j - 2] + 1);
      }
      prev = row; row = next;
    }
    return row[b.length] <= max;
  }
  function searchChunks(chunks, query, top = 5) {
    let q = [...new Set(words(query))];
    if (!q.length || !chunks.length) return [];
    const docs = chunks.map(c => words(c.text)), all = new Set(docs.flat());
    // A word that is nowhere in the notes: use the words it is the start of, or a slip of the pen away from.
    q = [...new Set(q.flatMap(t => { if (all.has(t)) return [t]; const l = [...all]; const p = t.length > 2 ? l.filter(w => w.startsWith(t)) : []; return p.length ? p.slice(0, 5) : l.filter(w => closeWord(t, w)).slice(0, 3); }))];
    const avg = docs.reduce((a, d) => a + d.length, 0) / docs.length || 1;
    const df = Object.fromEntries(q.map(t => [t, docs.filter(d => d.includes(t)).length]));
    return chunks.map((c, i) => {
      const d = docs[i];
      const score = q.reduce((a, t) => {
        const f = d.filter(w => w === t).length;
        if (!f) return a;
        const idf = Math.log(1 + (chunks.length - df[t] + 0.5) / (df[t] + 0.5));
        return a + idf * (f * 2.2) / (f + 1.2 * (0.25 + 0.75 * d.length / avg));
      }, 0);
      return { ...c, score };
    }).filter(c => c.score > 0).sort((a, b) => b.score - a.score).slice(0, top);
  }
  // Split long text into ~150-word pieces, keeping the page number.
  function chunkPages(pages, size = 150) {
    const out = [];
    pages.forEach((text, p) => {
      const ws = String(text).split(/\s+/).filter(Boolean);
      for (let i = 0; i < ws.length && (!i || i + 20 < ws.length); i += size) out.push({ page: p + 1, text: ws.slice(i, i + size + 20).join(' ') }); // no last piece that is all in the one before
    });
    return out;
  }
  // Cosine similarity for embedding search.
  const cosine = (a, b) => { let x = 0, y = 0, z = 0; for (let i = 0; i < a.length; i++) { x += a[i] * b[i]; y += a[i] * a[i]; z += b[i] * b[i]; } return x / (Math.sqrt(y * z) || 1); };

  // ---------- Economics diagrams ----------
  // Linear demand P = a - bQ and supply P = c + dQ: equilibrium.
  function equilibrium(a, b, c, d) {
    const q = (a - c) / (b + d);
    return { q: +q.toFixed(2), p: +(a - b * q).toFixed(2) };
  }

  // ---------- Mistake types ----------
  const MISTAKES = { slip: 'Silly slip (I knew it)', gap: "Didn't know it", read: 'Misread the question', time: 'Ran out of time', technique: 'Exam technique (e.g. no evaluation)' };
  function mistakeSummary(list) {
    const c = {};
    list.forEach(m => { c[m.why] = (c[m.why] || 0) + 1; });
    return Object.entries(c).sort((a, b) => b[1] - a[1]);
  }

  // Multiple choice questions got wrong come back: the next day, then 2, 7 and 21 days after that, until each is right.
  // list: [{ id: 'w:' + question id, n: times right since, due }]. Right on the same day proves little: the answer was just shown.
  const wrongId = id => `w:${id}`;
  function noteAnswer(list, id, ok, today) {
    const old = (list || []).find(w => w.id === wrongId(id)), rest = (list || []).filter(w => w !== old);
    if (!ok) return [{ id: wrongId(id), n: 0, due: addDays(today, 1) }, ...rest].slice(0, 400);
    if (!old || old.due > today) return list || [];
    return old.n + 1 > RETEST.length ? rest : [{ ...old, n: old.n + 1, due: addDays(today, RETEST[old.n]) }, ...rest];
  }
  // Questions due again go first, but fill at most a third of the test.
  function wrongFirst(pool, list, today, count) {
    const due = new Map((list || []).filter(w => w.due <= today).map(w => [w.id, w.due]));
    const back = pool.filter(q => due.has(wrongId(q.id))).sort((a, b) => due.get(wrongId(a.id)).localeCompare(due.get(wrongId(b.id)))).slice(0, Math.max(1, Math.floor(count / 3)));
    return [...back, ...pool.filter(q => !back.includes(q))];
  }
  // A test on several topics is a score for each topic with 2 questions or more, so weak topics show up.
  function topicScores(qs, picks) {
    const g = new Map();
    qs.forEach((q, i) => { const t = String(q.topic || '').trim(); if (!t) return; const x = g.get(t.toLowerCase()) || { topic: t, n: 0, right: 0 }; x.n++; if (picks[i] === q.answer) x.right++; g.set(t.toLowerCase(), x); });
    return [...g.values()].filter(x => x.n > 1).map(x => ({ topic: x.topic, n: x.n, pct: Math.round((x.right / x.n) * 100) }));
  }

  // ---------- Command words ----------
  const COMMANDS = [
    ['State', 'Give a short fact. No explanation needed.'], ['Describe', 'Say what something is like or what happens. No reasons.'],
    ['Explain', 'Give reasons: say why or how, using "because" and "so".'], ['Analyse', 'Break it into parts and show the chain of cause and effect.'],
    ['Evaluate', 'Weigh up both sides, then make a judgement with a reason.'], ['Assess', 'Weigh up how important something is, then judge.'],
    ['Compare', 'Say what is the same and what is different about both.'], ['Calculate', 'Work out a number. Show your working and units.'],
    ['Suggest', 'Use what you know to give a sensible idea for a new situation.'], ['Justify', 'Give evidence or reasons to support an answer.'],
    ['Discuss', 'Give points for and against, with detail, then conclude.'], ['Define', 'Give the exact meaning of a word.'],
    ['Identify', 'Pick out the answer from information given.'], ['Outline', 'Give the main points briefly.'],
    ['To what extent', 'Judge how far something is true: argue both sides and conclude.'],
  ];

  // ---------- Edexcel A-level Maths (Pure) textbook chapters ----------
  // Pearson Edexcel A level Mathematics Pure Year 1 and Year 2. Matched by key words, so a question can hit several chapters.
  const PURE = [
    [1, 1, 'Algebraic expressions', /\bsurds?\b|rationali[sz]e|\bindices\b|index laws|\\sqrt\{?\d+\}?\s*[+-]/i],
    [1, 2, 'Quadratics', /quadratic|complet\w* the square|discriminant|b\^2\s*-\s*4ac|x\^4[^.]*x\^2|turning point of/i],
    [1, 3, 'Equations and inequalities', /simultaneous|inequalit|\\(?:leq?|geq?)\b|[≤≥]|regions?\b.*(shade|satisf)/i],
    [1, 4, 'Graphs and transformations', /transformation|translat|stretch|reflect\w* in|y\s*=\s*f\(\s*-?\s*x\s*[+-]|f\(x\)\s*[+-]\s*\d|asymptote|sketch|reciprocal graph|cubic graph/i],
    [1, 5, 'Straight line graphs', /straight line|gradient of the line|y\s*=\s*m\s*x|perpendicular|parallel to the line|mid-?point/i],
    [1, 6, 'Circles', /circle|centre|radius|chord/i],
    [1, 7, 'Algebraic methods', /\bprove\b|factor theorem|algebraic division|divid\w* .*polynomial|proof by (exhaustion|counter|deduction)|counter-?example/i],
    [1, 8, 'The binomial expansion', /binomial|\\binom|\bnCr\b|pascal/i],
    [1, 9, 'Trigonometric ratios', /sine rule|cosine rule|area of (the |a )?triangle|bearing/i],
    [1, 10, 'Trigonometric identities and equations', /identity|sin\^2|cos\^2|\\(?:sin|cos|tan)[^.]*(0\s*\\?le|360|°)/i],
    [1, 11, 'Vectors', /vector|magnitude|\\mathbf|\bi\s*\+\s*\d*\s*j\b|position vector/i],
    [1, 12, 'Differentiation', /differentiat|dy\s*\/\s*dx|\\frac\{dy\}\{dx\}|stationary|first principles|gradient of the curve|tangent|normal to|f'\(/i],
    [1, 13, 'Integration', /integrat|\\int|area under|area between|area of the region/i],
    [1, 14, 'Exponentials and logarithms', /\blog|\\ln|\bln\b|e\^|exponential|logarithm/i],
    [2, 1, 'Algebraic methods', /partial fraction|proof by contradiction|irrational/i],
    [2, 2, 'Functions and graphs', /modulus|\|x|\\left\||composite|inverse function|f\^\{?-1|fg\(|gf\(|domain|range of f/i],
    [2, 3, 'Sequences and series', /arithmetic (sequence|series|progression)|geometric|sum to infinity|\\sum|recurrence|u_\{?n|\bseries\b|nth term/i],
    [2, 4, 'Binomial expansion', /\(1\s*[+-]\s*\d*x\)\^\{?-|\^\{?\\frac|\^\{-|valid for|\|x\|\s*</i],
    [2, 5, 'Radians', /radian|arc length|sector|small angle/i],
    [2, 6, 'Trigonometric functions', /\\?sec\b|\\?cosec|\\?cot\b|arcsin|arccos|arctan/i],
    [2, 7, 'Trigonometry and modelling', /addition formula|double angle|sin\s*\(?2|cos\s*\(?2|R\s*\\?(?:sin|cos)|harmonic form/i],
    [2, 8, 'Parametric equations', /parametric|parameter/i],
    [2, 9, 'Differentiation', /chain rule|product rule|quotient rule|implicit|rates of change|concave|convex|inflection/i],
    [2, 10, 'Numerical methods', /newton|raphson|iteration|change of sign|root lies|x_\{?n\s*\+\s*1/i],
    [2, 11, 'Integration', /by parts|by substitution|differential equation|trapezium rule/i],
    [2, 12, 'Vectors', /three dimensions|3d|\bk\b.*vector|\bi\s*\+\s*\d*\s*j\s*[+-]\s*\d*\s*k/i],
  ];

  // Statistics and Mechanics Year 1 and Year 2, the other two books of the same course.
  const APPLIED = [
    [1, 1, 'Data collection', /\bsampling|\bsample frame|census|stratified|large data set/i],
    [1, 2, 'Measures of location and spread', /standard deviation|variance|interquartile|percentile|\bcoding\b/i],
    [1, 3, 'Representations of data', /histogram|box plot|outlier|cumulative frequency/i],
    [1, 4, 'Correlation', /correlation|regression line|scatter/i],
    [1, 5, 'Probability', /probabilit|venn|tree diagram|mutually exclusive/i],
    [1, 6, 'Statistical distributions', /binomial distribution|discrete random variable|\\sim\s*(\\?\w+\{)?B\b|probability distribution/i],
    [1, 7, 'Hypothesis testing', /hypothes|critical region|significance level/i],
    [1, 8, 'Modelling in mechanics', /modelling assumption|modelled as a particle/i],
    [1, 9, 'Constant acceleration', /suvat|constant acceleration|velocity-time graph|free ?fall|vertically upwards/i],
    [1, 10, 'Forces and motion', /newton's|resultant force|pulley|connected particles|tension/i],
    [1, 11, 'Variable acceleration', /variable acceleration|displacement[^.]*t\^|velocity[^.]*t\^/i],
    [2, 1, 'Regression correlation and hypothesis testing', /product moment|exponential model[^.]*regression|\brho\b/i],
    [2, 2, 'Conditional probability', /conditional probabilit|given that[^.]*probabilit|P\(\w\s*(\||\\mid)/i],
    [2, 3, 'The normal distribution', /normal(ly)? distribut|\\sim\s*(\\?\w+\{)?N\b/i],
    [2, 4, 'Moments', /\bmoments?\b|uniform rod|\btilt/i],
    [2, 5, 'Forces and friction', /friction|rough (inclined )?plane|inclined plane/i],
    [2, 6, 'Projectiles', /projectile|projected (from|with|at)/i],
    [2, 7, 'Applications of forces', /limiting equilibrium|static|ladder|resolving forces/i],
    [2, 8, 'Further kinematics', /\\mathbf\{?i\}?[^.]*(velocity|acceleration|m s)|vectors in kinematics/i],
  ];
  // Every chapter of the A-level Maths books, in book order. label is what the student picks and what a question shows.
  const BOOK = [['Pure', PURE], ['Stats & Mech', APPLIED]].flatMap(([book, list]) => list.map(([y, c, t, re]) => ({ group: `${book} Year ${y}`, y, c, t, re, label: `${book} Year ${y} Ch ${c}: ${t}` })));
  const plain = t => String(t || '').toLowerCase().replace(/\b(and|the)\b/g, ' ').replace(/[^a-z]+/g, ' ').trim();
  // The chapters a typed or picked topic names: a full label is one chapter, a bare title ("Vectors") every chapter called that.
  const bookChapters = text => {
    const one = BOOK.filter(b => b.label.toLowerCase() === String(text || '').trim().toLowerCase());
    return (one.length ? one : BOOK.filter(b => plain(text) === plain(b.t))).map(b => b.label);
  };
  // Does an A-level Maths question stay inside the picked chapters? The AI names every chapter a question needs: all must be picked.
  // Questions with no named chapters (the built-in ones) go by their most likely chapter.
  function inChapters(q, picked) {
    const { list, about } = chapters(q);
    if (!about) return list.length > 0 && list.every(c => picked.includes(c));
    const g = guess(q); return g.some(x => x.score === g[0].score && picked.includes(x.label));
  }

  // Chapters a question touches, most likely first (the chosen topic counts double).
  function guess(q) {
    const text = [q.question, q.case_study, (q.mark_scheme || []).join(' '), q.model_answer, q.why, (q.options || []).join(' ')].filter(Boolean).join(' ');
    const topic = [q.topic, ...(q.topics || [])].join(' ');
    return BOOK.map(b => ({ ...b, score: (b.re.test(text) ? 1 : 0) + (b.re.test(topic) || topic.toLowerCase().includes(b.t.toLowerCase()) ? 2 : 0) }))
      .filter(x => x.score).sort((a, b) => b.score - a.score || a.y - b.y || a.c - b.c);
  }

  // Chapters to show: the ones the AI named, checked against the real list, else a guess from key words (about: true).
  function chapters(q) {
    if (q.subject !== 'Maths' || q.level !== 'alevel') return { list: [...new Set((q.chapters || []).map(c => String(c).trim()).filter(Boolean))].slice(0, 4), about: false };
    const named = (q.chapters || []).map(s => { const m = String(s).match(/(\d)\D+(\d+)/); return m && BOOK.find(b => b.y === +m[1] && b.c === +m[2] && plain(s).includes(plain(b.t))); }).filter(Boolean);
    if (named.length || Array.isArray(q.chapters)) return { list: [...new Set(named.map(b => b.label))].slice(0, 4), about: false };
    return { list: guess(q).slice(0, 3).map(b => b.label), about: true };
  }

  // ---------- What to revise today ----------
  // Retests: a topic scored under 60% comes back 2, 7 and 21 days later. Worked out from the saved scores, so nothing extra is stored.
  const RETEST = [2, 7, 21], WEAK = 60;
  const addDays = (iso, n) => { const d = new Date(iso + 'T12:00'); d.setDate(d.getDate() + n); return d.toLocaleDateString('en-CA'); };
  const daysFrom = (a, b) => Math.round((new Date(b + 'T12:00') - new Date(a + 'T12:00')) / 864e5);
  const topicKey = t => `${t.subject}|${String(t.topic).trim().toLowerCase()}`;
  function byTopic(results) {
    const g = new Map();
    for (const r of results || []) {
      if (!r?.topic || !r.date || r.kind === 'paper' || /^(past paper|mixed|mock exam|multiple choice)$/i.test(r.topic)) continue;
      const k = topicKey(r);
      if (!g.has(k)) g.set(k, { subject: r.subject, topic: String(r.topic).trim(), list: [] });
      g.get(k).list.push(r);
    }
    for (const t of g.values()) t.list.sort((a, b) => a.date.localeCompare(b.date));
    return [...g.values()];
  }
  const lastAvg = t => { const l = t.list.slice(-3); return l.reduce((n, r) => n + r.pct, 0) / l.length; };
  function retests(results) {
    return byTopic(results).map(t => {
      const weak = t.list.findLastIndex(r => r.pct < WEAK); if (weak < 0) return null;
      const start = t.list[weak].date, passed = [...new Set(t.list.slice(weak + 1).map(r => r.date))].filter(d => d > start); // one a day counts
      if (passed.length >= RETEST.length) return null;
      const n = passed.length, gap = RETEST[n] - (n ? RETEST[n - 1] : 0);
      return { subject: t.subject, topic: t.topic, due: addDays(passed.at(-1) || start, gap), step: n + 1 };
    }).filter(Boolean).sort((a, b) => a.due.localeCompare(b.due));
  }
  // 'ready': 3 tries or more on different days, the last 3 at 70% or better on average, tried in the last 30 days, no retest waiting.
  function readiness(results, today) {
    const due = new Map(retests(results).map(r => [topicKey(r), r])), out = {};
    for (const t of byTopic(results)) {
      const avg = lastAvg(t), r = due.get(topicKey(t)), days = new Set(t.list.map(x => x.date)).size, age = daysFrom(t.list.at(-1).date, today), wait = r ? daysFrom(today, r.due) : 0;
      out[topicKey(t)] = avg < WEAK ? { state: 'weak', text: 'Needs work' }
        : r ? { state: 'retest', text: wait <= 0 ? 'Retest now' : `Retest in ${wait} day${wait === 1 ? '' : 's'}` }
          : avg < 70 ? { state: 'nearly', text: 'Nearly there' }
            : t.list.length < 3 || days < 2 ? { state: 'nearly', text: `Good start: try ${Math.max(1, 3 - t.list.length)} more on another day` }
              : age > 30 ? { state: 'nearly', text: 'Check you still know it' } : { state: 'ready', text: 'Ready for the exam' };
    }
    return out;
  }
  // Today's list, most useful first: due flashcards, retests, the weakest topic (subjects with a near exam first), then planned tasks.
  function dayPlan({ results, exams, tasks, due, today, mins = 60 }) {
    const left = s => Math.min(...(exams || []).filter(e => e.subject === s && e.date >= today).map(e => daysFrom(today, e.date)), 999);
    const rush = s => Math.max(0, 30 - left(s)), soon = s => (left(s) < 999 ? ` (exam in ${left(s)} day${left(s) === 1 ? '' : 's'})` : '');
    const out = []; let used = 0;
    const add = (id, kind, text, m, more = {}) => { if (used && used + m > mins) return; used += m; out.push({ id, kind, text, mins: m, done: false, ...more }); };
    if (due) add('cards', 'cards', `Review ${due} flashcard${due === 1 ? '' : 's'}`, Math.min(15, Math.max(3, Math.ceil(due * 0.4))));
    retests(results).filter(r => r.due <= today).sort((a, b) => rush(b.subject) - rush(a.subject)).slice(0, 2)
      .forEach(r => add(`r|${topicKey(r)}`, 'retest', `Retest: ${r.topic}${soon(r.subject)}`, 10, { subject: r.subject, topic: r.topic }));
    const score = t => 100 - lastAvg(t) + rush(t.subject) * 2;
    byTopic(results).filter(t => lastAvg(t) < WEAK && !out.some(o => o.topic && topicKey(o) === topicKey(t)))
      .sort((a, b) => score(b) - score(a)).slice(0, (exams || []).some(e => left(e.subject) <= 14) ? 2 : 1)
      .forEach(t => add(`w|${topicKey(t)}`, 'weak', `Learn: ${t.topic}${soon(t.subject)}`, 20, { subject: t.subject, topic: t.topic }));
    // The student's own plan is never cut to fit the time.
    (tasks || []).filter(t => !t.done && t.day && t.day <= today).forEach(t => out.push({ id: `t|${t.id}`, kind: 'task', text: t.text, mins: 15, done: false, subject: t.subject, task: t.id }));
    return out;
  }
  // Can this backup be opened again, and is everything in it? Returns what it holds, or throws.
  function checkBackup(text, now) {
    const b = JSON.parse(text);
    if (!b?.settings || ![b.tasks, b.decks, b.results].every(Array.isArray)) throw new Error('parts are missing');
    const count = s => ({ decks: s.decks.length, cards: s.decks.reduce((n, d) => n + d.cards.length, 0), tasks: s.tasks.length, scores: s.results.length, notes: (s.notes || []).length });
    const got = count(b), want = now ? count(now) : got;
    for (const k of Object.keys(want)) if (got[k] !== want[k]) throw new Error(`${want[k] - got[k]} ${k} missing`);
    return got;
  }

  // ---------- The app's own sums check: an AI can guess a figure and another AI can agree with it ----------
  const graph = typeof module !== 'undefined' && module.exports ? require('./graph.js') : root.Graph;
  // LaTeX made only of numbers -> its value, or null when it has letters, angles, ±, a list or anything else unsure.
  function numeric(tex) {
    let s = String(tex).replace(/\\(left|right|,|;|!| |displaystyle)/g, '').replace(/\{,\}|(?<=\d),(?=\d{3}(?!\d))/g, '').replace(/\\[dt]frac/g, '\\frac').replace(/[£$]/g, '');
    for (let i = 0; i < 8 && /\\(frac|sqrt)/.test(s); i++) {
      s = s.replace(/\\frac\s*(\d)\s*(\d)/g, '(($1)/($2))').replace(/\\sqrt\s*(\d)/g, 'sqrt($1)')
        .replace(/\\frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g, '(($1)/($2))').replace(/\\sqrt\s*\{([^{}]*)\}/g, 'sqrt($1)').replace(/\^\s*\{([^{}]*)\}/g, '^($1)');
    }
    s = s.replace(/\^\s*\{([^{}]*)\}/g, '^($1)').replace(/\\(times|cdot)/g, '*').replace(/\\div/g, '/').replace(/\\pi/g, 'pi').replace(/\[/g, '(').replace(/\]/g, ')').replace(/\s+/g, '');
    if (!/\d/.test(s) || /[a-z]/i.test(s.replace(/sqrt|pi/g, '')) || /[^\w.+\-*/^()]/.test(s)) return null;
    const f = graph.compileFn(s), v = f ? f(0) : NaN;
    return Number.isFinite(v) ? v : null;
  }
  const decimals = s => (String(s).replace(/\{,\}/g, '').match(/^\s*[-£$]*\s*\d+\.(\d+)\s*$/) || ['', ''])[1].length;
  const phi = z => { // normal distribution, area to the left (error under 0.0000002)
    const t = 1 / (1 + 0.2316419 * Math.abs(z));
    const p = Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI) * t * (0.319381530 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
    return z > 0 ? 1 - p : p;
  };
  const binomial = (n, p, k) => { if (k >= n) return 1; if (p >= 1) return 0; let t = Math.pow(1 - p, n), sum = t; if (k < 0) return 0; for (let i = 1; i <= Math.min(k, n); i++) { t *= (n - i + 1) / i * p / (1 - p); sum += t; } return sum; };
  // The first wrong sum or probability in an answer, or null.
  // shortcut: reads only plain-number steps and P(X ... k) with one distribution in the question; algebra is left to the AI check.
  function wrongSum(q) {
    const answer = [q.model_answer, q.why, ...(Array.isArray(q.mark_scheme) ? q.mark_scheme : [])].filter(Boolean).join('\n'), all = `${q.question || ''}\n${answer}`;
    for (const m of answer.matchAll(/\\\(([\s\S]*?)\\\)/g)) {
      const sides = m[1].split(/=|\\approx|\\simeq/);
      if (/\\(pm|mp|ne|neq|text|circ|sin|cos|tan|sec|cosec|csc|cot|arc\w+|begin|implies|Rightarrow|bmod)|[<>%:;]|\\[lg]e/.test(sides.slice(0, -1).join('='))) continue;
      for (let i = 1; i < sides.length; i++) {
        const right = sides[i].replace(/\\text\s*\{[^}]*\}(\^\{?-?\d\}?)?|\\(dots|ldots|ldotp)|\.\.\.|…/g, ''), a = numeric(sides[i - 1]), b = numeric(right);
        if (a === null || b === null) continue;
        const d = decimals(right), exact = /^[\d\s+\-()]*$/.test(sides[i - 1].replace(/\\(times|cdot)/g, '')) && /^\s*-?\d*[1-9]\s*$/.test(right);
        if (Math.abs(a - b) > (exact ? 1e-9 : Math.max(1.01 * 10 ** -d * (d || /^\s*-?\d+\s*$/.test(right) ? 0.5 : 0), Math.abs(a) * 0.005))) return `${sides[i - 1].trim()} = ${right.trim()}`;
      }
    }
    // Probabilities: only when the question has one distribution, so it is clear which one is meant.
    const tidy = all.replace(/\\left|\\right|\\[,;! ]|\\text\s*\{([^}]*)\}|\\mathrm\s*\{([^}]*)\}/g, '$1$2').replace(/\\leq?(?![a-z])|≤/g, '<=').replace(/\\geq?(?![a-z])|≥/g, '>=');
    const one = re => { const s = new Set([...tidy.matchAll(re)].map(m => `${+m[1]}|${+m[2]}|${m[3] || ''}`)); return s.size === 1 ? [...s][0].split('|') : null; };
    const bi = one(/\bB\s*\(\s*(\d+)\s*,\s*(0?\.\d+)\s*\)/g), no = one(/\bN\s*\(\s*(-?\d+\.?\d*)\s*,\s*(\d+\.?\d*)\s*(\^\s*\{?2)?/g);
    if (!!bi === !!no) return null;
    // Not after a + or -: in "P(X <= 9) - P(X <= 4) = 0.8782 - ..." the figure is not P(X <= 4).
    for (const m of tidy.matchAll(/(?<![-+]\s*)P\s*\(\s*([A-Z])\s*(<=|>=|<|>|=)\s*(-?\d+\.?\d*)\s*\)\s*(?:=|\\approx)\s*(0?\.\d{3,})/g)) {
      if (m[1] === 'Z') continue;
      const k = +m[3], said = +m[4], d = m[4].split('.')[1].length; let v;
      if (bi) { const F = x => binomial(+bi[0], +bi[1], x); v = { '<=': F(k), '<': F(k - 1), '>': 1 - F(k), '>=': 1 - F(k - 1), '=': F(k) - F(k - 1) }[m[2]]; }
      else { const z = (k - no[0]) / (no[2] ? +no[1] : Math.sqrt(no[1])); v = m[2] === '=' ? null : /</.test(m[2]) ? phi(z) : 1 - phi(z); }
      // Normal tables round z to 2 decimal places, so allow a little more there.
      if (v !== null && Math.abs(v - said) > (bi ? 10 ** -d : 0.003)) return `P(${m[1]} ${m[2]} ${m[3]}) = ${m[4]}`;
    }
    // A binomial critical region: each tail is the largest one that stays within the significance level.
    const levels = new Set([...tidy.matchAll(/(\d+\.?\d*)\s*\\?%[\s\\)]*(?:level of )?significance/g)].map(m => +m[1]));
    if (bi && levels.size === 1 && !/as close|closest|nearest/i.test(tidy)) for (const m of tidy.matchAll(/[Cc]ritical region[^.\nP]{0,60}?\bX\s*(<=|>=|<|>)\s*(\d+)(?:[^.\nP\d]{0,25}?\bX\s*(<=|>=|<|>)\s*(\d+))?/g)) {
      const max = [...levels][0] / 100 / (m[3] || /\\neq?(?![a-z])|≠|two-tail/i.test(tidy) ? 2 : 1), F = x => binomial(+bi[0], +bi[1], x);
      for (const [sign, k] of [[m[1], +m[2]], [m[3], +m[4]]]) {
        if (!sign) continue;
        const c = sign === '<' ? k - 1 : sign === '>' ? k + 1 : k, low = sign[0] === '<', tail = x => (low ? F(x) : 1 - F(x - 1));
        if (tail(c) > max || tail(low ? c + 1 : c - 1) <= max) return `critical region X ${sign} ${k}`;
      }
    }
    return null;
  }

  const api = { noteAnswer, wrongFirst, topicScores, closeWord, wrongSum, phi, binomial, retests, readiness, dayPlan, checkBackup, PURE, BOOK, bookChapters, inChapters, chapters, DAY, fsrs, setStart, W, spreadGap, fsrsState, recall, autoFreeze, xp, calibration, predicted, syllables, boldStart, reschedule, estimateRatio, searchChunks, chunkPages, cosine, words, equilibrium, MISTAKES, mistakeSummary, COMMANDS };
  if (typeof module !== 'undefined') module.exports = api; else root.Logic2 = api;
})(typeof window !== 'undefined' ? window : globalThis);
