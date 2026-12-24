// The many ways students write one answer. The kinds of pair come from what open answer checkers test (Math-Verify, STACK).
'use strict';
const assert = require('assert');
const L3 = require('../renderer/logic3.js');

const waiting = new Map(); let onMsg, n = 0;
process.parentPort = { on: (_e, f) => { onMsg = f; }, postMessage: m => { waiting.get(m.id)?.(m); waiting.delete(m.id); } };
require('../math-worker.js');
const run = args => new Promise(ok => { const id = ++n; waiting.set(id, m => ok(m.ok ? m.data.equal : null)); onMsg({ data: { id, op: 'check', args } }); });
const list = s => s.trim().split(/\n| ;; /).map(l => l.trim().split(' ~ '));

const SAME = list(String.raw`
  7425000 ~ 7,425,000 ;; 1000 ~ 1 000 ;; 0.4 ~ .4 ;; \cfrac{1}{3} ~ 1/3 ;; \dfrac{1}{3} ~ 1/3 ;; \frac3{3} ~ 1 ;; \sqrt3 ~ 3^(1/2) ;; \sqrt{12} ~ 2\sqrt3
  2√3 ~ √12 ;; 1/√2 ~ √2/2 ;; (x-2)(x+3) ~ x²+x-6 ;; x²+x−6 ~ (x+3)(x−2) ;; 2x ~ 2*x ;; 2x ~ 2×x ;; 2x ~ 2·x ;; 3x^2y ~ 3yx²
  e^{-t}\sin(3t) ~ e^(-t)*sin(3t) ;; sin 2x ~ 2 sin x cos x ;; sin(x)^2+cos(x)^2 ~ 1 ;; sin²x ~ (sin x)^2 ;; sin^{-1}(1/2) ~ pi/6
  \sin^{-1}(\frac12) ~ \frac{\pi}{6} ;; arctan 1 ~ π/4 ;; tan x ~ sin x/cos x ;; 2 cos 3x ~ 2cos(3x) ;; ln(x²) ~ 2ln x ;; ln 6 - ln 2 ~ ln 3
  \ln\frac{6}{2} ~ ln3 ;; log_2 8 ~ 3 ;; \log_{2}(8) ~ 3 ;; log₂8 ~ 3 ;; \log_{10}100 ~ 2 ;; lg 100 ~ 2 ;; e^{2 ln x} ~ x^2 ;; e^(x+1) ~ e*e^x
  exp(2x) ~ e^{2x} ;; x^(1/2) ~ √x ;; x^{-2} ~ 1/x² ;; x⁻² ~ 1/x^2 ;; x½ ~ x/2 ;; ½ ~ 0.5 ;; ¾x ~ 3x/4 ;; 1.2×10^3 ~ 1200 ;; 1.2 x 10^3 ~ 1200
  1.2e3 ~ 1200 ;; 6.02\times10^{23} ~ 6.02*10^23 ;; 50% ~ 0.5 ;; 50\% ~ 1/2 ;; -5 ~ −5 ;; -5 ~ –5 ;; x = 5 ~ 5 ;; x=5 ~ 5=x ;; y = 3x - 2 ~ 3x - y = 2
  y-3=2(x-1) ~ y=2x+1 ;; 2y = 4x + 2 ~ y=2x+1 ;; x>2 ~ 2<x ;; x ≥ 2 ~ x >= 2 ;; x=>2 ~ x>=2 ;; -3 ≤ x < 4 ~ x >= -3 and x < 4 ;; x<-3 or x>3 ~ x^2>9
  {x : x > 2} ~ x>2 ;; (2, ∞) ~ x>2 ;; [1,2) ~ 1<=x<2 ;; x ∈ [1,2) ~ 1≤x<2 ;; x = ±3 ~ x^2=9 ;; x = 3, x = -3 ~ x=±3 ;; x=3 and x=-3 ~ x=±3
  (2, 3) ~ (2,3) ;; (1/2, 3) ~ (0.5,3) ;; (2;3) ~ (2,3) ;; 2i+3j ~ 3j+2i ;; 2\mathbf{i}+3\mathbf{j} ~ 2i+3j ;; 2\mathbf i - \mathbf j ~ 2i-j
  \binom{5}{2} ~ 10 ;; 5C2 ~ 10 ;; 5! ~ 120 ;; |−3| ~ 3 ;; |x-1| ~ abs(1-x) ;; f(x)=x^2 ~ x^2 ;; \frac{dy}{dx}=2x ~ 2x ;; dy/dx = 2x ~ 2x ;; P = 3 ~ 3
  a/b/c ~ a/(bc) ;; 1/2x ~ x/2 ;; 1/(2x) ~ 0.5/x ;; \frac{x+1}{x-1} ~ 1+2/(x-1) ;; x(x+1) ~ x²+x ;; t(t-1) ~ t^2-t ;; 2(3) ~ 6 ;; (2)(3) ~ 6
  3(2x+1)=15 ~ x=2 ;; 5 = x ~ x = 5 ;; \left(x+1\right)^{2} ~ x²+2x+1 ;; \left\{\frac{1}{2}\right\} ~ 1/2 ;; \text{x}=2 ~ x=2 ;; x = 2 cm ~ x=2
  8x^{3}\, ~ 8x³ ;; √(x²+1) ~ (x^2+1)^0.5 ;; √2x ~ √2*x ;; cos^2 x ~ 1 - sin^2 x ;; sec²x ~ 1+tan²x ;; cosec x ~ 1/sin x ;; cot x ~ 1/tan x
  \operatorname{cosec}x ~ 1/sin x ;; 4x^3/3+c ~ 4/3 x^3 + c ;; 4/3x³ + c ~ (4x^3)/3 + C ;; 2^{x+1} ~ 2*2^x ;; 10^-3 ~ 0.001 ;; 10^{−3} ~ 1/1000 ;; ab ~ ba
  vt ~ v*t ;; u+at ~ at+u ;; xe^x ~ x*e^x ;; xe^{x}+e^{x} ~ (x+1)e^x ;; pi r^2 ~ πr² ;; 2πr ~ 2 pi r ;; π/3 rad ~ π/3 ;; n(n+1)/2 ~ (n²+n)/2 ;; 2++3 ~ 5
  2--3 ~ 5 ;; 3 1/2 ~ 3.5 ;; q=50-2p ~ 2p+q=50 ;; Q_d=50-2P ~ Q_d=2(25-P) ;; xsin x ~ x*sin(x) ;; xsinx ~ x sin x ;; xln x - x ~ x(ln x - 1)
  2sin x cos 3x ~ 2 cos(3x) sin(x) ;; sin pi/3 ~ √3/2 ;; cos 2π/3 ~ -1/2 ;; sin(π/3) ~ √3/2 ;; 3 sin 2θ ~ 3\sin(2\theta) ;; sin x + 1 ~ 1 + sin(x)
  sin 2(x+1) ~ sin(2x+2) ;; e^x sin x ~ sin(x) e^x ;; e^{2x}(2x+1) ~ 2xe^(2x)+e^(2x) ;; 2e-3 ~ 2e - 3 ;; 3e^2-1 ~ 3*e^2 - 1 ;; log 2 + log 5 ~ 1
  log2(8) ~ 3 ;; log_a x + log_a y ~ log_a (xy) ;; 2 log_3 x ~ log_3 x^2 ;; \frac{1}{2}\ln|2x+1|+c ~ 0.5 ln(abs(2x+1)) + c ;; sin^2 x/2 ~ (1-cos 2x)/4
  tan^2x+1 ~ sec^2x ;; (sin x)(cos x) ~ 0.5 sin 2x ;; \sqrt{x+1} ~ (x+1)^(1/2) ;; sqrt 2 ~ √2 ;; sqrt2/2 ~ 1/√2 ;; 2sqrt(3) ~ √12 ;; 5√2/2 ~ 5/√2
  x = 2, y = 3 ~ (2, 3) ;; x=2 and y=3 ~ y=3, x=2 ;; (-∞, 2) ∪ (5, ∞) ~ x<2 or x>5 ;; x_1 + x_2 ~ x_2 + x_1 ;; u_{n+1} ~ u_(n+1)
  f^{-1}(x)=(x-1)/2 ~ (x-1)/2 ;; -2^2 ~ -4 ;; 3(x-1)^2+4 ~ 3x²-6x+7 ;; 1,2 ~ 2,1 ;; P=0.25 ~ 1/4 ;; 2½ ~ 5/2`);
const DIFFERENT = list(String.raw`
  (2, 3) ~ (3, 2) ;; (x+1)/(x-1) ~ x+1/x-1 ;; x^2=4 ~ x=2 ;; (x+1)² ~ x²+1 ;; 0.333 ~ 1/3 ;; √4x ~ 2√x ;; 2^x+1 ~ 2^(x+1) ;; ab^2 ~ (ab)^2 ;; 60° ~ pi/3
  180° ~ π ;; ln(x+1) ~ ln x+1 ;; f(3)=7 ~ 7 ;; -x^2 ~ (-x)^2`);
const UNREADABLE = list(String.raw`
  \int 2x dx ~ x^2 ;; \sum ~ 1 ;; x+ ~ x ;; ((x) ~ x ;; x=2 or y=3 ~ (2,3) ;; 0.25 (2 d.p.) ~ 1/4`);

setTimeout(() => { console.error('maths checker took too long'); process.exit(1); }, 100000).unref();
(async () => {
  const bad = [];
  for (const [set, want] of [[SAME, true], [DIFFERENT, false], [UNREADABLE, null]]) for (const [a, b] of set) {
    const got = await run({ a: L3.toSympy(a), b: L3.toSympy(b) });
    if (got !== want) bad.push(`${a} ~ ${b}: ${got}, not ${want}`);
  }
  // Number, set and pair questions are checked without the engine.
  const quick = (q, a, want) => { if (L3.quickCheck(q, a) !== want) bad.push(`quick ${JSON.stringify(q)}: ${a}`); };
  for (const [v, ...ways] of [[0.5, '½', '.5', 'x = .5', '1/2', '\\frac12', '1 / 2'], [2.5, '2½', '2 1/2', '10/4'], [-3, 'x = - 3', '−3'], [1200, '1.2 × 10^3', '1.2x10^3', '1.2 × 10³', '1 200', '£1,200.00'], [0.0012, '1.2 × 10⁻³'], [3, 'x₁ = 3', 'x_1 = 3']]) for (const w of ways) quick({ kind: 'number', value: v }, w, true);
  for (const w of ['5 or 4', '', 'five', '-5']) quick({ kind: 'number', value: 5 }, w, false);
  for (const w of ['±2', 'x = 2, -2', 'x₁ = - 2, x₂ = 2']) quick({ kind: 'set', values: [2, -2] }, w, true);
  for (const w of ['(1/2, -3)', 'x = ½, y = -3', '0.5, -3', 'x: .5, y: -3']) quick({ kind: 'pair', values: { x: 0.5, y: -3 } }, w, true);
  quick({ kind: 'pair', values: { x: 0.5, y: -3 } }, '-3, 0.5', false);
  assert.deepStrictEqual(bad, []);
  console.log('ways of writing maths test passed'); process.exit(0);
})();
