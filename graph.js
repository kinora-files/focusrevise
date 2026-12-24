// Draws graphs and diagrams for questions (economics diagrams, maths function graphs) as SVG.
// The AI or the question bank describes the graph as data; nothing it sends is run as code.
// Spec: {title, x_label, y_label, x: [min, max], y: [min, max], numbers: bool,
//        lines: [{label, fn: "x^2 - 3x + 2"} | {label, points: [[x, y], ...], curve: bool}, dashed: bool],
//        points: [{x, y, label}]}
(function () {
  // ---------- Safe maths expressions: numbers, x, + - * / ^, brackets, a few functions ----------
  const FUNCS = { sin: Math.sin, cos: Math.cos, tan: Math.tan, sqrt: Math.sqrt, abs: Math.abs, exp: Math.exp, ln: Math.log, log: Math.log10, lg: Math.log10, sec: x => 1 / Math.cos(x), cosec: x => 1 / Math.sin(x), csc: x => 1 / Math.sin(x), cot: x => 1 / Math.tan(x),
    asin: Math.asin, acos: Math.acos, atan: Math.atan, sinh: Math.sinh, cosh: Math.cosh, tanh: Math.tanh, cbrt: Math.cbrt };
  const INVERSE = { sin: Math.asin, cos: Math.acos, tan: Math.atan }, FN = Object.keys(FUNCS).sort((a, b) => b.length - a.length).join('|');
  function compileFn(src) {
    let s = String(src || '').toLowerCase().replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/g, m => '^(' + [...m].map(c => '0123456789-'['⁰¹²³⁴⁵⁶⁷⁸⁹⁻'.indexOf(c)]).join('') + ')').replace(/\\(left|right|,|;|!| )/g, '').replace(/\\(cdot|times)/g, '*').replace(/\\([a-z]+)/g, '$1').replace(/π/g, 'pi');
    for (let n = 0; n < 6; n++) s = s.replace(/\^\{([^{}]*)\}/g, '^($1)').replace(/[dt]?frac\{([^{}]*)\}\{([^{}]*)\}/g, '(($1)/($2))').replace(/sqrt\{([^{}]*)\}/g, 'sqrt($1)');
    s = s.replace(/\s+/g, '').replace(/^(y|[fgh]\(x\))=(?!.*=)/, '').replace(/\*\*/g, '^').replace(/[−–]/g, '-').replace(/[×·]/g, '*').replace(/÷/g, '/').replace(/√(\d+\.?\d*|x|pi)/g, 'sqrt($1)').replace(/√/g, 'sqrt').replace(/arc(sin|cos|tan)/g, 'a$1').replace(/log_\{?(\d+|e)\}?/g, 'log$1:').replace(/log(\d+)(?=\()/g, 'log$1:');
    if (!s || s.length > 120) return null;
    const toks = s.match(new RegExp('log(?:\\d+|e):|\\d+\\.?\\d*|\\.\\d+|' + FN + '|pi|[a-z]|[-+*/^()|]', 'g')); // "xe^x" and "xsin(x)" too
    if (!toks || toks.join('') !== s) return null;
    // |x| : a bar opens where a value can't have ended, and closes where one has.
    let open = 0;
    toks.forEach((k, n) => { if (k !== '|') return; const p = toks[n - 1], ended = p !== undefined && !/^[-+*/^(]$|^log.*:$|^<$/.test(p) && !FUNCS[p]; if (ended && open) { toks[n] = ')'; open--; } else { toks[n] = '<'; open++; } });
    if (open) return null;
    // Implicit multiplication: 3x, 2(x+1), x(x-1), )(, 2sin(x)
    const t = [], starred = new Set(); // starred: a * that was written
    toks.forEach((k, i) => {
      const prev = t[t.length - 1];
      const endsValue = prev && (/^[\d.]/.test(prev) || prev === ')' || prev === 'x' || prev === 'pi' || prev === 'e');
      const startsValue = /^[\d.]/.test(k) || k === '(' || k === '<' || /^[a-z]/.test(k);
      if (endsValue && startsValue) t.push('*');
      if (k === '*') starred.add(t.length);
      t.push(k);
    });
    let i = 0;
    const peek = () => t[i], take = () => t[i++];
    // expr := term (('+'|'-') term)*   term := unary (('*'|'/') unary)*   unary := '-' unary | power   power := atom ('^' unary)?
    function expr() { let f = term(); while (peek() === '+' || peek() === '-') { const op = take(), a = f, b = term(); f = op === '+' ? x => a(x) + b(x) : x => a(x) - b(x); } return f; }
    function term() { let f = unary(); while (peek() === '*' || peek() === '/') { const op = take(), a = f, b = unary(); f = op === '*' ? x => a(x) * b(x) : x => a(x) / b(x); } return f; }
    function unary() { if (peek() === '-') { take(); const a = unary(); return x => -a(x); } if (peek() === '+') { take(); return unary(); } return power(); }
    function power() { const a = atom(); if (peek() === '^') { take(); const b = unary(); return x => Math.pow(a(x), b(x)); } return a; }
    const atom2 = () => { if (peek() === '-') { take(); const a = atom(); return x => -a(x); } return atom(); };
    function atom() {
      const k = take();
      if (k === undefined) throw 0;
      if (/^[\d.]/.test(k)) { const v = Number(k); if (!Number.isFinite(v)) throw 0; return () => v; }
      if (k === 'x') return x => x;
      if (k === 'pi') return () => Math.PI;
      if (k === 'e') return () => Math.E;
      if (k === '(') { const f = expr(); if (take() !== ')') throw 0; return f; }
      if (k === '<') { const f = expr(); if (take() !== ')') throw 0; return x => Math.abs(f(x)); }
      const base = /^log(\d+|e):$/.exec(k), named = base ? (base[1] === 'e' ? Math.log : v => Math.log(v) / Math.log(+base[1])) : Object.hasOwn(FUNCS, k) ? FUNCS[k] : null;
      if (named) {
        // sin²(x) is (sin x)², but sin⁻¹(x) is the inverse, not 1/sin x.
        let fn = named, p = null;
        if (peek() === '^') { take(); p = atom2(); if (p(0) === -1 && p(9) === -1) { if (!INVERSE[k]) throw 0; fn = INVERSE[k]; p = null; } }
        if (peek() === '*') take(); // put in by the rule above: sin^2 x
        let a;
        if (peek() === '(' || peek() === '<') a = atom();
        else { // "sin 2x": the numbers and letters straight after it
          if (!/^[\d.]|^(x|pi|e)$/.test(peek() ?? '')) throw 0;
          a = power(); while (peek() === '*' && /^(x|pi|e)$/.test(t[i + 1] ?? '') && !starred.has(i)) { take(); const l = a, r = power(); a = x => l(x) * r(x); }
        }
        return p ? x => Math.pow(fn(a(x)), p(x)) : x => fn(a(x));
      }
      throw 0;
    }
    try { const f = expr(); return i === t.length ? f : null; } catch { return null; }
  }

  // ---------- Check a spec from the AI: numbers must be numbers, sizes capped ----------
  const num = v => (typeof v === 'number' || (typeof v === 'string' && v.trim() !== '')) && Number.isFinite(Number(v)) ? Number(v) : null;
  const txt = (v, n = 40) => (typeof v === 'string' ? v.trim().slice(0, n) : '');
  function clean(g) {
    if (!g || typeof g !== 'object') return null;
    const range = (r, d) => { const a = num(r?.[0]), b = num(r?.[1]); return a !== null && b !== null && b > a ? [a, b] : d; };
    const lines = (Array.isArray(g.lines) ? g.lines : []).slice(0, 6).map(l => {
      const base = { label: txt(l?.label, 30), dashed: !!l?.dashed };
      if (l?.fn) { const f = compileFn(l.fn) || compileFn(String(l.fn).replace(/(?<![a-z])[tqpnr](?![a-z])/gi, 'x')); return f ? { ...base, fn: f } : null; }
      const pts = (Array.isArray(l?.points) ? l.points : []).slice(0, 40).map(p => [num(p?.[0]), num(p?.[1])]).filter(p => p[0] !== null && p[1] !== null);
      return pts.length >= 2 ? { ...base, points: pts, curve: !!l.curve } : null;
    }).filter(Boolean);
    const points = (Array.isArray(g.points) ? g.points : []).slice(0, 12).map(p => ({ x: num(p?.x), y: num(p?.y), label: txt(p?.label, 20) })).filter(p => p.x !== null && p.y !== null);
    if (!lines.length && !points.length) return null;
    // No range given: fit the data with a margin.
    const xs = [...lines.flatMap(l => l.points?.map(p => p[0]) || []), ...points.map(p => p.x)];
    const ys = [...lines.flatMap(l => l.points?.map(p => p[1]) || []), ...points.map(p => p.y)];
    const fit = (v, d) => { if (!v.length) return d; const lo = Math.min(0, ...v) * 1.15, hi = Math.max(0, ...v) * 1.15; return [lo, hi || (lo ? 0 : 10)]; }; // all below zero: the axis is the top
    return { title: txt(g.title, 80), xLabel: txt(g.x_label), yLabel: txt(g.y_label), numbers: g.numbers !== false,
      x: range(g.x, fit(xs, [-5, 5])), y: range(g.y, fit(ys, [-5, 5])), lines, points };
  }

  // A "nice" tick step: 1, 2 or 5 times a power of ten, about 6 ticks across.
  function step(span) {
    const raw = span / 6, p = Math.pow(10, Math.floor(Math.log10(raw))), m = raw / p;
    return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p;
  }
  // Labels: x^2 -> x², then make safe for SVG.
  const SUP = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻', 'n': 'ⁿ', 'x': 'ˣ' };
  const pretty = t => String(t).replace(/\^\(?(-?[0-9nx]+)\)?/g, (m, p) => [...p].map(c => SUP[c]).join('')).replace(/\*/g, '×');
  const esc = s => pretty(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const fmt = v => String(Math.round(v * 1000) / 1000);
  const COLOURS = ['#1f6fb2', '#c0392b', '#2e7d32', '#8e44ad', '#b9770e', '#555'];
  const DASH = ['', '8 5', '2 4', '10 4 2 4', '', '8 5'];

  // Economics diagrams: does every labelled point sit level (in x) with a place where two lines cross? The AI sometimes puts
  // "Q1" beside the crossing, which teaches the wrong thing. One line, or lines that never cross (two PPFs), can't be judged: true.
  function pointsFit(spec) {
    const g = clean(spec); if (!g) return false;
    if (g.numbers) return true;
    const [x0, x1] = g.x, N = 400, xs = Array.from({ length: N + 1 }, (_, i) => x0 + (x1 - x0) * i / N), cross = [];
    const yAt = (l, x) => {
      if (l.fn) return l.fn(x);
      for (let i = 1; i < l.points.length; i++) { const [a, b] = [l.points[i - 1], l.points[i]], lo = Math.min(a[0], b[0]), hi = Math.max(a[0], b[0]); if (hi > lo && x >= lo && x <= hi) return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); }
      return NaN;
    };
    const upright = l => !l.fn && l.points.every(p => Math.abs(p[0] - l.points[0][0]) < 1e-9);
    g.lines.forEach((l, i) => { if (upright(l)) { cross.push(l.points[0][0]); return; } g.lines.slice(i + 1).filter(o => !upright(o)).forEach(o => { for (let k = 0; k < N; k++) { const a = yAt(l, xs[k]) - yAt(o, xs[k]), b = yAt(l, xs[k + 1]) - yAt(o, xs[k + 1]); if (Number.isFinite(a) && Number.isFinite(b) && (a === 0) !== (b === 0) || a * b < 0) cross.push(xs[k]); } }); });
    return !cross.length || g.points.every(p => cross.some(c => Math.abs(c - p.x) <= (x1 - x0) * 0.03));
  }
  // Smooth curve through points (Catmull-Rom as cubic Béziers).
  function smooth(p) {
    let d = `M${p[0][0]},${p[0][1]}`;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], e = p[i + 2] || c;
      d += ` C${b[0] + (c[0] - a[0]) / 6},${b[1] + (c[1] - a[1]) / 6} ${c[0] - (e[0] - b[0]) / 6},${c[1] - (e[1] - b[1]) / 6} ${c[0]},${c[1]}`;
    }
    return d;
  }

  let uid = 0;
  // A long title goes on two lines, split at the space nearest the middle: on one line its ends were cut off.
  function titleLines(t) {
    if (!t) return [];
    const mid = t.length / 2, at = [...t.matchAll(/ /g)].map(m => m.index).sort((a, b) => Math.abs(a - mid) - Math.abs(b - mid))[0];
    return t.length > 48 && at ? [t.slice(0, at), t.slice(at + 1)] : [t];
  }
  function svg(spec) {
    const g = clean(spec);
    if (!g) return '';
    const id = 'g' + (++uid);
    const W = 560, H = 360, L = 56, R = 96, T = g.title ? 52 : 28, B = 52;
    const [x0, x1] = g.x, [y0, y1] = g.y;
    const X = x => L + (x - x0) / (x1 - x0) * (W - L - R), Y = y => H - B - (y - y0) / (y1 - y0) * (H - T - B);
    const out = [];
    // Axes sit on zero when zero is in range (maths graphs), otherwise on the edge (economics diagrams).
    const ax = y0 <= 0 && y1 >= 0 ? Y(0) : Y(y0), ay = x0 <= 0 && x1 >= 0 ? X(0) : X(x0);
    if (g.numbers) {
      const sx = step(x1 - x0), sy = step(y1 - y0);
      for (let v = Math.ceil(x0 / sx) * sx; v <= x1 + 1e-9; v += sx) {
        out.push(`<line x1="${X(v)}" y1="${T}" x2="${X(v)}" y2="${H - B}" stroke="currentColor" stroke-opacity=".12"/>`);
        if (Math.abs(v) > 1e-9 || ay !== X(0)) out.push(`<text x="${X(v)}" y="${ax + 16}" text-anchor="middle" font-size="12">${fmt(v)}</text>`);
      }
      for (let v = Math.ceil(y0 / sy) * sy; v <= y1 + 1e-9; v += sy) {
        out.push(`<line x1="${L}" y1="${Y(v)}" x2="${W - R}" y2="${Y(v)}" stroke="currentColor" stroke-opacity=".12"/>`);
        if (Math.abs(v) > 1e-9 || ax !== Y(0)) out.push(`<text x="${ay - 6}" y="${Y(v) + 4}" text-anchor="end" font-size="12">${fmt(v)}</text>`);
      }
    }
    out.push(`<line x1="${L}" y1="${ax}" x2="${W - R + 10}" y2="${ax}" stroke="currentColor" stroke-width="1.5" marker-end="url(#${id}a)"/>`);
    out.push(`<line x1="${ay}" y1="${H - B}" x2="${ay}" y2="${T - 6}" stroke="currentColor" stroke-width="1.5" marker-end="url(#${id}a)"/>`);
    out.push(`<text x="${W - R + 10}" y="${ax + (g.numbers ? 34 : 20)}" text-anchor="end" font-size="13">${esc(g.xLabel || 'x')}</text>`);
    out.push(`<text x="${ay + 8}" y="${T - 8}" font-size="13">${esc(g.yLabel || 'y')}</text>`);
    g.lines.forEach((l, k) => {
      const c = COLOURS[k % 6], dash = l.dashed ? '6 4' : DASH[k % 6];
      let d, end;
      if (l.fn) {
        // Sample the function; break the line where it is undefined or shoots off the graph.
        const segs = [];
        let cur = [];
        for (let s = 0; s <= 240; s++) {
          const x = x0 + (x1 - x0) * s / 240, y = l.fn(x);
          if (Number.isFinite(y) && y > y0 - (y1 - y0) && y < y1 + (y1 - y0)) cur.push([X(x), Y(y)]);
          else if (cur.length) { segs.push(cur); cur = []; }
        }
        if (cur.length) segs.push(cur);
        d = segs.filter(s => s.length > 1).map(s => 'M' + s.map(p => p.join(',')).join(' L')).join(' ');
        const inside = segs.flat().filter(p => p[1] >= T && p[1] <= H - B);
        end = inside[inside.length - 1];
      } else {
        const p = l.points.map(([x, y]) => [X(x), Y(y)]);
        d = l.curve && p.length > 2 ? smooth(p) : 'M' + p.map(q => q.join(',')).join(' L');
        // A curve is named at its end (cost curves cross in the middle), or part way along if it ends on an axis (PPF) or where another line ends (Lorenz).
        const last = p[p.length - 1], shared = g.lines.some((o, j) => { const q = j !== k && o.points?.[o.points.length - 1]; return q && Math.hypot(X(q[0]) - last[0], Y(q[1]) - last[1]) < 24; });
        end = l.curve && p.length > 2 && (shared || last[1] > H - B - 14) ? p[Math.floor((p.length - 1) * 0.7)] : last;
      }
      if (!d) return;
      out.push(`<path d="${d}" fill="none" stroke="${c}" stroke-width="2.5" ${dash ? `stroke-dasharray="${dash}"` : ''} clip-path="url(#${id}p)"/>`);
      // Label beside the line; if it would run off the right edge, put it on the left instead.
      const left = l.label && end && end[0] + 12 + pretty(l.label).length * 10 > W;
      if (l.label && end) out.push(`<text x="${left ? end[0] - 10 : end[0] + 8}" y="${Math.max(T + 10, Math.min(end[1] + (left ? 18 : -8), H - B - 6))}" ${left ? 'text-anchor="end" ' : ''}font-size="13" font-weight="bold" fill="${c}">${esc(l.label)}</text>`);
    });
    g.points.forEach(p => {
      const px = X(p.x), py = Y(p.y);
      if (!g.numbers) out.push(`<path d="M${ay},${py} H${px} V${ax}" fill="none" stroke="currentColor" stroke-opacity=".5" stroke-dasharray="3 3"/>`);
      out.push(`<circle cx="${px}" cy="${py}" r="4" fill="currentColor"/>`);
      if (p.label) out.push(`<text x="${px + 7}" y="${py - 7}" font-size="13" font-weight="bold">${esc(p.label)}</text>`);
    });
    const desc = [g.title, g.yLabel && g.xLabel ? `${g.yLabel} against ${g.xLabel}` : '', ...g.lines.map(l => l.label), ...g.points.map(p => p.label)].filter(Boolean).join(', ');
    return `<svg class="graph" viewBox="0 0 ${W} ${H}" role="img" aria-label="Graph: ${esc(desc)}" xmlns="http://www.w3.org/2000/svg">
<defs><marker id="${id}a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="currentColor"/></marker>
<clipPath id="${id}p"><rect x="${L}" y="${T}" width="${W - L - R}" height="${H - T - B}"/></clipPath></defs>
${titleLines(g.title).map((t, i, all) => `<text x="${W / 2}" y="${all.length > 1 ? 15 + i * 18 : 20}" text-anchor="middle" font-size="14" font-weight="bold">${esc(t)}</text>`).join('')}
${out.join('\n')}</svg>`;
  }

  // ---------- Triangles: drawn from the question's own words, so the picture can never disagree with the text ----------
  // Reads "In triangle ABC, AB = 8 cm, AC = 5√3 cm and angle BAC = 30°". Anything it is not sure of: null, no picture.
  function plainMaths(t) {
    return String(t || '').replace(/\\+(?=\s*\n)/g, '').replace(/\\(?:overrightarrow|overline|vec|mathbf)\s*\{[^}]*\}/g, ' VECTOR ')
      .replace(/([A-Z])\s*\\(?:wide)?hat\s*\{?\s*([A-Z])\s*\}?\s*([A-Z])/g, ' angle $1$2$3').replace(/\\(?:measured)?angle\b|∠/g, ' angle ').replace(/\\triangle\b|△/g, ' triangle ')
      .replace(/\^\s*\{?\s*\\circ\s*\}?|\\degree\b|\s*\bdegrees\b/g, '°').replace(/\\d?frac\s*\{([^{}]+)\}\s*\{([^{}]+)\}/g, '($1)/($2)').replace(/\\sqrt\s*\{([^{}]+)\}/g, '√$1').replace(/\\sqrt\s*(\d)/g, '√$1')
      .replace(/\\(?:var)?theta\b/g, 'θ').replace(/\\alpha\b/g, 'α').replace(/\\pi\b/g, 'π').replace(/\b(?:Angle|Triangle|Sector|Rectangle|Square|Semicircle)\b/g, w => w.toLowerCase()).replace(/\bmeters?\b/g, 'metres').replace(/\\pounds\b/g, '£')
      .replace(/\\(?:text|mathrm|textrm)\s*\{([^{}]*)\}/g, ' $1 ').replace(/\\[()\[\],;:! ]|\\(?:left|right|quad)\b|[{}$*]/g, ' ').replace(/[−–]/g, '-').replace(/[ \t]+/g, ' ');
  }
  const ROOT = v => v.replace(/√\s*(\d+(?:\.\d+)?)/g, 'sqrt($1)').replace(/π/g, 'pi');
  // Only what is given before the first thing asked: later parts may change the shape or state an answer.
  const givenPart = plain => plain.split(/(?:^|[.?!\n,;]\s*)(?=\(a\)|(?:and |then )?(?:show|prove|find|work out|calculate|determine|write|state|explain|what|which|how|given instead|hence)\b)/i)[0];
  const askedFirst = plain => (plain.match(/^\s*(?:work out|find|calculate)\b[^.?\n]*(?:\.\d[^.?\n]*)*/i) || [''])[0];
  const END = /^\s*(?:[,.;:)\n]|$|and\b|with\b|where\b|but\b)/;
  const VALUE = /^\s*((?:\(?[\d.]*\s*(?:√\d+|[πθα]|[a-z](?![a-z]))?\)?)(?:\s*[-+/]\s*\(?[\d.]*(?:√\d+|[πθα]|[a-z](?![a-z]))?\)?)*)\s*(°|(?:radians?|rad|mm|cm|km|m|units?|metres|miles)(?![\w²³^]))?/;
  function readValue(s, end = END) {
    const m = s.match(VALUE), v = m && m[1].trim().replace(/\.$/, ''), dot = m && /\.$/.test(m[1].trim());
    return v && /[\da-zπθα]/.test(v) && end.test((dot ? '.' : '') + s.slice(m[0].length)) ? { v, unit: m[2] || '', length: m[0].length - (dot ? 1 : 0) } : null;
  }
  const knownValue = v => { if (/[a-zθα]/.test(v)) return null; const f = compileFn(ROOT(v)), n = f && f(0); return Number.isFinite(n) && n > 0 ? n : null; };
  const tidyLabel = v => v.replace(/\s+/g, ' ').replace(/\((\d*[√π]?\d*)\)/g, '$1');
  const italic = v => esc(v).replace(/(^|[^a-z])([a-zθα])(?![a-z])/g, (m, p, c, at, all) => (p === ' ' && c === 'm' && at + m.length === all.length ? m : `${p}<tspan font-style="italic">${c}</tspan>`)); // not the m of metres
  function readTriangle(text) {
    const stem = givenPart(plainMaths(text));
    const names = new Set([...stem.matchAll(/triangles? ([A-Z]{3})\b/gi)].map(m => m[1]).filter(n => /^[A-Z]{3}$/.test(n)).map(n => [...n].sort().join('')));
    if (names.size !== 1 || /VECTOR|\\|\b(similar|congruent|circle|semicircle|rectangle|square|cone|cuboid|sector|prism|pyramid|tetrahedron|quadrilateral|parallelogram|trapezium|rhombus|bearing|midpoint)\b/i.test(stem)) return null;
    const P = [...names][0], first = stem.match(/triangles? ([A-Z]{3})\b/i)[1], V = [...first];
    if (new Set(V).size !== 3 || [...stem.matchAll(/\b[A-Z]{2,4}\b|\bpoints? [A-Z]\b/g)].some(m => [...m[0].replace(/^points? /, '')].some(c => !P.includes(c)))) return null;
    const sides = {}, angles = {}, same = [], key = s => [...s].sort().join('');
    for (const m of stem.matchAll(/(\bangle )?\b([A-Z]{1,3})\s*(?:=|\bis\b|\bhas length\b)\s*/g)) {
      const name = m[2], rest = stem.slice(m.index + m[0].length), angle = name.length === 3 || !!m[1];
      if (name.length === 3 && !m[1] && !m[0].includes('=')) continue; // "triangle ABC is right-angled", "the area of ABC is"
      if (angle ? name.length === 2 : name.length !== 2) return null;
      const eq = !angle && rest.match(/^([A-Z]{2})\b/);
      if (eq) { if (key(eq[1]) !== key(name)) same.push([key(name), key(eq[1])]); continue; }
      if (angle && /^(an? )?(acute|obtuse)\b/.test(rest)) continue;
      const r = readValue(rest); if (!r) return null;
      const at = angle ? (name.length === 3 ? name[1] : name) : key(name), n = knownValue(r.v);
      const rad = /^rad/.test(r.unit); if (angle ? r.unit && r.unit !== '°' && !rad : rad || r.unit === '°') return null;
      if (angle && !r.unit && n !== null) return null; // degrees or radians?
      if (n === null && !/[a-zθα]/.test(r.v)) return null;
      (angle ? angles : sides)[at] = { n: rad && n !== null ? n * 180 / Math.PI : n, label: tidyLabel(r.v) + (angle ? (rad ? (n === null ? '' : ' rad') : r.unit) : r.unit ? ' ' + r.unit : '') };
    }
    for (const m of stem.matchAll(/right[- ]angled? (?:is )?at ([A-Z])\b/gi)) angles[m[1]] = { n: 90, label: '90°' };
    if (/right[- ]angle/i.test(stem) && !Object.values(angles).some(a => a.n === 90)) return null;
    for (const [a, b] of [...same, ...same.map(x => [x[1], x[0]])]) if (sides[b] && !sides[a]) sides[a] = { n: sides[b].n, label: sides[b].label };
    if (Object.keys(sides).length + Object.keys(angles).length < 2) return null;
    return { V, sides, angles, same, obtuse: /\bobtuse\b/i.test(stem), acute: /\bacute\b/i.test(stem) };
  }
  // The three side lengths, each opposite its corner. Worked out where the text fixes them; else a plain triangle with the known angles.
  function solveTriangle({ V, sides, angles, same, obtuse, acute }) {
    const opp = i => V.filter((_, j) => j !== i).sort().join(''), R = Math.PI / 180;
    let s = V.map((_, i) => sides[opp(i)]?.n ?? null), A = V.map(v => angles[v]?.n ?? null);
    if (same.length && s.every(x => x === null)) s = V.map((_, i) => (same.some(e => e.includes(opp(i))) ? 1 : null));
    const given = [...s], want = [...A], count = x => x.filter(v => v !== null).length;
    if (A.some(a => a !== null && a >= 180)) return null;
    if (count(A) === 2) { const k = A.indexOf(null); A[k] = 180 - A[(k + 1) % 3] - A[(k + 2) % 3]; if (A[k] <= 0) return null; }
    const fromAngles = () => { const i = s.findIndex(x => x !== null), k = i < 0 ? 1 : s[i] / Math.sin(A[i] * R); return A.map(a => k * Math.sin(a * R)); };
    let out;
    if (count(s) === 3) out = [...s];
    else if (count(A) === 3) out = fromAngles();
    else if (count(s) === 2) {
      const k = s.indexOf(null), i = (k + 1) % 3, j = (k + 2) % 3;
      if (count(A) === 0) A[k] = 65; // only two lengths: any angle will do
      if (A[k] !== null) out = s.map((x, n) => (n === k ? Math.sqrt(s[i] ** 2 + s[j] ** 2 - 2 * s[i] * s[j] * Math.cos(A[k] * R)) : x));
      else if (A[i] !== null || A[j] !== null) {
        const p = A[i] !== null ? i : j, q = p === i ? j : i, sin = s[q] * Math.sin(A[p] * R) / s[p]; // sine rule
        if (sin > 1 + 1e-6) return null;
        let B = Math.asin(Math.min(1, sin)) / R;
        if (s[p] < s[q] && sin < 1 - 1e-6) { if (obtuse === acute) return null; if (obtuse && A[p] < 90) B = 180 - B; } // two triangles fit: the text must say which
        A[q] = B; A[k] = 180 - A[p] - B; if (A[k] <= 0) return null;
        out = fromAngles();
      }
    }
    if (!out) { // not enough to fix it (unknown lengths such as x): a plain shape
      const known = A.findIndex(a => a !== null), free = 180 - (known < 0 ? 0 : A[known]); let n = 0;
      const split = known < 0 ? [65, 50, 65] : [0.56, 0.44];
      A = A.map(a => (a !== null ? a : known < 0 ? split[n++] : free * split[n++]));
      out = A.map(a => Math.sin(a * R));
      given.fill(null);
    }
    const [a, b, c] = out, big = Math.max(a, b, c);
    if (!(a + b + c - 2 * big > big * 0.01)) return null;
    const ang = [[b, c, a], [a, c, b], [a, b, c]].map(([x, y, z]) => Math.acos((x * x + y * y - z * z) / (2 * x * y)) / R);
    // Everything stated must fit, and a sliver can't be labelled.
    if (Math.min(...ang) < 10 || given.some((g, i) => g !== null && Math.abs(out[i] / g - 1) > 0.03) || want.some((w, i) => w !== null && Math.abs(ang[i] - w) > 1.5)) return null;
    return { s: out, ang };
  }
  function triangle(text) {
    const t = readTriangle(text), r = t && solveTriangle(t);
    if (!r) return '';
    const { V, sides, angles } = t, { s, ang } = r, W = 560, M = 64, TOP = 34, H0 = 230;
    // The longest side lies flat at the bottom.
    const k = s.indexOf(Math.max(...s)), i = (k + 1) % 3, j = (k + 2) % 3, base = s[k], x = s[j] * Math.cos(ang[i] * Math.PI / 180), h = s[j] * Math.sin(ang[i] * Math.PI / 180);
    const f = Math.min((W - 2 * M - 60) / base, H0 / h), left = (W - base * f) / 2, bottom = TOP + h * f, H = Math.round(bottom + 62), at = [];
    at[i] = [left, bottom]; at[j] = [left + base * f, bottom]; at[k] = [left + x * f, TOP];
    const mid = [0, 1].map(d => (at[0][d] + at[1][d] + at[2][d]) / 3), n1 = v => v.toFixed(1), unit = (p, q) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; };
    const out = [`<path d="M${at.map(p => p.map(n1).join(',')).join(' L')} Z" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/>`];
    V.forEach((v, n) => {
      const p = at[n], a = at[(n + 1) % 3], b = at[(n + 2) % 3], o = unit(mid, p), u = unit(p, a), w = unit(p, b);
      out.push(`<text x="${n1(p[0] + o[0] * 18)}" y="${n1(p[1] + o[1] * 18 + 6)}" text-anchor="middle" font-size="18" font-style="italic" font-weight="bold">${esc(v)}</text>`);
      if (angles[v]) {
        const room = Math.min(Math.hypot(a[0] - p[0], a[1] - p[1]), Math.hypot(b[0] - p[0], b[1] - p[1])), q = Math.min(angles[v].n === 90 ? 16 : 30, room * 0.3), c = unit([0, 0], [u[0] + w[0], u[1] + w[1]]);
        const P1 = [p[0] + u[0] * q, p[1] + u[1] * q], P2 = [p[0] + w[0] * q, p[1] + w[1] * q];
        out.push(angles[v].n === 90 ? `<path d="M${P1.map(n1)} L${n1(P1[0] + w[0] * q)},${n1(P1[1] + w[1] * q)} L${P2.map(n1)}" fill="none" stroke="currentColor" stroke-width="1.5"/>`
          : `<path d="M${P1.map(n1)} A${n1(q)},${n1(q)} 0 0 ${u[0] * w[1] - u[1] * w[0] > 0 ? 1 : 0} ${P2.map(n1)}" fill="none" stroke="currentColor" stroke-width="1.5"/>`);
        // Far enough from a narrow corner for the words to fit between the sides.
        const far = Math.max(q + 16, (8 + angles[v].label.length * 3) / Math.sin(ang[n] * Math.PI / 360));
        if (angles[v].n !== 90) out.push(`<text x="${n1(p[0] + c[0] * far)}" y="${n1(p[1] + c[1] * far + 5)}" text-anchor="middle" font-size="15">${italic(angles[v].label)}</text>`);
      }
      const side = sides[[V[(n + 1) % 3], V[(n + 2) % 3]].sort().join('')];
      if (side) {
        const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], l = Math.hypot(b[0] - a[0], b[1] - a[1]); let g = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l];
        if (g[0] * (p[0] - m[0]) + g[1] * (p[1] - m[1]) > 0) g = [-g[0], -g[1]]; // away from the opposite corner
        out.push(`<text x="${n1(m[0] + g[0] * 12)}" y="${n1(m[1] + g[1] * 16 + 5)}" text-anchor="${g[0] > 0.3 ? 'start' : g[0] < -0.3 ? 'end' : 'middle'}" font-size="15">${italic(side.label)}</text>`);
      }
    });
    const names = V.join(''), said = [...Object.entries(sides).map(([s1, v]) => `${s1} = ${v.label}`), ...Object.entries(angles).map(([a1, v]) => `angle ${a1} = ${v.label}`)].join(', ');
    return `<svg class="graph" viewBox="0 0 ${W} ${H}" role="img" aria-label="Triangle ${esc(names)}: ${esc(said)}. Not drawn accurately." xmlns="http://www.w3.org/2000/svg">
${out.join('\n')}
<text x="${W - 12}" y="${H - 10}" text-anchor="end" font-size="12">Not drawn accurately</text></svg>`;
  }

  // ---------- Sectors and circles: same rule as triangles, drawn only from what the question says, and only when all of it is understood ----------
  const svgBox = (H, kind, said, out) => `<svg class="graph" viewBox="0 0 560 ${H}" role="img" aria-label="${esc(kind)}: ${esc(said)}. Not drawn accurately." xmlns="http://www.w3.org/2000/svg">
${out.join('\n')}
<text x="548" y="${H - 10}" text-anchor="end" font-size="12">Not drawn accurately</text></svg>`;
  const at1 = v => v.toFixed(1), DEG = Math.PI / 180, pen = w => `fill="none" stroke="currentColor" stroke-width="${w}" stroke-linejoin="round"`;
  const word = (x, y, t, anchor = 'middle') => `<text x="${at1(x)}" y="${at1(y + 5)}" text-anchor="${anchor}" font-size="15">${italic(t)}</text>`;
  const nameAt = (x, y, t) => `<text x="${at1(x)}" y="${at1(y + 6)}" text-anchor="middle" font-size="18" font-style="italic" font-weight="bold">${esc(t)}</text>`;
  const anchorFor = x => (x > 0.3 ? 'start' : x < -0.3 ? 'end' : 'middle');
  const AFTER = /^\s*(?:[,.;:)\n]|$|(?:and|with|where|but|has|is|at|which|contains|subtends|lies?|by|long|high|tall|wide|each|such|from|are|attached|joined|fixed|so|that|on)\b)/;
  // "angle of 1.2 radians", "radius is r cm": the value after a match, or null when it can't be read. Angles come back in degrees.
  function valueAfter(s, m, angle) {
    const from = m.index + m[0].length, r = readValue(s.slice(from), AFTER);
    if (!r) return null;
    const saysRad = /^rad/.test(r.unit), n = knownValue(r.v);
    if (angle ? r.unit && r.unit !== '°' && !saysRad : saysRad || r.unit === '°') return null;
    if (n === null && !/[a-zθα]/.test(r.v)) return null;
    const rad = saysRad || (!!angle && !r.unit && n !== null);
    if (rad && n > 2 * Math.PI) return null;
    return { v: r.v, n: n !== null && rad ? n / DEG : n, rad, end: from + r.length, label: tidyLabel(r.v) + (rad ? (n === null ? '' : ' rad') : angle ? r.unit : r.unit ? ' ' + r.unit : '') };
  }

  const towards = (p, q) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; };
  // The mark and words in the corner p–v–q; a right angle gets its little square.
  function corner(p, v, q, label, r = 28) {
    const u = towards(v, p), w = towards(v, q), mid = towards([0, 0], [u[0] + w[0], u[1] + w[1]]), half = Math.acos(Math.max(-1, Math.min(1, u[0] * w[0] + u[1] * w[1]))) / 2, go = (d, l) => [v[0] + d[0] * l, v[1] + d[1] * l].map(at1);
    if (label === '90°') return [`<path d="M${go(u, 14)} L${at1(v[0] + (u[0] + w[0]) * 14)},${at1(v[1] + (u[1] + w[1]) * 14)} L${go(w, 14)}" ${pen(1.5)}/>`];
    const far = Math.max(r + 15, (9 + label.length * 3.5) / Math.sin(Math.max(0.1, half)));
    return [`<path d="M${go(u, r)} A${r},${r} 0 0 ${u[0] * w[1] - u[1] * w[0] > 0 ? 1 : 0} ${go(w, r)}" ${pen(1.5)}/>`, word(v[0] + mid[0] * far, v[1] + mid[1] * far, label)];
  }
  const ANGLE_IS = /\bangle\b(?:\s+[A-Z]{3}\b)?(?:\s+(?:at the centre|at [A-Z]\b|of the sector))*\s*(?:of|is|=)?\s*(?=[\d.(πθαa-z])/g;
  const RADIUS_IS = /\bradius(?:\s+of the (?:circle|sector))?\s*(?:of|is|=)?\s*/g;
  function sector(stem, text) {
    if (/\b(sectors|consists?|joined|attached|removed|made up|formed by|two|semicircle|tangent|midpoint|perpendicular|parallel|cone|major|reflex|shaded)\b/i.test(stem)) return '';
    const named = stem.match(/\bsector\s+([A-Z]{3})\b/) || stem.match(/\b([A-Z]{3})\s+is\s+(?:a|the)\s+(?:minor )?sector\b/), ang3 = stem.match(/\bangle\s+([A-Z]{3})\b/);
    const O = stem.match(/\bcentre\s+(?:at\s+)?([A-Z])\b/)?.[1] || stem.match(/\b([A-Z]) is the centre\b/)?.[1] || ang3?.[1][1] || (named?.[1].includes('O') ? 'O' : '');
    const all = named?.[1] || ang3?.[1] || '', ends = [...all].filter(c => c !== O);
    if (all && (!O || ends.length !== 2 || (ang3 && (ang3[1][1] !== O || [...ang3[1]].some(c => !all.includes(c)))))) return '';
    // Any other letter (a point C on OB, say) is something this picture would leave out.
    const article = m => m[0] === 'A' && /^ [a-z]/.test(stem.slice(m.index + 1)) && !/points? $/.test(stem.slice(0, m.index));
    if ([...stem.matchAll(/\b[A-Z]{1,4}\b/g)].some(m => !article(m) && [...m[0]].some(c => c !== O && !ends.includes(c)))) return '';
    // undefined: not mentioned; null: mentioned but not clear
    const one = (re, angle) => { const ms = [...stem.matchAll(re)]; return ms.length ? (ms.length > 1 ? null : valueAfter(stem, ms[0], angle)) : undefined; };
    let radius = one(RADIUS_IS), chord;
    const angle = one(ANGLE_IS, true), arc = one(/\barc(?:\s+[A-Z]{2})?\s*(?:has length|(?:is )?of length|length)?\s*(?:of|is|=)?\s*(?=[\d(πa-z])/g);
    if (radius === null || angle === null || (angle === undefined && /\bangle\b/.test(stem))) return '';
    for (const m of stem.matchAll(/\b([A-Z]{2})\s*(?:=|is)\s*(?![A-Z])/g)) {
      const v = valueAfter(stem, m); if (!v) return '';
      if (m[1].includes(O)) radius = radius || v; else if (!/arc\s+$/.test(stem.slice(0, m.index))) chord = v;
    }
    if (!radius && !all) return '';
    const r = radius?.n, sizes = [angle?.n, r && arc?.n && arc.n / r / DEG, r && chord?.n && (chord.n > 2 * r ? -1 : 2 * Math.asin(chord.n / 2 / r) / DEG)].filter(Boolean), a = sizes[0] ?? 70;
    if (a < 8 || a > 345 || sizes.some(x => Math.abs(x / a - 1) > 0.03)) return '';
    // The sector opens upwards; a big one leaves its gap at the bottom.
    const dir = d => [Math.sin(d * DEG), -Math.cos(d * DEG)], h = a / 2, rim = Array.from({ length: 61 }, (_, i) => dir(-h + a * i / 60));
    const low = Math.max(0, ...rim.map(p => p[1])), f = Math.min(230 / (1 + low), 190 / Math.max(...rim.map(p => p[0]))), c = [280, 44 + f], H = Math.round(c[1] + low * f + 56);
    const go = (d, l) => dir(d).map((v, i) => c[i] + v * l), A = go(-h, f), B = go(h, f), bend = (q, to) => `A${at1(q)},${at1(q)} 0 ${a > 180 ? 1 : 0} 1 ${to.map(at1)}`;
    const out = [`<path d="M${c.map(at1)} L${A.map(at1)} ${bend(f, B)} Z" ${pen(2.5)}/>`];
    if (a < 175 && (chord || (ends.length && new RegExp(`\\b(chord|segment|triangle [${O}${ends.join('')}]{3})\\b`).test(text)))) out.push(`<path d="M${A.map(at1)} L${B.map(at1)}" ${pen(1.5)}/>`);
    if (ends.length) out.push(nameAt(...go(-h, f + 16), ends[0]), nameAt(...go(h, f + 16), ends[1]));
    if (O) out.push(nameAt(c[0], c[1] + 18, O));
    if (angle) {
      const q = Math.min(34, f * 0.3), far = Math.max(q + 16, (8 + angle.label.length * 3) / Math.sin(Math.min(90, h) * DEG));
      out.push(`<path d="M${go(-h, q).map(at1)} ${bend(q, go(h, q))}" ${pen(1.5)}/>`, word(c[0], c[1] - far, angle.label));
    }
    if (radius) { const g = dir(-h - (a > 290 ? -90 : 90)), m = go(-h, f * 0.55); out.push(word(m[0] + g[0] * 13, m[1] + g[1] * 15, radius.label, anchorFor(g[0]))); }
    if (arc) out.push(word(c[0], c[1] - f - 14, arc.label));
    if (chord) out.push(word(c[0], A[1] + 16, chord.label));
    const said = [radius && `radius ${radius.label}`, angle && `angle ${angle.label}`, arc && `arc ${arc.label}`, chord && `chord ${chord.label}`].filter(Boolean).join(', ');
    return svgBox(H, `Sector${all ? ' ' + O + ends.join('') : ''}`, said || 'sizes not given', out);
  }

  // "The circle C has equation ...", "centre (3, -2) and radius 5": a sketch on plain axes. Only stated points get a name.
  function circleEquation(src) {
    const m = src.match(/equation\s*((?:[-+\dxy().^√/\s])+)=((?:[-+\dxy().^√/\s])+)/);
    if (!m) return null;
    const F = (x, y) => { const v = [m[1], m[2]].map(t => compileFn(ROOT(t.trim().replace(/\.$/, '')).replace(/y/g, `(${y})`))?.(x)); return v[0] - v[1]; };
    const k = F(0, 0), p = (F(1, 0) + F(-1, 0)) / 2 - k, q = (F(0, 1) + F(0, -1)) / 2 - k, d = (F(1, 0) - F(-1, 0)) / 2, e = (F(0, 1) - F(0, -1)) / 2;
    if (!(p > 0) || Math.abs(p - q) > 1e-6 || Math.abs(F(3, 2) - (13 * p + 3 * d + 2 * e + k)) > 1e-6) return null; // not a circle
    const x = -d / 2 / p, y = -e / 2 / p, r2 = x * x + y * y - k / p;
    return r2 > 0 ? { x, y, r: Math.sqrt(r2) } : null;
  }
  function circleOnAxes(stem, text) {
    const rest = text.slice(stem.length), src = stem.replace(/²/g, '^2');
    if (/\bcircles\b/i.test(stem) || /\b(sketch|draw|plot|inside|outside|whether|how many)\b/i.test(text) || /(\bC\b|\bcircle\b)[^.\n]*\b(axis|axes|quadrant)\b/.test(rest)) return ''; // the picture would be the answer
    const NUM = '\\s*(-?\\d+(?:\\.\\d+)?(?:/\\d+)?)\\s*', val = v => compileFn(v)(0), dist = (p, q) => Math.hypot(p.x - q.x, p.y - q.y), pts = [];
    for (const m of src.matchAll(new RegExp(`(?:\\b([A-Z])\\s*(?:is the point |has coordinates |is |at )?)?\\(${NUM},${NUM}\\)`, 'g'))) pts.push({ name: m[1] || '', x: val(m[2]), y: val(m[3]), label: `(${m[2]}, ${m[3]})`, before: src.slice(0, m.index).split(/[.\n]/).pop() });
    const centre = pts.find(p => /\bcentre\s*(?:is|at|of)?\s*(?:the |at )*(?:point )?$/.test(p.before)), rm = [...src.matchAll(RADIUS_IS)][0], radius = rm && valueAfter(src, rm);
    const on = pts.filter(p => p !== centre && /\b(passes|goes) through\b|\blies? on\b/.test(p.before)), dm = src.match(/\b([A-Z]{2}) is (?:a|the) diameter|\bdiameter ([A-Z]{2})\b/);
    const ends = dm ? [...(dm[1] || dm[2])].map(n => pts.find(p => p.name === n)).filter(Boolean) : pts.length === 2 && /\bare (?:the )?end ?points? of (?:a|the) diameter|\bare (?:the )?ends of (?:a|the) diameter/.test(src) ? pts : [];
    let c = circleEquation(src);
    if (/\bequation\b/.test(src) && !c) return '';
    if (!c && centre && (radius?.n || on.length)) c = { x: centre.x, y: centre.y, r: radius?.n || dist(on[0], centre) };
    if (!c && ends.length === 2) c = { x: (ends[0].x + ends[1].x) / 2, y: (ends[0].y + ends[1].y) / 2, r: dist(...ends) / 2 };
    if (!c || !(c.r > 0) || (centre && dist(centre, c) > c.r * 0.02) || [...on, ...ends].some(p => Math.abs(dist(p, c) / c.r - 1) > 0.03)) return '';
    const xs = [0, c.x - c.r, c.x + c.r, ...pts.map(p => p.x)], ys = [0, c.y - c.r, c.y + c.r, ...pts.map(p => p.y)], X0 = Math.min(...xs), X1 = Math.max(...xs), Y0 = Math.min(...ys), Y1 = Math.max(...ys);
    const f = Math.min(400 / (X1 - X0), 240 / (Y1 - Y0)), X = x => 280 + (x - (X1 + X0) / 2) * f, Y = y => 46 + (Y1 - y) * f, H = Math.round(Y(Y0) + 60), xy = p => `${at1(X(p.x))},${at1(Y(p.y))}`;
    if (c.r * f < 28) return '';
    const out = [`<path d="M${at1(X(X0) - 20)},${at1(Y(0))} H${at1(X(X1) + 24)} l-8,-5 m8,5 l-8,5 M${at1(X(0))},${at1(Y(Y0) + 20)} V${at1(Y(Y1) - 24)} l-5,8 m5,-8 l5,8" ${pen(1.5)}/>`,
      word(X(X1) + 34, Y(0), 'x'), word(X(0) + 14, Y(Y1) - 22, 'y'), `<circle cx="${at1(X(c.x))}" cy="${at1(Y(c.y))}" r="${at1(c.r * f)}" ${pen(2.5)}/>`];
    const name = src.match(/\bcircle ([A-Z])\b/)?.[1];
    if (name) out.push(nameAt(X(c.x) + c.r * f * 0.71 + 12, Y(c.y) + c.r * f * 0.71 + 8, name));
    if (ends.length === 2) out.push(`<path d="M${xy(ends[0])} L${xy(ends[1])}" ${pen(1.5)}/>`);
    for (const p of pts) { const s = p.x < c.x - 1e-9 && p !== centre ? -1 : 1; out.push(`<circle cx="${at1(X(p.x))}" cy="${at1(Y(p.y))}" r="4" fill="currentColor"/>`, word(X(p.x) + 8 * s, Y(p.y) - 13, p.name + p.label, anchorFor(s))); }
    return svgBox(H, `Circle${name ? ' ' + name : ''} on axes`, pts.map(p => p.name + p.label).join(', ') || 'a sketch from its equation', out);
  }

  // Circle theorems. Reads every point, angle, length, diameter and tangent; null if any letter or idea is left over.
  const ON_ARC = /\b(?:(?:[Tt]he )?point )?([A-Z]) (?:lies|is|is a point) on the (major|minor) arc ([A-Z]{2})\b/g;
  function readCircle(stem) {
    const c = { O: '', on: [], segs: [], angles: [], lengths: [], equal: [], dia: [], tan: [], quad: '', arcs: [], cross: [], radius: null };
    let s = stem, bad = false;
    const eat = (re, f) => { s = s.replace(re, (...m) => { f(...m); return ' ; '; }); };
    const add = l => { for (const p of l) if (p !== c.O && !c.on.includes(p)) c.on.push(p); }, seg = x => { const k = [...x].sort().join(''); if (!c.segs.includes(k)) c.segs.push(k); };
    eat(/,?\s*(?:with |and |whose )?(?:a )?centre (?:is |at )?(?:the point )?([A-Z])\b|\b([A-Z]) is the centre(?: of the circle)?/g, (_, a, b) => { const o = a || b; if (c.O && c.O !== o) bad = true; c.O = o; });
    const values = (re, angle, f) => { for (let m; (m = re.exec(s));) { const v = valueAfter(s, m, angle); if (!v || /reflex\s*$/.test(s.slice(0, m.index))) { bad = true; return; } f(m[1], v); s = s.slice(0, m.index) + ' ; ' + s.slice(v.end); } };
    values(/\bangle ([A-Z]{3})\s*(?:=|is)\s*(?=[\d.(πθαa-z])/, true, (at, v) => { c.angles.push({ at, ...v }); seg(at.slice(0, 2)); seg(at.slice(1)); });
    eat(/\b([A-Z]{2})\s*=\s*([A-Z]{2})\b(?!\s*=)/g, (_, a, b) => { c.equal.push([a, b]); seg(a); seg(b); });
    values(/\b(?:chord )?([A-Z]{2})\s*(?:=|is|has length)\s*(?=[\d.(√]|[a-z](?![a-z]))(?!a )/, false, (at, v) => { c.lengths.push({ at, ...v }); seg(at); });
    values(new RegExp(RADIUS_IS.source), false, (_, v) => { if (c.radius) bad = true; c.radius = v; });
    if (bad) return null;
    eat(ON_ARC, (_, p, k, e) => { c.arcs.push([p, k === 'major', e]); add(e + p); });
    eat(/(?:\b[Tt]he )?(?:\b[Pp]oints? )?\b((?:[A-Z](?:\s*,\s*(?:and )?|\s+and\s+|\s+))+)(?:are|lie|lies|is)\s+(?:all )?(?:(?:a |\w+ )?points? )?on (?:the |a )?(?:circumference(?: of (?:a|the) circle)?|(?:same )?circle)/g, (_, l) => add(l.match(/[A-Z]/g)));
    eat(/\b([A-Z]{4}) is a cyclic quadrilateral|\b(?:cyclic )?quadrilateral ([A-Z]{4})\b/g, (_, a, b) => { const q = a || b; if (c.quad && c.quad !== q) bad = true; c.quad = q; add(q); [0, 1, 2, 3].forEach(i => seg(q[i] + q[(i + 1) % 4])); });
    eat(/\b([A-Z]{2}) is (?:a|the) diameter\b|\bdiameter ([A-Z]{2})\b/g, (_, a, b) => { c.dia.push(a || b); add(a || b); seg(a || b); });
    eat(/\b([A-Z]{2}) and ([A-Z]{2}) are (?:the |both )?(?:two )?tangents(?: to (?:the|a) circle)?(?: (?:at|touching it at) (?:the points? )?([A-Z]) and ([A-Z])(?: respectively)?)?(?: from (?:an |the )?(?:external )?(?:point )?[A-Z]\b)?/g, (_, a, b, p, q) => {
      const T = [...a].find(x => b.includes(x)), e = [a, b].map(x => x.replace(T, '')); if (!T || (p && !e.includes(p)) || (q && !e.includes(q))) bad = true; add(e); c.tan.push([T, ...e]); seg(a); seg(b);
    });
    eat(/\b[Tt]he tangents (?:to the circle )?at ([A-Z]) and ([A-Z]) (?:meet|intersect) at (?:the point )?([A-Z])\b/g, (_, p, q, T) => { add([p, q]); c.tan.push([T, p, q]); seg(T + p); seg(T + q); });
    eat(/\b([A-Z]{2}) is (?:a|the) tangent(?: to the circle)?(?: at (?:the point )?([A-Z]))?/g, (_, a, p) => { const e = p || [...a].find(x => c.on.includes(x)); if (!e || !a.includes(e)) { bad = true; return; } add(e); c.tan.push([a.replace(e, ''), e]); seg(a); });
    eat(/\b(?:[Tt]he )?(?:[Cc]hords |lines |straight lines )?([A-Z]{2}) and ([A-Z]{2}) (?:intersect|meet|cross)(?: inside the circle)? at (?:the point )?([A-Z])\b/g, (_, a, b, X) => { add(a + b); seg(a); seg(b); c.cross.push([X, a, b]); });
    eat(/\b(?:the )?(?:chords?|radii|straight lines?) ((?:[A-Z]{2}\b(?:\s*,\s*|\s+and\s+)?)+)|\b((?:[A-Z]{2}(?:\s*,\s*|\s+and\s+|\s+))+)(?:is|are) (?:a |the |both )?(?:chords?|radii|radius|straight lines?)\b/g, (_, a, b) => (a || b).match(/[A-Z]{2}/g).forEach(x => { seg(x); add(x); }));
    eat(/\btriangle ([A-Z]{3})\b/g, (_, t) => { seg(t.slice(0, 2)); seg(t.slice(1)); seg(t[0] + t[2]); });
    const ext = [...c.tan, ...c.cross].map(t => t[0]), ok = p => p === c.O || c.on.includes(p) || ext.includes(p);
    if (bad || /\b[A-Z]{1,5}\b/.test(s.replace(/\bA (?=[a-z])/g, '')) || /\b(tangents?|diameters?|parallel|bisects?|midpoint|intersects?|meets?|perpendicular|isosceles|equilateral|equal|reflex|acute|obtuse|arc|produced|extended|segment|shaded|circles|triangle|square|rectangle)\b/i.test(s)) return null;
    if (c.on.length < 2 || c.on.length > 5 || new Set(ext).size !== ext.length || ext.some(p => c.on.includes(p) || p === c.O) || c.segs.some(x => ![...x].every(ok) || x[0] === x[1])) return null;
    return c;
  }
  // Finds places for the points that fit everything stated. If two different pictures fit, the student could not know which: null.
  function solveCircle(c, rest) {
    const letterOf = a => a.v.match(/[a-zθα]/g), open = c.angles.filter(a => a.n === null), letters = [...new Set(open.flatMap(letterOf))];
    if (open.some(a => new Set(letterOf(a)).size !== 1)) return null;
    const n = c.on.length, single = c.tan.filter(t => t.length === 2), FULL = 2 * Math.PI, xAt = n - 1 + single.length; // unknowns: turns of points 2..n, tangent lengths, letters, maybe the radius
    const size = c.angles.map(a => { if (a.n !== null) return () => a.n; const f = compileFn(a.v.replace(/[a-zθα]/g, 'x')), i = xAt + letters.indexOf(letterOf(a)[0]); return f && (p => f(p[i]) / (a.rad ? DEG : 1)); });
    if (size.some(f => !f)) return null;
    const lens = c.lengths.filter(l => l.n !== null), freeR = lens.length > 0 && !c.radius?.n, np = xAt + letters.length + (freeR ? 1 : 0);
    const place = p => {
      const at = { [c.O || '*']: [0, 0] };
      c.on.forEach((v, i) => { const t = i ? p[i - 1] : 0; at[v] = [Math.cos(t), Math.sin(t)]; });
      for (const [T, a, b] of c.tan) {
        const A = at[a], B = at[b], k = B ? 1 + A[0] * B[0] + A[1] * B[1] : 0, d = B ? 0 : p[n - 1 + single.findIndex(t => t[0] === T)];
        at[T] = B ? [(A[0] + B[0]) / k, (A[1] + B[1]) / k] : [A[0] - d * A[1], A[1] + d * A[0]];
      }
      for (const [X, [a, b], [d, e]] of c.cross) {
        const A = at[a], D = at[d], u = [at[b][0] - A[0], at[b][1] - A[1]], w = [at[e][0] - D[0], at[e][1] - D[1]], k = ((D[0] - A[0]) * w[1] - (D[1] - A[1]) * w[0]) / (u[0] * w[1] - u[1] * w[0]);
        at[X] = [A[0] + k * u[0], A[1] + k * u[1]];
      }
      return at;
    };
    const len = (at, a, b) => Math.hypot(at[a][0] - at[b][0], at[a][1] - at[b][1]);
    const turn = (at, s) => { const [a, v, b] = [...s].map(x => at[x]), u = [a[0] - v[0], a[1] - v[1]], w = [b[0] - v[0], b[1] - v[1]]; return Math.abs(Math.atan2(u[0] * w[1] - u[1] * w[0], u[0] * w[0] + u[1] * w[1])) / DEG; };
    const must = p => { const at = place(p), R = freeR ? p[np - 1] : c.radius?.n; return [...c.angles.map((a, i) => turn(at, a.at) - size[i](p)), ...lens.map(l => 60 * (len(at, ...l.at) - l.n / R)), ...c.equal.map(([a, b]) => 60 * (len(at, ...a) - len(at, ...b))), ...c.dia.flatMap(d => [0, 1].map(k => 60 * (at[d[0]][k] + at[d[1]][k])))]; };
    const perms = l => (l.length < 2 ? [l] : l.flatMap((x, i) => perms(l.filter((_, j) => j !== i)).map(r => [x, ...r])));
    const asked = [...rest.matchAll(/(\bangle )?\b([A-Z]{2,4})\b/g)].filter(m => new Set(m[2]).size === m[2].length && [...m[2]].every(x => x === c.O || c.on.includes(x) || [...c.tan, ...c.cross].some(t => t[0] === x)));
    for (const m of rest.matchAll(ON_ARC)) if ([m[1], ...m[3]].every(x => c.on.includes(x))) c.arcs.push([m[1], m[2] === 'major', m[3]]); // a later part may say where a point already named is
    const sols = [];
    for (const o of perms(c.on.slice(1).map((_, i) => i + 1))) for (const spread of [1, 0.6, 0.35]) for (const d of single.length ? [1.3, -1.3] : [0]) {
      const start = [...o.map(k => k * FULL / Math.max(n, 3) * spread), ...single.map(() => d), ...letters.map(l => (open.some(a => a.rad && a.v.includes(l)) ? 1 : 20)), ...(freeR ? [Math.max(...lens.map(l => l.n))] : [])];
      // Damped least squares; the tiny pull towards the even start settles whatever the question leaves open.
      const all = p => [...must(p), ...p.map((v, i) => 0.01 * (v - start[i]))], cost = r => r.reduce((t, v) => t + v * v, 0);
      let p = start, r = all(p), damp = 1;
      for (let it = 0; it < 60 && damp < 1e9; it++) {
        const J = p.map((v, i) => { const q = [...p]; q[i] += 1e-5; return all(q).map((x, k) => (x - r[k]) / 1e-5); });
        const M = J.map((a, i) => [...J.map((b, j) => a.reduce((t, v, k) => t + v * b[k], 0) * (i === j ? 1 + damp * 1e-3 : 1)), -a.reduce((t, v, k) => t + v * r[k], 0)]);
        for (let i = 0; i < np; i++) for (let j = 0; j < np; j++) if (j !== i) { const k = M[j][i] / M[i][i]; for (let l = i; l <= np; l++) M[j][l] -= k * M[i][l]; }
        const q = p.map((v, i) => v + M[i][np] / M[i][i]), rq = all(q), was = cost(r);
        if (cost(rq) < was) { p = q; r = rq; damp = Math.max(1e-3, damp / 5); if (was - cost(r) < 1e-12) break; } else damp *= 6;
      }
      if (!must(p).every(v => Math.abs(v) < 0.4)) continue;
      const at = place(p), T = c.on.map((v, i) => [(((i ? p[i - 1] : 0) % FULL) + FULL) % FULL, v]).sort((a, b) => a[0] - b[0]), gap = Math.min(...T.map((t, i) => (i + 1 < n ? T[i + 1][0] : T[0][0] + FULL) - t[0]));
      if (gap < 0.24 || c.tan.some(t => { const l = Math.hypot(...at[t[0]]); return l > 3.4 || l < 1.08; }) || c.cross.some(t => !(Math.hypot(...at[t[0]]) < 0.93))) continue; // too squashed to read
      const ring = T.map(t => t[1]).filter(v => c.quad.includes(v)).join(''), back = [...c.quad].reverse().join('');
      if (!(c.quad + c.quad).includes(ring) && !(back + back).includes(ring)) continue; // ABCD goes round in that order
      const side = (e, q) => (at[e[1]][0] - at[e[0]][0]) * (q[1] - at[e[0]][1]) - (at[e[1]][1] - at[e[0]][1]) * (q[0] - at[e[0]][0]);
      if (c.arcs.some(([v, major, e]) => (side(e, at[v]) * side(e, [0, 0]) > 0) !== major)) continue;
      const real = freeR ? p[np - 1] / Math.max(...lens.map(l => l.n)) : 1; // compare lengths in the question's own units
      sols.push({ at, gap, inOrder: n > 3 && (n1 => n1 === c.on.join('') || n1 === c.on[0] + [...c.on.slice(1)].reverse().join(''))(T.map(t => t[1]).join('')), found: [...asked.flatMap(m => (m[1] && m[2].length === 3 ? [turn(at, m[2])] : [...m[2]].map((x, i, l) => 60 * real * len(at, x, l[(i + 1) % l.length])))), ...letters.map((_, i) => p[xAt + i])] });
    }
    // With only two points there is one picture. With more, every picture that fits must give the same answers.
    // Four or more points go round in the order they are listed, as in exam papers, if that settles it.
    // With ABCD's order stated, an angle still open here is one a later part gives: the others must agree.
    const same = (l, i) => l.every(s => Math.abs(s.found[i] - l[0].found[i]) <= 1.5), agree = l => l.length > 0 && l[0].found.length > 0 && l[0].found[c.quad ? 'some' : 'every']((_, i) => same(l, i)), listed = sols.filter(s => s.inOrder);
    const fit = n < 3 && !single.length ? sols : [sols, listed].find(agree);
    if (!fit?.length) return null;
    return fit.reduce((a, b) => (b.gap > a.gap + 1e-6 ? b : a)).at;
  }
  function circlePoints(stem, text) {
    const c = readCircle(stem), rest = text.slice(stem.length), at = c && solveCircle(c, rest);
    if (!at) return '';
    const join = s => { const k = [...s].sort().join(''); if (k[0] !== k[1] && at[k[0]] && at[k[1]] && !c.segs.includes(k)) c.segs.push(k); }, spokeOf = () => c.segs.find(s => s.includes(c.O) && c.on.some(p => s.includes(p)));
    for (const m of rest.matchAll(/\bangle ([A-Z]{3})\b|\b(?:chord|line|length(?: of)?) ([A-Z]{2})\b/g)) { const s = m[1] || m[2]; join(s.slice(0, 2)); join(s.slice(-2)); }
    if (c.radius && c.O && !spokeOf()) join(c.O + c.on[0]);
    if (!c.segs.length) return '';
    // Turn it the usual way round: the outside point on the right, a diameter level, else the first chord level at the bottom.
    const T = c.tan[0]?.[0], [a, b] = c.dia[0] || c.on, way = (p, q) => Math.atan2(q[1] - p[1], q[0] - p[0]);
    let spin = T ? -way([0, 0], at[T]) : -way(at[a], at[b]);
    const rot = p => [p[0] * Math.cos(spin) - p[1] * Math.sin(spin), p[0] * Math.sin(spin) + p[1] * Math.cos(spin)];
    if (!T && !c.dia.length && rot(at[a])[1] > 0) spin += Math.PI;
    const names = Object.keys(at), P = Object.fromEntries(names.map(v => [v, rot(at[v])])), xs = [-1, 1, ...names.map(v => P[v][0])], ys = [-1, 1, ...names.map(v => P[v][1])], X0 = Math.min(...xs), X1 = Math.max(...xs), Y0 = Math.min(...ys), Y1 = Math.max(...ys);
    const f = Math.min(290 / (Y1 - Y0), 440 / (X1 - X0)), H = Math.round((Y1 - Y0) * f + 100);
    for (const v of names) P[v] = [280 + (P[v][0] - (X0 + X1) / 2) * f, 40 + (Y1 - P[v][1]) * f];
    const o = P[c.O || '*'], unit = towards;
    const out = [`<circle cx="${at1(o[0])}" cy="${at1(o[1])}" r="${at1(f)}" ${pen(2.5)}/>`, ...c.segs.map(s => `<path d="M${P[s[0]].map(at1)} L${P[s[1]].map(at1)}" ${pen(2)}/>`)];
    if (c.O) { // its name goes in the widest space between the lines from the centre
      const ways = [...c.segs.filter(s => s.includes(c.O)).map(s => P[s.replace(c.O, '')]), ...c.dia.flatMap(d => [...d].map(v => P[v]))].map(p => way(o, p)).sort((x, y) => x - y);
      const [w, from] = ways.map((x, i) => [(ways[i + 1] ?? ways[0] + 2 * Math.PI) - x, x]).sort((x, y) => y[0] - x[0])[0] || [0, -Math.PI / 2], g = from + w / 2;
      out.push(`<circle cx="${at1(o[0])}" cy="${at1(o[1])}" r="3.5" fill="currentColor"/>`, nameAt(o[0] + Math.cos(g) * 15, o[1] + Math.sin(g) * 15, c.O));
    }
    for (const v of names) if (P[v] !== o) {
      const X = c.cross.find(t => t[0] === v), u = X ? unit([0, 0], [X[1], X[2]].map(s => unit(P[v], P[s[0]])).reduce((p, q) => [p[0] + q[0], p[1] + q[1]])) : unit(o, P[v]), d = X ? 24 : 17; // a crossing point: between two lines
      out.push(nameAt(P[v][0] + u[0] * d, P[v][1] + u[1] * d, v));
    }
    const used = {};
    for (const g of c.angles) out.push(...corner(...[...g.at].map(x => P[x]), g.label, 20 + 8 * (used[g.at[1]] = (used[g.at[1]] || 0) + 1)));
    const ink = c.segs.flatMap(s => [P[s[0]], P[s[1]]]), heart = [0, 1].map(i => ink.reduce((t, p) => t + p[i], 0) / ink.length), spoke = c.radius && c.O && !c.lengths.some(l => l.at.includes(c.O) && c.on.some(p => l.at.includes(p))) && spokeOf();
    for (const [s, label] of [...c.lengths.map(l => [l.at, l.label]), ...(spoke ? [[spoke, c.radius.label]] : [])]) {
      const p = P[s[0]], q = P[s[1]], u = unit(p, q), m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; let g = [u[1], -u[0]];
      if (g[0] * (heart[0] - m[0]) + g[1] * (heart[1] - m[1]) > 0) g = [-g[0], -g[1]]; // away from the other lines
      out.push(word(m[0] + g[0] * 11, m[1] + g[1] * 15, label, anchorFor(g[0])));
    }
    const said = [...c.angles.map(x => `angle ${x.at} = ${x.label}`), ...c.lengths.map(x => `${x.at} = ${x.label}`), c.radius && `radius ${c.radius.label}`, ...c.dia.map(x => `${x} is a diameter`), ...c.tan.flatMap(t => t.slice(1).map(p => `${t[0]}${p} is a tangent`))].filter(Boolean).join(', ');
    return svgBox(H, `Circle${c.O ? ' with centre ' + c.O : ''}, points ${c.on.join(', ')}`, said || 'sizes not given', out);
  }
  function plainCircle(stem) {
    const m = stem.match(/^\s*(?:A|The) circle (?:has|with|of)(?: a)? (radius|diameter)\s*(?:of|is|=)?\s*/), v = m && valueAfter(stem, m);
    if (!v || /\b[B-Z]\b|[A-Z]{2}|\b(circles|square|rectangle|triangle|chord|inside)\b/.test(stem)) return '';
    const wide = m[1] === 'diameter';
    return svgBox(290, 'Circle', `${m[1]} ${v.label}`, [`<circle cx="280" cy="140" r="105" ${pen(2.5)}/>`, '<circle cx="280" cy="140" r="3.5" fill="currentColor"/>', `<path d="M${wide ? 175 : 280},140 H385" ${pen(2)}/>`, word(wide ? 280 : 332, 124, v.label)]);
  }
  function circle(text) {
    const all = plainMaths(text); let stem = givenPart(all); if (!stem.trim()) stem = askedFirst(all);
    if (/VECTOR|\\|\b(cylinder|sphere|hemisphere|cone|prism|complex|Argand|parametric)\b/i.test(stem) || !/\b(circle|sector|cyclic quadrilateral)\b/i.test(stem)) return '';
    if (/\bsector\b/i.test(stem)) return sector(stem, all);
    if (/\(\s*-?[\d.]+\s*,|\bequation\b/.test(stem)) return circleOnAxes(stem, all);
    return circlePoints(stem, all) || plainCircle(stem);
  }
  // ---------- Solids and joined shapes ----------
  // Takes values out of the text one by one. A length still there at the end means something was not understood: no picture.
  function taker(text) {
    let s = text;
    return {
      take(re, f, angle) { for (let from = 0, m; (m = re.exec(s.slice(from)));) { m.index += from; const v = valueAfter(s, m, angle); if (v) { f(v, m, s.slice(0, m.index)); s = s.slice(0, m.index) + ' ; ' + s.slice(v.end); from = m.index; } else from = m.index + m[0].length; } },
      eat(re, f) { s = s.replace(re, (...m) => { f(...m); return ' ; '; }); },
      left: () => s,
      clear: () => !/(?:[\d)πθ]|\b[a-z])\s*(?:mm|cm|km|m|metres|units)\b(?!\s*\^?\s*[23²³])|°|\bradians\b/.test(s),
    };
  }
  const BY = /\b(\d[\d.]*|\d*[a-z])\s*(mm|cm|m|metres)?\s+by\s+(\d[\d.]*|\d*[a-z])\s*(mm|cm|m|metres)?(?:\s+by\s+(\d[\d.]*|\d*[a-z])\s*(mm|cm|m|metres)?)?(?=\s*(?:[,.;)\n]|$|and\b|with\b|has\b|is\b))/g;
  const byValues = m => [m[1], m[3], m[5]].filter(Boolean).map(v => { const unit = m[6] || m[4] || m[2]; return { n: knownValue(v), label: v + (unit ? ' ' + unit : '') }; });
  const within = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
  const stroke = (d, w = 2, dashed = false) => `<path d="${d}" ${pen(w)}${dashed ? ' stroke-dasharray="5 5"' : ''}/>`;
  const SIZE_OF = /\b((?:(?:total|overall|vertical|perpendicular|slant|base|top|common|same|fixed|circular)\s+)*)(radius|diameter|height)((?:\s+of\s+(?:the|its|this)(?:\s+(?!of\b|is\b|has\b|and\b)[a-z]+){1,3}){0,2})\s*(?:is|of|=)?\s*/i;

  function roundSolid(stem) {
    const src = stem.replace(/\bcylindrical \w+/gi, 'cylinder').replace(/\bconical \w+/gi, 'cone'), KIND = /\b(cylinder|cone|hemisphere|sphere|frustum)\b/gi;
    const kinds = [...new Set((src.match(KIND) || []).map(k => k.toLowerCase()))], has = k => kinds.includes(k);
    if (!kinds.length || kinds.length > 2 || /\b(cylinders|cones|spheres|hemispheres|two|three|inside|inscribed|drilled|hole|melted|similar|identical|cuboid|cube|prism|pyramid|each end|both ends|ends|sector|rotated|[A-Z]{2,})\b/.test(src) || (!has('frustum') && /\b(removed|cut)\b/.test(src))) return '';
    const t = taker(src), got = {}; let clash = false;
    t.take(SIZE_OF, (v, m, before) => {
      const words = (m[1] + m[3]).toLowerCase(), near = [...(m[3].match(KIND) ? m[3] : before).matchAll(/\b(?:(small|smaller|large|larger|original)\s+)?(cylinder|cone|hemisphere|sphere|frustum)\b/gi)].pop();
      const part = (near?.[2] || kinds[0]).toLowerCase(), small = /^small/i.test(near?.[1] || ''), what = m[2].toLowerCase();
      let key = what === 'height' ? (/slant/.test(words) ? 'slant' : /total|overall|solid|toy|whole|shape/.test(words) && kinds.length > 1 ? 'total' : 'height ' + part + (small ? ' small' : '')) : (/\btop\b/.test(words) || small ? 'top ' : '') + what;
      if (got[key] && got[key].label !== v.label) clash = true;
      got[key] = v;
    });
    if (clash || !t.clear() || !Object.keys(got).length) return '';
    const half = (r, d) => got[r]?.n ?? (got[d]?.n ? got[d].n / 2 : null), slant = got.slant?.n, H = k => got['height ' + k]?.n ?? null;
    let R = half('radius', 'diameter'), cone = H('cone');
    if (slant && ((R && slant <= R) || (cone && slant <= cone))) return '';
    if (has('cone') && !has('frustum')) { if (!cone && slant && R) cone = Math.sqrt(slant ** 2 - R ** 2); if (!R && slant && cone) R = Math.sqrt(slant ** 2 - cone ** 2); }
    const total = got.total?.n, other = total && (has('hemisphere') ? R : has('cylinder') && H('cylinder') ? H('cylinder') : null);
    if (total && other && total <= other) return '';
    if (has('cone') && !cone && total && other) cone = total - other;
    const cyl = H('cylinder') ?? (total && (has('cone') ? cone && total - cone : R && total - R)) ?? null;
    if ((cyl !== null && cyl <= 0) || (total && cyl && cone && Math.abs((cyl + cone) / total - 1) > 0.03)) return '';
    const tall = (h, d) => (h && R ? within(h / R, 0.7, 3.4) : d);
    // Parts from the bottom up, in radii.
    const parts = []; let cut = null;
    if (has('frustum')) {
      if (has('cylinder') || has('sphere') || has('hemisphere')) return '';
      const small = half('top radius', 'top diameter'), hs = H('cone small'), h = H('frustum');
      cut = within((small && R ? small / R : hs && cone ? hs / cone : h && cone ? 1 - h / cone : 0.5), 0.25, 0.8);
      if ((small && R && small >= R) || (hs && cone && hs >= cone)) return '';
      parts.push({ k: 'frustum', h: cone ? tall(cone, 2.4) * (1 - cut) : tall(h, 1.4) });
    } else {
      if (has('sphere') && kinds.length > 1) return '';
      if (has('sphere')) parts.push({ k: 'sphere', h: 2 });
      if (has('hemisphere') && has('cone')) parts.push({ k: 'bowl', h: 1 });
      if (has('cylinder')) parts.push({ k: 'cylinder', h: tall(cyl, 1.8) });
      if (has('cone')) parts.push({ k: 'cone', h: tall(cone, 2) });
      if (has('hemisphere') && !has('cone')) parts.push({ k: 'dome', h: 1 });
    }
    const tip = has('frustum') && has('cone') ? parts[0].h * cut / (1 - cut) : 0, all = parts.reduce((s, p) => s + p.h, tip), f = Math.min(95, 250 / all), bottom = 34 + all * f, out = [], x = 280;
    const halfDisc = (y, r, front) => `M${at1(x - r)},${at1(y)} A${at1(r)},${at1(r * 0.26)} 0 0 ${front ? 0 : 1} ${at1(x + r)},${at1(y)}`;
    const disc = (y, r = f, seen = false) => out.push(stroke(halfDisc(y, r, true)), stroke(halfDisc(y, r, false), seen ? 2 : 1.5, !seen));
    const dim = (dx, y1, y2, label) => { const s = Math.sign(dx - x); out.push(stroke(`M${at1(dx - 5)},${at1(y1)} h10 m-5,0 V${at1(y2)} m-5,0 h10`, 1.2), word(dx + s * 9, (y1 + y2) / 2, label, anchorFor(s))); };
    let y = bottom, flat = null; const right = x + f + 22;
    for (const p of parts) {
      const top = y - p.h * f, left = at1(x - f), far = at1(x + f);
      if (p.k === 'sphere') { out.push(`<circle cx="${x}" cy="${at1(y - f)}" r="${at1(f)}" ${pen(2.5)}/>`); disc(y - f); flat = y - f; }
      if (p.k === 'bowl') { out.push(stroke(`M${left},${at1(top)} A${at1(f)},${at1(f)} 0 0 0 ${far},${at1(top)}`, 2.5)); disc(top); flat = top; }
      if (p.k === 'dome') { if (flat === null) disc(y); flat ??= y; out.push(stroke(`M${left},${at1(y)} A${at1(f)},${at1(f)} 0 0 1 ${far},${at1(y)}`, 2.5)); }
      if (p.k === 'cylinder') { disc(y); flat = y; disc(top, f, parts.length === 1); out.push(stroke(`M${left},${at1(y)} V${at1(top)} M${far},${at1(y)} V${at1(top)}`, 2.5)); if (got['height cylinder']) dim(right, y, top, got['height cylinder'].label); }
      if (p.k === 'cone') {
        if (flat === null) disc(y);
        flat ??= y; out.push(stroke(`M${left},${at1(y)} L${x},${at1(top)} L${far},${at1(y)}`, 2.5));
        if (got['height cone']) dim(right, y, top, got['height cone'].label);
        if (got.slant) out.push(word(x - f / 2 - 12, (y + top) / 2 - 8, got.slant.label, 'end'));
      }
      if (p.k === 'frustum') {
        disc(y); flat = y; disc(top, f * cut, true); out.push(stroke(`M${left},${at1(y)} L${at1(x - f * cut)},${at1(top)} M${far},${at1(y)} L${at1(x + f * cut)},${at1(top)}`, 2.5));
        if (tip) out.push(stroke(`M${at1(x - f * cut)},${at1(top)} L${x},${at1(top - tip * f)} L${at1(x + f * cut)},${at1(top)}`, 1.5, true));
        const small = got['height cone small'], h = got['height frustum'], r = got['top radius'] || got['top diameter'];
        if (h) dim(right, y, top, h.label); if (small) dim(right, top, top - tip * f, small.label);
        if (got['height cone']) dim(x - f - 22, y, top - tip * f, got['height cone'].label);
        if (got.slant) out.push(word(x - f * (1 + cut) / 2 - 12, (y + top) / 2 - 8, got.slant.label, 'end'));
        if (r) out.push(stroke(`M${at1(got['top radius'] ? x : x - f * cut)},${at1(top)} H${at1(x + f * cut)}`, 1.5), tip || cut < 0.45 ? word(x + f * cut + 8, top - 6, r.label, 'start') : word(x + f * cut / 2, top - f * cut * 0.26 - 11, r.label));
      }
      y = top;
    }
    const wide = got.radius || got.diameter;
    if (wide) out.push(stroke(`M${at1(got.radius ? x : x - f)},${at1(flat)} H${at1(x + f)}`, 1.5), `<circle cx="${x}" cy="${at1(flat)}" r="2.5" fill="currentColor"/>`, flat === bottom ? word(got.radius ? x + f * 0.45 : x, flat + f * 0.26 + 14, wide.label) : f < 80 && !got['height cone'] ? word(x + f + 10, flat, wide.label, 'start') : word(got.radius ? x + f * 0.45 : x, flat - 11, wide.label));
    if (got.total) dim(x - f - 22, bottom, 34, got.total.label);
    return svgBox(Math.round(bottom + f * 0.26 + 40), kinds.join(' and ').replace(/^./, c => c.toUpperCase()), Object.entries(got).map(([k, v]) => `${k.replace(/^height (cone small|.+)/, (_, p) => (p === 'cone small' ? 'small cone' : p) + ' height').replace('slant', 'slant height').replace('total', 'total height')} ${v.label}`).join(', '), out);
  }

  // Cuboids, cubes, pyramids and triangular prisms: corners in space, seen from the front and a little above.
  function edgeSolid(stem, text) {
    const kind = stem.match(/\b(cuboid|rectangular (?:\w+ )?(?:box|tank|prism|container)|box|cube|pyramid|prism)\b/i)?.[1].toLowerCase();
    if (!kind || /\b(cuboids|cubes|pyramids|prisms|two|three|tetrahedron|triangular[- ]based|hexagonal|pentagonal|trapezium|parallelogram|L-shaped|cylinder|cone|sphere|hemisphere|removed|cut|sheet|inside|similar|net|consists|joined|frustum|regular)\b/i.test(stem)) return '';
    const pyramid = kind === 'pyramid', prism = kind === 'prism', t = taker(stem), size = {}, labels = [], mids = [];
    if (prism && !/\btriang(le|ular)\b/i.test(stem)) return '';
    const name = stem.match(pyramid ? /\b([A-Z]{5})\b/ : /\b([A-Z]{8})\b/)?.[1] || '', base = pyramid ? stem.match(/\b(?:base|square|rectangle) ([A-Z]{4})\b/)?.[1] || (name ? name.slice(1) : '') : name;
    const apex = pyramid ? [...(name || stem.match(/\b(?:vertex|apex) ([A-Z])\b/)?.[1] || '')].find(c => !base.includes(c)) || '' : '';
    if ((name && new Set(name).size !== name.length) || (!name && !pyramid && /\b[A-Z]{3,}\b/.test(stem)) || (prism && /\b[A-Z]{2,}\b/.test(stem))) return '';
    // Corners: front left, front right, back right, back left; then the same above.
    const at = pyramid ? [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0], [0.5, 0.5, 1]] : [0, 1].flatMap(z => [[0, 0, z], [1, 0, z], [1, 1, z], [0, 1, z]]);
    const letters = pyramid ? [...(base || '    '), apex || ' '] : [...(name || ' '.repeat(8))], idx = c => (c.trim() ? letters.indexOf(c) : -1);
    const put = (axis, v) => { if (size[axis] && size[axis].label !== v.label) return false; size[axis] = v; return true; }; let bad = false;
    t.eat(/\b(?:[Tt]he point )?([A-Z]) is the midpoint of (?:the (?:edge|side|line) )?([A-Z]{2})\b/g, (_, m, e) => mids.push([m, e]));
    t.take(/\b((?:[A-Z]{2}\s*=\s*)*[A-Z]{2})\s*(?:=|is)\s*/, (v, m) => m[1].split(/\s*=\s*/).forEach((e, i) => {
      const [p, q] = [...e].map(idx); if (p < 0 || q < 0) { bad = true; return; }
      const d = at[p].map((x, k) => Math.abs(x - at[q][k])), axis = d.filter(Boolean).length === 1 ? d.indexOf(1) : -1;
      if (pyramid && (p === 4 || q === 4)) size.slope ??= v;
      if (axis >= 0) { if (!put(axis, v)) bad = true; if (i) return; }
      if (!i) labels.push([p, q, v.label]);
    }));
    t.eat(BY, (...m) => byValues(m).forEach((v, i) => { if (!put(i, v)) bad = true; }));
    if (pyramid) t.take(/\b(?:sloping|slant|slanted|lateral) edges?(?:\s+(?:is|are|of|has|have))?(?:\s+(?:each|all))?(?:\s+(?:of|is))?(?:\s+(?:a )?length)?(?:\s+of)?\s*/i, v => { size.slope = v; });
    t.take(/\b(?:side|edge|base)s?(?:\s+lengths?)?(?:\s+of (?:the|its|this)(?: square| triangle| cube)? ?(?:base|cross-section)?)?\s*(?:is|of|=|has length|of length)?\s*(?:length\s*)?/i, (v, m, before) => {
      if (kind === 'cube') [0, 1, 2].forEach(i => put(i, v)); else if (prism) { if (!put(0, v)) bad = true; } else if (/\bsquare\b/i.test(stem)) { if (!put(0, v)) bad = true; size[1] ??= { ...v, label: v.label }; } else bad = true;
    });
    t.take(/\b(?:(?:vertical|perpendicular)\s+)?(length|width|height|depth)(?:\s+of (?:the|its|this) (box|cuboid|tank|prism|pyramid|triangle|cross-section))?\s*(?:is|of|=)?\s*/i, (v, m) => { const w = m[1].toLowerCase(), i = prism ? (w === 'length' || m[2] === 'prism' ? 1 : w === 'height' ? 2 : 0) : w === 'length' ? 0 : w === 'width' ? 1 : 2; if (!put(i, v)) bad = true; });
    if (prism) t.eat(/\bsides?(?: of)?(?: lengths?)?\s+(\d[\d.]*)\s*(cm|mm|m)?,\s*(\d[\d.]*)\s*(cm|mm|m)?,? and (\d[\d.]*)\s*(cm|mm|m)\b/g, (...m) => { const [a, b, c] = [m[1], m[3], m[5]].map(Number).sort((p, q) => p - q), l = n => ({ n, label: `${n} ${m[6]}` }); if (Math.abs(a * a + b * b - c * c) > 0.01 * c * c) { bad = true; return; } put(0, l(b)); put(2, l(a)); labels.push([1, 4, l(c).label]); });
    const known = new Set([...letters, ...mids.map(m => m[0])]);
    if (bad || !t.clear() || [...stem.matchAll(/\b[A-Z]{2,8}\b/g)].some(m => [...m[0]].some(c => !known.has(c))) || mids.some(([, e]) => [...e].some(c => idx(c) < 0))) return '';
    if (kind === 'cube') size[2] ??= size[0];
    const sized = Object.values(size).filter(v => v?.label).length; if (!sized || (prism && (!size[0] || !size[2]))) return '';
    let n = [0, 1, 2].map(i => size[i]?.n ?? null);
    if (pyramid && n[2] === null && size.slope?.n && n[0]) { const h2 = size.slope.n ** 2 - (n[0] ** 2 + (n[1] ?? n[0]) ** 2) / 4; if (h2 <= 0) return ''; n[2] = Math.sqrt(h2); }
    const big = Math.max(...n.filter(Boolean), 0) || 1, d = n.map((v, i) => (v ? within(v / big, 0.35, 1) : [0.9, 0.7, 0.7][i])), right = prism && (/right[- ]angled/i.test(stem) || labels.some(l => l[0] === 1 && l[1] === 4));
    if (prism) { const m = Math.max(n[0] || 0, n[2] || 0); if (n[0] && n[2]) { d[0] = within(n[0] / m, 0.35, 1); d[2] = within(n[2] / m, 0.35, 1); } d[1] = m && n[1] ? within(n[1] / m, 0.8, 1.5) / 1.4 : 0.9; }
    // A prism is a wedge: the two corners above the front and back edges of its triangle.
    const X = prism ? [[0, 0, 0], [d[0], 0, 0], [d[0], d[1] * 1.4, 0], [0, d[1] * 1.4, 0], [right ? 0 : d[0] / 2, 0, d[2]], [right ? 0 : d[0] / 2, d[1] * 1.4, d[2]]] : at.map(p => p.map((v, i) => v * d[i]));
    const pairs = prism ? [[0, 1], [1, 2], [0, 4], [1, 4], [4, 5], [2, 5], [0, 3], [2, 3], [3, 5]] : pyramid ? [[0, 1], [1, 2], [0, 4], [1, 4], [2, 4], [2, 3], [3, 0], [3, 4]] : [[0, 1], [1, 2], [0, 4], [1, 5], [2, 6], [4, 5], [5, 6], [6, 7], [7, 4], [2, 3], [3, 0], [3, 7]];
    const flatten = ([x, y, z]) => [x + y * 0.5, -z - y * 0.38], raw = X.map(flatten), lo = [0, 1].map(i => Math.min(...raw.map(p => p[i]))), hi = [0, 1].map(i => Math.max(...raw.map(p => p[i]))), f = Math.min(380 / (hi[0] - lo[0]), 230 / (hi[1] - lo[1]));
    const onPage = p => { const q = flatten(p); return [280 + (q[0] - (lo[0] + hi[0]) / 2) * f, 42 + (q[1] - lo[1]) * f]; }, P = X.map(onPage), mid = [0, 1].map(i => P.reduce((s, p) => s + p[i], 0) / P.length), out = [];
    const line = (p, q, w, dashed) => stroke(`M${p.map(at1)} L${q.map(at1)}`, w, dashed), away = (p, q, label, t = 0.5) => { const u = towards(p, q), m = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; let g = [u[1], -u[0]]; if (g[0] * (mid[0] - m[0]) + g[1] * (mid[1] - m[1]) > 0) g = [-g[0], -g[1]]; out.push(word(m[0] + g[0] * 12, m[1] + g[1] * 15, label, anchorFor(g[0]))); };
    for (const [i, j] of pairs) out.push(line(P[i], P[j], 2.2, [i, j].includes(3)));
    const point = Object.fromEntries([...letters.map((c, i) => [c, P[i]]), ...mids.map(([m, e]) => [m, onPage([...e].map(c => X[idx(c)]).reduce((a, b) => a.map((v, i) => (v + b[i]) / 2)))])].filter(([c]) => c.trim()));
    // Lines the question talks about, such as the diagonal AG.
    const drawnPairs = new Set(pairs.map(([i, j]) => [letters[i], letters[j]].sort().join('')));
    for (const m of text.matchAll(/\b(angle )?([A-Z]{2,3})\b/g)) if (m[2].length === 2 || m[1]) for (let i = 0; i + 1 < m[2].length; i++) { const k = [m[2][i], m[2][i + 1]].sort().join(''); if (point[k[0]] && point[k[1]] && k[0] !== k[1] && !drawnPairs.has(k)) { drawnPairs.add(k); out.push(line(point[k[0]], point[k[1]], 1.5, true)); } }
    for (const [p, q, label] of labels) away(P[p], P[q], label, mids.some(([, e]) => [...e].every(x => [letters[p], letters[q]].includes(x))) ? 0.25 : 0.5); // clear of a midpoint's letter
    const marked = (a, b) => labels.some(l => { const e = [l[0], l[1]].map(i => at[i]); return !prism && !pyramid && e[0].filter((v, i) => v !== e[1][i]).length === 1 && a === e[0].findIndex((v, i) => v !== e[1][i]); }) || labels.some(l => (l[0] === b[0] && l[1] === b[1]) || (l[0] === b[1] && l[1] === b[0]));
    const squareBase = /\bsquare\b/i.test(stem);
    if (size[0] && !marked(0, [0, 1]) && !(pyramid && labels.some(l => l[0] < 2 && l[1] < 2))) away(P[0], P[1], size[0].label);
    if (size[1] && !(kind === 'cube') && !(squareBase && size[0]?.label === size[1].label) && !marked(1, [1, 2])) away(P[1], P[2], size[1].label);
    if (pyramid) {
      const c = onPage([d[0] / 2, d[1] / 2, 0]);
      if (size[2]) out.push(line(P[4], c, 1.5, true), word(c[0] + 8, c[1] * 0.7 + P[4][1] * 0.3, size[2].label, 'start'));
      if (size.slope && !labels.some(l => l[0] === 4 || l[1] === 4)) away(P[2], P[4], size.slope.label);
    } else if (size[2] && kind !== 'cube' && !marked(2, [2, 6])) {
      if (prism && !right) { const foot = onPage([d[0] / 2, 0, 0]); out.push(line(P[4], foot, 1.5, true), stroke(`M${at1(P[0][0] - 23)},${at1(foot[1])} h10 m-5,0 V${at1(P[4][1])} m-5,0 h10`, 1.2), word(P[0][0] - 28, (foot[1] + P[4][1]) / 2, size[2].label, 'end')); } else away(prism ? P[0] : P[2], prism ? P[4] : P[6], size[2].label);
    }
    if (right) out.push(stroke(`M${at1(P[0][0] + 13)},${at1(P[0][1])} v-13 h-13`, 1.5));
    for (const c of Object.keys(point)) { const u = towards(mid, point[c]); out.push(nameAt(point[c][0] + u[0] * 15, point[c][1] + u[1] * 15, c)); }
    const H = Math.round(42 + (hi[1] - lo[1]) * f + 56);
    const dims = [...labels.map(([p, q, l]) => `${letters[p]}${letters[q]} = ${l}`.replace(/^ *= /, '')), ...(labels.length && !prism ? [] : Object.entries(size).map(([k, v]) => `${prism ? ['base', 'length', 'height'][k] : { 0: 'length', 1: 'width', 2: 'height', slope: 'sloping edge' }[k]} ${v.label}`))];
    return svgBox(H, `${kind[0].toUpperCase()}${kind.slice(1)}${name ? ' ' + name : ''}`, dims.join(', '), out);
  }

  // Joined flat shapes without letters: a rectangle with semicircles, a triangle or a hole, or a sheet with its corners cut off.
  function joinedPlain(stem) {
    if (!/\b(rectangle|rectangular|square)\b/i.test(stem) || /\b[A-Z]{2,}\b|\b(rectangles|circles|triangles|sector|quarter|prism|cuboid|cylinder|cone|pyramid|trapezium|parallelogram)\b/.test(stem)) return '';
    const t = taker(stem.replace(/\bopen(?:-topped)? (?:rectangular )?box\b/g, 'box')), got = {}; let bad = false;
    const put = (k, v) => { if (got[k] && got[k].label !== v.label) bad = true; got[k] = v; };
    const corners = /\bsquares?\b[^.]*\bcorners?\b/i.test(stem), circleHole = /\bcircle\b/i.test(stem), semis = /\bsemi-?circles\b|\bsemi-?circles? (?:at|on) (?:each|both)/i.test(stem) ? 2 : /\bsemi-?circle\b/i.test(stem) ? 1 : 0, tri = /\btriangle\b/i.test(stem);
    if ([corners, circleHole, !!semis, tri].filter(Boolean).length !== 1) return '';
    if (corners) t.take(/\bsquares? (?:of|with)(?: equal)? sides?(?: lengths?)?(?: of)?(?: length)?\s*/i, v => put('corner', v));
    t.eat(BY, (...m) => { const v = byValues(m); if (v.length === 3) bad = true; put('length', v[0]); put('width', v[1]); });
    t.take(/\b(radius|diameter)(?:\s+of (?:the|each) (?:semi-?circles?|circle))?\s*(?:is|of|=)?\s*/i, (v, m) => put(m[1].toLowerCase(), v));
    const squareOnly = /\bsquare\b/i.test(stem) && !/\brectang/i.test(stem);
    t.take(/\b(?:(?:vertical|perpendicular)\s+)?(side|length|width|height|base)s?(?:\s+lengths?)?(?:\s+of (?:the|its) (rectangle|square|triangle))?(?:\s+from (?:that|the|its)(?: \w+)?)?\s*(?:is|of|=)?\s*(?:length\s*)?/i, (v, m, before) => {
      const w = m[1].toLowerCase(), near = m[2] || (before.match(/\b(rectangle|rectangular|square|triangle)\b/gi) || []).pop();
      if (/triangle/i.test(near || '')) { if (w === 'height') put('roof', v); else bad = true; } else if (squareOnly) { put('length', v); put('width', v); } else if (w === 'side' || w === 'base') bad = true; else put(w === 'length' ? 'length' : got.width && w === 'height' ? 'length' : w === 'height' ? 'width' : 'width', v);
    });
    if (bad || !t.clear() || !got.length || !got.width || (tri && !got.roof)) return '';
    const L = got.length.n, w = got.width.n, round = got.radius ? { n: got.radius.n && got.radius.n * 2, label: got.radius.label } : got.diameter;
    const ratio = L && w ? L / w : squareOnly ? 1 : 1.6; let wide = L && w ? within(Math.max(ratio, 1 / ratio), 1, 3) : ratio;
    // The shape lies on its longer side; "ends" is the side the semicircles or the triangle sit on.
    const long = ratio >= 1 ? got.length : got.width, short = ratio >= 1 ? got.width : got.length, out = [], f = Math.min(190, 330 / wide, 440 / (wide + semis / 2)), bw = wide * f, bh = f;
    let x = 280 - bw / 2, y = 44, H;
    const rect = (extra = '') => out.push(`<rect x="${at1(x)}" y="${at1(y)}" width="${at1(bw)}" height="${at1(bh)}" ${pen(2.5)}${extra}/>`), below = () => out.push(word(x + bw / 2, y + bh + 18, long.label));
    if (corners) {
      const c = within(got.corner?.n && Math.max(L || 0, w || 0) ? got.corner.n / Math.min(L || w, w || L) : 0.2, 0.12, 0.35) * bh; if (!got.corner) return '';
      rect(); for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) out.push(stroke(`M${at1(i ? x + bw - c : x + c)},${at1(j ? y + bh : y)} v${at1(j ? -c : c)} h${at1(i ? c : -c)}`, 1.5, true));
      below(); out.push(word(x - 10, y + bh / 2, short.label, 'end'), word(x + c / 2, y - 11, got.corner.label), word(x + bw + 8, y + c / 2, got.corner.label, 'start')); H = y + bh + 54;
    } else if (circleHole) {
      if (!round || !/\b(cut|removed|hole|inside|inscribed|touch\w*)\b/i.test(stem)) return '';
      const size = Math.min(L || w || 0, w || L || 0); if (round.n && size && round.n > size * 1.001) return '';
      const r = within(round.n && size ? round.n / size : 0.6, 0.2, 1) * bh / 2, c = [x + bw / 2, y + bh / 2];
      rect(); out.push(`<circle cx="${at1(c[0])}" cy="${at1(c[1])}" r="${at1(r)}" ${pen(2)}/>`, `<circle cx="${at1(c[0])}" cy="${at1(c[1])}" r="2.5" fill="currentColor"/>`, stroke(`M${at1(got.radius ? c[0] : c[0] - r)},${at1(c[1])} H${at1(c[0] + r)}`, 1.5), word(got.radius ? c[0] + r / 2 : c[0], c[1] - 11, round.label));
      below(); out.push(word(x - 10, y + bh / 2, short.label, 'end')); H = y + bh + 54;
    } else {
      // Which side it sits on: a matching diameter, or the words; a square has no choice to make.
      const sits = squareOnly ? short : round?.n && L && w ? (Math.abs(round.n / w - 1) < 0.01 ? got.width : Math.abs(round.n / L - 1) < 0.01 ? got.length : null) : /\b(?:width|shorter|short|ends?)\b/i.test(t.left()) ? (/\bwidth\b/i.test(t.left()) ? got.width : short) : /\b(?:longer|long|length)\b/i.test(t.left()) ? long : null;
      if (!sits || (/\b(cut|removed)\b/i.test(stem))) return '';
      const onEnd = sits === short, r = (onEnd ? bh : bw) / 2, roofN = got.roof?.n, unit = long.n ? bw / long.n : 0;
      if (semis && onEnd) {
        x = 280 - (bw + r * semis) / 2 + (semis === 2 ? r : 0);
        out.push(stroke(`M${at1(x)},${at1(y)} H${at1(x + bw)} A${at1(r)},${at1(r)} 0 0 1 ${at1(x + bw)},${at1(y + bh)} H${at1(x)} ${semis === 2 ? `A${at1(r)},${at1(r)} 0 0 1 ${at1(x)},${at1(y)}` : 'Z'}`, 2.5), stroke(`M${at1(x + bw)},${at1(y)} v${at1(bh)}${semis === 2 ? ` M${at1(x)},${at1(y)} v${at1(bh)}` : ''}`, 1.5, true));
        below(); out.push(word(semis === 2 ? x + 8 : x - 10, y + bh / 2, short.label, semis === 2 ? 'start' : 'end')); if (got.radius) out.push(stroke(`M${at1(x + bw)},${at1(y + bh / 2)} h${at1(r)}`, 1.5), word(x + bw + r / 2, y + bh / 2 - 11, got.radius.label));
        H = y + bh + 54;
      } else {
        if (semis === 2) return '';
        // Standing on the side opposite the join, with the dome or roof on top.
        const base = onEnd ? short : long, up = onEnd ? long : short, scale = onEnd ? 0.62 : 0.62, W2 = (onEnd ? bh : bw) * scale, H2 = (onEnd ? bw : bh) * scale, top = semis ? W2 / 2 : within(roofN && unit ? roofN * unit * scale / W2 : 0.5, 0.25, 1) * W2, lx = 280 - W2 / 2, ty = 34 + top;
        out.push(stroke(`M${at1(lx)},${at1(ty)} V${at1(ty + H2)} h${at1(W2)} V${at1(ty)}`, 2.5), stroke(`M${at1(lx)},${at1(ty)} h${at1(W2)}`, 1.5, true), stroke(semis ? `M${at1(lx)},${at1(ty)} A${at1(W2 / 2)},${at1(W2 / 2)} 0 0 1 ${at1(lx + W2)},${at1(ty)}` : `M${at1(lx)},${at1(ty)} L280,${at1(34)} L${at1(lx + W2)},${at1(ty)}`, 2.5));
        out.push(word(280, ty + H2 + 18, base.label), word(lx - 10, ty + H2 / 2, up.label, 'end')); if (got.roof) out.push(stroke(`M280,34 V${at1(ty)}`, 1.5, true), word(287, ty - top * 0.3, got.roof.label, 'start')); if (got.radius) out.push(stroke(`M280,${at1(ty)} h${at1(W2 / 2)}`, 1.5), word(280 + W2 / 4, ty - 11, got.radius.label));
        H = ty + H2 + 54;
      }
    }
    const what = `${squareOnly ? 'Square' : 'Rectangle'} with ${corners ? 'squares cut from its corners' : circleHole ? 'a circle' : tri ? 'a triangle on top' : semis === 2 ? 'two semicircles' : 'a semicircle'}`;
    return svgBox(Math.round(H), what, Object.entries(got).map(([k, v]) => `${k} ${v.label}`).join(', '), out);
  }

  // Joined shapes with letters: sectors, triangles, rectangles and semicircles that share points. Each is placed next to what is
  // already there, then every stated length and angle is measured on the result; if one is off, there is no picture.
  function readJoined(stem) {
    const c = { sectors: [], tris: [], rects: [], semis: [], on: [], lens: [], angles: [], equal: [], segs: [], tangents: [] }, t = taker(stem); let bad = false, centre = '';
    const seg = x => { const k = [...x].sort().join(''); if (k[0] !== k[1] && !c.segs.includes(k)) c.segs.push(k); };
    const sector = (n, o) => { if (n && !c.sectors.some(s => s.name === n)) c.sectors.push({ name: n, o: o || '' }); };
    t.eat(/\b(?:[Tt]he |[Aa] )?(?:minor )?sector ([A-Z]{3})\b(?: of (?:a|the) circle)?(?:,? (?:with |and )?centre ([A-Z])\b)?|\b([A-Z]{3}) is a (?:minor )?sector\b(?: of (?:a|the) circle)?(?:,? (?:with |and )?centre ([A-Z])\b)?/g, (_, a, b, d, e) => sector(a || d, b || e));
    const order = []; // which sector a later "radius" or "angle" belongs to
    t.eat(/,?\s*(?:with |and |whose )?(?:a )?centre (?:is |at )?([A-Z])\b/g, (_, o) => { if (centre && centre !== o) bad = true; centre = o; });
    t.take(/\bangle ([A-Z]{3})\s*(?:=|is)\s*/, (v, m) => c.angles.push({ at: m[1], ...v }), true);
    t.eat(/\bangle ([A-Z]{3}) is (?:a )?right[- ]angled?\b/g, (_, a) => c.angles.push({ at: a, n: 90, label: '90°' }));
    t.take(/\b([A-Z]{2})\s*(?:=|is|has length)\s*(?![A-Z]{2}\b)/, (v, m) => { c.lens.push({ at: m[1], ...v }); seg(m[1]); });
    t.eat(/\b([A-Z]{2})\s*=\s*([A-Z]{2})\b/g, (_, a, b) => { c.equal.push([a, b]); seg(a); seg(b); });
    t.take(new RegExp(RADIUS_IS.source), v => { if (c.sectors.length !== 1 || order.length) bad = true; order.push(v); });
    t.take(new RegExp(ANGLE_IS.source), v => { if (c.sectors.length !== 1) bad = true; else c.sectors[0].angle = v; }, true);
    const tri = (n, words = '') => { if (!c.tris.includes(n)) c.tris.push(n); [0, 1, 2].forEach(i => seg(n[i] + n[(i + 1) % 3])); if (/equilateral/i.test(words)) c.equal.push([n.slice(0, 2), n.slice(1)], [n.slice(0, 2), n[0] + n[2]]); };
    t.eat(/\b(?:(right[- ]angled|equilateral|isosceles) )?triangle ([A-Z]{3})\b(?: (?:is |which is )?right[- ]angled at ([A-Z])\b)?|\b([A-Z]{3}) is an? (?:(right[- ]angled|equilateral|isosceles) )?triangle\b(?:,? (?:(?:which is )?right[- ]angled|with (?:a )?right[- ]angle) at ([A-Z])\b)?/g, (_, w, n, r, n2, w2, r2) => { const T = n || n2, at = r || r2; tri(T, w || w2); if (at) { const o = [...T].filter(x => x !== at); if (o.length !== 2) bad = true; c.angles.push({ at: o[0] + at + o[1], n: 90, label: '90°' }); } });
    t.eat(/\b(rectangle|square) ([A-Z]{4})\b|\b([A-Z]{4}) is a (rectangle|square)\b/g, (_, k, n, n2, k2) => { const R = n || n2; if (!c.rects.some(r => r.name === R)) c.rects.push({ name: R, square: (k || k2) === 'square' }); [0, 1, 2, 3].forEach(i => seg(R[i] + R[(i + 1) % 4])); });
    t.eat(/(?:\b[Aa] )?\bsemi-?circle (?:has |is )?(?:drawn |joined |attached )?(?:with |on |to )?(?:the )?(?:diameter |side )?([A-Z]{2})\b(?: as (?:its )?diameter)?|\b([A-Z]{2}) is (?:a|the) diameter of (?:a|the) semi-?circle\b/g, (_, a, b) => { c.semis.push(a || b); seg(a || b); });
    t.eat(/\b(?:[Tt]he )?points ([A-Z]) and ([A-Z]) (?:lie|are) on ([A-Z]{2}) and ([A-Z]{2})(?: respectively)?/g, (_, p, q, a, b) => c.on.push({ p, line: a }, { p: q, line: b }));
    t.eat(/\b(?:[Tt]he )?(?:point )?([A-Z]) (?:lies|is(?: a| the)? point|is) on (?:the (?:line|side|radius) )?([A-Z]{2})\b( (?:produced|extended))?/g, (_, p, l, far) => c.on.push({ p, line: l, far: !!far }));
    t.eat(/\b(?:[Tt]he )?(?:point )?([A-Z]) is the midpoint of ([A-Z]{2})\b/g, (_, p, l) => { c.on.push({ p, line: l }); c.equal.push([l[0] + p, p + l[1]]); });
    t.eat(/\b([A-Z]{2}) (?:is|and) (?:perpendicular to )([A-Z]{2})\b/g, (_, a, b) => { seg(a); c.tangents.push({ line: a, to: b }); });
    t.eat(/\b([A-Z]{2}) is (?:a|the) tangent to the (?:circle|arc(?: [A-Z]{2})?|sector)(?: at ([A-Z]))?/g, (_, a, p) => { seg(a); c.tangents.push({ line: a, touch: p || '' }); });
    t.eat(/\b(?:arc|shape|figure|region|logo|badge|design|template|garden|plot|field|window|plan|area|compound shape) [A-Z]{2,7}\b|\b[A-Z]{4,7}\b(?= (?:is|consists|shows))/g, () => {});
    t.eat(/\b(?:chord|line|lines|side|sides) ([A-Z]{2})\b/g, (_, a) => seg(a));
    for (const s of c.sectors) { s.o ||= centre || (s.name.includes('O') ? 'O' : ''); if (!s.name.includes(s.o) || !s.o) bad = true; s.ends = [...s.name].filter(x => x !== s.o); if (s.ends.length !== 2) bad = true; s.ends.forEach(e => seg(s.o + e)); }
    if (order[0]) c.lens.push({ at: c.sectors[0]?.o + c.sectors[0]?.ends?.[0], ...order[0] });
    if (bad || !t.clear() || /\b[A-Z]{1,5}\b/.test(t.left().replace(/\b(?:A|The|In|It|Given) (?=[a-z])/g, '')) || /\b(tangents?|parallel|bisects?|intersects?|meets?|perpendicular|reflex|major|produced|extended|circles|semi-?circles|equidistant|similar|congruent|quadrilateral|parallelogram|trapezium|kite|rhombus|midpoint)\b/i.test(t.left())) return null;
    return c;
  }
  function placeJoined(c, guess) {
    // Letters stand for a made-up size when the question has no numbers of that sort.
    const fill = (list, angle) => {
      const ls = [...new Set(list.filter(v => v.n === null).flatMap(v => v.v.match(/[a-zθα]/g)))];
      return list.map(v => { if (v.n != null) return v; const f = guess && ls.length === 1 && (angle || list.every(x => x.n === null || x.n === 90)) && compileFn(ROOT(v.v).replace(/(?<![a-z])[a-zθα](?![a-z])/g, 'x')), n = f ? f(angle ? (v.rad ? 50 * DEG : 50) : 1) : null; return { ...v, n: n > 0 ? (angle && v.rad ? n / DEG : n) : null }; });
    };
    const lens = fill(c.lens), angles = fill(c.angles, true), P = {}, key = s => [...s].sort().join(''), dist = (a, b) => Math.hypot(P[a][0] - P[b][0], P[a][1] - P[b][1]);
    for (const s of c.sectors) if (s.angle) angles.push({ at: s.ends[0] + s.o + s.ends[1], ...fill([s.angle], true)[0], own: true });
    for (const g of c.tangents) { // a right angle where the line touches or meets
      const s = c.sectors.find(x => g.touch ? x.ends.includes(g.touch) : x.ends.some(e => g.line?.includes(e)));
      if (g.to) { const on = c.on.find(o => g.line.includes(o.p) && key(o.line) === key(g.to)), foot = on ? on.p : [...g.line].find(x => g.to.includes(x)); if (!foot) return null; const o = [...g.to].find(x => x !== foot); angles.push({ at: g.line.replace(foot, '') + foot + o, n: 90, label: '90°' }); } else { const p = g.touch || s?.ends.find(e => g.line.includes(e)); if (!s || !g.line.includes(p)) return null; angles.push({ at: s.o + p + g.line.replace(p, ''), n: 90, label: '90°' }); }
    }
    const L = {}; for (const l of lens) if (l.n) L[key(l.at)] = l.n;
    for (let i = 0; i < 4; i++) { for (const [a, b] of c.equal) { if (L[key(a)] && !L[key(b)]) L[key(b)] = L[key(a)]; if (L[key(b)] && !L[key(a)]) L[key(a)] = L[key(b)]; } for (const s of c.sectors) { const [a, b] = s.ends.map(e => key(s.o + e)); if (L[a] && !L[b]) L[b] = L[a]; if (L[b] && !L[a]) L[a] = L[b]; } }
    const big = Math.max(...Object.values(L), 0) || 1, same = [...c.equal, ...c.sectors.map(s => s.ends.map(e => s.o + e))].map(e => e.map(key));
    // A point on a line from v looks the same from v as the end of that line.
    const ray = (v, p) => { const o = c.on.find(x => x.p === p && x.line.includes(v)); return o ? o.line.replace(v, '') : p; }, sameAngle = (a, v, p, q) => a.at[1] === v && key(ray(v, a.at[0]) + ray(v, a.at[2])) === key(ray(v, p) + ray(v, q));
    const angleAt = (v, p, q) => angles.find(a => a.n && sameAngle(a, v, p, q))?.n ?? null;
    const heart = () => { const v = Object.values(P); return [0, 1].map(i => v.reduce((s, p) => s + p[i], 0) / v.length); };
    const turnBy = (o, p, deg, r) => { const u = towards(P[o], P[p]), a = deg * DEG; return [P[o][0] + r * (u[0] * Math.cos(a) - u[1] * Math.sin(a)), P[o][1] + r * (u[0] * Math.sin(a) + u[1] * Math.cos(a))]; };
    // The side of a–b with nothing on it yet (left when all is in one line).
    const outside = (a, b) => { const h = heart(), x = (P[b][0] - P[a][0]) * (h[1] - P[a][1]) - (P[b][1] - P[a][1]) * (h[0] - P[a][0]); return x > big * big * 1e-6 ? -1 : 1; };
    const addTri = T => {
      const there = [...T].filter(x => P[x]), free = [...T].filter(x => !P[x]); if (free.length === 3) { P[T[0]] = [0, 0]; } if (free.length === 0) return true; if (free.length === 2) return false;
      const sides = {}, at = {}; [...T].forEach((v, i) => { const p = T[(i + 1) % 3], q = T[(i + 2) % 3], k = key(p + q), n = P[p] && P[q] ? dist(p, q) : L[k]; if (n) sides[k] = { n }; const g = angleAt(v, p, q); if (g) at[v] = { n: g }; });
      if (free.length === 3) { const r = solveTriangle({ V: [...T], sides, angles: at, same: same.filter(e => e.every(k => [...k].every(x => T.includes(x)))) }); if (!r) return null; const known = [...T].findIndex((v, i) => sides[key(T[(i + 1) % 3] + T[(i + 2) % 3])]), k = known < 0 ? big / Math.max(...r.s) : sides[key(T[(known + 1) % 3] + T[(known + 2) % 3])].n / r.s[known]; P[T[1]] = [r.s[2] * k, 0]; P[T[2]] = turnBy(T[0], T[1], r.ang[0], r.s[1] * k); return true; }
      const V = [there[0], there[1], free[0]], r = solveTriangle({ V, sides, angles: at, same: same.filter(e => e.every(k => [...k].every(x => T.includes(x)))) }); if (!r) return null;
      P[free[0]] = turnBy(V[0], V[1], outside(V[0], V[1]) * r.ang[0], r.s[1] * dist(V[0], V[1]) / r.s[2]); return true;
    };
    const addSector = s => {
      const [a, b] = s.ends, g = angleAt(s.o, a, b), r = L[key(s.o + a)] || big;
      if (!P[s.o]) { if (P[a] || P[b]) return false; P[s.o] = [0, 0]; P[a] = [r, 0]; P[b] = turnBy(s.o, a, g ?? 60, r); return true; }
      if (P[a] && P[b]) return true; if (!P[a] && !P[b]) return false;
      const [p, q] = P[a] ? [a, b] : [b, a]; P[q] = turnBy(s.o, p, outside(s.o, p) * (g ?? 60), dist(s.o, p)); return true;
    };
    const addRect = R => {
      const i = [0, 1, 2, 3].find(k => P[R.name[k]] && P[R.name[(k + 1) % 4]]), v = [...R.name], side = k => L[key(v[k % 4] + v[(k + 1) % 4])] || L[key(v[(k + 2) % 4] + v[(k + 3) % 4])];
      if (v.every(x => P[x])) return true; if (v.some(x => P[x]) && i === undefined) return false;
      const w0 = side(0), h0 = side(1), w = w0 || (R.square ? h0 : 0) || (h0 || big) * 1.6, h = h0 || (R.square ? w0 : 0) || w / 1.6;
      if (i === undefined) { P[v[0]] = [0, 0]; P[v[1]] = [w, 0]; P[v[2]] = [w, h]; P[v[3]] = [0, h]; return true; }
      const a = v[i], b = v[(i + 1) % 4], o = outside(a, b), up = (R.square ? dist(a, b) : i % 2 ? w : h); P[v[(i + 2) % 4]] = turnBy(b, a, -o * 90, up); P[v[(i + 3) % 4]] = turnBy(a, b, o * 90, up); return true;
    };
    const angleOf = s => { const [a, v, b] = [...s].map(x => P[x]), u = towards(v, a), w = towards(v, b); return Math.acos(within(u[0] * w[0] + u[1] * w[1], -1, 1)) / DEG; };
    const size = Object.entries(L), addOn = o => {
      const [a, b] = o.line; if (P[o.p]) return true; if (!P[a] || !P[b]) return false;
      const want = [...size.filter(([k]) => k.includes(o.p) && P[k.replace(o.p, '')]).map(([k, n]) => () => (dist(k[0], k[1]) - n) / big * 60), ...angles.filter(g => g.n && g.at.includes(o.p) && [...g.at].every(x => x === o.p || P[x])).map(g => () => (angleOf(g.at) - g.n)), ...c.equal.filter(e => e.join('').includes(o.p) && [...e.join('')].every(x => x === o.p || P[x])).map(([x, y]) => () => (dist(x[0], x[1]) - dist(y[0], y[1])) / big * 60)];
      const put = t => { P[o.p] = [0, 1].map(i => P[a][i] + t * (P[b][i] - P[a][i])); return want.reduce((s, w) => s + w() ** 2, 0); }, [from, to] = o.far ? [1.02, 4] : [0.02, 0.98];
      if (!want.length) { put(o.far ? 1.45 : 0.55); return true; }
      let best = [1e9, 0]; for (let t = from; t <= to; t += 0.002) { const e = put(t); if (e < best[0]) best = [e, t]; } for (let d = 0.001; d > 1e-6; d /= 2) for (const t of [best[1] - d, best[1] + d]) { const e = put(t); if (e < best[0]) best = [e, t]; }
      put(best[1]); return true;
    };
    // Start with whatever is fixed best, then add shapes as their points appear.
    const known = T => [...T].reduce((n, v, i) => n + (L[key(v + T[(i + 1) % 3])] ? 1 : 0) + (angleAt(v, T[(i + 1) % 3], T[(i + 2) % 3]) ? 1 : 0), 0);
    const seeds = [...c.rects.map(r => [9, () => addRect(r)]), ...c.sectors.map(s => [c.on.some(o => s.ends.includes(o.p)) ? 0 : angleAt(s.o, ...s.ends) ? 8 : 1, () => addSector(s)]), ...c.tris.map(T => [known(T) >= 3 ? 7 : known(T), () => addTri(T)])].sort((a, b) => b[0] - a[0]);
    if (!seeds.length || seeds[0][1]() === null) return null;
    const jobs = [...c.on.map(o => () => addOn(o)), ...c.tris.map(T => () => addTri(T)), ...c.sectors.map(s => () => addSector(s)), ...c.rects.map(r => () => addRect(r))];
    for (let i = 0; i < 6; i++) for (const j of jobs) if (j() === null) return null;
    const all = new Set([...c.segs.join(''), ...c.on.map(o => o.p)]); if ([...all].some(x => !P[x])) return null;
    const names = Object.keys(P), span = Math.max(...names.flatMap(a => names.map(b => dist(a, b))));
    if (names.some((a, i) => names.slice(i + 1).some(b => dist(a, b) < span * 0.06))) return null; // too close to label
    if (size.some(([k, n]) => P[k[0]] && P[k[1]] && Math.abs(dist(k[0], k[1]) / n - 1) > 0.02) || angles.some(g => ![...g.at].every(x => P[x]) || (g.n && Math.abs(angleOf(g.at) - g.n) > 1)) || same.some(([a, b]) => Math.abs(dist(a[0], a[1]) / dist(b[0], b[1]) - 1) > 0.02)) return null;
    return { P, angles };
  }
  function joinedNamed(stem, text) {
    const c = readJoined(stem); if (!c || c.sectors.length + c.tris.length + c.rects.length + c.semis.length < 1 || c.sectors.length + c.tris.length + c.rects.length + c.semis.length + c.on.length < 2) return '';
    const r = placeJoined(c, true) || placeJoined(c, false); if (!r) return '';
    const { P, angles } = r;
    for (const m of text.slice(stem.length).matchAll(/\b(angle )?([A-Z]{2,3})\b/g)) if (m[2].length === 2 || m[1]) for (let i = 0; i + 1 < m[2].length; i++) { const k = [m[2][i], m[2][i + 1]].sort().join(''); if (k[0] !== k[1] && P[k[0]] && P[k[1]] && !c.segs.includes(k) && !c.sectors.some(s => [...s.ends].sort().join('') === k)) c.segs.push(k); }
    const names = Object.keys(P), heart = [0, 1].map(i => names.reduce((s, v) => s + P[v][i], 0) / names.length), curves = [];
    for (const s of c.sectors) { const o = P[s.o], R = Math.hypot(P[s.ends[0]][0] - o[0], P[s.ends[0]][1] - o[1]), [a, b] = s.ends.map(e => Math.atan2(P[e][1] - o[1], P[e][0] - o[0])); let d = b - a; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; curves.push(Array.from({ length: 41 }, (_, i) => [o[0] + R * Math.cos(a + d * i / 40), o[1] + R * Math.sin(a + d * i / 40)])); }
    const cutOut = /\b(removed|cut out|cut from|inside)\b/i.test(stem);
    for (const s of c.semis) { const [p, q] = [P[s[0]], P[s[1]]], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], R = Math.hypot(q[0] - p[0], q[1] - p[1]) / 2, a = Math.atan2(p[1] - m[1], p[0] - m[0]), side = (q[0] - p[0]) * (heart[1] - p[1]) - (q[1] - p[1]) * (heart[0] - p[0]) > 0 ? 1 : -1, d = (cutOut ? -1 : 1) * side * Math.PI; curves.push(Array.from({ length: 41 }, (_, i) => [m[0] + R * Math.cos(a + d * i / 40), m[1] + R * Math.sin(a + d * i / 40)])); }
    const every = [...names.map(v => P[v]), ...curves.flat()], lo = [0, 1].map(i => Math.min(...every.map(p => p[i]))), hi = [0, 1].map(i => Math.max(...every.map(p => p[i]))), f = Math.min(380 / (hi[0] - lo[0]), 250 / (hi[1] - lo[1])), page = p => [280 + (p[0] - (lo[0] + hi[0]) / 2) * f, 42 + (hi[1] - p[1]) * f], H = Math.round(42 + (hi[1] - lo[1]) * f + 76);
    const Q = Object.fromEntries(names.map(v => [v, page(P[v])])), mid = page(heart), out = [];
    for (const s of c.segs) out.push(stroke(`M${Q[s[0]].map(at1)} L${Q[s[1]].map(at1)}`, 2.2));
    for (const o of c.on) { const e = [...o.line].sort((a, b) => Math.hypot(...[0, 1].map(i => Q[b][i] - Q[o.p][i])) - Math.hypot(...[0, 1].map(i => Q[a][i] - Q[o.p][i])))[0]; out.push(stroke(`M${Q[e].map(at1)} L${Q[o.p].map(at1)}`, 2.2)); }
    for (const l of curves) out.push(stroke('M' + l.map(p => page(p).map(at1)).join(' L'), 2.5));
    const seen = new Set();
    for (const g of angles) { const k = g.at[1] + [g.at[0], g.at[2]].sort().join(''); if (g.label && !seen.has(k)) { seen.add(k); out.push(...corner(Q[g.at[0]], Q[g.at[1]], Q[g.at[2]], g.label)); } }
    for (const l of c.lens) {
      const p = Q[l.at[0]], q = Q[l.at[1]], u = towards(p, q), m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; let g = [u[1], -u[0]]; if (g[0] * (mid[0] - m[0]) + g[1] * (mid[1] - m[1]) > 0) g = [-g[0], -g[1]];
      const hits = z => out.some(t => { const k = t.match(/^<text x="([-\d.]+)" y="([-\d.]+)"/); return k && Math.abs(k[1] - z[0]) < 36 && Math.abs(k[2] - 5 - z[1]) < 15; }), spot = d => [m[0] + d[0] * 24, m[1] + d[1] * 15];
      if (hits(spot(g)) && !hits(spot([-g[0], -g[1]]))) g = [-g[0], -g[1]]; // not on top of an angle
      // A length with another point part-way along it gets its own measuring line, clear of the shorter lengths.
      const long = Math.hypot(q[0] - p[0], q[1] - p[1]), over = names.some(v => { const d = [Q[v][0] - p[0], Q[v][1] - p[1]], k = d[0] * u[0] + d[1] * u[1]; return k > 2 && k < long - 2 && Math.abs(d[0] * u[1] - d[1] * u[0]) < 2; }), off = over ? 34 : 0;
      if (over) { const e = [p, q].map(z => [z[0] + g[0] * off, z[1] + g[1] * off]); out.push(stroke(`M${e[0].map(at1)} L${e[1].map(at1)}` + e.map(z => ` M${at1(z[0] - g[0] * 5)},${at1(z[1] - g[1] * 5)} L${at1(z[0] + g[0] * 5)},${at1(z[1] + g[1] * 5)}`).join(''), 1.2)); }
      out.push(word(m[0] + g[0] * (11 + off), m[1] + g[1] * (15 + off), l.label, anchorFor(g[0])));
    }
    for (const v of names) { const u = towards(mid, Q[v]); out.push(nameAt(Q[v][0] + u[0] * 16, Q[v][1] + u[1] * 16, v)); }
    const list = (w, l) => l.map(x => `${w} ${x}`);
    const said = [...c.lens.map(l => `${l.at} = ${l.label}`), ...angles.filter(a => a.label).map(a => `angle ${a.at} = ${a.label}`)];
    return svgBox(H, [...c.rects.map(x => `${x.square ? 'square' : 'rectangle'} ${x.name}`), ...list('triangle', c.tris), ...list('sector', c.sectors.map(s => s.name)), ...list('semicircle on', c.semis)].join(', ').replace(/^./, x => x.toUpperCase()), [...new Set(said)].join(', ') || 'sizes not given', out);
  }
  function solid(text) {
    const all = plainMaths(text); let stem = givenPart(all); if (!stem.trim()) stem = askedFirst(all);
    if (/VECTOR|\\/.test(stem)) return '';
    return roundSolid(stem) || edgeSolid(stem, all) || joinedPlain(stem) || joinedNamed(stem, all);
  }
  // The drawing for a question, worked out once: lists are drawn again and again.
  const drawn = new Map();
  function shape(text) {
    const key = String(text || '');
    if (!drawn.has(key)) {
      if (drawn.size > 300) drawn.clear();
      let s = ''; try { s = triangle(key) || circle(key) || solid(key); } catch { /* no picture is always safe */ }
      drawn.set(key, s);
    }
    return drawn.get(key);
  }

  // ---------- Mind maps: {centre, branches: [{label, children: [string]}]} ----------
  const MAP_FILL = ['#CFE3F7', '#D6F0DA', '#FCE0C4', '#E8DAF5', '#FBE8A6', '#F7D4D9', '#CDEFEF'];
  const MAP_LINE = ['#2F6FB0', '#2E7D4F', '#C0671B', '#7B4BB0', '#9A7A00', '#B03A5A', '#1F8A8A'];
  function wrap(text, max = 16) {
    const out = [];
    for (const w of String(text).split(/\s+/).filter(Boolean)) {
      const last = out[out.length - 1];
      if (last && (last + ' ' + w).length <= max) out[out.length - 1] = last + ' ' + w; else out.push(w);
    }
    return out.slice(0, 3);
  }
  function mindmap(spec) {
    if (!spec || typeof spec !== 'object') return '';
    const label = x => String((x && typeof x === 'object' ? x.label : x) ?? '').replace(/\s+/g, ' ').trim().slice(0, 48);
    const centre = label(spec.centre ?? spec.center ?? spec.title);
    const branches = (Array.isArray(spec.branches) ? spec.branches : []).slice(0, 7)
      .map(b => ({ label: label(b), kids: (Array.isArray(b?.children) ? b.children : []).slice(0, 4).map(label).filter(Boolean) })).filter(b => b.label);
    if (!centre || !branches.length) return '';
    // Branches go on the right then the left of the centre; each branch's points stack in a column beside it.
    const ROW = 54, W = 960, sides = [branches.slice(0, Math.ceil(branches.length / 2)), branches.slice(Math.ceil(branches.length / 2))];
    const rows = side => side.reduce((n, b) => n + Math.max(1, b.kids.length), 0) + side.length * 0.4;
    const H = Math.max(340, Math.ceil(Math.max(...sides.map(rows)) * ROW + 40)), cx = W / 2, cy = H / 2;
    const lines = [], boxes = [];
    const node = (x, y, text, fill, stroke, bold, anchor = 'middle', max = 16, ink = '#222') => {
      const ls = wrap(text, max), lh = 17, w = Math.max(...ls.map(l => l.length)) * 8 + 18, h = ls.length * lh + 10;
      const left = anchor === 'start' ? x : anchor === 'end' ? x - w : x - w / 2;
      boxes.push(`<rect x="${left.toFixed(1)}" y="${(y - h / 2).toFixed(1)}" width="${w.toFixed(1)}" height="${h}" rx="10" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`);
      ls.forEach((l, i) => boxes.push(`<text x="${(left + w / 2).toFixed(1)}" y="${(y - h / 2 + 5 + lh * (i + 0.78)).toFixed(1)}" text-anchor="middle" font-size="14" fill="${ink}"${bold ? ' font-weight="bold"' : ''}>${esc(l)}</text>`));
    };
    const line = (x1, y1, x2, y2, c, wd) => lines.push(`<path d="M${x1.toFixed(1)},${y1.toFixed(1)} C${((x1 + x2) / 2).toFixed(1)},${y1.toFixed(1)} ${((x1 + x2) / 2).toFixed(1)},${y2.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}" fill="none" stroke="${c}" stroke-width="${wd}"/>`);
    let colour = 0;
    sides.forEach((side, s) => {
      const dir = s === 0 ? 1 : -1, bx = cx + dir * 205, kx = cx + dir * 300;
      let y = cy - (rows(side) * ROW) / 2;
      for (const b of side) {
        const c = colour++ % 7, n = Math.max(1, b.kids.length), by = y + (n * ROW) / 2;
        b.kids.forEach((k, j) => {
          const ky = y + ROW * (j + 0.5);
          line(bx + dir * 40, by, kx, ky, MAP_LINE[c], 2);
          node(kx, ky, k, '#FFFFFF', MAP_LINE[c], false, dir > 0 ? 'start' : 'end', 20);
        });
        line(cx, cy, bx, by, MAP_LINE[c], 4);
        node(bx, by, b.label, MAP_FILL[c], MAP_LINE[c], true);
        y += (n + 0.4) * ROW;
      }
    });
    node(cx, cy, centre, '#2F6FB0', '#1D4E80', true, 'middle', 16, '#fff');
    const out = [...lines, ...boxes];
    const desc = `Mind map: ${centre}. ${branches.map(b => `${b.label}${b.kids.length ? ': ' + b.kids.join(', ') : ''}`).join('. ')}`;
    return `<svg class="graph mindmap" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(desc)}" xmlns="http://www.w3.org/2000/svg">${out.join('')}</svg>`;
  }

  const api = { compileFn, clean, pointsFit, svg, triangle, circle, shape, mindmap };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof window !== 'undefined') window.Graph = api;
})();
