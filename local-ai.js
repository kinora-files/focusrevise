// Main-process side of the on-device AI (see local-ai-worker.js) and the maths checker (math-worker.js).
// Each worker starts the first time it is needed and runs in its own process.
const { app, utilityProcess, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');

function setup({ send, log }) {
  const dir = path.join(app.getPath('userData'), 'models');
  // Files inside app.asar can't be read by Pyodide's loader: use the unpacked copy in a packaged app.
  const wheels = path.join(__dirname, 'pywheels').replace('app.asar', 'app.asar.unpacked');

  function makeWorker(file, args, name, limit = 0) {
    let worker = null, n = 0;
    const waiting = new Map();
    function start() {
      if (worker) return worker;
      const me = worker = utilityProcess.fork(path.join(__dirname, file), args, { serviceName: name });
      worker.on('message', m => {
        if (m.progress) { send('local:progress', m.progress); return; }
        if (m.token) { send('local:token', m.token); return; }
        const w = waiting.get(m.id); if (!w) return;
        waiting.delete(m.id); w(m);
      });
      worker.on('exit', code => {
        if (code) log(name, 'exit', code);
        if (worker !== me) return; // an old one that was stopped: a new one may be running already
        worker = null; failAll('The on-device helper stopped. Try again.');
      });
      return worker;
    }
    const failAll = error => { const w = [...waiting.values()]; waiting.clear(); w.forEach(f => f({ ok: false, error })); };
    // Forgets the helper before stopping it: the next job starts a new one instead of going to the one shutting down.
    const kill = (error = 'The on-device helper stopped. Try again.') => { const old = worker; worker = null; old?.kill(); failAll(error); };
    return {
      run: (op, a) => new Promise(ok => {
        const id = ++n;
        // A sum like 9^9^9 never finishes: stop the helper, so the next check works again.
        const t = limit && setTimeout(() => { log(name, 'took too long:', op); kill('That took too long to work out. Check for a very big power.'); }, limit);
        waiting.set(id, m => { clearTimeout(t); ok(m); });
        start().postMessage({ id, op, args: a });
      }),
      kill: () => kill(),
    };
  }
  fs.mkdirSync(dir, { recursive: true });
  const ai = makeWorker('local-ai-worker.js', [dir], 'FocusRevise local AI');
  const llm = makeWorker('local-ai-worker.js', [dir], 'FocusRevise offline tutor'); // own process: a long answer never blocks the voice
  const math = makeWorker('math-worker.js', [wheels], 'FocusRevise maths checker', 60000);

  // Which models are already downloaded (folder names follow the model ids).
  const has = id => { try { return fs.readdirSync(path.join(dir, ...id.split('/'), 'onnx')).some(f => f.endsWith('.onnx')); } catch { return false; } }; // an empty folder is a download that never started
  ipcMain.handle('local:status', () => ({
    voice: has('onnx-community/Kokoro-82M-v1.0-ONNX'), stt: has('onnx-community/whisper-base.en'), embed: has('Xenova/all-MiniLM-L6-v2'),
    llm: has('onnx-community/Qwen2.5-1.5B-Instruct'),
  }));
  ipcMain.handle('local:speak', (_e, text, voice) => ai.run('speak', { text, voice }));
  ipcMain.handle('local:transcribe', (_e, samples) => ai.run('transcribe', { samples }));
  ipcMain.handle('local:embed', (_e, texts) => ai.run('embed', { texts: Array.isArray(texts) ? texts.slice(0, 64) : [] }));
  ipcMain.handle('local:ocr', (_e, image) => ai.run('ocr', { image }));
  ipcMain.handle('local:chat', (_e, messages, opts) => llm.run('chat', { messages, opts }));
  ipcMain.handle('local:remove', async () => {
    ai.kill(); llm.kill();
    // Windows keeps the files locked for a moment after the helpers stop.
    try { await fs.promises.rm(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 }); } catch (e) { log('remove models:', e.message); return false; }
    finally { fs.mkdirSync(dir, { recursive: true }); }
    return true;
  });
  ipcMain.handle('math:run', (_e, op, args) => math.run(op, args));
  app.on('will-quit', () => { ai.kill(); llm.kill(); math.kill(); });
}

module.exports = { setup };
