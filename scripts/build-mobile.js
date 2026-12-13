// Builds the Android app (APK) into dist-mobile/: the web version's pages inside a Capacitor shell, plus
// phone-only extras (notes sync with the PC, built-in AI keys). Run: npm run mobile
// Needs: JDK 17, the Android SDK (ANDROID_HOME) and the signing key in %USERPROFILE%\.focusrevise (never in the repo).
const fs = require('fs');
const path = require('path');
const os = require('os');
const { execSync } = require('child_process');

const root = path.join(__dirname, '..');
const mob = path.join(root, 'mobile');
const www = path.join(mob, 'www');
const { version } = require('../package.json');
const run = (cmd, cwd) => execSync(cmd, { cwd, stdio: 'inherit', env: { ...process.env, JAVA_HOME: process.env.JAVA_HOME || 'C:/dev/jdk-17.0.20.1+1' } });

require('./build-web.js'); // fills web-dist/
fs.rmSync(www, { recursive: true, force: true });
fs.cpSync(path.join(root, 'web-dist'), www, { recursive: true });

// Built-in AI keys: hidden from casual looks only, like the Windows app (see scripts/pack-key.js). Never in web-dist.
let k = '', google = false, relay = '';
try {
  const keys = JSON.parse(fs.readFileSync(path.join(root, 'builtin-keys.json'), 'utf8'));
  const pick = keys.relay ? { relay: keys.relay } : { gemini: keys.gemini, groq: keys.groq };
  // Google sign-in works only once the Android OAuth client (package + signing SHA-1) exists: mark it in builtin-keys.json.
  if (keys.relay) relay = `${new URL(keys.relay.url).origin} `;
  google = !!keys.google?.android;
  k = Buffer.from(JSON.stringify(pick).split('').reverse().join('')).toString('base64');
} catch { console.log('No builtin-keys.json: the phone app will need its own AI key.'); }
fs.writeFileSync(path.join(www, 'mobile-flag.js'), `window.FR_MOBILE = ${JSON.stringify({ version, k, google })};\n`);

let html = fs.readFileSync(path.join(www, 'index.html'), 'utf8');
html = html.replace('<script src="web-api.js"></script>', '<script src="mobile-flag.js"></script>\n  <script src="web-api.js"></script>')
  .replace(/connect-src /, 'connect-src http: https://api.github.com https://www.googleapis.com ')
  .replace(/connect-src /, keys => keys + relay)
  .replace('<title>FocusRevise (web)</title>', '<title>FocusRevise</title>');
if (!html.includes('mobile-flag.js') || !html.includes('connect-src http:')) throw new Error('index.html changed: could not add the phone extras');
fs.writeFileSync(path.join(www, 'index.html'), html);

run('npx cap sync android', mob);
// --unsigned: only check that it builds (GitHub has no signing key).
if (process.argv.includes('--unsigned')) { run(`${process.platform === 'win32' ? '.\\gradlew.bat' : 'sh ./gradlew'} assembleRelease`, path.join(mob, 'android')); process.exit(); }
const sign = JSON.parse(fs.readFileSync(path.join(os.homedir(), '.focusrevise', 'signing.json'), 'utf8'));
const [a, b, c] = version.split('.').map(Number);
// Signing details go in as environment variables (Gradle reads ORG_GRADLE_PROJECT_*), so they never show in a command line or log.
const P = 'ORG_GRADLE_PROJECT_android.injected.signing.';
execSync(`${process.platform === 'win32' ? '.\\gradlew.bat' : './gradlew'} assembleRelease -PfrName=${version} -PfrCode=${a * 10000 + b * 100 + c}`, {
  cwd: path.join(mob, 'android'), stdio: 'inherit',
  env: { ...process.env, JAVA_HOME: process.env.JAVA_HOME || 'C:/dev/jdk-17.0.20.1+1', [`${P}store.file`]: sign.store, [`${P}store.password`]: sign.password, [`${P}key.alias`]: sign.alias, [`${P}key.password`]: sign.password },
});

const out = path.join(root, 'dist-mobile');
fs.mkdirSync(out, { recursive: true });
const apk = path.join(out, `FocusRevise-Android-${version}.apk`);
fs.copyFileSync(path.join(mob, 'android', 'app', 'build', 'outputs', 'apk', 'release', 'app-release.apk'), apk);
console.log('Android app built:', apk);
require('./check-size.js');
