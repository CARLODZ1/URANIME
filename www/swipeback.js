/* الرجوع بالسحب من جانب الشاشة (بحال هواوي): فقاعة كتخرج من الحافة */
(function () {
  const EDGE = 24, NEED = 70, H = 220;
  const el = document.createElement('div'); el.id = 'swb'; el.setAttribute('aria-hidden', 'true');
  el.innerHTML = `<svg width="40" height="${H}" viewBox="0 0 40 ${H}"><path class="b"/><path class="a" d="M0 -7L-6 0L0 7"/></svg>`;
  document.body.appendChild(el);
  const bub = el.querySelector('.b'), arr = el.querySelector('.a');
  let t = null;   // اللمسة الحالية
  const draw = (w) => {
    const m = H / 2;
    bub.setAttribute('d', `M0 0C0 ${m * .45} ${w} ${m * .6} ${w} ${m}C${w} ${m * 1.4} 0 ${m * 1.55} 0 ${H}Z`);
    arr.setAttribute('transform', `translate(${w / 2 + 3} ${m}) scale(${t.side} 1)`);
  };
  const end = (go) => {
    if (!t) return;
    const ok = go && t.on && t.dx >= NEED; t = null;
    el.classList.remove('on', 'ready');
    if (ok) window.waBack && window.waBack();
  };
  addEventListener('touchstart', (e) => {
    if (e.touches.length !== 1) return end(false);
    const { clientX: x, clientY: y } = e.touches[0];
    const side = x <= EDGE ? 1 : x >= innerWidth - EDGE ? -1 : 0;
    t = side ? { x, y, side, dx: 0, on: false } : null;
  }, { passive: true, capture: true });
  addEventListener('touchmove', (e) => {
    if (!t) return;
    const p = e.touches[0], dx = (p.clientX - t.x) * t.side, dy = Math.abs(p.clientY - t.y);
    if (!t.on) {
      if (dy > 12 && dy > dx) return void (t = null);   // سكرول عمودي
      if (dx < 10) return;
      t.on = true;
      el.classList.toggle('r', t.side < 0); el.classList.add('on');
      el.style.top = Math.max(0, Math.min(innerHeight - H, t.y - H / 2)) + 'px';
    }
    e.preventDefault(); e.stopPropagation();
    t.dx = dx;
    draw(Math.max(0, Math.min(34, dx * .4)));
    el.classList.toggle('ready', dx >= NEED);
  }, { passive: false, capture: true });
  addEventListener('touchend', () => end(true), true);
  addEventListener('touchcancel', () => end(false), true);
})();
