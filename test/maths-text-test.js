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
assert.ok(/MATHS paper/.test(L.PROMPTS.practice('Quadratics', 'Maths', 'gcse', 'AQA', 2, 6)[1].content));
assert.ok(!/MATHS paper/.test(L.PROMPTS.practice('Cells', 'Biology', 'gcse', 'AQA', 2, 6)[1].content));
assert.strictEqual(L.PROMPTS.practice('x', 'Further Maths', 'alevel', 'AQA', 1, 5).effort, 'medium');
console.log('maths text test passed');
