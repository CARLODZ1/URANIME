// Discord Rich Presence (IPC محلي مباشرة مع تطبيق Discord، بلا أي مكتبة خارجية)
// 1) سوّي تطبيق فـ https://discord.com/developers/applications وانسخ Application ID
// 2) حطو هنا (أو فـ متغير البيئة DISCORD_CLIENT_ID)
// 3) (اختياري) فـ Rich Presence > Art Assets ارفع صورة بإسم  logo  باش تبان فـ البروفايل
const net = require('net');
const path = require('path');
const os = require('os');

const CLIENT_ID = process.env.DISCORD_CLIENT_ID || '1462591041239781478';
const RETRY_MS = 15000;
// الأزرار اللي كيبانو تحت الـ Presence فـ البروفايل (Discord كيسمح بزرين مللي كثر)
const BUTTONS = [
  { label: 'تحميل التطبيق', url: 'https://carlodz.github.io/sunshine/' },
  { label: 'ديسكورد', url: 'https://discord.gg/B74b3e9CgV' },
];
const DEFAULT_IMAGE = 'wayturk';   // إسم الصورة (Art Asset) فـ Discord Developer Portal، تبان إذا ما لقاش صورة الأنمي

let sock = null, ready = false, enabled = true, timer = null, buf = Buffer.alloc(0);
let lastActivity = null, nonce = 0, connecting = false;

function pipePath(i) {
  if (process.platform === 'win32') return `\\\\?\\pipe\\discord-ipc-${i}`;
  const base = process.env.XDG_RUNTIME_DIR || process.env.TMPDIR || process.env.TMP || process.env.TEMP || '/tmp';
  return path.join(base, `discord-ipc-${i}`);
}

function frame(op, data) {
  const json = Buffer.from(JSON.stringify(data), 'utf8');
  const head = Buffer.alloc(8);
  head.writeInt32LE(op, 0); head.writeInt32LE(json.length, 4);
  return Buffer.concat([head, json]);
}

function tryPipe(i) {
  return new Promise((resolve) => {
    const s = net.createConnection(pipePath(i));
    const fail = () => { s.destroy(); resolve(null); };
    s.once('error', fail);
    s.once('connect', () => { s.removeListener('error', fail); resolve(s); });
  });
}

function onData(chunk) {
  buf = Buffer.concat([buf, chunk]);
  while (buf.length >= 8) {
    const op = buf.readInt32LE(0), len = buf.readInt32LE(4);
    if (buf.length < 8 + len) break;
    let msg = null;
    try { msg = JSON.parse(buf.slice(8, 8 + len).toString('utf8')); } catch {}
    buf = buf.slice(8 + len);
    if (op === 3) sock && sock.write(frame(4, msg || {}));            // PING -> PONG
    else if (op === 2) return drop();                                 // CLOSE
    else if (msg && msg.evt === 'READY') { ready = true; push(); }
  }
}

function drop() {
  ready = false; connecting = false; buf = Buffer.alloc(0);
  if (sock) { sock.removeAllListeners(); try { sock.destroy(); } catch {} sock = null; }
  schedule();
}

function schedule() {
  if (timer || !enabled) return;
  timer = setTimeout(() => { timer = null; connect(); }, RETRY_MS);
}

async function connect() {
  if (!enabled || connecting || sock || !/^[0-9]+$/.test(CLIENT_ID)) return;
  connecting = true;
  let s = null;
  for (let i = 0; i < 10 && !s; i++) s = await tryPipe(i);
  if (!s) { connecting = false; return schedule(); }
  sock = s;
  s.on('data', onData);
  s.on('close', drop);
  s.on('error', drop);
  s.write(frame(0, { v: 1, client_id: CLIENT_ID }));
}

function push() {
  if (!sock || !ready) return;
  const args = { pid: process.pid, activity: lastActivity || undefined };
  sock.write(frame(1, { cmd: 'SET_ACTIVITY', args, nonce: String(++nonce) }));
}

// a = { details, state, start, end, image, imageText, smallImage, smallText, type }  (start/end بالميلي ثانية)
function set(a) {
  if (!a) { lastActivity = null; push(); return; }
  const act = { type: a.type ?? 3, details: String(a.details || '').slice(0, 128) || undefined, state: String(a.state || '').slice(0, 128) || undefined };
  if (a.start) { act.timestamps = { start: Math.floor(a.start / 1000) }; if (a.end) act.timestamps.end = Math.floor(a.end / 1000); }
  const assets = { large_image: a.image || DEFAULT_IMAGE, large_text: (a.imageText || 'ANISPEED').slice(0, 128) };
  if (a.smallImage) { assets.small_image = a.smallImage; if (a.smallText) assets.small_text = a.smallText.slice(0, 128); }
  act.assets = assets;
  act.buttons = BUTTONS.map(b => ({ label: b.label.slice(0, 32), url: b.url }));
  lastActivity = act;
  push();
}

function setEnabled(on) {
  enabled = !!on;
  if (!enabled) { lastActivity = null; push(); stop(); }
  else connect();
}

function stop() {
  if (timer) { clearTimeout(timer); timer = null; }
  if (sock) { try { if (ready) { lastActivity = null; push(); } sock.end(); } catch {} }
  setTimeout(() => { if (sock) { sock.removeAllListeners(); try { sock.destroy(); } catch {} sock = null; } ready = false; connecting = false; }, 150);
}

module.exports = { connect, set, setEnabled, stop };
