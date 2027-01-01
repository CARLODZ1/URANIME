// بديل لـ require('electron'): نفس الواجهة، لكن كلشي كيخدم داخل الـ WebView.
const handlers = new Map();
const listeners = new Map();
const emit = (ch, ...a) => (listeners.get(ch) || []).slice().forEach((cb) => { try { cb({}, ...a); } catch (e) { console.error(e); } });
const sender = { send: emit };
const noop = () => {};

const ipcMain = { handle(ch, fn) { handlers.set(ch, fn); }, on: noop, removeHandler(ch) { handlers.delete(ch); } };
const ipcRenderer = {
  invoke(ch, ...a) {
    const fn = handlers.get(ch);
    if (!fn) return Promise.reject(new Error('no handler: ' + ch));
    return Promise.resolve().then(() => fn({ sender }, ...a));
  },
  on(ch, cb) { if (!listeners.has(ch)) listeners.set(ch, []); listeners.get(ch).push(cb); },
  send: noop
};
const contextBridge = { exposeInMainWorld(name, api) { window[name] = api; } };

const fakeWin = { minimize: noop, maximize: noop, unmaximize: noop, isMaximized: () => false, close: noop, show: noop, focus: noop, restore: noop, isMinimized: () => false, setFullScreen: noop, webContents: { send: emit, setZoomFactor: noop, on: noop } };
class BrowserWindow {
  constructor() { throw new Error('BrowserWindow غير متاح على أندرويد'); }
  static getAllWindows() { return []; }
  static fromWebContents() { return fakeWin; }
}
class Notification { static isSupported() { return false; } constructor() {} on() {} show() {} }
class Tray { constructor() {} setToolTip() {} setContextMenu() {} on() {} destroy() {} }

const app = {
  getPath: (n) => '/data/' + n,
  setPath: noop,
  getVersion: () => (typeof __APP_VERSION__ === 'string' ? __APP_VERSION__ : '1.0.0'),
  commandLine: { appendSwitch: noop },
  requestSingleInstanceLock: () => true,
  on: noop, quit: noop, setAppUserModelId: noop, setLoginItemSettings: noop,
  whenReady: () => new Promise(() => {})
};
const shell = {
  openExternal(url) { const B = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Browser; return B ? B.open({ url }) : window.open(url, '_blank'); },
  openPath: async () => ''
};
const safeStorage = { isEncryptionAvailable: () => false };
const protocol = { handle: noop, registerSchemesAsPrivileged: noop };
const Menu = { buildFromTemplate: () => ({}) };
const nativeImage = { createFromPath: () => ({ resize: () => ({}) }) };
const session = { defaultSession: { webRequest: { onBeforeSendHeaders: noop, onHeadersReceived: noop } } };

module.exports = {
  ipcMain, ipcRenderer, contextBridge, BrowserWindow, Notification, Tray,
  app, shell, safeStorage, protocol, Menu, nativeImage, session,
  __handlers: handlers, __emit: emit
};
