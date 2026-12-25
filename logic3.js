// v1.6 pure logic (no page, no AI): chemical equation balancing, generated maths questions with exact answers,
// significant figures and units, periodic table layout, FSRS fitting, calendar files and spec-point parsing.
// Tested in test/selftest.js.
(function (root) {
  'use strict';

  // ---------- Chemistry: balance an equation ----------
  // "Fe + O2 -> Fe2O3" -> { left: [[4,'Fe'],[3,'O2']], right: [[2,'Fe2O3']], text: '4Fe + 3O2 → 2Fe2O3' }
  // "SO4^2-", "SO₄²⁻", "SO42-", "Fe3+", "[Cu(NH3)4]2+", "e-" -> { f: 'SO4', q: -2 }.
  // Typed with no ^: one digit before the sign is the charge on a lone element (Fe3+) or after a bracket, and part of the formula in NO3-.
  const SUBS = '₀₁₂₃₄₅₆₇₈₉', SUPS = '⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻';
  function ion(str) {
    const s = String(str).trim().replace(/[−–]/g, '-').replace(/[₀-₉]/g, c => SUBS.indexOf(c)).replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻]+/g, m => '^' + [...m].map(c => '0123456789+-'[SUPS.indexOf(c)]).join('')).replace(/\^?\{([\d+-]+)\}/g, '^$1').replace(/\s+(?=\d?[+-]$)/, '^');
    const m = s.match(/^(.*?)\^?([+-])(\d*)$/) , up = s.match(/^(.+)\^(?:(\d*)([+-])|([+-])(\d+))$/);
    if (up) return { f: up[1], q: Number(up[2] || up[5] || 1) * ((up[3] || up[4]) === '-' ? -1 : 1) };
    if (!m || m[3]) return { f: s, q: 0 };
    const sign = m[2] === '-' ? -1 : 1, d = m[1].match(/^(.*?)(\d+)$/);
    if (!d) return { f: m[1], q: sign };
    if (/^[A-Z][a-z]?$/.test(d[1]) && d[2].length === 1 || /\]$/.test(d[1])) return { f: d[1], q: sign * Number(d[2]) };
    return d[2].length > 1 ? { f: d[1] + d[2].slice(0, -1), q: sign * Number(d[2].slice(-1)) } : { f: m[1], q: sign };
  }
  // The substances on one side. A "+" with another "+", a state symbol or nothing after it is a charge: "Ag+ + Cl-".
  function species(side) {
    const s = String(side).replace(/\{([\d+-]+)\}/g, '$1').replace(/\((s|l|g|aq)\)/g, ' ~ '), out = ['']; // ~ : a state symbol was here
    for (let i = 0; i < s.length; i++) {
      if (s[i] !== '+') { out[out.length - 1] += s[i]; continue; }
      const after = s.slice(i + 1).trimStart(), stuck = /[\w)\]^]/.test(s[i - 1] || '');
      if (stuck && (/\^\d*$/.test(s.slice(0, i)) || after === '' || after[0] === '+' || after[0] === '~')) out[out.length - 1] += '+'; else out.push('');
    }
    return out.map(x => x.replace(/~/g, '').trim().replace(/^\d+\s*/, '')).filter(Boolean);
  }
  function atoms(formula) {
    const s = String(formula).replace(/[₀-₉]/g, c => SUBS.indexOf(c)).replace(/\s+/g, '').replace(/^\d+/, '');
    const parts = s.split(/[·.*](?=\d*[A-Z(])/); // hydrates: CuSO4·5H2O
    const total = {};
    for (const part of parts) {
      const m = part.match(/^(\d*)(.*)$/), mult = Number(m[1] || 1);
      let i = 0;
      const read = () => {
        const out = {};
        while (i < m[2].length) {
          const ch = m[2][i];
          if (ch === '(' || ch === '[') { i++; const inner = read(); if (i >= m[2].length) throw new Error(`A bracket is not closed in "${formula}".`); i++; const n = num(); for (const k in inner) out[k] = (out[k] || 0) + inner[k] * n; }
          else if (ch === ')' || ch === ']') return out;
          else if (/[A-Z]/.test(ch)) { let el = ch; i++; while (/[a-z]/.test(m[2][i] || '')) el += m[2][i++]; const n = num(); out[el] = (out[el] || 0) + n; }
          else throw new Error(`Can't read "${formula}".`);
        }
        return out;
      };
      const num = () => { let d = ''; while (/\d/.test(m[2][i] || '')) d += m[2][i++]; return d ? Number(d) : 1; };
      const got = read(); if (i < m[2].length) throw new Error(`Check the brackets in "${formula}".`);
      for (const k in got) total[k] = (total[k] || 0) + got[k] * mult;
    }
    if (!Object.keys(total).length) throw new Error(`Can't read "${formula}".`);
    return total;
  }
  const gcd = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a; };
  function balance(eq) {
    const [l, r, extra] = String(eq).replace(/<=>|<->|⇌|→|=>|⟶|=/g, '->').split('->');
    if (!r || extra !== undefined) throw new Error('Write it like: H2 + O2 -> H2O');
    const L = species(l), R = species(r), all = [...L, ...R], ions = all.map(ion);
    const counts = ions.map(x => (/^e$/.test(x.f) ? {} : atoms(x.f))), charged = ions.some(x => x.q);
    if (charged) ions.forEach((x, i) => { counts[i] = { ...counts[i], charge: x.q }; });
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
    const show = (s, x) => (x.q ? `${x.f}${Math.abs(x.q) > 1 ? SUPS[Math.abs(x.q)] : ''}${x.q > 0 ? '⁺' : '⁻'}` : s);
    const fmt = (list, off) => list.map((s, i) => `${k[i + off] === 1 ? '' : k[i + off]}${show(s, ions[i + off])}`).join(' + ');
    return { left: L.map((s, i) => [k[i], s]), right: R.map((s, i) => [k[i + L.length], s]), charged, text: `${fmt(L, 0)} → ${fmt(R, L.length)}` };
  }

  // ---------- Significant figures and units ----------
  function sigFigs(str) {
    const s = String(str).trim().replace(/^[-+]/, '').toLowerCase().split('e')[0];
    if (!/^\d*\.?\d*$/.test(s) || !/\d/.test(s)) return null;
    if (s.includes('.')) return s.replace('.', '').replace(/^0+/, '').length || 1;
    const t = s.replace(/^0+/, '');
    return t.replace(/0+$/, '').length || 1; // trailing zeros in a whole number are not counted (ambiguous)
  }
  // The most figures it could be: the zeros in "1200" may or may not count.
  const mostFigs = s => (/\./.test(s) ? sigFigs(s) : String(s).replace(/e.*$/i, '').replace(/\D/g, '').replace(/^0+/, '').length || 1);
  const PREFIX = { T: 1e12, G: 1e9, M: 1e6, k: 1e3, d: 0.1, c: 1e-2, m: 1e-3, 'µ': 1e-6, u: 1e-6, n: 1e-9, p: 1e-12 };
  // Unit -> [size in SI, powers of m, kg, s, A, K, mol]
  const BASE = {
    m: [1, 1], g: [1e-3, 0, 1], s: [1, 0, 0, 1], A: [1, 0, 0, 0, 1], K: [1, 0, 0, 0, 0, 1], '°C': [1, 0, 0, 0, 0, 1], mol: [1, 0, 0, 0, 0, 0, 1],
    min: [60, 0, 0, 1], h: [3600, 0, 0, 1], day: [86400, 0, 0, 1], year: [31557600, 0, 0, 1], t: [1000, 0, 1], L: [1e-3, 3], l: [1e-3, 3], M: [1000, -3, 0, 0, 0, 0, 1],
    N: [1, 1, 1, -2], J: [1, 2, 1, -2], eV: [1.602e-19, 2, 1, -2], W: [1, 2, 1, -3], Pa: [1, -1, 1, -2], V: [1, 2, 1, -3, -1], 'Ω': [1, 2, 1, -3, -2], C: [1, 0, 0, 1, 1],
    Hz: [1, 0, 0, -1], Bq: [1, 0, 0, -1], F: [1, -2, -1, 4, 2], T: [1, 0, 1, -2, -1], Wb: [1, 2, 1, -2, -1], H: [1, 2, 1, -2, -2], Gy: [1, 2, 0, -2], Sv: [1, 2, 0, -2],
  };
  const ALIAS = { hr: 'h', hrs: 'h', sec: 's', secs: 's', mins: 'min', ohm: 'Ω', ohms: 'Ω', 'Ω': 'Ω', deg: '°C', degC: '°C', days: 'day', years: 'year', yr: 'year', litre: 'L', liter: 'L', metre: 'm', meter: 'm', gram: 'g', gramme: 'g', second: 's', minute: 'min', hour: 'h', mole: 'mol', joule: 'J',
    newton: 'N', watt: 'W', volt: 'V', amp: 'A', ampere: 'A', pascal: 'Pa', hertz: 'Hz', coulomb: 'C', tesla: 'T', weber: 'Wb', farad: 'F', kelvin: 'K', tonne: 't', becquerel: 'Bq' };
  const WORD = { kilo: 1e3, mega: 1e6, giga: 1e9, centi: 1e-2, milli: 1e-3, micro: 1e-6, nano: 1e-9, deci: 0.1, pico: 1e-12 };
  const NAMES = [['length', 'm'], ['mass', 'kg'], ['time', 's'], ['current', 'A'], ['temperature', 'K'], ['amount', 'mol'], ['energy', 'J'], ['power', 'W'], ['force', 'N'], ['pressure', 'Pa'], ['voltage', 'V'], ['resistance', 'Ω'], ['charge', 'C'], ['frequency', 'Hz'], ['magnetic flux density', 'T'],
    ['volume', 'm^3'], ['area', 'm^2'], ['speed', 'm/s'], ['acceleration', 'm/s^2'], ['density', 'kg/m^3'], ['concentration', 'mol/m^3'], ['momentum', 'kg m/s'], ['specific heat capacity', 'J/kg K'], ['molar energy', 'J/mol'], ['molar mass', 'kg/mol']];
  // One unit with its prefix ("kJ", "kilojoules"), or null.
  function unitOf(w) {
    const one = x => { const u = BASE[x] || (Object.hasOwn(ALIAS, x) && BASE[ALIAS[x]]); return u ? [u[0], Array.from({ length: 6 }, (_, i) => u[i + 1] || 0)] : null; };
    const by = (u, k) => u && [u[0] * k, u[1]];
    if (one(w)) return one(w);
    const word = w.toLowerCase().replace(/(?<=[a-z]{3})s$/, ''), long = word.length > 3 && Object.hasOwn(ALIAS, word) ? one(word) : null; if (long) return long;
    for (const [p, k] of Object.entries(WORD)) if (word.startsWith(p) && word.length > p.length + 3 && Object.hasOwn(ALIAS, word.slice(p.length))) return by(one(word.slice(p.length)), k);
    return Object.hasOwn(PREFIX, w[0]) && BASE[w.slice(1)] && !['°C', 'K', 'min', 'h', 'day', 'year', 't', 'M'].includes(w.slice(1)) ? by(one(w.slice(1)), PREFIX[w[0]]) : null;
  }
  // Every way to read a unit: "ms^-1" is metres per second or per millisecond, "W/m2K" has the K on the bottom or on the top.
  // -> [{ f: size in SI, d: 'powers' }], the likeliest first; [] when it can't be read.
  function unitReadings(raw) {
    const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
    const s = String(raw).replace(/[⁻⁺]?[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, m => '^' + m.replace(/⁻/, '-').replace(/⁺/, '').replace(/[⁰-⁹¹²³]/g, c => SUP.indexOf(c))).replace(/μ/g, 'µ').replace(/\^\{([-\d]+)\}/g, '^$1').replace(/\^\((-?\d+)\)/g, '^$1')
      .replace(/º|˚|degrees?(?: c(elsius)?)?|deg C/gi, '°C').replace(/°\s*C+/g, '°C').replace(/\bper\b/gi, '/').replace(/\b(metre|meter|second)s? squared\b/gi, '$1^2').replace(/[*×⋅.]/g, '·').replace(/\s*\/\s*/g, '/').trim();
    let out = [{ f: 1, d: [0, 0, 0, 0, 0, 0] }], down = 1, open = false, near = false;
    const toks = s.match(/\/|\(|\)|[A-Za-zµΩ°]+(?:\^?-?\d+)?|[·\s]+|./g) || [];
    const mul = (r, u, e) => ({ f: r.f * u[0] ** e, d: r.d.map((x, i) => x + u[1][i] * e) });
    for (const t of toks) {
      if (t === '/') { down = -1; near = true; continue; }
      if (t === '(') { open = true; continue; }
      if (t === ')') { open = false; down = 1; near = false; continue; }
      if (/^[·\s]+$/.test(t)) continue;
      const m = t.match(/^([A-Za-zµΩ°]+)(?:\^?(-?\d+))?$/); if (!m) return [];
      const e = Number(m[2] || 1), w = m[1], ways = [], whole = unitOf(w), pair = [];
      const sym = x => (/^[A-Za-zµ]{4,}$/.test(x) ? null : unitOf(x)); // "watts" is not watt-seconds
      if (!whole || e < 0) for (let i = 1; i < w.length; i++) {
        const a = sym(w.slice(0, i)), b = sym(w.slice(i)); if (a && b) pair.push([[a, 1], [b, e]]);
        if (a) for (let j = i + 1; j < w.length; j++) { const c = sym(w.slice(i, j)), d = sym(w.slice(j)); if (c && d) pair.push([[a, 1], [c, 1], [d, e]]); }
      }
      if (whole) ways.push([[whole, e]]);
      if (e < 0) ways.unshift(...pair); else ways.push(...pair); // "ms-1" is nearly always m s⁻¹
      if (!ways.length) return [];
      // After "/": the next unit is on the bottom. Without brackets the ones after it could be on either side.
      const signs = down < 0 && !open && !near ? [-1, 1] : [down];
      const next = [];
      for (const r of out) for (const g of signs) for (const way of ways) {
        // "J/kgK": all on the bottom, or only the first.
        next.push(way.reduce((x, [u, p]) => mul(x, u, p * g), r)); if (g < 0 && way.length > 1) next.push(way.reduce((x, [u, p], i) => mul(x, u, i ? p : -p), r));
      }
      out = next.slice(0, 400); near = false;
    }
    const seen = new Set();
    return out.map(r => ({ f: r.f, d: r.d.join() })).filter(r => { const k = r.f.toPrecision(9) + r.d; return seen.has(k) ? false : seen.add(k); });
  }
  const kindOf = d => NAMES.find(([, u]) => unitReadings(u)[0].d === d)?.[0] || 'this quantity';
  const MONEY = { k: 1e3, thousand: 1e3, m: 1e6, mn: 1e6, million: 1e6, b: 1e9, bn: 1e9, billion: 1e9, tn: 1e12, trillion: 1e12 };
  function readQuantity(str) {
    let s = String(str).trim().replace(/[−–]/g, '-').replace(/^[A-Za-z]\w{0,3}\s*=\s*/, '').replace(/^[=≈~]\s*/, '');
    const cur = s.match(/^(-?)\s*([£$€])\s*(.*)$/); if (cur) s = cur[1] + cur[3];
    s = s.replace(/(\d),(?=\d{3}(?!\d))/g, '$1').replace(/(?<![\d.])(\d{1,3})((?:[   ]\d{3})+)(?!\d)/g, (_, a, b) => a + b.replace(/\s/g, ''))
      .replace(/\s*[×x*·]\s*10\s*([⁻⁺]?[⁰¹²³⁴⁵⁶⁷⁸⁹]+)/i, (_, p) => 'e' + p.replace('⁻', '-').replace('⁺', '').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g, c => '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c)))
      .replace(/\s*[×x*·]\s*10\s*(?:\^\s*[({]?\s*)?([-+]?\d+)[)}]?/i, 'e$1');
    const frac = s.match(/^([-+]?\d+)\s*\/\s*(\d+)(?![\d.])\s*(.*)$/), m = frac || s.match(/^([-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?)\s*(.*)$/i);
    if (!m) return null;
    const value = frac ? Number(m[1]) / Number(m[2]) : Number(m[1]), raw = m[m.length - 1].trim();
    if (!Number.isFinite(value)) return null;
    const num = { value, sf: frac ? null : sigFigs(m[1]), sfMax: frac ? null : mostFigs(m[1]) };
    if (cur) { const k = raw ? MONEY[raw.toLowerCase()] : 1; return { ...num, si: k ? value * k : null, unit: cur[2] + (raw && !k ? raw : ''), kind: k ? 'money' : '?' }; }
    if (!raw) return { ...num, si: value, unit: '', kind: '' };
    if (/^(p|pence)$/.test(raw)) return { ...num, si: value / 100, unit: '£', kind: 'money' };
    if (/^(%|per ?cent)$/i.test(raw)) return { ...num, si: value / 100, unit: '%', kind: 'percentage' };
    const ways = unitReadings(raw), unit = raw.replace(/\s+/g, ' ');
    if (!ways.length) return { ...num, si: null, unit, kind: '?' };
    const shift = /^(°|º|˚|deg)/i.test(raw) && ways[0].d === '0,0,0,0,1,0' ? 273.15 : 0; // a temperature alone, not "per °C"
    return { ...num, si: value * ways[0].f + shift, unit: shift ? '°C' : unit, kind: kindOf(ways[0].d), ways, shift };
  }
  // Compare a student's answer ("2.50 kJ") with the expected one ("2500 J"), optionally to n significant figures.
  function checkQuantity(student, expected, sf) {
    const b = readQuantity(expected), a = readQuantity(b?.shift ? String(student).replace(/(\d\s*)(deg\s*)?C\s*$/i, '$1°C') : /°/.test(b?.unit || '') ? String(student).replace(/(?<![°A-Za-z])C(?![A-Za-z])/g, '°C') : student);
    if (!a) return { ok: false, notes: ["Couldn't read your answer. Write a number then a unit, like 2.5 kJ."] };
    if (!b) return { ok: false, notes: ["Couldn't read the expected answer."] };
    const notes = [];
    let ok = true;
    // A unit with two readings: the one that measures the right thing.
    const fit = a.ways?.length && b.ways?.length ? a.ways.find(w => b.ways.some(v => v.d === w.d && Math.abs(v.f / w.f - 1) < 1e-6)) || a.ways.find(w => w.d === b.ways[0].d) || a.ways.find(w => b.ways.some(v => v.d === w.d)) : null;
    if (fit) { const v = b.ways.find(x => x.d === fit.d && Math.abs(x.f / fit.f - 1) < 1e-6) || b.ways.find(x => x.d === fit.d); a.si = a.value * fit.f + a.shift; b.si = b.value * v.f + b.shift; a.kind = b.kind; }
    const bare = u => String(u).replace(/[\s^·*.]/g, '');
    if (b.unit && !a.unit) { ok = false; notes.push('Add the unit: answers without units usually lose a mark.'); }
    else if (a.kind === 'money' && b.kind === 'money' && a.unit !== b.unit) { ok = false; notes.push(`The answer is in ${b.unit}, not ${a.unit}.`); }
    else if (b.kind === '?' && b.unit && bare(a.unit) !== bare(b.unit)) { ok = false; notes.push(`The unit should be ${b.unit}, not ${a.unit}.`); }
    else if ((a.ways?.length && b.ways?.length ? !fit : a.kind !== b.kind) && b.unit) { ok = false; notes.push(a.unit.toLowerCase() === b.unit.toLowerCase() ? `Check the capital letters in the unit: ${b.unit}, not ${a.unit}.` : `Wrong kind of unit: ${a.unit || 'none'} ${b.kind === 'this quantity' ? `can't be turned into ${b.unit}` : `is not a unit of ${b.kind}`}.`); }
    const alike = a.unit === b.unit && !(a.kind === 'money'), av = alike ? a.value : a.si ?? a.value, bv = alike ? b.value : b.si ?? b.value;
    // °C against K: 1% of 298 K would let 3 degrees pass. 273 and 273.15 are both fine.
    const close = !alike && b.kind === 'temperature' ? Math.abs(av - bv) <= 0.5 : Math.abs(av - bv) <= Math.abs(bv) * (sf ? 0.5 * 10 ** (1 - sf) * 1.0001 : 0.01) + 1e-12;
    if (!close) {
      ok = false;
      const ratio = bv && av / bv, pow = ratio && Math.log10(Math.abs(ratio));
      notes.push(pow && Math.abs(pow - Math.round(pow)) < 0.01 && Math.round(pow) !== 0 ? `The number is out by a factor of 10^${Math.round(pow)}: check unit conversions (k = 1000, m = 0.001, cm³ to dm³ ÷ 1000).` : 'The value is not right.');
    }
    if (sf && a.sf != null && (Number(sf) < a.sf || Number(sf) > a.sfMax)) { ok = false; notes.push(`Give it to ${sf} significant figures (you gave ${a.sf}).`); }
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
      const p = ri(r, -9, 9, [0]), q = ri(r, -9, 9, [0, -p, p]); // two different answers: "x = 3" alone was marked wrong for a repeated root
      const eq = poly([[1, 2], [-(p + q), 1], [p * q, 0]]);
      return { q: `Solve \\(${eq} = 0\\).`, kind: 'set', values: [p, q], answer: `x = ${p} or x = ${q}`, show: `\\(x = ${p}\\) or \\(x = ${q}\\)` };
    } },
    expand: { name: 'Expand brackets', level: 'gcse', make(r) {
      const a = ri(r, 1, 3), b = ri(r, -9, 9, [0]), c = ri(r, 1, 3), d = ri(r, -9, 9, [0]);
      const br = (k, m) => `(${k === 1 ? '' : k}x ${m < 0 ? '-' : '+'} ${Math.abs(m)})`;
      const e = poly([[a * c, 2], [a * d + b * c, 1], [b * d, 0]]);
      return { q: `Expand and simplify \\(${br(a, b)}${br(c, d)}\\).`, kind: 'expr', reject: '\\([^()]*x[^()]*[+\\-−–][^()]*\\)', answer: plain(e), show: `\\(${e}\\)` };
    } },
    factorise: { name: 'Factorise', level: 'gcse', make(r) {
      const p = ri(r, -9, 9, [0]), q = ri(r, -9, 9, [0, -p]);
      const e = poly([[1, 2], [p + q, 1], [p * q, 0]]);
      const br = m => `(x ${m < 0 ? '-' : '+'} ${Math.abs(m)})`;
      return { q: `Factorise \\(${e}\\).`, kind: 'expr', needs: '\\(', reject: 'x\\s*(\\^|²)|\\)\\s*[+\\-−–]|^[^(]*\\w\\s*[+\\-−–]', answer: `${br(p)}${br(q)}`, show: `\\(${br(p)}${br(q)}\\)` };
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
      return { q: `Simplify \\(\\dfrac{x^{${a}} \\times x^{${b}}}{x^{${c}}}\\).`, kind: 'expr', reject: 'x[\\s\\S]*x|\\d\\s*[+\\-−–]\\s*[\\-−–]?\\d', answer: `x^(${a + b - c})`, show: `\\(x^{${a + b - c}}\\)` };
    } },
    square: { name: 'Completing the square', level: 'gcse', make(r) {
      const p = ri(r, -6, 6, [0]), q = ri(r, -12, 12);
      const e = poly([[1, 2], [2 * p, 1], [p * p + q, 0]]);
      const ans = `(x ${p < 0 ? '-' : '+'} ${Math.abs(p)})^{2}${q ? (q < 0 ? ` - ${-q}` : ` + ${q}`) : ''}`;
      return { q: `Write \\(${e}\\) in the form \\((x + p)^2 + q\\).`, kind: 'expr', needs: '\\)\\s*(\\^|²)', reject: 'x\\s*(\\^|²)', answer: plain(ans), show: `\\(${ans}\\)` };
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
  // v1.8: more topics. A-level ones carry their Edexcel Pure chapter: ch [year, chapter] (see Logic2.PURE).
  const factor = m => (m ? `(x ${m < 0 ? '+' : '-'} ${Math.abs(m)})` : 'x');
  const pick = (r, arr) => arr[Math.floor(r() * arr.length)];
  const sf3 = v => { const p = 10 ** (Math.floor(Math.log10(Math.abs(v))) - 2); return { value: Math.round(v / p) * p, tol: p * 0.51, s: (Math.round(v / p) * p).toPrecision(3) }; };
  const ngcd = (a, b) => (b ? ngcd(b, a % b) : Math.abs(a));
  const frac = (p, q) => { const g = ngcd(p, q) * Math.sign(q); return q / g === 1 ? String(p / g) : `${p / g}/${q / g}`; };
  const texFrac = (p, q) => { const g = ngcd(p, q) * Math.sign(q), a = p / g, b = q / g; return b === 1 ? String(a) : `${a < 0 ? '-' : ''}\\frac{${Math.abs(a)}}{${b}}`; };
  const TRIPLES = [[3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 15, 17], [7, 24, 25], [9, 12, 15]];
  const choose = (n, k) => { let v = 1; for (let i = 1; i <= k; i++) v = (v * (n - k + i)) / i; return v; };
  Object.assign(GEN, {
    linear: { name: 'Solve a linear equation', level: 'gcse', make(r) {
      const x = ri(r, -9, 9), a = ri(r, 2, 9), c = ri(r, 1, 9, [a]), b = ri(r, -12, 12), d = (a - c) * x + b;
      return { q: `Solve \\(${poly([[a, 1], [b, 0]])} = ${poly([[c, 1], [d, 0]])}\\).`, kind: 'number', value: x, answer: `x = ${x}`, show: `\\(x = ${x}\\)` };
    } },
    pythag: { name: "Pythagoras' theorem", level: 'gcse', make(r) {
      const [a, b, c] = pick(r, TRIPLES), k = ri(r, 1, 3);
      return { q: `A right-angled triangle has shorter sides ${a * k} cm and ${b * k} cm. Find the hypotenuse.`, kind: 'number', value: c * k, answer: `${c * k} cm`, show: `${c * k} cm` };
    } },
    surd: { name: 'Simplify surds', level: 'alevel', ch: [1, 1], make(r) {
      const a = ri(r, 2, 7), b = pick(r, [2, 3, 5, 6, 7]);
      return { q: `Simplify \\(\\sqrt{${a * a * b}}\\). (Type √ as sqrt, e.g. 3sqrt(2).)`, kind: 'expr', reject: `(sqrt|√)\\s*\\(?\\s*${a * a * b}\\b`, answer: `${a}sqrt(${b})`, show: `\\(${a}\\sqrt{${b}}\\)` };
    } },
    rationalise: { name: 'Rationalise the denominator', level: 'alevel', ch: [1, 1], make(r) {
      const b = pick(r, [2, 3, 5, 6, 7]), a = ri(r, 1, 6) * pick(r, [1, b]);
      return { q: `Rationalise the denominator: \\(\\dfrac{${a}}{\\sqrt{${b}}}\\).`, kind: 'expr', reject: '/\\s*\\(?\\s*(sqrt|√)', answer: `${a}sqrt(${b})/${b}`, show: `\\(${a % b ? `\\frac{${a}\\sqrt{${b}}}{${b}}` : `${a / b === 1 ? '' : a / b}\\sqrt{${b}}`}\\)` };
    } },
    discriminant: { name: 'The discriminant', level: 'alevel', ch: [1, 2], make(r) {
      const a = ri(r, 1, 5), b = ri(r, -9, 9, [0]), c = ri(r, -9, 9, [0]), D = b * b - 4 * a * c;
      return { q: `Find the discriminant of \\(${poly([[a, 2], [b, 1], [c, 0]])}\\). How many real roots does it have?`, kind: 'number', value: D, answer: `${D} (${D > 0 ? 'two real roots' : D ? 'no real roots' : 'one repeated root'})`, show: `\\(b^2 - 4ac = ${D}\\): ${D > 0 ? 'two real roots' : D ? 'no real roots' : 'one repeated root'}` };
    } },
    qineq: { name: 'Quadratic inequalities', level: 'alevel', ch: [1, 3], make(r) {
      const p = ri(r, -7, 6), q = ri(r, p + 1, 8), inside = r() < 0.5;
      return { q: `Solve \\(${poly([[1, 2], [-(p + q), 1], [p * q, 0]])} ${inside ? '<' : '>'} 0\\). (e.g. type "2 < x < 5" or "x < 2 or x > 5")`, kind: 'ineq', values: [p, q], inside,
        answer: inside ? `${p} < x < ${q}` : `x < ${p} or x > ${q}`, show: inside ? `\\(${p} < x < ${q}\\)` : `\\(x < ${p}\\) or \\(x > ${q}\\)` };
    } },
    perp: { name: 'Perpendicular gradients', level: 'alevel', ch: [1, 5], make(r) {
      const p = ri(r, -5, 5, [0]), q = ri(r, 1, 4), c = ri(r, -9, 9);
      return { q: `Line \\(L\\) has equation \\(y = ${texFrac(p, q).replace(/^(-?)1$/, '$1')}x${term(c, 0)}\\). Find the gradient of a line perpendicular to \\(L\\).`, kind: 'number', value: -q / p, answer: frac(-q, p), show: `\\(${texFrac(-q, p)}\\)` };
    } },
    distance: { name: 'Distance between two points', level: 'alevel', ch: [1, 5], make(r) {
      const [a, b, c] = pick(r, TRIPLES), x1 = ri(r, -6, 6), y1 = ri(r, -6, 6), sx = pick(r, [1, -1]), sy = pick(r, [1, -1]);
      return { q: `Find the distance between \\((${x1}, ${y1})\\) and \\((${x1 + sx * a}, ${y1 + sy * b})\\).`, kind: 'number', value: c, answer: String(c), show: `\\(${c}\\)` };
    } },
    circle: { name: 'Circles: radius from the equation', level: 'alevel', ch: [1, 6], make(r) {
      const a = ri(r, -6, 6, [0]), b = ri(r, -6, 6), rad = ri(r, 2, 9), k = a * a + b * b - rad * rad;
      return { q: `A circle has equation \\(x^2 + y^2${term(-2 * a, 1)}${term(-2 * b, 1, 'y')}${term(k, 0)} = 0\\). Find its radius. (Hint: complete the square.)`, kind: 'number', value: rad, answer: `${rad} (centre (${a}, ${b}))`, show: `radius \\(${rad}\\), centre \\((${a}, ${b})\\)` };
    } },
    remainder: { name: 'Remainder and factor theorem', level: 'alevel', ch: [1, 7], make(r) {
      const p = ri(r, -6, 6), q = ri(r, -9, 9), s = ri(r, -9, 9), a = ri(r, -3, 3, [0]), f = a ** 3 + p * a * a + q * a + s;
      return { q: `Find the remainder when \\(f(x) = ${poly([[1, 3], [p, 2], [q, 1], [s, 0]])}\\) is divided by \\((x ${a < 0 ? '+' : '-'} ${Math.abs(a)})\\).`, kind: 'number', value: f, answer: String(f), show: `\\(f(${a}) = ${f}\\)${f ? '' : ', so it is a factor'}` };
    } },
    binomial: { name: 'Binomial expansion: a coefficient', level: 'alevel', ch: [1, 8], make(r) {
      const n = ri(r, 4, 7), a = ri(r, 1, 3), b = ri(r, -3, 3, [0]), k = ri(r, 2, 3), v = choose(n, k) * a ** (n - k) * b ** k;
      return { q: `Find the coefficient of \\(x^{${k}}\\) in the expansion of \\((${a} ${b < 0 ? '-' : '+'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}x)^{${n}}\\).`, kind: 'number', value: v, answer: String(v), show: `\\(\\binom{${n}}{${k}} \\times ${a}^{${n - k}} \\times (${b})^{${k}} = ${v}\\)` };
    } },
    cosrule: { name: 'The cosine rule', level: 'alevel', ch: [1, 9], make(r) {
      const b = ri(r, 4, 15), c = ri(r, 4, 15), A = ri(r, 6, 24) * 5, v = sf3(Math.sqrt(b * b + c * c - 2 * b * c * Math.cos((A * Math.PI) / 180)));
      return { q: `In triangle ABC, AB = ${c} cm, AC = ${b} cm and angle A = ${A}°. Find BC to 3 significant figures.`, kind: 'number', value: v.value, tol: v.tol, answer: `${v.s} cm`, show: `${v.s} cm` };
    } },
    trigeq: { name: 'Trig equations (0° to 360°)', level: 'alevel', ch: [1, 10], make(r) {
      const [f, k, xs] = pick(r, [['sin', '\\frac{1}{2}', [30, 150]], ['sin', '-\\frac{1}{2}', [210, 330]], ['cos', '\\frac{1}{2}', [60, 300]], ['cos', '-\\frac{1}{2}', [120, 240]],
        ['tan', '1', [45, 225]], ['tan', '-1', [135, 315]], ['sin', '\\frac{\\sqrt{3}}{2}', [60, 120]], ['cos', '\\frac{\\sqrt{3}}{2}', [30, 330]], ['tan', '\\sqrt{3}', [60, 240]], ['sin', '-\\frac{\\sqrt{2}}{2}', [225, 315]]]);
      return { q: `Solve \\(\\${f} x = ${k}\\) for \\(0° \\le x < 360°\\).`, kind: 'set', values: xs, answer: `x = ${xs[0]}° or x = ${xs[1]}°`, show: `\\(x = ${xs[0]}°\\) or \\(x = ${xs[1]}°\\)` };
    } },
    vecmag: { name: 'Magnitude of a vector', level: 'alevel', ch: [1, 11], make(r) {
      const [a, b, c] = pick(r, TRIPLES), sa = pick(r, [1, -1]), sb = pick(r, [1, -1]);
      return { q: `Find \\(|${sa * a}\\mathbf{i} ${sb < 0 ? '-' : '+'} ${b}\\mathbf{j}|\\).`, kind: 'number', value: c, answer: String(c), show: `\\(\\sqrt{${a}^2 + ${b}^2} = ${c}\\)` };
    } },
    stationary: { name: 'Stationary points', level: 'alevel', ch: [1, 12], make(r) {
      const p = ri(r, -4, 3), q = ri(r, p + 1, 5), c = ri(r, -9, 9);
      return { q: `Find the x-coordinates of the stationary points of \\(y = ${poly([[2, 3], [-3 * (p + q), 2], [6 * p * q, 1], [c, 0]])}\\).`, kind: 'set', values: [p, q], answer: `x = ${p} or x = ${q}`, show: `\\(\\frac{dy}{dx} = 6${factor(p)}${factor(q)} = 0\\): \\(x = ${p}\\) or \\(x = ${q}\\)` };
    } },
    definite: { name: 'Definite integrals', level: 'alevel', ch: [1, 13], make(r) {
      const k = ri(r, 1, 3) * 3, m = ri(r, -6, 6, [0]), a = ri(r, -2, 1), b = ri(r, a + 1, 4), v = (k * (b ** 3 - a ** 3)) / 3 + m * (b - a);
      return { q: `Evaluate \\(\\displaystyle\\int_{${a}}^{${b}} (${poly([[k, 2], [m, 0]])})\\,dx\\).`, kind: 'number', value: v, answer: String(v), show: `\\(${v}\\)` };
    } },
    expeq: { name: 'Exponential equations', level: 'alevel', ch: [1, 14], make(r) {
      const a = ri(r, 2, 7), b = ri(r, 10, 90, [16, 25, 27, 32, 36, 49, 64, 81]), v = sf3(Math.log(b) / Math.log(a));
      return { q: `Solve \\(${a}^x = ${b}\\), giving \\(x\\) to 3 significant figures.`, kind: 'number', value: v.value, tol: v.tol, answer: v.s, show: `\\(x = \\frac{\\ln ${b}}{\\ln ${a}} = ${v.s}\\)` };
    } },
    loglaws: { name: 'Laws of logarithms', level: 'alevel', ch: [1, 14], make(r) {
      const a = pick(r, [2, 3, 5]), m = ri(r, 1, 3), n = ri(r, 1, 3), t = pick(r, [3, 6, 7].filter(x => x % a)), v = m + n;
      return { q: `Find the exact value of \\(\\log_{${a}} ${t * a ** m} + \\log_{${a}} ${a ** n} - \\log_{${a}} ${t}\\).`, kind: 'number', value: v, answer: String(v), show: `\\(\\log_{${a}} ${a ** v} = ${v}\\)` };
    } },
    composite: { name: 'Composite functions', level: 'alevel', ch: [2, 2], make(r) {
      const a = ri(r, 2, 5), b = ri(r, -6, 6, [0]), c = ri(r, -5, 5), k = ri(r, -3, 3), v = a * (k * k + c) + b;
      return { q: `\\(f(x) = ${poly([[a, 1], [b, 0]])}\\) and \\(g(x) = ${poly([[1, 2], [c, 0]])}\\). Find \\(fg(${k})\\).`, kind: 'number', value: v, answer: String(v), show: `\\(g(${k}) = ${k * k + c}\\), so \\(fg(${k}) = ${v}\\)` };
    } },
    inverse: { name: 'Inverse functions', level: 'alevel', ch: [2, 2], make(r) {
      const a = ri(r, 2, 6), b = ri(r, -9, 9, [0]);
      return { q: `\\(f(x) = ${poly([[a, 1], [b, 0]])}\\). Find \\(f^{-1}(x)\\).`, kind: 'expr', answer: `(x ${b < 0 ? '+' : '-'} ${Math.abs(b)})/${a}`, show: `\\(f^{-1}(x) = \\frac{x ${b < 0 ? '+' : '-'} ${Math.abs(b)}}{${a}}\\)` };
    } },
    arith: { name: 'Arithmetic series', level: 'alevel', ch: [2, 3], make(r) {
      const a = ri(r, -10, 20), d = ri(r, -4, 7, [0]), n = ri(r, 8, 30), v = (n / 2) * (2 * a + (n - 1) * d);
      return { q: `An arithmetic series has first term ${a} and common difference ${d}. Find the sum of the first ${n} terms.`, kind: 'number', value: v, answer: String(v), show: `\\(S_{${n}} = \\frac{${n}}{2}(2(${a}) + ${n - 1}(${d})) = ${v}\\)` };
    } },
    geoinf: { name: 'Geometric sum to infinity', level: 'alevel', ch: [2, 3], make(r) {
      const [p, q] = pick(r, [[1, 2], [-1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [-1, 3]]), a = ri(r, 1, 12) * q * (q - p);
      return { q: `A geometric series has first term ${a} and common ratio \\(${texFrac(p, q)}\\). Find the sum to infinity.`, kind: 'number', value: (a * q) / (q - p), tol: 1e-6, answer: frac(a * q, q - p), show: `\\(\\frac{a}{1 - r} = ${texFrac(a * q, q - p)}\\)` };
    } },
    radians: { name: 'Degrees to radians', level: 'alevel', ch: [2, 5], make(r) {
      const deg = pick(r, [30, 45, 60, 90, 120, 135, 150, 210, 225, 240, 270, 300, 315, 330]), g = ngcd(deg, 180);
      return { q: `Convert ${deg}° to radians, in terms of \\(\\pi\\). (Type π as pi.)`, kind: 'expr', answer: `${deg / g}*pi/${180 / g}`, show: `\\(${deg / g === 1 ? '' : deg / g}\\pi${180 / g === 1 ? '' : `/${180 / g}`}\\)` };
    } },
    arc: { name: 'Arc length and sector area', level: 'alevel', ch: [2, 5], make(r) {
      const rad = ri(r, 3, 12), th = ri(r, 3, 25) / 10, area = r() < 0.5, v = sf3(area ? 0.5 * rad * rad * th : rad * th);
      return { q: `A sector has radius ${rad} cm and angle ${th} radians. Find its ${area ? 'area' : 'arc length'} to 3 significant figures.`, kind: 'number', value: v.value, tol: v.tol, answer: `${v.s} ${area ? 'cm²' : 'cm'}`, show: `\\(${area ? `\\frac12 r^2\\theta` : 'r\\theta'} = ${v.s}\\)` };
    } },
    rform: { name: 'R sin(x + α): find R', level: 'alevel', ch: [2, 7], make(r) {
      const [a, b, c] = pick(r, TRIPLES);
      return { q: `Write \\(${a}\\sin x + ${b}\\cos x\\) in the form \\(R\\sin(x + \\alpha)\\). Find \\(R\\).`, kind: 'number', value: c, answer: String(c), show: `\\(R = \\sqrt{${a}^2 + ${b}^2} = ${c}\\)` };
    } },
    param: { name: 'Parametric differentiation', level: 'alevel', ch: [2, 8], make(r) {
      const p = ri(r, -5, 5), q = ri(r, -6, 6), t0 = ri(r, -3, 3, [0]);
      return { q: `A curve has \\(x = ${poly([[1, 2], [p, 0]], 't')}\\), \\(y = ${poly([[1, 3], [q, 1]], 't')}\\). Find \\(\\frac{dy}{dx}\\) when \\(t = ${t0}\\).`, kind: 'number', value: (3 * t0 * t0 + q) / (2 * t0), tol: 1e-6, answer: frac(3 * t0 * t0 + q, 2 * t0), show: `\\(\\frac{3t^2${term(q, 0)}}{2t} = ${texFrac(3 * t0 * t0 + q, 2 * t0)}\\)` };
    } },
    chain: { name: 'Chain rule', level: 'alevel', ch: [2, 9], make(r) {
      const a = ri(r, 2, 5), b = ri(r, -7, 7, [0]), n = ri(r, 3, 6), lin = poly([[a, 1], [b, 0]]);
      return { q: `Differentiate \\(y = (${lin})^{${n}}\\).`, kind: 'expr', answer: `${n * a}(${lin})^(${n - 1})`, show: `\\(${n * a}(${lin})^{${n - 1}}\\)` };
    } },
    explog: { name: 'Differentiate eˣ, ln x, sin, cos', level: 'alevel', ch: [2, 9], make(r) {
      const k = ri(r, 2, 6), a = ri(r, 2, 5), which = ri(r, 0, 3);
      const Q = [`${a}e^{${k}x}`, `\\ln(${k}x)`, `${a}\\sin(${k}x)`, `${a}\\cos(${k}x)`][which];
      const A = [`${a * k}e^(${k}x)`, '1/x', `${a * k}cos(${k}x)`, `-${a * k}sin(${k}x)`][which];
      const T = [`${a * k}e^{${k}x}`, '\\frac{1}{x}', `${a * k}\\cos(${k}x)`, `-${a * k}\\sin(${k}x)`][which];
      return { q: `Differentiate \\(y = ${Q}\\) with respect to \\(x\\).`, kind: 'expr', answer: A, show: `\\(\\frac{dy}{dx} = ${T}\\)` };
    } },
    newton: { name: 'Newton-Raphson', level: 'alevel', ch: [2, 10], make(r) {
      const p = ri(r, 1, 6), q = ri(r, 2, 15), x0 = ri(r, 1, 3), f = x0 ** 3 + p * x0 - q, d = 3 * x0 * x0 + p, x1 = x0 - f / d, v = Math.round(x1 * 1e4) / 1e4;
      return { q: `\\(f(x) = ${poly([[1, 3], [p, 1], [-q, 0]])}\\). Taking \\(x_0 = ${x0}\\), use one step of the Newton-Raphson method to find \\(x_1\\) to 4 decimal places.`, kind: 'number', value: v, tol: 0.00006, answer: v.toFixed(4), show: `\\(x_1 = ${x0} - \\frac{${f}}{${d}} = ${v.toFixed(4)}\\)` };
    } },
    intexp: { name: 'Integrate eˣ, sin, cos', level: 'alevel', ch: [2, 11], make(r) {
      const k = ri(r, 2, 5), a = ri(r, 1, 4) * k, which = ri(r, 0, 2);
      const I = [`${a}e^(${k}x)`, `${a}cos(${k}x)`, `${a}sin(${k}x)`][which], T = [`${a}e^{${k}x}`, `${a}\\cos ${k}x`, `${a}\\sin ${k}x`][which];
      const F = [`${a / k}e^{${k}x}`, `${a / k}\\sin ${k}x`, `-${a / k}\\cos ${k}x`][which];
      return { q: `Find \\(\\int ${T}\\,dx\\).`, kind: 'antideriv', integrand: I, answer: `${[`${a / k}e^(${k}x)`, `${a / k}sin(${k}x)`, `-${a / k}cos(${k}x)`][which]} + c`, show: `\\(${F} + c\\)` };
    } },
    vec3: { name: '3D vectors: magnitude', level: 'alevel', ch: [2, 12], make(r) {
      const [a, b, c, m] = pick(r, [[2, 3, 6, 7], [1, 4, 8, 9], [2, 6, 9, 11], [4, 4, 7, 9], [6, 6, 7, 11], [2, 10, 11, 15], [1, 2, 2, 3]]);
      return { q: `Find the magnitude of \\(${a}\\mathbf{i} - ${b}\\mathbf{j} + ${c}\\mathbf{k}\\).`, kind: 'number', value: m, answer: String(m), show: `\\(\\sqrt{${a}^2 + ${b}^2 + ${c}^2} = ${m}\\)` };
    } },
  });
  Object.assign(GEN.diff, { ch: [1, 12] }); Object.assign(GEN.gradient, { ch: [1, 12] }); Object.assign(GEN.integrate, { ch: [1, 13] });
  function makeQuestion(kind, seed) { const g = GEN[kind]; const q = g.make(rng(seed)); return { ...q, type: kind, name: g.name, level: g.level, ch: g.ch, seed }; }
  // Numbers from answers like "x = 2 or x = -3", "2, -3", "-3 and 2".
  // "x_1 = 2": the 1 is part of the name.
  // Numbers as students write them: "½", "2 1/2", ".5", "x = - 3", "1.2 × 10^3", "1.2 × 10⁻³".
  const plainNums = s => thousands(unpower(vulgar(longTex(s)))).replace(/\((\d+\/\d+)\)/g, '$1').replace(/[−–]/g, '-').replace(/(\d)\s*\/\s*(?=\d)/g, '$1/').replace(/±\s*([\d./]+)/g, '$1, -$1').replace(/(^|[=,(]|\bor\b)\s*-\s+(?=[\d.])/gi, '$1 -').replace(/(?<![\d.])\.(?=\d)/g, '0.')
    .replace(/(-?\d+(?:\.\d+)?)\s*(?:[×*x]|\\times)\s*10\s*\^\s*[({]?\s*(-?\d+)\s*[)}]?/gi, (m, a, b) => `${Number(`${a}e${b}`)}`)
    .replace(/(-?)(?<![\d.])(\d+)\s+(\d+)\/(\d+)/g, (m, sign, a, b, c) => `${sign}${a * c + Number(b)}/${c}`);
  const numbersIn = s => (plainNums(s).replace(/\\[dt]?frac\{(-?\d+)\}\{(\d+)\}/g, '$1/$2').replace(/([a-z])_?\{?\d\}?(?=\s*=)/gi, '$1').match(/-?\d+(?:\.\d+)?(?:\/\d+)?/g) || []).map(t => (t.includes('/') ? Number(t.split('/')[0]) / Number(t.split('/')[1]) : Number(t)));
  const Graph3 = () => (typeof module !== 'undefined' && module.exports ? require('./graph.js') : root.Graph);
  // Checks that don't need the algebra engine. Returns true/false, or null when the algebra engine must decide.
  function quickCheck(q, answer) {
    if (q.kind === 'number') {
      // The answer is what comes after the last "=" ("3x = 15, x = 5"). "4 or 5" is a guess, not an answer.
      const s = String(answer).replace(/(\d),(?=\d{3}(?!\d))/g, '$1'), last = numbersIn(s.split('=').pop()), n = (last.length ? last : numbersIn(s))[0];
      if (/\bor\b/i.test(s) && new Set(numbersIn(s)).size > 1) return false;
      const end = plainNums(s.split('=').pop().replace(/\\[()]|[$£€]/g, '').replace(/(\d)e([-+]?\d+)\b/gi, '$1*10^($2)')).trim().replace(/[.,;]$/, '');
      // "5, 6" and "5 and 6" are two answers. "1.234, 3 d.p." is one.
      const two = end.match(/^(-?[\d./]+)(?:\s*[,;&]\s*|\s+and\s+|\s+)(-?[\d./]+)(?!\s*(?:d\.?\s?p|s\.?\s?f|dec|sig))(?![\d.])/i);
      if (two && numbersIn(two[1])[0] !== numbersIn(two[2])[0]) return false;
      // A sum ("√25", "2 + 3", "5²") is worked out: its first number is not the answer.
      if (/^(?:[\d.\s+\-*/^!()√{}π×÷]|\\?(?:sqrt|pi)|\\(?:[dt]?frac|cdot|times|left|right))+$/.test(end)) { const f = Graph3().compileFn(end), v = f ? f(0) : NaN; return Math.abs(v - q.value) <= (q.tol || 1e-9) + 1e-9; }
      return n != null && Math.abs(n - q.value) <= (q.tol || 1e-9) + 1e-9;
    }
    if (q.kind === 'set') { const ns = [...new Set(numbersIn(answer))]; return ns.length === q.values.length && [...ns].sort((a, b) => a - b).every((v, i) => Math.abs(v - [...q.values].sort((a, b) => a - b)[i]) < 1e-9); }
    if (q.kind === 'pair') {
      const s = plainNums(String(answer).replace(/\\[()]/g, '')), num = '(-?\\d+(?:\\.\\d+)?(?:/\\d+)?)', is = (t, v) => Math.abs(numbersIn(t)[0] - v) < 1e-9;
      const at = s.replace(/\s+/g, '').match(new RegExp(`^\\(?${num},${num}\\)?$`)); // "(2, -3)"
      if (at) return is(at[1], q.values.x) && is(at[2], q.values.y);
      return ['x', 'y'].every(k => { const all = [...s.matchAll(new RegExp(`${k}\\s*[=:]\\s*${num}`, 'gi'))]; return all.length > 0 && all.every(m => is(m[1], q.values[k])); }); // "y = -3, y = 4" is a guess
    }
    if (q.kind === 'ineq') {
      // The answer is tried on numbers below, between and above the two roots, so "2 > x > 5" and "x > 2 or x < 5" are wrong.
      const typed = String(answer).replace(/\\[()]/g, '').replace(/\$/g, '').replace(/\bx in\b/i, 'x ∈').replace(/^\s*(?=\([^(),]+,[^(),]+\)\s*(?:$|∪|\\cup))/, 'x ∈ '); // the set notation of A-level: "x ∈ (2, 5)"
      const s = ranges(typed).replace(/[−–]/g, '-').replace(/(^|[<>=]|\bor\b|\band\b|,)\s*-\s+(?=[\d.])/gi, '$1 -').replace(/\\lt\b/g, '<').replace(/\\gt\b/g, '>'), [p, r] = q.values;
      const all = /\band\b|&/i.test(s) || (q.inside && !/\bor\b|∪/i.test(s)), parts = s.split(/\bor\b|\band\b|[∪,&]/i).map(t => t.trim().match(/^(-?[\d.]+|x)\s*([<>])\s*(-?[\d.]+|x)(?:\s*([<>])\s*(-?[\d.]+|x))?$/i));
      if (parts.some(m => !m)) return false;
      const holds = x => { const v = t => (/x/i.test(t) ? x : Number(t)), ok = (a, op, b) => (op === '<' ? v(a) < v(b) : v(a) > v(b)), one = m => ok(m[1], m[2], m[3]) && (!m[4] || ok(m[3], m[4], m[5])); return all ? parts.every(one) : parts.some(one); };
      return [p - 50, p - 0.1, p + 0.1, r - 0.1, r + 0.1, r + 50].every((x, i) => holds(x) === ((i === 2 || i === 3) === q.inside));
    }
    // Right value but not the form asked for (e.g. the question copied back). \( \) are maths marks, not brackets.
    const s = String(answer).replace(/\\[()]|\\left|\\right/g, '');
    if (q.reject && [s, plainMaths(answer)].some(t => new RegExp(q.reject, 'i').test(t))) return false; // also as fractions and roots from the maths keyboard
    if (q.needs && !new RegExp(q.needs, 'i').test(s)) return false;
    return null;
  }
  // The maths keyboard writes \frac12 and \sqrt2: put the brackets in.
  function longTex(s) {
    return String(s ?? '').replace(/\\exponentialE(?![a-z])/gi, 'e').replace(/\\cfrac/g, '\\frac').replace(/(\\[dt]?frac)\s*(\d|[a-z])(?![a-z])/gi, '$1{$2}').replace(/(\\[dt]?frac\{[^{}]*\})\s*(\d|[a-z])/gi, '$1{$2}').replace(/\\sqrt\s*(\d|[a-z])/gi, '\\sqrt{$1}');
  }
  const thousands = s => s.replace(/(?<![\d.,])(\d{1,3})((?: \d{3})+)(?!\d)/g, (m, a, b) => a + b.replace(/ /g, '')); // 1 000
  const VULGAR = { '½': [1, 2], '⅓': [1, 3], '⅔': [2, 3], '¼': [1, 4], '¾': [3, 4], '⅕': [1, 5], '⅖': [2, 5], '⅗': [3, 5], '⅘': [4, 5], '⅙': [1, 6], '⅚': [5, 6], '⅛': [1, 8], '⅜': [3, 8], '⅝': [5, 8], '⅞': [7, 8] };
  const vulgar = s => String(s).replace(new RegExp(`(\\d*)\\s*([${Object.keys(VULGAR).join('')}])`, 'g'), (m, n, v) => `(${Number(n || 0) * VULGAR[v][1] + VULGAR[v][0]}/${VULGAR[v][1]})`).replace(/^\s*\((\d+\/\d+)\)\s*$/, '$1');
  // x⁻² -> x^(-2), log₂ -> log_2
  const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹', SUB = '₀₁₂₃₄₅₆₇₈₉';
  const unpower = s => String(s).replace(/[⁺⁻]?[⁰¹²³⁴⁵⁶⁷⁸⁹ⁿˣ]+/g, m => { const p = [...m].map(c => (SUP.includes(c) ? SUP.indexOf(c) : { '⁻': '-', '⁺': '', ⁿ: 'n', ˣ: 'x' }[c])).join(''); return /^\d$/.test(p) ? `^${p}` : `^(${p})`; })
    .replace(/(?<=log)[₀-₉]+/g, m => `_(${[...m].map(c => SUB.indexOf(c)).join('')})`).replace(/[₀-₉]+/g, m => `_${[...m].map(c => SUB.indexOf(c)).join('')}`);
  // "x ∈ [1, 2)", "(2, ∞)" and "{x : x > 2}" -> inequalities. "(2, 3)" alone is a point.
  function ranges(s) {
    const t = String(s).replace(/\\cup(?![a-z])/g, '∪').replace(/\\in(?![a-z])/g, '∈').replace(/\\infty(?![a-z])/g, '∞').replace(/^\s*\\?\{\s*[a-z]\s*(?::|\||\\mid)\s*(.*?)\\?\}\s*$/i, '$1');
    const v = (t.match(/^\s*([a-z])\s*∈/i) || [, 'x'])[1], body = t.replace(/^\s*[a-z]\s*∈\s*/i, '');
    if (body === t && !/[∞[\]]/.test(t)) return t;
    const out = body.split('∪').map(p => {
      const m = p.trim().match(/^([([])([^,()[\]]+),([^,()[\]]+)([)\]])$/); if (!m) return null;
      const lo = /∞/.test(m[2]) ? '' : `${v} >${m[1] === '[' ? '=' : ''} ${m[2].trim()}`, hi = /∞/.test(m[3]) ? '' : `${v} <${m[4] === ']' ? '=' : ''} ${m[3].trim()}`;
      return [lo, hi].filter(Boolean).join(' and ') || null;
    });
    return out.every(Boolean) ? out.join(' or ') : t;
  }
  // Written the way students write it ("2 sin x cos x", "sin²x", "log₂ 8", "2πr"): brackets round what each function works on,
  // and a * where things are multiplied. The algebra engine alone reads "2 sin x cos x" as sin(x cos x).
  const FN = ['arcsin', 'arccos', 'arctan', 'cosec', 'asin', 'acos', 'atan', 'sinh', 'cosh', 'tanh', 'sqrt', 'binom', 'sin', 'cos', 'tan', 'sec', 'csc', 'cot', 'log', 'exp', 'abs', 'ln', 'lg'];
  const LETTERS = ['alpha', 'beta', 'gamma', 'delta', 'theta', 'lamda', 'sigma', 'omega', 'phi', 'mu', 'pi'];
  function spell(text) {
    const toks = []; let m, rest = text;
    while (rest) {
      if ((m = rest.match(/^\s+/))) toks.push({ k: ' ', t: ' ' });
      // 1.2e3 and 1e-3 are standard form; "2e-3" is 2e take away 3.
      else if ((m = rest.match(/^(?:\d+\.\d*|\.\d+|1(?=e)|\d+(?=e\+?\d))e[+-]?\d+(?![\d^.])/i)) || (m = rest.match(/^(?:\d+(?:\.\d+)?|\.\d+)/))) toks.push({ k: 'n', t: m[0] });
      else if ((m = rest.match(/^(or|and)(?![a-z])/i)) && (!toks.length || toks[toks.length - 1].k === ' ')) toks.push({ k: 'w', t: ` ${m[0].toLowerCase()} ` });
      else if ((m = rest.match(new RegExp(`^(${FN.join('|')})`)))) toks.push({ k: 'f', t: m[0] });
      else if ((m = rest.match(new RegExp(`^(${LETTERS.join('|')})(?:_\\(?\\w+\\)?)?`)) || rest.match(/^[a-z](?:_\d+|_[a-z](?![a-z]))?/i))) toks.push({ k: 'v', t: m[0] });
      else { m = [rest[0]]; toks.push({ k: { '(': '(', ')': ')' }[rest[0]] || 'o', t: rest[0] }); }
      rest = rest.slice(m[0].length);
    }
    let i = 0;
    const skip = () => { while (toks[i]?.k === ' ') i++; };
    const group = () => { i++; const inner = run(true); if (toks[i]?.k === ')') i++; else throw new Error('bracket'); return `(${inner})`; };
    const power = () => { // "^2", "^(1/2)", "^-3"
      if (toks[i]?.t !== '^') return '';
      i++; skip(); let sign = ''; if (/^[-+]$/.test(toks[i]?.t)) { sign = toks[i++].t; skip(); }
      const x = toks[i]; if (!x) throw new Error('power');
      const p = x.k === '(' ? group() : x.k === 'f' ? func() : (i++, x.t);
      return sign ? `^(${sign}${p})` : `^${p}`;
    };
    function func() {
      let name = toks[i++].t, base = '', pow = '';
      if (toks[i]?.t === '_') { i++; base = toks[i]?.k === '(' ? group().slice(1, -1) : toks[i++]?.t || ''; }
      if (toks[i]?.t === '^') pow = power();
      if (name === 'log' && !base && toks[i]?.k === 'n' && /^\d+$/.test(toks[i].t) && (toks[i + 1]?.k === '(' || (toks[i + 1]?.k === ' ' && /[nv(]/.test(toks[i + 2]?.k)))) base = toks[i++].t; // log2 8, log2(x)
      skip(); let arg = '';
      if (toks[i]?.k === '(') { arg = group(); if (name !== 'sqrt' && name !== 'abs' && !pow && toks[i]?.t === '^') pow = power(); }
      else {
        const parts = []; let letter = false;
        if (/^[-+]$/.test(toks[i]?.t) && /[nv]/.test(toks[i + 1]?.k)) parts.push(`${toks[i++].t}1`);
        while (toks[i]) {
          if (toks[i].k === ' ') { let j = i; while (toks[j]?.k === ' ') j++; if (letter || !/[nv]/.test(toks[j]?.k)) break; i = j; }
          if (toks[i].k === 'n' && !letter) parts.push(toks[i++].t + power());
          else if (toks[i].k === 'v') { letter ||= toks[i].t !== 'pi'; parts.push(toks[i++].t + power()); }
          else if (toks[i].k === '(' && parts.length && !letter) { parts.push(group() + power()); letter = true; }
          else if (toks[i].k === 'f' && !parts.length) { parts.push(func()); break; }
          else break;
        }
        if (!letter && /\bpi\b/.test(parts.join(' ')) && toks[i]?.t === '/' && toks[i + 1]?.k === 'n') { parts[parts.length - 1] += `/${toks[i + 1].t}`; i += 2; } // sin pi/3
        if (!parts.length) throw new Error('function');
        arg = `(${parts.join('*')})`;
      }
      if (/^\^\(?-1\)?$/.test(pow) && /^(sin|cos|tan)$/.test(name)) { name = `a${name}`; pow = ''; }
      if (name === 'lg') name = 'log';
      const out = base ? `${name}(${arg.slice(1, -1)},${base})` : `${name}${arg}`;
      return pow ? `(${out})${pow}` : out;
    }
    function run(inside) {
      let out = '', done = false; // done: something stands before this, so a * may be needed
      while (i < toks.length) {
        const x = toks[i], gap = x.k === ' ';
        if (gap) { i++; if (toks[i]?.k === 'n' && done === 'n') out += ' '; continue; }
        if (x.k === ')') { if (inside) break; throw new Error('bracket'); }
        if (/^[nvf(]$/.test(x.k)) {
          const fg = done === 'fg' && x.k === '(', two = done === 'n' && x.k === 'n';
          if (done && !fg && !two) out += '*';
          if (x.k === 'f') { out += func(); done = true; } else if (x.k === '(') { out += group(); done = true; } else { out += x.t; i++; done = x.k === 'n' ? 'n' : /^[fgh]$/.test(x.t) && toks[i]?.k === '(' ? 'fg' : true; }
        } else { out += x.t === '^' ? power() : (i++, x.t); done = x.t === '^' || x.t === '!'; }
      }
      return out;
    }
    return run(false);
  }
  // Student-typed maths (or LaTeX from the maths keyboard) -> text the algebra engine reads.
  const UNIT = /(\d|\))\s*(?:cm|mm|km|kg|rad(?:ians?)?|units?)(?:\s*\^?\(?[23]\)?)?\s*$/i;
  function toSympy(s) {
    const t = plainMaths(ranges(s ?? '')).replace(UNIT, '$1').replace(/^\s*[£$€]\s*/, '');
    try { return spell(t).trim(); } catch { return t; } // the engine then says it could not read it
  }
  function plainMaths(s) {
    let t = thousands(unpower(vulgar(longTex(s || '')))).replace(/\\(?:mathbf|mathrm|mathit|text|operatorname|underline|vec|bm|boxed)\s*(?:\{([^{}]*)\}|([a-z]))/gi, '$1$2').replace(/\\binom\{([^{}]*)\}\{([^{}]*)\}/g, 'binom($1,$2)').replace(/(?<![\w.])\^?\{?(\d+)\}?\s*C\s*_?\{?(\d+)\}?/g, 'binom($1,$2)')
      .replace(/(?<![\d.\w])(\d+)\s+(\d+)\/(\d+)/g, '($1+$2/$3)').replace(/(\d)\s*x\s*(?=10\s*\^)/g, '$1*')
      .replace(/(\d+(?:\.\d+)?)\s*\\?%/g, '($1/100)').replace(/[·⋅∙]/g, '*').replace(/;/g, ',').replace(/=>/g, '>=').replace(/=</g, '<=').replace(/\\[{}]/g, m => (m === '\\{' ? '(' : ')'))
.replace(/\\\(|\\\)|\$/g, '').replace(/\\left|\\right/g, '').replace(/[−–]/g, '-').replace(/×|\\times|\\cdot/g, '*').replace(/÷/g, '/')
      .replace(/≤|\\leq?(?![a-z])/g, '<=').replace(/≥|\\geq?(?![a-z])/g, '>=').replace(/\\lt(?![a-z])/g, '<').replace(/\\gt(?![a-z])/g, '>').replace(/\\pm(?![a-z])/g, '±').replace(/\|([^|]+)\|/g, 'abs($1)');
    // From the inside out: a power inside a fraction first, then the fraction.
    for (let i = 0; i < 8; i++) t = t.replace(/\^\{([^{}]*)\}/g, '^($1)').replace(/\\[dt]?frac\{([^{}]*)\}\{([^{}]*)\}/g, '(($1)/($2))').replace(/\\sqrt\[(\d+)\]\{([^{}]*)\}/g, '(($2)^(1/$1))').replace(/\\sqrt\{([^{}]*)\}/g, 'sqrt($1)');
    t = t.replace(/√\s*(\d+|[a-z]|\([^()]*\))/gi, 'sqrt($1)').replace(/²/g, '^2').replace(/³/g, '^3').replace(/\\pi|π/g, 'pi').replace(/\\ln/g, 'ln').replace(/\\(sin|cos|tan|sec|cosec|cot|arcsin|arccos|arctan|log|alpha|beta|gamma|delta|theta|phi|mu|sigma|omega)(?![a-z])/g, '$1').replace(/\\lambda|λ/g, 'lamda').replace(/θ/g, 'theta').replace(/α/g, 'alpha').replace(/β/g, 'beta')
      .replace(/\{/g, '(').replace(/\}/g, ')').replace(/\\[,;: !]|\\quad/g, ' ').replace(/^\s*(dy\/dx|\(\(dy\)\/\(dx\)\)|[fgh](?:'|\^\(?-1\)?)?\s*\([a-z]\)|y')\s*=\s*/i, '').replace(/\+\s*c\s*$/i, '+ c');
    // Degrees count inside sin, cos and tan ("sin 30°"); in "x = 30°" the sign is only a unit.
    t = t.replace(/(?<![a-z])(cosec|sin|cos|tan|sec|cot)([\s^²\d]*?\s*)(\([^()]*\)|\d+(?:\.\d+)?\s*°)/gi, (m, f, p, a) => f + p + a.replace(/(\d+(?:\.\d+)?)\s*°/g, '($1*pi/180)')).replace(/°/g, '');
    return t.trim();
  }

  // ---------- FSRS fitting: personal weights from the student's own review history ----------
  // Fits the 4 starting stabilities (how long a new card lasts after Again/Hard/Good/Easy) and a forgetting-speed factor
  // by minimising log loss on past reviews. Small and safe: only starts from 400 reviews and keeps values in sensible ranges.
  const curve = (days, s) => (typeof module !== 'undefined' && module.exports ? require('./logic2.js') : root.Logic2).recall(days, s);
  function fitFsrs(reviews, base) {
    // reviews: [{ first: 1-4 (first grade), days: gap before this review, ok: recalled?, n: review number }]
    const w = [...base];
    if (!Array.isArray(reviews) || reviews.length < 400) return null;
    const firsts = reviews.filter(r => r.n === 1);
    const loss = s0 => {
      let l = 0, k = 0;
      for (const r of firsts) {
        const s = s0[r.first - 1];
        const p = Math.max(1e-4, Math.min(1 - 1e-4, curve(r.days, s))); // the same forgetting curve as Logic2.fsrs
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
  const icsText = s => String(s || '').slice(0, 250).replace(/[\uD800-\uDBFF]$/, '').replace(/[\\;,]/g, m => '\\' + m).replace(/\r?\n/g, '\\n'); // cut first: never through a "\,"
  // The calendar standard: no line over 75 bytes; a longer one goes on after a space on the next line. Never cut inside a letter like "é".
  const fold = line => { let out = '', n = 0; for (const c of line) { const b = new TextEncoder().encode(c).length; if (n + b > 75) { out += '\r\n '; n = 1; } out += c; n += b; } return out; };
  function ics(events, now = new Date()) {
    const stamp = now.toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
    const next = d => { const t = new Date(d + 'T12:00:00Z'); t.setUTCDate(t.getUTCDate() + 1); return t.toISOString().slice(0, 10); };
    const body = events.filter(e => /^\d{4}-\d{2}-\d{2}$/.test(e.date)).map((e, i) => [
      'BEGIN:VEVENT', `UID:focusrevise-${String(e.id || `${icsDate(e.date)}-${i}`).replace(/[^\w-]/g, '')}@focusrevise`, `DTSTAMP:${stamp}`, // the same item keeps its name, so a second export updates it
      `DTSTART;VALUE=DATE:${icsDate(e.date)}`, `DTEND;VALUE=DATE:${icsDate(next(e.date))}`, `SUMMARY:${icsText(e.title)}`,
      ...(e.note ? [`DESCRIPTION:${icsText(e.note)}`] : []), 'END:VEVENT'].join('\r\n'));
    return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//FocusRevise//EN', 'CALSCALE:GREGORIAN', ...body, 'END:VCALENDAR', ''].join('\r\n').split('\r\n').map(fold).join('\r\n');
  }

  // ---------- Spec points from an exam board specification ----------
  // Pulls numbered points like "4.1.2.3 Osmosis" or "2.5 Enzymes" out of the spec's text.
  function specPoints(text) {
    const seen = new Set(), out = [], lines = String(text).split(/\r?\n/).map(l => l.trim()), whole = new Set(lines);
    for (const line of lines) {
      if (/\s\d{1,3}$/.test(line) && whole.has(line.replace(/\s+\d{1,3}$/, ''))) continue; // the contents page: "3.1 Costs 14"
      const m = line.match(/^((?:\d{1,2}\.){1,4}\d{1,2})\.?\s+([A-Z][A-Za-z0-9 ,'’()\-–:/&]{3,80})$/);
      if (!m) continue;
      const t = m[2].replace(/\s+/g, ' ').replace(/[\s.:–-]+$/, '').trim();
      if (/^(page|figure|table|version|specification)\b/i.test(t)) continue;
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
  const stem = w => w.replace(/(ies)$/, 'y').replace(/(?<=^.{2,})(ing|ed|es|ly|s)$/, ''); // "PED" is not "p"
  // Numbers are one value however they are written: "1,000", "50%" and "0.50" match "1000", "50" and ".5". "-5" is not 5.
  const NUM = { two: '2', three: '3', four: '4', five: '5', six: '6', seven: '7', eight: '8', nine: '9', ten: '10', eleven: '11', twelve: '12' };
  const NTH = { '1st': 'first', '2nd': 'second', '3rd': 'third' };
  const figure = w => { if (Object.hasOwn(NTH, w)) return NTH[w]; if (Object.hasOwn(NUM, w)) return NUM[w]; const m = w.match(/^(neg)?(\d*\.?\d+)%?$/); return m ? (m[1] || '') + Number(m[2]) : w; };
  // Different everyday words for one idea: "goes up" is "rises", "given up" is "forgone".
  const SAME_WORDS = [[/\b(go(es)?|going|went|gone) up\b|\b(increas(e|es|ed|ing)|rises?|rising|rose|risen|grows?|growing|grew)\b/g, 'rise'], [/\b(go(es)?|going|went|gone) down\b|\b(decreas(e|es|ed|ing)|falls?|falling|fell|fallen|drops?|dropp(ed|ing)|declin(e|es|ed|ing)|reduc(e|es|ed|ing)|lower(s|ed|ing))\b/g, 'fall'],
    [/\b(gives?|given|giving|gave) up\b|\bfore?gone\b|\bsacrific(e|es|ed|ing)\b/g, 'forgone'], [/\b(do(es)?|did|has|have|is|are)( not|n['’]t) chang(e|ed|ing)\b|\b(stay|remain|keep)s? (the same|constant|unchanged)\b|\bunchanged\b/g, 'unchanged']];
  const sameWords = s => SAME_WORDS.reduce((t, [re, w]) => t.replace(re, w), String(s || '').toLowerCase());
  const keyWords = s => sameWords(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/(\d),(?=\d{3}(?!\d))/g, '$1').replace(/(^|[\s(=£$])[-−–](?=[£$]?\.?\d)/g, '$1neg').replace(/neg[£$]/g, 'neg').replace(/[^a-z0-9.%\s-]+/g, ' ').split(/[\s-]+/).map(w => figure(w.replace(/\.$/, ''))).filter(w => w && !STOP.has(w)).map(w => (/^\d/.test(w) ? w : stem(w))).filter(w => w.length > 1 || /\d/.test(w));
  function near(a, b) {
    if (a === b) return true;
    if (/\d/.test(a) || /\d/.test(b) || Math.min(a.length, b.length) < 4) return false;
    // The same start is the same word in another form ("produce", "production"), but "inter…" or "macro…" starts many different words.
    const start = /^(inter|trans|under|super|micro|macro|multi|hyper|count|contr|const)/.test(a) ? 8 : 5;
    if (a.slice(0, start) === b.slice(0, start) && Math.min(a.length, b.length) >= start) return true;
    if (Math.abs(a.length - b.length) > 1) return false; // one typo allowed
    let i = 0, j = 0, edits = 0;
    while (i < a.length && j < b.length) { if (a[i] === b[j]) { i++; j++; continue; } if (++edits > 1) return false; if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; } }
    return edits + (a.length - i) + (b.length - j) <= 1;
  }
  // No AI: which mark scheme points an answer seems to make, from the key words in any three sentences next to each other.
  // A guess for the student to check, never a mark.
  function schemeCheck(answer, lines) {
    const sents = String(answer || '').split(/(?<=[.!?])\s+|\n+/).filter(s => s.trim()), pairs = sents.map((_, i) => sents.slice(i, i + 3).join(' '));
    const points = (lines || []).map(l => String(l)).filter(l => !/^\s*((evaluation )?level \d|max(imum)?\b|do not\b|allow\b|accept\b)/i.test(l))
      .map(l => l.replace(/^\s*indicative content( \(evaluation\))?:\s*/i, '').replace(/\s*\((?:[MAB])?\d+(?: marks?)?\)/gi, '').trim()).filter(l => keyWords(l).length >= 2);
    const seen = p => pairs.some(s => answerScore(s, p) >= 45 && !isOpposite(s, p));
    return { found: points.filter(seen), missing: points.filter(p => !seen(p)) };
  }
  // A flashcard's back can hold more than one right answer: "PED / price elasticity of demand", "mitosis (cell division)".
  // The best match with any of them. Used where the student grades the card; a mark scheme line is one answer.
  // "ROCE" for "return on capital employed", "PED" for "price elasticity of demand": the small words may count or not.
  const stands = (abbr, s) => {
    const w = String(s).toLowerCase().match(/[a-z]+/g) || [], a = abbr.trim().toLowerCase();
    const go = (i, j) => (i === w.length ? j === a.length : (w[i][0] === a[j] && go(i + 1, j + 1)) || (/^(of|the|and|in|to|for|a|an|on|by|or)$/.test(w[i]) && go(i + 1, j)));
    return w.length > 1 && w.length < 12 && /^[a-z]{2,6}$/.test(a) && go(0, 0);
  };
  const isShort = s => /^[A-Za-z]{2,6}$/.test(s.trim()) && s.trim() === s.trim().toUpperCase();
  function typedScore(typed, answer) {
    const full = answerScore(typed, answer), t = String(typed).trim(), a = String(answer).trim(); if (full >= 80 || !t || !a) return full;
    const extra = a.match(/^([^()\n]+?)\s*\(([^()]+)\)\s*[.!]?$/), sides = [];
    if (extra) { sides.push(extra[1]); if (isShort(extra[2]) || stands(extra[1], extra[2])) sides.push(extra[2]); }
    const two = a.length <= 120 ? a.split(/\s+\/\s+|,?\s+or\s+/i) : []; // not ";": that is a list, and not two roots of an equation
    if (two.length === 2 && !/\d/.test(a) && !isOpposite(two[0], two[1])) sides.push(...two);
    for (const s of [a, ...sides]) if ((!isShort(s) && stands(t, s)) || (isShort(s) && stands(s, t))) return 90;
    return Math.max(full, ...sides.map(s => (answerScore(t, s) >= 80 ? 90 : 0)));
  }
  // Percent of the answer's key words that the student's text contains (spelling slips allowed).
  function answerScore(typed, answer) {
    const want = [...new Set(keyWords(answer))], got = keyWords(typed);
    if (!want.length) return String(typed).trim().toLowerCase() === String(answer).trim().toLowerCase() ? 100 : 0;
    const hit = want.filter(w => got.some(g => near(g, w))), pct = Math.round((hit.length / want.length) * 100);
    // "X is not Y" has all the words of "X is Y" but says the opposite: never "Knew it". "Shifts left" for "shifts right" is just wrong.
    if (isOpposite(typed, answer) || hedged(typed, answer) || otherSign(typed, answer) || (want.length <= 5 && otherNumber(typed, answer))) return Math.min(pct, 35);
    return isNot(sameWords(typed)) !== isNot(sameWords(answer)) || turned(typed, answer) ? Math.min(pct, 55) : pct;
  }
  // "Price falls" for "price rises": every other word fits, but it is the opposite. Only when each side has just one of the two.
  const PAIRS = [[/\b(ris(e|es|ing)|rose|increas\w*|grows?|goes up)\b/i, /\b(falls?|falling|fell|decreas\w*|drops?|goes down)\b/i], [/\b(high|higher)\b/i, /\b(low|lower)\b/i], [/\b(more|greater)\b/i, /\b(less|fewer)\b/i],
    [/\bleft\b/i, /\bright\b/i], [/\bpositive\b/i, /\bnegative\b/i], [/\belastic\b/i, /\binelastic\b/i], [/\binternal\b/i, /\bexternal\b/i], [/\bbelow\b/i, /\babove\b/i], [/\bexports?\b/i, /\bimports?\b/i], [/\bappreciat\w*/i, /\bdepreciat\w*/i]];
  const isOpposite = (a, b) => PAIRS.some(([x, y]) => (x.test(a) && !y.test(a) && y.test(b) && !x.test(b)) || (y.test(a) && !x.test(a) && x.test(b) && !y.test(b)));
  // "Rises or falls" where the answer is one of them: a guess that is always half right.
  const hedged = (a, b) => sameWords(a).split(/[.;!?\n]+/).some(s => {
    const w = s.split(/[^a-z0-9]+/).filter(x => x && !/^(or|and)$/.test(x));
    return PAIRS.some(([x, y]) => x.test(b) !== y.test(b) && w.some((p, i) => w[i + 1] && ((x.test(p) && y.test(w[i + 1])) || (y.test(p) && x.test(w[i + 1])))));
  });
  // The same in a longer answer that has both words: "lower interest rates" where the answer says "higher interest rates".
  function turned(a, b) {
    const sides = s => {
      const w = sameWords(s).split(/[^a-z0-9]+/).filter(x => x && !STOP.has(x)), at = new Map();
      w.forEach((x, i) => PAIRS.forEach((p, k) => { const d = p[0].test(x) ? 0 : p[1].test(x) ? 1 : -1; if (d >= 0) [`<${w[i - 1]}`, `>${w[i + 1]}`].forEach(n => { const key = k + n; at.set(key, (at.get(key) || 0) | (d + 1)); }); }));
      return at;
    };
    const x = sides(a), y = sides(b);
    return [...x].some(([k, d]) => !k.endsWith('undefined') && y.has(k) && !(d & y.get(k)));
  }
  // "MR > MC" for "MR = MC", and "type 1 error" for "type 2 error".
  const signs = s => (String(s).replace(/≥/g, '>=').replace(/≤/g, '<=').match(/[<>]=?|=/g) || []).join('');
  const otherSign = (a, b) => { const x = signs(a), y = signs(b); return !!x && !!y && x.length === y.length && x !== y && (keyWords(a)[0] === keyWords(b)[0] || !/[<>]/.test(x + y)); };
  const otherNumber = (a, b) => { const n = s => keyWords(String(s).replace(/\b(type|stage|level|phase|h)\s?(iii|ii|i)\b/gi, (m, w, r) => `${w} ${r.length}`)).map(w => w.replace(/^h(?=\d$)/, '')).filter(w => /^(neg)?\d+(\.\d+)?$/.test(w)), x = n(a), y = n(b); return x.length > 0 && y.length > 0 && !x.some(v => y.includes(v)); };
  const isNot = s => /\b(not|never|cannot)\b|n['’]t\b/i.test(String(s));
  // Offline brain dump check: the key sentences of the notes, and which ones the dump covers.
  function dumpCheck(notes, dump, max = 15) {
    const sents = String(notes).split(/(?<=[.!?])\s+|\n+/).map(s => s.replace(/^[#*\-•\d.)\s]+/, '').trim()).filter(s => keyWords(s).length >= 3);
    const pick = [...new Set(sents)].sort((a, b) => keyWords(b).length - keyWords(a).length).slice(0, max);
    const covered = [], missed = [];
    for (const s of sents.filter(x => pick.includes(x))) (answerScore(dump, s) >= 50 ? covered : missed).push(s);
    return { covered, missed, wrong: [], score: pick.length ? Math.round((covered.length / pick.length) * 100) : 0 };
  }
  // Flashcard AI mark: the lower of the AI's overall score and the score worked out from its per-point verdicts
  // (the core point, listed first, counts double). Stops a kind overall score when points were only partly there.
  // marks > 0 (a mark scheme): every point is one mark, extra credited alternatives can't push past the total.
  function cardScore(points, ai, marks = 0) {
    const v = { yes: 1, partly: 0.5, no: 0 }, w = (points || []).map((_, i) => (marks || i ? 1 : 2));
    const sum = (points || []).reduce((n, p, i) => n + (v[p.got] || 0) * w[i], 0), total = w.reduce((a, b) => a + b, 0);
    const pts = !total ? null : marks ? (Math.min(sum, marks) / marks) * 100 : (sum / total) * 100;
    const a = Number.isFinite(Number(ai)) && ai !== '' && ai != null ? Math.max(0, Math.min(100, Number(ai))) : null;
    return Math.round(pts == null ? a ?? 0 : a == null ? pts : Math.min(pts, a));
  }
  // Cards pasted from Quizlet, a spreadsheet, a notes app or a chat -> [[front, back]].
  // One a line: tab, "::" (":::" makes both ways round), a table row, " - ", " → ", comma, semicolon, ": " or " = ". Or "Q: ..." and "A: ..." lines.
  function pasteCards(text) {
    const src = String(text).replace(/\r\n?/g, '\n').replace(/\n+$/, '').replace(/^(\s*Q(?:uestion)?\s*\d*\s*[:.)].*?\S)[ \t]+(?=A(?:nswer)?\s*\d*\s*:)/gim, '$1\n'), out = []; // "Q: … A: …" on one line too
    const tidy = s => String(s || '').trim(), isHead = (f, b) => /^(front|term|question|word)s?$/i.test(f) && /^(back|definition|answer|meaning)s?$/i.test(b);
    const done = list => list.map(([f, b]) => [tidy(f), tidy(b)]).filter(([f, b], i) => f && b && !(i === 0 && isHead(f, b)));
    if (/^\s*Q(uestion)?\s*\d*\s*[:.)]/im.test(src) && /^\s*A(nswer)?\s*\d*\s*[:.)]/im.test(src)) {
      let side = null;
      for (const l of src.split('\n')) {
        const m = l.match(/^\s*(Q|A)(?:uestion|nswer)?\s*\d*\s*[:.)]\s*(.*)$/i);
        if (m) { side = m[1].toUpperCase(); if (side === 'Q') out.push([m[2], '']); else if (out.length) out.at(-1)[1] = m[2]; } else if (side && out.length && l.trim()) out.at(-1)[side === 'Q' ? 0 : 1] += '\n' + l.trim();
      }
      return done(out);
    }
    // A cell with more than one line comes in quotes: join its lines first.
    const cells = (l, sep) => { const r = []; let cur = '', q = false; for (let i = 0; i < l.length; i++) { const ch = l[i]; if (q && ch === '"' && l[i + 1] === '"') { cur += '"'; i++; } else if (q ? ch === '"' : ch === '"' && !cur.trim()) { q = !q; if (q) cur = ''; } else if (ch === sep && !q) { r.push(cur); cur = ''; } else cur += ch; } r.push(cur); return q ? l.split(sep) : r; };
    const raw = src.split('\n'), lines = [];
    for (let i = 0; i < raw.length; i++) {
      let l = raw[i]; const odd = s => (s.match(/"/g) || []).length % 2;
      if (/(^|[\t,;])\s*"/.test(l) && odd(l)) { let j = i, t = l; while (j + 1 < raw.length && j - i < 60 && odd(t)) t += '\n' + raw[++j]; if (!odd(t)) { l = t; i = j; } }
      if (l.trim()) lines.push(l);
    }
    const tabbed = lines.filter(l => /\S\t+\S/.test(l)), tabs = tabbed.length * 2 > lines.length || (tabbed[0] === lines[0] && tabbed.length > 0 && !lines.some(l => !l.includes('\t') && /\s[-–—→]\s|::/.test(l)));
    for (let l of lines) {
      if (tabs) { // a line without a tab goes on with the answer above it
        if (l.includes('\t')) { const c = cells(l, '\t'); out.push([c[0], c.slice(1).filter(x => x.trim()).join(' ')]); } else if (out.length) out.at(-1)[1] += '\n' + l.trim();
        continue;
      }
      if (l.includes('\t')) { const c = cells(l, '\t'); out.push([c[0], c.slice(1).join(' ')]); continue; }
      if (/^\s*\|.*\|\s*$/.test(l)) { const c = l.trim().slice(1, -1).split('|').map(x => x.trim()); if (c.length > 1 && !c.every(x => /^:?-*:?$/.test(x))) out.push([c[0], c.slice(1).join(' ')]); continue; }
      const quoted = l.match(/^\s*"(?:[^"]|"")*"\s*([,;])/);
      if (quoted) { const c = cells(l, quoted[1]); out.push([c[0], c.slice(1).map(tidy).join(quoted[1] === ',' ? ', ' : ' ')]); continue; }
      l = l.replace(/^\s*(?:[•●▪*]|-(?=\s)|\d{1,3}[.)](?=\s))\s*/, '');
      const both = l.match(/^(.+?)\s*(:::?)\s*(.+)$/); if (both) { out.push([both[1], both[3]]); if (both[2] === ':::') out.push([both[3], both[1]]); continue; }
      const cut = l.match(/^(.+?)\s+[-–—→]>?\s+(.+)$/) || l.match(/^([^,;]{1,80}?):\s+(.+)$/) || l.match(/^([^,;=]{1,80}?)\s+=\s+(.+)$/); if (cut) { out.push([cut[1], cut[2]]); continue; }
      const sep = l.includes(';') && !l.includes(',') ? ';' : ',', c = cells(l, sep); out.push([c[0], c.slice(1).map(tidy).join(sep === ',' ? ', ' : ' ')]);
    }
    return done(out);
  }
  // Ask your notes: the few sentences of a passage that answer the question (by key words), in their original order.
  function bestSentences(text, q, n = 3) {
    const want = [...new Set(keyWords(q))];
    const sents = String(text).split(/(?<=[.!?:])\s+|\n+/).map(s => s.trim()).filter(Boolean);
    if (!want.length) return sents.slice(0, n);
    const scored = sents.map((s, i) => { const w = keyWords(s); return { s, i, hit: want.filter(x => w.some(g => near(g, x))).length }; });
    return scored.filter(x => x.hit).sort((a, b) => b.hit - a.hit || a.i - b.i).slice(0, n).sort((a, b) => a.i - b.i).map(x => x.s);
  }
  // Notes sync: newest edit of each note wins; deleted notes travel as { id, deleted: true, updated }.
  // A time in the future (a device with a wrong clock) counts as now, or that copy would win for ever.
  // A clock that is ahead: the times stay as they are, and every edit is later than the note it changes (laterThan). Cutting the
  // time to now, as before, let the same old note win again at every sync.
  const laterThan = (...times) => Math.max(Date.now(), ...times.map(t => (Number(t) || 0) + 1));
  function mergeNotes(a, b) {
    const m = new Map();
    for (const n of [...(a || []), ...(b || [])]) { if (!n || !n.id) continue; const o = m.get(n.id); if (!o || (Number(n.updated) || 0) > (Number(o.updated) || 0)) m.set(n.id, n); }
    return [...m.values()];
  }

  // Marks on offer when the card is an exam question with a mark scheme: "[4 marks]" in the question, else the "(1)"s in the answer.
  const schemeMarks = (q, a) => Number(String(q).match(/\[(\d{1,2})\s*marks?\]/i)?.[1]) || (String(a).match(/\(\d\)/g) || []).reduce((n, m) => n + Number(m[1]), 0);
  const api = { schemeCheck, answerScore, typedScore, pasteCards, cardScore, schemeMarks, dumpCheck, mergeNotes, laterThan, bestSentences, keyWords, atoms, balance, sigFigs, checkQuantity, position, GEN, makeQuestion, quickCheck, toSympy, plainMaths, fitFsrs, ics, specPoints, bestHours };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Logic3 = api;
})(typeof window !== 'undefined' ? window : globalThis);
