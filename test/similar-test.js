// Mark schemes that can be read, and "Similar question".
const assert = require('assert'), L = require('../renderer/logic.js'), katex = require('../renderer/vendor/katex/katex.min.js');
const F = '\\frac{2px - (p + 6)\\sqrt{x} + 3}{4x - 1}';
const draws = t => { try { katex.renderToString(t, { throwOnError: true, strict: 'ignore' }); return true; } catch { return false; } };

// Maths the AI wrote wrongly is mended, and never loses its fraction or root.
assert.ok(!draws(`\\text{${F}}`) && L.mendTex(`\\text{${F}}`) === F && draws(L.mendTex(`\\text{${F}}`)));
assert.ok(draws(L.mendTex(F.slice(0, -1))), 'a missing bracket');
assert.strictEqual(L.mendTex('\\frac{1}{2}}'), '\\frac{1}{2}');
assert.strictEqual(L.mendTex('5 \\text{ cm}'), '5 \\text{ cm}');
assert.strictEqual(L.mendTex('\\{1, 2\\}'), '\\{1, 2\\}');
assert.strictEqual(L.plainTex(F), '(2px - (p + 6)√x + 3)/(4x - 1)');
assert.strictEqual(L.plainTex('\\made x^{2} \\leq \\sqrt{x+1}'), 'x^2 ≤ √(x+1)');
assert.ok(L.plainTex('\\frac{') !== undefined && L.plainTex('x^') !== undefined && L.plainTex('\\') !== undefined, 'broken maths never hangs');
assert.ok(L.fixBreaks('A1 for \\\\frac{1}{\\\\sqrt{x}} (1)').includes('\\(\\frac{1}{\\sqrt{x}}\\)'), 'doubled backslashes');

// The user's question: lines under the part they belong to.
const q = { subject: 'Maths', type: 'calc', marks: 6, question: 'The function g.\n(a) Rationalise the denominator. Give your answer in the form A. [3]\n(b) Given that \\(g(4) = \\frac{11}{5}\\), find \\(p\\). [3]',
  mark_scheme: ['M1 for a (1)', 'M1 for b (1)', 'A1 for c (1)', 'M1 for d (1)', 'M1 for e (1)', 'A1 for p = 7 (1)'],
  model_answer: 'For part (a): Multiply by \\(2\\sqrt{x} - 1\\). The denominator becomes \\(4x - 1\\). Simplify. For part (b): Substitute \\(x = 4.5\\). \\(2p = 14\\), so \\(p = 7\\).' };
assert.deepStrictEqual(L.schemeParts(q).map(p => [p.part, p.marks, p.lines.length]), [['(a)', 3, 3], ['(b)', 3, 3]]);
assert.deepStrictEqual(L.schemeParts({ ...q, question: '(a) Go. (i) One. [2]\n(ii) Two. [1]\n(b) Three. [3]' }).map(p => p.part), ['(a)(i)', '(a)(ii)', '(b)']);
for (const odd of [{ question: 'Find x. [6]' }, { mark_scheme: q.mark_scheme.slice(1) }, { mark_scheme: ['(a) M1 for a (1)', ...q.mark_scheme.slice(1)] }, { mark_scheme: ['M2 for a (2)', 'M2 b (2)', 'M1 c (1)', 'A1 d (1)'] }, { mark_scheme: undefined }])
  assert.strictEqual(L.schemeParts({ ...q, ...odd }).length, 1, JSON.stringify(odd));
assert.deepStrictEqual(L.schemeParts(q).flatMap(p => p.lines), q.mark_scheme, 'no line lost');
assert.deepStrictEqual(L.answerSteps(q).split('\n'), ['For part (a): Multiply by \\(2\\sqrt{x} - 1\\).', 'The denominator becomes \\(4x - 1\\).', 'Simplify.', '', 'For part (b): Substitute \\(x = 4.5\\).', '\\(2p = 14\\), so \\(p = 7\\).']);
assert.ok(!L.answerSteps({ ...q, model_answer: 'Use the answer from part (b) here. Done.' }).includes('\n\n'));
assert.strictEqual(L.answerSteps({ subject: 'History', type: 'levels', model_answer: 'One. Two.' }), 'One. Two.');

// "Give your answer in the form" says how to write it: "No explanation needed" was wrong there.
assert.strictEqual(L.commandWord('Rationalise the denominator. Give your answer in the form A.'), null);
assert.strictEqual(L.commandWord('Give two reasons.').word, 'give');
assert.strictEqual(L.commandWord('Calculate the mass. Give your answer in g.').word, 'calculate');

// Similar question
const p = L.PROMPTS.similar({ ...q, stars: 3 }, 'Maths', 'alevel', 'Edexcel', ['An older one']), text = p[1].content;
assert.ok(/every number/.test(text) && text.includes('Rationalise the denominator') && text.includes('A1 for p = 7') && /An older one/.test(text) && /6 in total/.test(text) && p.schema && p.effort === 'high');
assert.ok(/change the example/.test(L.PROMPTS.similar({ ...q, subject: 'Biology' }, 'Biology', 'gcse', 'AQA')[1].content));
assert.ok(/MARK SCHEME: M1 for a/.test(L.PROMPTS.checkAnswers([q], 'Maths', 'alevel', 'Edexcel')[1].content));
console.log('similar test passed');
