// Desktop extras in the main process: tray icon, quick-add hotkey, start with Windows, real idle time,
// taskbar progress, an always-on-top mini timer, and the phone companion (flashcards over home Wi-Fi).
const { app, BrowserWindow, Tray, Menu, globalShortcut, powerMonitor, ipcMain, nativeImage } = require('electron');
const path = require('path');
const http = require('http');
const os = require('os');
const crypto = require('crypto');
const fs = require('fs');

// This PC's addresses on the home network, real network cards before virtual ones (VirtualBox, Hyper-V, VPNs):
// a phone can't reach the virtual ones.
function lanIps() {
  const all = Object.entries(os.networkInterfaces()).flatMap(([name, l]) => (l || []).filter(i => i.family === 'IPv4' && !i.internal && !/^169\.254/.test(i.address)).map(i => ({ ip: i.address, virtual: /vethernet|virtual|vmware|vbox|hyper-v|wsl|docker|tailscale|zerotier|vpn/i.test(name) })));
  return all.sort((a, b) => a.virtual - b.virtual).map(x => x.ip);
}

function setup({ mainWindow, log }) {
  const send = (ch, ...a) => { const w = mainWindow(); if (w && !w.isDestroyed()) w.webContents.send(ch, ...a); };
  const show = () => { const w = mainWindow(); if (!w) return; if (w.isMinimized()) w.restore(); w.show(); w.focus(); };
  let tray = null, mini = null, status = { text: 'FocusRevise', running: false };

  // ---------- Tray ----------
  app.getFileIcon(process.execPath, { size: 'small' }).catch(() => nativeImage.createEmpty()).then(img => {
    try {
      tray = new Tray(img.isEmpty() ? nativeImage.createEmpty() : img);
      tray.on('click', show);
      drawTray();
    } catch (e) { log('tray:', e.message); }
  });
  let drawn = '';
  function drawTray() {
    if (!tray) return;
    tray.setToolTip(status.text.slice(0, 120)); // the time left changes every second; the menu only when the timer starts or stops
    const k = `${status.running}${!!mini}`;
    if (k === drawn) return;
    drawn = k;
    tray.setContextMenu(Menu.buildFromTemplate([
      { label: status.running ? '⏸ Pause timer' : '▶ Start focus timer', click: () => send('desk:cmd', 'timer') },
      { label: '➕ Quick add (Ctrl+Alt+N)', click: () => { show(); send('desk:cmd', 'quick'); } },
      { label: '⏱ Mini timer on top', type: 'checkbox', checked: !!mini, click: () => toggleMini() },
      { label: 'Open FocusRevise', click: show },
      { type: 'separator' },
      { label: 'Quit', click: () => app.quit() },
    ]));
  }

  // ---------- Hotkey: add a card or task from anywhere ----------
  try { if (!globalShortcut.register('CommandOrControl+Alt+N', () => { show(); send('desk:cmd', 'quick'); })) log('hotkey: Ctrl+Alt+N is used by another app'); } catch (e) { log('hotkey:', e.message); }
  app.on('will-quit', () => globalShortcut.unregisterAll());

  // ---------- System: idle time, sleep, start with Windows, taskbar progress ----------
  ipcMain.handle('sys:idle', () => powerMonitor.getSystemIdleTime());
  powerMonitor.on('suspend', () => send('desk:cmd', 'suspend'));
  powerMonitor.on('lock-screen', () => send('desk:cmd', 'suspend'));
  ipcMain.handle('sys:login', (_e, on) => {
    if (typeof on === 'boolean' && app.isPackaged) app.setLoginItemSettings({ openAtLogin: on, args: ['--hidden'] });
    return app.isPackaged ? app.getLoginItemSettings({ args: ['--hidden'] }).openAtLogin : null;
  });
  ipcMain.on('desk:status', (_e, s) => {
    status = { text: String(s?.text || 'FocusRevise'), running: !!s?.running, time: String(s?.time || ''), phase: String(s?.phase || ''), frac: Number(s?.frac) };
    const w = mainWindow();
    if (w && !w.isDestroyed()) w.setProgressBar(status.running && status.frac >= 0 ? Math.min(1, status.frac) : -1, { mode: status.running ? 'normal' : 'none' });
    if (mini && !mini.isDestroyed()) mini.webContents.send('mini:status', status);
    drawTray();
  });

  // ---------- Mini timer that stays on top of other windows ----------
  function toggleMini(on = !mini) {
    if (!on) { mini?.destroy(); return; } // 'closed' below tidies up
    if (mini) return;
    const me = mini = new BrowserWindow({ width: 230, height: 96, alwaysOnTop: true, frame: false, resizable: false, skipTaskbar: true, minimizable: false, maximizable: false,
      backgroundColor: '#FBF5E6', title: 'FocusRevise timer',
      webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true } });
    mini.setAlwaysOnTop(true, 'floating');
    mini.loadFile(path.join(__dirname, 'renderer', 'mini.html'));
    mini.webContents.on('did-finish-load', () => mini?.webContents.send('mini:status', status));
    mini.on('closed', () => { if (mini !== me) return; mini = null; drawTray(); send('desk:mini', false); });
    drawTray(); send('desk:mini', true);
  }
  ipcMain.handle('mini:toggle', (_e, on) => { toggleMini(on); return !!mini; });
  ipcMain.on('mini:cmd', (_e, cmd) => { if (cmd === 'close') toggleMini(false); else if (cmd === 'open') show(); else send('desk:cmd', 'timer'); });

  // ---------- Phone companion ----------
  // A small web page on this PC that a phone on the same Wi-Fi opens by scanning a QR code. Every request needs the random
  // token from the QR code, it only serves the cards the app hands over, and it stops when the student closes it.
  const phone = { server: null, token: '', cards: [], got: new Set(), url: '', extra: { timer: '', running: false, tasks: [] } };
  // Today's tasks and the timer, for the phone's Today tab (sent by the app every few seconds).
  ipcMain.on('phone:extra', (_e, x) => {
    phone.extra = { timer: String(x?.timer || '').slice(0, 120), running: !!x?.running, tasks: (Array.isArray(x?.tasks) ? x.tasks : []).slice(0, 30).map(t => ({ id: String(t.id), text: String(t.text).slice(0, 200), done: !!t.done })) };
  });
  function phoneStop() { phone.server?.close(); phone.server?.closeAllConnections(); phone.server = null; phone.token = ''; phone.cards = []; phone.url = ''; }
  ipcMain.handle('phone:start', async (_e, cards) => {
    phoneStop();
    const ip = lanIps()[0];
    if (!ip) return { ok: false, error: 'This PC is not on a Wi-Fi or wired network.' };
    phone.token = crypto.randomBytes(12).toString('hex'); phone.got.clear();
    phone.cards = (Array.isArray(cards) ? cards : []).slice(0, 300).map(c => ({ id: String(c.id), deck: String(c.deck), front: String(c.front).slice(0, 60000), back: String(c.back).slice(0, 60000) }));
    const page = fs.readFileSync(path.join(__dirname, 'renderer', 'phone.html'), 'utf8');
    phone.server = http.createServer((req, res) => {
      if (!URL.canParse(req.url, 'http://x')) { res.writeHead(400).end(); return; }
      const u = new URL(req.url, 'http://x');
      const head = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer' };
      if (u.searchParams.get('t') !== phone.token) { res.writeHead(403, head); res.end('Scan the QR code in FocusRevise again.'); return; }
      if (req.method === 'GET' && u.pathname === '/') { res.writeHead(200, { ...head, 'Content-Type': 'text/html; charset=utf-8', 'Content-Security-Policy': "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'" }); res.end(page); return; }
      if (req.method === 'GET' && u.pathname === '/cards') { res.writeHead(200, { ...head, 'Content-Type': 'application/json' }); res.end(JSON.stringify(phone.cards)); return; }
      if (req.method === 'GET' && u.pathname === '/extra') { res.writeHead(200, { ...head, 'Content-Type': 'application/json' }); res.end(JSON.stringify(phone.extra)); return; }
      if (req.method === 'POST' && u.pathname === '/act') {
        let body = '';
        req.setEncoding('utf8').on('data', c => { body += c; if (body.length > 1000) req.destroy(); });
        req.on('end', () => {
          try {
            const a = JSON.parse(body);
            if (a.kind === 'timer') send('desk:cmd', 'timer');
            else if (a.kind === 'task' && phone.extra.tasks.some(t => t.id === String(a.id))) send('phone:task', String(a.id));
            res.writeHead(204, head); res.end();
          } catch { res.writeHead(400, head); res.end(); }
        });
        return;
      }
      if (req.method === 'POST' && u.pathname === '/grade') {
        let body = '';
        req.setEncoding('utf8').on('data', c => { body += c; if (body.length > 2000) req.destroy(); });
        req.on('end', () => {
          try {
            const g = JSON.parse(body);
            // Sent again because our answer got lost on the way back: it counts once.
            const again = g.n && phone.got.has(String(g.n)); if (g.n) phone.got.add(String(g.n));
            if (!again && phone.cards.some(c => c.id === String(g.id)) && ['again', 'hard', 'good'].includes(g.grade)) send('phone:grade', { id: String(g.id), grade: g.grade });
            res.writeHead(204, head); res.end();
          } catch { res.writeHead(400, head); res.end(); }
        });
        return;
      }
      res.writeHead(404, head); res.end();
    });
    await new Promise((ok, bad) => { phone.server.once('error', bad); phone.server.listen(0, ip, ok); }).catch(e => { log('phone:', e.message); phoneStop(); });
    if (!phone.server) return { ok: false, error: 'Could not start the phone link.' };
    phone.url = `http://${ip}:${phone.server.address().port}/?t=${phone.token}`;
    const qr = await require('qrcode').toDataURL(phone.url, { margin: 1, width: 260 });
    return { ok: true, url: phone.url, qr, count: phone.cards.length };
  });
  ipcMain.handle('phone:stop', () => { phoneStop(); return true; });
  app.on('will-quit', phoneStop);
}

module.exports = { setup, lanIps };
