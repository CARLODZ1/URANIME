/* الشريط السفلي + بانر وصف «جديد» فـ الرئيسية */
(() => {
  const view = document.getElementById('view'), header = document.querySelector('header');
  const ic = (d) => `<svg viewBox="0 0 24 24"><path d="${d}"/></svg>`;
  const mk = (tag, cls, html) => { const e = document.createElement(tag); e.className = cls; if (html) e.innerHTML = html; return e; };
  const go = (sec) => { AF.sec = sec; AF.genre = ''; AF.type = 'SERIES'; document.getElementById('q').value = ''; loadCatalog(); };

  const dl = mk('button', '', ic('M12 4v11M7 11l5 5 5-5M6 20h12'));
  dl.id = 'dlTop'; dl.type = 'button'; dl.setAttribute('aria-label', 'التحميلات');
  dl.onclick = () => window.waOpenDownloads && window.waOpenDownloads();
  header.appendChild(dl);

  const nav = mk('nav', ''); nav.id = 'dzNav';
  [['الرئيسية', 'M3 10.5L12 3l9 7.5V21h-6v-6H9v6H3z', () => go('EPS')],
   ['المفضلة', 'M12 5v14M5 12h14', () => document.getElementById('nFav').click()],
   ['بحث', 'M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM15.5 15.5L20 20', () => openSearch()],
   ['قريباً', 'M8 8h11a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2zM3 16V7a3 3 0 0 1 3-3h10M11 11l5 3-5 3z', () => go('SCHEDULE')],
   ['الإعدادات', 'M4 6h16M4 12h16M4 18h16', () => window.waMore()]
  ].forEach(([label, d, fn], i) => {
    const b = mk('button', i === 2 ? 'dz-s' : i === 0 ? 'on' : '', ic(d));
    b.type = 'button'; b.setAttribute('aria-label', label);
    b.insertAdjacentHTML('beforeend', `<span>${['الرئيسية', 'قائمتي', 'بحث', 'قريباً', 'المزيد'][i]}</span>`);
    b.onclick = () => {
      document.getElementById('stp')?.remove();
      document.getElementById('more')?.remove();
      if (i !== 2) nav.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b && !x.classList.contains('dz-s')));
      fn();
    };
    nav.appendChild(b);
  });
  document.body.appendChild(nav);

  const ICONS = ["M4 4l11 11M20 4L9 15M6 14l4 4M18 14l-4 4M5 19l2-2M19 19l-2-2", "M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0M16 8l-2.5 5.5L8 16l2.5-5.5z", "M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0M7 13c1 5 9 5 10 0zM9 9h.01M15 9h.01", "M4 4h16v8a8 8 0 0 1-16 0zM8 9h.01M16 9h.01M9 16c2-2 4-2 6 0", "M4 21V9l3 2V7l5-4 5 4v4l3-2v12zM10 21v-5h4v5", "M5 21V10a7 7 0 0 1 14 0v11l-3-2-2 2-2-2-2 2-2-2zM9 10h.01M15 10h.01", "M4 10a6 6 0 1 0 12 0a6 6 0 1 0 -12 0M15 15l5 5M10 8v1M10 12v.01", "M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0M7 12a5 5 0 1 0 10 0a5 5 0 1 0 -10 0M11 12a1 1 0 1 0 2 0a1 1 0 1 0 -2 0", "M12 5v14M5 12h14", "M9 15c0-6 4-11 11-11 0 7-5 11-11 11zM9 15l-4 1 2-5h3M9 15l-1 4 5-2v-3M15 9h.01", "M4 8h13v6a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6zM17 10h1a3 3 0 0 1 0 6h-1M8 2v3M13 2v3", "M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0M12 7l4 3-1.500 5h-5L8 10zM12 3v4M16 10l5-1M14.500 15l3 4M9.500 15l-3 4M8 10L3 9", "M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12zM9 12a3 3 0 1 0 6 0a3 3 0 1 0 -6 0", "M12 3L2 20h20zM12 10v4M12 17h.01", "M6 8h12v10H6zM12 4v4M9 12h.01M15 12h.01M9 15h6M3 11v4M21 11v4", "M9 18V5l11-2v13M3 18a3 3 0 1 0 6 0a3 3 0 1 0 -6 0M14 16a3 3 0 1 0 6 0a3 3 0 1 0 -6 0", "M12 3c1 5 6 6 6 12a6 6 0 0 1-12 0c0-3 2-4 2-7 2 1 3 3 3 5 2-2 2-6 1-10z", "M4 20L15 9M17 2l1.300 3.700L22 7l-3.700 1.300L17 12l-1.300-3.700L12 7l3.700-1.300z", "M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0M12 12a2 2 0 1 1 2 2c-3 0-5-2-4-5s6-4 8-1", "M6 11V7a2 2 0 0 1 4 0V5a2 2 0 0 1 4 0v2a2 2 0 0 1 4 0v7a7 7 0 0 1-12 3l-3-5c1-2 2-2 3 0M10 7v5M14 7v5", "M2 9h8v3a4 4 0 0 1-8 0zM14 9h8v3a4 4 0 0 1-8 0zM10 10h4", "M10 12a2 2 0 1 0 4 0a2 2 0 1 0 -4 0M9 6a3 3 0 1 0 6 0a3 3 0 1 0 -6 0M15 11a3 3 0 1 0 6 0a3 3 0 1 0 -6 0M13 18a3 3 0 1 0 6 0a3 3 0 1 0 -6 0M5 18a3 3 0 1 0 6 0a3 3 0 1 0 -6 0M3 11a3 3 0 1 0 6 0a3 3 0 1 0 -6 0", "M5 4c4 3 6 6 6 10l8 1c0 5-6 5-8 3l-6-1z", "M2 9l10-5 10 5-10 5zM6 11v6c4 3 8 3 12 0v-6M22 9v6", "M9 18s-6-4-6-8a3 3 0 0 1 6-2 3 3 0 0 1 6 2c0 4-6 8-6 8zM15 7c2-3 6-1 6 2 0 3-3 6-6 8", "M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM8 11l4-2 4 2M8 15l4-2 4 2", "M3 7c6-1 12-4 18 0l-2 4H5zM6 11v10M18 11v10M6 15h12", "M13 2L4 14h7l-1 8 10-13h-7z", "M12 3l2 7 7 2-7 2-2 7-2-7-7-2 7-2z", "M3 9l9-6 9 6zM5 11v8M10 11v8M14 11v8M19 11v8M3 21h18", "M3 11h18a9 9 0 0 1-18 0zM8 3l3 7M13 3l1 7", "M7 12a5 5 0 1 0 10 0a5 5 0 1 0 -10 0M7 15c-8 4-6-2 0-5M17 9c8-4 6 2 0 5", "M6 9a6 6 0 1 0 12 0a6 6 0 1 0 -12 0M8 9h8M7 15l-3 6 5-2M17 15l3 6-5-2", "M6 3h12M6 21h12M7 3c0 6 10 12 10 18M17 3c0 6-10 12-10 18", "M3 7c5 3 13 3 18 0-1 8-5 10-9 10S4 15 3 7zM8 10l1 6 2-5M16 10l-1 6-2-5", "M7 7h10v10H7zM10 10h4v4h-4zM10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4", "M12 4a2 2 0 1 0 4 0a2 2 0 1 0 -4 0M5 10l5-3 4 3 5 1M12 9l-2 6 5 3v4M10 15l-6 5", "M20 4l-9 13-3-3zM6 13l6 6M8 17l-4 4", "M6 8a3 3 0 1 0 6 0a3 3 0 1 0 -6 0M15 9a2 2 0 1 0 4 0a2 2 0 1 0 -4 0M3 20c0-8 12-8 12 0M15 14c4-1 6 2 6 6"];
  const tile = (name, i) => `<svg viewBox="-7 -7 38 38"><path d="M28.96 13.19A17 17 0 0 1 -4.99 12.59M-4.96 10.81A17 17 0 0 1 -0.83 0.85M0.41 -0.43A17 17 0 0 1 10.81 -4.96M13.19 -4.96A17 17 0 0 1 24.02 -0.02"/><path d="${ICONS[i]}"/></svg><span>${name}</span>`;
  let last = '';
  const cache = {};
  function home() {
    const grid = document.getElementById('agrid');
    const old = document.getElementById('dz');
    if (grid && AF.genre) {                       // صفحة التصنيف: عنوان + رجوع
      old?.remove();
      if (document.getElementById('dzg')) return;
      const h = mk('div', 'dz-h'), s = mk('span', ''), back = mk('button', '', 'رجوع');
      h.id = 'dzg'; s.textContent = AR_GENRES.find((g) => g[1] === AF.genre)?.[0] || AF.genre;
      back.onclick = () => go('EPS'); h.append(s, back); grid.before(h);
      return;
    }
    document.getElementById('dzg')?.remove();
    if (!grid || AF.sec !== 'EPS') { old?.remove(); return; }
    const cards = [...grid.querySelectorAll('.ecard')].slice(0, 9);
    if (!cards.length) return;
    const key = cards.map((c) => c.dataset.q + c.dataset.ep + c.querySelector('img').getAttribute('src')).join('|');
    if (old && key === last) return;
    last = key; old?.remove();

    const box = mk('div', ''); box.id = 'dz';
    const copy = (c) => { const i = mk('img', ''); i.src = c.querySelector('img').src; i.alt = ''; return i; };
    const ban = mk('div', 'dz-ban'), title = mk('b', '');
    title.textContent = cards[0].dataset.q;
    ban.append(copy(cards[0]), title, mk('span', 'dz-play'));
    ban.onclick = () => cards[0].click();

    const head = (t, fn) => { const h = mk('div', 'dz-h'), s = mk('span', ''), a = mk('button', 'dz-open', ic('M15 5l-7 7 7 7')); a.setAttribute('aria-label', 'فتح ' + t); s.textContent = t; a.onclick = fn; h.append(s, a); s.onclick = fn; return h; };
    const chans = mk('div', 'dz-row');
    /* خلفية الكارت: بوستر من نفس التصنيف، كيتحمّل غير ملي يبان */
    const gSeen = new IntersectionObserver((list) => list.forEach(async (x) => {
      if (!x.isIntersecting) return;
      const b = x.target, g = b.dataset.g;
      gSeen.unobserve(b);
      let src = store.get('genrePosters', {})[g];
      if (!src) {
        const l = await window.api.ar.list({ filterType: 'GENRE', filterData: g, type: 'SERIES', limit: 12, from: 0 }).catch(() => []);
        src = l.find((m) => m.poster)?.poster;
        if (src) store.set('genrePosters', { ...store.get('genrePosters', {}), [g]: src });
      }
      if (src) b.style.setProperty('--img', `url("${src}")`);
    }));
    AR_GENRES.forEach(([name, v], i) => {
      const b = mk('button', 'dz-ch nf-g', `<span>${name}</span>`);
      b.style.setProperty('--h', (i * 47) % 360);
      b.dataset.g = v;
      b.onclick = () => { AF.sec = 'latest'; AF.genre = v; loadCatalog(); };
      chans.appendChild(b);
      gSeen.observe(b);
    });
    chans.classList.add('nf-gs');
    const card = (poster, name, tag, fn) => {
      const n = mk('div', 'dz-new'), img = mk('img', ''), p = mk('p', ''), m = mk('div', ''), s = mk('span', '');
      img.src = poster; img.alt = ''; p.textContent = name; s.textContent = tag;
      m.append(s, mk('span', 'dz-play')); n.append(img, p, m); n.onclick = fn; return n;
    };
    const remote = (key, load, tag) => {
      const row = mk('div', 'dz-row');
      cache[key] = cache[key] || load().catch(() => []);
      cache[key].then((list) => {
        if (!list.length) { delete cache[key]; row.textContent = 'تعذّر التحميل حالياً'; return; }
        list.slice(0, 10).forEach((a) => row.appendChild(card(a.poster, a.name, tag, () => openAr(a.id))));
      });
      return row;
    };
    const eps = mk('div', 'dz-row');
    cards.forEach((c) => eps.appendChild(card(c.querySelector('img').src, c.dataset.q, 'الحلقة ' + c.dataset.ep, () => c.click())));
    const list = (q) => window.api.ar.list(q).then((r) => { r.forEach((m) => arCache.set(m.id, m)); return r; });
    const full = (type) => () => { AF.sec = 'latest'; AF.genre = ''; AF.type = type; loadCatalog(); };

    const acts = mk('div', 'nx-btns'), mine = mk('button', 'nx-s', '<i>＋</i>قائمتي'), play = mk('button', 'nx-play', '▶ تشغيل'), info = mk('button', 'nx-s', '<i>ⓘ</i>معلومات');
    mine.onclick = () => document.getElementById('nFav').click(); play.onclick = () => ban.click();
    info.onclick = async () => {
      const r = await window.api.ar.search(title.textContent).catch(() => []);
      if (r && r[0]) { arCache.set(r[0].id, r[0]); openAr(r[0].id); } else ban.click();
    };
    acts.append(mine, play, info);
    const tabs = mk('div', 'nx-tabs');
    [['مسلسلات', () => full('SERIES')()], ['أفلام', () => full('MOVIE')()], ['التصنيفات ▾', () => window.waGenres()]].forEach(([t, fn]) => { const x = mk('button', '', t); x.onclick = fn; tabs.appendChild(x); });
    const top = remote('pop', () => list({ filterType: 'SORT', filterData: 'POPULARITY', type: 'SERIES', limit: 10, from: 0 }), 'مسلسل'); top.classList.add('nx-top');

    eps.classList.add('nx-eps');
    box.append(tabs, ban, acts,
      head('الأكثر شعبية', () => go('POPULARITY')), top,
      head('أضيف حديثًا', () => go('EPS')), eps,
      head('مدبلج', () => go('DUBBED')), remote('dub', () => dubbedList(), 'مدبلج'),
      head('أفلام أنمي', full('MOVIE')), remote('mov', () => list({ type: 'MOVIE', limit: 10, from: 0 }), 'فيلم'),
      head('مسلسلات أنمي', full('SERIES')), remote('ser', () => list({ latest: true, limit: 10, from: 0 }), 'مسلسل'),
      head('التصنيفات', () => window.waGenres()), chans);
    grid.before(box);
  }
  let t;
  new MutationObserver((muts) => {
    if (muts.every((m) => m.target.closest?.('#dz'))) return;
    clearTimeout(t); t = setTimeout(home, 150);
  }).observe(view, { childList: true, subtree: true, attributes: true, attributeFilter: ['src'] });
  t = setTimeout(home, 150); // القائمة المخبأة تترسم قبل المراقب
})();
/* الهيرو كيخفاف كي تنزل */
document.getElementById('view').addEventListener('scroll', (e) => {
  const b = document.querySelector('.dz-ban');
  if (b) b.style.opacity = Math.max(0, 1 - e.target.scrollTop / 320);
}, { passive: true });
/* سحب الصفوف بالماوس (بالصبع خدام من المتصفح) */
document.addEventListener('pointerdown', (e) => {
  const r = e.pointerType === 'mouse' && e.target.closest('.dz-row');
  if (!r) return;
  const x = e.clientX, s = r.scrollLeft;
  const move = (m) => { r.scrollLeft = s - (m.clientX - x); };
  const up = (u) => {
    removeEventListener('pointermove', move); removeEventListener('pointerup', up);
    if (Math.abs(u.clientX - x) > 5) r.addEventListener('click', (c) => c.stopPropagation(), { capture: true, once: true });
  };
  addEventListener('pointermove', move); addEventListener('pointerup', up);
});
/* الهيرو كيبدل الأنمي بوحدو كل 4 ثواني */
let dzIdx = 0;
setInterval(() => {
  const ban = document.querySelector('.dz-ban');
  const cards = [...document.querySelectorAll('#agrid .ecard')].slice(0, 6);
  if (!ban || cards.length < 2 || document.hidden || document.getElementById('pl')) return;
  const c = cards[++dzIdx % cards.length], img = ban.querySelector('img'), src = c.querySelector('img').src;
  const pre = new Image();
  pre.onload = () => {
    img.style.opacity = 0;
    setTimeout(() => {
      img.src = src; ban.querySelector('b').textContent = c.dataset.q; ban.onclick = () => c.click(); img.style.opacity = 1;
    }, 350);
  };
  pre.src = src;
}, 4000);
