// More desktop helpers in the main process:
// - which app is in front during a focus block (a gentle "back to work?" nudge; nothing is blocked or recorded)
// - notifications with buttons, taskbar thumbnail buttons and a jump list for the timer
// - same-Wi-Fi sharing between two PCs (copy data across, or study together on one timer)
// - saving a text file the student picks a place for (calendar files, exports)
const { app, ipcMain, Notification, nativeImage, dialog } = require('electron');
const { spawn } = require('child_process');
const http = require('http');
const { lanIps } = require('./desk');
const crypto = require('crypto');
const fs = require('fs');

// Tiny 16x16 icons drawn in code (no image files needed): play, pause, skip.
function icon(kind) {
  const s = 16, buf = Buffer.alloc(s * s * 4);
  const on = (x, y) => {
    if (kind === 'pause') return y >= 3 && y <= 12 && ((x >= 4 && x <= 6) || (x >= 9 && x <= 11));
    if (kind === 'play') return x >= 4 && x <= 12 && Math.abs(y - 7.5) <= (x - 4) * -0.55 + 5;
    return (x >= 3 && x <= 9 && Math.abs(y - 7.5) <= (x - 3) * -0.7 + 4.5) || (x >= 11 && x <= 12 && y >= 3 && y <= 12); // skip
  };
  for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) if (on(x, y)) buf.writeUInt32LE(0xff333333, (y * s + x) * 4);
  return nativeImage.createFromBitmap(buf, { width: s, height: s });
}

function setup({ mainWindow, log }) {
  const send = (ch, ...a) => { const w = mainWindow(); if (w && !w.isDestroyed()) w.webContents.send(ch, ...a); };

  // ---------- Which app is in front ----------
  // One small PowerShell process asks Windows for the front window's title every 5 seconds, only while a focus block runs.
  let watcher = null;
  const PS = `Add-Type @"
using System; using System.Runtime.InteropServices; using System.Text;
public class FW { [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
[DllImport("user32.dll", CharSet=CharSet.Unicode)] public static extern int GetWindowText(IntPtr h, StringBuilder s, int n);
[DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(IntPtr h, out uint p); }
"@
while ($true) { $h=[FW]::GetForegroundWindow(); $sb=New-Object Text.StringBuilder 512; [void][FW]::GetWindowText($h,$sb,512); $p=0; [void][FW]::GetWindowThreadProcessId($h,[ref]$p);
$n=''; try { $n=(Get-Process -Id $p -ErrorAction Stop).ProcessName } catch {}
[Console]::Out.WriteLine($n + '|' + $sb.ToString()); [Console]::Out.Flush(); Start-Sleep -Seconds 5 }`;
  function watch(on) {
    if (!on) { watcher?.kill(); watcher = null; return false; }
    if (watcher || process.platform !== 'win32') return !!watcher;
    try {
      // -EncodedCommand: a script sent on stdin never starts (PowerShell waits on the here-string).
      const me = watcher = spawn('powershell.exe', ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-EncodedCommand', Buffer.from(PS, 'utf16le').toString('base64')], { windowsHide: true });
      let rest = '';
      watcher.stdout.on('data', d => {
        const lines = (rest + d).split(/\r?\n/); rest = lines.pop();
        const last = lines.filter(Boolean).pop();
        if (last) { const i = last.indexOf('|'); send('focus:app', { app: last.slice(0, i), title: last.slice(i + 1).slice(0, 200) }); }
      });
      // An old one that was stopped must not clear the new one, which would then run for ever.
      const gone = () => { if (watcher === me) watcher = null; };
      watcher.on('exit', gone);
      watcher.on('error', e => { log('watch:', e.message); gone(); });
    } catch (e) { log('watch:', e.message); watcher = null; }
    return !!watcher;
  }
  ipcMain.handle('focus:watch', (_e, on) => watch(!!on));
  app.on('will-quit', () => watch(false));

  // ---------- Notifications with buttons ----------
  const shown = []; // kept so Windows can still report a click later (Electron drops notifications nothing points to)
  ipcMain.handle('focus:notify', (_e, title, body, buttons) => {
    if (!Notification.isSupported()) return false;
    const list = (Array.isArray(buttons) ? buttons : []).slice(0, 3).map(b => ({ type: 'button', text: String(b.text).slice(0, 40), id: String(b.id) }));
    const n = new Notification({ title: String(title).slice(0, 80), body: String(body || '').slice(0, 200), actions: list.map(({ type, text }) => ({ type, text })) });
    n.on('action', e => { const i = e?.actionIndex ?? e; send('focus:notifyAction', list[i]?.id || ''); });
    n.on('click', () => { const w = mainWindow(); if (w) { w.show(); w.focus(); } send('focus:notifyAction', 'open'); });
    n.show(); shown.push(n); if (shown.length > 10) shown.shift();
    return true;
  });

  // ---------- Taskbar thumbnail buttons and jump list ----------
  function thumbar(running) {
    const w = mainWindow(); if (!w || w.isDestroyed()) return;
    try {
      w.setThumbarButtons([
        { tooltip: running ? 'Pause timer' : 'Start focus timer', icon: icon(running ? 'pause' : 'play'), click: () => send('desk:cmd', 'timer') },
        { tooltip: 'Skip to next part', icon: icon('skip'), click: () => send('desk:cmd', 'skip') },
      ]);
    } catch (e) { log('thumbar:', e.message); }
  }
  let lastRunning = null;
  ipcMain.on('desk:status', (_e, s) => { if (!!s?.running !== lastRunning) { lastRunning = !!s?.running; thumbar(lastRunning); } });
  if (process.platform === 'win32' && app.isPackaged) {
    try {
      app.setUserTasks([
        { program: process.execPath, arguments: '--cmd=timer', iconPath: process.execPath, iconIndex: 0, title: 'Start a focus block', description: 'Open FocusRevise and start the timer' },
        { program: process.execPath, arguments: '--cmd=start', iconPath: process.execPath, iconIndex: 0, title: 'Just start (5 minutes)', description: 'Pick the smallest task and start' },
        { program: process.execPath, arguments: '--cmd=quick', iconPath: process.execPath, iconIndex: 0, title: 'Quick add', description: 'Add a flashcard or task' },
      ]);
    } catch (e) { log('jumplist:', e.message); }
  }
  // Jump list items start a second copy with --cmd=...; main.js passes its argv here.
  const fromArgs = argv => { const c = (argv || []).find(a => /^--cmd=/.test(a)); if (c) send('desk:cmd', c.slice(6)); };

  // ---------- Same-Wi-Fi sharing between two PCs ----------
  // Copy data: this PC serves one copy of the saved data, once, to whoever has the 6-digit code; then it stops.
  // Study together: both PCs show one shared timer and what each person is working on.
  const lan = { server: null, code: '', kind: '', payload: null, peers: new Map(), wrong: 0 };
  const stop = () => { lan.server?.close(); lan.server?.closeAllConnections(); lan.server = null; lan.wrong = 0; lan.code = ''; lan.payload = null; lan.peers.clear(); };
  ipcMain.handle('lan:share', async (_e, kind, payload) => {
    stop();
    const ip = lanIps()[0];
    if (!ip) return { ok: false, error: 'This PC is not on a Wi-Fi or wired network.' };
    lan.kind = kind === 'together' ? 'together' : 'copy';
    lan.code = String(crypto.randomInt(100000, 1000000));
    lan.payload = payload;
    const stopMe = () => { if (lan.server === me) stop(); }; // a new share may have started meanwhile
    const me = lan.server = http.createServer((req, res) => {
      if (!URL.canParse(req.url, 'http://x')) { res.writeHead(400).end(); return; }
      const u = new URL(req.url, 'http://x');
      const head = { 'Cache-Control': 'no-store', 'Content-Type': 'application/json', 'X-Content-Type-Options': 'nosniff' };
      if (u.searchParams.get('c') !== lan.code) {
        res.writeHead(403, head); res.end('{}');
        // 6 digits can be guessed by a program on the same Wi-Fi: 20 wrong tries and the sharing stops.
        if (++lan.wrong >= 20) { log('lan: too many wrong codes'); send('lan:peer', { stopped: true }); setTimeout(stopMe, 200); }
        return;
      }
      if (lan.kind === 'copy' && u.pathname === '/data') {
        const used = lan.code; lan.code = crypto.randomBytes(16).toString('hex'); // the code works once
        res.on('finish', () => { send('lan:peer', { done: true }); setTimeout(stopMe, 2000); });
        res.on('close', () => { if (!res.writableFinished && lan.server === me) lan.code = used; }); // the Wi-Fi dropped half way: let them try again
        res.writeHead(200, head); res.end(JSON.stringify(lan.payload));
        return;
      }
      if (lan.kind === 'together' && u.pathname === '/room') {
        let body = '';
        req.setEncoding('utf8').on('data', c => { body += c; if (body.length > 4000) req.destroy(); });
        req.on('end', () => {
          try {
            const me = JSON.parse(body || '{}');
            lan.peers.forEach((p, k) => { if (Date.now() - p.t > 30000) lan.peers.delete(k); }); // gone home
            if (me.name) { const id = String(me.id || me.name).slice(0, 30); lan.peers.set(id, { id: me.id ? id : undefined, name: String(me.name).slice(0, 30), doing: String(me.doing || '').slice(0, 80), t: Date.now() }); send('lan:peer', { peers: [...lan.peers.values()] }); }
          } catch { /* ignore bad body */ }
          res.writeHead(200, head); res.end(JSON.stringify({ host: lan.payload, peers: [...lan.peers.values()] }));
        });
        return;
      }
      res.writeHead(404, head); res.end('{}');
    });
    await new Promise((ok, bad) => { lan.server.once('error', bad); lan.server.listen(0, ip, ok); }).catch(e => { log('lan:', e.message); stop(); });
    if (!lan.server) return { ok: false, error: 'Could not start sharing.' };
    // Everything the student has must not stay on offer all day because the page was forgotten.
    if (lan.kind === 'copy') setTimeout(() => { if (lan.server === me) { send('lan:peer', { late: true }); stop(); } }, 15 * 60000).unref();
    return { ok: true, address: `${ip}:${lan.server.address().port}`, code: lan.code };
  });
  ipcMain.on('lan:update', (_e, payload) => { if (lan.kind === 'together') lan.payload = payload; });
  ipcMain.handle('lan:stop', () => { stop(); return true; });
  // Only addresses on the home network (private ranges) can be reached this way.
  ipcMain.handle('lan:pull', async (_e, address, p) => {
    const m = String(address || '').trim().match(/^(\d{1,3}(?:\.\d{1,3}){3}):(\d{2,5})$/);
    if (!m || !/^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(m[1])) return { ok: false, error: 'Type the address shown on the other PC, like 192.168.1.20:51234.' };
    const [pathname, body] = Array.isArray(p) ? p : [p, null];
    if (!['/data', '/room'].includes(pathname)) return { ok: false, error: 'Not allowed.' };
    try {
      const r = await fetch(`http://${m[1]}:${m[2]}${pathname}?c=${encodeURIComponent(String(body?.code || ''))}`, {
        method: body ? 'POST' : 'GET', body: body ? JSON.stringify(body) : undefined, signal: AbortSignal.timeout(pathname === '/data' ? 90000 : 8000) }); // years of work with pictures take a while on slow Wi-Fi
      if (r.status === 403) return { ok: false, error: 'Wrong code. Check the 6 digits on the other PC.' };
      if (!r.ok) return { ok: false, error: 'The other PC did not answer. Check both are on the same Wi-Fi.' };
      return { ok: true, data: await r.json() };
    } catch { return { ok: false, error: 'Could not reach the other PC. Check the address and that both are on the same Wi-Fi.' }; }
  });
  app.on('will-quit', stop);

  // ---------- Save a text file ----------
  ipcMain.handle('file:save', async (_e, name, text) => {
    const r = await dialog.showSaveDialog(mainWindow(), { defaultPath: String(name || 'file.txt').replace(/[\\/:*?"<>|]/g, '-') });
    if (r.canceled || !r.filePath) return false;
    try { fs.writeFileSync(r.filePath, String(text)); return true; } catch (e) { log('file save:', e.message); dialog.showErrorBox('Could not save the file', 'It may be open in another app, or the folder is read-only. Try another place.'); return false; }
  });

  return { fromArgs };
}

module.exports = { setup };
