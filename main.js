const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const ical = require('ical');
const https = require('https');

function createWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 700,
    webPreferences: {
      preload: path.join(__dirname, 'src', 'preload.js') 
    }
  });

  win.loadFile(path.join(__dirname, 'src', 'index.html'));
}

ipcMain.handle('lade-ics', async (event, url) => {
  return new Promise((resolve, reject) => {
    let data = '';
    https.get(url, res => {
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const events = ical.parseICS(data);
          resolve(events);
        } catch (e) {
          reject(e);
        }
      });
    }).on('error', reject);
  });
});

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
