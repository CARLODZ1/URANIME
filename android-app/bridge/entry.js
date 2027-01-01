// نقطة الدخول: كنشغّلو main.js (handlers) و preload.js (window.api) داخل الـ WebView.
const { Buffer } = require('buffer');
globalThis.Buffer = Buffer;
globalThis.global = globalThis;
globalThis.process = globalThis.process || { env: {}, platform: 'android', argv: [], versions: {}, cwd: () => '/', nextTick: (f, ...a) => setTimeout(() => f(...a), 0), on() {}, exit() {} };
const { nativeFetch } = require('./native-fetch.js');
globalThis.fetch = nativeFetch;

const electron = require('./electron-mock.js');
require('../../main.js');          // كيسجّل كل ipcMain.handle(...)
const H = electron.__handlers;
const off = (msg) => async () => { throw new Error(msg + ' — غير متاح على أندرويد'); };
const ok = (v) => async () => v;

// ميزات ديسكتوب فقط: نعوّضوها
H.set('torrent:start', off('التورنت'));
H.set('transcode:start', off('تحويل الفيديو'));
require('./android-dl.js')(H, electron.__emit);   // dl:list/start/cancel/delete
H.set('update:check', ok(null));
H.set('update:install', ok({ ok: false, error: 'حمّل ملف APK الجديد يدويا' }));
H.set('win:min', ok(true)); H.set('win:max', ok(false)); H.set('win:close', ok(true));
H.set('wp:fs', ok(true));
H.set('wp:name', ok('Android'));
H.set('zoom:get', ok(1)); H.set('zoom:set', async (_e, z) => Number(z) || 1);
H.set('notify:show', ok(false));
H.set('bg:set', ok(true));
H.set('rpc:set', ok(true)); H.set('rpc:enable', ok(true));
H.set('custom:open', ok(''));
H.set('open:external', async (_e, url) => { if (/^(https?|magnet):/i.test(url)) { await electron.shell.openExternal(url); return true; } return false; });
H.set('app:version', async () => electron.app.getVersion());

require('./android-hls.js').install();
require('../../preload.js');       // كيعرّف window.api
document.documentElement.classList.add('android');
document.addEventListener('DOMContentLoaded', () => { const side = document.getElementById('side'); if (side) document.body.appendChild(side); });   // القائمة تخرج من الهيدر لشريط سفلي
