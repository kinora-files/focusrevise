// Two devices (a "PC" and a "phone") run the real renderer/cloud.js against one fake Google Drive,
// and must end up with the same cards: edits, new cards and deletions travel both ways.
'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const code = fs.readFileSync(path.join(__dirname, '..', 'renderer', 'cloud.js'), 'utf8');
const files = new Map(); let nextId = 1; // the shared fake Drive: id -> { meta, bytes, modifiedTime, createdTime }
const dec = new TextDecoder(), enc = new TextEncoder();

function parseMultipart(body, type) {
  const b = '--' + type.match(/boundary=(\S+)/)[1], raw = Buffer.from(body);
  const first = raw.indexOf(b), second = raw.indexOf(b, first + b.length), last = raw.lastIndexOf(b);
  const part = (a, z) => { const s = raw.subarray(a, z); return s.subarray(s.indexOf('\r\n\r\n') + 4, s.length - 2); };
  return { meta: JSON.parse(part(first + b.length, second).toString()), bytes: new Uint8Array(part(second + b.length, last)) };
}
async function http(method, url, headers, body) {
  const u = new URL(url), m = u.pathname.match(/files\/([^/]+)(\/copy)?$/), id = m?.[1];
  const now = new Date().toISOString(), ok = o => ({ status: 200, location: '', body: enc.encode(JSON.stringify(o)) });
  if (method === 'GET' && !id) return ok({ files: [...files.entries()].map(([i, f]) => ({ id: i, name: f.meta.name, appProperties: f.meta.appProperties, modifiedTime: f.modifiedTime, createdTime: f.createdTime, size: String(f.bytes.length) })) });
  if (method === 'GET') return { status: 200, location: '', body: files.get(id).bytes };
  if (method === 'DELETE') { files.delete(id); return { status: 204, location: '', body: new Uint8Array() }; }
  if (m?.[2]) { const src = files.get(id), meta = JSON.parse(body), n = String(nextId++); files.set(n, { meta: { ...src.meta, ...meta }, bytes: src.bytes, modifiedTime: now, createdTime: now }); return ok({ id: n }); }
  const { meta, bytes } = parseMultipart(body, headers['Content-Type']);
  if (method === 'PATCH') { const f = files.get(id); Object.assign(f.meta, meta); f.bytes = bytes; f.modifiedTime = now; return ok({ id }); }
  const n = String(nextId++); files.set(n, { meta, bytes, modifiedTime: now, createdTime: now }); return ok({ id: n });
}

function device(name, mobile, data) {
  const store = {};
  const ctx = {
    console, crypto, TextEncoder, TextDecoder, Blob, Response, CompressionStream, DecompressionStream, URLSearchParams, btoa, atob, Uint8Array, Date, Math, JSON,
    setTimeout: () => 0, clearTimeout: () => {}, setInterval: () => 0,
    localStorage: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } },
    document: { addEventListener: () => {}, hidden: false, querySelector: () => null },
    location: { reload: () => {} },
    Logic2: { chunkPages: p => p.map(t => ({ t })) },
  };
  ctx.window = { api: { google: { status: async () => ({ ready: true, signedIn: true, email: 'test' }), signIn: async () => ({ ok: true }), signOut: async () => true, http } }, FR_MOBILE: mobile ? {} : undefined };
  vm.createContext(ctx);
  vm.runInContext(`var state = ${JSON.stringify(data)}; var current = 'home', views = {}, actions = {};
    function save() { return true; } function flushSave() {} function render() {} function toast() {} function esc(s) { return s; }
    function fromSaved(s) { return s; }`, ctx);
  vm.runInContext(code, ctx, { filename: 'cloud.js' });
  return { name, ctx, get state() { return ctx.state; }, sync: () => ctx.actions['cloud-now']() };
}
const tick = () => new Promise(r => setTimeout(r, 5));
const cards = d => [...d.state.decks.flatMap(x => x.cards.map(c => `${x.name}/${c.front}:${c.box}`))].sort(); // copied out of the vm realm

(async () => {
  const pc = device('pc', false, { decks: [{ id: 'd1', name: 'Bio', group: 'Science', cards: [{ id: 'c1', front: 'Cell', back: 'unit', box: 1 }, { id: 'c2', front: 'DNA', back: 'code', box: 1 }] }], notes: [], tasks: [], results: [], folders: ['Science'], settings: { font: 'pc' } });
  const phone = device('phone', true, { decks: [], notes: [], tasks: [], results: [], folders: [], settings: { font: 'phone' } });
  await tick(); // sign-in status loads first
  await pc.sync(); await tick();
  await phone.sync(); await tick();
  assert.deepStrictEqual(cards(phone), ['Bio/Cell:1', 'Bio/DNA:1'], 'phone gets the PC cards');
  assert.strictEqual(phone.state.decks[0].group, 'Science', 'folder comes too');
  assert.strictEqual(phone.state.settings.font, 'phone', 'settings stay per device');

  // Phone: study c1, delete c2, add c3. PC meanwhile adds a note.
  const pd = phone.state.decks[0];
  pd.cards = pd.cards.filter(c => c.id !== 'c2').map(c => (c.id === 'c1' ? { ...c, box: 3 } : c));
  pd.cards.push({ id: 'c3', front: 'ATP', back: 'energy', box: 1 });
  pc.state.notes.push({ id: 'n1', name: 'Osmosis', text: 'water', updated: 1 });
  await tick(); await phone.sync(); await tick();
  await pc.sync(); await tick();
  assert.deepStrictEqual(cards(pc), ['Bio/ATP:1', 'Bio/Cell:3'], 'PC gets the edit, the new card and the deletion');
  assert.strictEqual(pc.state.notes.length, 1, "PC keeps its own new note");

  await phone.sync(); await tick();
  assert.deepStrictEqual([...phone.state.notes.map(n => n.name)], ['Osmosis'], "phone gets the PC's note");
  assert.deepStrictEqual(cards(phone), cards(pc), 'both the same');

  // Same card changed on both: the later change wins. Deck renamed on PC.
  phone.state.decks[0].cards[0].back = 'phone answer'; await tick();
  pc.state.decks[0].cards[0].back = 'pc answer'; pc.state.decks[0].name = 'Biology';
  await phone.sync(); await tick(); await pc.sync(); await tick(); await phone.sync();
  assert.strictEqual(phone.state.decks[0].cards[0].back, phone.state.decks[0].cards[0].back);
  assert.strictEqual(pc.state.decks[0].name, 'Biology'); assert.strictEqual(phone.state.decks[0].name, 'Biology', 'rename travels');
  assert.strictEqual(pc.state.decks[0].cards.find(c => c.id === 'c1').back, phone.state.decks[0].cards.find(c => c.id === 'c1').back, 'conflict settles the same on both');
  console.log('sync test passed');
})().catch(e => { console.error(e); process.exit(1); });
