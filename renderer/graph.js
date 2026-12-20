// Draws graphs and diagrams for questions (economics diagrams, maths function graphs) as SVG.
// The AI or the question bank describes the graph as data; nothing it sends is run as code.
// Spec: {title, x_label, y_label, x: [min, max], y: [min, max], numbers: bool,
//        lines: [{label, fn: "x^2 - 3x + 2"} | {label, points: [[x, y], ...], curve: bool}, dashed: bool],
//        points: [{x, y, label}]}
(function () {
  // ---------- Safe maths expressions: numbers, x, + - * / ^, brackets, a few functions ----------
  const FUNCS = { sin: Math.sin, cos: Math.cos, tan: Math.tan, sqrt: Math.sqrt, abs: Math.abs, exp: Math.exp, ln: Math.log, log: Math.log10 };
  function compileFn(src) {
    const s = String(src || '').toLowerCase().replace(/\s+/g, '').replace(/\*\*/g, '^').replace(/[−–]/g, '-').replace(/×/g, '*').replace(/÷/g, '/');
    if (!s || s.length > 120) return null;
    const toks = s.match(/\d+\.?\d*|\.\d+|[a-z]+|[-+*/^()]/g);
    if (!toks || toks.join('') !== s) return null;
    // Implicit multiplication: 3x, 2(x+1), x(x-1), )(, 2sin(x)
    const t = [];
    toks.forEach((k, i) => {
      const prev = t[t.length - 1];
      const endsValue = prev && (/^[\d.]/.test(prev) || prev === ')' || prev === 'x' || prev === 'pi' || prev === 'e');
      const startsValue = /^[\d.]/.test(k) || k === '(' || /^[a-z]/.test(k);
      if (endsValue && startsValue) t.push('*');
      t.push(k);
    });
    let i = 0;
    const peek = () => t[i], take = () => t[i++];
    // expr := term (('+'|'-') term)*   term := unary (('*'|'/') unary)*   unary := '-' unary | power   power := atom ('^' unary)?
    function expr() { let f = term(); while (peek() === '+' || peek() === '-') { const op = take(), a = f, b = term(); f = op === '+' ? x => a(x) + b(x) : x => a(x) - b(x); } return f; }
    function term() { let f = unary(); while (peek() === '*' || peek() === '/') { const op = take(), a = f, b = unary(); f = op === '*' ? x => a(x) * b(x) : x => a(x) / b(x); } return f; }
    function unary() { if (peek() === '-') { take(); const a = unary(); return x => -a(x); } if (peek() === '+') { take(); return unary(); } return power(); }
    function power() { const a = atom(); if (peek() === '^') { take(); const b = unary(); return x => Math.pow(a(x), b(x)); } return a; }
    function atom() {
      const k = take();
      if (k === undefined) throw 0;
      if (/^[\d.]/.test(k)) { const v = Number(k); if (!Number.isFinite(v)) throw 0; return () => v; }
      if (k === 'x') return x => x;
      if (k === 'pi') return () => Math.PI;
      if (k === 'e') return () => Math.E;
      if (k === '(') { const f = expr(); if (take() !== ')') throw 0; return f; }
      if (FUNCS[k] && peek() === '(') { const fn = FUNCS[k], a = atom(); return x => fn(a(x)); }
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
      if (l?.fn) { const f = compileFn(l.fn); return f ? { ...base, fn: f } : null; }
      const pts = (Array.isArray(l?.points) ? l.points : []).slice(0, 40).map(p => [num(p?.[0]), num(p?.[1])]).filter(p => p[0] !== null && p[1] !== null);
      return pts.length >= 2 ? { ...base, points: pts, curve: !!l.curve } : null;
    }).filter(Boolean);
    const points = (Array.isArray(g.points) ? g.points : []).slice(0, 12).map(p => ({ x: num(p?.x), y: num(p?.y), label: txt(p?.label, 20) })).filter(p => p.x !== null && p.y !== null);
    if (!lines.length && !points.length) return null;
    // No range given: fit the data with a margin.
    const xs = [...lines.flatMap(l => l.points?.map(p => p[0]) || []), ...points.map(p => p.x)];
    const ys = [...lines.flatMap(l => l.points?.map(p => p[1]) || []), ...points.map(p => p.y)];
    const fit = (v, d) => v.length ? [Math.min(0, ...v), Math.max(...v) * 1.15 || 10] : d;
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
        end = l.curve && p.length > 2 ? p[Math.floor((p.length - 1) * 0.7)] : p[p.length - 1];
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
${g.title ? `<text x="${W / 2}" y="20" text-anchor="middle" font-size="14" font-weight="bold">${esc(g.title)}</text>` : ''}
${out.join('\n')}</svg>`;
  }

  // ---------- Triangles: drawn from the question's own words, so the picture can never disagree with the text ----------
  // Reads "In triangle ABC, AB = 8 cm, AC = 5√3 cm and angle BAC = 30°". Anything it is not sure of: null, no picture.
  function plainMaths(t) {
    return String(t || '').replace(/\\(?:overrightarrow|overline|vec|mathbf)\s*\{[^}]*\}/g, ' VECTOR ')
      .replace(/([A-Z])\s*\\(?:wide)?hat\s*\{?\s*([A-Z])\s*\}?\s*([A-Z])/g, ' angle $1$2$3').replace(/\\(?:measured)?angle\b|∠/g, ' angle ').replace(/\\triangle\b|△/g, ' triangle ')
      .replace(/\^\s*\{?\s*\\circ\s*\}?|\\degree\b|\s*\bdegrees\b/g, '°').replace(/\\d?frac\s*\{([^{}]+)\}\s*\{([^{}]+)\}/g, '($1)/($2)').replace(/\\sqrt\s*\{([^{}]+)\}/g, '√$1').replace(/\\sqrt\s*(\d)/g, '√$1')
      .replace(/\\(?:var)?theta\b/g, 'θ').replace(/\\alpha\b/g, 'α').replace(/\\pi\b/g, 'π').replace(/\bAngle\b/g, 'angle')
      .replace(/\\(?:text|mathrm|textrm)\s*\{([^{}]*)\}/g, ' $1 ').replace(/\\[()\[\],;:! ]|\\(?:left|right|quad)\b|[{}$*]/g, ' ').replace(/[−–]/g, '-').replace(/[ \t]+/g, ' ');
  }
  const ROOT = v => v.replace(/√\s*(\d+(?:\.\d+)?)/g, 'sqrt($1)').replace(/π/g, 'pi');
  // Only what is given before the first thing asked: later parts may change the shape or state an answer.
  const givenPart = plain => plain.split(/(?:^|[.?!\n,;]\s*)(?=\(a\)|(?:and |then )?(?:show|prove|find|work out|calculate|determine|write|state|explain|what|which|how|given instead|hence)\b)/i)[0];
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
    if (names.size !== 1 || /VECTOR|\\|\b(similar|congruent|circle|sector|prism|pyramid|tetrahedron|quadrilateral|parallelogram|trapezium|rhombus|bearing|midpoint)\b/i.test(stem)) return null;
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
  const AFTER = /^\s*(?:[,.;:)\n]|$|(?:and|with|where|but|has|is|at|which|contains|subtends|lies?)\b)/;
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

  const ANGLE_IS = /\bangle(?:\s+[A-Z]{3}\b)?(?:\s+(?:at the centre|at [A-Z]\b|of the sector))*\s*(?:of|is|=)?\s*(?=[\d.(πθαa-z])/g;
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
    const o = P[c.O || '*'], unit = (p, q) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; };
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
    for (const g of c.angles) {
      const [p, v, q] = [...g.at].map(x => P[x]), u = unit(v, p), w = unit(v, q), r = 20 + 8 * (used[g.at[1]] = (used[g.at[1]] || 0) + 1), mid = unit([0, 0], [u[0] + w[0], u[1] + w[1]]), half = Math.acos(Math.max(-1, Math.min(1, u[0] * w[0] + u[1] * w[1]))) / 2;
      const far = Math.max(r + 15, (9 + g.label.length * 3.5) / Math.sin(Math.max(0.1, half)));
      out.push(`<path d="M${at1(v[0] + u[0] * r)},${at1(v[1] + u[1] * r)} A${r},${r} 0 0 ${u[0] * w[1] - u[1] * w[0] > 0 ? 1 : 0} ${at1(v[0] + w[0] * r)},${at1(v[1] + w[1] * r)}" ${pen(1.5)}/>`, word(v[0] + mid[0] * far, v[1] + mid[1] * far, g.label));
    }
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
    const all = plainMaths(text), stem = givenPart(all);
    if (/VECTOR|\\|\b(cylinder|sphere|hemisphere|cone|prism|complex|Argand|parametric)\b/i.test(stem) || !/\b(circle|sector|cyclic quadrilateral)\b/i.test(stem)) return '';
    if (/\bsector\b/i.test(stem)) return sector(stem, all);
    if (/\(\s*-?[\d.]+\s*,|\bequation\b/.test(stem)) return circleOnAxes(stem, all);
    return circlePoints(stem, all) || plainCircle(stem);
  }
  // The drawing for a question, worked out once: lists are drawn again and again.
  const drawn = new Map();
  function shape(text) {
    const key = String(text || '');
    if (!drawn.has(key)) {
      if (drawn.size > 300) drawn.clear();
      let s = ''; try { s = triangle(key) || circle(key); } catch { /* no picture is always safe */ }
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

  const api = { compileFn, clean, svg, triangle, circle, shape, mindmap };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof window !== 'undefined') window.Graph = api;
})();
