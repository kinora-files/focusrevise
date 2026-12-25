// Saves the student's data in a file instead of localStorage (which holds only ~5-10 MB).
// Writes go to a temp file first, then replace the real file, so a crash mid-write never leaves half a file.
// The first save of each day also keeps a copy in backups/ (last 14 days). If the student chose another folder
// (e.g. OneDrive), it gets a copy then and again when the app closes, so it can be picked up on another PC.
const fs = require('fs');
const path = require('path');

function setup(dir, log = () => {}) {
  const file = path.join(dir, 'data.json');
  const backups = path.join(dir, 'backups');
  const configFile = path.join(dir, 'store-config.json');
  const config = () => { try { return JSON.parse(fs.readFileSync(configFile, 'utf8')); } catch { return {}; } };
  const day = () => new Date().toLocaleDateString('en-CA');

  function writeAtomic(target, text) {
    const tmp = `${target}.tmp`;
    const fd = fs.openSync(tmp, 'w');
    try { fs.writeFileSync(fd, text); fs.fsyncSync(fd); } finally { fs.closeSync(fd); } // on the disk before it replaces the good file
    // An antivirus or a cloud folder can hold the old file for a moment: wait a little and try again.
    for (let n = 0; ; n++) {
      try { fs.renameSync(tmp, target); return; } catch (e) {
        if (n >= 5 || !['EPERM', 'EACCES', 'EBUSY'].includes(e.code)) throw e;
        const until = Date.now() + 40 * (n + 1); while (Date.now() < until); // at most 0.6 seconds in all
      }
    }
  }
  const copyName = () => `FocusRevise-backup-${day()}.json`;
  // Newest first. A copy from a day still to come was made while the PC's clock was wrong: it is not the newest, so it goes last.
  const copies = folder => { try { const late = f => f.slice(19, 29) > day(); return fs.readdirSync(folder).filter(f => /^FocusRevise-backup-\d{4}-\d{2}-\d{2}\.json$/.test(f)).sort().reverse().sort((a, b) => late(a) - late(b)); } catch { return []; } };
  function keepCopies(folder, text, max) {
    try {
      fs.mkdirSync(folder, { recursive: true });
      const target = path.join(folder, copyName());
      writeAtomic(target, text);
      // Read it back: a full or failing disk (or a cloud folder) can leave a copy that won't open.
      if (fs.readFileSync(target, 'utf8') !== text) { fs.rmSync(target, { force: true }); throw new Error('the copy was damaged and has been removed'); }
      copies(folder).slice(max).forEach(f => fs.rmSync(path.join(folder, f), { force: true }));
      return true;
    } catch (e) { log('backup copy:', e.message); return false; } // the work itself is saved: a failed copy is not a failed save
  }
  let lastCopy = fs.existsSync(path.join(backups, copyName())) ? day() : ''; // restarting the app must not replace today's copy

  const good = text => { try { const o = JSON.parse(text); return !!o && typeof o === 'object' && !Array.isArray(o); } catch { return false; } };
  // A damaged file is put aside (never overwritten) and the newest daily copy is used instead.
  let restored = ''; // the day of the copy that had to be used
  let held = false; // the real file could not be opened OR moved: it may be fine, so nothing is written over it
  const putAside = () => { fs.renameSync(file, path.join(dir, `data-damaged-${Date.now()}.json`)); held = false; };
  function load() {
    let text = '', gone = false;
    // Antivirus or OneDrive can hold the file for a moment: wait, or the app would start empty and save over it.
    for (let i = 0; ; i++) {
      try { text = fs.readFileSync(file, 'utf8'); break; } catch (e) {
        if (e.code === 'ENOENT') { gone = true; break; }
        log('load:', e.message);
        if (i >= 5) break;
        Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 200);
      }
    }
    if (good(text)) return text;
    const days = copies(backups);
    if (gone && !days.length) return null; // a new student
    log('load: saved data is missing or damaged, using the newest daily copy');
    if (!gone) try { putAside(); } catch (e) { held = true; log('load:', e.message); }
    for (const f of days) {
      try { text = fs.readFileSync(path.join(backups, f), 'utf8'); } catch { continue; }
      if (!good(text)) continue; // try the one before
      restored = f.slice(19, 29);
      if (!held) try { writeAtomic(file, text); } catch (e) { log('load:', e.message); }
      return text;
    }
    return null;
  }
  function save(text) {
    if (typeof text !== 'string' || !text.startsWith('{')) return false;
    try {
      if (held) putAside(); // still locked: not saved, and the app says so
      writeAtomic(file, text);
      if (lastCopy !== day()) {
        if (keepCopies(backups, text, 14)) lastCopy = day(); // not made: tried again at the next save
        const extra = config().folder;
        if (extra) keepCopies(extra, text, 30);
      }
      return true;
    } catch (e) { log('save:', e.message); return false; }
  }
  // Called when the app closes.
  function flush(text) {
    const ok = save(text), extra = config().folder;
    if (ok && extra) keepCopies(extra, text, 30);
    return ok;
  }
  function setFolder(folder) {
    const c = config();
    if (folder) c.folder = folder; else delete c.folder;
    fs.writeFileSync(configFile, JSON.stringify(c));
    lastCopy = ''; // copy to the new folder on the next save
    return c.folder || '';
  }
  return { load, save, flush, setFolder, folder: () => config().folder || '', restored: () => restored, backups };
}

module.exports = { setup };
