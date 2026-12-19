// App updates from GitHub releases.
// Installed copy: electron-updater downloads the new version in the background and installs it on restart.
// Portable copy, running from source, or when the automatic update fails: ask GitHub for the latest
// version and offer the download page instead.
const REPO = 'kinora-files/focusrevise';
const PAGE = `https://github.com/${REPO}/releases/latest`;

// true when version a is newer than b ("1.10.0" > "1.9.2", and the finished "1.15.0" > the test version "1.15.0-beta.2").
function newer(a, b) {
  const p = v => String(v || '').replace(/^v/, '').split(/[.-]/).slice(0, 3).map(n => parseInt(n, 10) || 0);
  const x = p(a), y = p(b);
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i];
  const pre = v => String(v || '').split('-')[1] || '', m = pre(a), n = pre(b);
  if (!m || !n) return !m && !!n;
  return m.localeCompare(n, 'en', { numeric: true }) > 0;
}

function setup({ app, send }) {
  const current = app.getVersion();
  const portable = !!process.env.PORTABLE_EXECUTABLE_FILE;
  const auto = app.isPackaged && !portable;
  let status = { state: 'idle', current, page: PAGE, auto };
  const set = s => { status = { ...status, ...s }; send(status); };
  let updater = null, beta = false;

  if (auto) {
    try {
      updater = require('electron-updater').autoUpdater;
      updater.autoDownload = true;
      updater.autoInstallOnAppQuit = true;
      updater.on('checking-for-update', () => set({ state: 'checking', error: '' }));
      updater.on('update-not-available', () => set({ state: 'none', checked: Date.now() }));
      updater.on('update-available', i => set({ state: 'downloading', version: i.version, percent: 0 }));
      updater.on('download-progress', p => set({ state: 'downloading', percent: Math.round(p.percent || 0) }));
      updater.on('update-downloaded', i => set({ state: 'ready', version: i.version }));
      updater.on('error', err => { set({ state: 'error', error: String(err?.message || err).split('\n')[0] }); manualCheck(true); });
    } catch { updater = null; }
  }

  // Ask GitHub directly. After a failed automatic update this tells the student a download is waiting.
  async function manualCheck(afterError = false) {
    if (!afterError) set({ state: 'checking', error: '' });
    try {
      // Beta testers get test versions (GitHub pre-releases) too.
      const r = await fetch(`https://api.github.com/repos/${REPO}/releases${beta ? '?per_page=10' : '/latest'}`, { signal: AbortSignal.timeout(20000), headers: { Accept: 'application/vnd.github+json' } });
      if (!r.ok) throw new Error(`GitHub replied ${r.status}`);
      const j = await r.json(), rel = beta ? (Array.isArray(j) ? j.find(x => !x.draft) : null) : j;
      const v = String(rel?.tag_name || '').replace(/^v/, '');
      if (newer(v, current)) set({ state: afterError ? 'error' : 'available', version: v, manual: true, checked: Date.now() });
      else if (!afterError) set({ state: 'none', checked: Date.now() });
    } catch (err) {
      if (!afterError) set({ state: 'error', error: `Couldn't reach the update server (${err.message}). Check your internet.` });
    }
  }

  function check() {
    if (status.state === 'downloading' || status.state === 'ready') return status;
    if (updater) updater.checkForUpdates().catch(() => { /* reported by the error event */ });
    else manualCheck();
    return status;
  }

  return {
    status: () => status,
    check,
    setBeta(on) { beta = !!on; if (updater) updater.allowPrerelease = beta; },
    // Silent install, then reopen the app: no setup wizard for students to click through.
    install: () => { if (updater && status.state === 'ready') updater.quitAndInstall(true, true); },
    start() {
      setTimeout(check, 5000);
      setInterval(check, 4 * 60 * 60 * 1000);
    },
  };
}

module.exports = { setup, newer, PAGE };
