/* مشغل بأسلوب Netflix: يعيد ترتيب أزرار المشغل الحالي ويضيف السرعة والقفل وتخطي المقدمة والنقر المزدوج */
(function () {
  const svg = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
  const SPEEDS = [1, 1.25, 1.5, 2, 0.75];

  function build() {
    const pl = document.getElementById('pl'); if (!pl || pl.dataset.np) return;
    pl.dataset.np = '1';
    // مشغل الخوادم المضمّنة (iframe): نفتحه بالشاشة كاملة فقط
    if (!pl.querySelector('#pb')) {
      const fs = pl.querySelector('#pfs');
      if (document.body.classList.contains('wa-fs')) pl.classList.add('wa-fs'); else if (fs) fs.click();
      return;
    }
    const q = (s) => pl.querySelector(s), box = q('.pbox'), v = q('video');
    const btn = (cls, html) => { const b = document.createElement('button'); b.type = 'button'; b.className = cls; b.innerHTML = html; return b; };

    q('#pb').innerHTML = svg('M19 12H5M11 6l-6 6 6 6');
    const row = document.createElement('div'); row.className = 'nprow'; row.dir = 'rtl';
    const speed = btn('', svg('M12 14l4-4M4 18a9 9 0 1 1 16 0') + '<span>السرعة 1x</span>');
    const lock = btn('', svg('M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3') + '<span>قفل</span>');
    q('#peb').innerHTML += '<span>الحلقات</span>';
    q('#pn').innerHTML += '<span>الحلقة التالية</span>';
    row.append(speed, lock, q('#peb'), q('#pn'));
    const intro = btn('npintro', 'تخطي المقدمة'), unlock = btn('nplock', 'فتح القفل');
    intro.hidden = true;
    box.append(row, intro, unlock);

    let timer, tapTimer, lastTap = 0;
    const show = () => {
      pl.classList.remove('np-hide'); clearTimeout(timer);
      timer = setTimeout(() => {
        if (!v.paused && !q('.smenu.show') && !q('.pepl')) pl.classList.add('np-hide'); else show();
      }, 3500);
    };
    pl.onmousemove = null;
    pl.addEventListener('click', (e) => { if (e.target !== v) show(); });
    q('#ps').addEventListener('input', show);
    v.addEventListener('pause', show);

    // نقرة: إظهار/إخفاء الأزرار. نقرتان على الجانب: 10 ثوان
    v.onclick = (e) => {
      const now = Date.now(), side = e.clientX / window.innerWidth;
      if (now - lastTap < 300 && !pl.classList.contains('np-lock') && (side < 0.4 || side > 0.6)) {
        clearTimeout(tapTimer); q(side < 0.5 ? '#p15b' : '#p15f').click(); lastTap = now; return;
      }
      lastTap = now;
      tapTimer = setTimeout(() => {
        if (pl.classList.contains('np-hide')) show(); else { clearTimeout(timer); pl.classList.add('np-hide'); }
      }, 300);
    };

    let si = 0;
    speed.onclick = () => {
      si = (si + 1) % SPEEDS.length;
      v.defaultPlaybackRate = v.playbackRate = SPEEDS[si];
      speed.querySelector('span').textContent = 'السرعة ' + SPEEDS[si] + 'x';
    };
    lock.onclick = () => pl.classList.add('np-lock');
    unlock.onclick = () => { pl.classList.remove('np-lock'); show(); };
    intro.onclick = () => { v.currentTime += 85; intro.hidden = true; };
    v.addEventListener('timeupdate', () => { intro.hidden = !(v.currentTime > 5 && v.currentTime < 180 && v.duration > 600); });

    // ملء الشاشة أفقياً مباشرة
    if (document.body.classList.contains('wa-fs')) pl.classList.add('wa-fs'); else q('#pfs').click();
    show();
  }
  new MutationObserver(build).observe(document.body, { childList: true });
})();
