/* كاش: البوسترات (Service Worker) + الحلقات والروابط (localStorage) + تحميل مسبق فـ الخلفية */
(() => {
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});

  const MIN = 60e3, EPS = 4 * MIN, LINKS = 15 * MIN;   // الروابط المباشرة تموت، لهذا مدة قصيرة
  let db = store.get('wac', {});
  const pending = new Map();
  const full = (v) => (Array.isArray(v) ? v.length > 0 : !!v);
  function save() {
    const keys = Object.keys(db).sort((a, b) => db[b].t - db[a].t);
    keys.slice(120).forEach((k) => delete db[k]);
    store.set('wac', db);
  }
  const cached = (name, ttl, fn) => (...args) => {
    const k = name + JSON.stringify(args), hit = db[k];
    if (hit && Date.now() - hit.t < ttl) return Promise.resolve(structuredClone(hit.v));
    if (pending.has(k)) return pending.get(k);
    const p = Promise.resolve(fn(...args)).then((v) => {
      if (full(v)) { db[k] = { t: Date.now(), v }; save(); }
      return v;
    }).catch((e) => { if (hit && ttl === EPS) return structuredClone(hit.v); throw e; })
      .finally(() => pending.delete(k));
    pending.set(k, p); return p;
  };

  witEpisodes = cached('we', EPS, witEpisodes);
  a4uEpisodes = cached('ae', EPS, a4uEpisodes);
  witQualities = cached('wq', LINKS, witQualities);
  siteServers = cached('ss', LINKS, siteServers);
  const ar = window.api.ar;
  ar.episodes = cached('re', EPS, ar.episodes);
  ar.streams = cached('rs', LINKS, ar.streams);

  // طابور الخلفية: طلب واحد فـ المرة باش ما نتبلوكاوش
  let chain = Promise.resolve();
  const later = (job) => { chain = chain.then(job).catch(() => {}).then(() => new Promise((r) => setTimeout(r, 1200))); };

  window.waWarm = (e) => {
    if (!e || e.missing) return;
    if (e.raw) later(() => ar.streams(e.raw));
    if (e.wit) { later(() => witQualities(e.wit)); later(() => siteServers('wit', e.wit)); }
    if (e.a4u) later(() => siteServers('a4u', e.a4u));
  };

  // البوسترات اللي مازال ما بانوش (lazy) نحمّلوهم من قبل
  const done = new Set();
  let t = null;
  const posters = () => {
    t = null;
    document.querySelectorAll('img[loading="lazy"]').forEach((img) => {
      const u = img.getAttribute('src');
      if (!/^https?:/.test(u || '') || done.has(u)) return;
      done.add(u); new Image().src = u;
    });
  };
  new MutationObserver(() => { if (!t) t = setTimeout(posters, 1500); }).observe(document.body, { childList: true, subtree: true });

  // حلقات المفضلة وآخر ما شاهدت
  setTimeout(() => {
    const list = [...store.get('hist', []).slice(0, 6), ...store.get('fav', []).slice(0, 6)].filter((x) => x.type === 'ar');
    [...new Set(list.map((x) => String(x.id)))].forEach((id) => {
      if (/^(custom|sd):/.test(id)) return;
      later(() => (id.startsWith('wit:') ? witEpisodes(id) : id.startsWith('a4u:') ? a4uEpisodes(id) : ar.episodes(id)));
    });
  }, 5000);
})();
