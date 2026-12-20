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
