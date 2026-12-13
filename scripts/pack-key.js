// Build step: encrypts builtin-keys.json into builtin-keys.enc, which ships inside the app instead.
// shortcut: this only hides the key from casual looks (the app must be able to decrypt it, so a determined
// person can too). Upgrade to a small proxy server holding the key if it gets abused.
const fs = require('fs');
const path = require('path');
const { seal } = require('../keybox');

const src = path.join(__dirname, '..', 'builtin-keys.json');
const out = path.join(__dirname, '..', 'builtin-keys.enc');
if (!fs.existsSync(src)) { fs.rmSync(out, { force: true }); console.log('No builtin-keys.json: building without a built-in key.'); process.exit(0); }
// With a relay (relay/worker.js) the AI keys stay on the server and are left out of the app.
const keys = JSON.parse(fs.readFileSync(src, 'utf8'));
if (keys.relay) { delete keys.gemini; delete keys.groq; }
fs.writeFileSync(out, seal(JSON.stringify(keys)));
console.log('builtin-keys.enc written');
