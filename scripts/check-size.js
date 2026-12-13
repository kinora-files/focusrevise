// Stops a build that has grown: a package that pulls in files nobody uses once added 250 MB without being noticed.
const fs = require('fs');
const path = require('path');

const { version } = require('../package.json');
const LIMITS = { [`dist/FocusRevise-Setup-${version}.exe`]: 155, [`dist-mobile/FocusRevise-Android-${version}.apk`]: 5.5 }; // MB
for (const [file, max] of Object.entries(LIMITS)) {
  const f = path.join(__dirname, '..', file);
  if (!fs.existsSync(f)) continue;
  const mb = fs.statSync(f).size / 1e6;
  console.log(`${file}: ${mb.toFixed(1)} MB (limit ${max})`);
  if (mb > max) { console.error('Too big. Find what grew (npx asar list), or raise the limit in scripts/check-size.js on purpose.'); process.exitCode = 1; }
}
