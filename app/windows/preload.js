const {contextBridge, ipcRenderer} = require('electron');
contextBridge.exposeInMainWorld('desktop', {announce: code => ipcRenderer.send('announce', code)});
