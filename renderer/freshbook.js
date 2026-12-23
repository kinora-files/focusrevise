// Questions with NEW NUMBERS every time, made in the app without the AI: the answers are worked out, never guessed.
// A template gives a stem and parts: [text, mark scheme lines, worked answer]. The marks are counted from the mark scheme.
// The id holds the template and the seed, so the same id always gives the same question. Written for this app.
// v holds the numbers for test/fresh-test.js, which works the answers out again in another way.
(function (root) {
  const r = String.raw;
  // ---------- random numbers and writing maths ----------
  const NO = {}; // thrown when the numbers are not nice: the next ones are tried
  const no = bad => { if (bad) throw NO; };
  function dice(seed) {
    let a = seed >>> 0;
    const next = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    for (let i = 0; i < 3; i++) next();
    const int = (lo, hi) => lo + Math.floor(next() * (hi - lo + 1));
    const nz = (lo, hi) => { let n = 0; while (!n) n = int(lo, hi); return n; };
    return { int, nz, pick: list => list[int(0, list.length - 1)] };
  }
  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
  const F = (n, d = 1) => { const g = gcd(n, d) * (d < 0 ? -1 : 1) || 1; return { n: n / g, d: d / g }; };
  const val = x => (typeof x === 'number' ? x : x.n / x.d);
  // A number or fraction in LaTeX. 0.1 + 0.2 is written 0.3.
  const num = x => String(Math.round(x * 1e9) / 1e9);
  const tx = x => (typeof x === 'number' ? num(x) : x.d === 1 ? String(x.n) : `${x.n < 0 ? '-' : ''}\\frac{${Math.abs(x.n)}}{${x.d}}`);
  const par = x => (val(x) < 0 ? `(${tx(x)})` : tx(x));
  // poly([2, 'x^2'], [-1, 'x'], [3, '']) = 2x^2 - x + 3
  const poly = (...terms) => terms.filter(([c]) => val(c)).map(([c, s], i) => {
    const neg = val(c) < 0, a = tx(typeof c === 'number' ? Math.abs(c) : { n: Math.abs(c.n), d: c.d });
    return (i ? (neg ? ' - ' : ' + ') : neg ? '-' : '') + (s && a === '1' ? s : a + s);
  }).join('') || '0';
  const lin = (a, b, x = 'x') => poly([a, x], [b, '']);
  // (x - 3), or x when the number is 0
  const br = (b, x = 'x') => (b ? `(${lin(1, b, x)})` : x);
  const surdOf = n => { let k = 1; for (let i = 2; i * i <= n; i++) while (n % (i * i) === 0) { n /= i * i; k *= i; } return [k, n]; };
  const surd = (n, m = 1) => { const [k, s] = surdOf(n); return s === 1 ? String(k * m) : `${k * m === 1 ? '' : k * m}\\sqrt{${s}}`; };
  // Rounded for an answer. Not used when the next figure is a 5 with nothing after it, as calculators then differ.
  const tie = (x, p) => { const y = Math.abs(x) * p; no(Math.abs(y - Math.floor(y) - 0.5) < 1e-6 * Math.max(1, y)); };
  const dp = (x, n) => { tie(x, 10 ** n); return x.toFixed(n); };
  const sf = (x, n = 3) => { const e = Math.floor(Math.log10(Math.abs(x))); tie(x, 10 ** (n - 1 - e)); const s = x.toPrecision(n); return s.includes('e') ? String(Number(s)) : s; };
  const vec = (a, b, c) => poly([a, r`\mathbf{i}`], [b, r`\mathbf{j}`], ...(c === undefined ? [] : [[c, r`\mathbf{k}`]]));
  const deg = x => x * 180 / Math.PI, rad = x => x * Math.PI / 180;
  // Normal and binomial, as on the exam calculator.
  const phi = z => { let s = 0, t = z, k = 0; if (z < -7) return 0; if (z > 7) return 1; while (Math.abs(t) > 1e-17 && k < 400) { s += t; k++; t *= z * z / (2 * k + 1); } return 0.5 + s * Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI); };
  const zOf = p => { let lo = -7, hi = 7; for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (phi(m) < p) lo = m; else hi = m; } return (lo + hi) / 2; };
  const nCr = (n, k) => { let c = 1; for (let i = 1; i <= k; i++) c = c * (n - k + i) / i; return Math.round(c); };
  const pmf = (n, p, k) => nCr(n, k) * p ** k * (1 - p) ** (n - k);
  const cdf = (n, p, k) => { let s = 0; for (let i = 0; i <= k; i++) s += pmf(n, p, i); return s; };
  // £12,345 or −£12,345; loss of nothing: 0.1 + 0.2 is 0.3
  const com = (x, d) => { const y = Math.abs(x), s = d === undefined ? num(y) : dp(y, d); const [a, b] = s.split('.'); return (x < 0 && Number(s) ? '−' : '') + a.replace(/\B(?=(\d{3})+$)/g, ',') + (b ? '.' + b : ''); };
  const gbp = (x, d) => (x < 0 ? '−' : '') + '£' + com(Math.abs(x), d ?? (Math.abs(x * 100 - Math.round(x * 100)) < 1e-7 && Math.round(x * 100) % 100 ? 2 : undefined));
  const TRIPLES = [[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17]];

  const T = {}; // key: [chapter code or [subject, topic], stars, maker]
  // ---------- Pure Year 1 ----------
  T.surds = ['P1.1', 3, R => {
    const b = R.pick([2, 3, 5, 7]), s = R.int(2, 6), t = R.int(1, 6), c = R.int(2, 6), D = c * c - b, j = R.int(1, 4), a = D * j - c; no(D < 1 || a < 1 || a > 24);
    const root = r`\sqrt{${b}}`;
    return { v: { b, s, t, a, c, P: j * c - 1, Q: j, K: s + t }, s: 'In this question you must show all stages of your working.', p: [
      [r`Write \(\sqrt{${b * s * s}} + \frac{${b * t}}{${root}}\) in the form \(k${root}\), where \(k\) is an integer to be found.`,
        [r`M1 for \(\sqrt{${b * s * s}} = ${s}${root}\) or \(\frac{${b * t}}{${root}} = ${poly([t, root])}\)`, r`A1 for \(${s + t}${root}\)`],
        r`\(\sqrt{${b * s * s}} = ${s}${root}\) and \(\frac{${b * t}}{${root}} = \frac{${b * t}${root}}{${b}} = ${poly([t, root])}\). The total is \(${s + t}${root}\).`],
      [r`Write \(\frac{${a} + ${root}}{${c} - ${root}}\) in the form \(p + q${root}\), where \(p\) and \(q\) are integers to be found.`,
        [r`M1 for multiplying the top and bottom by \(${c} + ${root}\)`, r`A1 for the bottom as \(${D}\)`, r`A1 for \(${poly([j * c - 1, ''], [j, root])}\)`],
        r`Multiply the top and bottom by \(${c} + ${root}\). Top: \(${a * c} + ${a}${root} + ${c}${root} + ${b} = ${a * c + b} + ${a + c}${root}\). Bottom: \(${c * c} - ${b} = ${D}\). So the answer is \(${poly([j * c - 1, ''], [j, root])}\).`]] };
  }];
  T.powers = ['P1.1', 3, R => {
    const p = R.pick([2, 3, 5]), a = R.int(1, 3), b = R.int(1, 4), c = R.int(1, 3), k = R.int(1, 3), x = F(2 * c + 1 - 4 * a - 2 * b, 2);
    return { v: { p, a, b, c, x: val(x), k }, s: '', p: [
      [r`Given that \(${p}^x = y\), write \(${p}^{2x + ${k}}\) in terms of \(y\).`, [r`M1 for \(${p}^{2x} \times ${p}^{${k}}\)`, r`A1 for \(${p ** k}y^2\)`], r`\(${p}^{2x + ${k}} = (${p}^x)^2 \times ${p}^{${k}} = ${p ** k}y^2\).`],
      [r`Solve the equation \(\frac{${p * p}^{x + ${a}}}{${p}^{x - ${b}}} = ${p ** c}\sqrt{${p}}\).`,
        [r`M1 for \(${p * p}^{x + ${a}} = ${p}^{2x + ${2 * a}}\)`, r`A1 for the left side as \(${p}^{x + ${2 * a + b}}\)`, r`B1 for the right side as \(${p}^{\frac{${2 * c + 1}}{2}}\)`, r`M1 for making the powers equal`, r`A1 for \(x = ${tx(x)}\)`],
        r`Write everything as a power of ${p}. Left: \(${p}^{(2x + ${2 * a}) - (x - ${b})} = ${p}^{x + ${2 * a + b}}\). Right: \(${p}^{${c}} \times ${p}^{\frac{1}{2}} = ${p}^{\frac{${2 * c + 1}}{2}}\). So \(x + ${2 * a + b} = \frac{${2 * c + 1}}{2}\) and \(x = ${tx(x)}\).`]] };
  }];
  T.square = ['P1.2', 2, R => {
    const A = R.int(2, 5), h = R.nz(-5, 5), k = R.nz(-12, 12), f = poly([A, 'x^2'], [2 * A * h, 'x'], [A * h * h + k, '']); no(A * h * h + k === 0);
    const form = poly([A, br(h) + '^2'], [k, '']);
    return { v: { A, h, k, c: [A, 2 * A * h, A * h * h + k] }, s: r`\(f(x) = ${f}\)`, p: [
      [r`Write \(f(x)\) in the form \(a(x + b)^2 + c\), where \(a\), \(b\) and \(c\) are integers to be found.`, [r`B1 for \(a = ${A}\)`, r`M1 for \(${A}${br(h)}^2\)`, r`A1 for \(${form}\)`],
        r`\(${A}(${poly([1, 'x^2'], [2 * h, 'x'])})${A * h * h + k < 0 ? ' - ' : ' + '}${Math.abs(A * h * h + k)} = ${A}(${br(h)}^2 - ${h * h})${A * h * h + k < 0 ? ' - ' : ' + '}${Math.abs(A * h * h + k)} = ${form}\).`],
      [r`Write down the coordinates of the minimum point of the curve \(y = f(x)\).`, [r`B1 for \((${-h}, ${k})\)`], r`The square is 0 when \(x = ${-h}\), so the minimum point is \((${-h}, ${k})\).`],
      [r`The equation \(f(x) = p\) has two different real roots. Find the set of possible values of \(p\).`, ['M1 for using the minimum value of the curve, or the discriminant', r`A1 for \(p > ${k}\)`],
        r`The line \(y = p\) must cut the curve twice, so it must be above the minimum point: \(p > ${k}\).`]] };
  }];
  T.equalroots = ['P1.2', 3, R => {
    const a = R.int(1, 12), b = -R.int(1, 11), m = a + b, n = -a * b; no(!m);
    return { v: { a, b, m, n }, s: r`The equation \(${poly([1, 'x^2'], [2, 'kx'], [m, 'k'], [n, ''])} = 0\), where \(k\) is a constant, has equal roots.`, p: [
      [r`Find the possible values of \(k\).`, [r`M1 for using \(b^2 - 4ac = 0\)`, r`A1 for \(${poly([1, 'k^2'], [-m, 'k'], [-n, ''])} = 0\)`, 'M1 for solving their quadratic', r`A1 for \(k = ${a}\) and \(k = ${b}\)`],
        r`\((2k)^2 - 4(${lin(m, n, 'k')}) = 0\). Divide by 4: \(${poly([1, 'k^2'], [-m, 'k'], [-n, ''])} = 0\), so \((k - ${a})(k + ${-b}) = 0\). \(k = ${a}\) or \(k = ${b}\).`],
      [r`For the positive value of \(k\), solve the equation.`, [r`M1 for \(${poly([1, 'x^2'], [2 * a, 'x'], [a * a, ''])} = 0\)`, r`A1 for \(x = ${-a}\)`], r`With \(k = ${a}\): \(${poly([1, 'x^2'], [2 * a, 'x'], [a * a, ''])} = (x + ${a})^2 = 0\), so \(x = ${-a}\).`]] };
  }];
  T.linecurve = ['P1.3', 3, R => {
    const m = R.nz(-4, 4), c = R.nz(-6, 6), p = R.int(-5, 3), q = p + R.int(1, 6), b = m - p - q, d = c + p * q; no(!p || !q || !d || !b);
    const line = lin(m, c), curve = poly([1, 'x^2'], [b, 'x'], [d, '']), two = poly([1, 'x^2'], [-(p + q), 'x'], [p * q, '']);
    return { v: { m, c, p, q, b, d }, s: r`The line \(l\) has equation \(y = ${line}\) and the curve \(C\) has equation \(y = ${curve}\).`, p: [
      [r`Use algebra to find the coordinates of the points where \(l\) meets \(C\).`, [r`M1 for \(${curve} = ${line}\)`, r`A1 for \(${two} = 0\)`, 'M1 for solving their quadratic', r`A1 for \(x = ${p}\) and \(x = ${q}\)`, r`A1 for \((${p}, ${m * p + c})\) and \((${q}, ${m * q + c})\)`],
        r`\(${curve} = ${line}\) gives \(${two} = 0\), so \(${br(-p)}${br(-q)} = 0\). \(x = ${p}\) gives \(y = ${m * p + c}\), and \(x = ${q}\) gives \(y = ${m * q + c}\). The points are \((${p}, ${m * p + c})\) and \((${q}, ${m * q + c})\).`],
      [r`Hence find the set of values of \(x\) for which \(${curve} < ${line}\).`, ['M1 for choosing the values between their two answers', r`A1 for \(${p} < x < ${q}\)`], r`The curve is below the line between the two points: \(${p} < x < ${q}\).`]] };
  }];
  T.nomeet = ['P1.3', 4, R => {
    const h = R.int(1, 8), s = R.int(1, 4), c = s * s - h, b = R.nz(-7, 7), lo = b - 2 * s, hi = b + 2 * s; no(!c || b * b === 4 * s * s);
    const ineq = poly([1, 'k^2'], [-2 * b, 'k'], [b * b - 4 * s * s, '']);
    return { v: { h, s, c, b, lo, hi }, s: r`The line \(y = kx - ${h}\), where \(k\) is a constant, does not meet the curve \(y = ${poly([1, 'x^2'], [b, 'x'], [c, ''])}\).`, p: [
      [r`Show that \(${ineq} < 0\).`, [r`M1 for \(${poly([1, 'x^2'], [b, 'x'], [c, ''])} = kx - ${h}\)`, r`A1 for \(x^2 + (${b} - k)x + ${s * s} = 0\)`, r`M1 for \(b^2 - 4ac < 0\)`, 'A1 for the given result with no mistakes'],
        r`\(x^2 + (${b} - k)x + ${s * s} = 0\) has no real roots, so \((${b} - k)^2 - 4 \times ${s * s} < 0\). This gives \(${ineq} < 0\).`],
      [r`Hence find the set of possible values of \(k\).`, [r`M1 for the critical values \(${lo}\) and \(${hi}\)`, r`A1 for \(${lo} < k < ${hi}\)`], r`\(${br(-lo, 'k')}${br(-hi, 'k')} < 0\), so \(k\) is between the critical values: \(${lo} < k < ${hi}\).`]] };
  }];
  T.cubicgraph = ['P1.4', 3, R => {
    const p = R.int(1, 6), q = R.int(1, 5), a = R.int(1, 6); no(p === q || a === q || a === p);
    return { v: { p, q, a }, s: r`The curve \(C\) has equation \(y = f(x)\), where \(f(x) = (x + ${p})(x - ${q})^2\).`, p: [
      [r`Find the coordinates of every point where \(C\) meets the coordinate axes.`, [r`B1 for \((${-p}, 0)\)`, r`B1 for \((${q}, 0)\)`, r`B1 for \((0, ${p * q * q})\)`], r`\(y = 0\) when \(x = ${-p}\) or \(x = ${q}\). When \(x = 0\), \(y = ${p} \times (-${q})^2 = ${p * q * q}\). The points are \((${-p}, 0)\), \((${q}, 0)\) and \((0, ${p * q * q})\).`],
      [r`State at which of these points \(C\) touches an axis but does not cross it. Give a reason.`, [r`B1 for \((${q}, 0)\), because the factor \((x - ${q})\) is squared (a repeated root)`], r`\((${q}, 0)\), because \((x - ${q})\) is squared, so \(x = ${q}\) is a repeated root.`],
      [r`Write down the coordinates of the points where the curve \(y = f(x - ${a})\) meets the \(x\)-axis.`, [`M1 for moving the points ${a} to the right`, r`A1 for \((${a - p}, 0)\) and \((${q + a}, 0)\)`], r`\(f(x - ${a})\) moves the curve ${a} units to the RIGHT: \((${a - p}, 0)\) and \((${q + a}, 0)\).`],
      [r`Write down the coordinates of the points where the curve \(y = f(2x)\) meets the \(x\)-axis.`, [r`M1 for halving the \(x\)-coordinates`, r`A1 for \((${num(-p / 2)}, 0)\) and \((${num(q / 2)}, 0)\)`], r`\(f(2x)\) halves every \(x\)-coordinate: \((${num(-p / 2)}, 0)\) and \((${num(q / 2)}, 0)\).`]] };
  }];
  const lineEq = (a, b, c) => { const g = gcd(gcd(a, b), c) * (a < 0 || (!a && b < 0) ? -1 : 1) || 1; return poly([a / g, 'x'], [b / g, 'y'], [c / g, '']) + ' = 0'; };
  T.bisector = ['P1.5', 3, R => {
    const X = R.int(-4, 5), Y = R.int(-4, 5), u = R.nz(-5, 5), w = R.nz(-5, 5); no(gcd(u, w) !== 1 || Math.abs(u) === Math.abs(w));
    const A = [X - u, Y - w], B = [X + u, Y + w], n = 4 * (u * u + w * w);
    const l1 = lineEq(w, -u, u * Y - w * X), l2 = lineEq(u, w, -(u * X + w * Y));
    return { v: { A, B, l1, l2, n }, s: r`The points \(A\) and \(B\) have coordinates \((${A})\) and \((${B})\).`.replace(/(-?\d),(-?\d)/g, '$1, $2'), p: [
      [r`Find an equation of the line \(AB\). Give your answer in the form \(ax + by + c = 0\), where \(a\), \(b\) and \(c\) are integers.`, [r`M1 for the gradient \(${tx(F(w, u))}\)`, 'M1 for using a point in the equation of a line', r`A1 for \(${l1}\) (or any multiple of it)`],
        r`The gradient is \(\frac{${2 * w}}{${2 * u}} = ${tx(F(w, u))}\). So \(y ${A[1] < 0 ? '+' : '-'} ${Math.abs(A[1])} = ${tx(F(w, u))}(x ${A[0] < 0 ? '+' : '-'} ${Math.abs(A[0])})\), which is \(${l1}\).`],
      [r`Find the exact length of \(AB\). Give your answer in its simplest form.`, [r`M1 for \(\sqrt{${2 * Math.abs(u)}^2 + ${2 * Math.abs(w)}^2}\)`, r`A1 for \(${surd(n)}\)`], r`\(\sqrt{${2 * Math.abs(u)}^2 + ${2 * Math.abs(w)}^2} = \sqrt{${n}}${surdOf(n)[1] === 1 ? '' : ''} = ${surd(n)}\).`],
      [r`Find an equation of the perpendicular bisector of \(AB\). Give your answer in the form \(ax + by + c = 0\), where \(a\), \(b\) and \(c\) are integers.`, [r`B1 for the midpoint \((${X}, ${Y})\)`, r`M1 for the gradient \(${tx(F(-u, w))}\)`, r`A1 for \(${l2}\) (or any multiple of it)`],
        r`The midpoint is \((${X}, ${Y})\) and the perpendicular gradient is \(${tx(F(-u, w))}\). This gives \(${l2}\).`]] };
  }];
  T.circle = ['P1.6', 3, R => {
    const a = R.nz(-6, 6), b = R.nz(-6, 6), u = R.nz(-5, 5), w = R.nz(-5, 5), n = u * u + w * w, c = a * a + b * b - n, P = [a + u, b + w]; no(!c || Math.abs(u) === Math.abs(w) || gcd(u, w) !== 1);
    const tan = lineEq(u, w, -(u * P[0] + w * P[1]));
    return { v: { a, b, n, c, P, tan }, s: r`The circle \(C\) has equation \(x^2 + y^2 ${poly([1, ''], [-2 * a, 'x'], [-2 * b, 'y'], [c, '']).slice(2)} = 0\).`, p: [
      ['Find the coordinates of the centre of the circle, and its exact radius.', [r`M1 for \(${br(-a)}^2 + ${br(-b, 'y')}^2\)`, r`A1 for the centre \((${a}, ${b})\)`, r`A1 for the radius \(${surd(n)}\)`], r`\(${br(-a)}^2 + ${br(-b, 'y')}^2 = ${a * a} + ${b * b}${c < 0 ? ' + ' : ' - '}${Math.abs(c)} = ${n}\). The centre is \((${a}, ${b})\) and the radius is \(${surd(n)}\).`],
      [r`The point \(P\) with coordinates \((${P[0]}, ${P[1]})\) lies on \(C\). Find an equation of the tangent to \(C\) at \(P\). Give your answer in the form \(ax + by + c = 0\), where \(a\), \(b\) and \(c\) are integers.`,
        [r`M1 for the gradient of the radius: \(${tx(F(w, u))}\)`, r`M1 for the perpendicular gradient: \(${tx(F(-u, w))}\)`, r`M1 for a line through \(P\) with their gradient`, r`A1 for \(${tan}\) (or any multiple of it)`],
        r`The radius to \(P\) has gradient \(${tx(F(w, u))}\), so the tangent has gradient \(${tx(F(-u, w))}\). Through \((${P[0]}, ${P[1]})\) this is \(${tan}\).`]] };
  }];
  T.factor = ['P1.7', 3, R => {
    const p = R.nz(-3, 4), a = R.int(2, 3), b = R.nz(-5, 5), c = R.nz(-4, 5); no(gcd(a, b) !== 1 || p === c || -b === a * p || -b === a * c);
    const k = b - a * c - a * p, C = -b * c - p * (b - a * c), D = p * b * c, quad = poly([a, 'x^2'], [b - a * c, 'x'], [-b * c, '']); no(!k || !C || !(b - a * c));
    return { v: { p, a, b, c, k, C, D }, s: r`\(f(x) = ${a}x^3 + kx^2 ${poly([1, ''], [C, 'x'], [D, '']).slice(2)}\), where \(k\) is a constant. \(${br(-p)}\) is a factor of \(f(x)\).`, p: [
      [r`Find the value of \(k\).`, [r`M1 for \(f(${p}) = 0\)`, r`A1 for \(k = ${k}\)`], r`\(f(${p}) = ${a * p ** 3} ${poly([1, ''], [p * p, 'k'], [C * p + D, '']).slice(2)} = 0\), so \(k = ${k}\).`],
      [r`Hence write \(f(x)\) as a product of three linear factors.`, [r`M1 for dividing by \(${br(-p)}\)`, r`A1 for \(${quad}\)`, r`A1 for \(${br(-p)}(${lin(a, b)})${br(-c)}\)`], r`\(f(x) = ${br(-p)}(${quad}) = ${br(-p)}(${lin(a, b)})${br(-c)}\).`],
      [r`Write down all the solutions of \(f(x) = 0\).`, [r`B1 for \(x = ${p}\), \(x = ${c}\) and \(x = ${tx(F(-b, a))}\)`], r`\(x = ${p}\), \(x = ${c}\) and \(x = ${tx(F(-b, a))}\).`]] };
  }];
  T.binomial = ['P1.8', 3, R => {
    const a = R.int(1, 3), b = R.nz(-4, 5), n = R.int(5, 9), t = [0, 1, 2].map(i => nCr(n, i) * a ** (n - i) * b ** i), c = R.nz(-4, 5); no(Math.abs(t[2]) > 40000 || t[2] + c * t[1] === 0);
    const all = poly([t[0], ''], [t[1], 'x'], [t[2], 'x^2']);
    return { v: { a, b, n, t, c }, s: '', p: [
      [r`Find the first 3 terms, in ascending powers of \(x\), of the binomial expansion of \((${poly([a, ''], [b, 'x'])})^{${n}}\). Give each term in its simplest form.`,
        [r`B1 for \(${t[0]}\)`, r`M1 for \(\binom{${n}}{1}${a}^{${n - 1}}(${b}x)\) or \(\binom{${n}}{2}${a}^{${n - 2}}(${b}x)^2\)`, r`A1 for \(${poly([t[1], 'x'])}\)`, r`A1 for \(${poly([t[2], 'x^2'])}\)`],
        r`\(${a}^{${n}} + ${n} \times ${a}^{${n - 1}} \times (${b}x) + ${nCr(n, 2)} \times ${a}^{${n - 2}} \times (${b}x)^2 = ${all}\).`],
      [r`Hence find the coefficient of \(x^2\) in the expansion of \((${poly([1, ''], [c, 'x'])})(${poly([a, ''], [b, 'x'])})^{${n}}\).`, [r`M1 for adding the two products that give \(x^2\)`, r`A1 for \(${t[2] + c * t[1]}\)`],
        r`Two products give \(x^2\): \(1 \times ${par(t[2])} + ${par(c)} \times ${par(t[1])} = ${t[2] + c * t[1]}\).`]] };
  }];
  T.triangle = ['P1.9', 2, R => {
    const c = R.int(5, 14), b = R.int(4, c - 1), A = R.int(35, 130); no(A > 80 && A < 100);
    const a2 = b * b + c * c - 2 * b * c * Math.cos(rad(A)), a = Math.sqrt(a2), area = b * c * Math.sin(rad(A)) / 2, B = deg(Math.asin(b * Math.sin(rad(A)) / a));
    return { v: { b, c, A, a, area, B }, s: r`In triangle \(ABC\), \(AB = ${c}\) cm, \(AC = ${b}\) cm and angle \(BAC = ${A}^\circ\).`, p: [
      [r`Find the length of \(BC\), to 3 significant figures.`, ['M1 for using the cosine rule', r`A1 for \(BC^2 = ${sf(a2, 4)}\)`, `A1 for ${sf(a)} cm`], r`\(BC^2 = ${b}^2 + ${c}^2 - 2 \times ${b} \times ${c} \times \cos ${A}^\circ = ${sf(a2, 4)}\), so \(BC = ${sf(a)}\) cm.`],
      ['Find the area of the triangle, to 3 significant figures.', [r`M1 for \(\frac{1}{2} \times ${b} \times ${c} \times \sin ${A}^\circ\)`, `A1 for ${sf(area)} cm²`], r`\(\frac{1}{2} \times ${b} \times ${c} \times \sin ${A}^\circ = ${sf(area)}\) cm².`],
      [r`Find the size of angle \(ABC\), to 1 decimal place.`, ['M1 for using the sine rule or the cosine rule', r`A1 for \(${dp(B, 1)}^\circ\)`], r`\(\sin B = \frac{${b}\sin ${A}^\circ}{${sf(a, 4)}}\), so \(B = ${dp(B, 1)}^\circ\). It must be acute, because \(AC\) is shorter than \(AB\).`]] };
  }];
  T.trigquad = ['P1.10', 4, R => {
    const m = R.int(3, 7), n = R.nz(-m + 1, m - 1), q = R.pick([2, 3, 4, -2, -3]), A = m, B = m * q - n, C = -n * q; no(gcd(m, n) !== 1 || !B || !(A + C));
    const x = deg(Math.acos(n / m));
    return { v: { A, B, C, m, n, q, x }, s: '', p: [
      [r`Show that the equation \(${A}\sin^2 x = ${poly([B, r`\cos x`], [A + C, ''])}\) can be written as \(${poly([A, r`\cos^2 x`], [B, r`\cos x`], [C, ''])} = 0\).`, [r`M1 for \(\sin^2 x = 1 - \cos^2 x\)`, 'A1 for the given result with no mistakes'],
        r`\(${A}(1 - \cos^2 x) = ${poly([B, r`\cos x`], [A + C, ''])}\). Move everything to one side: \(${poly([A, r`\cos^2 x`], [B, r`\cos x`], [C, ''])} = 0\).`],
      [r`Hence solve, for \(0 \leq x < 360^\circ\), the equation \(${A}\sin^2 x = ${poly([B, r`\cos x`], [A + C, ''])}\). Give your answers to 1 decimal place.`,
        [r`M1 for \((${poly([m, r`\cos x`], [-n, ''])})(${poly([1, r`\cos x`], [q, ''])}) = 0\)`, r`A1 for \(\cos x = ${tx(F(n, m))}\)`, r`B1 for rejecting \(\cos x = ${-q}\), because cos is never ${q > 0 ? 'below −1' : 'above 1'}`, r`A1 for \(${dp(x, 1)}^\circ\)`, r`A1 for \(${dp(360 - x, 1)}^\circ\) and no others`],
        r`\((${poly([m, r`\cos x`], [-n, ''])})(${poly([1, r`\cos x`], [q, ''])}) = 0\). \(\cos x = ${-q}\) is not possible. \(\cos x = ${tx(F(n, m))}\) gives \(x = ${dp(x, 1)}^\circ\) or \(x = 360^\circ - ${dp(x, 1)}^\circ = ${dp(360 - x, 1)}^\circ\).`]] };
  }];
  T.vectors = ['P1.11', 2, R => {
    const a = R.int(2, 9), b = R.int(2, 9), c = R.nz(-6, 6), d = R.nz(-6, 6), k = (b - a) / (c - d), n = (a - c) ** 2 + (b - d) ** 2; no(a === b || c === d || !Number.isInteger(k) || !(a - c) || !(b - d) || a + k * c === 0);
    const ang = deg(Math.atan(b / a));
    return { v: { a, b, c, d, k, n, ang }, s: r`\(\mathbf{p} = ${vec(a, b)}\) and \(\mathbf{q} = ${vec(c, d)}\)`, p: [
      [r`Find the exact value of \(|\mathbf{p} - \mathbf{q}|\).`, [r`M1 for \(\mathbf{p} - \mathbf{q} = ${vec(a - c, b - d)}\)`, r`A1 for \(${surd(n)}\)`], r`\(\mathbf{p} - \mathbf{q} = ${vec(a - c, b - d)}\). Its size is \(\sqrt{${par(a - c)}^2 + ${par(b - d)}^2} = \sqrt{${n}} = ${surd(n)}\).`.replace(r`\sqrt{${n}} = ${r`\sqrt{${n}}`}`, r`\sqrt{${n}}`),],
      [r`Find the angle between \(\mathbf{p}\) and \(\mathbf{i}\), to 1 decimal place.`, [r`M1 for \(\tan\theta = \frac{${b}}{${a}}\)`, r`A1 for \(${dp(ang, 1)}^\circ\)`], r`\(\tan\theta = \frac{${b}}{${a}}\), so \(\theta = ${dp(ang, 1)}^\circ\).`],
      [r`Given that \(\mathbf{p} + \lambda\mathbf{q}\) is parallel to \(\mathbf{i} + \mathbf{j}\), find the value of the constant \(\lambda\).`, [r`M1 for \((${poly([a, ''], [c, r`\lambda`])})\mathbf{i} + (${poly([b, ''], [d, r`\lambda`])})\mathbf{j}\)`, r`M1 for \(${poly([a, ''], [c, r`\lambda`])} = ${poly([b, ''], [d, r`\lambda`])}\)`, r`A1 for \(\lambda = ${k}\)`],
        r`The \(\mathbf{i}\) and \(\mathbf{j}\) parts must be equal: \(${poly([a, ''], [c, r`\lambda`])} = ${poly([b, ''], [d, r`\lambda`])}\), so \(\lambda = ${k}\).`]] };
  }];
  T.stationary = ['P1.12', 3, R => {
    const p = R.nz(-4, 3), q = p + R.int(1, 5), c = R.nz(-9, 9); no(!q || !(p + q));
    const f = x => 2 * x ** 3 - 3 * (p + q) * x * x + 6 * p * q * x + c, d = poly([6, 'x^2'], [-6 * (p + q), 'x'], [6 * p * q, '']);
    return { v: { p, q, c, yp: f(p), yq: f(q) }, s: r`The curve \(C\) has equation \(y = ${poly([2, 'x^3'], [-3 * (p + q), 'x^2'], [6 * p * q, 'x'], [c, ''])}\).`, p: [
      [r`Find \(\frac{dy}{dx}\).`, ['M1 for taking 1 off at least one power', r`A1 for \(${d}\)`], r`\(\frac{dy}{dx} = ${d}\).`],
      [r`Use calculus to find the coordinates of the stationary points of \(C\).`, [r`M1 for \(\frac{dy}{dx} = 0\)`, r`A1 for \(x = ${p}\) and \(x = ${q}\)`, r`A1 for \((${p}, ${f(p)})\)`, r`A1 for \((${q}, ${f(q)})\)`], r`\(6(${poly([1, 'x^2'], [-(p + q), 'x'], [p * q, ''])}) = 0\), so \(${br(-p)}${br(-q)} = 0\). \(x = ${p}\) gives \(y = ${f(p)}\), and \(x = ${q}\) gives \(y = ${f(q)}\).`],
      [r`Use \(\frac{d^2y}{dx^2}\) to find the nature of each stationary point.`, [r`M1 for \(\frac{d^2y}{dx^2} = ${poly([12, 'x'], [-6 * (p + q), ''])}\)`, r`A1 for a maximum at \(x = ${p}\), with a reason`, r`A1 for a minimum at \(x = ${q}\), with a reason`],
        r`\(\frac{d^2y}{dx^2} = ${poly([12, 'x'], [-6 * (p + q), ''])}\). At \(x = ${p}\) it is \(${6 * (p - q)} < 0\), so this is a maximum. At \(x = ${q}\) it is \(${6 * (q - p)} > 0\), so this is a minimum.`]] };
  }];
  T.tangent = ['P1.12', 3, R => {
    const a = R.int(1, 6), e = R.nz(-9, 9), t = R.pick([1, 3, 4, -1, -2, -3]), b = 2 * a * t ** 3; no(b % 4 || Math.abs(b) > 400);
    const y = 4 * a + b / 2 + e, g = 4 * a - b / 4, d = r`${poly([2 * a, 'x'])} ${b < 0 ? '+' : '-'} \frac{${Math.abs(b)}}{x^2}`;
    return { v: { a, b, e, t, y, g }, s: r`The curve \(C\) has equation \(y = ${poly([a, 'x^2'])} ${b < 0 ? '-' : '+'} \frac{${Math.abs(b)}}{x} ${e < 0 ? '-' : '+'} ${Math.abs(e)}\), \(x \neq 0\).`, p: [
      [r`Find \(\frac{dy}{dx}\).`, [r`M1 for writing \(\frac{${Math.abs(b)}}{x}\) as \(${Math.abs(b)}x^{-1}\)`, r`A1 for \(${d}\)`], r`\(\frac{${Math.abs(b)}}{x} = ${Math.abs(b)}x^{-1}\), so \(\frac{dy}{dx} = ${d}\).`],
      [r`Find an equation of the tangent to \(C\) at the point where \(x = 2\). Give your answer in the form \(y = mx + c\).`, [r`B1 for \(y = ${y}\)`, r`M1 for putting \(x = 2\) into \(\frac{dy}{dx}\)`, r`A1 for the gradient \(${g}\)`, r`A1 for \(y = ${lin(g, y - 2 * g)}\)`],
        r`At \(x = 2\), \(y = ${y}\) and \(\frac{dy}{dx} = ${4 * a} ${b < 0 ? '+' : '-'} ${Math.abs(b / 4)} = ${g}\). So \(y - ${par(y)} = ${g}(x - 2)\), which is \(y = ${lin(g, y - 2 * g)}\).`],
      [r`Find the \(x\)-coordinate of the stationary point of \(C\).`, [r`M1 for \(x^3 = ${t ** 3}\)`, r`A1 for \(x = ${t}\)`], r`\(${poly([2 * a, 'x'])} = \frac{${b}}{x^2}\), so \(x^3 = ${t ** 3}\) and \(x = ${t}\).`]] };
  }];
  T.area = ['P1.13', 4, R => {
    const p = R.int(-3, 2), q = p + R.int(2, 6), m = R.nz(-3, 3), c = R.int(1, 9), b = p + q + m, d = c - p * q, area = F((q - p) ** 3, 6); no(!d || !b || !(p + q));
    const diff = poly([-1, 'x^2'], [p + q, 'x'], [-p * q, '']), I = poly([F(-1, 3), 'x^3'], [F(p + q, 2), 'x^2'], [-p * q, 'x']);
    return { v: { p, q, m, c, b, d, area: val(area) }, s: r`The curve \(C\) has equation \(y = ${poly([-1, 'x^2'], [b, 'x'], [d, ''])}\) and the line \(l\) has equation \(y = ${lin(m, c)}\).`, p: [
      [r`Find the \(x\)-coordinates of the points where \(l\) meets \(C\).`, [r`M1 for making the two equations equal`, r`A1 for \(x = ${p}\) and \(x = ${q}\)`], r`\(${poly([-1, 'x^2'], [b, 'x'], [d, ''])} = ${lin(m, c)}\) gives \(${poly([1, 'x^2'], [-(p + q), 'x'], [p * q, ''])} = 0\), so \(x = ${p}\) or \(x = ${q}\).`],
      [r`Use calculus to find the exact area of the region between \(C\) and \(l\).`, [r`M1 for curve take away line: \(${diff}\)`, 'M1 for adding 1 to at least one power', r`A1 for \(${I}\)`, r`M1 for using the limits \(${q}\) and \(${p}\)`, r`A1 for \(${tx(area)}\)`],
        r`The area is \(\int_{${p}}^{${q}} (${diff})\,dx = \left[${I}\right]_{${p}}^{${q}} = ${tx(area)}\).`]] };
  }];
  T.findcurve = ['P1.13', 3, R => {
    const a = R.nz(-3, 4), b = R.nz(-6, 8), c = R.nz(-12, 12), y = 64 * a + 4 * b + c;
    return { v: { a, b, c, y }, s: r`The curve \(y = f(x)\), \(x > 0\), passes through the point \((4, ${y})\). Given that \(f'(x) = ${poly([3 * a, 'x^2'])} ${b < 0 ? '-' : '+'} \frac{${Math.abs(b)}}{\sqrt{x}}\),`, p: [
      [r`find \(f(x)\). Give each term in its simplest form.`, [r`M1 for writing \(\frac{1}{\sqrt{x}}\) as \(x^{-\frac{1}{2}}\)`, 'M1 for adding 1 to at least one power', r`A1 for \(${poly([a, 'x^3'], [2 * b, r`x^{\frac{1}{2}}`])} + c\)`, r`M1 for using \((4, ${y})\) to find \(c\)`, r`A1 for \(f(x) = ${poly([a, 'x^3'], [2 * b, r`\sqrt{x}`], [c, ''])}\)`],
        r`\(f(x) = ${poly([a, 'x^3'], [2 * b, r`\sqrt{x}`])} + c\). At \(x = 4\): \(${64 * a} ${b < 0 ? '-' : '+'} ${Math.abs(4 * b)} + c = ${y}\), so \(c = ${c}\). \(f(x) = ${poly([a, 'x^3'], [2 * b, r`\sqrt{x}`], [c, ''])}\).`],
      [r`Find the value of \(f(9)\).`, [r`B1 for \(${729 * a + 6 * b + c}\)`], r`\(f(9) = ${729 * a} ${b < 0 ? '-' : '+'} ${Math.abs(6 * b)} ${c < 0 ? '-' : '+'} ${Math.abs(c)} = ${729 * a + 6 * b + c}\).`]] };
  }];
  T.decay = ['P1.14', 3, R => {
    const M = R.int(4, 30) * 10, f = R.int(55, 90), t = R.int(3, 12), low = R.int(10, 40), m1 = M * f / 100, m2 = M * low / 100, k = Math.log(M / m1) / t, t2 = Math.log(M / m2) / k; no(!Number.isInteger(m1) || !Number.isInteger(m2));
    const what = R.pick([['a radioactive substance', 'mass', 'grams', 'g', 'years'], ['a medicine in the blood', 'amount', 'milligrams', 'mg', 'hours']]);
    const near = [Math.log(M / m2) / Number(sf(k)), t2].sort((a, b) => a - b).map(x => sf(x)); // with k rounded first
    return { v: { M, m1, t, m2, k, t2 }, s: r`The ${what[1]}, \(m\) ${what[2]}, of ${what[0]} after \(t\) ${what[4]} is modelled by \(m = Ae^{-kt}\), where \(A\) and \(k\) are positive constants. At the start there are ${M} ${what[3]}. After ${t} ${what[4]} there are ${m1} ${what[3]}.`, p: [
      [r`Write down the value of \(A\).`, [r`B1 for \(A = ${M}\)`], r`At \(t = 0\), \(m = A\), so \(A = ${M}\).`],
      [r`Find the value of \(k\), to 3 significant figures.`, [r`M1 for \(${m1} = ${M}e^{-${t}k}\)`, 'M1 for using natural logs correctly', r`A1 for \(k = ${sf(k)}\)`], r`\(e^{-${t}k} = \frac{${m1}}{${M}}\), so \(k = \frac{1}{${t}}\ln\left(\frac{${M}}{${m1}}\right) = ${sf(k)}\).`],
      [`Find how long it takes for the ${what[1]} to fall to ${m2} ${what[3]}, to 3 significant figures.`, [r`M1 for \(${m2} = ${M}e^{-kt}\)`, r`M1 for \(t = \frac{1}{k}\ln\left(\frac{${M}}{${m2}}\right)\)`, `A1 for ${sf(t2)} ${what[4]}${near[0] === near[1] ? '' : ` (allow ${near[0]} to ${near[1]}, from a rounded k)`}`],
        r`\(t = \frac{1}{k}\ln\left(\frac{${M}}{${m2}}\right) = ${sf(t2)}\) ${what[4]}, with the full value of \(k\).`],
      [r`Find the rate at which the ${what[1]} is changing at \(t = 0\).`, [r`M1 for \(\frac{dm}{dt} = -kAe^{-kt}\)`, r`A1 for \(${sf(-k * M)}\) ${what[3]} per ${what[4].slice(0, -1)}`], r`\(\frac{dm}{dt} = -kAe^{-kt}\). At \(t = 0\) this is \(-${sf(k, 4)} \times ${M} = ${sf(-k * M)}\) ${what[3]} per ${what[4].slice(0, -1)}. It is falling.`]] };
  }];
  T.logs = ['P1.14', 3, R => {
    const p = R.pick([2, 3]), j = R.int(0, 2), i = j + R.int(1, p === 2 ? 4 : 2), x = R.int(2, 9), a = p ** i - x, b = p ** j - x, n = i + j, other = -(a + b) - x; no(!a && !b || Math.abs(a) > 20);
    const lg = c => r`\log_{${p}} ${br(c)}`, q = poly([1, 'x^2'], [a + b, 'x'], [a * b - p ** n, '']);
    return { v: { p, a, b, n, x, other }, s: '', p: [
      [r`Solve the equation \(${lg(a)} + ${lg(b)} = ${n}\). Show your working, and give a reason if you reject a value.`,
        [r`M1 for one log: \(\log_{${p}} (${br(a)}${br(b)})\)`.replace(/\(x\)/g, 'x'), r`M1 for \(${br(a)}${br(b)} = ${p}^{${n}}\)`, r`A1 for \(${q} = 0\)`, r`A1 for \(x = ${x}\) and \(x = ${other}\)`, r`A1 for \(x = ${x}\) only, because \(x = ${other}\) gives the log of a negative number`],
        r`\(${br(a)}${br(b)} = ${p}^{${n}} = ${p ** n}\), so \(${q} = 0\). This gives \(x = ${x}\) or \(x = ${other}\). \(x = ${other}\) would need the log of a negative number, so \(x = ${x}\).`]] };
  }];
  // ---------- Pure Year 2 ----------
  T.partial = ['P2.1', 3, R => {
    const [A, B, C] = [R.nz(-4, 5), R.nz(-4, 5), R.nz(-6, 6)], a = R.nz(-4, 5), b = R.nz(-4, 5); no(a === b || !(A + B));
    const N = [A + B, 2 * A * b + B * (a + b) + C, A * b * b + B * a * b + C * a]; no(!N[1] || !N[2]);
    const bot = r`${br(a)}${br(b)}^2`;
    return { v: { A, B, C, a, b, N }, s: r`\(\frac{${poly([N[0], 'x^2'], [N[1], 'x'], [N[2], ''])}}{${bot}} \equiv \frac{A}{${lin(1, a)}} + \frac{B}{${lin(1, b)}} + \frac{C}{${br(b)}^2}\)`, p: [
      [r`Find the values of the constants \(A\), \(B\) and \(C\).`, [r`M1 for \(${poly([N[0], 'x^2'], [N[1], 'x'], [N[2], ''])} \equiv A${br(b)}^2 + B${br(a)}${br(b)} + C${br(a)}\)`, r`A1 for \(A = ${A}\)`, r`A1 for \(C = ${C}\)`, r`M1 for comparing coefficients, or using another value of \(x\)`, r`A1 for \(B = ${B}\)`],
        r`Multiply up: \(${poly([N[0], 'x^2'], [N[1], 'x'], [N[2], ''])} \equiv A${br(b)}^2 + B${br(a)}${br(b)} + C${br(a)}\). \(x = ${-a}\): \(${N[0] * a * a - N[1] * a + N[2]} = ${poly([(b - a) ** 2, 'A'])}\), so \(A = ${A}\). \(x = ${-b}\): \(${N[0] * b * b - N[1] * b + N[2]} = ${poly([a - b, 'C'])}\), so \(C = ${C}\). The \(x^2\) terms give \(A + B = ${N[0]}\), so \(B = ${B}\).`]] };
  }];
  T.inverse = ['P2.2', 3, R => {
    const a = R.int(2, 6), b = R.nz(-9, 9), c = R.nz(-5, 5), d = R.nz(-4, 5), k = R.int(1, 3); no(a * c + b === 0 || k * k + d === c);
    const u = k * k + d, y = F(a * u + b, u - c); no(!(a * u + b));
    return { v: { a, b, c, d, k, y: val(y) }, s: r`The functions \(f\) and \(g\) are defined by \(f(x) = \frac{${lin(a, b)}}{${lin(1, -c)}}\), \(x \neq ${c}\), and \(g(x) = ${poly([1, 'x^2'], [d, ''])}\).`, p: [
      [r`Find \(f^{-1}(x)\).`, [r`M1 for \(y(${lin(1, -c)}) = ${lin(a, b)}\)`, r`M1 for putting the \(x\) terms together: \(x(y - ${a}) = ${poly([c, 'y'], [b, ''])}\)`, r`A1 for \(f^{-1}(x) = \frac{${lin(c, b)}}{x - ${a}}\)`],
        r`\(y(${lin(1, -c)}) = ${lin(a, b)}\), so \(xy - ${a}x = ${poly([c, 'y'], [b, ''])}\) and \(x = \frac{${poly([c, 'y'], [b, ''])}}{y - ${a}}\). \(f^{-1}(x) = \frac{${lin(c, b)}}{x - ${a}}\).`],
      [r`State the value of \(x\) that is not in the domain of \(f^{-1}\).`, [r`B1 for \(x = ${a}\)`], r`The bottom of \(f^{-1}(x)\) is 0 when \(x = ${a}\).`],
      [r`Find the exact value of \(fg(${k})\).`, [r`M1 for \(g(${k}) = ${u}\) and putting this into \(f\)`, r`A1 for \(${tx(y)}\)`], r`Do \(g\) first: \(g(${k}) = ${u}\). Then \(f(${u}) = \frac{${a * u + b}}{${u - c}}${y.d === u - c ? '' : ` = ${tx(y)}`}\).`]] };
  }];
  T.modulus = ['P2.2', 3, R => {
    const a = R.int(2, 6), c = R.int(1, a - 1), x1 = R.int(2, 9), x2 = R.int(-3, x1 - 1), b = (x1 * (a - c) + x2 * (a + c)) / 2, d = (x1 * (a - c) - x2 * (a + c)) / 2;
    no(!Number.isInteger(b) || !Number.isInteger(d) || b < 1 || !d || c * x1 + d <= 0 || c * x2 + d <= 0);
    return { v: { a, b, c, d, x1, x2 }, s: '', p: [
      [r`Solve the equation \(|${a}x - ${b}| = ${lin(c, d)}\).`, [r`M1 for \(${a}x - ${b} = ${lin(c, d)}\)`, r`A1 for \(x = ${x1}\)`, r`M1 for \(-(${a}x - ${b}) = ${lin(c, d)}\)`, r`A1 for \(x = ${x2}\)`],
        r`\(${a}x - ${b} = ${lin(c, d)}\) gives \(${a - c === 1 ? '' : a - c}x = ${b + d}\)${a - c === 1 ? '' : r`, so \(x = ${x1}\)`}. \(-${a}x + ${b} = ${lin(c, d)}\) gives \(${a + c}x = ${b - d}\), so \(x = ${x2}\). The right side is positive for both, so both are solutions.`],
      [r`Hence solve the inequality \(|${a}x - ${b}| > ${lin(c, d)}\).`, ['M1 for choosing the two outside regions', r`A1 for \(x < ${x2}\) or \(x > ${x1}\)`], r`The V-shaped graph is steeper than the line, so it is above the line outside the two points: \(x < ${x2}\) or \(x > ${x1}\).`]] };
  }];
  T.geometric = ['P2.3', 4, R => {
    const n = R.pick([3, 4, 5, 10]), m = R.int(Math.floor(n / 2) + 1, n - 1), t = R.int(1, n === 10 ? 9 : 40), S = n * n * t, U = t * m * (n - m), q = m / n, N = Math.log(0.05) / Math.log(q), k = Math.ceil(N); no(N === k || gcd(m, n) !== 1);
    const g = gcd(n * n, m * (n - m)), eq = poly([n * n / g, 'r^2'], [-n * n / g, 'r'], [m * (n - m) / g, '']);
    return { v: { S, U, q, k, a: S * (1 - q) }, s: r`A geometric series has common ratio \(r\), where \(|r| < 1\). Its second term is ${U} and its sum to infinity is ${S}.`, p: [
      [r`Show that \(${eq} = 0\).`, [r`B1 for \(ar = ${U}\)`, r`B1 for \(\frac{a}{1 - r} = ${S}\)`, 'M1 for putting one equation into the other to reach the given result'], r`\(a = ${S}(1 - r)\), so \(${S}(1 - r)r = ${U}\). This gives \(${S}r^2 - ${S}r + ${U} = 0\)${S === n * n / g ? '' : r`, and dividing by ${S * g / (n * n)} gives \(${eq} = 0\)`}.`],
      [r`Find the two possible values of \(r\).`, ['M1 for solving the quadratic', r`A1 for \(r = ${tx(F(m, n))}\) and \(r = ${tx(F(n - m, n))}\)`], r`The solutions are \(r = ${tx(F(m, n))}\) and \(r = ${tx(F(n - m, n))}\).`],
      [r`For the larger value of \(r\), find the smallest value of \(n\) for which the sum of the first \(n\) terms is more than 95% of the sum to infinity.`, [r`M1 for \(1 - r^n > 0.95\)`, r`M1 for using logs: \(n > \frac{\ln 0.05}{\ln ${n === 3 ? tx(F(m, n)) : num(q)}}\)`, r`A1 for \(n = ${k}\)`],
        r`\(S_n = S_\infty(1 - r^n)\), so \(r^n < 0.05\). \(n > \frac{\ln 0.05}{\ln r} = ${dp(N, 2)}\). The sign turns round, because \(\ln r\) is negative. The smallest value is \(n = ${k}\).`]] };
  }];
  T.saving = ['P2.3', 2, R => {
    const a = R.int(4, 20) * 5, d = R.int(1, 5) * (R.int(0, 1) ? 2 : 5), k = R.int(8, 15), N = R.int(18, 40), S = N * (2 * a + (N - 1) * d) / 2, S12 = 6 * (2 * a + 11 * d);
    const q = poly([d, 'n^2'], [2 * a - d, 'n'], [-2 * S, '']);
    return { v: { a, d, k, N, S, S12 }, s: `Priya saves money every month. She saves £${a} in the first month, £${a + d} in the second month, £${a + 2 * d} in the third month and so on, so that the amounts form an arithmetic sequence.`, p: [
      [`Find how much she saves in month ${k}.`, [r`M1 for \(a + (n - 1)d\) with \(n = ${k}\)`, `A1 for £${a + (k - 1) * d}`], r`\(${a} + ${k - 1} \times ${d} = ${a + (k - 1) * d}\), so she saves £${a + (k - 1) * d}.`],
      ['Find the total that she saves in the first 12 months.', [r`M1 for \(\frac{12}{2}(2 \times ${a} + 11 \times ${d})\)`, `A1 for £${com(S12)}`], r`\(\frac{12}{2}(${2 * a} + ${11 * d}) = ${S12}\), so the total is £${com(S12)}.`],
      [`Find how many months it takes for her total to reach £${com(S)}.`, [r`M1 for \(\frac{n}{2}(${2 * a} + (n - 1) \times ${d}) = ${S}\)`, r`A1 for \(${q} = 0\), or the same equation divided through`, r`A1 for \(n = ${N}\) (the negative answer is rejected)`], r`\(\frac{n}{2}(${2 * a} + ${d}(n - 1)) = ${S}\) gives \(${q} = 0\). The positive solution is \(n = ${N}\), so it takes ${N} months.`]] };
  }];
  T.rootexp = ['P2.4', 4, R => {
    const s = R.int(2, 5), A = s * s, b = R.nz(-9, 9), t1 = F(b, 2 * s), t2 = F(-b * b, 8 * s ** 3), x = 0.1, est = s + val(t1) * x + val(t2) * x * x;
    const all = poly([s, ''], [t1, 'x'], [t2, 'x^2']);
    return { v: { A, b, s, t1: val(t1), t2: val(t2), est }, s: '', p: [
      [r`Find the binomial expansion of \((${poly([A, ''], [b, 'x'])})^{\frac{1}{2}}\), in ascending powers of \(x\), up to and including the term in \(x^2\). Give each coefficient as a fraction in its simplest form.`,
        [r`B1 for taking out \(${A}^{\frac{1}{2}} = ${s}\)`, r`M1 for expanding \(\left(${poly([1, ''], [F(b, A), 'x'])}\right)^{\frac{1}{2}}\)`, r`A1 for \(${poly([s, ''], [t1, 'x'])}\)`, r`A1 for \(${poly([t2, 'x^2'])}\)`],
        r`\(${s}\left(${poly([1, ''], [F(b, A), 'x'])}\right)^{\frac{1}{2}} = ${s}\left(1 + \frac{1}{2}\left(${tx(F(b, A))}x\right) + \frac{\frac{1}{2} \times -\frac{1}{2}}{2}\left(${tx(F(b, A))}x\right)^2\right) = ${all}\).`],
      [r`State the values of \(x\) for which the expansion is valid.`, [r`B1 for \(|x| < ${tx(F(A, Math.abs(b)))}\)`], r`\(\left|${tx(F(b, A))}x\right| < 1\), so \(|x| < ${tx(F(A, Math.abs(b)))}\).`],
      [r`Use \(x = 0.1\) in your expansion to estimate \(\sqrt{${num(A + b * x)}}\), to 4 decimal places.`, [r`M1 for putting \(x = 0.1\) into their expansion`, `A1 for ${dp(est, 4)}`], r`\(${s} ${b < 0 ? '-' : '+'} ${num(Number(Math.abs(val(t1) * x).toFixed(6)))} - ${num(Number((-val(t2) * x * x).toFixed(6)))} = ${dp(est, 4)}\).`]] };
  }];
  T.segment = ['P2.5', 3, R => {
    const q = R.int(4, 15), t = R.int(6, 24) / 10, arc = q * t, sec = q * q * t / 2, seg = q * q * (t - Math.sin(t)) / 2, per = arc + 2 * q * Math.sin(t / 2);
    return { v: { q, t, arc, sec, seg, per }, s: r`The points \(A\) and \(B\) lie on a circle with centre \(O\) and radius ${q} cm. Angle \(AOB = ${t}\) radians.`, p: [
      [r`Find the length of the arc \(AB\).`, [`B1 for ${num(arc)} cm`], r`\(r\theta = ${q} \times ${t} = ${num(arc)}\) cm.`],
      [r`Find the area of the sector \(AOB\).`, [r`M1 for \(\frac{1}{2} \times ${q}^2 \times ${t}\)`, `A1 for ${num(sec)} cm²`], r`\(\frac{1}{2} \times ${q}^2 \times ${t} = ${num(sec)}\) cm².`],
      [r`Find the area of the segment between the chord \(AB\) and the arc \(AB\), to 3 significant figures.`, [r`M1 for the triangle: \(\frac{1}{2} \times ${q}^2 \times \sin ${t}\)`, 'M1 for sector take away triangle', `A1 for ${sf(seg)} cm²`], r`Triangle: \(\frac{1}{2} \times ${q}^2 \times \sin ${t} = ${sf(sec - seg, 4)}\). Segment: \(${num(sec)} - ${sf(sec - seg, 4)} = ${sf(seg)}\) cm². The calculator must be in radians.`],
      ['Find the perimeter of this segment, to 3 significant figures.', [r`M1 for the chord: \(2 \times ${q} \times \sin ${num(t / 2)}\), or the cosine rule`, `A1 for ${sf(per)} cm`], r`Chord: \(2 \times ${q}\sin ${num(t / 2)} = ${sf(per - arc, 4)}\) cm. Perimeter: \(${num(arc)} + ${sf(per - arc, 4)} = ${sf(per)}\) cm.`]] };
  }];
  T.sectan = ['P2.6', 4, R => {
    const p = R.nz(-4, 4), q = R.int(2, 5), s = R.nz(-6, 6), B = -(s + p * q), C = q - p * s; no(gcd(q, s) !== 1 || !B || !C);
    const at = t => { const x = deg(Math.atan(t)); return x < 0 ? x + 180 : x; }, xs = [at(p), at(s / q)].sort((a, b) => a - b), tan = r`\tan x`, quad = poly([q, r`\tan^2 x`], [B, tan], [p * s, '']);
    return { v: { q, B, C, xs }, s: r`Solve, for \(0 \leq x < 180^\circ\), the equation \(${q}\sec^2 x ${poly([1, ''], [B, tan]).slice(2)} = ${C}\). Give your answers to 1 decimal place.`, p: [
      ['', [r`M1 for \(\sec^2 x = 1 + \tan^2 x\)`, r`A1 for \(${quad} = 0\)`, r`M1 for \((${poly([1, tan], [-p, ''])})(${poly([q, tan], [-s, ''])}) = 0\)`, r`A1 for \(\tan x = ${p}\) and \(\tan x = ${tx(F(s, q))}\)`, r`A1 for \(${dp(xs[0], 1)}^\circ\)`, r`A1 for \(${dp(xs[1], 1)}^\circ\) and no others`],
        r`\(${q}(1 + \tan^2 x) ${poly([1, ''], [B, tan]).slice(2)} = ${C}\), so \(${quad} = 0\) and \((${poly([1, tan], [-p, ''])})(${poly([q, tan], [-s, ''])}) = 0\). \(\tan x = ${p}\) or \(\tan x = ${tx(F(s, q))}\). In this range, \(x = ${dp(xs[0], 1)}^\circ\) or \(x = ${dp(xs[1], 1)}^\circ\).`]] };
  }];
  T.rform = ['P2.7', 4, R => {
    const [a, b, H] = R.pick([...TRIPLES, [7, 24, 25], [24, 7, 25]]), c = R.nz(-H + 1, H - 1), A = deg(Math.atan(b / a)), w = deg(Math.acos(c / H)), xs = [A + w, A - w].map(x => (x + 360) % 360).sort((x, y) => x - y), d = H + R.int(1, 20); no(c === a || c === -a);
    const th = r`\theta`;
    return { v: { a, b, H, c, A, xs, d }, s: '', p: [
      [r`Write \(${poly([a, r`\cos\theta`], [b, r`\sin\theta`])}\) in the form \(R\cos(\theta - \alpha)\), where \(R > 0\) and \(0 < \alpha < 90^\circ\). Give \(\alpha\) to 2 decimal places.`, [r`B1 for \(R = ${H}\)`, r`M1 for \(\tan\alpha = \frac{${b}}{${a}}\)`, r`A1 for \(\alpha = ${dp(A, 2)}^\circ\)`], r`\(R = \sqrt{${a}^2 + ${b}^2} = ${H}\). \(\tan\alpha = \frac{${b}}{${a}}\), so \(\alpha = ${dp(A, 2)}^\circ\).`],
      [r`Hence solve, for \(0 \leq \theta < 360^\circ\), the equation \(${poly([a, r`\cos\theta`], [b, r`\sin\theta`])} = ${c}\). Give your answers to 1 decimal place.`, [r`M1 for \(\cos(\theta - ${dp(A, 2)}^\circ) = ${tx(F(c, H))}\)`, r`A1 for \(\theta - ${dp(A, 2)}^\circ = \pm ${dp(w, 2)}^\circ\)`, r`A1 for \(${dp(xs[0], 1)}^\circ\)`, r`A1 for \(${dp(xs[1], 1)}^\circ\) and no others`],
        r`\(\cos(\theta - ${dp(A, 2)}^\circ) = ${tx(F(c, H))}\), so \(\theta - ${dp(A, 2)}^\circ = \pm ${dp(w, 2)}^\circ\). In this range, \(${th} = ${dp(xs[0], 1)}^\circ\) or \(${th} = ${dp(xs[1], 1)}^\circ\).`],
      [r`The height of a ride above the ground, \(h\) metres, is modelled by \(h = ${d} + ${poly([a, r`\cos\theta`], [b, r`\sin\theta`])}\). Find the greatest height, and the smallest positive value of \(\theta\) at which it happens.`, [`B1 for ${d + H} m`, r`B1 for \(\theta = ${dp(A, 2)}^\circ\)`], r`The greatest value of cos is 1, so the greatest height is \(${d} + ${H} = ${d + H}\) m. This happens when \(\theta - \alpha = 0\), so \(\theta = ${dp(A, 2)}^\circ\).`]] };
  }];
  T.parametric = ['P2.8', 3, R => {
    const t1 = R.int(-3, 2), t2 = t1 + R.int(1, 5), p = t1 + t2, q = R.nz(-5, 5), s = R.int(1, 4), c = -t1 * t2 - s * s - q; no(p < 1 || !c);
    const x = t => q + p * t, y = t => t * t - s * s, xt = poly([p, 't'], [q, '']), P = [t1, t2].map(t => `(${x(t)}, ${y(t)})`), Z = [-s, s].map(t => `(${x(t)}, 0)`);
    return { v: { t1, t2, p, q, s, c }, s: r`The curve \(C\) has parametric equations \(x = ${xt}\), \(y = t^2 - ${s * s}\), where \(t\) is any real number.`, p: [
      [r`Find the coordinates of the points where \(C\) meets the \(x\)-axis.`, [r`M1 for \(t = \pm ${s}\)`, r`A1 for \(${Z[0]}\) and \(${Z[1]}\)`], r`\(y = 0\) when \(t = \pm ${s}\). Put these into \(x\): the points are \(${Z[0]}\) and \(${Z[1]}\).`],
      [r`Find a Cartesian equation of \(C\).`, [r`M1 for \(t = ${p === 1 ? lin(1, -q) : r`\frac{${lin(1, -q)}}{${p}}`}\)`, r`A1 for \(y = ${p === 1 ? br(-q) : r`\left(\frac{${lin(1, -q)}}{${p}}\right)`}^2 - ${s * s}\)`], r`\(t = ${p === 1 ? lin(1, -q) : r`\frac{${lin(1, -q)}}{${p}}`}\), so \(y = ${p === 1 ? br(-q) : r`\left(\frac{${lin(1, -q)}}{${p}}\right)`}^2 - ${s * s}\).`],
      [r`Find the coordinates of the points where \(C\) meets the line \(y = ${lin(1, c)}\).`, [r`M1 for \(t^2 - ${s * s} = ${xt} ${c < 0 ? '-' : '+'} ${Math.abs(c)}\)`, r`A1 for \(t = ${t1}\) and \(t = ${t2}\)`, r`M1 for using a value of \(t\) to find a point`, r`A1 for \(${P[0]}\) and \(${P[1]}\)`],
        r`\(t^2 - ${s * s} = ${xt} ${c < 0 ? '-' : '+'} ${Math.abs(c)}\) gives \(${poly([1, 't^2'], [-p, 't'], [t1 * t2, ''])} = 0\), so \(t = ${t1}\) or \(t = ${t2}\). The points are \(${P[0]}\) and \(${P[1]}\).`]] };
  }];
  const ex = k => (k === 0 ? '' : k === 1 ? 'e' : `e^{${k}}`);
  const ePoly = (c, k) => (k === 0 || c === 0 ? tx(c) : poly([c, ex(k)]));
  T.expcurve = ['P2.9', 4, R => {
    const p = R.int(-5, 3), q = p + R.int(1, 7), b = -(p + q) - 2, c = p * q - b, Y = x => -(2 * x + b); no(!c);
    const quad = poly([1, 'x^2'], [b, 'x'], [c, '']), d = poly([1, 'x^2'], [b + 2, 'x'], [b + c, '']);
    return { v: { p, q, b, c }, s: r`The curve \(C\) has equation \(y = (${quad})e^x\).`, p: [
      [r`Show that \(\frac{dy}{dx} = (${d})e^x\).`, ['M1 for using the product rule', r`A1 for \((${lin(2, b)})e^x + (${quad})e^x\)`, 'A1 for the given result with no mistakes'], r`\(\frac{dy}{dx} = (${lin(2, b)})e^x + (${quad})e^x = (${d})e^x\).`],
      [r`Find the exact coordinates of the stationary points of \(C\).`, [r`M1 for \(${d} = 0\), because \(e^x\) is never 0`, r`A1 for \(x = ${p}\) and \(x = ${q}\)`, r`A1 for \((${p}, ${ePoly(Y(p), p)})\)`, r`A1 for \((${q}, ${ePoly(Y(q), q)})\)`], r`\(e^x\) is never 0, so \(${br(-p)}${br(-q)} = 0\). \(x = ${p}\) gives \(y = ${ePoly(Y(p), p)}\), and \(x = ${q}\) gives \(y = ${ePoly(Y(q), q)}\).`]] };
  }];
  T.implicit = ['P2.9', 4, R => {
    const a = R.nz(-4, 5), b = R.int(1, 4), x = R.nz(-3, 4), y = R.nz(-3, 4), N = x * x + a * x * y + b * y * y, n = -(2 * x + a * y), d = a * x + 2 * b * y; no(!n || !d || N < 1);
    const g = F(n, d), l = lineEq(g.n, -g.d, g.d * y - g.n * x);
    return { v: { a, b, x, y, N, g: val(g), l }, s: r`The curve \(C\) has equation \(${poly([1, 'x^2'], [a, 'xy'], [b, 'y^2'])} = ${N}\). The point \(P(${x}, ${y})\) lies on \(C\).`, p: [
      [r`Find \(\frac{dy}{dx}\) in terms of \(x\) and \(y\).`, [r`M1 for differentiating \(y^2\) as \(2y\frac{dy}{dx}\)`, r`M1 for the product rule on \(xy\)`, r`A1 for \(2x ${a < 0 ? '-' : '+'} ${poly([Math.abs(a), 'y'])} + (${poly([a, 'x'], [2 * b, 'y'])})\frac{dy}{dx} = 0\)`, r`A1 for \(\frac{dy}{dx} = -\frac{${poly([2, 'x'], [a, 'y'])}}{${poly([a, 'x'], [2 * b, 'y'])}}\)`],
        r`\(2x ${a < 0 ? '-' : '+'} ${poly([Math.abs(a), 'y'])} ${a < 0 ? '-' : '+'} ${poly([Math.abs(a), 'x'])}\frac{dy}{dx} + ${2 * b}y\frac{dy}{dx} = 0\), so \(\frac{dy}{dx} = -\frac{${poly([2, 'x'], [a, 'y'])}}{${poly([a, 'x'], [2 * b, 'y'])}}\).`],
      [r`Find an equation of the tangent to \(C\) at \(P\). Give your answer in the form \(ax + by + c = 0\), where \(a\), \(b\) and \(c\) are integers.`, [r`B1 for the gradient \(${tx(g)}\)`, r`M1 for a line through \(P\) with their gradient`, r`A1 for \(${l}\) (or any multiple of it)`], r`At \(P\) the gradient is \(${tx(g)}\). The tangent is \(${l}\).`]] };
  }];
  T.iterate = ['P2.10', 3, R => {
    const n = R.int(1, 3), a = R.int(1, 7), f0 = n ** 3 + a * n, f1 = (n + 1) ** 3 + a * (n + 1), b = R.int(f0 + 1, f1 - 1), f = x => x ** 3 + a * x - b, g = x => Math.cbrt(b - a * x), x1 = n + 0.5, x2 = g(x1), x3 = g(x2), nw = x1 - f(x1) / (3 * x1 * x1 + a);
    no(a / (3 * n * n) > 0.7 || b - a * (n + 1) < 1 || Math.abs(x2 - x1) < 0.01);
    return { v: { a, b, n, x1, x2, x3, nw }, s: r`\(f(x) = x^3 + ${a === 1 ? '' : a}x - ${b}\)`, p: [
      [r`Show that the equation \(f(x) = 0\) has a root between \(${n}\) and \(${n + 1}\).`, [r`M1 for \(f(${n}) = ${f(n)}\) and \(f(${n + 1}) = ${f(n + 1)}\)`, r`A1 for a change of sign, and \(f(x)\) is continuous, so there is a root`], r`\(f(${n}) = ${f(n)}\) and \(f(${n + 1}) = ${f(n + 1)}\). The sign changes and \(f(x)\) is continuous, so there is a root between ${n} and ${n + 1}.`],
      [r`Use the iteration \(x_{n+1} = \sqrt[3]{${b} - ${a === 1 ? '' : a}x_n}\) with \(x_1 = ${x1}\) to find \(x_2\) and \(x_3\), to 4 decimal places.`, [r`M1 for putting \(x_1 = ${x1}\) into the formula`, r`A1 for \(x_2 = ${dp(x2, 4)}\)`, r`A1 for \(x_3 = ${dp(x3, 4)}\)`], r`\(x_2 = \sqrt[3]{${b} - ${num(a * x1)}} = ${dp(x2, 4)}\) and \(x_3 = ${dp(x3, 4)}\).`],
      [r`Use the Newton-Raphson method once, starting from \(x = ${x1}\), to find another approximation to the root. Give your answer to 3 decimal places.`, [r`B1 for \(f'(x) = 3x^2 + ${a}\)`, r`M1 for \(${x1} - \frac{f(${x1})}{f'(${x1})}\)`, `A1 for ${dp(nw, 3)}`], r`\(f'(x) = 3x^2 + ${a}\). \(${x1} - \frac{${num(f(x1))}}{${num(3 * x1 * x1 + a)}} = ${dp(nw, 3)}\).`]] };
  }];
  T.parts = ['P2.11', 4, R => {
    const k = R.int(2, 5), a = R.int(1, 3), c = R.int(1, 9), P = F(c * (k * a - 1), k * k), Q = F(c, k * k); no(k * a > 9);
    return { v: { k, a, c, P: val(P), Q: val(Q), E: k * a }, s: r`Use integration by parts to find the exact value of \(\int_0^{${a}} ${poly([c, 'x'])}e^{${k}x}\,dx\). Give your answer in the form \(pe^{${k * a}} + q\), where \(p\) and \(q\) are rational numbers.`, p: [
      ['', [r`M1 for choosing \(u = ${poly([c, 'x'])}\) and \(\frac{dv}{dx} = e^{${k}x}\)`, r`A1 for \(${poly([F(c, k), 'x'])}e^{${k}x} - \int ${poly([F(c, k), `e^{${k}x}`])}\,dx\)`, r`A1 for \(${poly([F(c, k), 'x'])}e^{${k}x} - ${poly([Q, `e^{${k}x}`])}\)`, 'M1 for using both limits, including 0', r`A1 for \(${poly([P, `e^{${k * a}}`], [Q, ''])}\)`],
        r`\(\left[${poly([F(c, k), 'x'])}e^{${k}x} - ${poly([Q, `e^{${k}x}`])}\right]_0^{${a}} = ${poly([P, `e^{${k * a}}`])} - \left(-${tx(Q)}\right) = ${poly([P, `e^{${k * a}}`], [Q, ''])}\). The bottom limit does not give 0, because \(e^0 = 1\).`]] };
  }];
  T.logarea = ['P2.11', 4, R => {
    const A = R.int(1, 3), B = R.int(1, 3), a = R.int(1, 5), b = R.int(1, 6), n = R.int(1, 5); no(a === b || gcd(n + a, a) * gcd(n + b, b) === 1 && n > 3);
    const top = F(((n + a) ** A) * ((n + b) ** B), (a ** A) * (b ** B)), N = poly([A + B, 'x'], [A * b + B * a, '']); no(top.n > 2000);
    const ln = (c, q) => `${c === 1 ? '' : c}\\ln${q}`;
    return { v: { A, B, a, b, n, k: val(top) }, s: r`\(f(x) = \frac{${N}}{(x + ${a})(x + ${b})}\)`, p: [
      [r`Write \(f(x)\) in partial fractions.`, [r`M1 for \(${N} \equiv A(x + ${b}) + B(x + ${a})\)`, 'A1 for one correct constant', r`A1 for \(\frac{${A}}{x + ${a}} + \frac{${B}}{x + ${b}}\)`], r`\(${N} \equiv A(x + ${b}) + B(x + ${a})\). \(x = ${-a}\) gives \(A = ${A}\) and \(x = ${-b}\) gives \(B = ${B}\). So \(f(x) = \frac{${A}}{x + ${a}} + \frac{${B}}{x + ${b}}\).`],
      [r`Hence find the exact value of \(\int_0^{${n}} f(x)\,dx\). Give your answer as a single logarithm.`, [r`M1 for \(\ln(x + ${a})\) or \(\ln(x + ${b})\)`, r`A1 for \(${ln(A, `(x + ${a})`)} + ${ln(B, `(x + ${b})`)}\)`, r`M1 for using the limits ${n} and 0 and a law of logs`, r`A1 for \(\ln ${top.d === 1 ? top.n : `\\left(${tx(top)}\\right)`}\)`],
        r`\(\left[${ln(A, `(x + ${a})`)} + ${ln(B, `(x + ${b})`)}\right]_0^{${n}} = ${ln(A, `\\left(${tx(F(n + a, a))}\\right)`)} + ${ln(B, `\\left(${tx(F(n + b, b))}\\right)`)} = \ln ${top.d === 1 ? top.n : `\\left(${tx(top)}\\right)`}\).`]] };
  }];
  T.diffeq = ['P2.11', 4, R => {
    const a = R.nz(-3, 4), b = R.nz(-4, 5), y0 = R.int(2, 12); no(a + b === 0);
    const e = poly([a, 'x^2'], [b, 'x']);
    return { v: { a, b, y0 }, s: r`\(\frac{dy}{dx} = y(${lin(2 * a, b)})\), where \(y > 0\). When \(x = 0\), \(y = ${y0}\).`, p: [
      [r`Solve the differential equation. Give your answer in the form \(y = f(x)\).`, [r`M1 for separating the variables: \(\int \frac{1}{y}\,dy = \int (${lin(2 * a, b)})\,dx\)`, r`A1 for \(\ln y = ${e} + c\)`, r`M1 for using \(x = 0\), \(y = ${y0}\) to find the constant`, r`A1 for \(y = ${y0}e^{${e}}\)`],
        r`\(\int \frac{1}{y}\,dy = \int (${lin(2 * a, b)})\,dx\), so \(\ln y = ${e} + c\). At \(x = 0\), \(c = \ln ${y0}\). So \(y = ${y0}e^{${e}}\).`],
      [r`Find the exact value of \(y\) when \(x = 1\).`, [r`B1 for \(${y0}${ex(a + b)}\)`], r`\(${e}\) is \(${a + b}\) when \(x = 1\), so \(y = ${y0}${ex(a + b)}\).`]] };
  }];
  T.space = ['P2.12', 3, R => {
    const pt = () => [R.int(-4, 5), R.int(-4, 5), R.int(-4, 5)], [A, B, C] = [pt(), pt(), pt()], sub = (p, q) => q.map((x, i) => x - p[i]), sq = v => v.reduce((s, x) => s + x * x, 0), ab = sub(A, B), ac = sub(A, C), bc = sub(B, C);
    const dot = ab.reduce((s, x, i) => s + x * ac[i], 0), cosA = dot / Math.sqrt(sq(ab) * sq(ac)); no(ab.includes(0) || !sq(ac) || !sq(bc) || Math.abs(cosA) > 0.95 || !dot);
    const ang = deg(Math.acos(cosA)), D = A.map((x, i) => x + C[i] - B[i]), s = p => `(${p.join(', ')})`;
    return { v: { A, B, C, D, ang, n: sq(ab) }, s: r`The points \(A\), \(B\) and \(C\) have coordinates \(${s(A)}\), \(${s(B)}\) and \(${s(C)}\).`, p: [
      [r`Find the exact length of \(AB\).`, [r`M1 for \(\overrightarrow{AB} = ${vec(...ab)}\)`, r`A1 for \(${surd(sq(ab))}\)`], r`\(\overrightarrow{AB} = ${vec(...ab)}\). Its length is \(\sqrt{${ab.map(x => par(x) + '^2').join(' + ')}} = ${surd(sq(ab))}\).`],
      [r`Find the size of angle \(BAC\), to 1 decimal place.`, [r`M1 for finding the lengths of \(AC\) and \(BC\)`, r`A1 for \(AC^2 = ${sq(ac)}\) and \(BC^2 = ${sq(bc)}\)`, 'M1 for using the cosine rule', r`A1 for \(${dp(ang, 1)}^\circ\)`], r`\(AB^2 = ${sq(ab)}\), \(AC^2 = ${sq(ac)}\) and \(BC^2 = ${sq(bc)}\). \(\cos A = \frac{${sq(ab)} + ${sq(ac)} - ${sq(bc)}}{2\sqrt{${sq(ab)}}\sqrt{${sq(ac)}}}\), so angle \(BAC = ${dp(ang, 1)}^\circ\).`],
      [r`The point \(D\) is such that \(ABCD\) is a parallelogram. Find the coordinates of \(D\).`, [r`M1 for \(\overrightarrow{AD} = \overrightarrow{BC}\)`, r`A1 for \(${s(D)}\)`], r`\(\overrightarrow{AD} = \overrightarrow{BC} = ${vec(...bc)}\), so \(D\) is \(${s(D)}\).`]] };
  }];
  // ---------- Statistics and Mechanics Year 1 ----------
  T.strata = ['S1.1', 2, R => {
    const k = R.int(5, 20), g = [R.int(3, 9), R.int(3, 9), R.int(3, 9)], n = g[0] + g[1] + g[2], N = n * k, who = R.pick([['A college', 'students', ['Year 12', 'Year 13', 'the adult classes']], ['A company', 'workers', ['the office', 'the factory', 'the shops']]]); no(new Set(g).size < 3);
    return { v: { k, g, n, N }, s: `${who[0]} has ${N} ${who[1]}: ${g[0] * k} in ${who[2][0]}, ${g[1] * k} in ${who[2][1]} and ${g[2] * k} in ${who[2][2]}. A stratified sample of ${n} ${who[1]} is taken.`, p: [
      [`Find the number of ${who[1]} in the sample from ${who[2][0]}.`, [r`M1 for \(\frac{${g[0] * k}}{${N}} \times ${n}\)`, `A1 for ${g[0]}`], r`\(\frac{${g[0] * k}}{${N}} \times ${n} = ${g[0]}\).`],
      [`Describe how to choose the ${who[1]} from ${who[2][0]}.`, [`B1 for a list of the ${g[0] * k} ${who[1]}, numbered 1 to ${g[0] * k}`, `B1 for using random numbers from 1 to ${g[0] * k}`, `B1 for ignoring repeats until ${g[0]} are chosen`], `Number a list of the ${g[0] * k} ${who[1]} from 1 to ${g[0] * k}. Use a calculator to make random numbers from 1 to ${g[0] * k}. Ignore repeats, and carry on until ${g[0]} different ${who[1]} are chosen.`],
      ['Give one advantage of a stratified sample over a simple random sample here.', [`B1 for: the sample has the same proportions of each group as the population`], `Each group has its fair share of the sample, so it represents all the ${who[1]} better. A simple random sample could miss a group.`]] };
  }];
  T.summary = ['S1.2', 3, R => {
    const n = R.pick([8, 10, 12, 15, 20, 25]), mean = R.int(12, 60), v = R.int(30, 900) / 10, sxx = Math.round(n * v), sx = n * mean, sx2 = sxx + n * mean * mean, sd = Math.sqrt(sxx / n), sd2 = Math.sqrt(sxx / (n + 1));
    const w = R.pick([['the time, in minutes, that', 'students spent on a quiz'], ['the mass, in kg, that', 'dogs weighed at a vet']])[1] === 'students spent on a quiz' ? ['student', 'The times, x minutes, that', 'students took to finish a quiz'] : ['dog', 'The masses, x kg, of', 'dogs were recorded at a vet'];
    return { v: { n, mean, sx, sx2, sd, sd2 }, s: r`${w[1].replace('x', r`\(x\)`)} ${n} ${w[2]}${w[0] === 'dog' ? '' : ' were recorded'}. The results are summarised by \(\sum x = ${sx}\) and \(\sum x^2 = ${sx2}\).`, p: [
      ['Find the mean and the standard deviation, giving the standard deviation to 3 significant figures.', [`B1 for a mean of ${mean}`, r`M1 for \(\sqrt{\frac{${sx2}}{${n}} - ${mean}^2}\)`, `A1 for ${sf(sd)}`], r`The mean is \(\frac{${sx}}{${n}} = ${mean}\). The standard deviation is \(\sqrt{\frac{${sx2}}{${n}} - ${mean}^2} = ${sf(sd)}\).`],
      [`One more ${w[0]} is added, with a value of ${mean}. Without any more calculation, state the effect on the mean. Give a reason.`, ['B1 for: the mean does not change, because the new value is equal to the mean'], 'The mean stays the same, because the new value is equal to the mean.'],
      ['State the effect on the standard deviation. Give a reason.', ['B1 for: the standard deviation gets smaller', 'B1 for: the new value is at the mean, so the spread is shared between more values'], 'It gets smaller. The new value has no distance from the mean, so the total squared distance is the same but it is divided by a bigger number.']] };
  }];
  T.coding = ['S1.2', 3, R => {
    const a = R.int(2, 12) * 10, b = R.pick([2, 4, 5, 10]), my = R.int(15, 95) / 10, sy = R.int(8, 45) / 10;
    return { v: { a, b, my, sy }, s: r`The daily sales, \(\pounds x\), of a stall are coded with \(y = \frac{x - ${a}}{${b}}\). For the coded data, the mean of \(y\) is ${my} and the standard deviation of \(y\) is ${sy}.`, p: [
      [r`Find the mean of \(x\).`, [r`M1 for \(x = ${b}y + ${a}\)`, `A1 for ${num(b * my + a)}`], r`\(x = ${b}y + ${a}\), so the mean is \(${b} \times ${my} + ${a} = ${num(b * my + a)}\).`],
      [r`Find the standard deviation of \(x\).`, [`B1 for ${num(b * sy)}`], r`\(${b} \times ${sy} = ${num(b * sy)}\). Adding ${a} moves all the values by the same amount, so it does not change the spread.`],
      [r`Find the variance of \(x\).`, [`B1 for ${num((b * sy) ** 2)}`], r`\(${num(b * sy)}^2 = ${num((b * sy) ** 2)}\).`]] };
  }];
  T.outliers = ['S1.3', 2, R => {
    const q1 = R.int(15, 45), m = q1 + R.int(3, 12), q3 = m + R.int(3, 14), i = q3 - q1, lo = q1 - 1.5 * i, hi = q3 + 1.5 * i, big = Math.ceil(hi) + R.int(1, 9), min = Math.max(1, Math.ceil(lo) + R.int(0, 3)); no(min >= q1 - 1 || q3 - m === m - q1 || lo > min || Number.isInteger(hi) && big === hi);
    const pos = q3 - m > m - q1;
    return { v: { q1, m, q3, lo, hi, big, min, pos }, s: r`The ages of the people at a club are summarised: lowest ${min}, \(Q_1 = ${q1}\), median ${m}, \(Q_3 = ${q3}\), highest ${big}. A value is an outlier if it is more than 1.5 times the interquartile range below \(Q_1\) or above \(Q_3\).`, p: [
      ['Show that there is an outlier at the top end of the data, and that there is no outlier at the bottom end.', [`B1 for an interquartile range of ${i}`, r`M1 for \(${q3} + 1.5 \times ${i}\) or \(${q1} - 1.5 \times ${i}\)`, `A1 for the limits ${num(lo)} and ${num(hi)}`, `A1 for: ${big} is above ${num(hi)}, so it is an outlier, and ${min} is not below ${num(lo)}, so it is not`], r`The interquartile range is ${i}. \(${q3} + 1.5 \times ${i} = ${num(hi)}\) and ${big} is above this, so it is an outlier. \(${q1} - 1.5 \times ${i} = ${num(lo)}\) and ${min} is not below this, so it is not an outlier.`],
      ['Use the quartiles to describe the skew of the data. Give a reason.', [r`M1 for \(Q_3 - Q_2 = ${q3 - m}\) and \(Q_2 - Q_1 = ${m - q1}\)`, `A1 for ${pos ? 'positive' : 'negative'} skew, because the ${pos ? 'upper' : 'lower'} part is wider`], r`\(Q_3 - Q_2 = ${q3 - m}\) and \(Q_2 - Q_1 = ${m - q1}\). The ${pos ? 'upper' : 'lower'} part of the box is wider, so the skew is ${pos ? 'positive' : 'negative'}.`]] };
  }];
  T.histogram = ['S1.3', 3, R => {
    const w1 = R.pick([5, 10]), w2 = w1 * R.pick([0.4, 2, 3, 1.5]), W1 = R.pick([1, 2, 3]), f1 = R.int(4, 20), H1 = R.int(4, 24) / 2, f2 = R.int(4, 40), W2 = w2 * W1 / w1, H2 = f2 * W1 * H1 / f1 / W2, lo = R.int(2, 6) * 10; no(Math.abs(H2 * 10 - Math.round(H2 * 10)) > 1e-9 || H2 > 25 || H2 < 0.5);
    return { v: { w1, w2, W1, f1, H1, f2, W2, H2 }, s: r`A histogram shows the masses, \(m\) grams, of some letters. The class \(${lo} \leq m < ${lo + w1}\) has a frequency of ${f1}. Its bar is ${W1} cm wide and ${num(H1)} cm high. The class \(${lo + w1} \leq m < ${num(lo + w1 + w2)}\) has a frequency of ${f2}.`, p: [
      ['Find the width of the bar for the second class.', [`B1 for ${num(W2)} cm`], r`The widths match the class widths: \(\frac{${num(w2)}}{${w1}} \times ${W1} = ${num(W2)}\) cm.`],
      ['Find the height of the bar for the second class.', ['M1 for using: area is proportional to frequency', r`M1 for the area of the second bar: \(\frac{${f2}}{${f1}} \times ${num(W1 * H1)}\)`, `A1 for ${num(H2)} cm`], r`The first bar has area \(${W1} \times ${num(H1)} = ${num(W1 * H1)}\) cm² for ${f1} letters. The second bar needs \(\frac{${f2}}{${f1}} \times ${num(W1 * H1)} = ${num(H2 * W2)}\) cm², so its height is \(${num(H2 * W2)} \div ${num(W2)} = ${num(H2)}\) cm.`]] };
  }];
  T.regression = ['S1.4', 1, R => {
    const c = R.pick([{ x: 'the temperature, \\(t\\) °C,', y: 'the number of ice creams sold, \\(n\\),', a: 'n', b: 't', lo: 12, hi: 28, m: [6, 14], k: [20, 60], per: 'for each extra 1 °C, about', un: ' more ice creams are sold', out: 38, ask: 'the number of ice creams sold on a day when the temperature is', u: ' °C', tail: ' ice creams' },
      { x: 'the number of hours of revision, \\(h\\),', y: 'the test score, \\(s\\) marks,', a: 's', b: 'h', lo: 2, hi: 14, m: [2, 4], k: [20, 38], per: 'for each extra hour of revision, the score rises by about', un: ' marks', out: 25, ask: 'the score of a student whose revision time in hours is', u: '', tail: ' marks' }]);
    const m = R.int(c.m[0] * 10, c.m[1] * 10) / 10, k = R.int(...c.k), x = R.int(c.lo + 1, c.hi - 1), y = k + m * x; no(Number.isInteger(m));
    return { v: { m, k, x, y }, s: r`Some data link ${c.x} and ${c.y} for values of \(${c.b}\) from ${c.lo} to ${c.hi}. The regression line of \(${c.a}\) on \(${c.b}\) is \(${c.a} = ${k} + ${m}${c.b}\).`, p: [
      [`Explain what the number ${m} means here.`, [`B1 for: ${c.per} ${m}${c.un}`], `It is the gradient: ${c.per} ${m}${c.un}.`],
      [`Estimate ${c.ask} ${x}${c.u}.`, [r`M1 for \(${k} + ${m} \times ${x}\)`, `A1 for ${num(y)} (allow a sensible whole number)`], r`\(${k} + ${m} \times ${x} = ${num(y)}\)${c.tail}.`],
      [r`Explain why it may be unreliable to use this line when \(${c.b} = ${c.out}\).`, [`B1 for: ${c.out} is outside the range of the data (extrapolation)`], `${c.out} is outside the data (${c.lo} to ${c.hi}). This is extrapolation, and the pattern may not go on.`]] };
  }];
  T.independent = ['S1.5', 3, R => {
    const a = R.int(3, 14) / 20, b = R.int(2, 16) / 20, u = a + b - a * b, one = a + b - 2 * a * b; no(a === b);
    return { v: { a, b, u, one }, s: r`The events \(A\) and \(B\) are independent. \(P(A) = ${a}\), \(P(B) = p\) and \(P(A \cup B) = ${num(u)}\).`, p: [
      [r`Find the value of \(p\).`, [r`B1 for \(P(A \cap B) = ${a}p\)`, r`M1 for \(${num(u)} = ${a} + p - ${a}p\)`, r`A1 for \(p = ${b}\)`], r`\(P(A \cap B) = ${a}p\), as the events are independent. \(${num(u)} = ${a} + p - ${a}p\), so \(${num(u - a)} = ${num(1 - a)}p\) and \(p = ${b}\).`],
      ['Find the probability that exactly one of the two events happens.', [r`M1 for \(P(A \cup B) - P(A \cap B)\), or \(${a} \times ${num(1 - b)} + ${num(1 - a)} \times ${b}\)`, `A1 for ${num(one)}`], r`\(${num(u)} - ${num(a * b)} = ${num(one)}\).`],
      [r`State, with a reason, whether \(A\) and \(B\) are mutually exclusive.`, [r`B1 for: no, because \(P(A \cap B) = ${num(a * b)}\), which is not 0`], r`No. \(P(A \cap B) = ${num(a * b)}\), so both can happen together.`]] };
  }];
  const BATCH = [['light bulbs', 'box', 'are faulty'], ['seeds', 'packet', 'do not grow'], ['eggs', 'tray', 'are cracked'], ['pens', 'pack', 'do not write']];
  T.binom = ['S1.6', 3, R => {
    const w = R.pick(BATCH), n = R.pick([10, 12, 15, 20, 25, 30]), pc = R.pick([5, 8, 10, 12, 15, 20]), p = pc / 100, k = Math.max(1, Math.round(n * p)), j = k + R.int(1, 2), P1 = pmf(n, p, k), P2 = 1 - cdf(n, p, j - 1), P3 = 1 - (1 - P2) ** 5;
    return { v: { n, p, k, j, P1, P2, P3 }, s: r`A company says that ${pc}% of its ${w[0]} ${w[2]}. Each ${w[1]} holds ${n} ${w[0]}. The random variable \(X\) is the number in a ${w[1]} that ${w[2]}.`, p: [
      [r`State a suitable distribution for \(X\), and one assumption that you make.`, [r`B1 for \(X \sim B(${n}, ${p})\)`, `B1 for: the ${w[0]} are independent of each other (or the probability is the same for each one)`], r`\(X \sim B(${n}, ${p})\), if the ${w[0]} are independent of each other.`],
      [r`Find \(P(X = ${k})\).`, [`B1 for ${sf(P1)}`], r`\(P(X = ${k}) = ${sf(P1)}\).`],
      [r`Find the probability that at least ${j} of the ${w[0]} in a ${w[1]} ${w[2]}.`, [r`M1 for \(1 - P(X \leq ${j - 1})\)`, `A1 for ${sf(P2)}`], r`\(P(X \geq ${j}) = 1 - P(X \leq ${j - 1}) = ${sf(P2)}\).`],
      [`A shop buys 5 of these. Find the probability that at least one ${w[1]} has ${j} or more ${w[0]} that ${w[2]}.`, [r`M1 for \(1 - (1 - ${sf(P2)})^5\), or using \(B(5, ${sf(P2)})\)`, `A1 for ${sf(P3)} (allow a small difference from rounding)`], r`\(1 - (1 - ${sf(P2, 4)})^5 = ${sf(P3)}\).`]] };
  }];
  T.binomtest = ['S1.7', 4, R => {
    const n = R.pick([20, 25, 30, 40, 50]), pc = R.pick([10, 15, 20, 25, 30, 35, 40]), p = pc / 100, up = R.int(0, 1) === 1, mu = n * p, off = R.int(1, 3) * Math.sqrt(mu * (1 - p)), x = Math.round(up ? mu + off : mu - off); no(x < 1 || x === Math.round(mu));
    const P = up ? 1 - cdf(n, p, x - 1) : cdf(n, p, x); no(P > 0.35 || P < 0.0005 || Math.abs(P - 0.05) < 0.002);
    let c = up ? n : 0; if (up) while (1 - cdf(n, p, c - 2) <= 0.05) c--; else { no(cdf(n, p, 0) > 0.05); while (cdf(n, p, c + 1) <= 0.05) c++; }
    const rej = P < 0.05, tail = up ? 1 - cdf(n, p, c - 1) : cdf(n, p, c);
    return { v: { n, p, x, up, P, c, rej, tail }, s: `In the past, ${pc}% of the visitors to a website bought something. The website is changed. The owner thinks that this proportion has ${up ? 'gone up' : 'gone down'}. In a random sample of ${n} visitors, ${x} bought something.`, p: [
      ['Using a 5% level of significance, test whether the owner is right. State your hypotheses clearly.', [r`B1 for \(H_0: p = ${p}\) and \(H_1: p ${up ? '>' : '<'} ${p}\)`, r`M1 for \(X \sim B(${n}, ${p})\) and \(P(X ${up ? r`\geq` : r`\leq`} ${x})\)`, `A1 for ${sf(P)}`, `M1 for comparing with 0.05: ${rej ? 'reject' : 'do not reject'} H₀`, `A1 for: there is ${rej ? '' : 'not '}enough evidence that the proportion of visitors who buy something has ${up ? 'gone up' : 'gone down'}`],
        r`\(H_0: p = ${p}\), \(H_1: p ${up ? '>' : '<'} ${p}\). If \(H_0\) is true, \(X \sim B(${n}, ${p})\) and \(P(X ${up ? r`\geq` : r`\leq`} ${x}) = ${sf(P)}\). This is ${rej ? 'less' : 'more'} than 0.05, so ${rej ? 'reject' : 'do not reject'} \(H_0\). There is ${rej ? '' : 'not '}enough evidence that the proportion of visitors who buy something has ${up ? 'gone up' : 'gone down'}.`],
      ['Find the critical region for this test, and its actual significance level.', [r`B1 for \(X ${up ? r`\geq` : r`\leq`} ${c}\)`, `B1 for ${sf(tail)} (or ${sf(100 * tail)}%)`], r`\(P(X ${up ? r`\geq` : r`\leq`} ${c}) = ${sf(tail)}\), and the next value would be over 0.05. The critical region is \(X ${up ? r`\geq` : r`\leq`} ${c}\), and the actual significance level is ${sf(100 * tail)}%.`]] };
  }];
  T.throwmodel = ['S1.8', 3, R => {
    const c = R.pick([0.02, 0.04, 0.05, 0.1]), X = R.int(8, 30), Y = R.int(1, 5), H = c * X * Y, b = c * (X - Y), top = c * ((X + Y) / 2) ** 2; no(H < 0.8 || H > 2.4 || top > 15);
    return { v: { c, X, Y, H, b, top }, s: r`A ball is thrown. Its height, \(h\) metres, when it has travelled \(x\) metres horizontally, is modelled by \(h = ${num(H)} + ${num(b)}x - ${c}x^2\).`, p: [
      ['Write down the height from which the ball is thrown.', [`B1 for ${num(H)} m`], r`At \(x = 0\), \(h = ${num(H)}\) m.`],
      ['Find the horizontal distance that the ball travels before it hits the ground.', [r`M1 for \(h = 0\)`, 'M1 for solving the quadratic', `A1 for ${X} m (the negative answer is rejected)`], r`\(${num(H)} + ${num(b)}x - ${c}x^2 = 0\) gives \(x = ${X}\) or \(x = ${-Y}\). A distance cannot be negative, so it is ${X} m.`],
      ['Find the greatest height of the ball.', [r`M1 for \(x = ${num((X - Y) / 2)}\) (half way between the roots, or by calculus or completing the square)`, `A1 for ${sf(top)} m`], r`The greatest height is half way between the roots, at \(x = ${num((X - Y) / 2)}\). There, \(h = ${sf(top)}\) m.`],
      ['Give one limitation of this model.', ['B1 for: it ignores air resistance, or spin, or wind, or the size of the ball'], 'It ignores air resistance, which would make the real path shorter.']] };
  }];
  T.train = ['S1.9', 2, R => {
    const a = R.int(2, 12) / 10, t1 = R.int(2, 8) * 5, V = a * t1, t2 = R.int(6, 24) * 10, t3 = R.int(2, 8) * 5, D = V * (t1 / 2 + t2 + t3 / 2), T0 = t1 + t2 + t3, dec = V / t3; no(t1 === t3 || V < 4 || V > 45);
    return { v: { a, t1, t2, t3, V, D }, s: `A train starts from rest at station P. It accelerates at ${a} m s⁻² for ${t1} seconds, then moves at a constant speed for ${t2} seconds, and then slows down evenly for ${t3} seconds until it stops at station Q.`, p: [
      ['Find the greatest speed of the train.', [`B1 for ${num(V)} m s⁻¹`], r`\(v = u + at = 0 + ${a} \times ${t1} = ${num(V)}\) m s⁻¹.`],
      ['Find the distance from P to Q.', ['M1 for the area under the speed-time graph', r`A1 for \(\frac{1}{2}(${t2} + ${T0}) \times ${num(V)}\), or three correct parts`, `A1 for ${com(D)} m`], r`The speed-time graph is a trapezium: \(\frac{1}{2}(${t2} + ${T0}) \times ${num(V)} = ${num(D)}\) m.`],
      ['Find the deceleration of the train in the last stage.', [r`M1 for \(\frac{${num(V)}}{${t3}}\)`, `A1 for ${sf(dec)} m s⁻²`], r`\(\frac{${num(V)}}{${t3}} = ${sf(dec)}\) m s⁻².`]] };
  }];
  T.thrown = ['S1.9', 3, R => {
    const u = R.int(5, 25), h = R.int(5, 40) / 2, up = u * u / 19.6, top = h + up, t = (u + Math.sqrt(u * u + 19.6 * h)) / 9.8, v = Math.sqrt(u * u + 19.6 * h);
    return { v: { u, h, top, t, v }, s: r`A stone is thrown straight up at ${u} m s⁻¹ from a point ${num(h)} m above the ground. It then falls to the ground. Take \(g = 9.8\) m s⁻².`, p: [
      ['Find the greatest height of the stone above the ground, to 3 significant figures.', [r`M1 for \(0 = ${u}^2 - 2 \times 9.8 \times s\)`, r`A1 for \(s = ${sf(up)}\)`, `A1 for ${sf(top)} m`], r`At the top \(v = 0\): \(0 = ${u}^2 - 19.6s\), so \(s = ${sf(up, 4)}\). Above the ground: \(${sf(up, 4)} + ${num(h)} = ${sf(top)}\) m.`],
      ['Find the time from when the stone is thrown until it hits the ground, to 3 significant figures.', [r`M1 for \(-${num(h)} = ${u}t - 4.9t^2\)`, 'M1 for solving the quadratic', `A1 for ${sf(t)} s`], r`Take up as positive. The ground is ${num(h)} m BELOW the start: \(-${num(h)} = ${u}t - 4.9t^2\). The positive solution is \(t = ${sf(t)}\) s.`],
      ['Find the speed of the stone when it hits the ground, to 3 significant figures.', [r`M1 for \(v^2 = ${u}^2 + 2 \times 9.8 \times ${num(h)}\)`, `A1 for ${sf(v)} m s⁻¹`], r`\(v^2 = ${u}^2 + 19.6 \times ${num(h)}\), so \(v = ${sf(v)}\) m s⁻¹.`]] };
  }];
  T.trailer = ['S1.10', 3, R => {
    const M = R.int(9, 18) * 100, m = R.int(3, 8) * 100, aa = R.int(2, 15), a = aa / 10, r1 = R.int(3, 8) * 100, r2 = R.int(1, 5) * 50, D = (M + m) / 10 * aa + r1 + r2, T1 = m / 10 * aa + r2;
    return { v: { M, m, a, r1, r2, D, T1 }, s: `A car of mass ${com(M)} kg pulls a trailer of mass ${m} kg along a straight horizontal road. The tow bar is light and horizontal. The resistance to motion is ${r1} N for the car and ${r2} N for the trailer. The engine of the car gives a driving force of ${com(D)} N.`, p: [
      ['Find the acceleration of the car.', ['M1 for using F = ma for the whole system', r`A1 for \(${D} - ${r1} - ${r2} = ${M + m}a\)`, `A1 for ${a} m s⁻²`], r`Whole system: \(${D} - ${r1} - ${r2} = ${M + m}a\), so \(a = ${a}\) m s⁻².`],
      ['Find the tension in the tow bar.', [`M1 for using F = ma for the trailer: \\(T - ${r2} = ${m} \\times ${a}\\)`, `A1 for ${com(T1)} N`], r`Trailer only: \(T - ${r2} = ${m} \times ${a}\), so \(T = ${T1}\) N.`],
      ['Explain how you used the fact that the tow bar is light.', ['B1 for: the tension is the same all along the tow bar (or the tow bar has no mass to include)'], 'A light tow bar has no mass, so the tension is the same at both ends.']] };
  }];
  T.pulley = ['S1.10', 4, R => {
    const m = R.int(2, 8), M = m + R.int(1, 5), h = R.int(4, 20) / 10, a = (M - m) * 9.8 / (M + m), T1 = m * (9.8 + a), v = Math.sqrt(2 * a * h);
    return { v: { m, M, h, a, T1, v }, s: r`Two particles, \(P\) of mass ${M} kg and \(Q\) of mass ${m} kg, are joined by a light string that does not stretch. The string passes over a small smooth fixed pulley. The particles hang at rest with the string tight, and are then let go. \(P\) is ${num(h)} m above the floor. Take \(g = 9.8\) m s⁻².`, p: [
      ['Find the acceleration of the particles, to 3 significant figures.', [r`M1 for \(${M}g - T = ${M}a\)`, r`M1 for \(T - ${m}g = ${m}a\)`, `A1 for ${sf(a)} m s⁻²`], r`\(P\): \(${M}g - T = ${M}a\). \(Q\): \(T - ${m}g = ${m}a\). Add them: \(${M - m === 1 ? '' : M - m}g = ${M + m}a\), so \(a = ${sf(a)}\) m s⁻².`],
      ['Find the tension in the string, to 3 significant figures.', [r`M1 for putting \(a\) into one equation`, `A1 for ${sf(T1)} N`], r`\(T = ${m}g + ${m}a = ${sf(T1)}\) N.`],
      [r`Find the speed of \(P\) when it hits the floor, to 3 significant figures.`, [r`M1 for \(v^2 = 2 \times a \times ${num(h)}\)`, `A1 for ${sf(v)} m s⁻¹`], r`\(v^2 = 0 + 2 \times ${sf(a, 4)} \times ${num(h)}\), so \(v = ${sf(v)}\) m s⁻¹.`]] };
  }];
  T.turning = ['S1.11', 4, R => {
    const k = R.int(1, 4), p = R.int(1, 5), q = p + R.int(1, 6), s = t => k * (t ** 3 - 1.5 * (p + q) * t * t + 3 * p * q * t), t = q + 1, D = 2 * s(p) - s(q);
    const v = poly([3 * k, 't^2'], [-3 * k * (p + q), 't'], [3 * k * p * q, '']), st = poly([k, 't^3'], [-1.5 * k * (p + q), 't^2'], [3 * k * p * q, 't']), acc = 3 * k * (2 * t - p - q);
    return { v: { k, p, q, t, D, acc }, s: r`A particle moves along a straight line. At time \(t\) seconds, where \(t \geq 0\), its velocity is \(v\) m s⁻¹, where \(v = ${v}\).`, p: [
      ['Find the times when the particle is at rest.', [r`M1 for \(${v} = 0\)`, r`A1 for \(t = ${p}\) and \(t = ${q}\)`], r`\(${3 * k}(t - ${p})(t - ${q}) = 0\), so \(t = ${p}\) or \(t = ${q}\).`],
      [r`Find the acceleration when \(t = ${t}\).`, [r`M1 for \(a = \frac{dv}{dt} = ${lin(6 * k, -3 * k * (p + q), 't')}\)`, `A1 for ${acc} m s⁻²`], r`\(a = ${lin(6 * k, -3 * k * (p + q), 't')}\). At \(t = ${t}\) this is ${acc} m s⁻².`],
      [r`Find the total distance that the particle travels from \(t = 0\) to \(t = ${q}\).`, [r`M1 for \(s = ${st}\)`, r`M1 for splitting the time at \(t = ${p}\)`, r`A1 for \(s = ${num(s(p))}\) at \(t = ${p}\) and \(s = ${num(s(q))}\) at \(t = ${q}\)`, `A1 for ${num(D)} m`], r`\(s = ${st}\). At \(t = ${p}\), \(s = ${num(s(p))}\). At \(t = ${q}\), \(s = ${num(s(q))}\). The particle turns round at \(t = ${p}\), so the distance is \(${num(s(p))} + (${num(s(p))} - ${par(s(q))}) = ${num(D)}\) m.`]] };
  }];
  // ---------- Statistics and Mechanics Year 2 ----------
  T.logline = ['S2.1', 4, R => {
    const c = R.int(110, 290) / 100, m = R.int(20, 120) / 1000, k = 10 ** c, b = 10 ** m, x = R.int(6, 15), y = 10 ** (c + m * x);
    return { v: { c, m, k, b, x, y }, s: r`The number of members of a website, \(N\), is recorded \(t\) months after it opens. The graph of \(\log_{10} N\) against \(t\) is close to a straight line. The regression line is \(\log_{10} N = ${c} + ${m}t\).`, p: [
      [r`Write the model in the form \(N = ab^t\), where \(a\) and \(b\) are constants. Give \(a\) and \(b\) to 3 significant figures.`, [r`M1 for \(N = 10^{${c}} \times (10^{${m}})^t\)`, r`A1 for \(a = ${sf(k)}\)`, r`A1 for \(b = ${sf(b)}\)`], r`\(N = 10^{${c} + ${m}t} = 10^{${c}} \times (10^{${m}})^t\). So \(a = ${sf(k)}\) and \(b = ${sf(b)}\).`],
      [r`Explain what the value of \(b\) means here.`, [`B1 for: the number of members rises by about ${sf((b - 1) * 100, 2)}% each month (or is multiplied by about ${sf(b)})`], `Each month the number of members is multiplied by about ${sf(b)}, a rise of about ${sf((b - 1) * 100, 2)}%.`],
      [r`Use the line to estimate the number of members when \(t = ${x}\), to 3 significant figures.`, [r`M1 for \(10^{${c} + ${m} \times ${x}}\)`, `A1 for ${com(Number(sf(y)))} (allow a small difference from rounding)`], r`\(\log_{10} N = ${c} + ${m} \times ${x} = ${num(c + m * x)}\), so \(N = ${sf(y)}\).`]] };
  }];
  T.pmcc = ['S2.1', 2, R => {
    const [n, cv] = R.pick([[8, 0.6215], [9, 0.5822], [10, 0.5494], [12, 0.4973], [15, 0.4409], [20, 0.3783], [30, 0.3061]]), pos = R.int(0, 1) === 1, rr = R.int(15, 90) / 100, rej = rr > cv; no(Math.abs(rr - cv) < 0.03);
    const w = pos ? ['the hours of sunshine and the number of visitors to a beach', 'a positive correlation'] : ['the age of a car and its value', 'a negative correlation'], s = pos ? '' : '-';
    return { v: { n, cv, rr, rej }, s: r`A student records ${w[0]}, for a random sample of ${n}. The product moment correlation coefficient is \(r = ${s}${rr}\).`, p: [
      [`Test, at the 5% level of significance, whether there is ${w[1]}. State your hypotheses clearly. The critical value is ${pos ? '' : '−'}${cv}.`, [r`B1 for \(H_0: \rho = 0\) and \(H_1: \rho ${pos ? '>' : '<'} 0\)`, r`M1 for comparing \(${s}${rr}\) with \(${s}${cv}\)`, `A1 for: ${rej ? 'reject' : 'do not reject'} H₀, there is ${rej ? '' : 'not '}enough evidence of ${w[1]} between ${w[0]}`],
        r`\(H_0: \rho = 0\), \(H_1: \rho ${pos ? '>' : '<'} 0\). \(${rr} ${rej ? '>' : '<'} ${cv}\) in size, so ${rej ? 'reject' : 'do not reject'} \(H_0\). There is ${rej ? '' : 'not '}enough evidence of ${w[1]} between ${w[0]}.`],
      ['Explain why this test cannot show that one of these causes the other.', ['B1 for: correlation does not mean cause (another factor may affect both)'], 'Correlation only shows that the two change together. Something else could cause both.']] };
  }];
  T.machines = ['S2.2', 3, R => {
    const a = R.int(3, 8) * 10 / 100, fa = R.int(1, 6) / 100, fb = R.int(2, 12) / 100, P = a * fa + (1 - a) * fb, back = a * fa / P; no(fa === fb || a === 0.5);
    return { v: { a, fa, fb, P, back }, s: `A factory has two machines. Machine A makes ${num(a * 100)}% of the toys and machine B makes the rest. ${num(fa * 100)}% of the toys from A are faulty and ${num(fb * 100)}% of the toys from B are faulty. One toy is chosen at random.`, p: [
      ['Find the probability that the toy is faulty.', [r`M1 for \(${num(a)} \times ${fa} + ${num(1 - a)} \times ${fb}\)`, `A1 for ${num(P)}`], r`\(${num(a)} \times ${fa} + ${num(1 - a)} \times ${fb} = ${num(P)}\).`],
      ['Given that the toy is faulty, find the probability that it came from machine A. Give your answer to 3 significant figures.', [r`M1 for \(\frac{P(A \cap F)}{P(F)}\)`, r`A1 for \(\frac{${num(a * fa)}}{${num(P)}}\)`, `A1 for ${sf(back)}`], r`\(\frac{P(A \cap F)}{P(F)} = \frac{${num(a * fa)}}{${num(P)}} = ${sf(back)}\).`],
      ['State, with a reason, whether being faulty is independent of the machine.', [r`B1 for: no, because \(P(F | A) = ${fa}\) is not equal to \(P(F) = ${num(P)}\)`], r`No. \(P(F | A) = ${fa}\), but \(P(F) = ${num(P)}\).`]] };
  }];
  T.normal = ['S2.3', 3, R => {
    const mu = R.int(8, 40) * 5, s = R.int(3, 15), x = mu + R.int(3, 18) * (R.int(0, 1) ? 1 : -1), z = (x - mu) / s, pc = R.pick([5, 10, 20, 25]), P = 1 - phi(z), L = mu + s * zOf(1 - pc / 100), n = R.pick([50, 80, 200, 250]); no(Math.abs(z) > 2.3);
    return { v: { mu, s, x, P, pc, L, n }, s: r`The mass of an apple from an orchard, \(X\) grams, is modelled by \(X \sim N(${mu}, ${s}^2)\).`, p: [
      [`Find the probability that an apple has a mass of more than ${x} g.`, [`B1 for ${sf(P)}`], r`\(P(X > ${x}) = ${sf(P)}\).`],
      [`The heaviest ${pc}% of the apples are sold as "large". Find the smallest mass of a large apple, to 3 significant figures.`, [r`M1 for \(P(X > a) = ${pc / 100}\), or \(z = ${dp(zOf(1 - pc / 100), 4)}\)`, `A1 for ${sf(L)} g`], r`\(P(X < a) = ${num(1 - pc / 100)}\), so \(a = ${mu} + ${dp(zOf(1 - pc / 100), 4)} \times ${s} = ${sf(L)}\) g.`],
      [`A box holds ${n} apples. Find the number of them that you would expect to have a mass of more than ${x} g.`, [r`B1 for \(${n} \times ${sf(P)} = ${sf(n * P)}\) (allow the nearest whole number)`], r`\(${n} \times ${sf(P, 4)} = ${sf(n * P)}\), so about ${Math.round(n * P)} apples.`]] };
  }];
  T.meantest = ['S2.3', 4, R => {
    const mu = R.int(20, 80) * 5, s = R.int(4, 20), n = R.pick([16, 25, 36, 40, 50, 64]), up = R.int(0, 1) === 1, z = R.int(8, 26) / 10, xb = Number((mu + (up ? 1 : -1) * z * s / Math.sqrt(n)).toFixed(1)), Z = Math.abs(xb - mu) * Math.sqrt(n) / s, P = 1 - phi(Z), rej = P < 0.05; no(Math.abs(P - 0.05) < 0.004 || xb === mu);
    return { v: { mu, s, n, xb, P, rej }, s: r`A machine fills packets of rice. The mass of rice in a packet is normally distributed with standard deviation ${s} g. The mean should be ${mu} g. The manager thinks that the mean is ${up ? 'more' : 'less'} than this. A random sample of ${n} packets has a mean of ${xb} g.`, p: [
      ['Using a 5% level of significance, test whether the manager is right. State your hypotheses clearly.', [r`B1 for \(H_0: \mu = ${mu}\) and \(H_1: \mu ${up ? '>' : '<'} ${mu}\)`, r`M1 for \(\bar{X} \sim N\left(${mu}, \frac{${s}^2}{${n}}\right)\)`, r`A1 for \(P(\bar{X} ${up ? '>' : '<'} ${xb}) = ${sf(P)}\), or \(z = ${up ? '' : '-'}${sf(Z)}\)`, `M1 for comparing with 0.05 (or ±1.6449): ${rej ? 'reject' : 'do not reject'} H₀`, `A1 for: there is ${rej ? '' : 'not '}enough evidence that the mean mass of rice in a packet is ${up ? 'more' : 'less'} than ${mu} g`],
        r`\(H_0: \mu = ${mu}\), \(H_1: \mu ${up ? '>' : '<'} ${mu}\). If \(H_0\) is true, \(\bar{X} \sim N\left(${mu}, \frac{${s}^2}{${n}}\right)\) and \(P(\bar{X} ${up ? '>' : '<'} ${xb}) = ${sf(P)}\). This is ${rej ? 'less' : 'more'} than 0.05, so ${rej ? 'reject' : 'do not reject'} \(H_0\). There is ${rej ? '' : 'not '}enough evidence that the mean mass of rice in a packet is ${up ? 'more' : 'less'} than ${mu} g.`]] };
  }];
  T.plank = ['S2.4', 4, R => {
    const L = R.pick([4, 5, 6, 8, 10]), M = R.int(10, 40), m = R.int(30, 70), d = L - R.int(1, 3) / 2, y = R.int(1, Math.floor(d)), RD = (M * L / 2 + m * y) * 9.8 / d, RA = (M + m) * 9.8 - RD, far = d + M * (d - L / 2) / m; no(far >= L - 0.05 || RA <= 0 || d <= L / 2);
    return { v: { L, M, m, d, y, RD, RA, far }, s: r`A uniform plank \(AB\) has length ${L} m and mass ${M} kg. It rests horizontally on two supports, one at \(A\) and one at \(C\), where \(AC = ${num(d)}\) m. A child of mass ${m} kg stands on the plank, ${y} m from \(A\). Take \(g = 9.8\) m s⁻².`, p: [
      [r`Find the size of the reaction at \(C\), to 3 significant figures.`, [r`M1 for moments about \(A\)`, r`A1 for \(R_C \times ${num(d)} = ${M}g \times ${num(L / 2)} + ${m}g \times ${y}\)`, `A1 for ${sf(RD)} N`], r`Moments about \(A\): \(R_C \times ${num(d)} = ${M}g \times ${num(L / 2)} + ${m}g \times ${y}\), so \(R_C = ${sf(RD)}\) N.`],
      [r`Find the size of the reaction at \(A\), to 3 significant figures.`, [r`M1 for \(R_A + R_C = ${M + m}g\)`, `A1 for ${sf(RA)} N`], r`\(R_A = ${M + m}g - R_C = ${sf(RA)}\) N.`],
      [r`The child walks slowly towards \(B\). Find how far the child is from \(A\) when the plank is about to tip, to 3 significant figures.`, [r`M1 for \(R_A = 0\)`, r`M1 for moments about \(C\): \(${M}g \times ${num(d - L / 2)} = ${m}g \times x\)`, `A1 for ${sf(far)} m`], r`It is about to tip when \(R_A = 0\). Moments about \(C\): \(${M} \times ${num(d - L / 2)} = ${m}x\), so \(x = ${sf(far - d)}\) m past \(C\). From \(A\) this is ${sf(far)} m.`]] };
  }];
  T.roughslope = ['S2.5', 4, R => {
    const [o, d, h] = R.pick([[3, 4, 5], [5, 12, 13], [4, 3, 5], [8, 15, 17]]), m = R.int(2, 12), mu = R.int(1, 9) / 10, a = 9.8 * (o - mu * d) / h, x = R.int(2, 10), N = m * 9.8 * d / h, v = Math.sqrt(2 * a * x); no(!(a > 0.4));
    return { v: { o, d, h, m, mu, a, x, N, v }, s: r`A block of mass ${m} kg is let go from rest on a rough plane. The plane makes an angle \(\alpha\) with the horizontal, where \(\tan\alpha = \frac{${o}}{${d}}\). The coefficient of friction between the block and the plane is ${mu}. The block slides down the plane. Take \(g = 9.8\) m s⁻².`, p: [
      ['Find the size of the normal reaction of the plane on the block, to 3 significant figures.', [r`M1 for \(R = ${m}g\cos\alpha\) with \(\cos\alpha = \frac{${d}}{${h}}\)`, `A1 for ${sf(N)} N`], r`\(R = ${m}g \times \frac{${d}}{${h}} = ${sf(N)}\) N.`],
      ['Find the acceleration of the block, to 3 significant figures.', [r`B1 for friction \(= ${mu}R\)`, r`M1 for \(${m}g\sin\alpha - ${mu}R = ${m}a\)`, r`A1 for \(${m}g \times \frac{${o}}{${h}} - ${mu} \times ${m}g \times \frac{${d}}{${h}} = ${m}a\)`, `A1 for ${sf(a)} m s⁻²`], r`Friction acts up the plane: \(${m}g \times \frac{${o}}{${h}} - ${mu} \times ${m}g \times \frac{${d}}{${h}} = ${m}a\). The mass cancels, and \(a = ${sf(a)}\) m s⁻².`],
      [`Find the speed of the block when it has moved ${x} m down the plane, to 3 significant figures.`, [r`M1 for \(v^2 = 2 \times a \times ${x}\)`, `A1 for ${sf(v)} m s⁻¹`], r`\(v^2 = 2 \times ${sf(a, 4)} \times ${x}\), so \(v = ${sf(v)}\) m s⁻¹.`]] };
  }];
  T.sledge = ['S2.5', 4, R => {
    const m = R.int(5, 40), th = R.int(3, 8) * 5, mu = R.int(1, 5) / 10, P = R.int(4, 40) * 5, s = Math.sin(rad(th)), c = Math.cos(rad(th)), N = m * 9.8 - P * s, a = (P * c - mu * N) / m; no(a < 0.2 || a > 5 || N < 5);
    return { v: { m, th, mu, P, N, a }, s: r`A sledge of mass ${m} kg is pulled along rough horizontal ground by a rope. The tension in the rope is ${P} N, and the rope makes an angle of \(${th}^\circ\) above the horizontal. The coefficient of friction is ${mu}. Model the sledge as a particle and take \(g = 9.8\) m s⁻².`, p: [
      ['Find the size of the normal reaction of the ground on the sledge, to 3 significant figures.', [r`M1 for \(R + ${P}\sin ${th}^\circ = ${m}g\)`, `A1 for ${sf(N)} N`], r`\(R = ${m}g - ${P}\sin ${th}^\circ = ${sf(N)}\) N. The rope lifts the sledge a little, so \(R\) is less than the weight.`],
      ['Find the acceleration of the sledge, to 3 significant figures.', [r`B1 for friction \(= ${mu}R\)`, r`M1 for \(${P}\cos ${th}^\circ - ${mu}R = ${m}a\)`, `A1 for ${sf(a)} m s⁻²`], r`\(${P}\cos ${th}^\circ - ${mu} \times ${sf(N, 4)} = ${m}a\), so \(a = ${sf(a)}\) m s⁻².`],
      ['The rope is let go. Describe what happens to the normal reaction, and explain why.', [r`B1 for: it gets bigger, because the rope no longer pulls the sledge up (\(R = ${m}g\))`], r`It gets bigger. The rope no longer pulls up, so \(R = ${m}g\).`]] };
  }];
  T.projectile = ['S2.6', 4, R => {
    const [o, d, H] = R.pick([[3, 4, 5], [4, 3, 5], [5, 12, 13]]), u = R.int(2, 8) * (H === 13 ? 6.5 : 5), h = R.int(2, 40) / 2, uy = u * o / H, ux = u * d / H, t = (uy + Math.sqrt(uy * uy + 19.6 * h)) / 9.8, X = ux * t, v = Math.sqrt(u * u + 19.6 * h);
    return { v: { u, h, uy, ux, t, X, v }, s: r`A ball is hit from the top of a cliff, ${num(h)} m above the sea. Its speed is ${num(u)} m s⁻¹ at an angle \(\alpha\) above the horizontal, where \(\sin\alpha = \frac{${o}}{${H}}\). The ball is modelled as a particle that moves freely under gravity. Take \(g = 9.8\) m s⁻².`, p: [
      ['Find the time that the ball takes to reach the sea, to 3 significant figures.', [r`B1 for the vertical speed: \(${num(u)}\sin\alpha = ${num(uy)}\)`, r`M1 for \(-${num(h)} = ${num(uy)}t - 4.9t^2\)`, 'M1 for solving the quadratic', `A1 for ${sf(t)} s`], r`Up is positive: \(-${num(h)} = ${num(uy)}t - 4.9t^2\). The positive solution is \(t = ${sf(t)}\) s.`],
      ['Find the horizontal distance that the ball travels, to 3 significant figures.', [r`M1 for \(${num(u)}\cos\alpha \times t\) with \(\cos\alpha = \frac{${d}}{${H}}\)`, `A1 for ${sf(X)} m`], r`\(${num(ux)} \times ${sf(t, 4)} = ${sf(X)}\) m.`],
      ['Find the speed of the ball when it reaches the sea, to 3 significant figures.', [r`M1 for the vertical speed: \(v_y^2 = ${num(uy)}^2 + 19.6 \times ${num(h)}\)`, r`M1 for \(\sqrt{${num(ux)}^2 + v_y^2}\)`, `A1 for ${sf(v)} m s⁻¹`], r`\(v_y^2 = ${num(uy)}^2 + 19.6 \times ${num(h)} = ${sf(uy * uy + 19.6 * h, 4)}\). The speed is \(\sqrt{${num(ux)}^2 + ${sf(uy * uy + 19.6 * h, 4)}} = ${sf(v)}\) m s⁻¹.`]] };
  }];
  T.slopepulley = ['S2.7', 5, R => {
    const [o, d, h] = R.pick([[3, 4, 5], [5, 12, 13], [4, 3, 5]]), m = R.int(2, 6), M = R.int(2, 9), mu = R.int(1, 5) / 10, a = 9.8 * (M - m * (o + mu * d) / h) / (M + m), T1 = M * (9.8 - a); no(a < 0.4);
    return { v: { o, d, h, m, M, mu, a, T1 }, s: r`A block \(A\) of mass ${m} kg is on a rough plane, which makes an angle \(\alpha\) with the horizontal, where \(\tan\alpha = \frac{${o}}{${d}}\). A light string that does not stretch joins \(A\) to a ball \(B\) of mass ${M} kg. The string goes up the plane, over a small smooth pulley at the top, and \(B\) hangs freely. The coefficient of friction between \(A\) and the plane is ${mu}. The system is let go from rest and \(A\) moves up the plane. Take \(g = 9.8\) m s⁻².`, p: [
      ['Find the acceleration of the system, to 3 significant figures.', [r`M1 for \(B\): \(${M}g - T = ${M}a\)`, r`B1 for friction \(= ${mu} \times ${m}g\cos\alpha\)`, r`M1 for \(A\): \(T - ${m}g\sin\alpha - \text{friction} = ${m}a\)`, r`M1 for adding the two equations to remove \(T\)`, `A1 for ${sf(a)} m s⁻²`], r`\(B\): \(${M}g - T = ${M}a\). \(A\): \(T - ${m}g \times \frac{${o}}{${h}} - ${mu} \times ${m}g \times \frac{${d}}{${h}} = ${m}a\). Friction acts DOWN the plane, because \(A\) moves up. Add them: \(${M + m}a = ${sf(a * (M + m), 4)}\), so \(a = ${sf(a)}\) m s⁻².`],
      ['Find the tension in the string, to 3 significant figures.', [r`M1 for putting \(a\) into one equation`, `A1 for ${sf(T1)} N`], r`\(T = ${M}(g - a) = ${sf(T1)}\) N.`]] };
  }];
  T.ladder = ['S2.7', 5, R => {
    const [o, d, h] = R.pick([[4, 3, 5], [12, 5, 13], [15, 8, 17]]), W = R.int(12, 60) * 5, S = F(W * d, 2 * o), mu = F(d, 2 * o);
    return { v: { o, d, h, W, S: val(S), mu: val(mu) }, s: r`A uniform ladder of weight ${W} N rests with its top end against a smooth vertical wall and its bottom end on rough horizontal ground. It makes an angle \(\theta\) with the ground, where \(\tan\theta = \frac{${o}}{${d}}\). The ladder is just about to slip.`, p: [
      ['Find the size of the force of the wall on the ladder.', ['M1 for moments about the bottom of the ladder', r`A1 for \(S \times 2l\sin\theta = ${W} \times l\cos\theta\)`, r`A1 for ${Number.isInteger(val(S)) ? val(S) : sf(val(S))} N`], r`Let the length be \(2l\). Moments about the bottom: \(S \times 2l\sin\theta = ${W} \times l\cos\theta\), so \(S = \frac{${W}}{2\tan\theta} = ${Number.isInteger(val(S)) ? val(S) : sf(val(S))}\) N.`],
      ['Find the coefficient of friction between the ladder and the ground.', [`B1 for a normal reaction of ${W} N at the ground`, r`M1 for friction \(= S\) and friction \(= \mu R\)`, r`A1 for \(\mu = ${tx(mu)}\) (or ${sf(val(mu))})`], r`Up: \(R = ${W}\) N. Across: friction \(= S\). It is about to slip, so \(S = \mu R\) and \(\mu = \frac{1}{2\tan\theta} = ${tx(mu)}\).`],
      ['Explain how you used the fact that the ladder is uniform.', ['B1 for: the weight acts at the middle of the ladder'], 'The weight acts at the middle of the ladder.']] };
  }];
  T.veckin = ['S2.8', 4, R => {
    const a = R.int(1, 3) * 3, b = -R.int(1, 5) * 2, c = R.nz(-6, 6), t0 = R.int(1, 4), d = -b * t0, t = R.int(1, 3), sp = Math.abs(a * t0 * t0 + c); no(!sp || t === t0 || !(a * t ** 3 / 3 + c * t) || !(b * t * t / 2 + d * t));
    const V = r`(${poly([a, 't^2'], [c, ''])})\mathbf{i} + (${poly([b, 't'], [d, ''])})\mathbf{j}`, pos = [a * t ** 3 / 3 + c * t, b * t * t / 2 + d * t];
    return { v: { a, b, c, d, t0, t, sp, pos }, s: r`At time \(t\) seconds, where \(t \geq 0\), a particle \(P\) has acceleration \((${poly([2 * a, 't'])}\mathbf{i} - ${-b}\mathbf{j})\) m s⁻². When \(t = 0\), \(P\) is at the origin \(O\) and has velocity \((${vec(c, d)})\) m s⁻¹.`, p: [
      [r`Find the velocity of \(P\) at time \(t\).`, ['M1 for integrating the acceleration', r`M1 for using the velocity at \(t = 0\) to find the constant`, r`A1 for \(${V}\) m s⁻¹`], r`\(\mathbf{v} = ${poly([a, 't^2'])}\mathbf{i} - ${-b}t\mathbf{j} + \mathbf{c}\), and \(\mathbf{c} = ${vec(c, d)}\). So \(\mathbf{v} = ${V}\) m s⁻¹.`],
      [r`Find the speed of \(P\) at the time when it is moving parallel to \(\mathbf{i}\).`, [r`M1 for the \(\mathbf{j}\) part \(= 0\): \(t = ${t0}\)`, `A1 for ${sp} m s⁻¹`], r`The \(\mathbf{j}\) part must be 0: \(${poly([b, 't'], [d, ''])} = 0\), so \(t = ${t0}\). Then the speed is \(|${a} \times ${t0 * t0} ${c < 0 ? '-' : '+'} ${Math.abs(c)}| = ${sp}\) m s⁻¹.`],
      [r`Find the position vector of \(P\) when \(t = ${t}\).`, ['M1 for integrating the velocity', r`A1 for \(${poly([1, `(${poly([a / 3, 't^3'], [c, 't'])})\\mathbf{i}`], [1, `(${poly([b / 2, 't^2'], [d, 't'])})\\mathbf{j}`])}\)`, r`A1 for \((${vec(...pos)})\) m`], r`\(\mathbf{r} = (${poly([a / 3, 't^3'], [c, 't'])})\mathbf{i} + (${poly([b / 2, 't^2'], [d, 't'])})\mathbf{j}\). At \(t = ${t}\), \(\mathbf{r} = (${vec(...pos)})\) m.`]] };
  }];
  // ---------- Economics, Business and Psychology calculations ----------
  const E = t => ['Economics', t], B = t => ['Business', t], Y = t => ['Psychology', t];
  const neat = (x, d = 2) => { no(Math.abs(x * 10 ** d - Math.round(x * 10 ** d)) > 1e-7); return Math.round(x * 10 ** d) / 10 ** d; };
  const sg = x => (x < 0 ? '−' : '') + com(Math.abs(x)), updown = x => (x > 0 ? 'rises' : 'falls');
  T.ped = [E('Price elasticity of demand'), 2, R => {
    const [who, unit] = R.pick([['A cinema', 'tickets'], ['A bakery', 'loaves'], ['A bus company', 'journeys'], ['A phone shop', 'phone cases'], ['A coffee shop', 'cups']]), p0 = R.int(2, 40), x = R.pick([5, 10, 20, 25, -5, -10, -20, -25]), e = R.pick([-0.2, -0.3, -0.4, -0.5, -0.6, -0.8, -1.2, -1.4, -1.5, -1.8, -2, -2.4]), q0 = R.int(4, 60) * 100;
    const p1 = neat(p0 * (1 + x / 100)), y = neat(e * x, 1), q1 = neat(q0 * (1 + y / 100), 0), r0 = p0 * q0, r1 = neat(p1 * q1); no(r1 === r0 || (e > -1) !== ((r1 > r0) === (x > 0))); // with big changes the rule about revenue can fail
    return { v: { p0, p1, q0, q1, e, r0, r1 }, s: `${who} changes its price from ${gbp(p0)} to ${gbp(p1)}. Sales change from ${com(q0)} to ${com(q1)} ${unit} a week.`, p: [
      ['Calculate the price elasticity of demand.', [`% change in quantity = ${sg(q1 - q0)} ÷ ${com(q0)} × 100 = ${sg(y)}%`, `% change in price = ${sg(neat(p1 - p0))} ÷ ${p0} × 100 = ${sg(x)}%`, `PED = ${sg(y)} ÷ ${sg(x)} = ${sg(e)}`], `Quantity changes by ${sg(q1 - q0)} ÷ ${com(q0)} × 100 = ${sg(y)}%. Price changes by ${sg(neat(p1 - p0))} ÷ ${p0} × 100 = ${sg(x)}%. PED = ${sg(y)} ÷ ${sg(x)} = ${sg(e)}.`],
      ['Calculate the change in weekly revenue, and explain it with your answer to (a).', [`Revenue changes from ${gbp(r0)} to ${gbp(r1)}, a change of ${gbp(neat(r1 - r0))}`, `Demand is price ${e > -1 ? 'inelastic' : 'elastic'}, so revenue ${updown(r1 - r0)} when the price ${updown(x)}`], `${gbp(p0)} × ${com(q0)} = ${gbp(r0)} before, and ${gbp(p1)} × ${com(q1)} = ${gbp(r1)} after: a change of ${gbp(neat(r1 - r0))}. Demand is price ${e > -1 ? 'inelastic' : 'elastic'}, so the quantity changes by a ${e > -1 ? 'smaller' : 'bigger'} percentage than the price, and revenue ${updown(r1 - r0)}.`]] };
  }];
  T.yed = [E('Income elasticity of demand'), 2, R => {
    const [g, kind] = R.pick([['bus travel', -1], ['own-brand soup', -1], ['restaurant meals', 2], ['foreign holidays', 2], ['bread', 1], ['toothpaste', 1]]), x = R.pick([2, 4, 5, 8, 10]), e = kind === -1 ? -R.int(2, 9) / 10 : kind === 1 ? R.int(1, 6) / 10 : R.int(12, 28) / 10, q0 = R.int(4, 50) * 1000, y0 = R.int(20, 40) * 1000;
    const y = neat(e * x, 1), q1 = neat(q0 * (1 + y / 100), 0), y1 = neat(y0 * (1 + x / 100), 0), name = kind === -1 ? 'an inferior good' : kind === 1 ? 'a normal good and a necessity' : 'a normal good and a luxury';
    return { v: { q0, q1, y0, y1, e }, s: `The average income in a region rises from £${com(y0)} to £${com(y1)}. Monthly demand for ${g} changes from ${com(q0)} to ${com(q1)} units.`, p: [
      ['Calculate the income elasticity of demand.', [`% change in demand = ${sg(q1 - q0)} ÷ ${com(q0)} × 100 = ${sg(y)}%`, `% change in income = ${com(y1 - y0)} ÷ ${com(y0)} × 100 = ${x}%`, `YED = ${sg(y)} ÷ ${x} = ${sg(e)}`], `Demand changes by ${sg(q1 - q0)} ÷ ${com(q0)} × 100 = ${sg(y)}%. Income rises by ${com(y1 - y0)} ÷ ${com(y0)} × 100 = ${x}%. YED = ${sg(y)} ÷ ${x} = ${sg(e)}.`],
      ['State what type of good this is, and give a reason.', [`It is ${name}, because YED is ${kind === -1 ? 'negative' : kind === 1 ? 'between 0 and 1' : 'more than 1'}`], `It is ${name}, because YED is ${kind === -1 ? 'negative: demand falls when income rises' : kind === 1 ? 'between 0 and 1: demand rises by less than income' : 'more than 1: demand rises by more than income'}.`]] };
  }];
  T.xed = [E('Cross elasticity of demand'), 2, R => {
    const [a, b, k] = R.pick([['tea', 'coffee', 1], ['train travel', 'coach travel', 1], ['butter', 'margarine', 1], ['games consoles', 'console games', -1], ['printers', 'ink', -1], ['petrol', 'large cars', -1]]), x = R.pick([5, 10, 20, -5, -10]), e = k * R.int(2, 16) / 10, q0 = R.int(5, 60) * 100, y = neat(e * x, 1), q1 = neat(q0 * (1 + y / 100), 0);
    return { v: { x, q0, q1, e }, s: `The price of ${a} ${updown(x)} by ${Math.abs(x)}%. Demand for ${b} changes from ${com(q0)} to ${com(q1)} units a week.`, p: [
      [`Calculate the cross elasticity of demand for ${b} with respect to the price of ${a}.`, [`% change in demand = ${sg(q1 - q0)} ÷ ${com(q0)} × 100 = ${sg(y)}%`, `XED = ${sg(y)} ÷ ${sg(x)} = ${sg(e)}`], `Demand changes by ${sg(q1 - q0)} ÷ ${com(q0)} × 100 = ${sg(y)}%. XED = ${sg(y)} ÷ ${sg(x)} = ${sg(e)}.`],
      ['Explain how the two goods are linked.', [`They are ${k > 0 ? 'substitutes' : 'complements'}`, `XED is ${k > 0 ? 'positive, so when one gets dearer people switch to the other' : 'negative, so when one gets dearer people buy less of both'}`], `XED is ${k > 0 ? 'positive, so they are substitutes: when one gets dearer, people switch to the other' : 'negative, so they are complements: when one gets dearer, people buy less of both'}.`]] };
  }];
  T.pes = [E('Price elasticity of supply'), 2, R => {
    const [g, why, unit] = R.pick([['a tonne of wheat', 'crops take months to grow', 5], ['a new flat', 'building takes years', 5000], ['a box of printed T-shirts', 'the firm has spare machines and stock', 5], ['a box of phone cases', 'they are quick to make and easy to store', 5]]), slow = /grow|years/.test(why), p0 = R.int(8, 50) * unit, x = R.pick([10, 20, 25, 40]), e = slow ? R.int(1, 7) / 10 : R.int(12, 25) / 10, q0 = R.int(4, 50) * 100, p1 = neat(p0 * (1 + x / 100)), y = neat(e * x, 1), q1 = neat(q0 * (1 + y / 100), 0);
    return { v: { p0, p1, q0, q1, e }, s: `The price of ${g} rises from ${gbp(p0)} to ${gbp(p1)}. The quantity supplied rises from ${com(q0)} to ${com(q1)}.`, p: [
      ['Calculate the price elasticity of supply.', [`% change in quantity supplied = ${com(q1 - q0)} ÷ ${com(q0)} × 100 = ${num(y)}%`, `% change in price = ${gbp(neat(p1 - p0))} ÷ ${gbp(p0)} × 100 = ${x}%`, `PES = ${num(y)} ÷ ${x} = ${num(e)}`], `Quantity rises by ${com(q1 - q0)} ÷ ${com(q0)} × 100 = ${num(y)}%. Price rises by ${gbp(neat(p1 - p0))} ÷ ${gbp(p0)} × 100 = ${x}%. PES = ${num(y)} ÷ ${x} = ${num(e)}.`],
      ['State whether supply is elastic or inelastic, and give one likely reason.', [`Supply is price ${e < 1 ? 'inelastic' : 'elastic'}, because PES is ${e < 1 ? 'less' : 'more'} than 1`, `A reason, such as: ${why}`], `PES is ${e < 1 ? 'less' : 'more'} than 1, so supply is price ${e < 1 ? 'inelastic' : 'elastic'}. A likely reason is that ${why}.`]] };
  }];
  T.surplus = [E('Consumer and producer surplus'), 3, R => {
    const top = R.int(8, 24) * 5, k = R.int(2, 20) * 10, p = R.int(2, top / 5 - 2) * 5, p2 = p - 5 * R.int(1, 3), q = k * (top - p), q2 = k * (top - p2), c1 = (top - p) * q / 2, c2 = (top - p2) * q2 / 2; no(p2 < 5);
    return { v: { top, k, p, p2, q, q2, c1, c2 }, s: `The demand curve for a festival ticket is a straight line. Nobody buys a ticket at £${top} or more. At a price of £${p}, ${com(q)} tickets are sold. At a price of £${p2}, ${com(q2)} are sold.`, p: [
      [`Calculate the consumer surplus at £${p}.`, [`Consumer surplus is the triangle under the demand curve and above the price: ½ × (£${top} − £${p}) × ${com(q)}`, `= £${com(c1)}`], `½ × (£${top} − £${p}) × ${com(q)} = £${com(c1)}.`],
      [`The price falls to £${p2}. Calculate the change in consumer surplus.`, [`New consumer surplus = ½ × (£${top} − £${p2}) × ${com(q2)} = £${com(c2)}`, `It rises by £${com(c2 - c1)}`], `½ × (£${top} − £${p2}) × ${com(q2)} = £${com(c2)}. The rise is £${com(c2)} − £${com(c1)} = £${com(c2 - c1)}.`]] };
  }];
  T.taxshare = [E('Tax incidence'), 3, R => {
    const t = R.int(2, 10), c = R.int(1, 2 * t - 1) / 2, p0 = R.int(8, 40), q0 = R.int(10, 80) * 100, q1 = q0 - R.int(2, 9) * 100, rev = t * q1, con = c * q1, pro = rev - con; no(q1 < 500 || c === t / 2);
    return { v: { t, c, p0, q1, rev, con, pro }, s: `A specific tax of £${t} a unit is put on a product. The price that buyers pay rises from ${gbp(p0)} to ${gbp(p0 + c)}. Weekly sales fall from ${com(q0)} to ${com(q1)} units.`, p: [
      ['Calculate the weekly tax revenue.', [`£${t} × ${com(q1)} = £${com(rev)} (the NEW quantity is used)`], `£${t} × ${com(q1)} = £${com(rev)}. Use the quantity sold after the tax.`],
      ['Calculate how much of this is paid by consumers and how much by producers.', [`Consumers: ${gbp(c)} × ${com(q1)} = £${com(con)}`, `Producers: ${gbp(t - c)} × ${com(q1)} = £${com(pro)}`], `Consumers pay ${gbp(c)} more a unit: ${gbp(c)} × ${com(q1)} = £${com(con)}. Producers pay the other ${gbp(t - c)}: £${com(pro)}.`],
      ['Explain what this suggests about the price elasticity of demand compared with supply.', [`Demand is ${c > t / 2 ? 'less' : 'more'} elastic than supply`, `The less elastic side pays the bigger share of the tax, and here this is the ${c > t / 2 ? 'consumers' : 'producers'}`], `The ${c > t / 2 ? 'consumers' : 'producers'} pay the bigger share. The less elastic side of the market pays more of the tax, so demand is ${c > t / 2 ? 'less' : 'more'} elastic than supply.`]] };
  }];
  T.maxprice = [E('Maximum and minimum prices'), 3, R => {
    const b = R.int(1, 5) * 2, c = R.int(1, 5) * 2, P = R.int(10, 60), Q = R.int(4, 40) * 10, a = Q + b * P, d = c * P - Q, up = R.int(0, 1) === 1, m = up ? P + R.int(2, 8) : P - R.int(2, 8), qd = a - b * m, qs = c * m - d; no(!d || m < 4 || qs < 10 || qd < 10);
    return { v: { a, b, c, d, P, Q, m, qd, qs }, s: `In a market, demand is Qd = ${a} − ${b}P and supply is Qs = ${c}P ${d < 0 ? '+' : '−'} ${Math.abs(d)}, where P is the price in pounds and Q is the number of units a day.`, p: [
      ['Calculate the equilibrium price and quantity.', [`${a} − ${b}P = ${c}P ${d < 0 ? '+' : '−'} ${Math.abs(d)}, so P = £${P}`, `Q = ${a} − ${b} × ${P} = ${Q} units`], `${a} − ${b}P = ${c}P ${d < 0 ? '+' : '−'} ${Math.abs(d)}, so ${b + c}P = ${a + d} and P = £${P}. Then Q = ${a} − ${b} × ${P} = ${Q} units.`],
      [`The government sets a ${up ? 'minimum' : 'maximum'} price of £${m}. Calculate the ${up ? 'surplus' : 'shortage'} that this causes.`, [`Qd = ${a} − ${b} × ${m} = ${qd} and Qs = ${qs}`, `${up ? 'Surplus' : 'Shortage'} = ${Math.abs(qd - qs)} units a day`], `At £${m}, Qd = ${qd} and Qs = ${qs}. The ${up ? 'surplus (excess supply)' : 'shortage (excess demand)'} is ${Math.abs(qd - qs)} units a day.`],
      [`Explain why a ${up ? 'minimum price of' : 'maximum price of'} £${up ? P - 1 : P + 1} would have no effect.`, [`It is ${up ? 'below' : 'above'} the equilibrium price of £${P}, so the market price is still allowed`], `£${up ? P - 1 : P + 1} is ${up ? 'below' : 'above'} the equilibrium price of £${P}, so the market can stay at £${P}.`]] };
  }];
  T.realgdp = [E('GDP and real vs nominal'), 3, R => {
    const n0 = R.int(4, 30) * 100, inf = R.pick([2, 4, 5, 8, 10]), g = R.int(-3, 6), n1 = neat(n0 * (1 + g / 100) * (1 + inf / 100), 1), real = n1 / (1 + inf / 100), pop = R.int(1, 4); no(!g);
    return { v: { n0, n1, inf, g, real }, s: `A country's nominal GDP changes from £${com(n0)} billion to £${com(n1)} billion in a year. Its price index rises from 100 to ${100 + inf}.`, p: [
      ['Calculate real GDP in the second year, in the prices of the first year.', [`£${com(n1)} billion ÷ ${100 + inf} × 100`, `= £${com(real)} billion`], `£${com(n1)} billion ÷ ${100 + inf} × 100 = £${com(real)} billion.`],
      ['Calculate the percentage change in real GDP.', [`(${com(real)} − ${com(n0)}) ÷ ${com(n0)} × 100`, `= ${sg(g)}%`], `(${com(real)} − ${com(n0)}) ÷ ${com(n0)} × 100 = ${sg(g)}%.`],
      [`The population rises by ${pop}% in the same year. Explain what happens to real GDP per person.`, [`It ${g > pop ? 'rises' : g === pop ? 'stays about the same' : 'falls'}, because real GDP ${g < 0 ? 'falls while the population rises' : `grows ${g > pop ? 'faster than' : g === pop ? 'as fast as' : 'more slowly than'} the population`}`], `Real GDP per person ${g > pop ? 'rises' : g === pop ? 'stays about the same' : 'falls'}, because real GDP ${g < 0 ? 'falls while the population rises' : `grows ${g > pop ? 'faster than' : g === pop ? 'as fast as' : 'more slowly than'} the population`}.`]] };
  }];
  T.cpi = [E('Inflation and CPI'), 3, R => {
    const w1 = R.int(2, 6) * 5, w2 = R.int(4, 10) * 5, w3 = 100 - w1 - w2, [a, b, c] = [R.int(4, 14), R.int(1, 7), R.nz(-6, 3)], inf = neat((w1 * a + w2 * b + w3 * c) / 100); no(w3 < 10 || w3 > 40 || inf <= 0.5);
    return { v: { w: [w1, w2, w3], r: [a, b, c], inf }, s: `A price index has three groups. Food has a weight of ${w1}% and its price rises by ${a}%. Housing has a weight of ${w2}% and rises by ${b}%. Travel has a weight of ${w3}% and ${c > 0 ? 'rises' : 'falls'} by ${Math.abs(c)}%.`, p: [
      ['Calculate the rate of inflation.', [`Each price change is multiplied by its weight: ${num(w1 * a / 100)}, ${num(w2 * b / 100)} and ${sg(neat(w3 * c / 100))}`, `The total is ${num(inf)}%`], `${num(w1 / 100)} × ${a} + ${num(w2 / 100)} × ${b} ${c < 0 ? '−' : '+'} ${num(w3 / 100)} × ${Math.abs(c)} = ${num(inf)}%.`],
      ['A pensioner spends half of their money on food. Explain why their own inflation rate may be different.', [`Food has a bigger weight for them than ${w1}%`, `Food prices rise ${a > inf ? 'faster' : 'more slowly'} than the index, so their own rate is likely to be ${a > inf ? 'higher' : 'lower'} than ${num(inf)}%`], `Food is 50% of their spending, not ${w1}%. Food prices rise by ${a}%, ${a > inf ? 'more' : 'less'} than the index, so their own inflation rate is likely to be ${a > inf ? 'higher' : 'lower'} than ${num(inf)}%.`]] };
  }];
  T.jobs = [E('Unemployment measures and types'), 3, R => {
    const lf = R.int(12, 36), u = R.int(3, 12) / 10 + 0.3, em = neat(lf - u, 1), rate = u / lf * 100, move = R.int(2, 6) / 10; no(move >= u - 0.2);
    const r2 = (u - move) / (lf - move) * 100, out = R.int(6, 14);
    return { v: { em, u, move, rate, r2 }, s: `A country has ${num(em)} million people in work. ${num(u)} million people are out of work and looking for a job. Another ${out} million adults are not looking for work.`, p: [
      ['Calculate the unemployment rate, to 1 decimal place.', [`Labour force = ${num(em)} + ${num(u)} = ${lf} million`, `${num(u)} ÷ ${lf} × 100 = ${dp(rate, 1)}%`], `The labour force is ${num(em)} + ${num(u)} = ${lf} million. The rate is ${num(u)} ÷ ${lf} × 100 = ${dp(rate, 1)}%. The people who are not looking for work are left out.`],
      [`${num(move)} million unemployed people stop looking for work. Calculate the new unemployment rate, to 1 decimal place.`, [`${num(u - move)} ÷ ${num(lf - move)} × 100`, `= ${dp(r2, 1)}%`], `${num(u - move)} ÷ ${num(lf - move)} × 100 = ${dp(r2, 1)}%.`],
      ['Explain why this fall in the rate is not good news.', ['No new jobs are made: people have left the labour force, so the economy can produce less'], 'No new jobs are made. These people have given up looking, so the labour force is smaller and the economy can produce less.']] };
  }];
  T.current = [E('Balance of payments'), 3, R => {
    const xg = R.int(18, 45) * 10, mg = xg + R.int(2, 15) * 10, xs = R.int(18, 40) * 10, ms = xs - R.int(2, 12) * 10, pi = R.nz(-6, 4) * 5, si = -R.int(1, 5) * 5, cab = xg - mg + xs - ms + pi + si, gdp = R.pick([1600, 2000, 2500, 4000]), pc = neat(cab / gdp * 100); no(!cab);
    return { v: { xg, mg, xs, ms, pi, si, cab, gdp, pc }, s: `In one year a country has these figures: exports of goods £${xg}bn, imports of goods £${mg}bn, exports of services £${xs}bn, imports of services £${ms}bn, net primary income ${gbp(pi)}bn and net secondary income ${gbp(si)}bn. Its GDP is £${com(gdp)}bn.`, p: [
      ['Calculate the balance of trade in goods and services.', [`Goods: ${gbp(xg - mg)}bn. Services: £${xs - ms}bn`, `Together: ${gbp(xg - mg + xs - ms)}bn`], `Goods: £${xg}bn − £${mg}bn = ${gbp(xg - mg)}bn. Services: £${xs}bn − £${ms}bn = £${xs - ms}bn. Together: ${gbp(xg - mg + xs - ms)}bn.`],
      ['Calculate the current account balance as a percentage of GDP.', ['Primary and secondary income are added to the trade balance', `Current account = ${gbp(cab)}bn`, `${gbp(cab)}bn ÷ £${com(gdp)}bn × 100 = ${sg(pc)}%`], `${gbp(xg - mg + xs - ms)}bn ${pi < 0 ? '−' : '+'} £${Math.abs(pi)}bn − £${-si}bn = ${gbp(cab)}bn. As a share of GDP: ${sg(pc)}%, a ${cab < 0 ? 'deficit' : 'surplus'}.`]] };
  }];
  T.multiply = [E('The multiplier'), 3, R => {
    const s = R.int(1, 4) * 5, t = R.int(2, 6) * 5, m = R.int(2, 6) * 5, w = s + t + m, k = 100 / w, inj = R.int(2, 24), rise = k * inj; neat(k); neat(rise);
    return { v: { s, t, m, k, inj, rise }, s: `Out of every extra £1 of income, people in a country save ${s}p, pay ${t}p in tax and spend ${m}p on imports. The government spends an extra £${inj} billion on hospitals.`, p: [
      ['Calculate the multiplier.', [`MPW = ${num(s / 100)} + ${num(t / 100)} + ${num(m / 100)} = ${num(w / 100)}`, `Multiplier = 1 ÷ ${num(w / 100)} = ${num(k)}`], `MPW = ${num(s / 100)} + ${num(t / 100)} + ${num(m / 100)} = ${num(w / 100)}. The multiplier is 1 ÷ ${num(w / 100)} = ${num(k)}.`],
      ['Calculate the final rise in national income.', [`£${inj} billion × ${num(k)} = £${num(rise)} billion`], `£${inj} billion × ${num(k)} = £${num(rise)} billion.`],
      ['Explain one reason why the real rise may be smaller.', ['A valid reason, such as: the economy is close to full capacity', 'The reason is developed: so extra spending raises prices more than output (or: people save more when they are worried, so MPW is higher)'], 'If the economy is close to full capacity, firms cannot make much more. The extra spending then pushes up prices more than real output.']] };
  }];
  T.costs = [E('Short-run costs'), 3, R => {
    const f = R.int(4, 30) * 50, q = R.pick([20, 25, 40, 50, 100]), avc = R.int(4, 30), mc = avc + R.int(-3, 25), tc = f + avc * q, tc2 = tc + mc, atc = tc / q; neat(atc); no(mc < 1 || mc === avc || Math.abs(mc - atc) < 1);
    return { v: { f, q, avc, mc, tc, tc2, atc }, s: `A firm has fixed costs of £${com(f)} a week. Its total cost is £${com(tc)} when it makes ${q} units, and £${com(tc2)} when it makes ${q + 1} units.`, p: [
      [`Calculate the average variable cost and the average total cost of ${q} units.`, [`AVC = (£${com(tc)} − £${com(f)}) ÷ ${q} = £${avc}`, `ATC = £${com(tc)} ÷ ${q} = ${gbp(atc)}`], `AVC = (£${com(tc)} − £${com(f)}) ÷ ${q} = £${avc}. ATC = £${com(tc)} ÷ ${q} = ${gbp(atc)}.`],
      [`Calculate the marginal cost of unit ${q + 1}.`, [`£${com(tc2)} − £${com(tc)} = £${mc}`], `£${com(tc2)} − £${com(tc)} = £${mc}.`],
      ['Explain whether average total cost is rising or falling at this output.', [`Marginal cost (£${mc}) is ${mc < atc ? 'below' : 'above'} average total cost (${gbp(atc)})`, `So average total cost is ${mc < atc ? 'falling' : 'rising'}`], `The next unit costs £${mc}, which is ${mc < atc ? 'less' : 'more'} than the average of ${gbp(atc)}, so it pulls the average ${mc < atc ? 'down' : 'up'}. Average total cost is ${mc < atc ? 'falling' : 'rising'}.`]] };
  }];
  T.profitmax = [E('Business objectives'), 4, R => {
    const b = R.int(1, 4), c = R.int(2, 20) * 2, q = R.int(3, 25), a = c + 2 * b * q, p = a - b * q, fx = R.int(2, 12) * 10, profit = (p - c) * q - fx, qr = a / (2 * b); neat(qr, 1); no(profit <= 0);
    return { v: { a, b, c, q, p, fx, profit, qr }, s: `A firm's demand curve is P = ${a} − ${b === 1 ? '' : b}Q, so its marginal revenue is MR = ${a} − ${2 * b}Q. Its marginal cost is constant at £${c}, and its fixed costs are £${fx} a day.`, p: [
      ['Calculate the output and the price that maximise profit.', [`MC = MR: ${c} = ${a} − ${2 * b}Q, so Q = ${q}`, `P = ${a} − ${b === 1 ? '' : b + ' × '}${q} = £${p}`], `Profit is highest where MC = MR: ${c} = ${a} − ${2 * b}Q, so Q = ${q}. The price comes from the demand curve: P = £${p}.`],
      ['Calculate the profit at this output.', [`Revenue − cost: £${p} × ${q} − (£${c} × ${q} + £${fx})`, `= £${com(profit)}`], `£${p} × ${q} = £${com(p * q)}. Costs are £${c} × ${q} + £${fx} = £${com(c * q + fx)}. Profit is £${com(profit)}.`],
      ['Calculate the output that maximises revenue.', [`MR = 0, so Q = ${num(qr)}`], `Revenue is highest where MR = 0: Q = ${a} ÷ ${2 * b} = ${num(qr)}.`]] };
  }];
  T.ratio4 = [E('Oligopoly'), 3, R => {
    const n = R.int(3, 6), f = Array.from({ length: n }, () => R.int(3, 40) * 5).sort((x, y) => y - x), k = R.int(5, 20), each = R.int(1, 5), rest = k * each, tot = f.reduce((x, y) => x + y, 0) + rest, top = f.slice(0, n < 4 ? 3 : 4).reduce((x, y) => x + y, 0), N = n < 4 ? 'three' : 'four', cr = top / tot * 100; no(new Set(f).size < n || (n < 4 && each >= f[2]) || each >= f[n - 1]);
    return { v: { f, rest, tot, top, cr }, s: `The yearly sales of the firms in a market are: ${f.map((x, i) => `${'ABCDEF'[i]} £${x}m`).join(', ')}, and ${k} small firms with £${each}m each.`, p: [
      [`Calculate the ${N}-firm concentration ratio, to 1 decimal place.`, [`Total market = £${com(tot)}m`, `The largest ${N} firms = £${com(top)}m`, `£${com(top)}m ÷ £${com(tot)}m × 100 = ${dp(cr, 1)}%`], `The total is £${com(tot)}m and the largest ${N} firms sell £${com(top)}m. £${com(top)}m ÷ £${com(tot)}m × 100 = ${dp(cr, 1)}%.`],
      ['Explain what this figure suggests about the market.', [`${cr > 60 ? 'A few large firms hold most of the market, so it is likely to be an oligopoly' : 'The largest firms do not hold most of the market, so it is quite competitive'}`, `${cr > 60 ? 'so each firm must think about how its rivals will react' : 'so one firm has little power to set its price'}`], cr > 60 ? 'A few large firms hold most of the market, so it is likely to be an oligopoly. Each firm must think about how its rivals will react to its price.' : 'The largest firms do not hold most of the market, so it is quite competitive. One firm has little power to set its price.']] };
  }];
  T.econprofit = [E('Normal and supernormal profit'), 3, R => {
    const rev = R.int(60, 160), c = R.int(25, rev - 20), job = R.int(18, 45), save = R.int(1, 5), sup = rev - c - job - save; no(!sup);
    return { v: { rev, c, job, save, sup }, s: `Sam runs a repair shop. In a year its revenue is £${rev},000 and its costs are £${c},000. Sam gave up a job that paid £${job},000, and put in savings that would have earned £${save},000 of interest.`, p: [
      ['Calculate the accounting profit.', [`£${rev},000 − £${c},000 = £${rev - c},000`], `£${rev},000 − £${c},000 = £${rev - c},000.`],
      ['Calculate the economic profit or loss, after opportunity cost.', [`Opportunity cost = £${job},000 + £${save},000 = £${job + save},000`, `£${rev - c},000 − £${job + save},000 = ${gbp(sup * 1000)}`], `The opportunity cost is £${job + save},000. £${rev - c},000 − £${job + save},000 = ${gbp(sup * 1000)}.`],
      ['Explain what this figure means for Sam.', [sup > 0 ? 'Sam makes supernormal profit: more than is needed to stay in the business, so there is a reason to stay' : 'Sam makes less than normal profit: the job and the interest would have paid more, so there is a reason to leave'], sup > 0 ? 'This is supernormal profit. The shop earns more than Sam\'s next best choice, so Sam has a reason to stay.' : 'The shop earns less than normal profit. Sam\'s next best choice would have paid more, so in the long run Sam has a reason to leave.']] };
  }];
  T.advantage = [E('Comparative and absolute advantage'), 4, R => {
    const [a, b, c, d] = [R.int(4, 30), R.int(2, 20), R.int(4, 30), R.int(2, 20)], ab = b / a, cd = d / c; no(Math.abs(ab - cd) < 0.1 || gcd(a, b) === 1 && gcd(c, d) === 1 && a > 12);
    const s = x => (Number.isInteger(Math.round(x * 1e6) / 1e6) ? num(x) : dp(x, 2)), w = ab < cd ? 'Aldia' : 'Borvo', o = ab < cd ? 'Borvo' : 'Aldia', abs = a > c && b > d ? 'Aldia' : c > a && d > b ? 'Borvo' : '';
    return { v: { a, b, c, d, w }, s: `With one day of labour, Aldia can make ${a} chairs or ${b} tables. Borvo can make ${c} chairs or ${d} tables.`, p: [
      ['Calculate the opportunity cost of one chair in each country.', [`Aldia: ${b} ÷ ${a} = ${s(ab)} tables`, `Borvo: ${d} ÷ ${c} = ${s(cd)} tables`], `Aldia gives up ${b} ÷ ${a} = ${s(ab)} tables for each chair. Borvo gives up ${d} ÷ ${c} = ${s(cd)} tables.`],
      ['Identify which country has the comparative advantage in each good.', [`${w} in chairs, because its opportunity cost of a chair is lower`, `${o} in tables`], `${w} has the comparative advantage in chairs, because it gives up fewer tables for each chair. ${o} has it in tables.`],
      ['State whether one country has the absolute advantage in both goods, and whether trade can still help both.', [abs ? `Yes: ${abs} makes more of both goods. Trade can still help both, because the opportunity costs are different` : 'No: each country makes more of one good. Trade can help both, because the opportunity costs are different'], abs ? `${abs} makes more of both goods, so it has the absolute advantage in both. Trade can still help both countries, because their opportunity costs are different.` : 'No. Each country makes more of one good. Trade can help both, because their opportunity costs are different.']] };
  }];
  T.tot = [E('Terms of trade'), 2, R => {
    const x = R.int(90, 125), m = R.pick([80, 96, 100, 110, 120, 125]), i = x / m * 100, d = i - 100; no(Math.abs(d) < 2 || x === 100 && m === 100);
    return { v: { x, m, i }, s: `In the base year, a country's export and import price indexes are both 100. Five years later, the export price index is ${x} and the import price index is ${m}.`, p: [
      ['Calculate the new terms of trade index, to 1 decimal place.', [`${x} ÷ ${m} × 100`, `= ${dp(i, 1)}`], `${x} ÷ ${m} × 100 = ${dp(i, 1)}.`],
      ['Explain what this change means for the country.', [`The terms of trade have ${d > 0 ? 'improved (become more favourable)' : 'got worse (become less favourable)'}`, `The same amount of exports now pays for ${d > 0 ? 'more' : 'fewer'} imports`], `The index is ${d > 0 ? 'above' : 'below'} 100, so the terms of trade have ${d > 0 ? 'improved' : 'got worse'}. The same amount of exports now pays for ${d > 0 ? 'more' : 'fewer'} imports.`]] };
  }];
  T.tariff = [E('Protectionism'), 4, R => {
    const p = R.int(4, 40) * 5, t = R.int(1, 6) * 5, s1 = R.int(10, 40), s2 = s1 + R.int(3, 15), d2 = s2 + R.int(10, 40), d1 = d2 + R.int(4, 20), imp1 = d1 - s1, imp2 = d2 - s2, rev = imp2 * t, dwl = ((s2 - s1) * t + (d1 - d2) * t) / 2; no(t > p / 2);
    return { v: { p, t, s1, s2, d1, d2, imp1, imp2, rev, dwl }, s: `The world price of a kettle is £${p}. At this price a country makes ${s1},000 kettles and buys ${d1},000 a year. A tariff of £${t} a kettle is added. The country now makes ${s2},000 and buys ${d2},000.`, p: [
      ['Calculate the fall in imports.', [`Before: ${imp1},000. After: ${imp2},000`, `Imports fall by ${imp1 - imp2},000`], `Before: ${d1},000 − ${s1},000 = ${imp1},000. After: ${d2},000 − ${s2},000 = ${imp2},000. Imports fall by ${imp1 - imp2},000 kettles.`],
      ['Calculate the tariff revenue.', [`£${t} × ${imp2},000 = £${com(rev * 1000)}`], `£${t} × ${imp2},000 imported kettles = £${com(rev * 1000)}.`],
      ['Calculate the net welfare loss, if the demand and supply curves are straight lines.', [`Two triangles: ½ × £${t} × ${s2 - s1},000 and ½ × £${t} × ${d1 - d2},000`, `= £${com(dwl * 1000)}`], `½ × £${t} × ${s2 - s1},000 = £${com((s2 - s1) * t * 500)} (production that costs more at home) and ½ × £${t} × ${d1 - d2},000 = £${com((d1 - d2) * t * 500)} (lost sales). The total is £${com(dwl * 1000)}.`]] };
  }];
  T.exchange = [E('Exchange rate changes and the economy'), 3, R => {
    const usd = x => gbp(neat(x)).replace('£', '$'), p = R.int(4, 40) * 50, a = R.int(110, 150) / 100, b = neat(a + R.nz(-20, 20) / 100), q0 = R.int(4, 20) * 100, d0 = p * a, d1 = p * b, x = (d1 - d0) / d0 * 100, up = b > a; no(Math.abs(x) < 3);
    return { v: { p, a, b, d0, d1, x }, s: `A UK firm sells a machine to buyers in the United States for £${com(p)}. The pound moves from $${dp(a + 1e-9, 2)} to $${dp(b + 1e-9, 2)}.`, p: [
      ['Calculate the change in the price that a US buyer pays, in dollars.', [`Before: ${com(p)} × ${dp(a + 1e-9, 2)} = ${usd(d0)}. After: ${com(p)} × ${dp(b + 1e-9, 2)} = ${usd(d1)}`, `The price ${up ? 'rises' : 'falls'} by ${usd(Math.abs(d1 - d0))}`], `${com(p)} × ${dp(a + 1e-9, 2)} = ${usd(d0)} before, and ${com(p)} × ${dp(b + 1e-9, 2)} = ${usd(d1)} after. The price ${up ? 'rises' : 'falls'} by ${usd(Math.abs(d1 - d0))}.`],
      ['State whether the pound got stronger or weaker, and explain the likely effect on UK exports.', [`The pound got ${up ? 'stronger' : 'weaker'}`, `UK exports cost ${up ? 'more' : 'less'} for foreign buyers, so the quantity sold is likely to ${up ? 'fall' : 'rise'}`], `One pound buys ${up ? 'more' : 'fewer'} dollars, so it got ${up ? 'stronger' : 'weaker'}. UK exports cost ${up ? 'more' : 'less'} for US buyers, so the quantity sold is likely to ${up ? 'fall' : 'rise'}.`]] };
  }];
  T.ulc = [E('International competitiveness'), 3, R => {
    const w1 = R.int(14, 30), q1 = R.pick([4, 5, 8, 10]), w2 = R.int(5, 16), q2 = R.pick([2, 4, 5, 8]), u1 = w1 / q1, u2 = w2 / q2; neat(u1); neat(u2); no(Math.abs(u1 - u2) < 0.2 || q2 > q1);
    return { v: { w1, q1, w2, q2, u1, u2 }, s: `A worker in the UK costs £${w1} an hour and makes ${q1} units an hour. A worker in another country costs £${w2} an hour and makes ${q2} units an hour.`, p: [
      ['Calculate the unit labour cost in each country.', [`UK: £${w1} ÷ ${q1} = ${gbp(u1)}`, `Other country: £${w2} ÷ ${q2} = ${gbp(u2)}`], `UK: £${w1} ÷ ${q1} = ${gbp(u1)} a unit. Other country: £${w2} ÷ ${q2} = ${gbp(u2)} a unit.`],
      ['Explain which country is more competitive on labour cost.', [`${u1 < u2 ? 'The UK' : 'The other country'}, because its labour cost for each unit is lower`, `${u1 < u2 ? 'Higher UK productivity makes up for higher pay' : 'Its lower pay more than makes up for lower productivity'}`], u1 < u2 ? 'The UK has the lower labour cost for each unit. Its workers are paid more, but they also make enough more in an hour to cover this.' : 'The other country has the lower labour cost for each unit. Its workers make less in an hour, but they are also paid much less.']] };
  }];
  T.debt = [E('Public sector finances: deficit and debt'), 3, R => {
    const g = R.int(10, 30) * 100, share = R.int(50, 110), D = g * share / 100, def = R.int(2, 9) * 10, gr = R.pick([2, 4, 5, 6]), g2 = g * (1 + gr / 100), D2 = D + def, r2 = D2 / g2 * 100; no(Math.abs(r2 - share) < 0.2);
    return { v: { g, D, def, gr, share, r2 }, s: `A country's GDP is £${com(g)}bn and its national debt is £${com(D)}bn. In the next year, the government runs a budget deficit of £${def}bn and nominal GDP grows by ${gr}%.`, p: [
      ['Calculate the national debt as a percentage of GDP before and after the year. Give the second answer to 1 decimal place.', [`Before: £${com(D)}bn ÷ £${com(g)}bn × 100 = ${share}%`, `New debt = £${com(D2)}bn and new GDP = £${com(g2)}bn`, `After: ${dp(r2, 1)}%`], `Before: £${com(D)}bn ÷ £${com(g)}bn × 100 = ${share}%. The deficit adds to the debt: £${com(D2)}bn. GDP grows to £${com(g2)}bn. After: £${com(D2)}bn ÷ £${com(g2)}bn × 100 = ${dp(r2, 1)}%.`],
      ['Explain why the debt ratio changes in this way, even though the government runs a deficit.', [r2 < share ? 'GDP grows by a bigger percentage than the debt, so the ratio falls' : 'The debt grows by a bigger percentage than GDP, so the ratio rises'], r2 < share ? 'The debt gets bigger, but GDP grows by a bigger percentage, so the ratio falls.' : 'The debt grows by a bigger percentage than GDP, so the ratio rises.']] };
  }];
  T.wagefloor = [E('National minimum wage'), 4, R => {
    const w = R.int(8, 14), x = R.pick([5, 10, 15, 20]), e = R.pick([-0.2, -0.3, -0.4, -0.5, -0.6, -1.2, -1.5]), n = R.int(2, 20) * 1000, w1 = neat(w * (1 + x / 100)), y = neat(e * x, 1), n1 = neat(n * (1 + y / 100), 0), b0 = w * n, b1 = neat(w1 * n1);
    return { v: { w, w1, n, n1, e, b0, b1 }, s: `In a region, ${com(n)} cleaners work for £${w} an hour. A minimum wage of ${gbp(w1)} an hour is set. The price elasticity of demand for cleaners is ${sg(e)}.`, p: [
      ['Calculate the number of cleaners employed after the change.', [`% change in the wage = ${x}%`, `% change in employment = ${sg(e)} × ${x} = ${sg(y)}%`, `New number = ${com(n1)}`], `The wage rises by ${x}%. Employment changes by ${sg(e)} × ${x} = ${sg(y)}%, which is ${com(n - n1)} jobs. ${com(n1)} cleaners are employed.`],
      ['Calculate the change in the total hourly pay of all cleaners together.', [`£${com(b0)} before and ${gbp(b1)} after`, `A change of ${gbp(neat(b1 - b0))}`], `£${w} × ${com(n)} = £${com(b0)} before, and ${gbp(w1)} × ${com(n1)} = ${gbp(b1)} after. This is a change of ${gbp(neat(b1 - b0))}, because demand for labour is ${e > -1 ? 'inelastic' : 'elastic'}.`]] };
  }];
  T.incometax = [E('Taxation'), 3, R => {
    const al = 12000, b1 = R.pick([20, 25]), b2 = R.pick([40, 45]), lim = R.pick([40, 50]) * 1000, y1 = R.int(18, lim / 1000 - 2) * 1000, y2 = R.int(lim / 1000 + 5, 120) * 1000, t1 = (y1 - al) * b1 / 100, t2 = (lim - al) * b1 / 100 + (y2 - lim) * b2 / 100;
    return { v: { al, b1, b2, lim, y1, y2, t1, t2 }, s: `In a country, the first £12,000 of income is free of tax. Income from £12,000 to £${com(lim)} is taxed at ${b1}%. Income over £${com(lim)} is taxed at ${b2}%. Ana earns £${com(y1)} and Ben earns £${com(y2)}.`, p: [
      ['Calculate the income tax that each person pays.', [`Ana: ${b1}% of £${com(y1 - al)} = £${com(t1)}`, `Ben: ${b1}% of £${com(lim - al)} and ${b2}% of £${com(y2 - lim)}`, `Ben: £${com(t2)}`], `Ana: ${b1}% of £${com(y1 - al)} = £${com(t1)}. Ben: ${b1}% of £${com(lim - al)} = £${com((lim - al) * b1 / 100)}, and ${b2}% of £${com(y2 - lim)} = £${com((y2 - lim) * b2 / 100)}. Together: £${com(t2)}.`],
      ['Use average tax rates, to 1 decimal place, to show that this tax is progressive.', [`Ana: ${dp(t1 / y1 * 100, 1)}%. Ben: ${dp(t2 / y2 * 100, 1)}%`, 'The average rate is higher on the higher income, so the tax is progressive'], `Ana pays £${com(t1)} ÷ £${com(y1)} × 100 = ${dp(t1 / y1 * 100, 1)}% of her income. Ben pays ${dp(t2 / y2 * 100, 1)}%. The share taken rises with income, so the tax is progressive.`.replace('of her income', 'of the income')]] };
  }];
  // ---------- Business ----------
  T.breakeven = [B('Break-even analysis'), 3, R => {
    const [g, one] = R.pick([['candles', 'candle'], ['mugs', 'mug'], ['cakes', 'cake'], ['bags', 'bag']]), p = R.int(8, 60), vc = R.int(3, p - 4), c = p - vc, be = R.int(20, 200) * 10, f = c * be, q = be + R.int(3, 80) * 10, p2 = p + R.int(1, 5), be2 = Math.ceil(f / (p2 - vc));
    return { v: { p, vc, f, q, p2, be, be2 }, s: `A firm sells ${g} for £${p} each. The variable cost of a ${one} is £${vc}. Fixed costs are £${com(f)} a year. It sells ${com(q)} ${g} a year.`, p: [
      ['Calculate the break-even output.', [`Contribution = £${p} − £${vc} = £${c} a ${one}`, `£${com(f)} ÷ £${c} = ${com(be)} ${g}`], `Contribution is £${p} − £${vc} = £${c} a ${one}. £${com(f)} ÷ £${c} = ${com(be)} ${g}.`],
      ['Calculate the margin of safety and the yearly profit.', [`Margin of safety = ${com(q)} − ${com(be)} = ${com(q - be)} ${g}`, `Profit = ${com(q - be)} × £${c} = £${com((q - be) * c)}`], `Margin of safety: ${com(q)} − ${com(be)} = ${com(q - be)} ${g}. Profit: ${com(q - be)} × £${c} = £${com((q - be) * c)}.`],
      [`The price rises to £${p2}. Calculate the new break-even output.`, [`New contribution = £${p2 - vc}, so £${com(f)} ÷ £${p2 - vc} = ${com(be2)} ${g}${f % (p2 - vc) ? ' (rounded UP to a whole one)' : ''}`], `£${com(f)} ÷ £${p2 - vc} = ${com(be2)} ${g}${f % (p2 - vc) ? ', rounded up, because it cannot break even on part of one' : ''}.`]] };
  }];
  T.margins = [B('Profitability ratios'), 3, R => {
    const rev = R.int(4, 40) * 50, gm = R.int(30, 70), om = R.int(5, gm - 15), cos = neat(rev * (100 - gm) / 100, 1), exp = neat(rev * (gm - om) / 100, 1), op = neat(rev * om / 100, 1), ce = R.int(5, 40) * 50, roce = op / ce * 100, k = x => `£${com(neat(x * 1000, 0))}`;
    return { v: { rev, cos, exp, ce, gm, om, roce }, s: `A firm has revenue of ${k(rev)}, cost of sales of ${k(cos)} and other operating expenses of ${k(exp)}. Its capital employed is ${k(ce)}.`, p: [
      ['Calculate the gross profit margin.', [`Gross profit = ${k(rev - cos)}`, `${k(rev - cos)} ÷ ${k(rev)} × 100 = ${gm}%`], `Gross profit is ${k(rev)} − ${k(cos)} = ${k(rev - cos)}. The margin is ${gm}%.`],
      ['Calculate the operating profit margin.', [`Operating profit = ${k(op)}`, `${k(op)} ÷ ${k(rev)} × 100 = ${om}%`], `Operating profit is ${k(rev - cos)} − ${k(exp)} = ${k(op)}. The margin is ${om}%.`],
      ['Calculate the return on capital employed (ROCE), to 1 decimal place.', [`${k(op)} ÷ ${k(ce)} × 100 = ${dp(roce, 1)}%`], `${k(op)} ÷ ${k(ce)} × 100 = ${dp(roce, 1)}%.`]] };
  }];
  T.gearing = [B('Financial objectives'), 3, R => {
    const debt = R.int(4, 80) * 10, eq = R.int(10, 80) * 10, ce = debt + eq, th = x => com(x * 1000), g = debt / ce * 100, op = R.int(2, 30) * 5, roce = op / ce * 100, aim = R.int(6, 18), loan = R.int(5, 20) * 10, g2 = (debt + loan) / (ce + loan) * 100; no(Math.abs(roce - aim) < 0.3 || (g > 48 && g < 52));
    return { v: { debt, eq, op, g, roce, aim, loan, g2 }, s: `A business has non-current liabilities of £${th(debt)} and total equity of £${th(eq)}. Its operating profit is £${th(op)}. Its objective is a return on capital employed (ROCE) of ${aim}%.`, p: [
      ['Calculate the ROCE, to 1 decimal place, and state whether the business met its objective.', [`Capital employed = £${th(ce)}`, `£${th(op)} ÷ £${th(ce)} × 100 = ${dp(roce, 1)}%, so it ${roce > aim ? 'met' : 'did not meet'} its objective`], `Capital employed is £${th(debt)} + £${th(eq)} = £${th(ce)}. ROCE is ${dp(roce, 1)}%, which is ${roce > aim ? 'above' : 'below'} ${aim}%, so it ${roce > aim ? 'met' : 'did not meet'} its objective.`],
      ['Calculate the gearing ratio, to 1 decimal place.', [`£${th(debt)} ÷ £${th(ce)} × 100 = ${dp(g, 1)}%`], `£${th(debt)} ÷ £${th(ce)} × 100 = ${dp(g, 1)}%.`],
      [`The business takes out a long-term loan of £${th(loan)}. Calculate the new gearing ratio, to 1 decimal place, and explain one risk.`, [`£${th(debt + loan)} ÷ £${th(ce + loan)} × 100 = ${dp(g2, 1)}%`, 'A risk, such as: interest must be paid even when profit falls'], `Both the debt and the capital employed go up: £${th(debt + loan)} ÷ £${th(ce + loan)} × 100 = ${dp(g2, 1)}%. The risk is that interest must be paid even when profit falls.`]] };
  }];
  T.payback = [B('Investment appraisal'), 3, R => {
    const c = R.int(4, 40) * 10, n = R.pick([4, 5]), cf = R.int(2, 25) * 5, tot = cf * n, y = Math.floor(c / cf), mo = (c - y * cf) / cf * 12, arr = (tot - c) / n / c * 100; no(tot <= c + 5 || y >= n || Math.abs(mo - Math.round(mo)) > 1e-9);
    const other = R.int(5, 30); no(Math.abs(other - arr) < 1);
    return { v: { c, n, cf, y, mo: Math.round(mo), arr }, s: `A machine costs £${c},000. It brings in net cash of £${cf},000 a year for ${n} years, and has no value at the end.`, p: [
      ['Calculate the payback period, in years and months.', [`After ${y} year${y === 1 ? '' : 's'}, £${y * cf},000 has come back, so £${c - y * cf},000 is left`, `${y} year${y === 1 ? '' : 's'}${Math.round(mo) ? ` and ${Math.round(mo)} month${Math.round(mo) === 1 ? '' : 's'}` : ' exactly'}`], `After ${y} year${y === 1 ? '' : 's'}, £${y * cf},000 has come back. ${Math.round(mo) ? `The other £${c - y * cf},000 takes £${c - y * cf},000 ÷ £${cf},000 × 12 = ${Math.round(mo)} month${Math.round(mo) === 1 ? '' : 's'}. The payback period is ${y} year${y === 1 ? '' : 's'} and ${Math.round(mo)} month${Math.round(mo) === 1 ? '' : 's'}` : `This is the whole cost, so the payback period is ${y} year${y === 1 ? '' : 's'} exactly`}.`],
      ['Calculate the average rate of return (ARR), to 1 decimal place.', [`Total profit = £${tot},000 − £${c},000 = £${tot - c},000`, `Average yearly profit = £${com((tot - c) * 1000 / n)}`, `÷ £${c},000 × 100 = ${dp(arr, 1)}%`], `Total profit is £${tot},000 − £${c},000 = £${tot - c},000, which is £${com((tot - c) * 1000 / n)} a year. ÷ £${c},000 × 100 = ${dp(arr, 1)}%.`],
      [`Another project has an ARR of ${other}%. State which one is better on this measure, and give one thing that ARR leaves out.`, [`${arr > other ? 'The machine' : 'The other project'} has the higher ARR. ARR leaves out the timing of the cash (or risk, or non-financial factors)`], `${arr > other ? 'The machine' : 'The other project'} is better, with the higher ARR. ARR does not look at when the money comes in.`]] };
  }];
  T.npv = [B('Investment appraisal'), 4, R => {
    const rate = R.pick([[5, [0.95, 0.91, 0.86]], [10, [0.91, 0.83, 0.75]]]), cf = [R.int(4, 30) * 5, R.int(4, 30) * 5, R.int(4, 30) * 5], c = R.int(6, 40) * 10, pv = cf.map((x, i) => Math.round(x * 1000 * rate[1][i])), s = pv.reduce((a, b) => a + b, 0), npv = s - c * 1000; no(Math.abs(npv) < 2000 || cf[0] + cf[1] + cf[2] <= c);
    return { v: { c, cf, f: rate[1], npv, rate: rate[0] }, s: `A project costs £${c},000 now. Its net cash flows are £${cf[0]},000 in year 1, £${cf[1]},000 in year 2 and £${cf[2]},000 in year 3. The discount factors at ${rate[0]}% are ${rate[1][0]}, ${rate[1][1]} and ${rate[1][2]}.`, p: [
      ['Calculate the net present value (NPV) of the project.', ['Each cash flow is multiplied by its discount factor', `£${com(pv[0])}, £${com(pv[1])} and £${com(pv[2])}: total £${com(s)}`, `NPV = £${com(s)} − £${c},000 = ${gbp(npv)}`], `£${cf[0]},000 × ${rate[1][0]} = £${com(pv[0])}. £${cf[1]},000 × ${rate[1][1]} = £${com(pv[1])}. £${cf[2]},000 × ${rate[1][2]} = £${com(pv[2])}. The total is £${com(s)}. NPV = £${com(s)} − £${c},000 = ${gbp(npv)}.`],
      ['State whether the firm should go ahead on this measure, and explain why the cash flows are discounted.', [`${npv > 0 ? 'Yes, because the NPV is positive' : 'No, because the NPV is negative'}`, 'Money in the future is worth less than the same money now, as money now could earn interest'], `${npv > 0 ? 'Yes, because the NPV is positive' : 'No, because the NPV is negative'}. The cash flows are discounted because money now could earn interest, so future money is worth less today.`]] };
  }];
  T.tree = [B('Decision making and decision trees'), 3, R => {
    const p = R.int(3, 8) * 10, hi = R.int(15, 50) * 10, lo = R.int(2, 12) * 10, c = R.int(4, 25) * 10, ev = (p * hi + (100 - p) * lo) / 100, net = ev - c, c2 = R.int(2, 10) * 10, r2 = c2 + R.int(1, 12) * 10, net2 = r2 - c2; no(Math.abs(net - net2) < 5 || p === 50);
    return { v: { p, hi, lo, c, ev, net, net2 }, s: `A firm can launch a new product for £${c},000. There is a ${p / 100} chance of success, worth £${hi},000, and a ${num(1 - p / 100)} chance of failure, worth £${lo},000. It could instead improve an old product for £${c2},000, with a certain return of £${r2},000.`, p: [
      ['Calculate the expected value of launching the new product.', [`${p / 100} × £${hi},000 + ${num(1 - p / 100)} × £${lo},000`, `= £${ev},000`], `${p / 100} × £${hi},000 = £${p * hi / 100},000 and ${num(1 - p / 100)} × £${lo},000 = £${num((100 - p) * lo / 100)},000. The expected value is £${ev},000.`],
      ['Calculate the net gain of each option, and state which one the firm should choose on this basis.', [`New product: £${ev},000 − £${c},000 = ${gbp(net * 1000)}`, `Old product: £${r2},000 − £${c2},000 = £${net2},000`, `The ${net > net2 ? 'new' : 'old'} product, as its net gain is higher`], `New: £${ev},000 − £${c},000 = ${gbp(net * 1000)}. Old: £${r2},000 − £${c2},000 = £${net2},000. The firm should choose the ${net > net2 ? 'new' : 'old'} product.`],
      ['Give one limitation of using a decision tree here.', ['A valid limitation, such as: the probabilities are only estimates'], 'The probabilities are only estimates, so the answer may be wrong if they are too hopeful.']] };
  }];
  T.capacity = [B('Capacity utilisation'), 3, R => {
    const cap = R.int(2, 40) * 500, u = R.int(10, 18) * 5, q = cap * u / 100, vc = R.int(3, 40), uf = R.pick([2, 4, 5, 8, 10]), f = uf * cap, now = vc + f / q, full = vc + uf;
    return { v: { cap, q, f, vc, u, now, full }, s: `A factory can make ${com(cap)} units a month. It makes ${com(q)}. Its fixed costs are £${com(f)} a month and its variable cost is £${vc} a unit.`, p: [
      ['Calculate its capacity utilisation.', [`${com(q)} ÷ ${com(cap)} × 100 = ${u}%`], `${com(q)} ÷ ${com(cap)} × 100 = ${u}%.`],
      ['Calculate the total cost of each unit now, and at full capacity. Give your answers to the nearest penny.', [`Now: £${com(f)} ÷ ${com(q)} + £${vc} = £${dp(now, 2)}`, `Full: £${com(f)} ÷ ${com(cap)} + £${vc} = £${dp(full, 2)}`], `Now: £${com(f)} ÷ ${com(q)} + £${vc} = £${dp(now, 2)}. At full capacity: £${com(f)} ÷ ${com(cap)} + £${vc} = £${dp(full, 2)}.`],
      ['Explain one problem of working at full capacity.', ['A valid problem, such as: there is no time to repair machines', 'It is developed: so breakdowns are more likely and orders may be late'], 'There is no spare time to repair the machines, so breakdowns are more likely and orders may be late.']] };
  }];
  T.variance = [B('Budgets and variances'), 3, R => {
    const s = R.int(30, 90), c = R.int(15, s - 10), s2 = s + R.nz(-9, 9), c2 = c + R.nz(-7, 7), a = s - c, b = s2 - c2, v = b - a; no(!v || b < 1);
    const fav = x => (x > 0 ? 'favourable' : 'adverse');
    return { v: { s, c, s2, c2, v }, s: `A shop budgets for sales of £${s},000 and costs of £${c},000 in a month. The actual sales are £${s2},000 and the actual costs are £${c2},000.`, p: [
      ['Calculate the sales variance and the cost variance, and state whether each one is favourable or adverse.', [`Sales: £${Math.abs(s2 - s)},000 ${fav(s2 - s)}`, `Costs: £${Math.abs(c2 - c)},000 ${fav(c - c2)}`], `Sales are £${Math.abs(s2 - s)},000 ${s2 > s ? 'higher' : 'lower'} than planned: ${fav(s2 - s)}. Costs are £${Math.abs(c2 - c)},000 ${c2 > c ? 'higher' : 'lower'} than planned: ${fav(c - c2)}.`],
      ['Calculate the profit variance.', [`Budget profit £${a},000 and actual profit £${b},000`, `£${Math.abs(v)},000 ${fav(v)}`], `Budget profit: £${s},000 − £${c},000 = £${a},000. Actual profit: £${b},000. The variance is £${Math.abs(v)},000 ${fav(v)}.`],
      ['Give one possible cause of the cost variance.', [c2 > c ? 'A valid cause, such as: suppliers raised their prices, or more was sold so more stock was bought' : 'A valid cause, such as: a cheaper supplier, or less stock was bought because less was sold'], c2 > c ? 'Suppliers may have raised their prices.' : 'The shop may have found a cheaper supplier.']] };
  }];
  T.share = [B('Marketing objectives'), 3, R => {
    const m0 = R.int(4, 40) * 10, s0 = R.int(5, 30), g = R.pick([5, 10, 20, 25, -5, -10]), m1 = neat(m0 * (1 + g / 100), 1), a = neat(m0 * s0 / 100, 1), b = neat(a * (1 + R.int(-10, 40) / 100), 1), s1 = b / m1 * 100; no(Math.abs(s1 - s0) < 0.3 || b === a);
    const gr = (b - a) / a * 100, why = `its sales ${b > a ? 'grew' : 'fell'} ${gr > g ? (b > a ? (g > 0 ? 'faster than the market' : 'while the market got smaller') : 'less than the market did') : g > 0 && b > a ? 'more slowly than the market' : g > 0 ? 'while the market grew' : 'faster than the market fell'}`;
    return { v: { m0, m1, a, b, s0, s1, gr }, s: `A drinks firm has sales of £${num(a)}m in a market worth £${m0}m. A year later its sales are £${num(b)}m and the market is worth £${num(m1)}m.`, p: [
      ['Calculate the market share of the firm in each year. Give the second answer to 1 decimal place.', [`First year: £${num(a)}m ÷ £${m0}m × 100 = ${s0}%`, `Second year: £${num(b)}m ÷ £${num(m1)}m × 100 = ${dp(s1, 1)}%`], `First year: £${num(a)}m ÷ £${m0}m × 100 = ${s0}%. Second year: £${num(b)}m ÷ £${num(m1)}m × 100 = ${dp(s1, 1)}%.`],
      ['Calculate the percentage change in the sales of the firm and in the size of the market. Give your answers to 1 decimal place.', [`Firm: ${sg(Number(dp(gr, 1)))}%`, `Market: ${sg(g)}%`], `Firm: (${num(b)} − ${num(a)}) ÷ ${num(a)} × 100 = ${sg(Number(dp(gr, 1)))}%. Market: (${num(m1)} − ${m0}) ÷ ${m0} × 100 = ${sg(g)}%.`],
      ['The firm wanted to raise its market share. State whether it met this objective, and explain why.', [`${s1 > s0 ? 'Yes' : 'No'}, because ${why}`], `${s1 > s0 ? 'Yes' : 'No'}. Its share went from ${s0}% to ${dp(s1, 1)}%, because ${why}.`]] };
  }];
  T.turnover = [B('Workforce planning'), 2, R => {
    const n = R.int(4, 60) * 20, r0 = R.int(8, 40), l = neat(n * r0 / 100, 0), c = R.int(4, 25) * 250, r1 = r0 - R.int(2, 7), l1 = neat(n * r1 / 100, 0);
    return { v: { n, l, c, r0, r1, save: (l - l1) * c }, s: `A hotel group employs ${com(n)} staff on average. In a year, ${l} of them leave. It costs £${com(c)} to replace each one.`, p: [
      ['Calculate the labour turnover rate.', [`${l} ÷ ${com(n)} × 100`, `= ${r0}%`], `${l} ÷ ${com(n)} × 100 = ${r0}%.`],
      [`Calculate how much the group would save each year if labour turnover fell to ${r1}%.`, [`${r1}% of ${com(n)} = ${l1} leavers, so ${l - l1} fewer`, `${l - l1} × £${com(c)} = £${com((l - l1) * c)}`], `${r1}% of ${com(n)} is ${l1} leavers, which is ${l - l1} fewer. ${l - l1} × £${com(c)} = £${com((l - l1) * c)}.`],
      ['Give one way in which the group could lower its labour turnover.', ['A valid way linked to staff staying, such as: better pay, training, or a clear path to promotion'], 'It could offer training and a clear path to promotion, so that staff see a future there.']] };
  }];
  T.stock = [B('Inventory control'), 3, R => {
    const u = R.int(2, 40) * 5, lead = R.int(1, 4), buf = R.int(2, 20) * 10, rol = u * lead + buf, max = rol + R.int(4, 40) * 10, roq = max - buf, late = R.int(1, 2), left = buf - late * u;
    return { v: { u, lead, buf, max, rol, roq, left }, s: `A shop sells ${u} lamps a week. Its supplier takes ${lead} week${lead === 1 ? '' : 's'} to deliver. The shop keeps a buffer stock of ${buf} lamps, and its maximum stock is ${max} lamps.`, p: [
      ['Calculate the reorder level.', [`${u} × ${lead} = ${u * lead} lamps are sold while it waits`, `${u * lead} + ${buf} = ${rol} lamps`], `${u} × ${lead} + ${buf} = ${rol} lamps.`],
      ['Calculate the reorder quantity.', [`${max} − ${buf} = ${roq} lamps`], `${max} − ${buf} = ${roq} lamps.`],
      [`One delivery is ${late} week${late === 1 ? '' : 's'} late. Calculate whether the shop runs out of lamps.`, [`${late * u} more lamps are wanted, and the buffer stock is ${buf}`, left >= 0 ? `It does not run out: ${left} lamps are left` : `It runs out, and is ${-left} lamps short`], `${late} more week${late === 1 ? '' : 's'} of sales is ${late * u} lamps. The buffer stock is ${buf}, so ${left >= 0 ? `it does not run out: ${left} are left` : `it runs out, and is ${-left} lamps short`}.`]] };
  }];
  T.cashflow = [B('Cash flow forecasting'), 2, R => {
    const o = R.int(1, 12), i1 = R.int(10, 40), x1 = i1 + R.int(-6, 18), i2 = R.int(10, 40), x2 = R.int(10, 40), c1 = o + i1 - x1, c2 = c1 + i2 - x2, k = x => gbp(x * 1000); no(!c1 || !c2 || (c1 > 0 && c2 > 0 && R.int(0, 2)));
    return { v: { o, i1, x1, i2, x2, c1, c2 }, s: `A business starts March with ${k(o)} in the bank. It expects cash inflows of ${k(i1)} and outflows of ${k(x1)} in March, and inflows of ${k(i2)} and outflows of ${k(x2)} in April.`, p: [
      ['Calculate the closing balance for March and for April.', [`March: ${k(o)} + ${k(i1)} − ${k(x1)} = ${k(c1)}`, `April starts with ${k(c1)}`, `April: ${k(c2)}`], `March: ${k(o)} + ${k(i1)} − ${k(x1)} = ${k(c1)}. April opens with this: ${k(c1)} + ${k(i2)} − ${k(x2)} = ${k(c2)}.`],
      ['Explain one way in which the business could improve its cash flow in March.', ['A valid way, such as: ask customers to pay sooner, or agree an overdraft', 'It is developed: so that cash comes in before the bills are due'], 'It could ask customers to pay sooner, so that the cash comes in before the bills are due.']] };
  }];
  // ---------- Psychology ----------
  T.signtest = [Y('Statistical tests'), 3, R => {
    const [N, cv] = R.pick([[8, 0], [9, 1], [10, 1], [11, 1], [12, 2], [14, 2], [15, 3], [16, 3], [18, 4], [20, 5]]), S = R.int(0, Math.floor(N / 2) - 1), same = R.int(1, 3), sig = S <= cv, w = R.pick([['a memory test before and after a course on study skills', 'scored higher after the course', 'scored lower', 'memory scores'], ['a stress scale before and after four weeks of exercise', 'had lower stress after the exercise', 'had higher stress', 'stress scores']]);
    return { v: { N, cv, S, sig }, s: `${N + same} people took ${w[0]}. ${N - S} of them ${w[1]}, ${S} ${w[2]} and ${same} had no change. The researcher uses a sign test at the 0.05 level with a two-tailed hypothesis. The critical value for N = ${N} is ${cv}.`, p: [
      ['State the calculated value of S and the value of N.', [`S = ${S}, the number of times the less common sign appears`, `N = ${N}, as the ${same} with no change ${same === 1 ? 'is' : 'are'} left out`], `S is the count of the less common sign: ${S}. N is ${N}, because the ${same} with no change ${same === 1 ? 'is' : 'are'} left out.`],
      ['Explain whether the result is significant.', [`S = ${S} is ${sig ? 'equal to or less than' : 'more than'} the critical value of ${cv}`, `So the result is ${sig ? '' : 'not '}significant at the 0.05 level`], `In a sign test, S must be equal to or less than the critical value. ${S} is ${sig ? (S === cv ? 'equal to' : 'less than') : 'more than'} ${cv}, so the difference in ${w[3]} is ${sig ? '' : 'not '}significant at the 0.05 level.`],
      ['Give two reasons why the sign test is a suitable test here.', ['It is a test of difference', 'It is a repeated measures design (related data), and the scores can be treated as nominal data'], 'The study looks for a difference, and the same people are tested twice (repeated measures). Each person is put in a category: better or worse, which is nominal data.']] };
  }];
  T.centre = [Y('Data handling and statistics'), 2, R => {
    const n = R.pick([7, 9]), base = R.int(5, 14), xs = Array.from({ length: n - 1 }, () => base + R.int(-4, 5)), big = base + R.int(18, 32), all = [...xs, big].sort((a, b) => a - b), mean = all.reduce((a, b) => a + b, 0) / n, med = all[(n - 1) / 2], show = [...xs]; show.splice(R.int(0, n - 1), 0, big); no(!Number.isInteger(mean * 10) || mean - med < 1.5);
    return { v: { show, mean, med, range: big - all[0] }, s: `${n} people do a memory test. Their scores are: ${show.join(', ')}.`, p: [
      ['Calculate the mean, the median and the range of the scores.', [`Mean = ${all.reduce((a, b) => a + b, 0)} ÷ ${n} = ${num(mean)}`, `Median = ${med}, the middle score in order`, `Range = ${big} − ${all[0]} = ${big - all[0]}`], `Mean: ${all.reduce((a, b) => a + b, 0)} ÷ ${n} = ${num(mean)}. In order the scores are ${all.join(', ')}, so the median is ${med}. Range: ${big} − ${all[0]} = ${big - all[0]}.`],
      ['Explain which measure of central tendency is better here.', ['The median', `Because the very high score of ${big} pulls the mean up, so the mean is not typical of the group`], `The median. The score of ${big} is much higher than the others and pulls the mean up to ${num(mean)}, which is not typical of the group.`]] };
  }];
  T.percent = [Y('Research methods'), 2, R => {
    const n = R.pick([20, 25, 40, 50]), a = R.int(Math.ceil(n * 0.5), Math.floor(n * 0.9)), b = R.int(Math.ceil(n * 0.1), Math.floor(n * 0.45)), pa = neat(a / n * 100, 1), pb = neat(b / n * 100, 1), g = gcd(a, b), w = R.pick([['with other people in the room', 'alone', 'gave the wrong answer'], ['asked by a person in uniform', 'asked by a person in normal clothes', 'did what they were told']]); no(g === 1);
    return { v: { n, a, b, pa, pb, g }, s: `In a study, ${n} people were tested ${w[0]} and ${n} different people were tested ${w[1]}. In the first group ${a} people ${w[2]}. In the second group ${b} did.`, p: [
      ['Calculate the percentage for each group.', [`${a} ÷ ${n} × 100 = ${num(pa)}%`, `${b} ÷ ${n} × 100 = ${num(pb)}%`], `First group: ${a} ÷ ${n} × 100 = ${num(pa)}%. Second group: ${b} ÷ ${n} × 100 = ${num(pb)}%.`],
      ['Write the ratio of the first group to the second group in its simplest form.', [`${a}:${b} = ${a / g}:${b / g}`], `${a}:${b}. Divide both by ${g}: ${a / g}:${b / g}.`],
      ['Name the experimental design and give one weakness of it.', ['Independent groups', 'A weakness, such as: the two groups are different people, so participant variables may affect the results'], 'Independent groups. The groups are different people, so differences between the people (participant variables) may affect the results.']] };
  }];

  // ---------- making a question ----------
  const node = typeof module !== 'undefined' && module.exports;
  const logic2 = () => (node ? require('./logic2.js') : root.Logic2), book = () => logic2().BOOK;
  const topicOf = c => { if (Array.isArray(c)) return c; const [, b, y, n] = c.match(/^([PS])(\d)\.(\d+)$/); return ['Maths', book().find(x => x.group.startsWith(b === 'P' ? 'Pure' : 'Stats') && x.y === +y && x.c === +n).label]; };
  function make(key, seed) {
    const t = T[key]; if (!t) return null;
    const [code, stars, fn] = t, [subject, topic] = topicOf(code), R = dice(seed * 7919 + [...key].reduce((n, c) => n * 31 + c.charCodeAt(0) | 0, 7));
    const go = d => {
    const one = d.p.length === 1, tag = i => (one ? '' : `(${'abcdef'[i]}) `), mark_scheme = d.p.flatMap(([, ms], i) => ms.map(m => `${tag(i)}${m} (1)`));
    return { id: `fr-${key}-${seed}`, subject, level: 'alevel', topic, chapters: [topic], stars, marks: mark_scheme.length, type: 'calc',
      question: [d.s, ...d.p.map(([text, ms], i) => `${tag(i)}${text} [${ms.length}]`)].filter(Boolean).join(one && !d.p[0][0] ? ' ' : '\n').replace(/ {2,}/g, ' '),
      mark_scheme, model_answer: d.p.map(([, , a], i) => tag(i) + a).join('\n'), answer_graph: null, graph: null, case_study: '', source: 'fresh', v: d.v };
    };
    // Also not used: numbers where a line of working looks wrong because its figures were rounded (3.24 - 1.11 = 2.12).
    for (let i = 0; i < 3000; i++) { try { const q = go(fn(R)); if (!logic2().wrongSum(q)) return q; } catch (e) { if (e !== NO) throw e; } }
    return null;
  }
  const clean = q => { if (q) delete q.v; return q; };
  const keyOf = id => (String(id).match(/^fr-(\w+)-\d+$/) || [])[1];
  const byId = id => { const m = String(id).match(/^fr-(\w+)-(\d+)$/); return m ? clean(make(m[1], +m[2])) : null; };
  // One question from each template, in a mixed order, with numbers the student has not had.
  const seedNow = () => Math.floor(Math.random() * 1e6);
  const questions = (seed = seedNow()) => { const R = dice(seed); return Object.keys(T).map(k => [R.int(0, 1e6), k]).sort((a, b) => a[0] - b[0]).map(([s, k]) => clean(make(k, s))).filter(Boolean); };
  // The same question with other numbers.
  const again = q => { const k = keyOf(q?.id); if (!k) return null; for (let i = 0; i < 9; i++) { const n = clean(make(k, seedNow())); if (n && n.question !== q.question) return n; } return null; };
  const api = { T, make, questions, byId, again, keyOf, phi, zOf, cdf };
  if (node) module.exports = api; else root.FreshBook = api;
})(typeof window !== 'undefined' ? window : globalThis);
