/* التنزيلات: أيقونة التحميل بجانب كل خادم + صفحة «التنزيلات» */
(() => {
  const plugin = () => window.Capacitor?.isNativePlatform?.() && window.Capacitor.Plugins?.Downloads;
  const call = (m, o) => {
    const p = plugin();
    return p ? p[m](o || {}) : Promise.reject(new Error('التحميل متاح في تطبيق أندرويد فقط'));
  };
  const svg = (d) => '<svg class="i" viewBox="0 0 24 24"><path d="' + d + '"/></svg>';
  const ICON = svg('M12 3v12M7 10l5 5 5-5M4 21h16');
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
      await call('start', { url: r.url, headers: r.headers || {}, title, hls: !!r.hls || /\.m3u8/i.test(r.url) });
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
    p.remove(); clearInterval(timer); return true;
  };
  const mb = (n) => (n > 0 ? (n / 1048576).toFixed(1) + ' م.ب' : '');

  async function render(list) {
    let items;
    try { items = (await call('list')).items; }
    catch (err) { list.textContent = err.message; return; }
    list.textContent = items.length ? '' : 'لا توجد تنزيلات بعد.';
    items.forEach((x) => {
      const c = document.createElement('div'); c.className = 'dlc';
      const t = document.createElement('b'); t.textContent = x.title;
      const s = document.createElement('small');
      s.textContent = x.status === 'done' ? 'اكتمل ' + mb(x.size)
        : x.status === 'failed' ? 'فشل التحميل' + (x.error ? ': ' + x.error : '')
        : 'جارٍ التحميل ' + x.progress + '%';
      const bar = document.createElement('i'); bar.style.setProperty('--p', x.progress + '%');
      const acts = document.createElement('div');
      const act = (label, fn) => {
        const b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.onclick = fn; acts.append(b);
      };
      if (x.status === 'done') act('تشغيل', () => call('play', { id: x.id }).catch((err) => toast(err.message)));
      act(x.status === 'running' ? 'إلغاء' : 'حذف', async () => { await call('remove', { id: x.id }); render(list); });
      c.append(t, s, bar, acts); list.append(c);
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
    if (close()) return true;
    const st = document.getElementById('stp');
    if (st) { st.remove(); return true; }
    return prev ? prev() : false;
  };
})();
