/* global applySettings, go, settingsUI, showUpdate, showTour, state */
'use strict';
// ---------- Start the app ----------
applySettings();
go('home');
window.api?.providers().then(p => { settingsUI.providers = p; }).catch(() => {});
window.api?.onUpdate?.(showUpdate);
window.api?.updateStatus?.().then(showUpdate).catch(() => {});
if (!state.toured) showTour();
