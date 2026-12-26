/* الضغط على حلقة → صفحة سيرفرات كاملة. كنحوّلو #out لداخلها بلا ما نبدلو renderer.js */
(function () {
  let page = null, home = null;
  const close = () => {
    if (!page) return;
    const out = page.querySelector('#out');
    document.querySelectorAll('.eps button.on').forEach((b) => b.classList.remove('on'));
    out.innerHTML = '';
    if (home && home.isConnected) home.after(out);
    home && home.remove(); page.remove(); page = home = null;
  };
  window.waCloseServers = () => (page ? (close(), true) : false);

  document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('#view .eps button');
    const out = document.querySelector('#view #out');
    if (!b || page || !out) return;
    const title = (document.querySelector('.hero h2, .hero h1') || {}).textContent || '';
    page = document.createElement('div'); page.id = 'svp';
    page.innerHTML = '<header><button type="button" aria-label="إغلاق">✕</button><b>الخوادم · الحلقة <span></span><small></small></b></header>';
    page.querySelector('span').textContent = b.textContent.trim();
    page.querySelector('small').textContent = title.trim();
    page.querySelector('button').onclick = close;
    home = document.createComment('out'); out.before(home);
    page.appendChild(out); document.body.appendChild(page);
  }, true);

  // صورة الكروت = بوستر الأنمي
  new MutationObserver(() => {
    const view = document.querySelector('#view'), eps = view && view.querySelector('.eps:not([data-img])');
    if (!eps) return;
    const img = view.querySelector('.hero img.dp'), hero = view.querySelector('.hero');
    const v = img ? `url("${img.src}")` : hero && hero.style.backgroundImage;
    if (v) eps.style.setProperty('--epimg', v);
    eps.dataset.img = '1';
  }).observe(document.body, { childList: true, subtree: true });
})();

/* زر الرجوع فـ صفحة التفاصيل (الهيدر مخبي تما) */
(function () {
  const b = document.createElement('button');
  b.id = 'dback'; b.type = 'button'; b.textContent = '→'; b.setAttribute('aria-label', 'رجوع');
  b.onclick = () => { const w = document.querySelector('#wBack'); if (w && !w.disabled) w.click(); else document.querySelector('#nHome')?.click(); };
  document.body.appendChild(b);
})();

/* ترتيب صفحة التفاصيل: البوستر حداه القصة (نسخة من #desc، وتتبدل معاه) */
(function () {
  const layout = () => {
    const view = document.querySelector('#view'), dp = view && view.querySelector('.hero img.dp');
    if (!dp) return;
    if (!dp.closest('.drow')) {
      const body = dp.nextElementSibling, acts = body && body.querySelector('.acts'), chars = body && body.querySelector('.chars');
      if (!acts) return;
      body.classList.add('dbody');
      const row = document.createElement('div'), info = document.createElement('div'), story = document.createElement('p');
      row.className = 'drow'; info.className = 'dinfo'; story.className = 'story';
      while (body.firstChild && body.firstChild !== acts) info.appendChild(body.firstChild);
      story.onclick = () => story.classList.toggle('open');
      const meta = body.querySelector('.hmeta'); if (meta) info.appendChild(meta);   // التقييم فوق القصة
      info.appendChild(story); row.append(dp, info); body.prepend(row);
      view.scrollTop = 0; window.scrollTo(0, 0);
      if (chars) { const h = document.createElement('div'); h.className = 'dh'; h.textContent = 'الشخصيات'; chars.before(h); }
    }
    const story = view.querySelector('.story'), desc = view.querySelector('#desc');
    if (story && desc && story.textContent !== desc.textContent) story.textContent = desc.textContent;
  };
  new MutationObserver(layout).observe(document.body, { childList: true, subtree: true, characterData: true });
})();

/* حالة زر المفضلة (أيقونة) */
new MutationObserver(() => {
  const w = document.querySelector('#view .hero #watch'), f = document.querySelector('#view .hero #fav');
  if (w && !w.title) { w.title = 'شاهد الآن'; w.setAttribute('aria-label', 'شاهد الآن'); }
  if (!f) return;
  const on = f.textContent.includes('في المفضلة');
  f.classList.toggle('isfav', on);
  f.setAttribute('aria-label', on ? 'في المفضلة' : 'أضف للمفضلة');
}).observe(document.body, { childList: true, subtree: true });

/* صفحة الحلقات: كتفتح من الأيقونة الزرقاء */
(function () {
  const sec = () => document.querySelector('#view .hero img.dp') && document.querySelector('#view .sec');
  const closeEps = () => { const s = document.querySelector('#view .sec.open'); if (!s) return false; s.classList.remove('open'); return true; };
  const closeSheet = window.waCloseServers;
  window.waCloseServers = () => closeSheet() || closeEps();   // زر الرجوع ديال Android: النافذة ثم صفحة الحلقات
  document.addEventListener('click', (e) => {
    if (!e.target.closest) return;
    if (e.target.id === 'svp') return void closeSheet();      // ضغطة برا النافذة
    if (!e.target.closest('#view .hero #watch')) return;
    const s = sec(); if (!s) return;
    e.stopPropagation(); e.preventDefault();
    if (!s.querySelector('.eh')) {
      const h = document.createElement('div'); h.className = 'eh';
      h.innerHTML = '<button type="button" aria-label="رجوع">→</button><img alt=""><b></b>';
      h.querySelector('img').src = document.querySelector('#view .hero img.dp').src;
      h.querySelector('b').textContent = (document.querySelector('#view .dinfo h1, #view .dinfo h2') || {}).textContent || '';
      h.querySelector('button').onclick = closeEps;
      s.prepend(h);
    }
    s.classList.add('open'); s.scrollTop = 0;
  }, true);
})();

/* ظل ورا زر الرجوع ملي كتنزل الصفحة */
document.querySelector('#view')?.addEventListener('scroll', (e) => document.body.classList.toggle('dsc', e.target.scrollTop > 30), { passive: true });
