// fetch عبر CapacitorHttp (طلبات أصلية: بلا CORS، وتقدر تبدّل Referer/User-Agent/Cookie)
const { Buffer } = require('buffer');
const origFetch = globalThis.fetch.bind(globalThis);

class NHeaders {
  constructor(o = {}) { this.m = {}; for (const k of Object.keys(o)) this.m[k.toLowerCase()] = String(o[k]); }
  get(k) { const v = this.m[String(k).toLowerCase()]; return v === undefined ? null : v; }
  has(k) { return String(k).toLowerCase() in this.m; }
  forEach(cb) { for (const k of Object.keys(this.m)) cb(this.m[k], k, this); }
  getSetCookie() { const v = this.m['set-cookie']; return v ? [v] : []; }
}
const b64ToBytes = (s) => { if (!s) return new Uint8Array(0); const bin = atob(s); const u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u; };

class NResponse {
  constructor(status, headers, bytes, url) { this.status = status; this.headers = new NHeaders(headers); this._b = bytes; this.url = url; this.ok = status >= 200 && status < 300; this.statusText = ''; this.redirected = false; }
  async arrayBuffer() { return this._b.buffer.slice(this._b.byteOffset, this._b.byteOffset + this._b.byteLength); }
  async text() { return new TextDecoder('utf-8').decode(this._b); }
  async json() { return JSON.parse(await this.text()); }
  async blob() { return new Blob([this._b], { type: this.headers.get('content-type') || '' }); }
  clone() { return new NResponse(this.status, this.headers.m, this._b, this.url); }
}

async function nativeFetch(input, init = {}) {
  const url = typeof input === 'string' ? input : (input && input.url) || String(input);
  const C = window.Capacitor, native = !!(C && C.isNativePlatform && C.isNativePlatform());
  const Http = native && C.Plugins && C.Plugins.CapacitorHttp;
  if (!/^https?:\/\//i.test(url) || !Http || url.startsWith(location.origin)) return origFetch(input, init);
  const sig = init.signal;
  if (sig && sig.aborted) throw new DOMException('Aborted', 'AbortError');

  const method = String(init.method || 'GET').toUpperCase();
  const headers = {};
  const h = init.headers;
  if (h) { if (typeof h.forEach === 'function' && !Array.isArray(h)) h.forEach((v, k) => { headers[k] = v; }); else Object.assign(headers, h); }
  const ctKey = Object.keys(headers).find((k) => k.toLowerCase() === 'content-type');
  let data;
  const b = init.body;
  if (b != null) {
    let s = b instanceof URLSearchParams ? b.toString() : (typeof b === 'string' ? b : String(b));
    if (b instanceof URLSearchParams && !ctKey) headers['Content-Type'] = 'application/x-www-form-urlencoded;charset=UTF-8';
    const ct = String(headers[Object.keys(headers).find((k) => k.toLowerCase() === 'content-type')] || '');
    if (/x-www-form-urlencoded/i.test(ct)) data = Object.fromEntries(new URLSearchParams(s));
    else if (/json/i.test(ct)) { try { data = JSON.parse(s); } catch { data = s; } }
    else data = s;
  }

  const req = Http.request({ url, method, headers, data, responseType: 'arraybuffer', connectTimeout: 15000, readTimeout: 30000, disableRedirects: init.redirect === 'manual' });
  const racers = [req];
  if (sig) racers.push(new Promise((_r, rj) => sig.addEventListener('abort', () => rj(new DOMException('Aborted', 'AbortError')), { once: true })));
  const r = await Promise.race(racers);
  // فحالة الخطأ (4xx/5xx) أندرويد كيرجع نص عادي ماشي base64
  const dec = (s) => { if (r.status < 400) { try { return b64ToBytes(s); } catch {} } return new TextEncoder().encode(s); };
  const bytes = typeof r.data === 'string' ? dec(r.data) : new TextEncoder().encode(r.data == null ? '' : JSON.stringify(r.data));
  return new NResponse(r.status, r.headers || {}, bytes, r.url || url);
}
module.exports = { nativeFetch };
