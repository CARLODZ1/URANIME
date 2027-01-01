// بدائل خفيفة لموديلات Node اللي كيستعملها main.js. fs مبني على localStorage.
const { Buffer } = require('buffer');
const K = 'fs:';
const enoent = (p) => Object.assign(new Error("ENOENT: no such file '" + p + "'"), { code: 'ENOENT' });
const fs = {
  readFileSync(p, enc) {
    const v = localStorage.getItem(K + p); if (v == null) throw enoent(p);
    const b = Buffer.from(v, 'base64'); return enc ? b.toString(typeof enc === 'string' ? enc : enc.encoding || 'utf8') : b;
  },
  writeFileSync(p, d) { localStorage.setItem(K + p, Buffer.from(d).toString('base64')); },
  existsSync: (p) => localStorage.getItem(K + p) != null,
  rmSync(p) { localStorage.removeItem(K + p); },
  unlinkSync(p) { localStorage.removeItem(K + p); },
  mkdirSync() {}, readdirSync: () => [], statSync(p) { if (localStorage.getItem(K + p) == null) throw enoent(p); return { size: 0, isFile: () => true }; },
  createWriteStream() { throw new Error('التحميل غير متاح على أندرويد'); }
};
const unsupported = (what) => () => { throw new Error(what + ' غير متاح على أندرويد'); };
module.exports = {
  fs,
  os: { hostname: () => 'Android', tmpdir: () => '/tmp', homedir: () => '/', platform: () => 'android' },
  http: { createServer: unsupported('الخادم المحلي') },
  child_process: { spawn: unsupported('ffmpeg'), execFile: unsupported('execFile') },
  url: { pathToFileURL: (p) => ({ href: 'file://' + p }), fileURLToPath: (u) => String(u).replace(/^file:\/\//, ''), URL: globalThis.URL },
  crypto: { createHash: unsupported('crypto') },
  webtorrent: class WebTorrent { constructor() { throw new Error('التورنت غير متاح على أندرويد'); } },
  ffmpegStatic: ''
};
