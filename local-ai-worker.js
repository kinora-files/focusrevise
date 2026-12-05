// Runs small AI models on this PC (no internet after the first download, no shared limits):
// natural voices (Kokoro), speech-to-text (Whisper) and "search by meaning" (MiniLM).
// It runs in its own process (Electron utilityProcess) so the app never freezes while a model works.
const path = require('path');

const cacheDir = process.argv[2] || path.join(__dirname, 'models');
const MODELS = {
  voice: 'onnx-community/Kokoro-82M-v1.0-ONNX',
  stt: 'onnx-community/whisper-base.en',
  embed: 'Xenova/all-MiniLM-L6-v2',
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
  }
  loaded[kind].catch(() => { delete loaded[kind]; });
  return loaded[kind];
}

const ops = {
  async speak({ text, voice }) {
    const tts = await load('voice');
    const out = await tts.generate(String(text).slice(0, 600), { voice: voice || 'bf_emma' });
    return { samples: Buffer.from(out.audio.buffer), rate: out.sampling_rate };
  },
  async transcribe({ samples }) {
    const asr = await load('stt');
    const audio = new Float32Array(new Uint8Array(samples).buffer);
    const r = await asr(audio, { chunk_length_s: 30 });
    return String(r.text || '').trim();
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
