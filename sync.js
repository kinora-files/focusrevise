// Notes sync with the FocusRevise phone app over home Wi-Fi. The PC keeps a small server running on a fixed
// port; the phone sends its notes with the pairing code and gets the merged list back (newest edit wins).
// shortcut: works only while both are on the same Wi-Fi and the PC app is open; a cloud relay would be needed for anywhere.
const { app, ipcMain } = require('electron');
const http = require('http');
const { lanIps } = require('./desk');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const PORT = 47821;

function setup({ mainWindow, log }) {
  const file = path.join(app.getPath('userData'), 'phone-sync.json');
  let cfg = {};
  try { cfg = JSON.parse(fs.readFileSync(file, 'utf8')); } catch { /* first run */ }
  const newCode = () => Array.from(crypto.randomBytes(10), b => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[b % 32]).join('');
  const saveCfg = () => { try { fs.writeFileSync(file, JSON.stringify(cfg)); } catch (e) { log('sync code:', e.message); } };
  if (!/^[A-Z2-9]{10}$/.test(cfg.code || '')) { cfg.code = newCode(); saveCfg(); }
  let server = null, port = 0, lastSync = 0;

  // Each note is checked here: only plain fields of a sane size reach the app.
  const clean = n => n && typeof n.id === 'string' && n.id.length <= 40 && (n.deleted
    ? { id: n.id, deleted: true, updated: Number(n.updated) || 0 }
    : { id: n.id, name: String(n.name || 'Note').slice(0, 120), subject: String(n.subject || '').slice(0, 40), text: String(n.text || '').slice(0, 100000), ...(typeof n.html === 'string' && n.html.length <= 4e6 ? { html: n.html } : {}), updated: Number(n.updated) || 0 });

  function start() {
    server = http.createServer((req, res) => {
      const head = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Content-Type, X-Code', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Cache-Control': 'no-store', 'Content-Type': 'application/json' };
      if (req.method === 'OPTIONS') { res.writeHead(204, head); res.end(); return; }
      // No lock-out after wrong codes: the code can't be guessed (32^10), and a phone with an old code would lock everyone out.
      if (req.headers['x-code'] !== cfg.code) { res.writeHead(403, head); res.end('{"error":"Wrong code. Check the code in FocusRevise on your PC: Settings, Phone app."}'); return; }
      if (!URL.canParse(req.url, 'http://x')) { res.writeHead(400, head); res.end('{}'); return; } // else the handler stops and the other side waits for ever
      const url = new URL(req.url, 'http://x');
      if (req.method === 'GET' && url.pathname === '/fr/ping') { res.writeHead(200, head); res.end(JSON.stringify({ ok: true, app: 'FocusRevise', version: app.getVersion() })); return; }
      if (req.method === 'POST' && url.pathname === '/fr/notes') {
        let body = ''; req.setEncoding('utf8'); // letters like é may be split between two chunks
        req.on('data', c => { body += c; if (body.length > 60e6) req.destroy(); });
        req.on('end', async () => {
          try {
            const notes = (JSON.parse(body).notes || []).slice(0, 5000).map(clean).filter(Boolean);
            const w = mainWindow();
            if (!w || w.isDestroyed()) throw new Error('app window closed');
            const merged = await w.webContents.executeJavaScript(`window.noteMerge ? window.noteMerge(${JSON.stringify(notes)}) : null`);
            if (!merged) throw new Error('notes not ready');
            lastSync = Date.now();
            res.writeHead(200, head); res.end(JSON.stringify({ ok: true, notes: merged }));
          } catch (e) { log('sync:', e.message); res.writeHead(500, head); res.end(JSON.stringify({ error: 'The PC app could not merge the notes. Try again.' })); }
        });
        return;
      }
      res.writeHead(404, head); res.end('{}');
    });
    server.on('error', e => { log('sync server:', e.message); if (e.code === 'EADDRINUSE' && !port) { server.listen(0, '0.0.0.0'); } });
    server.on('listening', () => { port = server.address().port; });
    server.listen(PORT, '0.0.0.0');
  }
  start();
  app.on('will-quit', () => server?.close());

  ipcMain.handle('sync:info', () => ({ ips: lanIps(), port, code: cfg.code, lastSync }));
  ipcMain.handle('sync:reset', () => { cfg.code = newCode(); saveCfg(); return cfg.code; });
}

module.exports = { setup };
