// Marks the answers in test/marking with the real free AI and compares with the mark each should get.
// Run before a release: npm run check-marking [gemini|groq]. Uses about 15 AI goes. Fails if marking has got worse.
'use strict';
const fs = require('fs');
const path = require('path');
const ai = require('../ai.js');
const L = require('../renderer/logic.js');

const dir = path.join(__dirname, '..', 'test', 'marking');
const read = f => { try { return JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')).cases; } catch (e) { if (f === 'cases.json') throw e; return []; } };
const cases = [...read('cases.json'), ...read('cases-private.json')];
const keys = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'builtin-keys.json'), 'utf8'));
const only = process.argv[2];

(async () => {
  let right = 0, off = 0, done = 0; const bad = [];
  for (const c of cases) {
    const bands = c.type === 'levels' ? L.schemeBands(c.scheme.split('\n'), c.marks) || L.defaultBands(c.marks) : [];
    const m = L.PROMPTS.mark({ subject: c.subject, level: c.level, board: c.board, question: c.question, marks: c.marks, type: c.type, bands, markScheme: c.scheme, answer: c.answer });
    const tries = ai.planTries({ provider: only || 'gemini' }, m, {}, p => (only && p !== only ? [] : [].concat(keys[p] || [])), keys.relay);
    const r = await ai.chatWithBackups(tries, m, { json: true, schema: m.schema, effort: m.effort });
    if (!r.ok) { console.log(`?  ${c.id}: not marked (${r.error.slice(0, 100)})`); continue; }
    const got = L.cleanMark({ ...r.data, type: c.type }, c.marks, bands).awarded, gap = Math.abs(got - c.expected), ok = gap <= (c.within || 0);
    done++; off += gap; if (ok) right++; else bad.push(c.id);
    console.log(`${ok ? '✔' : '✘'}  ${c.id}: ${got}/${c.marks}, should be ${c.expected}${c.within ? ` (±${c.within})` : ''}`);
  }
  const pct = done ? Math.round(right / done * 100) : 0;
  console.log(`\n${right} of ${done} right (${pct}%), on average ${(off / (done || 1)).toFixed(2)} marks away. ${cases.length - done} not marked.`);
  if (done < cases.length * 0.7) { console.error('Too few answers were marked to judge. Run it again later.'); process.exit(2); }
  if (pct < 80) { console.error('Marking is worse than it should be: ' + bad.join(', ')); process.exit(1); }
})();
