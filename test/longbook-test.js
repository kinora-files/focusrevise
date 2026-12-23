// The middle-length exam questions (longbook.js), their diagrams, and the word check used when the AI can't mark.
'use strict';
const assert = require('assert');
const B = require('../renderer/longbook.js'), T = require('../renderer/topiclist.js'), L = require('../renderer/logic.js'), L3 = require('../renderer/logic3.js'), S = require('../renderer/subjectbook.js'), G = require('../renderer/graph.js');

const MARKS = { AQA: { Economics: 9, Business: 9, Psychology: 8 }, Edexcel: { Economics: 12, Business: 10, Psychology: 8 }, OCR: { Economics: 9, Business: 9, Psychology: 8 } };
for (const board of Object.keys(MARKS)) {
  const all = B.questions(board); assert(all.length >= 100);
  assert.strictEqual(new Set(all.map(q => q.question)).size, all.length, 'the same question twice');
  for (const q of all) {
    const at = `${board} ${q.id} ${q.topic}`, bands = L.schemeBands(q.mark_scheme, q.marks);
    assert(T[q.subject].alevel.includes(q.topic), at);
    assert(q.question && !/undefined/.test(JSON.stringify(q)), at);
    assert.strictEqual(q.marks, MARKS[board][q.subject], at);
    assert(bands && bands.length >= 3, at);
    if (L.boardBands(q.marks, { subject: q.subject, level: 'alevel', board })) assert.strictEqual(L.boardLevels(q, { subject: q.subject, level: 'alevel', board }), q, at + ': not the levels of this board');
    // AQA Economics and Business: explain or analyse, with no evaluation asked for or shown.
    const judged = q.subject === 'Psychology' || board === 'Edexcel';
    assert.strictEqual(/^(Discuss|Assess)/.test(q.question), judged, at);
    assert.strictEqual(q.mark_scheme.some(x => /\(evaluation\)/.test(x)), judged, at);
    assert.strictEqual(q.model_answer.includes('\n\n'), judged, at);
    assert(q.mark_scheme.filter(x => /^Indicative/.test(x)).length >= 2 && q.model_answer.split(' ').length >= (judged ? 140 : 80), at);
    if (/diagram/.test(q.question)) assert(q.answer_graph, at + ': asks for a diagram but has none');
    if (q.answer_graph) assert(G.pointsFit(q.answer_graph) && G.svg(q.answer_graph), at);
  }
}
assert(/subsidy/i.test(B.questions('AQA').find(q => /insulation/.test(q.question)).answer_graph.title));
B.questions('AQA')[0].question = 'x'; assert.notStrictEqual(B.questions('AQA')[0].question, 'x'); // a copy

// The word check: finds most points of a full answer, and hardly any in an answer on another topic.
let found = 0, all = 0, wrong = 0;
const list = [...S.questions('Edexcel').filter(q => q.type === 'points'), ...B.questions('Edexcel')];
list.forEach((q, i) => {
  const r = L3.schemeCheck(q.model_answer, q.mark_scheme), others = list.filter(o => o.subject === q.subject && o.topic !== q.topic);
  found += r.found.length; all += r.found.length + r.missing.length; wrong += L3.schemeCheck(others[i % others.length].model_answer, q.mark_scheme).found.length;
});
assert(found / all > 0.75 && wrong / all < 0.05, `${found} found, ${wrong} wrong, of ${all}`);
assert.deepStrictEqual(L3.schemeCheck('Price falls and quantity demanded falls.', ['Price rises and quantity demanded rises (1)', 'Max 2']), { found: [], missing: ['Price rises and quantity demanded rises'] });
assert.deepStrictEqual(L3.schemeCheck('', ['Level 1 (1-2 marks): a few facts']), { found: [], missing: [] });
console.log('longbook-test: all passed');
