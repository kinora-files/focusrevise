// Imported decks go in the right folders by themselves: from Anki's tree, the folders on the PC, or a folder already in the app.
'use strict';
const assert = require('assert'), fs = require('fs'), os = require('os'), path = require('path');
global.window = {}; require('../renderer/data.js');
const L = require('../renderer/logic.js'), A = require('../anki.js');
const put = (d, paths = []) => { const r = L.placeDeck(d, paths, window.SUBJECTS); return `${r.path} > ${r.name} [${r.subject}]`; };
const app = ['Psychology', 'Psychology::psychA', 'Psychology::psychB', 'Psychology::psychC'];

// The student's example, every way it can arrive.
assert.strictEqual(put({ name: 'Psychology::psychC' }), 'Psychology > psychC [Psychology]');
assert.strictEqual(put({ name: 'Psychology::psychC::Memory' }), 'Psychology::psychC > Memory [Psychology]');
assert.strictEqual(put({ name: 'Memory', dirs: ['Documents', 'School', 'Psychology', 'psychC'] }), 'Psychology::psychC > Memory [Psychology]');
assert.strictEqual(put({ name: 'psychC', dirs: ['Downloads'] }, app), 'Psychology::psychC > psychC [Psychology]');
assert.strictEqual(put({ name: 'psychC::Memory', dirs: ['Downloads'] }, app), 'Psychology::psychC > Memory [Psychology]');
assert.strictEqual(put({ name: 'psychC', dirs: ['Psychology', 'psychC'] }), 'Psychology::psychC > psychC [Psychology]');
assert.strictEqual(put({ name: 'Memory', dirs: ['Downloads', 'psychC'] }, app), 'Psychology::psychC > Memory [Psychology]');
assert.strictEqual(put({ name: 'FocusRevise::Psychology::psychC::Memory' }), 'Psychology::psychC > Memory [Psychology]'); // exported from this app
assert.strictEqual(put({ name: 'FocusRevise::psychC' }, app), 'Psychology::psychC > psychC [Psychology]');
// Both trees at once: no Psychology inside Psychology. The app's spelling wins.
assert.strictEqual(put({ name: 'Psychology::psychC::Memory', dirs: ['Documents', 'psychology', 'psychC'] }, app), 'Psychology::psychC > Memory [Psychology]');
assert.strictEqual(put({ name: 'memory', dirs: ['PSYCHOLOGY', 'PsychC'] }, app), 'Psychology::psychC > memory [Psychology]');
assert.strictEqual(put({ name: 'Psychology', dirs: ['Psychology', 'psychC'] }), 'Psychology::psychC > Psychology [Psychology]');
// A picked folder is copied whole, even with a subject further down.
assert.strictEqual(put({ name: 'Memory', dirs: ['Documents', 'School', 'Psychology', 'psychC'], base: 1 }), 'School::Psychology::psychC > Memory [Psychology]');
assert.strictEqual(put({ name: 'Memory', dirs: ['Documents', 'Psychology', 'psychC'], base: 2 }), 'Psychology::psychC > Memory [Psychology]');
assert.strictEqual(put({ name: 'Memory', dirs: ['Downloads', 'psychC'], base: 1 }, app), 'Psychology::psychC > Memory [Psychology]');
assert.strictEqual(put({ name: 'Cells', dirs: ['Desktop', 'Flashcards', 'Biology'], base: 1 }), 'Biology > Cells [Biology]');
assert.strictEqual(put({ name: 'STM', dirs: ['AppData', 'Temp', 'x', 'Downloads'] }), ' > STM []');
assert.strictEqual(put({ name: 'STM', dirs: ['a', 'b', 'c', 'd'] }), 'c::d > STM []');
assert.strictEqual(put({ name: 'STM', dirs: ['Psychology', 'Flashcards', 'psychC'] }), 'Psychology::Flashcards::psychC > STM [Psychology]');
assert.strictEqual(put({ name: 'STM', dirs: ['Temp', 'School', 'Documents', 'psychC'], base: 1 }), 'School::Documents::psychC > STM []');
// Exported to Anki from this app and brought back: the folders are kept.
const back = A.parseApkg(require('../anki-export.js').buildApkg([{ name: 'Memory', group: 'Psychology::psychC', cards: [{ front: 'a', back: 'b' }] }]).buf, 'f');
assert.strictEqual(put(back[0]), 'Psychology::psychC > Memory [Psychology]');
// Folders that say nothing are left out, and a common name never picks a subject.
assert.strictEqual(put({ name: 'Verbs', dirs: ['Downloads'] }), ' > Verbs []');
assert.strictEqual(put({ name: 'Bio::Cells', dirs: ['Stuff', 'x'] }), 'Bio > Cells []');
assert.strictEqual(put({ name: 'Business::Marketing', dirs: ['OneDrive - Business', 'Economics'] }), 'Business > Marketing [Business]');
assert.strictEqual(put({ name: 'Paper 1', dirs: ['Downloads'] }, ['Biology', 'Biology::Paper 1']), ' > Paper 1 []');
assert.strictEqual(put({ name: 'psychC' }, [...app, 'Sociology', 'Sociology::psychC']), ' > psychC []'); // two fit: don't guess
assert.strictEqual(put({ name: 'Chem', parent: true }), 'Chem > Chem []');
assert.strictEqual(put({ name: 'Algebra', dirs: ['Further Mathematics'] }), 'Further Mathematics > Algebra [Further Maths]');
assert.strictEqual(put({ name: 'x', dirs: ['Flaws and lawns'] }), 'Flaws and lawns > x []');

// Reading a real folder tree.
const home = fs.mkdtempSync(path.join(os.tmpdir(), 'fr-place-'));
try {
  const w = (f, t) => { const p = path.join(home, f); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, t); };
  w('Psychology/psychA/STM.txt', 'capacity\t7 items\ncoding\tacoustic'); w('Psychology/psychC/Memory.txt', 'LTM\tlong term'); w('Psychology/top.csv', 'Front,Back\na,b');
  w('Psychology/psychC/essay.txt', 'Memory is complex, and there are many models.\nFirst, the MSM.'); w('Psychology/.git/x.txt', 'a\tb'); w('Psychology/pic.png', 'x');
  const root = path.join(home, 'Psychology'), files = A.cardFiles(root).filter(A.looksLikeCards);
  assert.deepStrictEqual(files.map(f => path.relative(home, f).replace(/\\/g, '/')).sort(), ['Psychology/psychA/STM.txt', 'Psychology/psychC/Memory.txt', 'Psychology/top.csv']);
  assert.deepStrictEqual(A.foldersOf(files.find(f => /Memory/.test(f)), home), ['Psychology', 'psychC']);
  assert.deepStrictEqual(A.foldersOf(path.join(home, 'a.txt'), home), []);
  assert.ok(!A.foldersOf(path.join(home, 'Psychology', 'a.txt'), path.join(home, 'other')).some(x => x === '..' || /:/.test(x)));
} finally { fs.rmSync(home, { recursive: true, force: true }); }
console.log('import place tests passed');
