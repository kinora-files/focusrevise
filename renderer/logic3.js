// v1.6 pure logic (no page, no AI): chemical equation balancing, generated maths questions with exact answers,
// significant figures and units, periodic table layout, FSRS fitting, calendar files and spec-point parsing.
// Tested in test/selftest.js.
(function (root) {
  'use strict';

  // ---------- Chemistry: balance an equation ----------
  // "Fe + O2 -> Fe2O3" -> { left: [[4,'Fe'],[3,'O2']], right: [[2,'Fe2O3']], text: '4Fe + 3O2 → 2Fe2O3' }
  function atoms(formula) {
    const s = String(formula).replace(/\s+/g, '').replace(/^\d+/, '');
    const parts = s.split(/[·.*](?=\d*[A-Z(])/); // hydrates: CuSO4·5H2O
    const total = {};
    for (const part of parts) {
      const m = part.match(/^(\d*)(.*)$/), mult = Number(m[1] || 1);
      let i = 0;
      const read = () => {
        const out = {};
        while (i < m[2].length) {
          const ch = m[2][i];
          if (ch === '(' || ch === '[') { i++; const inner = read(); i++; const n = num(); for (const k in inner) out[k] = (out[k] || 0) + inner[k] * n; }
          else if (ch === ')' || ch === ']') return out;
          else if (/[A-Z]/.test(ch)) { let el = ch; i++; while (/[a-z]/.test(m[2][i] || '')) el += m[2][i++]; const n = num(); out[el] = (out[el] || 0) + n; }
          else throw new Error(`Can't read "${formula}".`);
        }
        return out;
      };
      const num = () => { let d = ''; while (/\d/.test(m[2][i] || '')) d += m[2][i++]; return d ? Number(d) : 1; };
      const got = read();
      for (const k in got) total[k] = (total[k] || 0) + got[k] * mult;
    }
    if (!Object.keys(total).length) throw new Error(`Can't read "${formula}".`);
    return total;
  }
  const gcd = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a; };
  function balance(eq) {
    const [l, r] = String(eq).replace(/→|=>|⟶|=/g, '->').split('->');
    if (!r) throw new Error('Write it like: H2 + O2 -> H2O');
    const side = s => s.split('+').map(x => x.trim().replace(/^\d+\s*/, '')).filter(Boolean);
    const L = side(l), R = side(r), all = [...L, ...R];
    const counts = all.map(atoms);
    const els = [...new Set(counts.flatMap(Object.keys))];
    // Matrix: one row per element, one column per substance (products negative). Find the integer null space.
    const m = els.map(e => all.map((_, j) => BigInt((counts[j][e] || 0) * (j < L.length ? 1 : -1))));
    const cols = all.length;
    let row = 0; const pivots = [];
    for (let c = 0; c < cols && row < m.length; c++) {
      const p = m.findIndex((rw, i) => i >= row && rw[c] !== 0n);
      if (p < 0) continue;
      [m[row], m[p]] = [m[p], m[row]];
      for (let i = 0; i < m.length; i++) {
        if (i === row || m[i][c] === 0n) continue;
        const a = m[row][c], b = m[i][c];
        m[i] = m[i].map((v, k) => v * a - m[row][k] * b);
        const g = m[i].reduce((x, v) => gcd(x, v), 0n) || 1n; m[i] = m[i].map(v => v / g);
      }
      pivots.push(c); row++;
    }
    const free = [...Array(cols).keys()].filter(c => !pivots.includes(c));
    if (free.length !== 1) throw new Error(free.length ? 'This equation can be balanced in more than one way. Check the formulas.' : "This can't be balanced. Check the formulas.");
    const f = free[0];
    // Each pivot variable: m[i][p] * x_p + m[i][f] * x_f = 0. Set x_f = product of pivots, then reduce.
    let xf = pivots.reduce((acc, p, i) => { const a = m[i][p] < 0n ? -m[i][p] : m[i][p]; return acc * a / gcd(acc, a); }, 1n);
    const x = Array(cols).fill(0n); x[f] = xf;
    pivots.forEach((p, i) => { x[p] = -m[i][f] * xf / m[i][p]; });
    if (x.some(v => v < 0n)) x.forEach((v, i) => { x[i] = -v; });
    if (x.some(v => v <= 0n)) throw new Error("This can't be balanced. Check the formulas.");
    const g = x.reduce((a, v) => gcd(a, v), 0n); const k = x.map(v => Number(v / g));
    const fmt = (list, off) => list.map((s, i) => `${k[i + off] === 1 ? '' : k[i + off]}${s}`).join(' + ');
    return { left: L.map((s, i) => [k[i], s]), right: R.map((s, i) => [k[i + L.length], s]), text: `${fmt(L, 0)} → ${fmt(R, L.length)}` };
  }

  // ---------- Significant figures and units ----------
  function sigFigs(str) {
    const s = String(str).trim().replace(/^[-+]/, '').toLowerCase().split('e')[0];
    if (!/^\d*\.?\d*$/.test(s) || !/\d/.test(s)) return null;
    if (s.includes('.')) return s.replace('.', '').replace(/^0+/, '').length || 1;
    const t = s.replace(/^0+/, '');
    return t.replace(/0+$/, '').length || 1; // trailing zeros in a whole number are not counted (ambiguous)
  }
  function roundSig(x, n) { if (!x) return 0; const p = n - 1 - Math.floor(Math.log10(Math.abs(x))); return Math.round(x * 10 ** p) / 10 ** p; }
  const PREFIX = { G: 1e9, M: 1e6, k: 1e3, c: 1e-2, m: 1e-3, 'µ': 1e-6, u: 1e-6, n: 1e-9, p: 1e-12 };
  // Base unit -> [what it measures, factor to SI]
  const UNITS = {
    m: ['length', 1], g: ['mass', 1e-3], s: ['time', 1], min: ['time', 60], h: ['time', 3600], J: ['energy', 1], eV: ['energy', 1.602e-19], W: ['power', 1],
    N: ['force', 1], Pa: ['pressure', 1], V: ['voltage', 1], A: ['current', 1], 'Ω': ['resistance', 1], ohm: ['resistance', 1], C: ['charge', 1], Hz: ['frequency', 1],
    mol: ['amount', 1], L: ['volume', 1e-3], l: ['volume', 1e-3], 'm3': ['volume', 1], 'm^3': ['volume', 1], 'dm3': ['volume', 1e-3], 'dm^3': ['volume', 1e-3], 'cm3': ['volume', 1e-6], 'cm^3': ['volume', 1e-6],
    'm/s': ['speed', 1], 'km/h': ['speed', 1 / 3.6], 'm/s2': ['acceleration', 1], 'm/s^2': ['acceleration', 1], 'kg/m3': ['density', 1], 'kg/m^3': ['density', 1], 'g/cm3': ['density', 1000], 'g/cm^3': ['density', 1000],
    'mol/dm3': ['concentration', 1], 'mol/dm^3': ['concentration', 1], 'g/dm3': ['mass conc.', 1], 'Wh': ['energy', 3600], 'kWh': ['energy', 3.6e6], T: ['magnetic flux density', 1], '°C': ['temperature', 1], K: ['temperature', 1],
  };
  function readQuantity(str) {
    const m = String(str).trim().replace(/×\s*10\^?\s*(-?\d+)/, 'e$1').replace(/\s*x\s*10\^?\s*(-?\d+)/i, 'e$1').match(/^([-+]?\d*\.?\d+(?:e[-+]?\d+)?)\s*(.*)$/i);
    if (!m) return null;
    const value = Number(m[1]), raw = m[2].replace(/\s+/g, '').replace(/³/g, '3').replace(/²/g, '2').replace(/^ohms?$/i, 'Ω');
    if (!raw) return { value, si: value, unit: '', kind: '', sf: sigFigs(m[1]) };
    if (UNITS[raw]) return { value, si: value * UNITS[raw][1], unit: raw, kind: UNITS[raw][0], sf: sigFigs(m[1]) };
    const p = raw[0], rest = raw.slice(1);
    if (PREFIX[p] && UNITS[rest] && !['°C', 'K', 'min', 'h'].includes(rest)) {
      // volume units with a prefix (cm3) are listed whole above; prefixes scale only the plain unit
      return { value, si: value * PREFIX[p] * UNITS[rest][1], unit: raw, kind: UNITS[rest][0], sf: sigFigs(m[1]) };
    }
    if (raw === 'kg') return { value, si: value, unit: raw, kind: 'mass', sf: sigFigs(m[1]) };
    return { value, si: null, unit: raw, kind: '?', sf: sigFigs(m[1]) };
  }
  // Compare a student's answer ("2.50 kJ") with the expected one ("2500 J"), optionally to n significant figures.
  function checkQuantity(student, expected, sf) {
    const a = readQuantity(student), b = readQuantity(expected);
    if (!a) return { ok: false, notes: ["Couldn't read your answer. Write a number then a unit, like 2.5 kJ."] };
    if (!b) return { ok: false, notes: ["Couldn't read the expected answer."] };
    const notes = [];
    let ok = true;
    if (b.unit && !a.unit) { ok = false; notes.push('Add the unit: answers without units usually lose a mark.'); }
    else if (a.kind !== b.kind && b.unit) { ok = false; notes.push(`Wrong kind of unit: ${a.unit || 'none'} is not a unit of ${b.kind}.`); }
    const av = a.si ?? a.value, bv = b.si ?? b.value;
    const close = Math.abs(av - bv) <= Math.abs(bv) * (sf ? 0.5 * 10 ** (1 - sf) * 1.0001 : 0.01) + 1e-12;
    if (!close) {
      ok = false;
      const ratio = bv && av / bv, pow = ratio && Math.log10(Math.abs(ratio));
      notes.push(pow && Math.abs(pow - Math.round(pow)) < 0.01 && Math.round(pow) !== 0 ? `The number is out by a factor of 10^${Math.round(pow)}: check unit conversions (k = 1000, m = 0.001, cm³ to dm³ ÷ 1000).` : 'The value is not right.');
    }
    if (sf && a.sf != null && a.sf !== Number(sf)) { ok = false; notes.push(`Give it to ${sf} significant figures (you gave ${a.sf}).`); }
    if (ok) notes.push('Correct value, unit' + (sf ? ' and significant figures.' : '.'));
    return { ok, notes, student: a, expected: b };
  }

  // ---------- Periodic table position ----------
  function position(z) {
    const P = [[1, 2], [3, 10], [11, 18], [19, 36], [37, 54], [55, 86], [87, 118]];
    const period = P.findIndex(([a, b]) => z >= a && z <= b) + 1;
    if (z === 1) return { period: 1, group: 1 };
    if (z === 2) return { period: 1, group: 18 };
    const start = P[period - 1][0], i = z - start;
    if (period <= 3) return { period, group: i < 2 ? i + 1 : i + 11 };
    if (period <= 5) return { period, group: i + 1 };
    // periods 6-7: lanthanides/actinides (3rd to 16th element) go in the f-block rows
    if (i < 2) return { period, group: i + 1 };
    if (i < 17) return { period, group: 3, f: i - 2 };
    return { period, group: i - 13 };
  }

  // ---------- Generated maths questions (exact answers, unlimited) ----------
  function rng(seed) { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 100000) / 100000; }; }
  const ri = (r, a, b, not = []) => { let v; do v = a + Math.floor(r() * (b - a + 1)); while (not.includes(v)); return v; };
  const term = (c, p, v = 'x', first = false) => {
    if (!c) return '';
    const sign = c < 0 ? (first ? '-' : ' - ') : (first ? '' : ' + ');
    const a = Math.abs(c), co = a === 1 && p ? '' : String(a);
    return sign + co + (p === 0 ? '' : p === 1 ? v : `${v}^{${p}}`);
  };
  const poly = (cs, v = 'x') => { let out = '', first = true; cs.forEach(([c, p]) => { const t = term(c, p, v, first); if (t) { out += t; first = false; } }); return out || '0'; };
  const plain = s => s.replace(/\^\{(-?\d+)\}/g, '^($1)');
  const GEN = {
    diff: { name: 'Differentiate', level: 'alevel', make(r) {
      const n1 = ri(r, 3, 5), n2 = ri(r, 1, 2), a = ri(r, -6, 6, [0]), b = ri(r, -9, 9, [0]), c = ri(r, -9, 9);
      const f = poly([[a, n1], [b, n2], [c, 0]]), d = poly([[a * n1, n1 - 1], [b * n2, n2 - 1]]);
      return { q: `Differentiate \\(y = ${f}\\) with respect to \\(x\\).`, kind: 'expr', answer: plain(d), show: `\\(\\frac{dy}{dx} = ${d}\\)` };
    } },
    integrate: { name: 'Integrate', level: 'alevel', make(r) {
      const a = ri(r, 1, 4) * 3, b = ri(r, -5, 5, [0]) * 2, c = ri(r, -9, 9, [0]);
      const f = poly([[a, 2], [b, 1], [c, 0]]), F = poly([[a / 3, 3], [b / 2, 2], [c, 1]]);
      return { q: `Find \\(\\int (${f})\\,dx\\).`, kind: 'antideriv', integrand: plain(f), answer: plain(F) + ' + c', show: `\\(${F} + c\\)` };
    } },
    quadratic: { name: 'Solve a quadratic', level: 'gcse', make(r) {
      const p = ri(r, -9, 9, [0]), q = ri(r, -9, 9, [0, -p]);
      const eq = poly([[1, 2], [-(p + q), 1], [p * q, 0]]);
      return { q: `Solve \\(${eq} = 0\\).`, kind: 'set', values: [p, q], answer: `x = ${p} or x = ${q}`, show: `\\(x = ${p}\\) or \\(x = ${q}\\)` };
    } },
    expand: { name: 'Expand brackets', level: 'gcse', make(r) {
      const a = ri(r, 1, 3), b = ri(r, -9, 9, [0]), c = ri(r, 1, 3), d = ri(r, -9, 9, [0]);
      const br = (k, m) => `(${k === 1 ? '' : k}x ${m < 0 ? '-' : '+'} ${Math.abs(m)})`;
      const e = poly([[a * c, 2], [a * d + b * c, 1], [b * d, 0]]);
      return { q: `Expand and simplify \\(${br(a, b)}${br(c, d)}\\).`, kind: 'expr', answer: plain(e), show: `\\(${e}\\)` };
    } },
    factorise: { name: 'Factorise', level: 'gcse', make(r) {
      const p = ri(r, -9, 9, [0]), q = ri(r, -9, 9, [0, -p]);
      const e = poly([[1, 2], [p + q, 1], [p * q, 0]]);
      const br = m => `(x ${m < 0 ? '-' : '+'} ${Math.abs(m)})`;
      return { q: `Factorise \\(${e}\\).`, kind: 'expr', mustHave: '(', answer: `${br(p)}${br(q)}`, show: `\\(${br(p)}${br(q)}\\)` };
    } },
    simultaneous: { name: 'Simultaneous equations', level: 'gcse', make(r) {
      const x = ri(r, -6, 6), y = ri(r, -6, 6), a = ri(r, 1, 5), b = ri(r, -5, 5, [0]), c = ri(r, 1, 5), d = ri(r, -5, 5, [0]);
      if (a * d === b * c) return GEN.simultaneous.make(r);
      const e = (p, q) => `${poly([[p, 1]], 'x')}${term(q, 1, 'y')} = ${p * x + q * y}`;
      return { q: `Solve \\(${e(a, b)}\\) and \\(${e(c, d)}\\).`, kind: 'pair', values: { x, y }, answer: `x = ${x}, y = ${y}`, show: `\\(x = ${x},\\ y = ${y}\\)` };
    } },
    line: { name: 'Equation of a line', level: 'gcse', make(r) {
      const m = ri(r, -4, 4, [0]), c = ri(r, -8, 8), x1 = ri(r, -4, 0), x2 = ri(r, 1, 5);
      const e = `y = ${poly([[m, 1], [c, 0]])}`;
      return { q: `Find the equation of the straight line through \\((${x1}, ${m * x1 + c})\\) and \\((${x2}, ${m * x2 + c})\\). Give it as \\(y = mx + c\\).`, kind: 'expr', answer: plain(e), show: `\\(${e}\\)` };
    } },
    nth: { name: 'nth term', level: 'gcse', make(r) {
      const d = ri(r, -7, 9, [0]), a = ri(r, -10, 15);
      const seq = [0, 1, 2, 3].map(i => a + i * d).join(', ');
      const e = poly([[d, 1], [a - d, 0]], 'n');
      return { q: `Find the nth term of the sequence ${seq}, …`, kind: 'expr', v: 'n', answer: plain(e), show: `\\(${e}\\)` };
    } },
    indices: { name: 'Laws of indices', level: 'gcse', make(r) {
      const a = ri(r, 2, 9), b = ri(r, -4, 9, [0]), c = ri(r, 2, 8);
      return { q: `Simplify \\(\\dfrac{x^{${a}} \\times x^{${b}}}{x^{${c}}}\\).`, kind: 'expr', answer: `x^(${a + b - c})`, show: `\\(x^{${a + b - c}}\\)` };
    } },
    square: { name: 'Completing the square', level: 'gcse', make(r) {
      const p = ri(r, -6, 6, [0]), q = ri(r, -12, 12);
      const e = poly([[1, 2], [2 * p, 1], [p * p + q, 0]]);
      const ans = `(x ${p < 0 ? '-' : '+'} ${Math.abs(p)})^{2}${q ? (q < 0 ? ` - ${-q}` : ` + ${q}`) : ''}`;
      return { q: `Write \\(${e}\\) in the form \\((x + p)^2 + q\\).`, kind: 'expr', mustHave: '(', answer: plain(ans), show: `\\(${ans}\\)` };
    } },
    percent: { name: 'Percentage change', level: 'gcse', make(r) {
      const old = ri(r, 4, 40) * 5, ch = ri(r, -40, 60, [0]);
      const now = Math.round(old * (1 + ch / 100) * 100) / 100;
      return { q: `A price changes from £${old} to £${now.toFixed(2)}. Find the percentage change. (Use a minus sign for a decrease.)`, kind: 'number', value: ch, tol: 0.05, answer: `${ch}%`, show: `${ch}%` };
    } },
    gradient: { name: 'Gradient at a point', level: 'alevel', make(r) {
      const a = ri(r, 1, 4), b = ri(r, -6, 6), c = ri(r, -9, 9), x0 = ri(r, -3, 3);
      const f = poly([[a, 3], [b, 1], [c, 0]]);
      return { q: `Find the gradient of \\(y = ${f}\\) at \\(x = ${x0}\\).`, kind: 'number', value: 3 * a * x0 * x0 + b, tol: 1e-9, answer: String(3 * a * x0 * x0 + b), show: `\\(${3 * a * x0 * x0 + b}\\)` };
    } },
  };
  function makeQuestion(kind, seed) { const g = GEN[kind]; const q = g.make(rng(seed)); return { ...q, type: kind, name: g.name, level: g.level, seed }; }
  // Numbers from answers like "x = 2 or x = -3", "2, -3", "-3 and 2".
  const numbersIn = s => (String(s).replace(/[−–]/g, '-').match(/-?\d+(?:\.\d+)?(?:\/\d+)?/g) || []).map(t => (t.includes('/') ? Number(t.split('/')[0]) / Number(t.split('/')[1]) : Number(t)));
  // Checks that don't need the algebra engine. Returns true/false, or null when the algebra engine must decide.
  function quickCheck(q, answer) {
    if (q.kind === 'number') { const n = numbersIn(answer)[0]; return n != null && Math.abs(n - q.value) <= (q.tol || 1e-9) + 1e-9; }
    if (q.kind === 'set') { const ns = numbersIn(answer); return ns.length === q.values.length && [...ns].sort((a, b) => a - b).every((v, i) => Math.abs(v - [...q.values].sort((a, b) => a - b)[i]) < 1e-9); }
    if (q.kind === 'pair') {
      const s = String(answer).replace(/\s+/g, '').replace(/[−–]/g, '-');
      const x = s.match(/x=(-?\d+(?:\.\d+)?)/), y = s.match(/y=(-?\d+(?:\.\d+)?)/);
      return !!(x && y && Number(x[1]) === q.values.x && Number(y[1]) === q.values.y);
    }
    if (q.mustHave && !String(answer).includes(q.mustHave)) return false;
    return null;
  }
  // Student-typed maths (or LaTeX from the maths keyboard) -> text the algebra engine reads.
  function toSympy(s) {
    let t = String(s || '').replace(/\\\(|\\\)|\$/g, '').replace(/\\left|\\right/g, '').replace(/[−–]/g, '-').replace(/×|\\times|\\cdot/g, '*').replace(/÷/g, '/');
    for (let i = 0; i < 5; i++) t = t.replace(/\\[dt]?frac\{([^{}]*)\}\{([^{}]*)\}/g, '(($1)/($2))').replace(/\\sqrt\{([^{}]*)\}/g, 'sqrt($1)');
    t = t.replace(/²/g, '^2').replace(/³/g, '^3').replace(/\\pi|π/g, 'pi').replace(/\\ln/g, 'ln').replace(/\\(sin|cos|tan|log)/g, '$1')
      .replace(/\{/g, '(').replace(/\}/g, ')').replace(/\\,|\\ |\\;/g, ' ').replace(/^\s*(dy\/dx|f'\(x\)|y'|y)\s*=\s*/i, '').replace(/\+\s*c\s*$/i, '+ c');
    return t.trim();
  }

  // ---------- FSRS fitting: personal weights from the student's own review history ----------
  // Fits the 4 starting stabilities (how long a new card lasts after Again/Hard/Good/Easy) and a forgetting-speed factor
  // by minimising log loss on past reviews. Small and safe: only starts from 400 reviews and keeps values in sensible ranges.
  function fitFsrs(reviews, base) {
    // reviews: [{ first: 1-4 (first grade), days: gap before this review, ok: recalled?, n: review number }]
    const w = [...base];
    if (!Array.isArray(reviews) || reviews.length < 400) return null;
    const firsts = reviews.filter(r => r.n === 1);
    const loss = s0 => {
      let l = 0, k = 0;
      for (const r of firsts) {
        const s = s0[r.first - 1];
        const p = Math.max(1e-4, Math.min(1 - 1e-4, Math.pow(1 + r.days / (9 * s), -1)));
        l -= r.ok ? Math.log(p) : Math.log(1 - p); k++;
      }
      return k ? l / k : 0;
    };
    let s = w.slice(0, 4), best = loss(s);
    for (let round = 0; round < 60; round++) {
      let improved = false;
      for (let i = 0; i < 4; i++) {
        for (const f of [1.25, 0.8]) {
          const t = [...s]; t[i] = Math.max(0.1, Math.min(100, t[i] * f));
          for (let j = 1; j < 4; j++) if (t[j] < t[j - 1]) t[j] = t[j - 1]; // Easy never shorter than Good, etc.
          const l = loss(t);
          if (l < best - 1e-6) { best = l; s = t; improved = true; }
        }
      }
      if (!improved) break;
    }
    return { weights: [...s, ...w.slice(4)], loss: best, before: loss(w.slice(0, 4)), n: firsts.length };
  }

  // ---------- Calendar file (.ics) ----------
  const icsDate = d => String(d).replace(/-/g, '');
  const icsText = s => String(s || '').replace(/[\\;,]/g, m => '\\' + m).replace(/\r?\n/g, '\\n').slice(0, 300);
  function ics(events, now = new Date()) {
    const stamp = now.toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
    const next = d => { const t = new Date(d + 'T12:00:00Z'); t.setUTCDate(t.getUTCDate() + 1); return t.toISOString().slice(0, 10); };
    const body = events.filter(e => /^\d{4}-\d{2}-\d{2}$/.test(e.date)).map((e, i) => [
      'BEGIN:VEVENT', `UID:focusrevise-${icsDate(e.date)}-${i}-${String(e.id || '').replace(/[^\w-]/g, '')}@focusrevise`, `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${icsDate(e.date)}`, `DTEND;VALUE=DATE:${icsDate(next(e.date))}`, `SUMMARY:${icsText(e.title)}`,
      ...(e.note ? [`DESCRIPTION:${icsText(e.note)}`] : []), 'END:VEVENT'].join('\r\n'));
    return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//FocusRevise//EN', 'CALSCALE:GREGORIAN', ...body, 'END:VCALENDAR', ''].join('\r\n');
  }

  // ---------- Spec points from an exam board specification ----------
  // Pulls numbered points like "4.1.2.3 Osmosis" or "2.5 Enzymes" out of the spec's text.
  function specPoints(text) {
    const seen = new Set(), out = [];
    for (const line of String(text).split(/\r?\n/)) {
      const m = line.trim().match(/^((?:\d{1,2}\.){1,4}\d{1,2})\.?\s+([A-Z][A-Za-z0-9 ,'’()\-–:/&]{3,80})$/);
      if (!m) continue;
      const t = m[2].replace(/\s+/g, ' ').replace(/[\s.:–-]+$/, '').trim();
      if (/^(page|figure|table|version|specification)\b/i.test(t) || /\.{3,}/.test(t)) continue;
      const k = `${m[1]} ${t}`.toLowerCase();
      if (seen.has(k)) continue; seen.add(k);
      out.push({ code: m[1], title: t });
    }
    return out.slice(0, 400);
  }

  // ---------- Best focus times: which hours of the day go best ----------
  function bestHours(log) {
    // log: [{ hour, done: focus blocks finished, quit: stopped early }]
    const h = {};
    (log || []).forEach(e => { const k = Number(e.hour); if (!(k >= 0 && k < 24)) return; h[k] ||= { done: 0, quit: 0 }; h[k].done += e.done || 0; h[k].quit += e.quit || 0; });
    return Object.entries(h).map(([hour, v]) => ({ hour: Number(hour), n: v.done + v.quit, rate: (v.done + 1) / (v.done + v.quit + 2) }))
      .filter(x => x.n >= 3).sort((a, b) => b.rate - a.rate || b.n - a.n);
  }

  // ---------- How well a typed answer matches (offline, no AI) ----------
  const STOP = new Set('a an the of to in on at for and or but is are was were be been it its this that these those with by as from into than then so which who what when where why how do does did can could will would should may might there their they them he she his her we our you your i not no'.split(' '));
  const stem = w => w.replace(/(ies)$/, 'y').replace(/(ing|ed|es|ly|s)$/, '');
  const keyWords = s => String(s || '').toLowerCase().replace(/[^a-z0-9.%\s-]+/g, ' ').split(/[\s-]+/).map(w => w.replace(/\.$/, '')).filter(w => w && !STOP.has(w)).map(w => (/^\d/.test(w) ? w : stem(w))).filter(w => w.length > 1 || /\d/.test(w));
  function near(a, b) {
    if (a === b) return true;
    if (/\d/.test(a) || /\d/.test(b) || Math.min(a.length, b.length) < 4) return false;
    if (a.slice(0, 5) === b.slice(0, 5) && Math.min(a.length, b.length) >= 5) return true;
    if (Math.abs(a.length - b.length) > 1) return false; // one typo allowed
    let i = 0, j = 0, edits = 0;
    while (i < a.length && j < b.length) { if (a[i] === b[j]) { i++; j++; continue; } if (++edits > 1) return false; if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; } }
    return edits + (a.length - i) + (b.length - j) <= 1;
  }
  // Percent of the answer's key words that the student's text contains (spelling slips allowed).
  function answerScore(typed, answer) {
    const want = [...new Set(keyWords(answer))], got = keyWords(typed);
    if (!want.length) return String(typed).trim().toLowerCase() === String(answer).trim().toLowerCase() ? 100 : 0;
    const hit = want.filter(w => got.some(g => near(g, w)));
    return Math.round((hit.length / want.length) * 100);
  }
  // Offline brain dump check: the key sentences of the notes, and which ones the dump covers.
  function dumpCheck(notes, dump, max = 15) {
    const sents = String(notes).split(/(?<=[.!?])\s+|\n+/).map(s => s.replace(/^[#*\-•\d.)\s]+/, '').trim()).filter(s => keyWords(s).length >= 3);
    const pick = [...new Set(sents)].sort((a, b) => keyWords(b).length - keyWords(a).length).slice(0, max);
    const covered = [], missed = [];
    for (const s of sents.filter(x => pick.includes(x))) (answerScore(dump, s) >= 50 ? covered : missed).push(s);
    return { covered, missed, wrong: [], score: pick.length ? Math.round((covered.length / pick.length) * 100) : 0 };
  }
  // Notes sync: newest edit of each note wins; deleted notes travel as { id, deleted: true, updated }.
  function mergeNotes(a, b) {
    const m = new Map();
    for (const n of [...(a || []), ...(b || [])]) { if (!n || !n.id) continue; const o = m.get(n.id); if (!o || (Number(n.updated) || 0) > (Number(o.updated) || 0)) m.set(n.id, n); }
    return [...m.values()];
  }

  const api = { answerScore, dumpCheck, mergeNotes, keyWords, atoms, balance, sigFigs, roundSig, readQuantity, checkQuantity, position, GEN, makeQuestion, quickCheck, numbersIn, toSympy, fitFsrs, ics, specPoints, bestHours };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Logic3 = api;
})(typeof window !== 'undefined' ? window : globalThis);
