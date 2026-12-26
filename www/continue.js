/* أكمل المشاهدة: مربعات فيها فيديو متحرك + رقم الحلقة + اسم الأنمي */
(() => {
  const list = () => store.get('cw', []);
  let now = null, resume = null;

  const save = (x) => {
    const old = list().find(c => c.id === x.id);
    const keep = old && old.ep === x.ep ? old : {};
    store.set('cw', [{ ...keep, ...x }, ...list().filter(c => c.id !== x.id)].slice(0, 40));
  };

  window.waPlayCw = (c) => { resume = c.t ? { id: c.id, ep: c.ep, t: c.t } : null; c.type && c.type !== 'ar' ? openMeta(c.type, c.id) : openAr(c.id, c.ep); };

  // فاش نضغط على حلقة
  document.addEventListener('click', (e) => {
    const b = e.target.closest('#view .eps button:not(.miss)'); if (!b) return;
    setTimeout(() => {
      const h = store.get('hist', [])[0]; if (!h) return;
      const ep = (b.textContent.match(/\d+(\.\d+)?/) || [''])[0];
      now = { id: h.id, name: h.name, poster: h.poster, ep };
      if (resume && (resume.id !== now.id || resume.ep !== ep)) resume = null;
      save({ ...now, n: ((list().find(c => c.id === now.id) || {}).n || 0) + 1 });
    }, 0);
  });

  // نحفظو الوقت والرابط من المشغّل
  let last = 0;
  document.addEventListener('timeupdate', (e) => {
    const v = e.target, pl = v.closest && v.closest('#pl'); if (!pl || !now) return;
    if (resume && v.duration) { v.currentTime = resume.t; resume = null; return; }
    if (Date.now() - last < 4000 || v.currentTime < 5) return; last = Date.now();
    const src = (pl._hls && pl._hls.url) || v.currentSrc;
    save({ ...now, t: v.currentTime, d: v.duration || 0, src: /^blob:/.test(src) ? '' : src });
  }, true);

  const io = new IntersectionObserver(es => es.forEach(({ target: v, isIntersecting }) => {
    if (isIntersecting) v.play().catch(() => {}); else v.pause();
  }), { threshold: .4 });

  function video(card, c) {
    const v = document.createElement('video');
    v.muted = true; v.playsInline = true; v.preload = 'metadata';
    const start = c.t || 0;
    v.onloadedmetadata = () => { v.currentTime = start; };
    v.ontimeupdate = () => { if (v.currentTime > start + 8) v.currentTime = start; };   // لقطة 8 ثواني تتعاود
    v.onplaying = () => card.classList.add('live');
    v.onerror = () => { if (v._hls) v._hls.destroy(); v.remove(); };                    // الرابط مات → تبقى الصورة
    if (/\.m3u8/i.test(c.src) && window.Hls && Hls.isSupported()) {
      v._hls = new Hls({ startPosition: start, maxBufferLength: 10 }); v._hls.loadSource(c.src); v._hls.attachMedia(v);
    } else v.src = c.src;
    card.querySelector('.cwi').before(v); io.observe(v);
  }

  function render() {
    const page = view.querySelector('.page');
    const items = store.get('hist', []).map(h => ({ ...h, ...list().find(c => c.id === h.id) }));
    if (!page || view.querySelector('#cw') || !items.length || !$('#nHist').classList.contains('on')) return;
    const box = document.createElement('div'); box.id = 'cw';
    box.innerHTML = `<h3>أكمل المشاهدة</h3><div class="cwr">${items.map((c, i) => `<button class="cwc" data-i="${i}">
      <img src="${esc(c.poster)}" alt=""><span class="cwi"><b>${esc(c.name)}</b><small>${c.ep ? 'الحلقة ' + esc(c.ep) : ''}</small></span>
      <i style="width:${c.d ? Math.min(100, c.t / c.d * 100) : 0}%"></i></button>`).join('')}</div>`;
    page.replaceChildren(box);
    box.querySelectorAll('.cwc').forEach(card => {
      const c = items[card.dataset.i];
      card.onclick = () => { resume = c.t ? { id: c.id, ep: c.ep, t: c.t } : null; c.type && c.type !== 'ar' ? openMeta(c.type, c.id) : openAr(c.id, c.ep); };
    });
  }
  new MutationObserver(render).observe(view, { childList: true, subtree: true });
  render();
})();
