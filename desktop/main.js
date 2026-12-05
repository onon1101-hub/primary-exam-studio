const { app, BrowserWindow, Menu, shell, net } = require('electron');
const path = require('node:path');
const fs = require('node:fs');

const LIVE_PWA_URL = 'https://onon1101-hub.github.io/primary-exam-studio/';
const LOCAL_INDEX_PATHS = [
  path.join(__dirname, 'app', 'index.html'),
  path.join(__dirname, '..', 'index.html')
];

function getLocalIndexFile() {
  for (const p of LOCAL_INDEX_PATHS) {
    if (fs.existsSync(p)) return p;
  }
  return null;
}

function checkOnline(url, timeoutMs = 4500) {
  return new Promise((resolve) => {
    let settled = false;
    const finish = (ok) => {
      if (!settled) {
        settled = true;
        resolve(ok);
      }
    };
    const timer = setTimeout(() => finish(false), timeoutMs);
    try {
      const request = net.request({ method: 'HEAD', url });
      request.on('response', (res) => {
        clearTimeout(timer);
        finish(res.statusCode >= 200 && res.statusCode < 400);
      });
      request.on('error', () => {
        clearTimeout(timer);
        finish(false);
      });
      request.end();
    } catch {
      clearTimeout(timer);
      finish(false);
    }
  });
}

async function createWindow() {
  const iconCandidate = [
    path.join(__dirname, 'app', 'icons', 'icon.ico'),
    path.join(__dirname, '..', 'icons', 'icon.ico')
  ].find((p) => fs.existsSync(p));

  const win = new BrowserWindow({
    width: 1320,
    height: 880,
    minWidth: 960,
    minHeight: 680,
    title: '小學全科模擬溫習工作室',
    backgroundColor: '#111217',
    icon: iconCandidate,
    autoHideMenuBar: false,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });

  // External links open in default browser
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (!url.startsWith(LIVE_PWA_URL)) {
      shell.openExternal(url);
      return { action: 'deny' };
    }
    return { action: 'allow' };
  });

  const menuTemplate = [
    {
      label: '溫習工作室',
      submenu: [
        {
          label: '☁️ 重新同步雲端最新題庫',
          accelerator: 'CmdOrCtrl+R',
          click: () => win.loadURL(LIVE_PWA_URL)
        },
        {
          label: '📂 切換離線內置版',
          click: () => {
            const localFile = getLocalIndexFile();
            if (localFile) win.loadFile(localFile);
          }
        },
        { type: 'separator' },
        {
          label: '🖨️ 列印試卷 / 另存 A4 PDF',
          accelerator: 'CmdOrCtrl+P',
          click: () => win.webContents.print({ printBackground: true })
        },
        { type: 'separator' },
        { label: '結束程式', role: 'quit' }
      ]
    },
    {
      label: '顯示',
      submenu: [
        { label: '放大', role: 'zoomIn' },
        { label: '縮小', role: 'zoomOut' },
        { label: '重設縮放', role: 'resetZoom' },
        { type: 'separator' },
        { label: '切換全螢幕', role: 'togglefullscreen' }
      ]
    }
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(menuTemplate));

  const isOnline = await checkOnline(LIVE_PWA_URL);
  const localFile = getLocalIndexFile();

  if (isOnline) {
    win.loadURL(LIVE_PWA_URL).catch(() => {
      if (localFile) win.loadFile(localFile);
    });
  } else if (localFile) {
    win.loadFile(localFile);
  } else {
    win.loadURL(LIVE_PWA_URL);
  }
}

app.whenReady().then(() => {
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
