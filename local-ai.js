// Main-process side of the on-device AI (see local-ai-worker.js). Starts the worker the first time it is needed.
const { app, utilityProcess, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');

function setup({ send, log }) {
  const dir = path.join(app.getPath('userData'), 'models');
  let worker = null, n = 0;
  const waiting = new Map();
  function start() {
    if (worker) return worker;
    fs.mkdirSync(dir, { recursive: true });
    worker = utilityProcess.fork(path.join(__dirname, 'local-ai-worker.js'), [dir], { serviceName: 'FocusRevise local AI' });
    worker.on('message', m => {
      if (m.progress) { send('local:progress', m.progress); return; }
      const w = waiting.get(m.id); if (!w) return;
      waiting.delete(m.id); w(m);
    });
    worker.on('exit', code => {
      if (code) log('local ai exit', code);
      worker = null;
      waiting.forEach(w => w({ ok: false, error: 'The on-device AI stopped. Try again.' })); waiting.clear();
    });
    return worker;
  }
  const run = (op, args) => new Promise(ok => { const id = ++n; waiting.set(id, ok); start().postMessage({ id, op, args }); });

  // Which models are already downloaded (folder names follow the model ids).
  const has = id => fs.existsSync(path.join(dir, ...id.split('/')));
  ipcMain.handle('local:status', () => ({
    voice: has('onnx-community/Kokoro-82M-v1.0-ONNX'), stt: has('onnx-community/whisper-base.en'), embed: has('Xenova/all-MiniLM-L6-v2'),
  }));
  ipcMain.handle('local:speak', (_e, text, voice) => run('speak', { text, voice }));
  ipcMain.handle('local:transcribe', (_e, samples) => run('transcribe', { samples }));
  ipcMain.handle('local:embed', (_e, texts) => run('embed', { texts: Array.isArray(texts) ? texts.slice(0, 64) : [] }));
  ipcMain.handle('local:remove', () => { worker?.kill(); fs.rmSync(dir, { recursive: true, force: true }); return true; });
  app.on('will-quit', () => worker?.kill());
}

module.exports = { setup };
