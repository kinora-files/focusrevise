// Run with: npm test
const assert = require('assert');
const L = require('../renderer/logic.js');
const { chat } = require('../ai.js');
const { extractJson } = require('../renderer/logic.js');
// Built-in key box: seals and opens, rejects tampering
{ const kb = require('../keybox.js'); const b = kb.seal('{"gemini":"k"}'); assert.strictEqual(kb.open(b), '{"gemini":"k"}'); b[b.length - 1] ^= 1; assert.throws(() => kb.open(b)); }

// Update versions compare as numbers, not text
{ const { newer } = require('../updater.js'); assert(newer('1.10.0', '1.9.2')); assert(newer('v1.1.0', '1.0.0')); assert(!newer('1.0.0', '1.0.0')); assert(!newer('1.0.9', '1.1.0')); assert(!newer('', '1.0.0')); }

// Graphs: safe maths expressions only; labels escaped
{ const G = require('../renderer/graph.js');
  const f = G.compileFn('x^2 - 3x + 2'); assert.strictEqual(f(1), 0); assert.strictEqual(f(3), 2);
  assert.strictEqual(G.compileFn('2(x+1)')(2), 6); assert.strictEqual(G.compileFn('-x^2')(3), -9); assert.strictEqual(G.compileFn('sqrt(x)')(9), 3);
  for (const bad of ['alert(1)', 'x;1', 'constructor', 'process.exit()', '', 'x'.repeat(200)]) assert.strictEqual(G.compileFn(bad), null);
  const svg = G.svg({ title: 'y = x^2', lines: [{ label: '<script>', points: [[0, 0], [1, 1]] }] });
  assert(svg.startsWith('<svg') && svg.includes('&lt;script&gt;') && !/<script/i.test(svg) && svg.includes('x²'));
  assert.strictEqual(G.svg({ lines: [{ points: [['a', 1]] }] }), ''); assert.strictEqual(G.svg(null), ''); }

// Maths in text: LaTeX found, money left alone, broken escapes repaired
{ const segs = L.mathSegments('Express $\\frac{2x^3}{x-2}$ where $A$ is an integer. Costs $5 and $10. Then \\(x^2\\) and \\[y=1\\]');
  assert.deepStrictEqual(segs.filter(s => s.tex).map(s => s.tex), ['\\frac{2x^3}{x-2}', 'A', 'x^2', 'y=1']);
  assert(segs.some(s => s.text && s.text.includes('Costs $5 and $10')));
  assert.strictEqual(L.mathSegments('\x0crac{1}{2} in $\x0crac{1}{2}$').filter(s => s.tex)[0].tex, '\\frac{1}{2}');
  assert.strictEqual(L.speakable('$Ax^2 + B$'), ' A x squared plus B '); }
{ const { fixTexEscapes } = require('../renderer/logic.js');
  assert.deepStrictEqual(JSON.parse(fixTexEscapes('{"q":"\\frac{1}{2} \\times \\(x\\) \\sqrt{2} \\neq"}')).q, '\\frac{1}{2} \\times \\(x\\) \\sqrt{2} \\neq');
  assert.strictEqual(JSON.parse(fixTexEscapes('{"q":"a\\nb \\"c\\" \\\\frac \\u00e9"}')).q, 'a\nb "c" \\frac é'); }

// 1.4: grades, gap cards, sentences, badges, weekly plan, exam plan, mind map
{ assert.strictEqual(L.grade(80, 'gcse'), '9'); assert.strictEqual(L.grade(79, 'gcse'), '8'); assert.strictEqual(L.grade(8, 'gcse'), 'U');
  assert.strictEqual(L.grade(70, 'alevel'), 'A'); assert.strictEqual(L.grade(29, 'alevel'), 'U'); assert.strictEqual(L.grade(64, 'igcse'), '7');
  assert.deepStrictEqual(L.clozeSides('Made in the {{chloroplasts}}', ''), ['Made in the _____', 'Made in the chloroplasts']);
  assert.deepStrictEqual(L.clozeSides('{{c1::Paris::city}} is in France', 'capital'), ['[city] is in France', 'Paris is in France\n\ncapital']);
  assert(L.isCloze('a {{b}}') && !L.isCloze('a {b}') && !L.isCloze(undefined));
  assert.deepStrictEqual(L.sentences('Costs £3.50 each. Use e.g. bread. Then stop! ok'), ['Costs £3.50 each.', 'Use e.g. bread.', 'Then stop! ok']);
  assert.strictEqual(L.bestStreak(['2026-01-03', '2026-01-01', '2026-01-02', '2026-01-02', '2026-01-09']), 3);
  const b = L.badges({ days: 1, best: 7, blocks: 0, actions: 0, mcq: 0, marked: 0, mocks: 0, warmups: 0, green: 0 });
  assert.deepStrictEqual(b.filter(x => x.got).map(x => x.id), ['first', 'streak3', 'streak7']); assert(!('test' in b[0]));
  const plan = L.examPlan({ subject: 'Maths', date: '2026-12-15' }, ['Algebra', 'Graphs'], '2026-12-05');
  assert.strictEqual(plan.length, 9); assert.strictEqual(plan[0].day, '2026-12-06'); assert.match(plan[0].text, /^Algebra/); assert.match(plan[8].text, /Light review/); assert.match(plan[7].text, /mock/);
  assert.strictEqual(L.examPlan({ subject: 'X', date: '2026-12-06' }, [], '2026-12-05').length, 0);
  assert.strictEqual(L.examPlan({ subject: 'X', date: '2027-12-06' }, [], '2026-12-05').length, 56);
  const w = L.weekSummary({ focusLog: { '2026-12-04': 2, '2026-11-20': 9 }, activity: { '2026-12-05': 3 }, results: [{ date: '2026-12-05', subject: 'E', topic: 'PED', pct: 40 }], exams: [{ subject: 'E', date: '2026-12-20' }] }, '2026-12-05');
  assert.strictEqual(w.blocks, 2); assert.strictEqual(w.activeDays, 2); assert.strictEqual(w.avg, 40); assert.match(w.plan[0], /PED/); assert.match(w.plan[1], /15 days/);
  const G = require('../renderer/graph.js');
  const mm = G.mindmap({ centre: 'Osmosis', branches: [{ label: '<b>', children: ['water'] }, 'Plants'] });
  assert(mm.startsWith('<svg') && mm.includes('&lt;b&gt;') && !mm.includes('<b>') && (mm.match(/<rect/g) || []).length === 4);
  assert.strictEqual(G.mindmap({ centre: 'x', branches: [] }), ''); assert.strictEqual(G.mindmap(null), ''); }
// Built-in multiple choice: 4 different options, a valid answer, an explanation
{ global.window = global.window || {}; require('../renderer/mcq.js'); require('../renderer/mcq2.js');
  for (const q of window.MCQ) assert(q.s && q.l && q.t && q.q && q.why && q.o.length === 4 && new Set(q.o).size === 4 && q.a >= 0 && q.a < 4, q.q);
  require('../renderer/formulas.js'); const katex = require('katex');
  for (const secs of Object.values(window.FORMULAS)) for (const s of secs) for (const [, tex] of s.items) katex.renderToString(tex, { throwOnError: true, strict: 'ignore' });
}

// Topics: "PPF and PED" never brings a market failure question; short forms match full names
{ const parts = L.topicParts('PPF and PED'), q = (topic, question) => ({ topic, question });
  assert(!L.topicMatch(q('Market failure', 'Which is a negative externality?'), parts));
  assert(L.topicMatch(q('Economic problem', 'The production possibility curve shifts outwards'), parts));
  assert(L.topicMatch(q('Elasticity', 'The price elasticity of demand is -0.5'), parts));
  assert(!L.topicMatch(q('Elasticity', 'Income elasticity of demand is 2'), parts));
  assert(L.topicMatch(q('Market failure', 'externality'), L.topicParts('market failures diagrams')));
  assert(L.topicMatch(q('Monopoly', 'The firm sets price'), L.topicParts('monopoly pricing')));
  assert.deepStrictEqual(L.topicList('PPF & PED, YED'), ['PPF', 'PED', 'YED']);
  assert(L.topicMatch(q('anything', 'x'), L.topicParts(''))); }

// AI answer keys that contradict their own working are dropped
{ const q = { question: 'x', options: ['220 units', '210 units', '180 units', '190 units'], answer: 3, explanation: 'A 10% fall on 200 units is 20 units, so 180 units.' };
  assert.strictEqual(L.cleanMCQ([q]).length, 0); assert.strictEqual(L.cleanMCQ([{ ...q, answer: 2 }]).length, 1);
  assert.strictEqual(L.cleanMCQ([{ ...q, answer: 2, explanation: '180 units. Wait! Let us fix the answer.' }]).length, 0);
  assert.deepStrictEqual(L.batchPlan('PPF and PED', 6).map(b => [b.topic, b.count]), [['PPF', 3], ['PED', 3]]);
  assert.strictEqual(L.batchPlan('memory', 10).reduce((n, b) => n + b.count, 0), 10); }

// Spaced repetition
const now = L.today();
let c = { id: 1, box: 1 };
c = L.review(c, 'good', now); assert.strictEqual(c.box, 2); assert.strictEqual(c.due, now + L.DAY);
c = L.review(c, 'good', now); assert.strictEqual(c.box, 3); assert.strictEqual(c.due, now + 3 * L.DAY);
c = L.review(c, 'hard', now); assert.strictEqual(c.box, 3); assert.strictEqual(c.due, now + L.DAY);
c = L.review({ box: 5 }, 'good', now); assert.strictEqual(c.box, 5);
c = L.review({ box: 4 }, 'again', now); assert.strictEqual(c.box, 1); assert.ok(L.isDue(c, now));
assert.ok(!L.isDue({ due: now + L.DAY }, now));
// Custom timings: "Didn't know" in 2 days, "Hard" in 3 days, "Knew it" box 2 in 4 days
const T = { again: 2, hard: 3, boxes: [4, 5, 6, 30] };
assert.strictEqual(L.review({ box: 3 }, 'again', now, T).due, now + 2 * L.DAY);
assert.strictEqual(L.review({ box: 3 }, 'hard', now, T).due, now + 3 * L.DAY);
assert.strictEqual(L.review({ box: 1 }, 'good', now, T).due, now + 4 * L.DAY);
assert.strictEqual(L.review({ box: 5 }, 'good', now, T).due, now + 30 * L.DAY);

// JSON extraction from messy model replies
assert.deepStrictEqual(extractJson('```json\n{"a":1}\n```'), { a: 1 });
assert.deepStrictEqual(extractJson('Sure! Here it is: {"a":{"b":2}} hope that helps'), { a: { b: 2 } });
assert.throws(() => extractJson('no json here'));
assert.deepStrictEqual(extractJson('```json\n[{"question":"a"}]\n```'), { questions: [{ question: 'a' }] });

// Marks: summed from points, clamped, never above max or below 0
{ const b = L.cleanSplit({ questions: [{ n: 'Q1a', marks: '4', question: ' Why? ', scheme: 'x (1)', answer: 'y', drawn: 'no' }, { marks: 99, answer: null }, null, 'junk'] });
  assert.deepStrictEqual(b, [{ n: '1a', question: 'Why?', marks: 4, caseStudy: '', scheme: 'x (1)', answer: 'y', drawn: false }, { n: '2', question: '', marks: 40, caseStudy: '', scheme: '', answer: '', drawn: false }]);
  assert.deepStrictEqual(L.cleanSplit({}), []); }
// A method mark given back because the answer that needs it is right: the comment no longer talks of a lost mark.
{
  const pts = [{ point: 'M1 for dy/dx', awarded: false, marks: 1 }, { point: 'A1 for 2x', awarded: true, marks: 1 }], c = L.cleanMark({ type: 'calc', points: pts, missing: ['the method'], examiner_comment: 'The method mark is lost.' }, 2);
  assert.ok(c.awarded === 2 && !c.missing.length && /full marks/.test(c.examiner_comment));
  assert.strictEqual(L.cleanMark({ type: 'calc', points: pts, missing: ['x'], examiner_comment: 'Kept.' }, 3).examiner_comment, 'Kept.');
}
assert.strictEqual(L.cleanMark({ points: [{ awarded: true, marks: 5 }, { awarded: true, marks: 4 }] }, 6).awarded, 6);
assert.strictEqual(L.cleanMark({ points: [{ awarded: true, marks: 1 }, { awarded: false, marks: 1 }, { awarded: true, marks: '1' }] }, 3).awarded, 2);
assert.strictEqual(L.cleanMark({ awarded: -2 }, 6).awarded, 0);
// Levels: the app turns level + position into the mark
const b6 = L.defaultBands(6);
assert.strictEqual(L.cleanMark({ type: 'levels', level: 2, within: 'high' }, 6, b6).awarded, 4);
assert.strictEqual(L.cleanMark({ type: 'levels', level: 3, within: 'low' }, 6, b6).awarded, 5);
assert.strictEqual(L.cleanMark({ type: 'levels', level: 9, within: 'high' }, 6, b6).awarded, 6); // level clamped
assert.strictEqual(L.cleanMark({ type: 'levels', level: 0 }, 6, b6).awarded, 0);
assert.strictEqual(L.bandMark(L.defaultBands(25), 4, 'mid'), 18);
// Bands: parse student-edited text, reject gaps or wrong totals
assert.deepStrictEqual(L.parseBands('1-4, 5-10, 11-16, 17-20', 20), [[1, 4], [5, 10], [11, 16], [17, 20]]);
assert.strictEqual(L.parseBands('1-4, 6-10', 10), null);
assert.strictEqual(L.parseBands('1-3, 4-6', 9), null);
assert.strictEqual(L.bandsText(L.defaultBands(9)), '1-3, 4-6, 7-9');
// Mark type
assert.strictEqual(L.markType('Evaluate whether the firm should expand.', 9, 'Business'), 'levels');
assert.strictEqual(L.markType('Explain how the heart pumps blood.', 6, 'Biology'), 'levels');
assert.strictEqual(L.markType('State two functions of the liver.', 2, 'Biology'), 'points');
assert.strictEqual(L.markType('Calculate the resistance.', 3, 'Physics'), 'calc');
assert.strictEqual(L.markType('Explain why...', 4, 'Chemistry'), 'points');

// Weak topics: weakest first, case-insensitive grouping, only the last 3 scores count
const w = L.weakTopics([
  { subject: 'Biology', topic: 'Osmosis', pct: 20, date: '2026-01-01' },
  { subject: 'Biology', topic: 'osmosis ', pct: 90, date: '2026-01-02' },
  { subject: 'Biology', topic: 'Osmosis', pct: 90, date: '2026-01-03' },
  { subject: 'Biology', topic: 'Osmosis', pct: 90, date: '2026-01-04' },
  { subject: 'Physics', topic: 'Forces', pct: 40, date: '2026-01-02' },
]);
assert.strictEqual(w.length, 2);
assert.strictEqual(w[0].topic, 'Forces');
assert.strictEqual(w[1].avg, 90); assert.strictEqual(w[1].n, 4); assert.strictEqual(w[1].last, '2026-01-04');
assert.deepStrictEqual(L.weakTopics([]), []);
assert.ok(L.PROMPTS.teachback('Osmosis', 'Biology', 'gcse', 'AQA', 'water moves')[1].content.includes('water moves'));

// Week view: Monday to Sunday, local dates, across a month end
assert.deepStrictEqual(L.weekDays(new Date(2026, 11, 3)), ['2026-11-30', '2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05', '2026-12-06']);
assert.strictEqual(L.weekDays(new Date(2026, 11, 6))[0], '2026-11-30'); // Sunday belongs to the week before
assert.strictEqual(L.weekDays(new Date(2026, 11, 3), 1)[0], '2026-12-07');
// Mini-mock time
assert.strictEqual(L.mockMinutes(15, 'gcse'), 15);
assert.strictEqual(L.mockMinutes(15, 'alevel'), 18);
assert.ok(L.PROMPTS.practice('Forces', 'Physics', 'gcse', 'AQA', 3, 9, 'harder')[1].content.includes('between 1 and 9 marks'));

// Question bank: every built-in entry is complete, and matching works
global.window = global.window || {}; require('../renderer/bank.js');
const bank = [...global.window.BANK.map(L.fromBank), ...require('../renderer/mathsbook.js').questions()];
assert.ok(bank.length >= 60);
for (const q of bank) {
  assert.ok(q.subject && q.level && q.topic && q.question && q.mark_scheme.length, 'incomplete bank entry: ' + q.question);
  assert.ok(['points', 'calc', 'levels'].includes(q.type), q.question);
  if (q.type === 'levels') assert.ok(L.schemeBands(q.mark_scheme, q.marks), 'levels need bands matching marks: ' + q.question);
  else assert.ok(L.schemePoints(q.mark_scheme).points.length, 'no tickable points: ' + q.question);
}
assert.ok(L.bankMatch(bank, { subject: 'Biology', level: 'gcse', topic: 'osmosis', maxMarks: 9 }).every(q => /osmosis/i.test(q.topic + q.question)));
assert.strictEqual(L.bankMatch(bank, { subject: 'Biology', level: 'gcse', topic: 'osmosis', maxMarks: 3 }).length, 1);
assert.deepStrictEqual(L.schemePoints(['a (1)', 'b (1)', 'c (1)', 'Max 2', 'Allow x']), { points: [{ text: 'a (1)', marks: 1 }, { text: 'b (1)', marks: 1 }, { text: 'c (1)', marks: 1 }], cap: 2 });
assert.deepStrictEqual(L.schemePoints(['M1 for \\(f(3) = 0\\) (1)', '(a) A1 for \\(k = 2\\) (1)', 'gives (2, 3) (2)']).points.map(p => p.marks), [1, 1, 2]); // was 2 marks for each M1 line
for (const q of require('../renderer/mathsbook.js').questions()) assert.strictEqual(L.schemePoints(q.mark_scheme).points.reduce((n, p) => n + p.marks, 0), q.marks, q.id);
assert.strictEqual(L.schemePoints(['moles (M1)', 'answer (A1)']).points.length, 2);
assert.deepStrictEqual(L.schemeBands(['Level 2 (3-4 marks): x', 'Level 1 (1-2 marks): y', 'Level 3 (5-6 marks): z'], 6), [[1, 2], [3, 4], [5, 6]]);

// Tricky cards: every "Didn't know" counts a lapse
assert.strictEqual(L.review(L.review({ box: 2 }, 'again', now), 'again', now).lapses, 2);
assert.strictEqual(L.review({ box: 2, lapses: 1 }, 'good', now).lapses, 1);
// Streak: counts back from today, or from yesterday if nothing done yet today
assert.strictEqual(L.streak(['2026-12-02', '2026-12-03', '2026-12-04'], '2026-12-04'), 3);
assert.strictEqual(L.streak(['2026-12-02', '2026-12-03'], '2026-12-04'), 2);
assert.strictEqual(L.streak(['2026-11-30', '2026-12-01'], '2026-12-04'), 0);
assert.strictEqual(L.streak(['2026-02-28', '2026-03-01'], '2026-03-01'), 2); // across a month end
// Command words: the first one in the question wins
assert.strictEqual(L.commandWord('Explain why the rate increases. State one factor.').word, 'explain');
assert.strictEqual(L.commandWord('To what extent do you agree?').word, 'to what extent');
assert.strictEqual(L.commandWord('Hello there'), null);
// Anki export round-trips through our own importer (tabs, quotes, new lines)
const A = require('../anki.js');
const exp = [{ front: 'Tab\there', back: 'He said "hi"\nnext line' }, { front: 'plain', back: 'card' }];
assert.deepStrictEqual(A.parseText(L.ankiText(exp), 'd')[0].cards, exp);
// Unseen questions first
// Multiple-choice bank: 4 different options and a valid answer each
require('../renderer/mcq.js');
const mcq = [...global.window.MCQ.map(L.fromMCQ), ...require('../renderer/mathsbook.js').mcqs()];
assert.ok(mcq.length >= 40);
// Every built-in A-level Maths question names its chapter, so none can turn up under a chapter that was not ticked.
for (const q of [...bank, ...mcq].filter(q => q.subject === 'Maths' && q.level === 'alevel')) assert.strictEqual(require('../renderer/logic2.js').bookChapters(q.chapters?.[0]).length, 1, q.question);
for (const q of mcq) assert.strictEqual(L.cleanMCQ([{ ...q, explanation: q.why }]).length, 1, 'bad MCQ: ' + q.question);
assert.ok(new Set(mcq.map(q => q.answer)).size === 4, 'right answers should not all be in one position');
assert.strictEqual(L.cleanMCQ([{ question: 'q', options: ['a', 'a', 'b', 'c'], answer: 0 }]).length, 0);
assert.strictEqual(L.cleanMCQ([{ question: 'q', options: ['a', 'b', 'c', 'd'], answer: 4 }]).length, 0);
assert.strictEqual(L.cleanMCQ([{ question: 'q', options: ['a', 'b', 'c'], answer: 0 }]).length, 0);
for (let i = 0; i < 20; i++) { const q = L.shuffleOptions({ options: ['w', 'x', 'right', 'z'], answer: 2 }); assert.strictEqual(q.options[q.answer], 'right'); }
assert.ok(L.mcqMatch(mcq, { subject: 'Economics', level: 'alevel', topic: 'elasticity' }).length >= 3);
assert.ok(L.mcqMatch(mcq, { subject: 'Economics', level: 'alevel', topic: '' }).length >= 12);
assert.deepStrictEqual(L.moveBefore(['a', 'b', 'c'], 'c', 'a'), ['c', 'a', 'b']);
assert.deepStrictEqual(L.moveBefore(['a', 'b', 'c'], 'a', null), ['b', 'c', 'a']);
assert.deepStrictEqual(L.moveBefore(['a', 'b'], 'x', 'b'), ['a', 'x', 'b']);
assert.strictEqual(L.tooUnclear({ readable: false, transcription: 'x' }), true);
assert.strictEqual(L.tooUnclear({ transcription: '' }), true);
assert.strictEqual(L.tooUnclear({ transcription: 'The [?] [?]\n[?] goes' }), true);
assert.strictEqual(L.tooUnclear({ readable: true, transcription: 'The villi have a [?] wall' }), false);
for (let i = 0; i < 5; i++) assert.strictEqual(L.unseenFirst([{ id: 'a' }, { id: 'b' }, { id: 'c' }], ['a', 'b'])[0].id, 'c');
// Shared question files: bad entries dropped, fields trimmed
const cq = L.cleanQuestions([
  { subject: 'Biology', level: 'gcse', topic: 'Cells', marks: 2, type: 'points', question: ' Q? ', mark_scheme: ['a (1)', 'b (1)'] },
  { subject: 'Biology', level: 'gcse', marks: 6, type: 'levels', question: 'Q', mark_scheme: ['no bands'] },
  { subject: 'Biology', level: 'uni', marks: 2, question: 'Q', mark_scheme: ['a (1)'] },
  { subject: 'Biology', level: 'gcse', marks: 99, question: 'Q', mark_scheme: ['a (1)'] },
  'junk', null,
]);
assert.strictEqual(cq.length, 1); assert.strictEqual(cq[0].question, 'Q?'); assert.strictEqual(cq[0].source, 'mine');
assert.deepStrictEqual(L.cleanQuestions({ not: 'a list' }), []);

// Prompts build valid messages
const m = L.PROMPTS.mark({ subject: 'Biology', level: 'gcse', board: 'AQA', question: 'Q', marks: 6, type: 'levels', bands: b6, markScheme: '', caseStudy: 'CASE', answer: 'ANS' });
assert.strictEqual(m.length, 2); assert.ok(m[1].content.includes('Level 2: 3-4 marks') && m[1].content.includes('CASE') && m[1].content.includes('ANS'));
assert.ok(L.PROMPTS.mark({ subject: 'Maths', level: 'gcse', board: 'AQA', question: 'Q', marks: 3, type: 'calc', bands: [], answer: 'x' })[1].content.includes('"points"'));

// Connector refuses photos on a text-only provider and missing keys, without network calls
(async () => {
  await assert.rejects(chat({ provider: 'gemini', key: '' }, []), /key/);
  const img = [{ role: 'user', content: [{ type: 'image_url', image_url: { url: 'data:x' } }] }];
  await assert.rejects(chat({ provider: 'cerebras', key: 'k' }, img), /cannot read photos/);

  // Busy server (503): Gemini goes straight to its spare models, the lite one last
  const ai = require('../ai.js'); ai.retry.ms = 1;
  const realFetch = global.fetch, seen = [];
  const reply = (status, obj) => ({ ok: status < 400, status, text: async () => JSON.stringify(obj), json: async () => obj });
  global.fetch = async (url, o) => {
    if (url.endsWith('/models')) return reply(200, { data: [{ id: 'models/gemini-flash-latest' }, { id: 'models/gemini-flash-lite-latest' }] });
    const model = JSON.parse(o.body).model; seen.push(model);
    return model === 'gemini-flash-lite-latest' ? reply(200, { choices: [{ message: { content: '{"ok":1}' } }] }) : reply(503, { error: { message: 'high demand' } });
  };
  assert.deepStrictEqual(await chat({ provider: 'gemini', key: 'k' }, [], { json: true }), { ok: 1 });
  assert.deepStrictEqual(seen, ['gemini-flash-latest', 'gemini-3-flash-preview', 'gemini-flash-lite-latest']);
  // The main model says nothing: a spare is asked too, its answer is used, and the main one is stopped and left alone for a while
  { seen.length = 0; ai.retry.hedge = 5; let stopped = false;
    global.fetch = (url, o) => { const model = JSON.parse(o.body).model; seen.push(model);
      return model === 'gemini-flash-latest' ? new Promise((_, no) => o.signal.addEventListener('abort', () => { stopped = true; no(new Error('aborted')); })) : Promise.resolve(reply(200, { choices: [{ message: { content: '{"ok":5}' } }] })); };
    assert.deepStrictEqual(await chat({ provider: 'gemini', key: 'k' }, [], { json: true }), { ok: 5 });
    assert.deepStrictEqual(await chat({ provider: 'gemini', key: 'k' }, [], { json: true }), { ok: 5 });
    assert.deepStrictEqual(seen, ['gemini-flash-latest', 'gemini-3-flash-preview', 'gemini-3-flash-preview']); assert.ok(stopped);
    // The first spare says no: the last one is asked at once, not after another wait
    seen.length = 0; ai.retry.slowUntil = 0; ai.retry.hedge = 2000; const t0 = Date.now();
    global.fetch = (url, o) => { const model = JSON.parse(o.body).model; seen.push(model);
      return model === 'gemini-flash-latest' ? new Promise((_, no) => o.signal.addEventListener('abort', () => no(new Error('aborted')))) : Promise.resolve(/lite/.test(model) ? reply(200, { choices: [{ message: { content: '{"ok":6}' } }] }) : reply(429, {})); };
    assert.deepStrictEqual(await chat({ provider: 'gemini', key: 'k' }, [], { json: true }), { ok: 6 });
    assert.strictEqual(seen.length, 3); assert.ok(Date.now() - t0 < 2900, 'the last spare had to wait'); ai.retry.hedge = 5;
    // Cancel stops both
    ai.retry.slowUntil = 0; const c = new AbortController();
    global.fetch = (url, o) => new Promise((_, no) => o.signal.addEventListener('abort', () => no(new Error('aborted'))));
    setTimeout(() => c.abort(), 20);
    await assert.rejects(chat({ provider: 'gemini', key: 'k' }, [], { signal: c.signal }), e => e.cancelled === true);
    ai.retry.hedge = 25000; }
  global.fetch = async () => reply(503, {});
  await assert.rejects(chat({ provider: 'groq', key: 'k' }, []), /very busy/);
  // Out of quota (429): Gemini tries the lite model, then the next built-in key, then Groq
  { const { chatWithBackups } = require('../ai.js'); const calls = [];
    global.fetch = async (url, o) => { const b = JSON.parse(o.body), k = o.headers.Authorization; calls.push(k + ' ' + b.model);
      return k === 'Bearer g3' ? reply(200, { choices: [{ message: { content: '{"ok":2}' } }] }) : reply(429, { error: { message: 'quota' } }); };
    const tries = [{ provider: 'gemini', key: 'g1' }, { provider: 'gemini', key: 'g2' }, { provider: 'groq', key: 'g3' }];
    const r = await chatWithBackups(tries, [{ role: 'user', content: 'hi' }], { json: true });
    assert.deepStrictEqual(r, { ok: true, data: { ok: 2 }, by: 'groq' });
    assert.deepStrictEqual(calls, ['g1', 'g2'].flatMap(k => ['gemini-flash-latest', 'gemini-3-flash-preview', 'gemini-flash-lite-latest'].map(x => `Bearer ${k} ${x}`)).concat('Bearer g3 openai/gpt-oss-120b'));
    // All out of quota: flagged as the limit, with the friendly message
    const r2 = await chatWithBackups(tries.slice(0, 2), [{ role: 'user', content: 'hi' }]);
    assert.strictEqual(r2.ok, false); assert.strictEqual(r2.limit, true); assert.match(r2.error, /limit/);
    // Gemini's bad-key 400 counts as a refused key: move on to the next one
    global.fetch = async (url, o) => o.headers.Authorization === 'Bearer g3' ? reply(200, { choices: [{ message: { content: '{"ok":3}' } }] }) : reply(400, [{ error: { message: 'API key not valid. Please pass a valid API key.' } }]);
    assert.deepStrictEqual(await chatWithBackups(tries, [{ role: 'user', content: 'hi' }], { json: true }), { ok: true, data: { ok: 3 }, by: 'groq' });
    // A reply that takes too long (timeout) also moves on to the next provider
    global.fetch = async (url, o) => { if (o.headers.Authorization === 'Bearer g3') return reply(200, { choices: [{ message: { content: '{"ok":4}' } }] }); throw Object.assign(new Error('slow'), { name: 'TimeoutError' }); };
    assert.deepStrictEqual(await chatWithBackups(tries, [{ role: 'user', content: 'hi' }], { json: true }), { ok: true, data: { ok: 4 }, by: 'groq' });
    // A non-quota error stops at once
    calls.length = 0; global.fetch = async () => reply(400, { error: { message: 'bad' } });
    const r3 = await chatWithBackups(tries, [{ role: 'user', content: 'hi' }]);
    assert.strictEqual(r3.limit, false); assert.match(r3.error, /bad/); }
  // Voice typing: a refused key moves on to the next; the text comes back trimmed
  { const { transcribe } = require('../ai.js');
    global.fetch = async (url, o) => (o.headers.Authorization === 'Bearer k2' ? reply(200, { text: ' hello there ' }) : reply(429, { error: { message: 'limit' } }));
    assert.strictEqual(await transcribe(['k1', 'k2'], Buffer.from('x')), 'hello there');
    global.fetch = async () => reply(400, { error: { message: 'bad audio' } });
    await assert.rejects(transcribe(['k1', 'k2'], Buffer.from('x')), /bad audio/); }
  global.fetch = realFetch;
const L2 = require('../renderer/logic2.js');
{ // FSRS: new card, knew it -> days >= 1 and grows; forgot -> due today and stability drops
  const now = 1e12; let c = {};
  let r = L2.fsrs(c, 'good', now); assert.ok(r.days >= 1 && r.days <= 5, 'fsrs first gap ' + r.days);
  c = { ...r, due: now + r.days * L2.DAY };
  const later = now + r.days * L2.DAY, r2 = L2.fsrs(c, 'good', later); assert.ok(r2.days > r.days, 'fsrs grows');
  const r3 = L2.fsrs({ ...r2 }, 'again', later + r2.days * L2.DAY); assert.strictEqual(r3.days, 0); assert.ok(r3.s < r2.s);
  const h = L2.fsrs({ ...r2 }, 'hard', later + r2.days * L2.DAY), g = L2.fsrs({ ...r2 }, 'good', later + r2.days * L2.DAY); assert.ok(h.days <= g.days);
  assert.ok(L2.fsrsState({ box: 3, due: now }, now).s === 3); // old Leitner card: starts from its gap
}
{
  const f = L2.autoFreeze(new Set(['2026-12-03']), [], '2026-12-05', 1); assert.deepStrictEqual(f.frozen, ['2026-12-04']); assert.strictEqual(f.tokens, 0);
  assert.strictEqual(L2.autoFreeze(new Set(['2026-12-04']), [], '2026-12-05', 1).used, '');
  assert.strictEqual(L2.xp({}).level, 1); assert.ok(L2.xp({ blocks: 10 }).level >= 2);
  assert.deepStrictEqual(L2.calibration([{ sure: 1, right: 1 }, { sure: 1, right: 0 }, { sure: 0, right: 1 }]), { sure: 50, unsure: 100, n: 3 });
  assert.strictEqual(L2.predicted({ mocks: [{ pct: 60 }], results: [{ pct: 80 }] }), 68);
  assert.strictEqual(L2.predicted({}), null);
  assert.deepStrictEqual(L2.syllables('photosynthesis').join('-'), 'pho-to-syn-the-sis');
  assert.strictEqual(L2.syllables('make').length, 1);
  assert.deepStrictEqual(L2.boldStart('market'), ['mar', 'ket']);
  const rs = L2.reschedule([{ day: '2026-12-01', done: false }, { day: '2026-12-01', done: true }, { day: '2026-12-09' }], '2026-12-05');
  assert.strictEqual(rs.moved, 1); assert.strictEqual(rs.tasks[0].day, '2026-12-05');
  assert.strictEqual(L2.estimateRatio([{ est: 10, actual: 20 }, { est: 10, actual: 10 }]), 1.5);
  const ch = L2.chunkPages(['Price elasticity of demand measures responsiveness of quantity demanded.', 'Osmosis is water moving across a membrane.']);
  assert.strictEqual(L2.searchChunks(ch, 'elasticity of demand')[0].page, 1);
  assert.strictEqual(L2.searchChunks(ch, 'osmosis water')[0].page, 2);
  assert.deepStrictEqual(L2.equilibrium(10, 1, 2, 1), { q: 4, p: 6 });
  assert.ok(Math.abs(L2.cosine([1, 0], [1, 0]) - 1) < 1e-9);
}
{
  const ch = q => L2.chapters({ ...q, subject: 'Maths', level: 'alevel' }).list.map(x => x.match(/Pure Year (\d) Ch (\d+)/)?.slice(1).join('.') || x);
  assert.deepStrictEqual(ch({ topic: 'Graph transformations', question: 'Sketch y = \ln(x+2) and state its asymptote.' }), ['1.4', '1.14']);
  assert.ok(ch({ topic: '', question: 'Show that x^4 - 6x^2 + 10 can be written by completing the square.' }).includes('1.2'));
  assert.ok(ch({ topic: 'Chain rule', question: 'Differentiate (3x+1)^5' }).includes('2.9'));
}
{
  const segs = L.mathSegments('Treat \\(x^4 - 6x^2$\\) as a quadratic. It costs $5. Odd $ sign.');
  assert.strictEqual(segs.find(s => s.tex !== undefined).tex, 'x^4 - 6x^2');
  const text = segs.filter(s => s.text !== undefined).map(s => s.text).join('');
  assert.ok(text.includes('$5') && !text.includes('Odd $'), text);
}
  console.log('All self-tests passed');
})().catch(e => { console.error(e); process.exit(1); });

// Startup must load the saved data (v1.5.0-v1.9.0 loaded the defaults instead, then saved over the student's work).
{
  const vm = require('vm');
  const src = require('fs').readFileSync(require('path').join(__dirname, '..', 'renderer', 'app.js'), 'utf8');
  const boot = src.slice(0, src.indexOf('// ---------- Helpers'));
  const saved = JSON.stringify({ decks: [{ id: 'd', name: 'Bio', cards: [] }], notes: [{ id: 'n' }], settings: { size: 22 } });
  const ctx = { window: { addEventListener() {} }, localStorage: { getItem: () => saved, setItem() {} }, structuredClone, toast() {} };
  vm.runInNewContext(`${boot}; this.out = state;`, ctx);
  assert.strictEqual(ctx.out.decks[0].name, 'Bio');
  assert.strictEqual(ctx.out.notes.length, 1);
  assert.strictEqual(ctx.out.settings.size, 22);
  assert(/Segoe UI/.test(ctx.out.settings.font)); // defaults still fill the gaps
  // v1.25: the old standard font changes once. A font the student chose, or Verdana picked again later, stays.
  const fontAfter = s => { const c = { ...ctx, localStorage: { getItem: () => JSON.stringify({ settings: s }), setItem() {} } }; vm.runInNewContext(`${boot}; this.out = state;`, c); return c.out.settings.font; };
  assert(/Segoe UI/.test(fontAfter({ font: 'Verdana, Tahoma, sans-serif' })));
  assert.strictEqual(fontAfter({ font: 'Verdana, Tahoma, sans-serif', look25: true }), 'Verdana, Tahoma, sans-serif');
  assert.strictEqual(fontAfter({ font: 'OpenDyslexic, Verdana, sans-serif' }), 'OpenDyslexic, Verdana, sans-serif');
}
console.log('startup load test passed');
