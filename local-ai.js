// Main-process side of the on-device AI (see local-ai-worker.js) and the maths checker (math-worker.js).
// Each worker starts the first time it is needed and runs in its own process.
const { app, utilityProcess, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');

function setup({ send, log }) {
  const dir = path.join(app.getPath('userData'), 'models');
  // Files inside app.asar can't be read by Pyodide's loader: use the unpacked copy in a packaged app.
  const wheels = path.join(__dirname, 'pywheels').replace('app.asar', 'app.asar.unpacked');

  function makeWorker(file, args, name) {
    let worker = null, n = 0;
    const waiting = new Map();
    function start() {
      if (worker) return worker;
      worker = utilityProcess.fork(path.join(__dirname, file), args, { serviceName: name });
      worker.on('message', m => {
        if (m.progress) { send('local:progress', m.progress); return; }
        if (m.token) { send('local:token', m.token); return; }
        const w = waiting.get(m.id); if (!w) return;
        waiting.delete(m.id); w(m);
      });
      worker.on('exit', code => {
        if (code) log(name, 'exit', code);
        worker = null;
        waiting.forEach(w => w({ ok: false, error: 'The on-device helper stopped. Try again.' })); waiting.clear();
      });
      return worker;
    }
    return {
      run: (op, a) => new Promise(ok => { const id = ++n; waiting.set(id, ok); start().postMessage({ id, op, args: a }); }),
      kill: () => worker?.kill(),
    };
  }
  fs.mkdirSync(dir, { recursive: true });
  const ai = makeWorker('local-ai-worker.js', [dir], 'FocusRevise local AI');
  const llm = makeWorker('local-ai-worker.js', [dir], 'FocusRevise offline tutor'); // own process: a long answer never blocks the voice
  const math = makeWorker('math-worker.js', [wheels], 'FocusRevise maths checker');

  // Which models are already downloaded (folder names follow the model ids).
  const has = id => fs.existsSync(path.join(dir, ...id.split('/'), 'onnx'));
  ipcMain.handle('local:status', () => ({
    voice: has('onnx-community/Kokoro-82M-v1.0-ONNX'), stt: has('onnx-community/whisper-base.en'), embed: has('Xenova/all-MiniLM-L6-v2'),
    llm: has('onnx-community/Qwen2.5-1.5B-Instruct'),
  }));
  ipcMain.handle('local:speak', (_e, text, voice) => ai.run('speak', { text, voice }));
  ipcMain.handle('local:transcribe', (_e, samples) => ai.run('transcribe', { samples }));
  ipcMain.handle('local:embed', (_e, texts) => ai.run('embed', { texts: Array.isArray(texts) ? texts.slice(0, 64) : [] }));
  ipcMain.handle('local:ocr', (_e, image) => ai.run('ocr', { image }));
  ipcMain.handle('local:chat', (_e, messages, opts) => llm.run('chat', { messages, opts }));
  ipcMain.handle('local:remove', () => { ai.kill(); llm.kill(); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true }); return true; });
  ipcMain.handle('math:run', (_e, op, args) => math.run(op, args));
  app.on('will-quit', () => { ai.kill(); llm.kill(); math.kill(); });
}

module.exports = { setup };
