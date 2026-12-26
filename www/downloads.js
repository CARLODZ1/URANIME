/* التنزيلات: أيقونة التحميل بجانب كل خادم + صفحة «التنزيلات» */
(() => {
  const plugin = () => window.Capacitor?.isNativePlatform?.() && window.Capacitor.Plugins?.Downloads;
  const call = (m, o) => {
    const p = plugin();
    return p ? p[m](o || {}) : Promise.reject(new Error('التحميل متاح في تطبيق أندرويد فقط'));
  };
  const svg = (d) => '<svg class="i" viewBox="0 0 24 24"><path d="' + d + '"/></svg>';
  const ICON = svg('M12 3v13M6 10l6 6 6-6M4 21h16');
  window.waDlIcon = ICON;

  /* استخراج الرابط المباشر للفيديو */
  async function direct(b) {
    let u = b.dl || b.u;
    if (/mediafire\.com\/(file|view)/i.test(u)) u = await window.api.ar.direct(u);
    if (!u) return null;
    if (b.dl || /\.(mp4|mkv|m3u8)(\?|$)/i.test(u) || /download\d*\.mediafire/i.test(u)) return { url: u, headers: {} };
    return window.waResolve(u, b.t);
  }

  document.addEventListener('click', async (e) => {
    const d = e.target.closest?.('.dlb');
    if (!d || d.classList.contains('busy')) return;
    const b = (window.waStreamBtns || [])[d.dataset.i];
    if (!b) return;
    const title = [document.querySelector('#svp small')?.textContent || document.querySelector('.hero h2, .hero h1, .sec h2')?.textContent,
      'الحلقة ' + (document.querySelector('#svp header span')?.textContent || '')].join(' - ').trim();
    d.classList.add('busy');
    try {
      const r = await direct(b);
      if (!r?.url) throw new Error('لا يمكن التحميل من هذا الخادم، جرّب خادماً آخر');
      const m = [...arCache.values()].find((x) => x.name && title.startsWith(x.name));   // نحفظ البوستر مع التنزيل
      const poster = document.querySelector('#view .hero img.dp')?.src || m?.poster || '';
      if (m?.poster) store.set('dlPosters', { ...store.get('dlPosters', {}), [title]: m.poster });
      await call('start', { url: r.url, headers: r.headers || {}, title, poster, hls: !!r.hls || /\.m3u8/i.test(r.url) });
      toast('بدأ التحميل، تابعه في «التنزيلات»');
    } catch (err) {
      toast(err.message || 'تعذّر التحميل');
    }
    d.classList.remove('busy');
  });

  let timer = null;
  const close = () => {
    const p = document.getElementById('dlp');
    if (!p) return false;
    holding = false; p.remove(); clearInterval(timer); return true;
  };
  const mb = (n) => (n > 0 ? (n / 1048576).toFixed(1) + ' م.ب' : '');

  /* قائمة الضغط المطول: معلومات / مشاركة / حذف */
  let holding = false;
  const closeMenu = () => { const m = document.getElementById('dlm'); if (!m) return false; m.remove(); return true; };
  function menu(x, list) {
    closeMenu();
    const bg = document.createElement('div'); bg.id = 'dlm';
    const box = document.createElement('div'); box.setAttribute('role', 'dialog');
    const head = document.createElement('b'); head.textContent = x.title; box.append(head);
    const item = (label, d, fn) => {
      const b = document.createElement('button'); b.type = 'button'; b.innerHTML = svg(d);
      const t = document.createElement('span'); t.textContent = label; b.append(t); b.onclick = fn; box.append(b);
    };
    item('معلومات', 'M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18M12 11v6M12 7.5v.01', () => {
      const info = document.createElement('p');
      const date = new Date(Number(x.id)).toLocaleDateString('ar-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' });
      info.textContent = 'الحجم: ' + (mb(x.size) || 'غير معروف') + '\nتاريخ التحميل: ' + date + '\nالصيغة: ' + String(x.file || '').split('.').pop().toUpperCase();
      box.querySelector('p')?.remove(); box.append(info);
    });
    item('مشاركة', 'M18 8a3 3 0 1 0-3-3a3 3 0 0 0 3 3M6 15a3 3 0 1 0 0-6a3 3 0 0 0 0 6M18 22a3 3 0 1 0 0-6a3 3 0 0 0 0 6M8.6 13.5l6.8 4M15.4 6.5l-6.8 4', async () => {
      closeMenu();
      const text = x.title + '\nشاهده على تطبيق ANIPLUS+\nإنستغرام المطور: https://www.instagram.com/azzou_ben1';
      try {
        const N = window.Capacitor?.Plugins?.Notify;
        if (N) await N.share({ text, image: store.get('dlPosters', {})[x.title] || '' });
        else await navigator.share({ text });
      } catch {}
    });
    item('حذف', 'M4 7h16M9 7V4h6v3M7 7l1 13h8l1-13', async () => { closeMenu(); await call('remove', { id: x.id }); render(list); });
    bg.onclick = (e) => { if (e.target === bg) closeMenu(); };
    bg.append(box); document.getElementById('dlp').append(bg);
  }
  function hold(el, x, list) {
    let t = null, sx = 0, sy = 0;
    const stop = () => { clearTimeout(t); holding = false; };
    el.onpointerdown = (e) => { sx = e.clientX; sy = e.clientY; holding = true; t = setTimeout(() => { holding = false; menu(x, list); }, 500); };
    el.onpointermove = (e) => { if (Math.hypot(e.clientX - sx, e.clientY - sy) > 10) stop(); };
    el.onpointerup = el.onpointercancel = el.onpointerleave = stop;
    el.oncontextmenu = (e) => e.preventDefault();
  }

  async function render(list) {
    if (holding) return; // ما نعاودوش رسم القائمة وسط الضغطة
    let items;
    try { items = (await call('list')).items; }
    catch (err) { list.textContent = err.message; return; }
    if (holding) return;
    list.textContent = items.length ? '' : 'لا توجد تنزيلات بعد.';
    const posters = store.get('dlPosters', {});
    items.forEach((x) => {
      const c = document.createElement('div'); c.className = 'dlr';
      const th = document.createElement('span'); th.className = 'dlth';
      const im = document.createElement('img'); im.alt = ''; im.onerror = () => { im.onerror = null; im.src = 'assets/loader.png'; };
      im.src = x.poster || posters[x.title] || 'assets/loader.png'; th.append(im);
      if (x.status === 'running') { const bar = document.createElement('i'); bar.style.width = x.progress + '%'; th.append(bar); }
      const info = document.createElement('div');
      const t = document.createElement('b'); t.textContent = x.title;
      const s = document.createElement('small');
      s.textContent = x.status === 'done' ? mb(x.size)
        : x.status === 'failed' ? 'فشل التحميل' + (x.error ? ': ' + x.error : '')
        : 'جارٍ التحميل ' + x.progress + '%';
      info.append(t, s);
      info.className = 'dlinf';
      hold(info, x, list);
      const btn = (cls, label, html, fn) => {
        const b = document.createElement('button'); b.type = 'button'; b.className = cls; b.setAttribute('aria-label', label); b.innerHTML = html; b.onclick = fn; return b;
      };
      c.append(th, info);
      // زر الإلغاء يبقى غير للتحميل الجاري؛ الحذف من قائمة الضغط المطول
      if (x.status === 'running') c.append(btn('dlx', 'إلغاء', svg('M6 6l12 12M18 6L6 18'),
        async () => { await call('remove', { id: x.id }); render(list); }));
      if (x.status === 'done') c.append(btn('dlplay', 'تشغيل', '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10.5"/><path d="M9.5 7.5l7 4.5-7 4.5z"/></svg>',
        () => call('play', { id: x.id }).catch((err) => toast(err.message))));
      list.append(c);
    });
  }

  window.waOpenDownloads = () => {
    close();
    const p = document.createElement('div'); p.id = 'dlp'; p.dir = 'rtl';
    p.innerHTML = '<header class="dlh"><button type="button" aria-label="رجوع">' + svg('M9 5l7 7-7 7') + '</button><h2>التنزيلات</h2></header><div class="dll"></div>';
    p.querySelector('button').onclick = close;
    document.body.append(p);
    const list = p.querySelector('.dll');
    render(list);
    timer = setInterval(() => render(list), 1500);
  };

  // زر الرجوع في أندرويد: التنزيلات ثم الإعدادات ثم بقية النوافذ
  const prev = window.waCloseServers;
  window.waCloseServers = () => {
    if (closeMenu()) return true;
    if (close()) return true;
    const st = document.getElementById('stp');
    if (st) { st.remove(); return true; }
    return prev ? prev() : false;
  };
})();
