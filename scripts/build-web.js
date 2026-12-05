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
if (!html.includes('web-api.js')) throw new Error('index.html changed: could not add web-api.js');
fs.writeFileSync(path.join(out, 'index.html'), html);
fs.writeFileSync(path.join(out, '.nojekyll'), '');
console.log('Web version built in', out);
