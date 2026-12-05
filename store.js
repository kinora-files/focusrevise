// Saves the student's data in a file instead of localStorage (which holds only ~5-10 MB).
// Writes go to a temp file first, then replace the real file, so a crash mid-write never leaves half a file.
// The first save of each day also keeps a copy in backups/ (last 14 days) and, if chosen, in a folder such as OneDrive.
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
    fs.writeFileSync(tmp, text);
    fs.renameSync(tmp, target);
  }
  function keepCopies(folder, text, max) {
    fs.mkdirSync(folder, { recursive: true });
    const name = `FocusRevise-backup-${day()}.json`;
    writeAtomic(path.join(folder, name), text);
    const old = fs.readdirSync(folder).filter(f => /^FocusRevise-backup-\d{4}-\d{2}-\d{2}\.json$/.test(f)).sort().reverse().slice(max);
    old.forEach(f => fs.rmSync(path.join(folder, f), { force: true }));
  }
  let lastCopy = '';

  function load() {
    try { return fs.readFileSync(file, 'utf8'); } catch { return null; }
  }
  function save(text) {
    if (typeof text !== 'string' || !text.startsWith('{')) return false;
    try {
      writeAtomic(file, text);
      if (lastCopy !== day()) {
        lastCopy = day();
        keepCopies(backups, text, 14);
        const extra = config().folder;
        if (extra) { try { keepCopies(extra, text, 30); } catch (e) { log('backup folder:', e.message); } }
      }
      return true;
    } catch (e) { log('save:', e.message); return false; }
  }
  function setFolder(folder) {
    const c = config();
    if (folder) c.folder = folder; else delete c.folder;
    fs.writeFileSync(configFile, JSON.stringify(c));
    lastCopy = ''; // copy to the new folder on the next save
    return c.folder || '';
  }
  return { load, save, setFolder, folder: () => config().folder || '', backups };
}

module.exports = { setup };
