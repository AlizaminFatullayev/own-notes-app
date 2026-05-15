/**
 * Electron entry point.
 *
 * Two modes:
 *   - Dev:  if process.env.ELECTRON_START_URL is set (e.g. http://localhost:5173)
 *           we load it directly so Vite's hot reload works inside the app.
 *   - Prod: otherwise we load the built index.html from the dist/ folder.
 *
 * Everything security-sensitive uses sane defaults: nodeIntegration is off,
 * contextIsolation is on, and remote modules are not enabled. The renderer
 * runs the exact same React bundle as the web build.
 */
const { app, BrowserWindow, shell } = require('electron');
const path = require('path');

const isDev = Boolean(process.env.ELECTRON_START_URL);

function createWindow() {
  const window = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 900,
    minHeight: 600,
    backgroundColor: '#050505',
    titleBarStyle: 'hiddenInset',
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      preload: path.join(__dirname, 'preload.cjs'),
    },
  });

  if (isDev) {
    window.loadURL(process.env.ELECTRON_START_URL);
  } else {
    window.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
  }

  // Open any external links (e.g. clicked from a note) in the default
  // browser rather than swapping out the app window.
  window.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });
}

app.whenReady().then(() => {
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  // On macOS the convention is to keep the app running even when all
  // windows are closed, but for a personal notes app it feels nicer to
  // quit fully so it doesn't linger in the Dock.
  app.quit();
});
