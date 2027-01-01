// تحميل الحلقات على أندرويد: mp4 مباشر (Filesystem.downloadFile مع Referer) + HLS (تحميل القطع + playlist محلي)
const { Filesystem, Directory } = require('@capacitor/filesystem');
const { Capacitor } = require('@capacitor/core');
const { nativeFetch } = require('./native-fetch.js');

const UA = 'Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36';
const D = Directory.Data, IDX = 'sun:dl:index';
const jobs = new Map(), byUrl = new Map();
const rd = () => { try { return JSON.parse(localStorage.getItem(IDX)) || []; } catch { return []; } };
const wr = (l) => { try { localStorage.setItem(IDX, JSON.stringify(l)); } catch {} };
const uriOf = async (path) => Capacitor.convertFileSrc((await Filesystem.getUri({ path, directory: D })).uri);
const exists = async (path) => { try { await Filesystem.stat({ path, directory: D }); return true; } catch { return false; } };
const rm = async (path, dir) => { try { dir ? await Filesystem.rmdir({ path, directory: D, recursive: true }) : await Filesystem.deleteFile({ path, directory: D }); } catch {} };
const refHeaders = (url) => { const h = { 'User-Agent': UA }; let ref = ''; try { ref = (globalThis.__refFor && globalThis.__refFor(url)) || ''; } catch {} if (ref) { h.Referer = ref; try { h.Origin = new URL(ref).origin; } catch {} } return h; };

Filesystem.addListener('progress', (e) => { const j = byUrl.get(e.url); if (j && e.contentLength > 0) j.onBytes(e.bytes, e.contentLength); });

async function pool(items, n, fn, stop) {
  let i = 0;
  await Promise.all(Array.from({ length: n }, async () => { while (i < items.length && !stop()) { const k = i++; await fn(items[k], k); } }));
}
async function dlFile(url, path, headers) {
  let last;
  for (let t = 0; t < 3; t++) { try { return await Filesystem.downloadFile({ url, path, directory: D, headers, recursive: true, progress: false }); } catch (e) { last = e; await new Promise((r) => setTimeout(r, 500 * (t + 1))); } }
  throw last;
}
// HLS → نحمّلو القطع ونصاوبو index.m3u8 محلي (كيتشغّل بـ hls.js)
async function hlsDownload(url, dir, headers, job) {
  const get = async (u) => { const r = await nativeFetch(u, { headers }); if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); };
  let text = await get(url), base = url;
  if (/#EXT-X-STREAM-INF/.test(text)) {
    const L = text.split(/\r?\n/); let best = null, bw = -1;
    for (let i = 0; i < L.length; i++) { const m = /#EXT-X-STREAM-INF:.*BANDWIDTH=(\d+)/.exec(L[i]); if (m && L[i + 1] && !L[i + 1].startsWith('#') && +m[1] > bw) { bw = +m[1]; best = L[i + 1].trim(); } }
    if (!best) throw new Error('playlist غير مدعوم');
    base = new URL(best, url).href; text = await get(base);
  }
  if (/#EXT-X-BYTERANGE/.test(text)) throw new Error('HLS بـ byte-range غير مدعوم');
  const lines = text.split(/\r?\n/), todo = []; let n = 0;
  const out = lines.map((l) => {
    const t = l.trim(); if (!t) return l;
    if (t.startsWith('#')) {
      return t.replace(/URI="([^"]+)"/, (_m, u) => { if (/^data:/i.test(u)) return _m; const name = 'k' + (n++) + '.bin'; todo.push([new URL(u, base).href, name]); return 'URI="' + name + '"'; });
    }
    const ext = (/\.(\w{2,4})(?:\?|$)/.exec(new URL(t, base).pathname) || [, 'ts'])[1]; const name = 's' + (n++) + '.' + ext;
    todo.push([new URL(t, base).href, name]); return name;
  });
  let done = 0;
  await pool(todo, 4, async ([u, name]) => { await dlFile(u, dir + '/' + name, headers); done++; job.send({ pct: Math.min(99, Math.round(done / todo.length * 100)) }); }, () => job.cancelled);
  if (job.cancelled) throw new Error('cancelled');
  await Filesystem.writeFile({ path: dir + '/index.m3u8', directory: D, data: out.join('\n'), encoding: 'utf8', recursive: true });
  return dir + '/index.m3u8';
}

module.exports = function install(H, emit) {
  H.set('dl:list', async () => {
    const out = [];
    for (const e of rd()) {
      if (!(await exists(e.file))) continue;
      out.push({ ...e, fileUrl: await uriOf(e.file), posterUrl: e.posterFile ? await uriOf(e.posterFile) : (e.poster || '') });
    }
    return out;
  });
  H.set('dl:cancel', async (_e, key) => {
    const j = jobs.get(key); if (j) { j.cancelled = true; j.send({ status: 'cancelled' }); }
    return { ok: true };
  });
  H.set('dl:delete', async (_e, key) => {
    const have = rd().find((x) => x.key === key);
    if (have) {
      await rm(have.isDir ? have.dir : have.file, have.isDir);
      if (have.posterFile) await rm(have.posterFile);
      wr(rd().filter((x) => x.key !== key));
    }
    return { ok: true };
  });
  H.set('dl:start', async (_e, job) => {
    const key = String(job.key || job.animeId + ':' + job.num);
    if (jobs.has(key)) return { ok: false, error: 'التحميل جاري' };
    const have = rd().find((x) => x.key === key); if (have && await exists(have.file)) return { ok: false, error: 'هذه الحلقة محمّلة من قبل' };
    const url = String(job.url || ''); if (!/^https?:\/\//i.test(url)) return { ok: false, error: 'رابط غير صالح' };
    const id = key.replace(/[^\w]+/g, '_') + '-' + Date.now().toString(36);
    const isHls = /\.m3u8(\?|$)/i.test(url) || job.type === 'hls';
    const dir = 'downloads/' + id, file = isHls ? dir + '/index.m3u8' : 'downloads/' + id + '.mp4';
    const headers = refHeaders(url);
    let posterFile = '';
    try { if (/^https?:/i.test(job.poster || '')) { const pf = 'downloads/p-' + id + '.jpg'; await dlFile(job.poster, pf, { 'User-Agent': UA, Referer: new URL(job.poster).origin + '/' }); posterFile = pf; } } catch {}
    const entry = { key, animeId: job.animeId, name: job.name || '', poster: job.poster || '', posterFile, posterUrl: posterFile ? await uriOf(posterFile) : '', num: String(job.num), file, size: 0, t: Date.now(), status: 'downloading', pct: 0, isDir: isHls, dir: isHls ? dir : '' };
    const J = { entry, cancelled: false, send(x) { Object.assign(entry, x || {}); try { emit('dl:progress', { ...entry }); } catch {} }, onBytes(got, total) { this.send({ got, total, pct: Math.min(99, Math.round(got / total * 100)) }); } };
    jobs.set(key, J);
    (async () => {
      try {
        let size = 0;
        if (isHls) { await hlsDownload(url, dir, headers, J); }
        else {
          byUrl.set(url, J);
          try { await dlFile(url, file, headers); } finally { byUrl.delete(url); }
          if (J.cancelled) throw new Error('cancelled');
          try { size = (await Filesystem.stat({ path: file, directory: D })).size || 0; } catch {}
          if (size < 200 * 1024) throw new Error('الملف المحمّل صغير جداً (ربما أرجع السيرفر صفحة بدل الفيديو)');
        }
        wr([...rd().filter((x) => x.key !== key), { key, animeId: entry.animeId, name: entry.name, poster: entry.poster, posterFile, num: entry.num, file, size, t: Date.now(), status: 'done', isDir: isHls, dir: entry.dir }]);
        jobs.delete(key); J.send({ status: 'done', pct: 100, size });
      } catch (err) {
        await rm(isHls ? dir : file, isHls); if (posterFile) await rm(posterFile);
        jobs.delete(key); J.send({ status: J.cancelled ? 'cancelled' : 'error', error: String((err && err.message) || err) });
      }
    })();
    return { ok: true, key };
  });
};
