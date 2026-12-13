// Starts the phone and web versions: waits for the saved work, then loads the app's scripts in order.
// Each script loads on its own, so a mistake in one can't stop the others.
'use strict';
(() => {
  const LIST = /*SCRIPTS*/[];
  const load = () => LIST.forEach(src => { const s = document.createElement('script'); s.src = src; s.async = false; document.body.append(s); });
  // Never start with empty work because the database is slow: the next save would write over it.
  const slow = setTimeout(() => { document.getElementById('view').innerHTML = '<div class="card"><h2>Opening your work…</h2><p>This is taking longer than usual. If nothing happens, close FocusRevise fully and open it again. Your work is safe.</p></div>'; }, 5000);
  window.FR_READY.then(() => { clearTimeout(slow); load(); });
})();
