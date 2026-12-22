// Star ratings, chapters and the "no copies" check.
const assert = require('assert');
const L = require('../renderer/logic.js'), L2 = require('../renderer/logic2.js');

// ---------- no copies ----------
const a = 'The curve \\(C\\) has equation \\(y = 3x^2 - 12x + 7\\). (a) Express \\(y\\) in the form \\(a(x + b)^2 + c\\), where a, b and c are integers. [3] (b) Hence write down the coordinates of the minimum point of C. [1]';
assert.ok(L.tooClose(a, a.replace('[3]', '(3 marks)').replace(/\\\(|\\\)/g, '')), 'same question, other layout');
assert.ok(L.tooClose(a, a.replace('3x^2 - 12x + 7', '5x^2 - 30x + 11')), 'only the numbers changed');
assert.ok(!L.tooClose(a, 'The curve C has equation y = x^2 + kx + 9, where k is a constant. Given that the equation y = 0 has no real roots, find the set of possible values of k. [4]'), 'same topic, new question');
assert.ok(!L.tooClose('Factorise x^2 + 5x + 6', 'Factorise x^2 - 7x + 12'), 'short skill questions may look alike');
assert.ok(!L.tooClose('Solve x^2 = 9', `${a} Solve x^2 = 9`), 'a short question inside a long one');

// ---------- stars ----------
assert.deepStrictEqual(L.stars({ stars: 4, marks: 2 }), { n: 4, about: false });
assert.deepStrictEqual(L.stars({ marks: 3, level: 'gcse' }), { n: 1, about: true });
assert.deepStrictEqual(L.stars({ marks: 25, level: 'alevel' }), { n: 5, about: true });
assert.strictEqual(L.stars({ stars: 9, options: ['a'] }), null);
assert.strictEqual(L.stars({}), null);

// ---------- built-in A-level Maths questions: two per chapter ----------
{
  const M = require('../renderer/mathsbook.js'), qs = M.questions();
  for (const b of L2.BOOK) {
    assert.ok(M.note(b.label), `${b.label}: exam note`);
    assert.ok(L.bankMatch(qs, { subject: 'Maths', level: 'alevel', topic: b.label }).length >= 2, `${b.label}: two questions`);
  }
  for (const q of qs) {
    assert.strictEqual([...q.question.matchAll(/(?<!\\sqrt)\[(\d+)\]/g)].reduce((n, m) => n + +m[1], 0), q.marks, `${q.id}: marks add up`);
    assert.strictEqual(L2.wrongSum(q), null, `${q.id}: sums`);
    assert.ok(q.stars >= 1 && q.stars <= 5 && !L.offCourse(q, q) && L.noFigure(q, !!q.graph) && L.fixBreaks(q.question) === q.question, `${q.id}: tidy`);
  }
  for (const b of L2.BOOK) assert.ok(L.mcqMatch(M.mcqs(), { subject: 'Maths', level: 'alevel', topic: b.label }).length, `${b.label}: multiple choice`);
  for (const q of M.mcqs()) assert.ok(L2.wrongSum(q) === null && !L.offCourse(q, q) && L.noFigure(q), `${q.id}: tidy`);
  // Sets are shared out between the ticked chapters; missing chapters go to the AI first.
  const six = L2.BOOK.slice(0, 6).map(b => b.label), topic = six.join(', '), pool = L.bankMatch(qs, { subject: 'Maths', level: 'alevel', topic });
  assert.strictEqual(new Set(L.spread(pool, topic, 6).map(q => q.chapters[0])).size, 6, 'six questions, six chapters');
  assert.strictEqual(L.spread(pool, topic, 50).length, pool.length, 'never the same one twice');
  const have = pool.filter(q => q.chapters[0] !== six[4]);
  assert.strictEqual(L.topicList(L.topicOrder(topic, have))[0], six[4], 'the chapter with no question comes first');
  assert.deepStrictEqual(L.topicList(L.topicOrder(topic)).sort(), [...six].sort(), 'no chapter lost');
  const ai = [0, 0, 1, 2].map((c, i) => ({ id: 'x' + i, subject: 'Maths', level: 'alevel', question: 'q', chapters: [six[c]], stars: i === 1 ? 4 : 2 })), three = six.slice(0, 3).join(', ');
  assert.deepStrictEqual(L.bestOf(ai, three, 3, 'harder').map(q => q.id).sort(), ['x1', 'x2', 'x3'], 'every chapter once, and the harder of two');
  assert.strictEqual(L.bestOf(ai, three, 1, 'mixed', [ai[0], ai[2]])[0].id, 'x3', 'the chapter still missing');
  assert.strictEqual(L.topicOrder('memory'), 'memory');
  assert.ok(L.suits({ stars: 4 }, 'harder') && !L.suits({ stars: 2 }, 'harder') && !L.suits({ stars: 4 }, 'easier') && L.suits({ stars: 4 }, 'mixed'));
  assert.ok(L.suits({ marks: 6, level: 'gcse' }, 'harder') && !L.suits({ marks: 2, level: 'gcse' }, 'harder'), 'no stars: by marks');
  assert.ok(/negative and fractional powers/.test(L.PROMPTS.practice(six[0], 'Maths', 'alevel', 'Edexcel', 2, 9)[1].content), 'the AI is told what the chapter is about');
  const diff = { question: 'X \\sim B(20, 0.35)', model_answer: '\\(P(X \\leq 9) - P(X \\leq 4) = 0.8782 - 0.1182\\)' };
  assert.strictEqual(L2.wrongSum(diff), null, 'a difference is not a wrong probability');
  assert.ok(L2.wrongSum({ ...diff, model_answer: '\\(P(X \\leq 4) = 0.8782\\)' }), 'a wrong one is still caught');
}

// ---------- picking chapters of the maths book ----------
{
  const am = (topic, question, chapters) => ({ subject: 'Maths', level: 'alevel', marks: 4, topic, question, ...(chapters ? { chapters } : {}) });
  const got = (q, topic) => L.bankMatch([q], { subject: q.subject, level: q.level, topic }).length === 1;
  const EXPR = 'Pure Year 1 Ch 1: Algebraic expressions', METH = 'Pure Year 1 Ch 7: Algebraic methods', METH2 = 'Pure Year 2 Ch 1: Algebraic methods', EQ = 'Pure Year 1 Ch 3: Equations and inequalities';
  const factor = am(METH, 'Use the factor theorem to show (x - 2) is a factor of the expression.', [METH]);
  assert.ok(!got(factor, EXPR) && !got(factor, 'Algebraic expressions') && !got(factor, METH2) && got(factor, METH), 'algebraic methods only when picked');
  assert.ok(!got(am(EXPR, 'q', [EXPR, METH]), EXPR) && got(am(EXPR, 'q', [EXPR, METH]), EXPR + ', ' + METH), 'no part from a chapter that was not picked');
  assert.ok(got(am('x', 'q', [METH2]), 'algebraic methods'), 'a bare title means both years');
  assert.ok(got(am('Differentiation', 'Find dy/dx'), 'Pure Year 1 Ch 12: Differentiation'), 'built-in questions still found');
  assert.ok(!got({ ...am('Cells', 'q'), subject: 'Biology' }, EXPR), 'a maths chapter finds nothing in another subject');
  assert.ok(got({ ...am('Vectors', 'Find AB'), level: 'gcse' }, 'Vectors'), 'GCSE still goes by words');
  assert.ok(got(am('SUVAT', 'q', [EQ]), 'suvat') && got(am('SUVAT', 'q', [EQ]), EXPR + ', suvat'), 'typed topics still work next to chapters');
  assert.deepStrictEqual(L.topicList(EQ + ', PPF and PED'), [EQ, 'PPF', 'PED']);
  assert.ok(/has not picked the others/.test(L.topicRule(EQ)) && !/has not picked/.test(L.topicRule('PPF')));
  const chk = t => L.PROMPTS.checkAnswers([{ question: 'q', marks: 1 }], 'Maths', 'alevel', 'Edexcel', t)[1].content;
  assert.ok(/student picked only/.test(chk(EXPR)) && !/student picked only/.test(chk('surds')) && !/student picked only/.test(chk('')));
  assert.strictEqual(new Set(L2.BOOK.map(b => b.label)).size, 45);
  assert.ok(L2.BOOK.every(b => !/[,;]/.test(b.label) && L2.bookChapters(b.label).length === 1));
}

// ---------- chapters ----------
const m = { subject: 'Maths', level: 'alevel', question: a, topic: 'Quadratics' };
assert.deepStrictEqual(L2.chapters({ ...m, chapters: ['Year 1 Ch 2 Quadratics', 'Year 1 Ch 6 Quadratics', 'Year 3 Ch 1 Made up'] }), { list: ['Pure Year 1 Ch 2: Quadratics'], about: false }, 'wrong numbers and made-up chapters are dropped');
assert.deepStrictEqual(L2.chapters({ ...m, chapters: [] }), { list: [], about: false });
assert.ok(L2.chapters(m).about && L2.chapters(m).list[0] === 'Pure Year 1 Ch 2: Quadratics');
assert.deepStrictEqual(L2.chapters({ subject: 'Biology', level: 'gcse', chapters: ['Cell biology', 'Cell biology'] }), { list: ['Cell biology'], about: false });

// ---------- the prompt ----------
const p = (...x) => L.PROMPTS.practice(...x)[1].content;
const alv = p('Circles', 'Maths', 'alevel', 'Edexcel', 2, 8, 'mixed', '', ['An old question about a circle']);
assert.ok(/must be NEW/.test(alv) && /An old question about a circle/.test(alv) && /Pure Year 1 Ch 6: Circles/.test(alv) && /A-level style/.test(alv));
const bio = p('Cells', 'Biology', 'gcse', 'AQA', 2, 6);
assert.ok(/must be NEW/.test(bio) && !/Year 1 Ch/.test(bio) && !/A-level style/.test(bio) && !/already had/.test(bio));
const q = L.cleanMCQ([{ question: 'Q?', options: ['1', '2', '3', '4'], answer: 0, stars: 3, chapters: ['Cells'] }], { subject: 'Biology', level: 'gcse' })[0];
assert.ok(q.stars === 3 && q.chapters[0] === 'Cells');

// ---------- answers checked by a second AI ----------
assert.ok(L.muddled({ model_answer: '48 < 8c. Let me re-calculate: c > 6' }) && L.muddled({ model_answer: 'Wait, 8c + 16' }) && L.muddled({ model_answer: 'Let us rewrite part b properly: Show' }));
assert.ok(!L.muddled({ model_answer: 'Rewrite the equation as x^2 = 9. The bus waits 5 minutes. Recalculating is not needed.' }));
const three = [{ question: 'a', marks: 3, stars: 4 }, { question: 'b', marks: 3, stars: 2 }, { question: 'c', marks: 3, stars: 2 }];
const kept = L.applyChecks(three, [{ n: 1, ok: true, stars: 2 }, { n: 2, ok: false, problem: 'wrong' }]);
assert.deepStrictEqual(kept.map(x => [x.question, x.stars, !!x.checked]), [['a', 3, true], ['c', 2, false]], 'wrong ones go; ones nobody checked are not called checked');
assert.strictEqual(L.applyChecks(three, null).length, 3);
const ck = L.PROMPTS.checkAnswers([{ question: 'Q1', marks: 2, model_answer: 'A1' }, { question: 'Q2', options: ['1', '2', '3', '4'], answer: 2, why: 'W' }], 'Maths', 'gcse', 'AQA');
assert.ok(/QUESTION 2[\s\S]*MARKED AS RIGHT: C/.test(ck[1].content) && ck.schema && ck.effort === 'medium');
assert.strictEqual(L.fixBreaks('equal roots.\\nFind \\(x \\nRightarrow y\\) \\(\\nu\\)'), 'equal roots.\nFind \\(x \\nRightarrow y\\) \\(\\nu\\)');
assert.strictEqual(L.fixBreaks('Line \\AB\\ here. \\( (a) \\) Find'), 'Line \\(AB\\) here.\n(a) Find');

// ---------- stays on the course ----------
const onCourse = { subject: 'Maths', level: 'alevel', topic: 'Vectors' };
assert.ok(L.offCourse({ question: 'q', model_answer: 'Use the scalar product' }, onCourse));
assert.ok(L.offCourse({ question: 'q', model_answer: '\\(\\overrightarrow{AB} \\cdot \\overrightarrow{AC}\\)' }, onCourse));
assert.ok(!L.offCourse({ question: 'Show that the product of the gradients is -1. \\(3 \\cdot 4\\)', model_answer: '\\(\\int_1^2 x dx\\)' }, onCourse));
assert.ok(!L.offCourse({ question: 'scalar product' }, { ...onCourse, subject: 'Further Maths' }) && !L.offCourse({ question: 'Prove by induction' }, { ...onCourse, topic: 'proof by induction' }));
assert.ok(L.offCourse({ question: '\\(\\frac{dy}{dx}\\)' }, { subject: 'Maths', level: 'gcse', topic: '' }));
assert.strictEqual(L.fixBreaks('origin \\(O\\). \\\\ Given \\(\\begin{pmatrix} 1 \\\\ 2 \\end{pmatrix}\\): \\\\ (a) Find it. \\\\ [4 marks] \\\\ (b) Next. [1 mark]'), 'origin \\(O\\).\nGiven \\(\\begin{pmatrix} 1 \\\\ 2 \\end{pmatrix}\\):\n(a) Find it. [4]\n(b) Next. [1]');
assert.strictEqual(L.fixBreaks('Find \\(\\frac{dy}{dx}$ in terms of \\(t\\). So \\(x = 2\\> or \\(/ln 1 = 0\\). Cost \\(x\\) is $5.'), 'Find \\(\\frac{dy}{dx}\\) in terms of \\(t\\). So \\(x = 2\\) or \\(\\ln 1 = 0\\). Cost \\(x\\) is $5.');

// ---------- the app does the sums itself ----------
const L2s = require('../renderer/logic2.js'), bad = (a, q = '') => L2s.wrongSum({ question: q, model_answer: a });
assert.ok(bad('\\(18000 - 960 = 17140\\)') && bad('\\(\\frac{254}{3} - 4 = \\frac{248}{3}\\)') && bad('\\(\\sqrt{49} = 8\\)') && bad('\\(3 \\times 2^{4} = 49\\)'));
for (const ok of ['\\(18000 - 960 = 17040\\)', '\\(\\frac{254}{3} - 4 = \\frac{242}{3}\\)', '\\(\\sqrt{98} = 7\\sqrt{2}\\)', '\\(\\frac{1.18^2}{0.45} = 3.1 \\text{ m s}^{-2}\\)',
  '\\(1{,}200 \\times 3 = 3600\\)', '\\(x = 3 \\pm 2 = 5\\)', '\\(\\sin 30 = 0.5\\)', '\\(17 \\div 3 = 5.67\\)', '\\(-3^2 = -9\\)', 'The ratio \\(1 : 2\\)', '\\(5 \\text{ km} = 5000 \\text{ m}\\)', '\\(\\pi \\times 3^2 = 28.3\\)']) assert.strictEqual(bad(ok), null, ok);
const bq = '\\(X \\sim B(40, 0.15)\\)';
assert.ok(bad('\\(P(X \\le 3) = 0.1281\\)', bq)); assert.strictEqual(bad('\\(P(X \\le 3) = 0.1302\\)', bq), null);
assert.strictEqual(bad('\\(P(X \\le 3) = 0.1281\\)', bq + ' and \\(B(30, 0.2)\\)'), null, 'two distributions: not sure, so leave it');
assert.ok(bad('\\(P(X > 110) = 0.1587\\)', '\\(X \\sim N(100, 5^2)\\)')); assert.strictEqual(bad('\\(P(X > 110) = 0.0228\\)', '\\(X \\sim N(100, 25)\\)'), null);
assert.ok(!L.offCourse({ question: '\\(\\mathbf{r} = (t^3 - 6t^2)\\mathbf{i} + 4\\mathbf{j}\\)' }, onCourse) && L.offCourse({ question: '\\(\\mathbf{r} = \\mathbf{a} + \\lambda \\mathbf{b}\\)' }, onCourse));
assert.strictEqual(L.fixBreaks('A student dissolves \\(4.25 \\text{ g}\\text{ of pure salt in water to make } 250 \\text{ cm}^3\\text{. Find the concentration.}'), 'A student dissolves \\(4.25 \\text{ g}\\) of pure salt in water to make \\( 250 \\text{ cm}^3\\). Find the concentration.');
assert.strictEqual(L.fixBreaks('\\(\\frac{\\text{number of moles}}{2}\\)'), '\\(\\frac{\\text{number of moles}}{2}\\)');
assert.strictEqual(L.fixBreaks('Use k = \\mu + 2\\sigma and z = \\frac{20 - 23}{6}.'), 'Use \\(k = \\mu + 2\\sigma\\) and \\(z = \\frac{20 - 23}{6}\\).');
assert.strictEqual(L.fixBreaks('(a) Find a value of \\int_{0}^{\\frac{\\pi}{6}} \\cos^3 x \\, dx. [5]\n(b) Given \\frac{dh}{dt} = \\frac{3\\sqrt{h}}{t^2} for t \\ge 1, find h.'), '(a) Find a value of \\(\\int_{0}^{\\frac{\\pi}{6}} \\cos^3 x \\, dx\\). [5]\n(b) Given \\(\\frac{dh}{dt} = \\frac{3\\sqrt{h}}{t^2}\\) for \\(t \\ge 1\\), find h.');
assert.strictEqual(L.fixBreaks('A firm sells 20 units at 5 pounds. I think A = 3.'), 'A firm sells 20 units at 5 pounds. I think A = 3.');

assert.strictEqual(L.fixBreaks('Find it. \\([3]\\)\n(b) Next [2 marks]'), 'Find it. [3]\n(b) Next [2]');

// ---------- the main AI hangs: wait once, then use the quick model for 10 minutes ----------
(async () => {
  const ai = require('../ai.js'), real = global.fetch, models = [], was = ai.retry.timeout;
  ai.retry.timeout = 40; ai.retry.slowUntil = 0;
  global.fetch = (u, o) => { const m = JSON.parse(o.body).model; models.push(m);
    return /lite/.test(m) ? Promise.resolve(new Response(JSON.stringify({ choices: [{ message: { content: '{"ok":1}' } }] }))) : new Promise((r, x) => o.signal.addEventListener('abort', () => x(Object.assign(new Error('aborted'), { name: 'AbortError' })))); };
  const ask = () => ai.chat({ provider: 'gemini', key: 'k' }, [{ role: 'user', content: 'hi' }], { json: true });
  await ask(); await ask();
  global.fetch = real; ai.retry.timeout = was; ai.retry.slowUntil = 0;
  assert.deepStrictEqual(models, ['gemini-flash-latest', 'gemini-flash-lite-latest', 'gemini-flash-lite-latest']);
  console.log('original test passed');
})().catch(e => { console.error(e); process.exit(1); });
