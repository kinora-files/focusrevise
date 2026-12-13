// The phone app in a real browser window that has the same gaps as Android's app view: no speechSynthesis, no Notification.
// Run by Electron (npm test): opens every page, then checks reading aloud, saving, reminders, Back, backups and the database.
// v1.6-1.15 broke here without anyone noticing: voice.js stopped, so Notes, Brain dump and the tutor never opened.
'use strict';
const { app, BrowserWindow } = require('electron');
const fs = require('fs');
const http = require('http');
const os = require('os');
const path = require('path');

const root = path.join(__dirname, '..', 'web-dist');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2' };
app.setPath('userData', fs.mkdtempSync(path.join(os.tmpdir(), 'fr-phone-')));
const timer = setTimeout(() => { console.error('phone test: took too long'); app.exit(1); }, 240000);

// Runs in the page before its own scripts.
const FAKE = `
  for (const k of ['speechSynthesis', 'SpeechSynthesisUtterance', 'Notification']) { delete window[k]; delete Window.prototype[k]; }
  window.FR_MOBILE = { version: '9.9.9', k: '', google: false };
  window.__errs = []; window.__calls = [];
  addEventListener('error', e => __errs.push((e.filename || '').split('/').pop() + ':' + e.lineno + ' ' + e.message));
  addEventListener('unhandledrejection', e => __errs.push('promise: ' + (e.reason && e.reason.stack || e.reason)));
  let hear = () => {};
  const log = name => async a => { __calls.push([name, a]); return {}; };
  window.Capacitor = { Plugins: {
    Phone: { addListener: (n, f) => { hear = f; }, hush: log('hush'), put: log('put'), share: log('share'), print: log('print'), keepOn: log('keepOn'),
      speak: async a => { __calls.push(['speak', a]); setTimeout(() => { hear({ id: a.id, type: 'word', at: 0 }); hear({ id: a.id, type: 'end', at: 0 }); }, 5); },
      save: async a => { __calls.push(['save', a]); return { saved: true }; }, scan: async a => { __calls.push(['scan', a]); return { images: [] }; } },
    LocalNotifications: { createChannel: log('channel'), checkPermissions: async () => ({ display: 'granted' }), requestPermissions: async () => ({ display: 'granted' }), cancel: log('cancel'), schedule: log('schedule') },
    AppUpdate: { addListener: async () => ({ remove() {} }) }, GoogleDrive: {},
  } };`;

const CHECKS = `(async () => {
  const out = [], wait = ms => new Promise(r => setTimeout(r, ms)), ok = (what, v) => { if (!v) out.push(what); };
  const until = async f => { for (let i = 0; i < 60 && !f(); i++) await wait(50); return f(); };
  document.querySelector('[data-tour=skip]')?.click(); window.confirm = () => true;
  ok('all scripts ran', typeof views === 'object' && views.notes && views.tutor && views.dump && actions['copy-get'] && window.frBack);
  for (const b of document.querySelectorAll('.nav')) { go(b.dataset.view); ok('page ' + b.dataset.view, !/didn't open/.test(view.innerText) && view.innerText.length > 40); }
  for (const v of Object.keys(views)) { try { go(v); } catch (e) { out.push(v + ': ' + e.message); } ok('page ' + v, !/didn't open/.test(view.innerText)); }
  // Every control has a name a screen reader can say, and fits a 360-pixel screen.
  for (const v of Object.keys(views)) {
    go(v);
    const bad = [...view.querySelectorAll('button, a, input:not([type=hidden]), select, textarea')].filter(e => !e.closest('[hidden]') && !(e.getAttribute('aria-label') || e.getAttribute('title') || e.textContent.trim() && !/SELECT|TEXTAREA/.test(e.tagName) || e.labels?.length || e.placeholder || e.getAttribute('aria-labelledby')));
    ok('no name for a control on ' + v + ': ' + bad.slice(0, 3).map(e => e.outerHTML.slice(0, 120)).join(' | '), !bad.length);
    const wide = view.scrollWidth > view.clientWidth + 2 && [...view.querySelectorAll('*')].filter(e => e.getBoundingClientRect().right > view.getBoundingClientRect().right + 2 && !e.closest('.katex')).slice(0, 3).map(e => e.outerHTML.slice(0, 110)).join(' | ');
    ok(v + ' is wider than the screen: ' + wide, !wide);
  }
  // Read aloud
  let done = 0; speak('Osmosis moves water. '.repeat(400), () => done++);
  ok('read aloud: long text in parts, then finished', await until(() => done) && __calls.filter(c => c[0] === 'speak').length >= 3);
  // Back
  go('home'); go('cards'); go('notes'); ok('back 1', frBack() && current === 'cards'); ok('back 2', frBack() && current === 'home');
  // Save, share, PDF
  state.tasks.push({ id: 't1', text: 'é ok', subject: 'Biology', day: todayStr() }); save();
  actions.export(); await until(() => document.querySelector('[data-how=save]')); document.querySelector('[data-how=save]').click();
  ok('backup saved through Android', await until(() => state.settings.lastBackup === todayStr()) && __calls.some(c => c[0] === 'save'));
  const sent = __calls.find(c => c[0] === 'put')[1]; ok('backup text is whole', new TextDecoder().decode(Uint8Array.from(atob(sent.data), c => c.charCodeAt(0))).includes('é ok'));
  savePdf('T', '<p>x</p>', 'x.pdf'); await wait(50); ok('print screen', __calls.some(c => c[0] === 'print'));
  // Reminders
  state.settings.remindAt = '23:59'; state.exams = [{ id: 'e', subject: 'Maths', date: new Date(Date.now() + 9 * 864e5).toLocaleDateString('en-CA') }];
  timer.running = true; timer.at = Date.now(); timer.left = 600; const p = phonePlan(); timer.running = false;
  ok('reminders: ' + JSON.stringify(p.map(x => x.id)), p.filter(x => x.id < 30).length >= 6 && p.filter(x => x.id >= 30 && x.id < 90).length === 2 && p.some(x => x.id === 90));
  ok('database has the work', await window.api.store.save(JSON.stringify(state)) === true && JSON.parse(window.api.store.load()).tasks.length === 1);
  // More than localStorage could hold
  ok('12 MB of work fits', await window.api.store.save(JSON.stringify({ ...state, big: 'x'.repeat(12e6) })) === true); await window.api.store.save(JSON.stringify(state));
  return { out, errs: __errs };
})()`;

app.whenReady().then(async () => {
  const srv = http.createServer((q, r) => fs.readFile(path.join(root, new URL(q.url, 'http://x').pathname.replace(/\/$/, '/index.html')), (e, d) => { r.writeHead(e ? 404 : 200, { 'Content-Type': TYPES[path.extname(q.url)] || 'text/html' }); r.end(d); })).listen(0, '127.0.0.1');
  await new Promise(ok => srv.once('listening', ok));
  const pre = path.join(app.getPath('userData'), 'pre.js'); fs.writeFileSync(pre, FAKE);
  const w = new BrowserWindow({ show: false, width: 360, height: 740, useContentSize: true, webPreferences: { preload: pre, contextIsolation: false, sandbox: false, backgroundThrottling: false } });
  w.webContents.on('console-message', e => { if (e.level === 'error' && !/api\.github\.com/.test(e.message)) console.log('page:', e.message.slice(0, 300)); });
  const url = `http://127.0.0.1:${srv.address().port}/`;
  const ready = () => w.webContents.executeJavaScript('new Promise(r => { const t = setInterval(() => { if (window.frBack) { clearInterval(t); setTimeout(r, 300); } }, 50); setTimeout(r, 8000); })');
  let bad = [];
  try {
    await w.loadURL(url); await ready();
    const r = await w.webContents.executeJavaScript(CHECKS); bad = [...r.out, ...r.errs];
    // A real PDF, read inside the app.
    const p = new BrowserWindow({ show: false }); await p.loadURL('data:text/html,<p>1. Explain osmosis. [3 marks]</p><p style="page-break-before:always">Page two: caf%C3%A9</p>');
    const pdf = (await p.webContents.printToPDF({})).toString('base64'); p.destroy();
    const pages = await w.webContents.executeJavaScript(`(async () => { const click = HTMLInputElement.prototype.click; HTMLInputElement.prototype.click = function () { const d = new DataTransfer(); d.items.add(new File([Uint8Array.from(atob('${pdf}'), c => c.charCodeAt(0))], 'paper.pdf', { type: 'application/pdf' })); this.files = d.files; this.onchange(); }; try { return await window.api.notesPick(); } finally { HTMLInputElement.prototype.click = click; } })()`);
    if (!/Explain osmosis/.test(pages.data?.[0]?.pages?.[0]) || pages.data[0].pages.length !== 2) bad.push('PDF not read: ' + JSON.stringify(pages).slice(0, 200));
    bad.push(...await w.webContents.executeJavaScript(fs.readFileSync(path.join(__dirname, 'phone-checks.js'), 'utf8')));
    bad.push(...(await w.webContents.executeJavaScript('__errs')).filter(e => !r.errs.includes(e)));
    await w.webContents.executeJavaScript('flushSave()');
    // Opened again: the work is still there, and damaged work comes back from the daily copy.
    await w.loadURL(url); await ready();
    if (!await w.webContents.executeJavaScript(`state.tasks[0]?.text === 'é ok' && state.settings.remindAt === '23:59'`)) bad.push('work lost after reopening');
    await w.webContents.executeJavaScript(`new Promise(ok => { save = () => true; const r = indexedDB.open('focusrevise', 1); r.onsuccess = () => { const t = r.result.transaction('kv', 'readwrite'), k = t.objectStore('kv'); k.put(JSON.stringify(state), 'copy-2020-01-01'); k.getAllKeys().onsuccess = e => e.target.result.filter(x => /^copy-/.test(x) && x !== 'copy-2020-01-01').forEach(x => k.delete(x)); k.put('{"broken', 'data'); t.oncomplete = ok; }; })`);
    await w.loadURL(url); await ready();
    if (!await w.webContents.executeJavaScript(`state.tasks[0]?.text === 'é ok'`)) bad.push('damaged work was not restored from the daily copy');
  } catch (e) { bad.push(String(e.stack || e)); }
  clearTimeout(timer);
  if (bad.length) { console.error('phone test FAILED:\n- ' + bad.join('\n- ')); app.exit(1); } else { console.log('phone test passed'); app.exit(0); }
});
