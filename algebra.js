// Maths checker for the phone and web versions, where SymPy (math-worker.js) can't run. Same operations, same answers.
// It compares two answers by trying the same numbers in both, the way Khan Academy's checker does.
// Reads the text that Logic3.toSympy writes.
'use strict';
(root => {
  const UNREAD = 'Could not read this';
  const fail = (m = UNREAD) => { throw new Error(m); };
  const fact = n => { if (n < 0 || !Number.isInteger(n) || n > 170) return NaN; let r = 1; for (let i = 2; i <= n; i++) r *= i; return r; };
  const choose = (n, k) => { if (!Number.isInteger(n) || !Number.isInteger(k) || n < 0) return NaN; if (k < 0 || k > n) return 0; let r = 1; for (let i = 1; i <= k; i++) r = r * (n - k + i) / i; return Math.round(r); };
  // x^(1/3) of a negative x is not real, as in SymPy; whole powers are.
  const FN = {
    sin: Math.sin, cos: Math.cos, tan: Math.tan, sec: x => 1 / Math.cos(x), csc: x => 1 / Math.sin(x), cosec: x => 1 / Math.sin(x), cot: x => 1 / Math.tan(x),
    asin: Math.asin, acos: Math.acos, atan: Math.atan, arcsin: Math.asin, arccos: Math.acos, arctan: Math.atan, sinh: Math.sinh, cosh: Math.cosh, tanh: Math.tanh,
    ln: Math.log, log: (x, b = 10) => Math.log(x) / Math.log(b), sqrt: Math.sqrt, exp: Math.exp, abs: Math.abs, binom: choose,
  };
  const CONST = { e: Math.E, pi: Math.PI };
  const NAMES = [...Object.keys(FN), 'alpha', 'beta', 'gamma', 'delta', 'theta', 'phi', 'lamda', 'mu', 'sigma', 'omega', 'pi'].sort((a, b) => b.length - a.length);
  const WORD = new RegExp(`^(${NAMES.join('|')})(_(?:\\w+|\\([^()]*\\)))?|^[a-zA-Z](_(?:\\w+|\\([^()]*\\)))?`);

  // Text -> { f(values), vars, trig } or a list of them for "(2, 3)".
  function parse(text) {
    const s = String(text).replace(/\[/g, '(').replace(/\]/g, ')').replace(/\*\*/g, '^');
    if (!s.trim() || s.length > 1000) fail();
    const vars = new Set(); let i = 0, trig = false;
    const gap = () => { while (/\s/.test(s[i] || '')) i++; };
    const at = c => { gap(); return s[i] === c; };
    const op = (a, b, fn) => v => fn(a(v), b(v));
    function sum() {
      let a = product();
      for (;;) {
        if (at('+')) { i++; a = op(a, product(), (x, y) => x + y); }
        else if (at('-')) { i++; a = op(a, product(), (x, y) => x - y); }
        else return a;
      }
    }
    function product() {
      let a = signed();
      for (;;) {
        if (at('*')) { i++; a = op(a, signed(), (x, y) => x * y); }
        else if (at('/')) { i++; a = op(a, signed(), (x, y) => x / y); }
        else if (/[\w.(]/.test(s[i] || '')) a = op(a, power(), (x, y) => x * y);
        else return a;
      }
    }
    function signed() { if (at('-')) { i++; const a = signed(); return v => -a(v); } if (at('+')) { i++; return signed(); } return power(); }
    function power() {
      let a = atom();
      while (at('!')) { i++; const b = a; a = v => fact(b(v)); }
      if (at('^')) { i++; a = op(a, signed(), (x, y) => x ** y); }
      return a;
    }
    function bracket() { i++; const list = [sum()]; while (at(',')) { i++; list.push(sum()); } if (!at(')')) fail(); i++; return list; }
    function atom() {
      gap();
      const rest = s.slice(i), n = rest.match(/^(\d+\.?\d*|\.\d+)(e[+-]?\d+(?![\w.]))?/i);
      if (n) { i += n[0].length; const x = Number(n[0]); return () => x; }
      if (s[i] === '(') { const l = bracket(); if (l.length > 1) fail(); return l[0]; }
      const w = rest.match(WORD); if (!w) fail();
      i += w[0].length;
      const name = w[0];
      if (FN[name]) {
        if (!at('(')) fail();
        const l = bracket(); if (l.length > (name === 'log' || name === 'binom' ? 2 : 1) || (name === 'binom' && l.length < 2)) fail();
        if (/^(sin|cos|tan|sec|csc|cosec|cot)$/.test(name)) trig = true;
        return v => FN[name](...l.map(f => f(v)));
      }
      if (name in CONST) return () => CONST[name];
      if (/^[fgh]$/.test(name) && at('(')) { // f(3): some number that depends on 3
        const l = bracket(), key = `${name}()`; vars.add(key);
        return v => l.reduce((a, f) => a * 1.37 + Math.sin(f(v) * 2.1 + 0.3) + f(v), v[key]);
      }
      const key = name.replace(/[()\s]/g, ''); vars.add(key); return v => v[key];
    }
    gap();
    // A point: the brackets hold everything and have a comma in them.
    if (s[i] === '(') { const start = i, l = bracket(); gap(); if (l.length > 1) { if (i < s.length) fail(); return { kind: 'point', list: l.map(f => ({ kind: 'value', f, vars, trig })) }; } i = start; }
    const f = sum(); gap(); if (i < s.length) fail();
    return { kind: 'value', f, vars, trig };
  }

  // Cut at the words and at commas, but not inside brackets.
  function pieces(s, words = 'or|and') {
    const out = []; let depth = 0, last = 0;
    for (const m of s.matchAll(new RegExp(`[()]|,|\\b(?:${words})\\b`, 'g'))) {
      if (m[0] === '(') depth++; else if (m[0] === ')') depth--;
      else if (!depth) { out.push(s.slice(last, m.index)); last = m.index + m[0].length; }
    }
    return [...out, s.slice(last)];
  }
  const allVars = list => new Set(list.flatMap(x => [...x.vars]));
  const equation = (l, r, name) => ({ kind: 'eq', l, r, name, vars: allVars([l, r]), trig: l.trig || r.trig, f: v => l.f(v) - r.f(v) });
  const lone = t => (/^\s*([a-zA-Z](_\(?\w+\)?)?|alpha|beta|gamma|delta|theta|phi|lamda|mu|sigma|omega)\s*$/.test(t) && t.trim() !== 'e' ? t.trim().replace(/[()]/g, '') : '');
  const join = (all, list) => ({ kind: 'range', vars: allVars(list), ends: list.flatMap(x => x.ends), strict: list.flatMap(x => x.strict).sort(), holds: v => (all ? list.every(x => x.holds(v)) : list.some(x => x.holds(v))) });
  // The same reading rules as side() in math-worker.js.
  function side(text) {
    const s = String(text).trim().replace(/(?<=\d),(?=\d{3}(?!\d))/g, '');
    if (s.includes('±')) return side(`${s.replace(/±/g, '+')} or ${s.replace(/±/g, '-')}`);
    const parts = pieces(s), chain = parts.length === 1 && s.match(/^([^<>]+)([<>]=?)([^<>]+)([<>]=?)([^<>]+)$/);
    if (chain) return join(true, [side(chain[1] + chain[2] + chain[3]), side(chain[3] + chain[4] + chain[5])]);
    const both = s.split(/\band\b/), either = s.split(/\bor\b/);
    if (both.length > 1 && both.length === parts.length && both.every(p => /[<>]/.test(p))) return join(true, both.map(side));
    if (either.length > 1 && both.length > 1) { const l = either.map(side); if (l.some(x => x.kind !== 'range')) fail(); return join(false, l); }
    if (parts.length > 1 && parts.every(p => /[<>]/.test(p))) return join(false, parts.map(side));
    if (parts.length > 1 && parts[0].includes('=') && !/[<>]/.test(s)) {
      const left = parts[0].split('=')[0], eqs = parts.map(p => side(p.includes('=') ? p : `${left}=${p}`));
      if (eqs.some(e => e.kind !== 'eq')) fail();
      const names = eqs.map(e => e.name);
      if (names.every(Boolean) && new Set(names).size === names.length && either.length === 1) return { kind: 'point', list: [...eqs].sort((a, b) => (a.name < b.name ? -1 : 1)).map(e => e.r) };
      const vars = allVars(eqs); if (vars.size !== 1) fail();
      const roots = eqs.every(e => e.name && !e.r.vars.size) ? eqs.map(e => e.r.f({})) : null;
      return { kind: 'eq', vars, roots, trig: eqs.some(e => e.trig), f: v => eqs.reduce((a, e) => a * e.f(v), 1) };
    }
    if (parts.length > 1 && !/[=<>]/.test(s)) return { kind: 'set', list: parts.map(parse) };
    const cmp = s.match(/^([^<>=]+)([<>]=?)([^<>=]+)$/);
    if (cmp) {
      const l = one(cmp[1]), r = one(cmp[3]), up = cmp[2][0] === '>', eq = cmp[2].length > 1, f = v => l.f(v) - r.f(v), vars = allVars([l, r]);
      return { kind: 'range', vars, strict: [eq], ends: [{ f, vars }], holds: v => { const d = f(v); return Math.abs(d) < 1e-7 ? eq : up ? d > 0 : d < 0; } };
    }
    const t = s.replace(/^=/, '').split('=');
    if (t.length > 2 || /[<>]/.test(s)) fail();
    if (t.length === 2) { const l = one(t[0]), r = one(t[1]), name = lone(t[0]), e = equation(l, r, name); if (name && !r.vars.size) e.roots = [r.f({})]; else if (lone(t[1]) && !l.vars.size) e.roots = [l.f({})]; return e; }
    return parse(t[0]);
  }
  function one(t) { const x = parse(t); if (x.kind !== 'value') fail(); return x; }

  const close = (a, b) => (Number.isFinite(a) && Number.isFinite(b) ? Math.abs(a - b) <= 1e-9 * Math.max(Math.abs(a), Math.abs(b)) + 1e-12 : false);
  // Fixed "random" values, so one pair always gets the same verdict: small, negative, whole and larger numbers.
  const SPREAD = [i => 0.4 + i * 0.61803 % 1.7, i => -2.6 + i * 0.7548 % 5.1, i => 1 + (i * 7) % 5, i => 2.3 + i * 1.3247 % 9, i => -((i * 5) % 4) - 1];
  const tries = (vars, n = 40) => { const names = [...vars].sort(); return Array.from({ length: names.length ? n : 1 }, (_, k) => Object.fromEntries(names.map((name, j) => [name, SPREAD[(k + j * (1 + (k >> 3))) % SPREAD.length](k * 3 + j * 11 + 1)]))); };
  // Do the two give the same number everywhere both can be worked out?
  function sameValue(u, v) {
    let seen = 0;
    for (const x of tries(new Set([...u.vars, ...v.vars]))) {
      const a = u.f(x), b = v.f(x);
      if (!Number.isFinite(a) || !Number.isFinite(b)) continue;
      if (!close(a, b)) return false;
      seen++;
    }
    if (!seen) { if (!u.vars.size && !v.vars.size) return false; fail('This one is too unusual to check here'); }
    return true;
  }
  // Real roots of f(x) = 0 where the sign changes or the curve touches 0.
  const GRID = (() => { const g = []; for (let x = -60; x <= 60; x += 0.0137) g.push(x); for (let x = 60; x < 1e6; x *= 1.02) g.push(x, -x); for (let x = 0.007; x > 1e-6; x /= 1.6) g.push(x, -x); return [...g, 0].sort((a, b) => a - b); })();
  const TRIG_RANGE = 14;
  function rootsOf(f, trig) {
    const out = [], add = r => { if (!out.some(q => Math.abs(q - r) < 1e-6 * Math.max(1, Math.abs(r)))) out.push(r); };
    const xs = trig ? GRID.filter(x => Math.abs(x) <= TRIG_RANGE) : GRID, ys = xs.map(f);
    for (let i = 1; i < xs.length; i++) {
      let [a, b, fa, fb] = [xs[i - 1], xs[i], ys[i - 1], ys[i]];
      if (fb === 0) { add(b); continue; }
      if (fa === 0) continue;
      if (fa * fb < 0) {
        if (!Number.isFinite(fa * fb)) continue; // next to a 1/0
        const big = Math.max(Math.abs(fa), Math.abs(fb));
        for (let k = 0; k < 80; k++) { const m = (a + b) / 2, fm = f(m); if (fm === 0) { a = b = m; break; } if (fa * fm < 0) { b = m; } else { a = m; fa = fm; } }
        const r = (a + b) / 2; if (Math.abs(f(r)) <= big * 1e-6 + 1e-9) add(r); // a jump to ±∞ (1/x) is not a root
      } else if (i > 1 && Math.abs(fa) <= Math.abs(ys[i - 2]) && Math.abs(fa) <= Math.abs(fb) && ys[i - 2] * fa > 0) {
        let lo = xs[i - 2], hi = b;
        for (let k = 0; k < 90; k++) { const p = lo + (hi - lo) / 3, q = hi - (hi - lo) / 3; if (Math.abs(f(p)) < Math.abs(f(q))) hi = q; else lo = p; }
        const r = (lo + hi) / 2, near = Math.abs(f(r)); if (near < 1e-10 * Math.max(1, Math.abs(ys[i - 2]), Math.abs(f(r + 1)) || 0)) add(Math.abs(r - Math.round(r * 1e4) / 1e4) < 1e-5 ? Math.round(r * 1e4) / 1e4 : r);
      }
    }
    return out;
  }
  const sameList = (a, b) => a.length === b.length && a.every(p => b.some(q => Math.abs(p - q) <= 1e-6 * Math.max(1, Math.abs(p)))) && b.every(q => a.some(p => Math.abs(p - q) <= 1e-6 * Math.max(1, Math.abs(p))));
  function ratio(u, v) { // one equation is a number times the other
    let r = null, seen = 0;
    for (const x of tries(new Set([...u.vars, ...v.vars]))) {
      const a = u.f(x), b = v.f(x); if (!Number.isFinite(a) || !Number.isFinite(b)) continue;
      if (Math.abs(a) < 1e-9 && Math.abs(b) < 1e-9) continue;
      if (Math.abs(b) < 1e-9 || Math.abs(a) < 1e-9) return false;
      if (r === null) r = a / b; else if (!(Math.abs(a / b - r) <= 1e-7 * Math.abs(r))) return false;
      seen++;
    }
    return seen > 3;
  }
  const isZero = e => { const l = tries(e.vars).map(e.f).filter(Number.isFinite); return l.length > 0 && l.every(x => Math.abs(x) < 1e-9); };
  function sameEquation(u, v, step) {
    const zu = isZero(u), zv = isZero(v); if (zu || zv) return zu && zv;
    if (!u.vars.size || !v.vars.size) return false;
    if (ratio(u, v)) return true;
    const vars = [...new Set([...u.vars, ...v.vars])], trig = u.trig || v.trig;
    if (vars.length === 1) {
      const x = vars[0], find = e => (e.roots ? [...new Set(e.roots)] : rootsOf(t => e.f({ [x]: t }), trig)), a = find(u), b = find(v);
      if (sameList(a, b)) { if (!a.length) fail('This one is too unusual to check here'); return true; }
      // "sin x = 1/2" then "x = pi/6": one answer picked out of the endless list.
      return !!(step && u.trig && v.roots && v.roots.every(r => Math.abs(u.f({ [x]: r })) < 1e-9));
    }
    // A formula turned round: "v = u + at" and "t = (v - u)/a". Give the other letters numbers and compare what is left.
    return [v.name, u.name].some(target => {
      if (!target || !u.vars.has(target) || !v.vars.has(target)) return false;
      let seen = 0;
      for (const at of tries(new Set(vars), 12)) {
        const f = e => t => e.f({ ...at, [target]: t }), a = rootsOf(f(u), trig), b = rootsOf(f(v), trig);
        if (!a.length && !b.length) continue;
        // In working, "u = √(v² − 2as)" may leave the negative root out: lengths and speeds are positive.
        if (!sameList(a, b) && !(step && b.length && target === v.name && b.every(p => sameList([p], a.filter(q => Math.abs(p - q) <= 1e-6 * Math.max(1, Math.abs(p))))))) return false;
        if (++seen >= 5) break;
      }
      return seen >= 3;
    });
  }
  function sameRange(u, v) {
    const vars = [...new Set([...u.vars, ...v.vars])];
    if (vars.length !== 1) {
      if (!vars.length) return u.holds({}) === v.holds({});
      if (String(u.strict) !== String(v.strict)) return false;
      return tries(new Set(vars), 400).every(x => u.holds(x) === v.holds(x));
    }
    const x = vars[0], ends = [...u.ends, ...v.ends].filter(e => e.vars.size).flatMap(e => rootsOf(t => e.f({ [x]: t }))).sort((a, b) => a - b);
    const at = [-1e5, 1e5, ...ends, ...ends.slice(1).map((r, i) => (r + ends[i]) / 2), ...ends.flatMap(r => [r - 1e-3, r + 1e-3]), 0.123, -0.123];
    return at.every(t => u.holds({ [x]: t }) === v.holds({ [x]: t }));
  }
  function same(u, v, step) {
    const k = [u.kind, v.kind];
    if (k.includes('set')) return k[0] === k[1] && u.list.length === v.list.length && u.list.every(p => v.list.some(q => same(p, q)));
    if (k.includes('point')) return k[0] === k[1] && u.list.length === v.list.length && u.list.every((p, i) => same(p, v.list[i]));
    if (k.includes('range')) return k[0] === k[1] && sameRange(u, v);
    if (k[0] === 'eq' && k[1] === 'eq') return sameEquation(u, v, step);
    const val = e => (e.kind === 'eq' && e.name ? e.r : e), a = val(u), b = val(v); // "x = 2" against "2"
    return a.kind === 'value' && b.kind === 'value' && sameValue(a, b);
  }

  const check = ({ a, b }) => ({ equal: same(side(a), side(b)) });
  function steps({ lines }) {
    let prev = null;
    return (lines || []).slice(0, 40).map(line => {
      try {
        const cur = side(line), sum = cur.kind === 'eq' && !cur.vars.size; // "6 = 6" is a check, not a step
        const ok = sum ? isZero(cur) : prev ? same(prev, cur, true) : true;
        if (!sum) prev = cur;
        return { line, ok };
      } catch { return { line, ok: null, error: 'Could not read this line' }; }
    });
  }
  // An integral is right if its gradient is the function we started with.
  function antideriv({ a, b, v = 'x' }) {
    const s = side(a), e = s.kind === 'eq' && s.name ? s.r : s, g = one(b); if (e.kind !== 'value') fail();
    let seen = 0, ok = true;
    for (const at of tries(new Set([...e.vars, ...g.vars, v]))) {
      const f = t => e.f({ ...at, [v]: t }), x = at[v], d = h => (8 * (f(x + h) - f(x - h)) - (f(x + 2 * h) - f(x - 2 * h))) / (12 * h), slope = (16 * d(5e-3) - d(1e-2)) / 15, want = g.f(at);
      if (!Number.isFinite(slope) || !Number.isFinite(want)) continue;
      seen++; if (Math.abs(slope - want) > 1e-5 * Math.max(1, Math.abs(want), Math.abs(f(x)))) { ok = false; break; }
    }
    if (!seen) fail('This one is too unusual to check here');
    return { equal: ok, hasC: e.vars.has('c') || e.vars.has('C') };
  }
  const ops = { warm: () => true, check, steps, antideriv };
  // The same shape as window.api.math
  const run = async (op, args) => { try { return { ok: true, data: ops[op](args || {}) }; } catch (e) { return { ok: false, error: e.message || UNREAD }; } };
  const api = { run, check, steps, antideriv, parse, side, rootsOf };
  if (typeof module !== 'undefined') module.exports = api; else root.Algebra = api;
})(typeof window !== 'undefined' ? window : globalThis);
