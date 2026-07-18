const { app, BrowserWindow, Tray, Menu, nativeImage, shell } = require('electron');
const path = require('path');

const RENDER_URL = 'https://earth-online-ic7i.onrender.com/index.html';
const WIDTH = 430;
const MIN_HEIGHT = 600;

let mainWindow = null;
let tray = null;
let isQuitting = false;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: WIDTH,
    height: 800,
    minWidth: 380,
    minHeight: MIN_HEIGHT,
    maxWidth: WIDTH,
    title: '地球Online',
    icon: path.join(__dirname, 'icons', 'icon128.png'),
    frame: true,
    resizable: true,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
    }
  });

  mainWindow.loadURL(RENDER_URL);

  // 窗口大小改变时，如果超过 700px 宽度则切换为宽屏模式
  mainWindow.on('resize', () => {
    const [w] = mainWindow.getSize();
    if (w > 700) {
      mainWindow.setMaximumSize(1440, 0);
      mainWindow.webContents.setZoomFactor(1.0);
    } else {
      mainWindow.setMaximumSize(WIDTH, 0);
    }
  });

  mainWindow.on('close', (e) => {
    if (!isQuitting) {
      e.preventDefault();
      mainWindow.hide(); // 关闭到托盘
    }
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

function createTray() {
  const icon = nativeImage.createFromPath(path.join(__dirname, 'icons', 'icon16.png'));
  tray = new Tray(icon.resize({ width: 16, height: 16 }));

  const contextMenu = Menu.buildFromTemplate([
    { label: '打开面板', click: () => {
      if (mainWindow) {
        mainWindow.show();
        mainWindow.focus();
      } else {
        createWindow();
      }
    }},
    { label: '在线社区', click: () => shell.openExternal('https://earth-online-ic7i.onrender.com/index.html') },
    { type: 'separator' },
    { label: '退出地球Online', click: () => {
      isQuitting = true;
      app.quit();
    }}
  ]);

  tray.setToolTip('地球Online');
  tray.setContextMenu(contextMenu);
  tray.on('double-click', () => {
    if (mainWindow) {
      mainWindow.show();
      mainWindow.focus();
    } else {
      createWindow();
    }
  });
}

app.whenReady().then(() => {
  createWindow();
  createTray();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (mainWindow) {
    mainWindow.show();
  } else {
    createWindow();
  }
});

app.on('before-quit', () => {
  isQuitting = true;
});
