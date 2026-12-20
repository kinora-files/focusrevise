// Checks Logic.fixBreaks: AI maths text tidied without harming real LaTeX.
const assert = require('assert');
const { fixBreaks } = require('../renderer/logic.js');
assert.strictEqual(fixBreaks('Find \\\\(\\\\int x \\\\, dx\\\\).'), 'Find \\(\\int x \\, dx\\).');
assert.strictEqual(fixBreaks('A curve. \\n (a) Find \\(\\nabla \\neq 1\\) [2] \\n(b) x'), 'A curve. \n (a) Find \\(\\nabla \\neq 1\\) [2] \n(b) x');
assert.strictEqual(fixBreaks('(a) Write it down. [1] (b) Show that \\(x = 2\\). [3] (c) Solve.'), '(a) Write it down. [1]\n(b) Show that \\(x = 2\\). [3]\n(c) Solve.');
assert.strictEqual(fixBreaks('A bag. (a) Find it. [1] (b) Go. [2]'), 'A bag.\n(a) Find it. [1]\n(b) Go. [2]');
assert.strictEqual(fixBreaks('Plain \\(x\\\\y\\) text [2] and more'), 'Plain \\(x\\\\y\\) text [2] and more');
assert.strictEqual(fixBreaks(undefined), '');
const L = require('../renderer/logic.js');
// A figure is mentioned but there is none.
const fig = (question, more = {}, drawn = false) => L.noFigure({ question, ...more }, drawn)?.question ?? null;
assert.strictEqual(fig('Figure 1 is not drawn accurately.\n\nIn triangle \\(ABC\\), \\(AB = 8\\) cm.'), 'In triangle \\(ABC\\), \\(AB = 8\\) cm.');
assert.strictEqual(fig('In triangle ABC, AB = 8 cm. Diagram not drawn to scale.\n(a) Find it. [2]'), 'In triangle ABC, AB = 8 cm. \n(a) Find it. [2]');
assert.strictEqual(fig('Triangle ABC (not to scale) has AB = 8.'), 'Triangle ABC has AB = 8.');
for (const t of ['Figure 1 shows a sector.', 'Use the diagram below.', 'The graph below shows sales.', 'Find the area shown in the diagram.']) assert.strictEqual(fig(t), null, t);
for (const t of ['With the use of a diagram, explain why price rises.', 'Find where the graph above the x-axis ends.', 'Give your answer to 3 significant figures.', 'Draw a diagram, not to scale, of the forces.']) assert.strictEqual(fig(t), t);
assert.strictEqual(fig('Use Figure 1 to find the mean.', { case_study: 'Figure 1: sales of 3, 5 and 10.' }), 'Use Figure 1 to find the mean.');
assert.strictEqual(fig('Figure 1 is not drawn accurately.', {}, true), 'Figure 1 is not drawn accurately.', 'a drawn figure keeps its note');
assert.ok(/MATHS paper/.test(L.PROMPTS.practice('Quadratics', 'Maths', 'gcse', 'AQA', 2, 6)[1].content));
assert.ok(!/MATHS paper/.test(L.PROMPTS.practice('Cells', 'Biology', 'gcse', 'AQA', 2, 6)[1].content));
assert.strictEqual(L.PROMPTS.practice('x', 'Further Maths', 'alevel', 'AQA', 1, 5).effort, 'high');
console.log('maths text test passed');

// ---------- Triangles drawn from the question's words; nothing when not sure ----------
const G = require('../renderer/graph.js'), says = t => (G.triangle(t).match(/aria-label="Triangle (.*?)\. Not drawn/) || [])[1] || null;
assert.strictEqual(says('In triangle \\(ABC\\), \\(AB = 8\\) cm, \\(AC = 5\\sqrt{3}\\) cm, and angle \\(BAC = 30^\\circ\\).\n\n(a) Work out the exact area. [2]\n(c) The point \\(D\\) lies on \\(BC\\).'), 'ABC: AB = 8 cm, AC = 5√3 cm, angle A = 30°');
assert.strictEqual(says('Triangle \\(PQR\\) is right-angled at \\(Q\\). \\(PQ = 5\\text{ cm}\\) and \\(QR = 12\\text{ cm}\\). Find \\(PR\\).'), 'PQR: PQ = 5 cm, QR = 12 cm, angle Q = 90°');
assert.strictEqual(says('In triangle \\(ABC\\), \\(AB = (x + 2)\\) cm, \\(AC = 2x\\) cm and \\(\\angle BAC = 60^{\\circ}\\).\n(a) Show that...'), 'ABC: AB = (x + 2) cm, AC = 2x cm, angle A = 60°');
assert.strictEqual(says('In triangle ABC, AB = 5 cm, BC = 7 cm and AC = 9 cm. Show that angle ABC = 95.7°.'), 'ABC: AB = 5 cm, BC = 7 cm, AC = 9 cm', 'an answer is never drawn');
assert.ok(says('In triangle ABC, AB = 10 cm, BC = 6 cm, angle BAC = 30° and angle ACB is obtuse. (a) Find it.'));
for (const t of ['In triangle ABC, AB = 10 cm, BC = 6 cm, angle BAC = 30°. (a) Find it.', 'In triangle ABC, AB = 2 cm, BC = 3 cm and AC = 9 cm. Find angle ABC.', 'In triangle \\(ABC\\), \\(\\overrightarrow{AB} = 2\\mathbf{i}\\) and \\(AC = 5\\).',
  'In triangle ABC, AB = 5 cm, AC = 6 cm, AD = 4 cm. Find BC.', 'Triangles ABC and DEF are similar. AB = 5 cm, BC = 6 cm.', 'In triangle ABC, AB = 8 cm, AC = 7 cm and angle BAC = 0.6.', 'Triangle ABC has vertices A(1, 2), B(3, 4) and C(5, 0).', 'Solve x^2 = 4.', '']) assert.strictEqual(G.triangle(t), '', t);
console.log('triangles passed');

// ---------- Sectors and circles: the same rule ----------
const sees = t => (G.shape(t).match(/aria-label="(.*?)\. Not drawn/) || [])[1] || null;
for (const [t, want] of [
  ['The sector \\(OAB\\) of a circle with centre \\(O\\) has radius \\(6\\) cm. Angle \\(AOB = 1.2\\) radians.\n(a) Find the arc length.', 'Sector OAB: radius 6 cm, angle 1.2 rad'],
  ['OPQ is a sector of a circle with centre O and radius r cm. Angle POQ = \\(\\frac{2\\pi}{3}\\) radians. Find its area.', 'Sector OPQ: radius r cm, angle 2π/3 rad'],
  ['A sector of a circle has radius 9 cm and an angle of 40°. Calculate the area.', 'Sector: radius 9 cm, angle 40°'],
  ['A, B and C are points on the circumference of a circle, centre O. AB is a diameter. Angle ABC = 35°. Find angle BAC.', 'Circle with centre O, points A, B, C: angle ABC = 35°, AB is a diameter'],
  ['ABCD is a cyclic quadrilateral. Angle ABC = (3x + 10)° and angle ADC = (2x + 20)°. Find the value of x.', 'Circle, points A, B, C, D: angle ABC = (3x + 10)°, angle ADC = (2x + 20)°'],
  ['A, B and C lie on a circle, centre O. B lies on the major arc AC. Angle AOC = 110°. Find angle ABC.', 'Circle with centre O, points A, C, B: angle AOC = 110°'],
  ['The circle C has centre A(3, -2) and passes through the point P(7, 1). (a) Find an equation for C.', 'Circle C on axes: A(3, -2), P(7, 1)'],
  ['The circle C has equation x^2 + y^2 - 6x + 4y - 12 = 0. Find the centre.', 'Circle C on axes: a sketch from its equation'],
  ['A circle has radius 7 cm. Work out its circumference.', 'Circle: radius 7 cm'],
  ['In triangle ABC, AB = 8 cm and AC = 7 cm. Angle BAC is 30°. Find BC.', 'Triangle ABC: AB = 8 cm, AC = 7 cm, angle A = 30°'],
  ['In triangle ABC, AB = 8 cm, AC = 7 cm and angle BAC = 0.6 radians. Find BC.', 'Triangle ABC: AB = 8 cm, AC = 7 cm, angle A = 0.6 rad'],
  ['A, B and C are points on a circle with centre O. PA and PB are tangents to the circle from an external point P. Angle APB = 50°.\n(a) Find angle OAB.\n(b) C is a point on the major arc AB. Find angle ACB.', 'Circle with centre O, points A, B, C: angle APB = 50°, PA is a tangent, PB is a tangent'],
  ['A, B, C and D are points on a circle with centre O. Angle BCD = 114°. (a) Find angle BAD.', 'Circle with centre O, points A, B, C, D: angle BCD = 114°'],
  ['ABCD is a cyclic quadrilateral. Angle ABC = 112°.\n(a) Find angle ADC.\n(b) Angle ACD = 38°. Find angle CAD.', 'Circle, points A, B, C, D: angle ABC = 112°'],
  ['The points A(-2, 1) and B(4, 7) are the ends of a diameter of circle C. (a) Find its centre.', 'Circle C on axes: A(-2, 1), B(4, 7)'],
  ['A, B, C and D are points on a circle. Chords AC and BD intersect at X. AX = 6 cm, XB = 4 cm and CX = 3 cm. (a) Find the length of XD.', 'Circle, points A, B, C, D: AX = 6 cm, XB = 4 cm, CX = 3 cm'],
]) assert.strictEqual(sees(t), want, t);
// Two pictures fit, a point is left over, the facts clash, or the picture would be the answer: nothing.
for (const t of ['A, B and C lie on a circle, centre O. Angle AOC = 110°. Find angle ABC.', 'The sector OAB of a circle has radius 6 cm and angle AOB = 1.2 radians. The point C lies on OB. Find AC.',
  'OAB is a sector of a circle with centre O and radius 10 cm. The arc AB has length 14 cm and angle AOB = 3 radians. Find the area.', 'ABCD is a cyclic quadrilateral. Angle ABC = 82° and angle ADC = 120°. Find angle BCD.',
  'The circle C has equation x^2 + y^2 = 25. Sketch C.', 'The circle C has equation x^2 + y^2 - 6x = 16. Show that C crosses the y-axis twice.', 'The circle C has equation x^2 + y^2 - 6x + k = 0. Find k.', 'The public sector spends 40% of GDP. Explain why.', 'A ball moves in a circle of radius 2 m. Find its speed.']) assert.strictEqual(G.shape(t), '', t);
// The places found really have the stated angle, measured on the finished drawing.
{
  const svg = G.shape('A, B and C lie on a circle, centre O. B lies on the major arc AC. Angle AOC = 110°. Find angle ABC.');
  const names = {}; for (const m of svg.matchAll(/<text x="([-\d.]+)" y="([-\d.]+)"[^>]*font-size="18"[^>]*>([A-Z])</g)) names[m[3]] = [+m[1], +m[2] - 6];
  const [, x, y] = svg.match(/<circle cx="([\d.]+)" cy="([\d.]+)"/).map(Number), way = p => Math.atan2(names[p][1] - y, names[p][0] - x) * 180 / Math.PI, gap = Math.abs(way('A') - way('C'));
  assert.ok(Math.abs(Math.min(gap, 360 - gap) - 110) < 1.5, 'angle AOC is really 110°');
}
console.log('sectors and circles passed');
