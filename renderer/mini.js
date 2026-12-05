'use strict';
const t = document.getElementById('t'), go = document.getElementById('go');
window.api.mini.onStatus(s => {
  t.firstChild.textContent = s.time || '--:--';
  document.getElementById('p').textContent = s.phase === 'break' ? 'Break' : s.running ? 'Focus' : 'Paused';
  go.textContent = s.running ? '⏸' : '▶';
});
go.onclick = () => window.api.mini.cmd('timer');
document.getElementById('open').onclick = () => window.api.mini.cmd('open');
document.getElementById('x').onclick = () => window.api.mini.cmd('close');
