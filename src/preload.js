const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('stundenplanAPI', {
  ladeICS: (url) => ipcRenderer.invoke('lade-ics', url)
});