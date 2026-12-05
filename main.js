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
function builtinKey(provider) {
  const k = String(builtinKeys()[provider] || '').trim();
  return k.startsWith('PASTE') ? '' : k;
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
    try { return { ok: true, data: await ai.chat({ ...cfg, key: getKey(cfg.provider) }, messages, opts) }; }
    catch (err) { return { ok: false, error: err.message }; }
  });
  ipcMain.handle('ai:models', async (_e, cfg) => {
    try { return { ok: true, data: await ai.listModels({ ...cfg, key: getKey(cfg.provider) }) }; }
    catch (err) { return { ok: false, error: err.message }; }
  });

  ipcMain.handle('open:external', (_e, url) => openSafe(url));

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
