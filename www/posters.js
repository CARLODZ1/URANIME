/* البوسترات من AniList (جودة عالية). إذا ما لقيناش الأنمي بالضبط تبقى الصورة القديمة */
(() => {
  const norm = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9\u0600-\u06ff\u3040-\u9fff]+/g, '');
  const cache = store.get('alp', {}), wait = new Map();   // name → [img...]
  let timer = null, busy = false;
  const put = (img, url) => {
    img.dataset.al = url;
    const old = img.getAttribute('src'), pre = new Image();
    pre.onload = () => {
      img.src = url;
      const hero = img.matches('.dp') && img.closest('.hero');
      if (hero) hero.style.backgroundImage = `url("${url}")`;
    };
    pre.onerror = () => { img.src = old; };
    pre.src = url;
  };
  const nameOf = (img) => {
    const box = img.closest('.card,.cwc,.smrow,.hslide,.hero'); if (!box) return '';
    const el = box.querySelector('p, .cwi b, div > b, h2');
    return (box.dataset.q2 || (el && (el.textContent.trim() || el.querySelector('img')?.alt)) || '').trim();
  };
  function scan() {
    document.querySelectorAll('.card > img, .cwc > img, .smrow > img, img.hpost, img.dp').forEach(img => {
      if (img.dataset.al !== undefined) return;
      const n = nameOf(img), k = norm(n); if (!k) return;
      img.dataset.al = '';
      if (k in cache) { if (cache[k]) put(img, cache[k]); return; }
      if (!wait.has(n)) wait.set(n, []);
      wait.get(n).push(img);
    });
    if (wait.size && !timer && !busy) timer = setTimeout(flush, 300);
  }
  async function flush() {   // 10 أنميات فـ طلب واحد باش ما نتبلوكاوش
    timer = null; busy = true;
    const names = [...wait.keys()].slice(0, 10);
    const query = `query(${names.map((_, i) => `$s${i}:String`).join(',')}){${names.map((_, i) =>
      `a${i}:Page(perPage:5){media(search:$s${i},type:ANIME){title{romaji english native} synonyms coverImage{extraLarge large}}}`).join(' ')}}`;
    let pause = 2500;
    try {
      const r = await window.fetch('https://graphql.anilist.co', { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query, variables: Object.fromEntries(names.map((n, i) => ['s' + i, n])) }) });
      if (!r.ok) throw new Error(r.status);
      const { data } = await r.json();
      names.forEach((n, i) => {
        const k = norm(n);
        const m = data['a' + i].media.find(x => [x.title.romaji, x.title.english, x.title.native, ...(x.synonyms || [])].some(t => norm(t) === k));
        cache[k] = m ? (m.coverImage.extraLarge || m.coverImage.large) : '';
        if (cache[k]) wait.get(n).forEach(img => put(img, cache[k]));
        wait.delete(n);
      });
      Object.keys(cache).slice(0, -600).forEach(k => delete cache[k]);
      store.set('alp', cache);
    } catch { pause = 60000; }   // حدّ الطلبات أو بلا أنترنت → نعاودو من بعد
    busy = false;
    if (wait.size) timer = setTimeout(flush, pause);
  }
  new MutationObserver(scan).observe(document.body, { childList: true, subtree: true });
  scan();
})();
