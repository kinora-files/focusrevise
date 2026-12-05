const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
  providers: () => ipcRenderer.invoke('ai:providers'),
  setKey: (provider, key) => ipcRenderer.invoke('ai:setKey', provider, key),
  chat: (cfg, messages, opts) => ipcRenderer.invoke('ai:chat', cfg, messages, opts),
  models: cfg => ipcRenderer.invoke('ai:models', cfg),
  openExternal: url => ipcRenderer.invoke('open:external', url),
  libraryImport: () => ipcRenderer.invoke('library:import'),
  libraryOpen: file => ipcRenderer.invoke('library:open', file),
  libraryRemove: file => ipcRenderer.invoke('library:remove', file),
  cardsImport: () => ipcRenderer.invoke('cards:import'),
  updateStatus: () => ipcRenderer.invoke('update:status'),
  updateCheck: () => ipcRenderer.invoke('update:check'),
  updateInstall: () => ipcRenderer.invoke('update:install'),
  showLog: () => ipcRenderer.invoke('log:show'),
  transcribe: (audio, mime) => ipcRenderer.invoke('ai:transcribe', audio, mime),
  savePdf: (html, name) => ipcRenderer.invoke('pdf:save', html, name),
  onUpdate: fn => ipcRenderer.on('update:status', (_e, s) => fn(s)),
});
