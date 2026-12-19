// Phone update check (web/web-api.js): a newer GitHub release with an APK offers "Update now"; same or older does not.
'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const code = fs.readFileSync(path.join(__dirname, '..', 'web', 'web-api.js'), 'utf8');
async function phone(version, release) {
  const installs = [];
  const ctx = {
    console, URL, TextDecoder, AbortSignal, setTimeout, navigator: { onLine: true },
    localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    fetch: async () => ({ ok: true, json: async () => release }),
  };
  ctx.window = { FR_MOBILE: { version, google: true }, Capacitor: { Plugins: {
    GoogleDrive: {},
    AppUpdate: { addListener: async () => ({ remove() {} }), install: async o => { installs.push(o.url); } },
  } } };
  vm.createContext(ctx);
  vm.runInContext(code, ctx);
  return { api: ctx.window.api, installs };
}
const rel = v => ({ tag_name: 'v' + v, html_url: 'https://github.com/x', assets: [{ name: `FocusRevise-Android-${v}.apk`, browser_download_url: `https://github.com/kinora-files/focusrevise/releases/download/v${v}/FocusRevise-Android-${v}.apk` }] });

(async () => {
  let p = await phone('1.12.1', rel('1.13.0'));
  const s = await p.api.updateStatus();
  assert.strictEqual(s.state, 'ready'); assert.strictEqual(s.version, '1.13.0'); assert.strictEqual(s.current, '1.12.1');
  await p.api.updateInstall();
  assert.deepStrictEqual(p.installs, [rel('1.13.0').assets[0].browser_download_url], 'Update now downloads that APK');

  p = await phone('1.12.1', rel('1.12.1'));
  assert.strictEqual((await p.api.updateStatus()).state, 'none', 'same version: nothing to do');
  p = await phone('1.12.10', rel('1.12.9'));
  assert.strictEqual((await p.api.updateStatus()).state, 'none', 'older release (numbers, not text)');
  console.log('update test passed');
})().catch(e => { console.error(e); process.exit(1); });
