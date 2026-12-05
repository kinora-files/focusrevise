const { app, BrowserWindow, ipcMain, shell, dialog, safeStorage, session } = require('electron');
const path = require('path');
const fs = require('fs');
const ai = require('./ai');
const anki = require('./anki');
const keybox = require('./keybox');
const updates = require('./updater');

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
function builtinKeys() {
  try { return JSON.parse(keybox.open(fs.readFileSync(path.join(__dirname, 'builtin-keys.enc')))); } catch { /* not packed */ }
  try { return JSON.parse(fs.readFileSync(path.join(__dirname, 'builtin-keys.json'), 'utf8')); } catch { return {}; }
}
// A provider may have one key or a list of keys: {"gemini": ["key1", "key2"], "groq": "key3"}.
function builtinList(provider) {
  return [].concat(builtinKeys()[provider] || []).map(k => String(k).trim()).filter(k => k && !k.startsWith('PASTE'));
}
const builtinKey = provider => builtinList(provider)[0] || '';
// Built-in keys to try in order: the chosen provider's keys first, then the other providers' as backup.
function builtinTries(cfg, messages) {
  const hasImage = messages.some(m => Array.isArray(m.content) && m.content.some(c => c.type === 'image_url'));
  const order = [cfg.provider, ...Object.keys(ai.PROVIDERS).filter(p => p !== cfg.provider)];
  return order.filter(p => ai.PROVIDERS[p].needsKey && ai.PROVIDERS[p].defaultModel && (!hasImage || ai.PROVIDERS[p].vision))
    .flatMap(p => builtinList(p).map(key => ({ provider: p, model: p === cfg.provider ? cfg.model : '', key })));
}
function getKey(provider) {
  const enc = readSecrets()[provider];
  if (enc) { try { return safeStorage.decryptString(Buffer.from(enc, 'base64')); } catch { /* fall back */ } }
  return builtinKey(provider);
}
function setKey(provider, key) {
  const s = readSecrets();
  if (key) s[provider] = safeStorage.encryptString(key).toString('base64');
  else delete s[provider];
  fs.writeFileSync(secretsFile(), JSON.stringify(s));
}

function createWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 860,
    minWidth: 900,
    minHeight: 640,
    title: 'FocusRevise',
    backgroundColor: '#FBF5E6',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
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
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('file://')) { e.preventDefault(); openSafe(url); } });
}

function openSafe(url) {
  if (/^https:\/\//i.test(url)) shell.openExternal(url);
}

// One copy at a time: opening it again (or the reopen after an update) focuses the open window.
const firstCopy = app.requestSingleInstanceLock();
if (!firstCopy) app.quit();
app.on('second-instance', () => {
  const w = BrowserWindow.getAllWindows()[0];
  if (w) { if (w.isMinimized()) w.restore(); w.focus(); }
});

app.whenReady().then(() => {
  if (!firstCopy) return;
  fs.mkdirSync(libraryDir(), { recursive: true });
  // Camera for photographing answers and timer notifications; deny everything else.
  session.defaultSession.setPermissionRequestHandler((_wc, perm, cb) => cb(perm === 'media' || perm === 'notifications'));

  ipcMain.handle('ai:providers', () => Object.fromEntries(Object.entries(ai.PROVIDERS).map(([id, p]) => [id, { ...p, hasKey: !!getKey(id), ownKey: !!readSecrets()[id] }])));
  ipcMain.handle('ai:setKey', (_e, provider, key) => { setKey(provider, String(key || '').trim()); return true; });
  ipcMain.handle('ai:chat', async (_e, cfg, messages, opts) => {
    const p = ai.PROVIDERS[cfg.provider];
    // The student's own key (or Ollama) is used alone; the built-in keys back each other up.
    const own = readSecrets()[cfg.provider] || !p?.needsKey;
    const tries = own ? [] : builtinTries(cfg, messages);
    if (!tries.length) tries.push({ ...cfg, key: getKey(cfg.provider) });
    return ai.chatWithBackups(tries, messages, opts, log);
  });
  ipcMain.handle('ai:models', async (_e, cfg) => {
    try { return { ok: true, data: await ai.listModels({ ...cfg, key: getKey(cfg.provider) }) }; }
    catch (err) { return { ok: false, error: err.message }; }
  });

  ipcMain.handle('ai:transcribe', async (_e, audio, mime) => {
    const own = readSecrets().groq ? [getKey('groq')] : builtinList('groq');
    if (!own.length) return { ok: false, error: 'Voice typing needs a free Groq key (Settings). You can also press Windows + H to speak.' };
    try { return { ok: true, text: await ai.transcribe(own, Buffer.from(audio), String(mime || 'audio/webm')) }; }
    catch (err) { log('transcribe:', err.status || '', err.message); return { ok: false, error: err.message }; }
  });
  // Save a page (report, formula sheet) as a PDF. JavaScript is off in the hidden window: it only lays out the HTML.
  ipcMain.handle('pdf:save', async (_e, html, name) => {
    const tmp = path.join(app.getPath('temp'), `focusrevise-${Date.now()}.html`);
    const base = `<base href="${require('url').pathToFileURL(path.join(__dirname, 'renderer') + path.sep).href}">`;
    fs.writeFileSync(tmp, String(html).replace('<head>', `<head>${base}`));
    const w = new BrowserWindow({ show: false, webPreferences: { javascript: false, sandbox: true, contextIsolation: true } });
    try {
      await w.loadFile(tmp);
      const pdf = await w.webContents.printToPDF({ pageSize: 'A4', printBackground: true, margins: { marginType: 'default' } });
      const r = await dialog.showSaveDialog({ defaultPath: path.join(app.getPath('documents'), String(name || 'FocusRevise.pdf').replace(/[\\/:*?"<>|]/g, '_')), filters: [{ name: 'PDF', extensions: ['pdf'] }] });
      if (r.canceled) return { ok: false };
      fs.writeFileSync(r.filePath, pdf);
      shell.openPath(r.filePath);
      return { ok: true, file: r.filePath };
    } catch (err) { log('pdf:', err.message); return { ok: false, error: err.message }; }
    finally { w.destroy(); fs.rmSync(tmp, { force: true }); }
  });
  ipcMain.handle('open:external', (_e, url) => openSafe(url));
  ipcMain.handle('log:show', () => { if (!fs.existsSync(logFile())) log('log opened'); shell.showItemInFolder(logFile()); });

  const updater = updates.setup({ app, send: s => BrowserWindow.getAllWindows().forEach(w => w.webContents.send('update:status', s)) });
  ipcMain.handle('update:status', () => updater.status());
  ipcMain.handle('update:check', () => updater.check());
  ipcMain.handle('update:install', () => updater.install());

  ipcMain.handle('library:import', async () => {
    const r = await dialog.showOpenDialog({ properties: ['openFile', 'multiSelections'], filters: [{ name: 'Papers', extensions: ['pdf'] }] });
    if (r.canceled) return [];
    return r.filePaths.map(src => {
      const name = `${Date.now()}-${path.basename(src).replace(/[^\w.\- ]/g, '_')}`;
      fs.copyFileSync(src, path.join(libraryDir(), name));
      return { file: name, original: path.basename(src) };
    });
  });
  ipcMain.handle('cards:import', async () => {
    const r = await dialog.showOpenDialog({ properties: ['openFile', 'multiSelections'], filters: [{ name: 'Anki decks or text', extensions: ['apkg', 'colpkg', 'txt', 'tsv', 'csv'] }] });
    if (r.canceled) return { ok: true, data: [] };
    try { return { ok: true, data: r.filePaths.flatMap(f => anki.importFile(f)) }; }
    catch (err) { return { ok: false, error: err.message }; }
  });
  ipcMain.handle('library:open', (_e, file) => {
    const full = path.join(libraryDir(), path.basename(String(file)));
    return fs.existsSync(full) ? shell.openPath(full) : 'File missing';
  });
  ipcMain.handle('library:remove', (_e, file) => {
    const full = path.join(libraryDir(), path.basename(String(file)));
    if (fs.existsSync(full)) fs.unlinkSync(full);
    return true;
  });

  createWindow();
  updater.start();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});

app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
