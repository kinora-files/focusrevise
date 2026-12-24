// The look: text can be read on every background colour the student can pick, and every icon name has a drawing.
'use strict';
const assert = require('assert'), fs = require('fs'), path = require('path');
const read = f => fs.readFileSync(path.join(__dirname, '..', 'renderer', f), 'utf8');
const css = read('look.css'), js = read('look.js');

const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, p) => a.map((v, i) => v * p + b[i] * (1 - p)); // color-mix(in srgb, a p, b)
const lum = c => { const [r, g, b] = c.map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const vars = t => Object.fromEntries([...t.matchAll(/--([\w-]+): (#[0-9A-Fa-f]{6})/g)].map(m => [m[1], rgb(m[2])]));

const base = { ...vars(css.match(/:root \{([^}]*)\}/)[1]), 'on-strong': rgb('#ffffff') };
const tints = [...css.matchAll(/^body\.tint-(\w+) \{([^}]*)\}/gm)].map(m => [m[1], vars(m[2])]);
assert.strictEqual(tints.length, 9, 'every background colour except cream (the standard one)');
for (const [name, own] of [['cream', {}], ...tints]) {
  const c = { ...base, ...own }, dark = /dark|night/.test(name); if (dark) c['on-strong'] = rgb('#12161F');
  const side = dark ? mix(c.bg, [0, 0, 0], 0.88) : mix(c.bg, c.text, 0.96), quiet = mix(c.panel, dark ? [255, 255, 255] : c.text, 0.95), chip = mix(c.panel, c.text, 0.91);
  const pairs = [
    ...[['bg', c.bg], ['panel', c.panel], ['menu', side], ['quiet', quiet]].flatMap(([n, b]) => [['text on ' + n, c.text, b], ['muted on ' + n, c.muted, b]]),
    ['tag', c.text, chip], ['accent on panel', c.accent, c.panel], ['accent on bg', c.accent, c.bg], ['accent on its soft', c.accent, c['accent-soft']], ['muted on accent-soft', c.muted, c['accent-soft']],
    ...['good', 'bad', 'warn'].flatMap(k => [[k + ' on panel', c[k], c.panel], [k + ' on its soft', c[k], c[k + '-soft']], ['text on ' + k + '-soft', c.text, c[k + '-soft']], ['muted on ' + k + '-soft', c.muted, c[k + '-soft']]]),
    ...['accent', 'good', 'bad'].map(k => ['words on a ' + k + ' button', c['on-strong'], c[k]]),
  ];
  // The eight subject colours: each can be seen on cards, the page and the quiet grey, and the four main subjects never look alike.
  const s = Object.fromEntries([...(dark ? css.match(/body\.tint-dark, body\.tint-night \{ (--s1[^}]*)\}/) : css.match(/:root \{ (--s1[^}]*)\}/))[1].matchAll(/--s(\d): (#\w{6})/g)].map(m => [m[1], rgb(m[2])]));
  assert.strictEqual(Object.keys(s).length, 8);
  for (const k in s) for (const [n, b] of [['panel', c.panel], ['bg', c.bg], ['quiet', quiet], ['accent-soft', c['accent-soft']]]) assert(contrast(s[k], b) >= 3, `${name}: subject colour ${k} is faint on ${n}: ${contrast(s[k], b).toFixed(2)}`);
  for (const i of [1, 2, 3, 4]) for (let j = i + 1; j < 5; j++) assert(Math.hypot(...s[i].map((v, x) => v - s[j][x])) > 45, `${name}: subject colours ${i} and ${j} look alike`);
  for (const [what, a, b] of pairs) assert(contrast(a, b) >= 4.5, `${name}: ${what} is only ${contrast(a, b).toFixed(2)}:1`);
}

const drawn = new Set([...js.match(/const P = \{([\s\S]*?)\n {2}\};/)[1].matchAll(/(\w+): 'M/g)].map(m => m[1]));
const used = [...js.match(/const MAP = \{([\s\S]*?)\n {2}\};/)[1].matchAll(/': '(\w+)'/g), ...js.match(/const IN_BUTTON = \{(.*?)\};/)[1].matchAll(/': '(\w+)'/g), ...js.matchAll(/i: 'ic-(\w+)'/g)].map(m => m[1]);
assert(used.length > 100); for (const n of used) assert(drawn.has(n), `no drawing for the icon "${n}"`);
// Every emoji the pages use has an icon, so no colour emoji turns up among the line icons.
const map = js.match(/const MAP = \{([\s\S]*?)\n {2}\};/)[1], missing = new Set();
for (const f of ['index.html', ...fs.readdirSync(path.join(__dirname, '..', 'renderer')).filter(f => /\.js$/.test(f) && !/bank|mcq|mathsbook|content2|elements|topiclist|look/.test(f))]) for (const e of read(f).match(/\p{Emoji_Presentation}/gu) || []) if (!map.includes(e)) missing.add(`${e} (${f})`);
assert.deepStrictEqual([...missing], []);
// Options keep words and maths in one column: loose text next to a maths piece gets split up by the flex layout.
for (const f of ['app.js', 'features.js']) assert.ok(!/LETTERS\[j\]\}<\/b> \$\{/.test(fs.readFileSync(path.join(__dirname, '..', 'renderer', f), 'utf8')), 'option text needs its own span: ' + f);
// Every subject has a colour, and the four main ones have different ones.
const app = read('app.js'), SUBJECTS = new Function('window', read('data.js') + '; return window.SUBJECTS')({});
const subClass = new Function('SUBJECTS', app.match(/const SUB_COLOUR = .*;/)[0] + app.match(/const subClass = .*;/)[0] + 'return subClass')(SUBJECTS);
for (const x of [...SUBJECTS, 'Something else', '']) assert.match(subClass(x), /^s[1-8]$/, x);
assert.strictEqual(new Set(['Economics', 'Maths', 'Business', 'Psychology'].map(subClass)).size, 4);
console.log('look-test: all passed');
