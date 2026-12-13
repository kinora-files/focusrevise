// Builds the web version into web-dist/ (for GitHub Pages): the same pages as the Windows app, with web/web-api.js
// standing in for the app's desktop features. Run: npm run web
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const out = path.join(root, 'web-dist');
fs.rmSync(out, { recursive: true, force: true });
fs.cpSync(path.join(root, 'renderer'), out, { recursive: true, filter: src => !/[\\/](mini\.(html|js)|phone\.html)$/.test(src) });
fs.copyFileSync(path.join(root, 'web', 'web-api.js'), path.join(out, 'web-api.js'));

let html = fs.readFileSync(path.join(out, 'index.html'), 'utf8');
const csp = "default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob: mediastream:; font-src 'self' data:; " +
  'connect-src https://generativelanguage.googleapis.com https://api.groq.com https://openrouter.ai https://api.worldbank.org https://api.dictionaryapi.dev https://api.datamuse.com https://pubchem.ncbi.nlm.nih.gov https://en.wikipedia.org ' +
  'https://poetrydb.org https://commons.wikimedia.org https://upload.wikimedia.org https://thumb.wikimedia.org https://archive-api.open-meteo.com https://geocoding-api.open-meteo.com; ' +
  'frame-src https://www.geogebra.org https://www.openstreetmap.org';
html = html.replace(/<meta http-equiv="Content-Security-Policy" content="[^"]*">/, `<meta http-equiv="Content-Security-Policy" content="${csp}">`)
  .replace('<script src="vendor/katex/katex.min.js"></script>', '<script src="web-api.js"></script>\n  <script src="vendor/katex/katex.min.js"></script>')
  .replace('<title>FocusRevise</title>', '<title>FocusRevise (web)</title>\n  <meta name="viewport" content="width=device-width, initial-scale=1">\n  <meta name="description" content="Free GCSE and A-level revision for students with ADHD and dyslexia.">');
// The app's scripts are started by boot.js, once the saved work is open (the desktop app reads it from a file instead).
const scripts = [...html.matchAll(/<script src="([^"]+)"><\/script>\s*/g)].filter(m => m[1] !== 'web-api.js');
if (scripts.length < 20) throw new Error('index.html changed: scripts not found');
scripts.forEach(m => { html = html.replace(m[0], ''); });
html = html.replace('<script src="web-api.js"></script>', '<script src="ai.js"></script>\n  <script src="web-api.js"></script>\n  <script src="boot.js"></script>\n');
fs.writeFileSync(path.join(out, 'boot.js'), fs.readFileSync(path.join(root, 'web', 'boot.js'), 'utf8').replace('/*SCRIPTS*/[]', JSON.stringify([...scripts.map(m => m[1]), 'phone-extra.js'])));
fs.copyFileSync(path.join(root, 'web', 'phone-extra.js'), path.join(out, 'phone-extra.js'));
fs.copyFileSync(path.join(root, 'ai.js'), path.join(out, 'ai.js'));
// Reads PDF notes. Named .js: some web servers don't know .mjs.
const pdf = path.join(root, 'node_modules', 'pdfjs-dist', 'legacy', 'build');
fs.mkdirSync(path.join(out, 'vendor', 'pdfjs'), { recursive: true });
for (const f of ['pdf.min', 'pdf.worker.min']) fs.copyFileSync(path.join(pdf, `${f}.mjs`), path.join(out, 'vendor', 'pdfjs', `${f}.js`));
if (!html.includes('boot.js')) throw new Error('index.html changed: could not add web-api.js');
fs.writeFileSync(path.join(out, 'index.html'), html);
fs.writeFileSync(path.join(out, '.nojekyll'), '');
console.log('Web version built in', out);
