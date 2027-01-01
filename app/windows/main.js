const {app, BrowserWindow, ipcMain, dialog, session} = require('electron');
const dgram = require('dgram'), os = require('os'), path = require('path');
let room = '';
ipcMain.on('announce', (e, code) => { room = String(code); });

// широковещательный адрес каждой сетевой карты
const targets = () => ['255.255.255.255', ...Object.values(os.networkInterfaces()).flat()
  .filter(n => n.family === 'IPv4' && !n.internal)
  .map(n => { const mask = n.netmask.split('.'); return n.address.split('.').map((x, i) => (+x | (~mask[i] & 255))).join('.'); })];

app.whenReady().then(() => {
  const udp = dgram.createSocket('udp4');
  udp.on('error', () => {});
  udp.bind(() => {
    udp.setBroadcast(true);
    setInterval(() => { if (/^\d{4}$/.test(room)) targets().forEach(a => udp.send('NY2027:' + room, 45455, a, () => {})); }, 1000);
  });
  const w = new BrowserWindow({width: 1280, height: 800, autoHideMenuBar: true, backgroundColor: '#070d24',
    webPreferences: {preload: path.join(__dirname, 'preload.js'), backgroundThrottling: false}});
  w.maximize();
  // старый service worker от сайта мешает открыть страницу, поэтому убираем его
  session.defaultSession.clearStorageData({storages: ['serviceworkers', 'cachestorage']})
    .catch(() => {})
    .then(() => w.loadFile(path.join(__dirname, 'index.html')))
    .catch(e => dialog.showErrorBox('Игра не загрузилась', e.message));
});
app.on('window-all-closed', () => app.quit());
