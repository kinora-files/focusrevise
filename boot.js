// Starts the phone and web versions: waits for the saved work, then loads the app's scripts in order.
// Each script loads on its own, so a mistake in one can't stop the others.
'use strict';
(() => {
  const LIST = ["vendor/katex/katex.min.js","graph.js","logic.js","logic2.js","logic3.js","algebra.js","elements.js","content2.js","data.js","bank.js","mathsbook.js","subjectbook.js","longbook.js","freshbook.js","cardbook.js","mcq.js","mcq2.js","formulas.js","app.js","marking.js","plan.js","features.js","study.js","desk.js","voice.js","tools.js","topiclist.js","topics.js","ai2.js","readycards.js","maths.js","browser.js","english.js","adhd.js","io.js","more.js","phonesync.js","cloud.js","paper.js","safety.js","ui.js","look.js","carryon.js","start.js","phone-extra.js"];
  const load = () => LIST.forEach(src => { const s = document.createElement('script'); s.src = src; s.async = false; document.body.append(s); });
  // Never start with empty work because the database is slow: the next save would write over it.
  const slow = setTimeout(() => { document.getElementById('view').innerHTML = '<div class="card"><h2>Opening your work…</h2><p>This is taking longer than usual. If nothing happens, close FocusRevise fully and open it again. Your work is safe.</p></div>'; }, 5000);
  window.FR_READY.then(() => { clearTimeout(slow); load(); });
})();
