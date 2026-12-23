// A-level Economics, Business and Psychology: real exam-board levels, separate evaluation marks, whole topic names, built-in questions.
'use strict';
const assert = require('assert');
const L = require('../renderer/logic.js'), S = require('../renderer/subjectbook.js'), T = require('../renderer/topiclist.js');
const Graph = require('../renderer/graph.js');

const econ = { subject: 'Economics', level: 'alevel', board: 'Edexcel' };
// Levels: the board's own, and the old even ones everywhere else.
const bands = L.defaultBands(25, econ);
assert.strictEqual(L.bandsText(bands), '1-4, 5-8, 9-12, 13-16 + 1-3, 4-6, 7-9');
assert.deepStrictEqual(L.parseBands(L.bandsText(bands), 25), bands);
assert.strictEqual(L.bandsText(L.defaultBands(15, { ...econ, board: 'AQA' })), '1-5, 6-10, 11-15');
assert.strictEqual(L.bandsText(L.defaultBands(20, { ...econ, subject: 'Business' })), '1-4, 5-8, 9-14, 15-20');
assert.deepStrictEqual(L.defaultBands(9, { ...econ, level: 'gcse' }), L.defaultBands(9));
assert.strictEqual(L.parseBands('1-4 + 1-3', 25), null);
assert.strictEqual(L.parseBands('1-4 + ', 4), null);
// Two scales add up; no evaluation means no evaluation marks.
assert.strictEqual(L.cleanMark({ type: 'levels', level: 3, within: 'mid', ev_level: 2, ev_within: 'low' }, 25, bands).awarded, 14);
assert.strictEqual(L.cleanMark({ type: 'levels', level: 4, within: 'high', ev_level: 0, ev_within: 'high' }, 25, bands).awarded, 16);
assert.strictEqual(L.cleanMark({ type: 'levels', level: 4, within: 'high', ev_level: 3, ev_within: 'high' }, 25, bands).awarded, 25);
const m = L.PROMPTS.mark({ ...econ, question: 'Evaluate x', marks: 25, type: 'levels', bands, answer: 'a' });
assert.ok(/ev_level/.test(m[1].content) && m.schema.properties.ev_level && /Level 4: 13-16/.test(m[1].content) && !/Level 5/.test(m[1].content));
const m2 = L.PROMPTS.mark({ subject: 'Psychology', level: 'alevel', board: 'AQA', question: 'Discuss x', marks: 16, type: 'levels', bands: L.defaultBands(16), answer: 'a' });
assert.ok(!m2.schema.properties.ev_level && /10 for evaluation/.test(m2[1].content));
// The AI's made-up levels are replaced; right ones are kept.
const q = { type: 'levels', marks: 25, question: 'Evaluate x', mark_scheme: ['Level 1 (1-10 marks): a', 'Level 2 (11-25 marks): b', 'Application level 1-2 (3-4 marks): c', 'Tax shifts supply'] };
const fixed = L.boardLevels(q, econ);
assert.deepStrictEqual(L.schemeBands(fixed.mark_scheme, 25), bands);
assert.strictEqual(fixed.mark_scheme.filter(x => /^Tax|^Appl/.test(x)).join(), 'Tax shifts supply');
assert.strictEqual(L.boardLevels(fixed, econ), fixed);
assert.strictEqual(L.schemePoints(fixed.mark_scheme).points.length, 0);
// Mark scheme lines the AI writes: "(1 mark)", "(1) ... (1 mark)", "1 mark for".
assert.deepStrictEqual(L.schemePoints(['A (1 mark)', '(1) B (1 mark)', '2 marks for C', 'D (1)', 'M1 E']).points.map(p => p.marks), [1, 1, 2, 1, 1]);
assert.strictEqual(L.plainNumbers('costs \\(50000\\), up \\(12.5\\%\\), 15\\% and \\(x^2\\) in \\(2024\\)'), 'costs 50,000, up 12.5%, 15% and \\(x^2\\) in 2024');
// Topics from the list stay whole; typed ones still split.
assert.deepStrictEqual(L.topicList('Merit and demerit goods, PPF and PED'), ['Merit and demerit goods', 'PPF', 'PED']);
const goods = L.topicParts('Merit and demerit goods');
assert.ok(!L.topicMatch({ topic: 'Public goods and free riders', question: 'x' }, goods) && L.topicMatch({ topic: 'Merit and demerit goods', question: 'x' }, goods));
for (const s of Object.keys(S.NOTES)) {
  const all = T[s].alevel, heads = T.groups(s);
  assert.deepStrictEqual(heads.flatMap(([, t]) => t), all); assert.strictEqual(new Set(all).size, all.length);
  assert.ok(!all.some(t => t.startsWith('#')), s);
  for (const t of all) assert.strictEqual(L.topicList(L.plainTopic(t)).length, 1, t); // picked from the list: one topic
  for (const t of Object.keys(S.NOTES[s])) assert.ok(all.includes(t), `note for an unknown topic: ${t}`);
}
assert.strictEqual(T.groups('Biology'), null);
assert.ok(L.PROMPTS.practice('Monopoly', 'Economics', 'alevel', 'Edexcel', 3, 12)[1].content.includes(S.note('Monopoly')));
assert.ok(!/25 marks: /.test(L.PROMPTS.practice('Monopoly', 'Economics', 'alevel', 'Edexcel', 3, 12)[1].content));
// Built-in questions: marks add up, levels fit the board, picked topics find them, options are sound.
for (const board of ['AQA', 'Edexcel', 'OCR']) for (const x of S.questions(board)) {
  const at = `${board} ${x.id} ${x.topic}`;
  assert.ok(T[x.subject].alevel.includes(x.topic) && x.model_answer && x.stars, at);
  assert.ok(L.bankMatch([x], { subject: x.subject, level: 'alevel', topic: x.topic }).length, at);
  if (x.type === 'levels') assert.ok(L.schemeBands(x.mark_scheme, x.marks), at);
  else { const p = L.schemePoints(x.mark_scheme), n = p.points.reduce((a, b) => a + b.marks, 0); assert.ok(Math.min(n, p.cap) === x.marks, `${at}: ${n} of ${x.marks}`); }
  if (x.answer_graph) assert.ok(Graph.pointsFit(x.answer_graph), at);
}
// Every topic has its own questions of both kinds, and picking a topic never brings a question on another one.
global.window = {}; require('../renderer/mcq.js'); require('../renderer/mcq2.js');
const builtIn = [...global.window.MCQ.map(L.fromMCQ), ...S.mcqs(), ...S.questions('Edexcel')];
for (const s of Object.keys(S.NOTES)) for (const t of T[s].alevel) {
  assert.ok(S.note(t) && S.mcqs().concat(global.window.MCQ.map(L.fromMCQ)).some(q => q.topic === t) && builtIn.some(q => q.marks && q.topic === t), `nothing built in for: ${t}`);
  for (const q of L.mcqMatch(builtIn, { subject: s, level: 'alevel', topic: L.plainTopic(t) })) assert.strictEqual(q.topic, t);
}
assert.deepStrictEqual([...new Set(L.mcqMatch(builtIn, { subject: 'Economics', level: 'alevel', topic: 'PPF and PED' }).map(q => q.topic))].sort(), ['Price elasticity of demand', 'Production possibility frontiers']);
for (const x of S.mcqs()) assert.ok(T[x.subject].alevel.includes(x.topic) && x.options.length === 4 && new Set(x.options).size === 4 && x.why, x.id);
assert.strictEqual(L.schemeBands(S.questions('Edexcel').find(x => x.marks === 25).mark_scheme, 25).length, 7);
// A labelled point beside the crossing makes the diagram wrong. Points along one line, or on two PPFs, are fine.
const sd = (x, more = []) => ({ x: [0, 10], y: [0, 10], numbers: false, lines: [{ label: 'D', points: [[1, 9], [9, 1]] }, { label: 'S', points: [[1, 1], [9, 9]] }, ...more], points: [{ x, y: 5, label: 'Q1' }] });
assert.ok(Graph.pointsFit(sd(5)) && !Graph.pointsFit(sd(4)));
assert.ok(Graph.pointsFit(sd(3, [{ label: 'Pmax', points: [[0, 3], [10, 3]] }])));
assert.ok(Graph.pointsFit({ ...sd(4), lines: [{ label: 'D', points: [[1, 9], [9, 1]] }] }) && !Graph.pointsFit(null));
assert.ok(Graph.pointsFit({ ...sd(4), lines: [4, 6].map(r => ({ label: 'PPF', curve: true, points: [[0, r], [r / 2, r * 0.8], [r, 0]] })) }));
// Edexcel Economics marks 8-mark questions by points; other papers use levels there.
const ab = board => ({ level: 'alevel', board });
assert.strictEqual(L.markType('Examine two effects of a rise in price.', 8, 'Economics', ab('Edexcel')), 'points');
assert.strictEqual(L.markType('Assess the effect of a rise in price.', 8, 'Business', ab('Edexcel')), 'levels');
const eight = L.boardLevels({ type: 'levels', marks: 8, question: 'Examine two effects.', mark_scheme: ['Level 1: 1-2 marks', 'Demand falls (1)'] }, { subject: 'Economics', ...ab('Edexcel') });
assert.ok(eight.type === 'points' && eight.mark_scheme.join() === 'Demand falls (1)');
// What students lose marks on: every note is for a real topic, and reaches the questions and the explanations.
const M = require('../renderer/mathsbook.js');
for (const s of Object.keys(S.LOST)) for (const x of Object.keys(S.LOST[s])) assert.ok(T[s].alevel.some(o => L.plainTopic(o) === L.plainTopic(x)), `lost marks for an unknown topic: ${x}`);
const L2 = require('../renderer/logic2.js'), chapters = L2.BOOK.map(x => x.label).filter(x => M.note(x));
assert.ok(chapters.length >= 40 && chapters.every(x => M.lost(x)), 'a maths chapter has no lost marks: ' + chapters.filter(x => !M.lost(x)));
assert.ok(S.lost('Monopoly') && !S.lost('Not a topic'));
assert.ok(L.PROMPTS.practice('Monopoly', 'Economics', 'alevel', 'Edexcel', 3, 12)[1].content.includes(S.lost('Monopoly')));
assert.ok(L.PROMPTS.explain('Monopoly', 'Economics', 'alevel', 'Edexcel').some(m => m.content.includes(S.lost('Monopoly'))));
assert.ok(!L.PROMPTS.explain('Not a topic', 'Economics', 'alevel', 'Edexcel').some(m => m.content.includes('examiners report')));
// A binomial critical region that is one out is caught; the right one, and one-tailed ones, pass.
const region = (n, p, pct, h1, r) => L2.wrongSum({ question: `Using a \\(${pct}\\%\\) significance level, find the critical region.`, model_answer: `\\(X \\sim B(${n}, ${p})\\). \\(H_1: p ${h1} ${p}\\).\nThe critical region is ${r}.` });
assert.ok(region(40, 0.15, 10, '\\neq', '\\(X \\le 2\\) and \\(X \\ge 10\\)'));
assert.strictEqual(region(40, 0.15, 10, '\\neq', '\\(X \\le 2\\) and \\(X \\ge 11\\)'), null);
assert.strictEqual(region(20, 0.2, 5, '>', '\\(X \\ge 8\\)'), null);
assert.strictEqual(region(20, 0.2, 5, '>', '\\(X > 7\\)'), null);
assert.ok(region(20, 0.2, 5, '>', '\\(X \\ge 7\\)') && region(20, 0.2, 5, '>', '\\(X \\ge 9\\)'));
// Built-in diagrams: every point on its crossing; the closest name wins; other topics get none.
for (const d of S.DRAW) { const g = d.make(); assert.ok(Graph.pointsFit(g) && Graph.svg(g), `diagram: ${d.name}`); assert.ok(![...g.points, ...g.lines].some(x => /[*]/.test(x.label)), d.name); }
assert.ok(/^Natural/.test(S.diagram('Natural monopoly').title) && /^Monopoly/.test(S.diagram('monopoly power').title) && S.diagram('PPF') && /elastic/.test(S.diagram('Price elasticity of demand').title) && !S.diagram('Income elasticity of demand') && !S.diagram(''));
// Maths sent without its markers is wrapped; words, and maths that has them, are left alone.
assert.strictEqual(L.wrapTex('\\frac{1}{\\cos x}'), '\\(\\frac{1}{\\cos x}\\)');
for (const s of ['Divide \\(a^2\\) by b', 'The area under a curve', 'Use \\sin for the opposite side', '£5', 'a = b']) assert.strictEqual(L.wrapTex(s), s);
assert.ok(L.PROMPTS.essay({ subject: 'Business', level: 'alevel', board: 'Edexcel', question: 'q', marks: 20, caseStudy: '' })[1].content.includes('4 for knowledge'));
assert.ok(L.PROMPTS.explain('Monopoly', 'Economics', 'alevel', 'Edexcel')[1].content.includes(S.note('Monopoly')));
// An A mark brings the M marks just before it in the same part, and nothing else.
const pt = (type, part, awarded) => ({ type, point: `(${part}) x`, marks: awarded ? 1 : 0, awarded });
const got = (...p) => L.cleanMark({ type: 'calc', points: p }, 8).awarded;
assert.strictEqual(got(pt('M1', 'a', false), pt('M1', 'a', false), pt('A1', 'a', true)), 3);
assert.strictEqual(got(pt('M1', 'a', false), pt('A1', 'a', false), pt('A1', 'b', true)), 1);
assert.strictEqual(got(pt('M1', 'a', false), pt('A1', 'b', true)), 1);
assert.strictEqual(got(pt('M1', 'a', true), pt('A1', 'a', false)), 1);
// Maths left bare inside a sentence is drawn; ordinary words, money and file paths are not touched.
const segs = s => L.mathSegments(s).map(x => (x.tex !== undefined ? `<${x.tex}>` : x.text)).join('');
assert.strictEqual(segs('Change in demand: \\frac{350 - 500}{500} \\times 100 = -30\\% (1)'), 'Change in demand: <\\frac{350 - 500}{500} \\times 100 = -30\\% (1)>'.replace(' (1)>', ' (1)>'));
assert.strictEqual(segs('Give a \\sqrt{2} here'), 'Give a <\\sqrt{2}> here');
for (const s of ['It costs £5 (a lot) and I left', 'C:\\temp\\pictures', 'x = 2 so y = 3']) assert.strictEqual(segs(s), s);
assert.strictEqual(segs('Use \\(x^2\\) then \\frac{1}{2}.'), 'Use <x^2> then <\\frac{1}{2}>.');
assert.strictEqual(L.mathSegments('at B \\(\\(4\\) m from \\(A\\)\\), so').map(x => x.tex ?? x.text).join(''), 'at B (4 m from A), so');
assert.ok(/8 marks: [^;]*2 /.test(L.PROMPTS.practice('Fiscal policy', 'Economics', 'alevel', 'Edexcel', 2, 8)[1].content));
console.log('subject tests passed');
