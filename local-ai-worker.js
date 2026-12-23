// Runs small AI models on this PC (no internet after the first download, no shared limits):
// natural voices (Kokoro), speech-to-text (Whisper) and "search by meaning" (MiniLM).
// It runs in its own process (Electron utilityProcess) so the app never freezes while a model works.
const path = require('path');

const cacheDir = process.argv[2] || path.join(__dirname, 'models');
const MODELS = {
  voice: 'onnx-community/Kokoro-82M-v1.0-ONNX',
  stt: 'onnx-community/whisper-base.en',
  embed: 'Xenova/all-MiniLM-L6-v2',
  llm: 'onnx-community/Qwen2.5-1.5B-Instruct',
};
let tf = null;
const loaded = {};
const progress = {};

function lib() {
  if (!tf) { tf = require('@huggingface/transformers'); tf.env.cacheDir = cacheDir; tf.env.allowLocalModels = false; }
  return tf;
}
const onProgress = kind => p => {
  if (p.status === 'progress' && p.total) {
    progress[kind] ||= {};
    progress[kind][p.file] = [p.loaded, p.total];
    const files = Object.values(progress[kind]);
    const pct = Math.round((files.reduce((a, f) => a + f[0], 0) / files.reduce((a, f) => a + f[1], 0)) * 100);
    process.parentPort.postMessage({ progress: { kind, pct } });
  }
};
let gpu = false; // set by the first offline-tutor request (Settings: use the graphics card)
function load(kind) {
  if (loaded[kind]) return loaded[kind];
  const t = lib();
  if (kind === 'voice') {
    const { KokoroTTS } = require('kokoro-js');
    loaded.voice = KokoroTTS.from_pretrained(MODELS.voice, { dtype: 'q8', device: 'cpu', progress_callback: onProgress('voice') });
  } else if (kind === 'stt') {
    loaded.stt = t.pipeline('automatic-speech-recognition', MODELS.stt, { dtype: 'q8', progress_callback: onProgress('stt') });
  } else if (kind === 'embed') {
    loaded.embed = t.pipeline('feature-extraction', MODELS.embed, { dtype: 'q8', progress_callback: onProgress('embed') });
  } else if (kind === 'llm') {
    // CPU by default: on typical student laptops (weak graphics chips) DirectML was 5-10x slower than the CPU.
    // Gaming laptops with a strong graphics card can switch it on in Settings.
    loaded.llm = t.pipeline('text-generation', MODELS.llm, { dtype: 'q4', device: gpu ? 'dml' : 'cpu', progress_callback: onProgress('llm') });
  } else if (kind === 'ocr') {
    const { createWorker } = require('tesseract.js');
    loaded.ocr = createWorker('eng', 1, { cachePath: path.join(cacheDir, 'tesseract') });
  }
  loaded[kind].catch(() => { delete loaded[kind]; });
  return loaded[kind];
}

const ops = {
  async speak({ text, voice }) {
    const tts = await load('voice');
    const out = await tts.generate(String(text).slice(0, 600), { voice: voice || 'bf_emma' });
    return { samples: Buffer.from(out.audio.buffer, out.audio.byteOffset, out.audio.byteLength), rate: out.sampling_rate };
  },
  async transcribe({ samples }) {
    const asr = await load('stt');
    const audio = new Float32Array(new Uint8Array(samples).buffer);
    const r = await asr(audio, { chunk_length_s: 30 });
    return String(r.text || '').trim();
  },
  // Offline tutor: a small language model on this PC. Slower and less accurate than the online AI, but always there.
  async chat({ messages, opts }) {
    opts ||= {};
    if (loaded.llm && gpu !== !!opts.gpu) { const old = loaded.llm; delete loaded.llm; await old.then(m => m.dispose?.()).catch(() => {}); } // the graphics card setting was changed
    gpu = !!opts.gpu;
    const gen = await load('llm');
    const text = c => (Array.isArray(c) ? c.filter(p => p.type === 'text').map(p => p.text).join('\n') : String(c || ''));
    const msgs = (messages || []).map(m => ({ role: m.role, content: text(m.content) }));
    if (opts.json) msgs.unshift({ role: 'system', content: 'Reply with one valid JSON object only, no other text. Double every backslash in LaTeX.' });
    const streamer = new (lib().TextStreamer)(gen.tokenizer, { skip_prompt: true, callback_function: tok => process.parentPort.postMessage({ token: tok }) });
    const out = await gen(msgs, { max_new_tokens: Math.min(opts.max || 700, 1200), do_sample: false, repetition_penalty: 1.1, streamer });
    const reply = String(out[0].generated_text.at(-1).content || '').trim();
    return opts.json ? require('./renderer/logic').extractJson(reply) : reply;
  },
  // Printed (and neat handwritten) text from a photo, on this PC.
  async ocr({ image }) {
    const w = await load('ocr');
    const r = await w.recognize(Buffer.from(String(image).replace(/^data:[^,]+,/, ''), 'base64'));
    return { text: String(r.data.text || '').trim(), confidence: Math.round(r.data.confidence || 0) };
  },
  async embed({ texts }) {
    const ex = await load('embed');
    const out = await ex(texts.map(t => String(t).slice(0, 2000)), { pooling: 'mean', normalize: true });
    return out.tolist();
  },
};

process.parentPort.on('message', async ({ data }) => {
  const { id, op, args } = data || {};
  try { process.parentPort.postMessage({ id, ok: true, data: await ops[op](args || {}) }); }
  catch (e) { process.parentPort.postMessage({ id, ok: false, error: String(e?.message || e) }); }
});
