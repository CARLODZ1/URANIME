/* لوغوات الأنمي من ويكيبيديا: كتتحمّل وقت التشغيل ملي ما يكونش لوغو محلي */
(function () {
  const API = 'https://en.wikipedia.org/w/api.php?format=json&origin=*&action=query&';
  const key = (t) => String(t || '').toLowerCase().replace(/[^a-z0-9]+/g, '');
  const mem = {};
  const get = (q) => fetch(API + q).then((r) => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); });
  async function find(title) {
    const k = key(title); if (k.length < 3) return '';
    const s = await get('generator=search&gsrlimit=3&prop=images&imlimit=500&gsrsearch=' + encodeURIComponent(title + ' anime manga'));
    // فقط الصفحة اللي سميتها مطابقة، باش ما يطلعش لوغو أنمي آخر
    const page = Object.values((s.query && s.query.pages) || {}).find((p) => key(p.title.replace(/\(.*\)/, '')) === k);
    const file = page && (page.images || []).map((i) => i.title).find((f) => /logo/i.test(f) && !/commons|wiki|symbol|icon/i.test(f) && key(f).includes(k));
    if (!file) return '';
    const r = await get('prop=imageinfo&iiprop=url&iiurlwidth=600&titles=' + encodeURIComponent(file));
    const info = Object.values(r.query.pages)[0].imageinfo;
    return info ? info[0].thumburl || info[0].url : '';
  }
  window.waWikiLogo = (title) => mem[title] || (mem[title] = find(title).catch(() => { delete mem[title]; return ''; }));
  function put(el, name, url) {
    if (!url) return;
    const im = new Image(); im.alt = name;
    im.onload = () => { if (!el.isConnected || el.textContent.trim() !== name) return; el.textContent = ''; el.classList.add('has'); el.appendChild(im); };
    im.src = url;
  }
  window.waWikiPut = (el, name) => window.waWikiLogo(name).then((u) => put(el, name, u));
  // بانر الرئيسية
  new MutationObserver(() => document.querySelectorAll('.dz-ban b').forEach((b) => {
    const n = b.textContent.trim(); if (!n || b.dataset.wl === n) return;
    b.dataset.wl = n; b.classList.remove('has'); window.waWikiPut(b, n);
  })).observe(document.body, { childList: true, subtree: true, characterData: true });
})();
