// The ready-made flashcards (cardbook.js): every topic has them, the maths can be drawn, and a typed topic finds the right ones.
'use strict';
const assert = require('assert');
const C = require('../renderer/cardbook.js'), T = require('../renderer/topiclist.js'), L = require('../renderer/logic.js'), L2 = require('../renderer/logic2.js'), L3 = require('../renderer/logic3.js');
const G = require('../renderer/graph.js'), katex = require('../renderer/vendor/katex/katex.min.js');

for (const s of C.subjects) {
  const want = s === 'Maths' ? L2.BOOK.map(b => b.label) : T.groups(s).flatMap(g => g[1]), fronts = new Set();
  assert.deepStrictEqual(Object.keys(C.all()[s]).sort(), [...want].sort(), `${s}: a topic with no cards, or a name that is not a topic`);
  for (const t of want) {
    assert(C.cards(s, t).length >= 3, t);
    assert.deepStrictEqual(C.find(s, L.plainTopic(t)), [t], `picked from the list: ${t}`);
    for (const c of C.cards(s, t)) {
      assert(c.front && c.back && c.back.length < 300, `${t}: ${c.front}`);
      assert(!fronts.has(c.front), `twice: ${c.front}`); fronts.add(c.front);
      for (const x of [c.front, c.back]) for (const m of L.mathSegments(x)) if (m.tex) katex.renderToString(m.tex, { throwOnError: true });
      assert.strictEqual(L3.answerScore(c.back, c.back), 100, c.front);
    }
  }
}
// A copy: changing a student's card must not change the book.
C.cards('Economics', 'Monopoly')[0].front = 'x'; assert.notStrictEqual(C.cards('Economics', 'Monopoly')[0].front, 'x');

// What students type.
for (const [s, typed, topic] of [['Economics', 'how does a tariff work', 'Protectionism'], ['Economics', 'PED', 'Price elasticity of demand'], ['Economics', 'why do firms merge', 'Business growth and size'], ['Economics', 'weak pound', 'Exchange rate changes and the economy'],
  ['Business', 'Herzberg', 'Motivation theories'], ['Business', 'NPV', 'Investment appraisal'], ['Psychology', 'Zimbardo', 'Conformity'], ['Psychology', 'What is the multi-store model of memory?', 'Multi-store model of memory'],
  ['Maths', 'suvat', 'Stats & Mech Year 1 Ch 9: Constant acceleration'], ['Maths', 'completing the square', 'Pure Year 1 Ch 2: Quadratics']]) assert.strictEqual(C.find(s, typed)[0], topic, typed);
for (const [s, typed] of [['Economics', 'cats'], ['Maths', 'osmosis'], ['Biology', 'Cells'], ['Economics', ''], ['constructor', 'x']]) assert.deepStrictEqual(C.find(s, typed), [], typed);

// Typed answers marked without the AI: the opposite is never "knew it".
assert(L3.answerScore('Price falls and quantity falls', 'Price rises and quantity rises') <= 60);
assert(L3.answerScore('demand is elastic', 'Demand is inelastic') <= 60);
assert.strictEqual(L3.answerScore('price increases and quantity increases', 'price increases and quantity increases'), 100);
assert(L3.answerScore('Export prices rise compared with import prices', 'Export prices rise compared with import prices, so a country can buy more imports') > 60);

// A long diagram title is on two lines, so its ends are not cut off.
const title = g => [...G.svg(g).matchAll(/font-weight="bold">([^<]*)</g)].map(m => m[1]);
const g = { x: [0, 10], y: [0, 10], lines: [{ label: 'D', points: [[1, 9], [9, 1]] }] };
assert.deepStrictEqual(title({ ...g, title: 'Demand' }), ['Demand']);
const two = title({ ...g, title: 'Monopoly: output where MC = MR, price from AR, profit from P1 down to AC' }); assert(two.length === 2 && two.every(t => t.length < 48), two.join('|'));
console.log('cards-test: all passed');
