// Google sign-in for the Windows app, used only for the encrypted backup in the student's own Google Drive.
// OAuth for installed apps: the real browser opens Google's page, Google sends the answer back to a one-off
// address on this PC (127.0.0.1), with PKCE so no other program can use it. Scopes: the hidden Drive app folder and
// the email address only, so the app can never see the student's other Drive files.
// The refresh token is kept encrypted with Windows DPAPI (safeStorage); access tokens stay in this process,
// so the page never holds one: it asks this file to make each Drive request (http()).
const http = require('http');
const crypto = require('crypto');
const fs = require('fs');

const SCOPES = 'https://www.googleapis.com/auth/drive.appdata email';
const b64url = buf => buf.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

function setup({ file, client, safeStorage, openUrl, log = () => {} }) {
  let access = null, turn = 0; // { token, until }; turn: goes up at each sign-in and sign-out
  const read = () => { try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return {}; } };
  const write = o => fs.writeFileSync(file, JSON.stringify(o));
  const refreshToken = () => { const s = read().rt; try { return s ? safeStorage.decryptString(Buffer.from(s, 'base64')) : ''; } catch { return ''; } };

  async function tokenCall(params) {
    const c = client();
    if (!c.id) throw new Error('Google sign-in is not set up in this copy of the app.');
    const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', signal: AbortSignal.timeout(30000), headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ client_id: c.id, client_secret: c.secret || '', ...params }) }).catch(() => { throw new Error('No internet connection.'); });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { const e = new Error(j.error_description || j.error || `Google said ${r.status}`); e.code = j.error; throw e; }
    if (j.access_token) access = { token: j.access_token, until: Date.now() + ((j.expires_in || 3600) - 120) * 1000 };
    return j;
  }

  let waiting = null; // a sign-in still open in the browser
  function signIn() {
    const c = client();
    if (!c.id) return Promise.resolve({ ok: false, error: 'Google sign-in is not set up in this copy of the app.' });
    waiting?.(); // pressed again: the first one gives way
    const verifier = b64url(crypto.randomBytes(48)), stateTag = b64url(crypto.randomBytes(16));
    return new Promise(done => {
      let finished = false, used = false;
      const end = out => { if (finished) return; finished = true; clearTimeout(timer); server.close(); setTimeout(() => server.closeAllConnections(), 2000).unref(); waiting = null; done(out); };
      waiting = () => end({ ok: false, replaced: true, error: 'Sign-in was started again.' });
      const server = http.createServer(async (req, res) => {
        if (!URL.canParse(req.url, 'http://127.0.0.1')) { res.writeHead(400).end(); return; }
        const u = new URL(req.url, 'http://127.0.0.1');
        if (u.pathname !== '/') { res.writeHead(404).end(); return; }
        const page = msg => res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }).end(`<!DOCTYPE html><meta charset="utf-8"><title>FocusRevise</title><body style="font:18px sans-serif;padding:40px;background:#FBF5E6"><h2>${msg}</h2><p>You can close this tab and go back to FocusRevise.</p>`);
        if (u.searchParams.get('state') !== stateTag) { page('Something went wrong. Try again from the app.'); return; }
        const code = u.searchParams.get('code');
        if (!code) { page('Sign-in was cancelled.'); end({ ok: false, error: 'Sign-in was cancelled.' }); return; }
        if (used) { page('Finishing the sign-in…'); return; } // the browser asked twice: a code works only once
        used = true;
        try {
          const j = await tokenCall({ code, code_verifier: verifier, grant_type: 'authorization_code', redirect_uri: `http://127.0.0.1:${server.address().port}` });
          if (!j.refresh_token) throw new Error('Google did not allow staying signed in. Try again.');
          // The student can untick the Drive box on Google's page: every backup would then fail.
          if (j.scope && !j.scope.includes('drive.appdata')) throw new Error('FocusRevise needs the Google Drive box ticked to keep your backup. Sign in again and leave it ticked.');
          let email = '';
          try { email = JSON.parse(Buffer.from(j.id_token.split('.')[1], 'base64').toString()).email || ''; } catch { /* no email */ }
          write({ rt: safeStorage.encryptString(j.refresh_token).toString('base64'), email }); turn++;
          page('✅ Signed in to FocusRevise.');
          end({ ok: true, email });
        } catch (e) { access = null; /* it may be the new account's pass while the old one is still signed in */ log('google sign-in:', e.message); page('Sign-in failed. Try again from the app.'); end({ ok: false, error: e.message }); }
      });
      const timer = setTimeout(() => end({ ok: false, error: 'Sign-in timed out. Try again.' }), 5 * 60 * 1000);
      server.on('error', e => { log('google sign-in:', e.message); end({ ok: false, error: 'Could not start the sign-in. Try again.' }); });
      server.listen(0, '127.0.0.1', () => {
        const q = new URLSearchParams({ client_id: c.id, redirect_uri: `http://127.0.0.1:${server.address().port}`, response_type: 'code', scope: SCOPES,
          code_challenge: b64url(crypto.createHash('sha256').update(verifier).digest()), code_challenge_method: 'S256', state: stateTag,
          access_type: 'offline', prompt: 'consent select_account' });
        openUrl(`https://accounts.google.com/o/oauth2/v2/auth?${q}`);
      });
    });
  }

  let refreshing = null; // several Drive requests at once share one refresh
  function token() {
    if (access && Date.now() < access.until) return access.token;
    return (refreshing ||= refresh().finally(() => { refreshing = null; }));
  }
  async function refresh() {
    const rt = refreshToken(), mine = turn;
    if (!rt) throw new Error('Not signed in.');
    try { await tokenCall({ refresh_token: rt, grant_type: 'refresh_token' }); }
    catch (e) { if (e.code === 'invalid_grant' && mine === turn) { write({}); access = null; throw new Error('Signed out by Google: sign in again.'); } throw e; }
    if (mine !== turn) { access = null; throw new Error('Not signed in.'); } // signed out (or in as someone else) while Google was answering
    return access.token;
  }

  // One Drive request for the page. Only Google's Drive and profile addresses; the token is added here.
  async function request(method, url, headers = {}, body) {
    if (!/^https:\/\/www\.googleapis\.com\/(drive\/v3|upload\/drive\/v3|oauth2\/v3\/userinfo)([/?]|$)/.test(url)) throw new Error('Not a Drive address');
    const go = async () => fetch(url, { method, headers: { ...headers, Authorization: `Bearer ${await token()}` }, body: body ? Buffer.from(body) : undefined, signal: AbortSignal.timeout(5 * 60000) });
    let r = await go();
    if (r.status === 401) { access = null; r = await go(); }
    return { status: r.status, location: r.headers.get('location') || '', body: new Uint8Array(await r.arrayBuffer()) };
  }

  async function signOut() {
    const rt = refreshToken();
    write({}); access = null; turn++;
    if (rt) { try { await fetch('https://oauth2.googleapis.com/revoke', { method: 'POST', signal: AbortSignal.timeout(10000), headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ token: rt }) }); } catch { /* offline: the grant stays until removed in the Google account */ } }
    return true;
  }

  return { signIn, signOut, request, status: () => ({ ready: !!client().id, signedIn: !!refreshToken(), email: read().email || '' }) };
}

module.exports = { setup };
