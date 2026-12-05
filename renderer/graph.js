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
      const left = l.label && end && end[0] + 12 + pretty(l.label).length * 8 > W;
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

  const api = { compileFn, clean, svg };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof window !== 'undefined') window.Graph = api;
})();
