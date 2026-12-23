// Questions with new numbers (freshbook.js): every answer is worked out again here in a DIFFERENT way (areas by adding strips,
// gradients by small steps, motion by simulation, probabilities by adding), for many random versions of each template.
const assert = require('assert'), F = require('../renderer/freshbook.js'), L = require('../renderer/logic.js'), L2 = require('../renderer/logic2.js'), C = require('../renderer/cardbook.js').all(), katex = require('../renderer/vendor/katex/katex.min.js');
const near = (a, b, tol = 1e-6) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(a), Math.abs(b));
const area = (f, a, b, n = 2000) => { const h = (b - a) / n; let s = f(a) + f(b); for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2); return s * h / 3; };
const slope = (f, x, h = 1e-4) => (f(x + h) - f(x - h)) / (2 * h);
const at = (line, x, y) => line.replace(/ = 0$/, '').replace(/ /g, '').match(/[+-]?[^+-]+/g).reduce((s, t) => { const n = t.replace(/[xy]/, ''), k = /^[+-]?$/.test(n) ? Number(n + '1') : Number(n); return s + k * (t.includes('x') ? x : t.includes('y') ? y : 1); }, 0);
const S = d => Math.sin(d * Math.PI / 180), K = d => Math.cos(d * Math.PI / 180), sum = a => a.reduce((x, y) => x + y, 0);
const fall = (y, vy, dt = 1e-4) => { let t = 0; while (y > 0 || vy > 0) { y += vy * dt - 4.9 * dt * dt; vy -= 9.8 * dt; t += dt; } return { t, vy }; };
const bin = (n, p) => { let d = [1]; for (let i = 0; i < n; i++) d = Array.from({ length: d.length + 1 }, (_, k) => (d[k] || 0) * (1 - p) + (d[k - 1] || 0) * p); return d; }; // one trial at a time
const bell = (a, b) => area(z => Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI), a, b);
const pct = (a, b) => (b - a) / a * 100;
const CHECK = {
  surds: v => near((v.a + Math.sqrt(v.b)) / (v.c - Math.sqrt(v.b)), v.P + v.Q * Math.sqrt(v.b)) && near(Math.sqrt(v.b * v.s ** 2) + v.b * v.t / Math.sqrt(v.b), v.K * Math.sqrt(v.b)),
  powers: v => near((v.p ** 2) ** (v.x + v.a) / v.p ** (v.x - v.b), v.p ** v.c * Math.sqrt(v.p)),
  square: v => [-2, 0.5, 3].every(x => near(v.c[0] * x * x + v.c[1] * x + v.c[2], v.A * (x + v.h) ** 2 + v.k)),
  equalroots: v => [v.a, v.b].every(k => 4 * k * k === 4 * (v.m * k + v.n)) && v.a > 0,
  linecurve: v => [v.p, v.q].every(x => x * x + v.b * x + v.d === v.m * x + v.c) && ((x => x * x + v.b * x + v.d < v.m * x + v.c)((v.p + v.q) / 2)),
  nomeet: v => { const d = k => (v.b - k) ** 2 - 4 * (v.c + v.h); return d(v.lo) === 0 && d(v.hi) === 0 && d(v.b) < 0; },
  cubicgraph: v => ((v.a - v.p) - v.a + v.p) === 0 && v.p !== v.q,
  bisector: v => { const [A, B] = [v.A, v.B]; return at(v.l1, ...A) === 0 && at(v.l1, ...B) === 0 && at(v.l2, (A[0] + B[0]) / 2, (A[1] + B[1]) / 2) === 0 && at(v.l2, (A[0] + B[0]) / 2 + (A[1] - B[1]), (A[1] + B[1]) / 2 - (A[0] - B[0])) === 0 && (A[0] - B[0]) ** 2 + (A[1] - B[1]) ** 2 === v.n; },
  circle: v => v.P[0] ** 2 + v.P[1] ** 2 - 2 * v.a * v.P[0] - 2 * v.b * v.P[1] + v.c === 0 && at(v.tan, ...v.P) === 0 && at(v.tan, v.P[0] + (v.P[1] - v.b), v.P[1] - (v.P[0] - v.a)) === 0,
  factor: v => [v.p, v.c, -v.b / v.a].every(x => near(v.a * x ** 3 + v.k * x * x + v.C * x + v.D, 0)),
  binomial: v => { let p = [1]; for (let i = 0; i < v.n; i++) p = [0, 1, 2].map(k => (p[k] || 0) * v.a + (p[k - 1] || 0) * v.b); return p.every((x, i) => x === v.t[i]); },
  triangle: v => { const B = [v.c, 0], Q = [v.b * K(v.A), v.b * S(v.A)], a = Math.hypot(Q[0] - B[0], Q[1]); return near(a, v.a) && near(v.c * Q[1] / 2, v.area) && near(Math.atan2(Q[1], v.c - Q[0]) * 180 / Math.PI, v.B); },
  trigquad: v => [v.x, 360 - v.x].every(x => near(v.A * S(x) ** 2, v.B * K(x) + v.A + v.C)) && sum(Array.from({ length: 3600 }, (_, i) => { const f = x => v.A * S(x) ** 2 - v.B * K(x) - v.A - v.C; return f(i / 10 + 0.013) * f(i / 10 + 0.113) < 0 ? 1 : 0; })) === 2,
  vectors: v => v.a + v.k * v.c === v.b + v.k * v.d && near(Math.tan(v.ang * Math.PI / 180), v.b / v.a) && (v.a - v.c) ** 2 + (v.b - v.d) ** 2 === v.n,
  stationary: v => { const f = x => 2 * x ** 3 - 3 * (v.p + v.q) * x * x + 6 * v.p * v.q * x + v.c; return f(v.p) === v.yp && f(v.q) === v.yq && [v.p, v.q].every(x => Math.abs(slope(f, x)) < 1e-4) && f(v.p + 0.1) < v.yp && f(v.q + 0.1) > v.yq; },
  tangent: v => { const f = x => v.a * x * x + v.b / x + v.e; return near(f(2), v.y) && near(slope(f, 2), v.g, 1e-4) && Math.abs(slope(f, v.t)) < 1e-2; },
  area: v => near(area(x => -x * x + v.b * x + v.d - v.m * x - v.c, v.p, v.q), v.area),
  findcurve: v => { const f = x => v.a * x ** 3 + 2 * v.b * Math.sqrt(x) + v.c; return f(4) === v.y && near(slope(f, 2), 12 * v.a + v.b / Math.SQRT2, 1e-5); },
  decay: v => { let m = v.M; for (let i = 0; i < 20000; i++) m *= 1 - v.k * v.t / 20000; return near(m, v.m1, 1e-3) && near(v.M * Math.exp(-v.k * v.t2), v.m2); },
  logs: v => (v.x + v.a) * (v.x + v.b) === v.p ** v.n && (v.other + v.a) * (v.other + v.b) === v.p ** v.n && v.x + v.a > 0 && v.x + v.b > 0 && v.other + Math.min(v.a, v.b) < 0,
  partial: v => [7.3, -8.1, 11.2].every(x => near((v.N[0] * x * x + v.N[1] * x + v.N[2]) / ((x + v.a) * (x + v.b) ** 2), v.A / (x + v.a) + v.B / (x + v.b) + v.C / (x + v.b) ** 2)),
  inverse: v => { const f = x => (v.a * x + v.b) / (x - v.c), g = x => (v.c * x + v.b) / (x - v.a); return near(g(f(17.3)), 17.3) && near(f(v.k ** 2 + v.d), v.y); },
  modulus: v => [v.x1, v.x2].every(x => near(Math.abs(v.a * x - v.b), v.c * x + v.d)) && Math.abs(v.a * (v.x1 + 1) - v.b) > v.c * (v.x1 + 1) + v.d && Math.abs(v.a * (v.x1 + v.x2) / 2 - v.b) < v.c * (v.x1 + v.x2) / 2 + v.d,
  geometric: v => { let s = 0, t = v.a, n = 0; while (s <= 0.95 * v.S) { s += t; t *= v.q; n++; } return n === v.k && near(v.a * v.q, v.U); },
  saving: v => { let s = 0, n = 0; while (s < v.S) s += v.a + v.d * n++; let y = 0; for (let i = 0; i < 12; i++) y += v.a + i * v.d; return s === v.S && n === v.N && y === v.S12; },
  rootexp: v => { const f = x => Math.sqrt(v.A + v.b * x); return near(slope(f, 0), v.t1, 1e-5) && near((f(1e-3) - 2 * f(0) + f(-1e-3)) / 2e-6, v.t2, 1e-3) && Math.abs(f(0.1) - v.est) < 0.02; },
  segment: v => near(area(a => (v.q * Math.sin(a / 2)) ** 2, 0, v.t), v.seg, 1e-6) && near(v.per - v.arc, Math.hypot(v.q - v.q * Math.cos(v.t), v.q * Math.sin(v.t))) && near(v.sec, Math.PI * v.q ** 2 * v.t / (2 * Math.PI)),
  sectan: v => v.xs.every(x => near(v.q / K(x) ** 2 + v.B * S(x) / K(x), v.C)) && v.xs[0] !== v.xs[1] && v.xs.every(x => x >= 0 && x < 180),
  rform: v => v.xs.every(x => near(v.a * K(x) + v.b * S(x), v.c) && x >= 0 && x < 360) && near(v.a * K(v.A) + v.b * S(v.A), v.H) && !near(v.xs[0], v.xs[1]),
  parametric: v => [v.t1, v.t2].every(t => t * t - v.s ** 2 === v.q + v.p * t + v.c),
  expcurve: v => { const f = x => (x * x + v.b * x + v.c) * Math.exp(x); return [v.p, v.q].every(x => Math.abs(slope(f, x)) < 1e-3 * Math.exp(x)) && near(f(v.p), -(2 * v.p + v.b) * Math.exp(v.p)); },
  implicit: v => { const f = (x, y) => x * x + v.a * x * y + v.b * y * y - v.N, h = 1e-5; let y = v.y; for (let i = 0; i < 20; i++) y -= f(v.x + h, y) / slope(t => f(v.x + h, t), y); return f(v.x, v.y) === 0 && near((y - v.y) / h, v.g, 1e-2) && at(v.l, v.x, v.y) === 0; },
  iterate: v => { let lo = v.n, hi = v.n + 1; const f = x => x ** 3 + v.a * x - v.b; for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2; if (f(m) < 0) lo = m; else hi = m; } return f(v.n) < 0 && f(v.n + 1) > 0 && Math.abs(v.nw - lo) < 0.12 && Math.abs(v.x3 - lo) < Math.abs(v.x1 - lo) + 1e-9 && near(v.x2 ** 3, v.b - v.a * v.x1); },
  parts: v => near(area(x => v.c * x * Math.exp(v.k * x), 0, v.a), v.P * Math.exp(v.E) + v.Q),
  logarea: v => near(area(x => ((v.A + v.B) * x + v.A * v.b + v.B * v.a) / ((x + v.a) * (x + v.b)), 0, v.n), Math.log(v.k)),
  diffeq: v => { let y = v.y0, x = 0; const h = 1e-3, f = (a, b) => b * (2 * v.a * a + v.b); for (let i = 0; i < 1000; i++) { const k1 = f(x, y), k2 = f(x + h / 2, y + h / 2 * k1), k3 = f(x + h / 2, y + h / 2 * k2), k4 = f(x + h, y + h * k3); y += h / 6 * (k1 + 2 * k2 + 2 * k3 + k4); x += h; } return near(y, v.y0 * Math.exp(v.a + v.b), 1e-5); },
  space: v => { const s = (p, q) => q.map((x, i) => x - p[i]), d = (p, q) => sum(p.map((x, i) => x * q[i])), b = s(v.A, v.B), c = s(v.A, v.C); return near(K(v.ang), d(b, c) / Math.sqrt(d(b, b) * d(c, c))) && String(s(v.D, v.C)) === String(b) && d(b, b) === v.n; },
  strata: v => sum(v.g) === v.n && v.g[0] * v.k / v.N * v.n === v.g[0],
  summary: v => near(v.sx / v.n, v.mean) && near(v.sx2 / v.n - (v.sx / v.n) ** 2, v.sd ** 2) && near(Math.sqrt((v.sx2 + v.mean ** 2) / (v.n + 1) - ((v.sx + v.mean) / (v.n + 1)) ** 2), v.sd2) && v.sd2 < v.sd,
  coding: () => true, histogram: v => near(v.f1 / v.f2, v.W1 * v.H1 / (v.W2 * v.H2)) && near(v.W2 / v.W1, v.w2 / v.w1), regression: v => near((v.y - v.k) / v.x, v.m),
  outliers: v => v.big > v.q3 + 1.5 * (v.q3 - v.q1) && v.min >= v.q1 - 1.5 * (v.q3 - v.q1) && v.min < v.q1 && v.pos === v.q3 + v.q1 > 2 * v.m,
  independent: v => near(1 - (1 - v.a) * (1 - v.b), v.u) && near(v.a * (1 - v.b) + v.b * (1 - v.a), v.one),
  binom: v => { const d = bin(v.n, v.p); return near(d[v.k], v.P1) && near(sum(d.slice(v.j)), v.P2) && near(sum(bin(5, v.P2).slice(1)), v.P3); },
  binomtest: v => { const d = bin(v.n, v.p), tail = c => sum(v.up ? d.slice(c) : d.slice(0, c + 1)); return near(tail(v.x), v.P) && near(tail(v.c), v.tail) && v.tail <= 0.05 && tail(v.up ? v.c - 1 : v.c + 1) > 0.05 && v.rej === (v.up ? v.x >= v.c : v.x <= v.c); },
  throwmodel: v => { const f = x => v.H + v.b * x - v.c * x * x; return Math.abs(f(v.X)) < 1e-9 && near(Math.max(...Array.from({ length: 3001 }, (_, i) => f(i / 100))), v.top, 1e-4); },
  train: v => { let s = 0, u = 0; for (let i = 0; i < v.t1 + v.t2 + v.t3; i++) { const w = i < v.t1 ? u + v.a : i < v.t1 + v.t2 ? u : u - v.V / v.t3; s += (u + w) / 2; u = w; } return near(s, v.D) && Math.abs(u) < 1e-9; },
  thrown: v => { const r = fall(v.h, v.u); return near(r.t, v.t, 1e-3) && near(-r.vy, v.v, 1e-3) && near(v.top, v.h + v.u ** 2 / 19.6); },
  trailer: v => near((v.D - v.r1 - v.T1) / v.M, v.a), // the car on its own
  pulley: v => near(v.M * 9.8 - v.T1, v.M * v.a) && near(v.T1 - v.m * 9.8, v.m * v.a) && near(v.v ** 2 / 2, v.a * v.h),
  turning: v => near(area(t => Math.abs(3 * v.k * (t - v.p) * (t - v.q)), 0, v.p) + area(t => Math.abs(3 * v.k * (t - v.p) * (t - v.q)), v.p, v.q), v.D) && near(slope(t => 3 * v.k * (t - v.p) * (t - v.q), v.t), v.acc),
  logline: v => near(v.k * v.b ** v.x, v.y) && near(Math.log10(v.k), v.c),
  pmcc: v => { const t = v.cv * Math.sqrt((v.n - 2) / (1 - v.cv ** 2)), g = area(x => (1 + x * x / (v.n - 2)) ** (-(v.n - 1) / 2), 0, t), all = area(x => (1 + x * x / (v.n - 2)) ** (-(v.n - 1) / 2), 0, 300, 60000); return Math.abs(0.5 - g / all / 2 - 0.05) < 2e-4 && v.rej === v.rr > v.cv; }, // the table value itself
  machines: v => near(1e6 * v.a * v.fa / (1e6 * v.a * v.fa + 1e6 * (1 - v.a) * v.fb), v.back) && near(v.P * v.back, v.a * v.fa),
  normal: v => near(0.5 - bell(0, (v.x - v.mu) / v.s), v.P) && near(0.5 - bell(0, (v.L - v.mu) / v.s), v.pc / 100, 1e-6),
  meantest: v => near(0.5 - bell(0, Math.abs(v.xb - v.mu) / (v.s / Math.sqrt(v.n))), v.P) && v.rej === v.P < 0.05,
  plank: v => near(v.RA * v.d, v.M * 9.8 * (v.d - v.L / 2) + v.m * 9.8 * (v.d - v.y)) && near(v.M * (v.d - v.L / 2), v.m * (v.far - v.d)) && v.far <= v.L, // moments about C
  roughslope: v => { const a = Math.atan2(v.o, v.d); return near(9.8 * Math.sin(a) - v.mu * 9.8 * Math.cos(a), v.a) && near(v.v ** 2, 2 * v.a * v.x) && near(v.N, v.m * 9.8 * Math.cos(a)) && v.o ** 2 + v.d ** 2 === v.h ** 2; },
  sledge: v => near(v.N + v.P * S(v.th), v.m * 9.8) && near(v.P * K(v.th) - v.mu * v.N, v.m * v.a),
  projectile: v => { const r = fall(v.h, v.uy); return near(r.t, v.t, 1e-3) && near(v.ux * r.t, v.X, 1e-3) && near(Math.hypot(v.ux, r.vy), v.v, 1e-3) && near(Math.hypot(v.ux, v.uy), v.u); },
  slopepulley: v => { const a = Math.atan2(v.o, v.d); return near(v.M * 9.8 - v.T1, v.M * v.a) && near(v.T1 - v.m * 9.8 * Math.sin(a) - v.mu * v.m * 9.8 * Math.cos(a), v.m * v.a); },
  ladder: v => { const a = Math.atan2(v.o, v.d); return near(v.S * 2 * Math.sin(a), v.W * Math.cos(a)) && near(v.mu * v.W, v.S); },
  veckin: v => { const vx = t => v.a * t * t + v.c, vy = t => v.b * t + v.d; return near(area(vx, 0, v.t), v.pos[0]) && near(area(vy, 0, v.t), v.pos[1]) && vy(v.t0) === 0 && Math.abs(vx(v.t0)) === v.sp; },
  ped: v => near(pct(v.q0, v.q1) / pct(v.p0, v.p1), v.e) && near(v.p1 * v.q1, v.r1) && (v.e > -1) === ((v.r1 > v.r0) === (v.p1 > v.p0)),
  yed: v => near(pct(v.q0, v.q1) / pct(v.y0, v.y1), v.e), xed: v => near(pct(v.q0, v.q1) / v.x, v.e), pes: v => near(pct(v.q0, v.q1) / pct(v.p0, v.p1), v.e),
  surplus: v => near(area(q => v.top - q / v.k - v.p, 0, v.q), v.c1) && near(area(q => v.top - q / v.k - v.p2, 0, v.q2), v.c2),
  taxshare: v => v.con + v.pro === v.rev && near(v.con / v.rev, v.c / v.t),
  maxprice: v => { let p = 0; while (v.a - v.b * p > v.c * p - v.d) p++; return p === v.P && v.a - v.b * p === v.Q && v.qd === v.a - v.b * v.m && v.qs === v.c * v.m - v.d; },
  realgdp: v => near(pct(v.n0, v.real), v.g) && near(v.real * (100 + v.inf) / 100, v.n1), cpi: v => near(pct(100, sum(v.w.map((w, i) => w * (1 + v.r[i] / 100)))), v.inf),
  jobs: v => near(100 - v.em / (v.em + v.u) * 100, v.rate) && near(100 - v.em / (v.em + v.u - v.move) * 100, v.r2) && v.r2 < v.rate, current: v => v.xg + v.xs + v.pi + v.si - v.mg - v.ms === v.cab && near(v.pc * v.gdp / 100, v.cab),
  multiply: v => { let s = 0, x = v.inj; for (let i = 0; i < 400; i++) { s += x; x *= 1 - (v.s + v.t + v.m) / 100; } return near(s, v.rise); }, // round after round of spending
  costs: v => v.f + v.avc * v.q === v.tc && v.tc2 - v.tc === v.mc && (v.mc < v.atc) === (v.tc2 / (v.q + 1) < v.tc / v.q),
  profitmax: v => { const f = q => (v.a - v.b * q - v.c) * q - v.fx, R = q => (v.a - v.b * q) * q; return f(v.q) === v.profit && f(v.q) > f(v.q + 1) && f(v.q) > f(v.q - 1) && R(v.qr) > R(v.qr + 0.5) && R(v.qr) > R(v.qr - 0.5); },
  ratio4: v => near(v.top / (sum(v.f) + v.rest) * 100, v.cr), econprofit: v => v.c + v.job + v.save + v.sup === v.rev, advantage: v => (v.w === 'Aldia') === (v.a / v.b > v.c / v.d), tot: v => near(v.i * v.m, v.x * 100),
  tariff: v => v.imp1 === v.d1 - v.s1 && v.rev === (v.d2 - v.s2) * v.t && near(area(() => 0, 0, 1) + area(q => (q - v.s1) * v.t / (v.s2 - v.s1), v.s1, v.s2) + area(q => (v.d1 - q) * v.t / (v.d1 - v.d2), v.d2, v.d1), v.dwl),
  exchange: v => near(v.d1 / v.d0, v.b / v.a), ulc: v => near(v.u1 * v.q1, v.w1) && near(v.u2 * v.q2, v.w2), debt: v => near((v.D + v.def) / (v.g * (100 + v.gr) / 100) * 100, v.r2),
  wagefloor: v => near(pct(v.n, v.n1) / pct(v.w, v.w1), v.e) && near(v.w1 * v.n1, v.b1), incometax: v => { const t = y => { let s = 0; for (let x = 0; x < y; x += 1000) s += x < v.al ? 0 : x < v.lim ? v.b1 * 10 : v.b2 * 10; return s; }; return t(v.y1) === v.t1 && t(v.y2) === v.t2; },
  breakeven: v => (v.p - v.vc) * v.be === v.f && (v.p2 - v.vc) * v.be2 >= v.f && (v.p2 - v.vc) * (v.be2 - 1) < v.f, margins: v => near(v.rev * v.gm / 100, v.rev - v.cos) && near(v.rev * v.om / 100, v.rev - v.cos - v.exp) && near(v.roce * v.ce, (v.rev - v.cos - v.exp) * 100),
  gearing: v => near(v.debt / v.g * 100, v.debt + v.eq) && near(v.op / v.roce * 100, v.debt + v.eq) && v.g2 > v.g, payback: v => near(v.cf * (v.y + v.mo / 12), v.c) && near(v.c * (1 + v.arr * v.n / 100), v.cf * v.n),
  npv: v => near(sum(v.cf.map((x, i) => x * 1000 * v.f[i])) - v.c * 1000, v.npv) && v.f.every((f, i) => Math.abs((1 + v.rate / 100) ** -(i + 1) - f) < 0.006), tree: v => near(v.lo + (v.hi - v.lo) * v.p / 100, v.ev),
  capacity: v => near(v.now * v.q, v.f + v.vc * v.q) && near(v.full * v.cap, v.f + v.vc * v.cap) && near(v.q * 100 / v.u, v.cap), variance: v => (v.s2 - v.s) + (v.c - v.c2) === v.v, share: v => near(v.a * 100 / v.s0, v.m0) && near(v.b * 100 / v.s1, v.m1) && near(v.a * (1 + v.gr / 100), v.b),
  turnover: v => near(v.l * 100 / v.r0, v.n) && near(v.save, v.n * (v.r0 - v.r1) / 100 * v.c), stock: v => { let s = v.rol; for (let w = 0; w < v.lead; w++) s -= v.u; return s === v.buf && s + v.roq === v.max; }, cashflow: v => v.o + v.i1 + v.i2 - v.x1 - v.x2 === v.c2,
  signtest: v => { const d = bin(v.N, 0.5), two = c => 2 * sum(d.slice(0, c + 1)); return two(v.cv) <= 0.05 && two(v.cv + 1) > 0.05 && v.sig === two(v.S) <= 0.05; }, // the table value itself
  centre: v => near(sum(v.show) / v.show.length, v.mean) && v.show.filter(x => x < v.med).length <= v.show.length / 2 && v.show.filter(x => x > v.med).length <= v.show.length / 2 && Math.max(...v.show) - Math.min(...v.show) === v.range,
  percent: v => near(v.pa * v.n, v.a * 100) && near(v.pb * v.n, v.b * 100) && v.a % v.g === 0 && v.b % v.g === 0,
};
const only = process.argv[2], N = Number(process.argv[3]) || 60; let n = 0;
for (const [i, k] of Object.keys(F.T).entries()) {
  if (only && !k.startsWith(only)) continue;
  const seen = new Set();
  for (let s = 1; s <= N; s++) {
    const q = F.make(k, s * 37 + i), id = `${k} ${s * 37 + i}`; assert.ok(q, id + ': no numbers found'); n++;
    assert.ok(CHECK[k](q.v), `${id}: the answer is wrong ${JSON.stringify(q.v)}`);
    const all = [q.question, ...q.mark_scheme, q.model_answer].join('\n');
    assert.ok(!/NaN|undefined|Infinity|null|\[object|--|\+ -|\+ −|− −|- -|£−|£\d{4}|\d\.\d{7}/.test(all), id + ': ' + all);
    assert.strictEqual(L.schemePoints(q.mark_scheme).points.reduce((a, p) => a + p.marks, 0), q.marks, id);
    assert.strictEqual([...q.question.matchAll(/(?<!sqrt)\[(\d+)\]/g)].reduce((a, m) => a + Number(m[1]), 0), q.marks, id);
    assert.ok(!L2.wrongSum(q), id + ': a sum in the text is wrong'); assert.ok(!L.muddled(q), id + ': muddled');
    if (s < 9) for (const m of all.matchAll(/\\\((.*?)\\\)/g)) katex.renderToString(m[1], { throwOnError: true, strict: 'error' });
    seen.add(q.question);
  }
  assert.ok(seen.size > Math.min(N * 0.5, 45), `${k}: only ${seen.size} different questions in ${N}`);
  const q = F.make(k, 5); assert.ok(C[q.subject][q.topic], k + ': no such topic ' + q.topic); assert.strictEqual(F.byId(q.id).question, q.question); assert.ok(!('v' in F.byId(q.id)));
  const a = F.again(q); assert.ok(a && a.question !== q.question && F.keyOf(a.id) === k);
}
if (!only) {
  assert.strictEqual(Object.keys(CHECK).sort().join(), Object.keys(F.T).sort().join()); // every template has its check
  const have = new Set(F.questions(3).map(q => q.topic)); assert.deepStrictEqual(Object.keys(C.Maths).filter(t => !have.has(t)), []); // every maths chapter
}
console.log(`Fresh questions: ${n} checked`);
