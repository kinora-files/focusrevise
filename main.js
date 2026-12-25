const { app, BrowserWindow, ipcMain, shell, dialog, safeStorage, session } = require('electron');
const path = require('path');
const fs = require('fs');
const ai = require('./ai');
const anki = require('./anki');
const ankiExport = require('./anki-export');
const { decodeText } = require('./renderer/logic');
const keybox = require('./keybox');
const updates = require('./updater');
const storeLib = require('./store');
const desk = require('./desk');
const desk2 = require('./desk2');
let deskMore = null;
const localAi = require('./local-ai');
const googleLib = require('./google');
let mainWin = null;

const dataDir = () => app.getPath('userData');
const libraryDir = () => path.join(dataDir(), 'library');
const secretsFile = () => path.join(dataDir(), 'secrets.json');
const logFile = () => path.join(dataDir(), 'error-log.txt');

// Error log a student can send when something breaks. Never write keys or answers here.
function log(...parts) {
  try {
    const f = logFile();
    if (fs.existsSync(f) && fs.statSync(f).size > 300000) fs.writeFileSync(f, fs.readFileSync(f, 'utf8').slice(-150000));
    fs.appendFileSync(f, `${new Date().toISOString()} v${app.getVersion()} ${parts.join(' ')}
`);
  } catch { /* logging must never break the app */ }
}
process.on('uncaughtException', e => log('crash:', e?.stack || e));
process.on('unhandledRejection', e => log('unhandled:', e?.stack || e));

// API keys live only in the main process, encrypted with Windows DPAPI via safeStorage.
function readSecrets() {
  try { return JSON.parse(fs.readFileSync(secretsFile(), 'utf8')); } catch { return {}; }
}
// Key shipped inside the app, used when the student has not saved their own.
// Releases carry builtin-keys.enc (see scripts/pack-key.js); builtin-keys.json is only read when running from source.
let builtinCache = null; // opened once: asked for on every AI request
function builtinKeys() { return (builtinCache ||= readBuiltinKeys()); }
function readBuiltinKeys() {
  // From source the .json wins (an old .enc from the last build may be stale); releases ship only the .enc.
  try { return JSON.parse(fs.readFileSync(path.join(__dirname, 'builtin-keys.json'), 'utf8')); } catch { /* packed release */ }
  try { return JSON.parse(keybox.open(fs.readFileSync(path.join(__dirname, 'builtin-keys.enc')))); } catch { return {}; }
}
// A provider may have one key or a list of keys: {"gemini": ["key1", "key2"], "groq": "key3"}.
// Each install starts at a different key, so all students don't use up the first key together.
function builtinList(provider) {
  const keys = [].concat(builtinKeys()[provider] || []).map(k => String(k).trim()).filter(k => k && !k.startsWith('PASTE'));
  const start = keys.length ? installSeed() % keys.length : 0;
  return [...keys.slice(start), ...keys.slice(0, start)];
}
function installSeed() {
  const f = path.join(dataDir(), 'install-id');
  let id = '';
  try { id = fs.readFileSync(f, 'utf8').trim(); } catch { /* first start */ }
  if (!id) { id = require('crypto').randomBytes(8).toString('hex'); try { fs.writeFileSync(f, id); } catch { /* read-only */ } }
  return parseInt(id.slice(0, 8), 16) || 0;
}
// Fair use of the shared built-in keys: each install gets a daily number of AI uses. A student's own key has no cap.
const DAILY_CAP = 80;
// Quick jobs (flashcard marking, key terms) run on the lite model, which has a much bigger free allowance: own count.
const LIGHT_CAP = 400;
const usageFile = () => path.join(dataDir(), 'usage.json');
function builtinUse(add = 0, kind = 'n') {
  const day = new Date().toLocaleDateString('en-CA');
  let u = {};
  try { u = JSON.parse(fs.readFileSync(usageFile(), 'utf8')); } catch { /* first use */ }
  if (u.day !== day) u = { day, n: 0, light: 0 };
  if (add) { u[kind] = (u[kind] || 0) + add; try { fs.writeFileSync(usageFile(), JSON.stringify(u)); } catch { /* ignore */ } }
  return u[kind] || 0;
}
const builtinKey = provider => builtinList(provider)[0] || (builtinKeys().relay && ['gemini', 'groq'].includes(provider) ? builtinKeys().relay.token : '');
// Built-in AIs to try in order: the chosen one first, then the others as backup.
const builtinTries = (cfg, messages, opts) => ai.planTries(cfg, messages, opts, builtinList, builtinKeys().relay);
// The student's own saved key. A key this PC can't unlock (e.g. copied from another PC) counts as no key,
// so the built-in ones take over with their daily limit and backups.
function ownKey(provider) {
  const enc = readSecrets()[provider];
  if (enc) { try { return safeStorage.decryptString(Buffer.from(enc, 'base64')); } catch { /* not usable here */ } }
  return '';
}
const getKey = provider => ownKey(provider) || builtinKey(provider);
function setKey(provider, key) {
  const s = readSecrets();
  if (key) s[provider] = safeStorage.encryptString(key).toString('base64');
  else delete s[provider];
  fs.writeFileSync(secretsFile(), JSON.stringify(s));
}

function createWindow() {
  const win = mainWin = new BrowserWindow({
    show: !process.argv.includes('--hidden'), // started with Windows: wait in the tray
    width: 1280,
    height: 860,
    minWidth: 900,
    minHeight: 640,
    title: 'FocusRevise',
    backgroundColor: '#F6F3EC',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      // The focus timer, phone link and study room must keep running while the window is minimised or in the tray.
      backgroundThrottling: false,
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });
  win.loadFile(path.join(__dirname, 'renderer', 'index.html'));
  win.webContents.on('console-message', (e, level, message, line, source) => {
    if ((e.level ?? level) === 'error' || level === 3) log('page:', e.message ?? message, `(${String(e.sourceId ?? source).split('/').pop()}:${e.lineNumber ?? line})`);
  });
  win.webContents.on('render-process-gone', (_e, d) => log('page crashed:', d.reason, d.exitCode));
  // Never navigate the app window away; send links to the real browser instead.
  win.webContents.setWindowOpenHandler(({ url }) => { openSafe(url); return { action: 'deny' }; });
  // Only the app's own page may load here: a file dropped on the window must not replace the app.
  const page = u => String(u).split(/[?#]/)[0];
  win.webContents.on('will-navigate', (e, url) => { if (page(url) !== page(win.webContents.getURL())) { e.preventDefault(); openSafe(url); } });
  // Closing the main window closes the app, even if the mini timer is still open.
  win.on('closed', () => { mainWin = null; if (process.platform !== 'darwin') app.quit(); });
}

function openSafe(url) {
  if (/^https:\/\//i.test(url)) shell.openExternal(url);
}

// One copy at a time: opening it again (or the reopen after an update) focuses the open window.
const firstCopy = app.requestSingleInstanceLock();
if (!firstCopy) app.quit();
app.on('second-instance', (_e, argv) => {
  deskMore?.fromArgs(argv);
  const w = mainWin;
  if (w && !w.isDestroyed()) { if (w.isMinimized()) w.restore(); w.show(); w.focus(); }
});

app.whenReady().then(() => {
  if (!firstCopy) return;
  fs.mkdirSync(libraryDir(), { recursive: true });
  // Camera for photographing answers and timer notifications; deny everything else.
  session.defaultSession.setPermissionRequestHandler((_wc, perm, cb) => cb(perm === 'media' || perm === 'notifications'));

  ipcMain.handle('ai:providers', () => Object.fromEntries(Object.entries(ai.PROVIDERS).map(([id, p]) => [id, { ...p, hasKey: !!getKey(id), ownKey: !!ownKey(id) }])));
  ipcMain.handle('ai:setKey', (_e, provider, key) => { try { setKey(provider, String(key || '').trim()); return true; } catch (e) { log('save key:', e.message); return false; } });
  // One request can be cancelled (ai:cancel) and reports its text so far (ai:progress), by the id the page gave it.
  const running = new Map();
  ipcMain.on('ai:cancel', (_e, id) => running.get(id)?.abort());
  ipcMain.handle('ai:chat', async (e, cfg, messages, opts = {}) => {
    const id = String(opts.id || ''), ctl = new AbortController();
    const send = m => { if (!e.sender.isDestroyed()) e.sender.send('ai:progress', { id, ...m }); };
    let sent = 0;
    if (id) {
      running.set(id, ctl);
      Object.assign(opts, { signal: ctl.signal, onStatus: status => send({ status }),
        onToken: text => { if (Date.now() - sent > 120) { sent = Date.now(); send({ text }); } } });
    }
    try { return await aiChat(cfg, messages, opts); } finally { running.delete(id); }
  });
  async function aiChat(cfg, messages, opts) {
    const p = ai.PROVIDERS[cfg.provider];
    // The student's own key (or Ollama) is used alone; the built-in keys back each other up.
    const own = !!ownKey(cfg.provider) || !p?.needsKey;
    const tries = own ? [] : builtinTries(cfg, messages, opts);
    if (opts?.alt && !tries.length) return { ok: false, error: 'No second AI available.' };
    const kind = opts?.light ? 'light' : 'n', cap = opts?.light ? LIGHT_CAP : DAILY_CAP;
    if (tries.length && !opts?.alt && builtinUse(0, kind) >= cap) return { ok: false, limit: true, error: `You've used the free AI ${cap} times today for ${opts?.light ? 'quick jobs like marking flashcards' : 'bigger jobs like marking answers'}, which is this PC's fair share of the shared free AI. It resets tomorrow. Everything that doesn't need the AI still works.` };
    if (!tries.length) tries.push({ ...cfg, key: getKey(cfg.provider) });
    const r = await ai.chatWithBackups(tries, messages, opts, log);
    // The second opinion on a marked answer is free: it comes with a mark already counted.
    if (r.ok && !own && !opts?.alt) builtinUse(1, kind);
    // The built-in key was refused: that is not something the student can fix in Settings.
    if (!r.ok && !own && !r.limit && [401, 403].includes(r.status)) r.error = 'The free AI is not working right now. Try again later, or check for an app update. Everything that does not need the AI still works.';
    return r;
  }
  ipcMain.handle('ai:models', async (_e, cfg) => {
    // The relay only passes on questions, and its password must never go to the AI company itself.
    if (builtinKeys().relay && !ownKey(cfg.provider) && ['gemini', 'groq'].includes(cfg.provider)) return { ok: false, error: 'The model list needs your own free key (save it above first). The built-in AI picks its own model.' };
    try { return { ok: true, data: await ai.listModels({ ...cfg, key: getKey(cfg.provider) }) }; }
    catch (err) { return { ok: false, error: err.message }; }
  });

  ipcMain.handle('ai:transcribe', async (_e, audio, mime) => {
    const mine = ownKey('groq'), relay = !mine && builtinKeys().relay, keys = mine ? [mine] : relay ? [relay.token] : builtinList('groq');
    if (!keys.length) return { ok: false, error: 'Voice typing needs a free Groq key (Settings). You can also press Windows + H to speak.' };
    if (!mine && builtinUse(0, 'light') >= LIGHT_CAP) return { ok: false, limit: true, error: `You've used the free AI ${LIGHT_CAP} times today for quick jobs like voice typing. It resets tomorrow. Windows + H still works.` };
    try { const text = await ai.transcribe(keys, Buffer.from(audio), String(mime || 'audio/webm'), relay ? `${relay.url}/groq` : undefined); if (!mine) builtinUse(1, 'light'); return { ok: true, text }; }
    catch (err) { log('transcribe:', err.status || '', err.message); return { ok: false, error: err.message }; }
  });
  // Save a page (report, formula sheet) as a PDF. JavaScript is off in the hidden window: it only lays out the HTML.
  ipcMain.handle('pdf:save', async (_e, html, name) => {
    const tmp = path.join(app.getPath('temp'), `focusrevise-${Date.now()}.html`);
    const base = `<base href="${require('url').pathToFileURL(path.join(__dirname, 'renderer') + path.sep).href}">`;
    let w;
    try {
      fs.writeFileSync(tmp, String(html).replace('<head>', () => `<head>${base}`));
      w = new BrowserWindow({ show: false, webPreferences: { javascript: false, sandbox: true, contextIsolation: true } });
      await w.loadFile(tmp);
      const pdf = await w.webContents.printToPDF({ pageSize: 'A4', printBackground: true, margins: { marginType: 'default' } });
      const r = await dialog.showSaveDialog({ defaultPath: path.join(app.getPath('documents'), String(name || 'FocusRevise.pdf').replace(/[\\/:*?"<>|]/g, '_')), filters: [{ name: 'PDF', extensions: ['pdf'] }] });
      if (r.canceled) return { ok: false };
      try { fs.writeFileSync(r.filePath, pdf); } catch (e) { log('pdf:', e.message); return { ok: false, error: 'the file may be open in another app, or the folder is read-only. Close it, or pick another name.' }; }
      shell.openPath(r.filePath);
      return { ok: true, file: r.filePath };
    } catch (err) { log('pdf:', err.message); return { ok: false, error: err.message }; }
    finally { w?.destroy(); fs.rmSync(tmp, { force: true }); }
  });
  ipcMain.handle('open:external', (_e, url) => openSafe(url));
  // YouTube summaries (Gemini only). Counts towards the daily fair-use cap like other AI use.
  ipcMain.handle('ai:gemini', async (_e, parts) => {
    const own = ownKey('gemini'), relay = !own && builtinKeys().relay, keys = own ? [own] : relay ? [relay.token] : builtinList('gemini');
    if (!keys.length) return { ok: false, error: 'This needs the free Gemini AI.' };
    if (!own && builtinUse() >= DAILY_CAP) return { ok: false, limit: true, error: `You've used the free AI ${DAILY_CAP} times today. It resets tomorrow.` };
    const clean = (Array.isArray(parts) ? parts : []).slice(0, 4).map(p => (p?.file_data?.file_uri && /^https:\/\/(www\.|m\.)?(youtube\.com|youtu\.be)\//.test(p.file_data.file_uri)
      ? { file_data: { file_uri: String(p.file_data.file_uri) } } : { text: String(p?.text || '').slice(0, 20000) }));
    try {
      const data = await ai.gemini(keys, clean, relay ? `${relay.url}/gemini-native` : undefined);
      if (!own) builtinUse(1);
      return { ok: true, data };
    } catch (err) { log('gemini:', err.status || '', err.message.slice(0, 120)); return { ok: false, error: err.message, limit: err.status === 429 }; }
  });
  // Free public data the app reads (no keys, nothing personal sent). Only these sites.
  const NET_OK = ['api.worldbank.org', 'api.dictionaryapi.dev', 'api.datamuse.com', 'pubchem.ncbi.nlm.nih.gov', 'en.wikipedia.org', 'www.gutenberg.org', 'poetrydb.org',
    'commons.wikimedia.org', 'upload.wikimedia.org', 'thumb.wikimedia.org', 'archive-api.open-meteo.com', 'geocoding-api.open-meteo.com'];
  ipcMain.handle('net:get', async (_e, url, as) => {
    try {
      const u = new URL(String(url));
      if (u.protocol !== 'https:' || !NET_OK.includes(u.hostname)) return { ok: false, error: 'Not allowed' };
      const r = await fetch(u, { signal: AbortSignal.timeout(20000), headers: { 'User-Agent': 'FocusRevise (revision app)' } });
      if (!r.ok) return { ok: false, status: r.status, error: r.status === 404 ? 'Not found' : `Error ${r.status}` };
      if (as === 'image') {
        const type = (r.headers.get('content-type') || 'image/png').split(';')[0], b = Buffer.from(await r.arrayBuffer());
        return /^image\/[\w.+-]+$/.test(type) && b.length < 15e6 ? { ok: true, data: `data:${type};base64,${b.toString('base64')}` } : { ok: false, error: 'That picture could not be used.' };
      }
      const text = await r.text();
      return { ok: true, data: text.length > 3e6 ? text.slice(0, 3e6) : text };
    } catch { return { ok: false, error: 'No internet connection.' }; }
  });
  // Text out of a PDF the student picks (for "Ask my notes"). Read on this PC only.
  ipcMain.handle('notes:pick', async () => {
    const r = await dialog.showOpenDialog({ title: 'Choose notes (PDF or text)', properties: ['openFile', 'multiSelections'], filters: [{ name: 'Notes', extensions: ['pdf', 'txt', 'md'] }] });
    if (r.canceled) return { ok: true, data: [] };
    const out = [];
    for (const f of r.filePaths.slice(0, 10)) {
      try {
        if (/\.pdf$/i.test(f)) {
          const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
          const doc = await pdfjs.getDocument({ data: new Uint8Array(fs.readFileSync(f)), useSystemFonts: true, isEvalSupported: false }).promise;
          const pages = [];
          for (let i = 1; i <= Math.min(doc.numPages, 400); i++) pages.push((await (await doc.getPage(i)).getTextContent()).items.map(x => x.str).join(' '));
          doc.loadingTask.destroy();
          out.push({ name: path.basename(f), pages });
        } else out.push({ name: path.basename(f), pages: decodeText(fs.readFileSync(f)).split(/\f|(?:\r?\n){3,}/).slice(0, 400) });
      } catch (e) { log('notes:', e.message); out.push({ name: path.basename(f), error: 'Could not read this file. If it is a scanned PDF, it has no text to read.' }); }
    }
    return { ok: true, data: out };
  });
  // Grab the screen (with this window hidden) so the student can cut out a question from a PDF or website.
  ipcMain.handle('screen:grab', async () => {
    const { desktopCapturer, screen } = require('electron');
    const d = screen.getDisplayNearestPoint(screen.getCursorScreenPoint());
    const size = { width: Math.round(d.size.width * d.scaleFactor), height: Math.round(d.size.height * d.scaleFactor) };
    const w = mainWin;
    w?.hide(); await new Promise(ok => setTimeout(ok, 350));
    try {
      const srcs = await desktopCapturer.getSources({ types: ['screen'], thumbnailSize: size });
      const src = srcs.find(s => s.display_id === String(d.id)) || srcs[0];
      return { ok: !!src, data: src?.thumbnail.toDataURL() };
    } catch (e) { log('grab:', e.message); return { ok: false, error: e.message }; }
    finally { w?.show(); w?.focus(); }
  });
  ipcMain.handle('ai:usage', (_e, provider) => ({ used: builtinUse(), cap: DAILY_CAP, own: !!ownKey(provider) || ai.PROVIDERS[provider]?.needsKey === false }));
  ipcMain.handle('log:tail', () => { try { return fs.readFileSync(logFile(), 'utf8').split(/\r?\n/).slice(-40).join('\n'); } catch { return ''; } });

  // Saved data lives in a file (see store.js). load/flush are synchronous so the page has its data before it draws.
  const store = storeLib.setup(dataDir(), log);
  ipcMain.on('store:load', e => { e.returnValue = store.load(); });
  ipcMain.on('store:save', (e, text) => { if (!store.save(text) && !e.sender.isDestroyed()) e.sender.send('store:problem', 'full'); });
  ipcMain.on('store:flush', (e, text) => { e.returnValue = store.flush(text); });
  ipcMain.handle('store:folder', () => store.folder());
  ipcMain.handle('store:pickFolder', async () => {
    const r = await dialog.showOpenDialog({ title: 'Choose a folder for daily backups (e.g. OneDrive)', properties: ['openDirectory', 'createDirectory'] });
    return r.canceled ? store.folder() : store.setFolder(r.filePaths[0]);
  });
  ipcMain.handle('store:clearFolder', () => store.setFolder(''));
  // Google sign-in for the encrypted Drive backup (see google.js and renderer/cloud.js).
  const google = googleLib.setup({ file: path.join(dataDir(), 'google.json'), client: () => builtinKeys().google || {}, safeStorage, openUrl: openSafe, log });
  ipcMain.handle('google:status', () => google.status());
  ipcMain.handle('google:signIn', () => google.signIn());
  ipcMain.handle('google:signOut', () => google.signOut());
  ipcMain.handle('google:http', (_e, method, url, headers, body) => google.request(method, url, headers, body));
  ipcMain.handle('store:openBackups', () => { fs.mkdirSync(store.backups, { recursive: true }); shell.openPath(store.backups); });
  ipcMain.handle('log:show', () => { if (!fs.existsSync(logFile())) log('log opened'); shell.showItemInFolder(logFile()); });

  const updater = updates.setup({ app, send: s => BrowserWindow.getAllWindows().forEach(w => w.webContents.send('update:status', s)) });
  ipcMain.handle('update:status', () => updater.status());
  ipcMain.handle('update:check', () => updater.check());
  ipcMain.handle('update:beta', (_e, on) => { updater.setBeta(on); return true; });
  ipcMain.handle('update:install', () => updater.install());

  ipcMain.handle('library:import', async () => {
    const r = await dialog.showOpenDialog({ properties: ['openFile', 'multiSelections'], filters: [{ name: 'Papers', extensions: ['pdf'] }] });
    if (r.canceled) return [];
    return r.filePaths.map((src, i) => { try {
      const name = `${Date.now()}${i || ''}-${path.basename(src).replace(/[^\w.\- ]/g, '_').slice(-150)}`;
      fs.copyFileSync(src, path.join(libraryDir(), name));
      return { file: name, original: path.basename(src) };
    } catch (e) { log('paper:', e.message); return { error: true, original: path.basename(src) }; } });
  });
  ipcMain.handle('cards:import', async (_e, folder) => {
    const r = await dialog.showOpenDialog(folder ? { title: 'Pick a folder of flashcards', properties: ['openDirectory'] } : { properties: ['openFile', 'multiSelections'], filters: [{ name: 'Anki decks or text', extensions: ['apkg', 'colpkg', 'txt', 'tsv', 'csv'] }] });
    if (r.canceled) return { ok: true, data: [] };
    // One bad file must not lose the good ones.
    // dirs (and base, the folder that was picked): the app builds the same folders from them.
    const data = [], failed = [], root = folder ? r.filePaths[0] : '', files = folder ? anki.cardFiles(root) : r.filePaths;
    const base = folder ? Math.max(0, anki.foldersOf(path.join(root, 'x')).length - 1) : null;
    for (const f of files) { try { if (!folder || anki.looksLikeCards(f)) data.push(...anki.importFile(f).map(d => ({ ...d, dirs: anki.foldersOf(f), base }))); } catch (err) { log('anki:', err.message); failed.push(`${path.basename(f)}: ${err.message}`); } }
    if (folder && !data.length && !failed.length) return { ok: false, error: 'No flashcards found in that folder. It looks for Anki files (.apkg) and text files with a tab between front and back.' };
    return data.length || !failed.length ? { ok: true, data, failed } : { ok: false, error: failed[0] };
  });
  ipcMain.handle('cards:export', async (_e, decks, name) => {
    try {
      const { buf, count } = ankiExport.buildApkg(Array.isArray(decks) ? decks : []);
      if (!count) return { ok: false, error: 'No cards to export.' };
      const r = await dialog.showSaveDialog(mainWin, { defaultPath: `${String(name || 'FocusRevise').replace(/[\\/:*?"<>|]/g, '-')}.apkg`, filters: [{ name: 'Anki deck', extensions: ['apkg'] }] });
      if (r.canceled || !r.filePath) return { ok: true, data: 0 };
      fs.writeFileSync(r.filePath, buf);
      return { ok: true, data: count };
    } catch (err) { log('export:', err.message); return { ok: false, error: 'Could not make the Anki file.' }; }
  });
  ipcMain.handle('library:open', (_e, file) => {
    const full = path.join(libraryDir(), path.basename(String(file)));
    return fs.existsSync(full) ? shell.openPath(full) : 'File missing';
  });
  ipcMain.handle('library:remove', (_e, file) => {
    const full = path.join(libraryDir(), path.basename(String(file)));
    try { fs.rmSync(full, { force: true }); return true; } catch (e) { log('paper:', e.message); return false; } // open in a PDF reader
  });

  createWindow();
  desk.setup({ mainWindow: () => mainWin, log });
  deskMore = desk2.setup({ mainWindow: () => mainWin, log });
  require('./sync').setup({ mainWindow: () => mainWin, log });
  mainWin.webContents.once('did-finish-load', () => { deskMore.fromArgs(process.argv); if (store.restored()) mainWin.webContents.send('store:problem', 'restored', store.restored()); });
  localAi.setup({ send: (ch, d) => mainWin?.webContents.send(ch, d), log });
  updater.start();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});

app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
