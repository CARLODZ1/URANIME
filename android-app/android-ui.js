// واجهة anispeed للهاتف (تتحمّل بعد renderer.js)
(() => {
  const d = document, q = (s) => d.querySelector(s);
  const el = (tag, id, html = '') => { const e = d.createElement(tag); e.id = id; e.innerHTML = html; return e; };
  const ic = (p) => `<svg class="uic" viewBox="0 0 24 24">${p}</svg>`;
  d.body.insertAdjacentHTML('beforeend', '<svg width="0" height="0" style="position:absolute"><linearGradient id="ug" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#a855f7"/><stop offset="1" stop-color="#5b63ff"/></linearGradient></svg>');
  const esc_ = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const sp = el('div', 'usplash'); d.body.appendChild(sp);
  // انترو: الفتاة تضرب اللوغو، ومبعد تتحيد كي يبانو الأنميات (وإلا من بعد 15 ثانية)
  sp.innerHTML = '<div class="ustage">' + [1, 2, 3, 4].map((n) => `<img src="assets/intro${n}.webp" alt="">`).join('') + '</div><img class="uword" src="assets/wordmark-color.png" alt="ANISPEED"><p class="uwait" dir="rtl">انتظر قليلاً من فضلك</p>';
  const stage = sp.querySelector('.ustage'), frames = [...stage.children];
  const show = (n) => frames.forEach((f, i) => f.classList.toggle('on', i === n));
  const hit = (power) => stage.animate([{ transform: 'none' }, { transform: `translateY(${power}px) rotate(1.5deg)` }, { transform: `translateY(${-power / 2}px) rotate(-1deg)` }, { transform: 'none' }], { duration: 240, easing: 'ease-out' });
  // [الصورة، المدة بالميلي ثانية، قوة الضربة]
  const steps = [[0, 320], [1, 200], [2, 320, 8], [1, 160], [0, 300], [1, 130], [3, 900, 16]];
  let born = Date.now(), timer;
  const kick = (k) => {
    const [n, ms, power] = steps[k % steps.length];
    show(n); if (power) hit(power);
    if (k === steps.length - 1) sp.classList.add('named');
    timer = setTimeout(() => kick(k + 1), ms);
  };
  show(0);
  Promise.allSettled(frames.map((f) => f.decode())).then(() => {
    born = Date.now();
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) sp.classList.add('named'); else kick(0);
  });
  const wait = setInterval(() => {
    const ready = d.querySelector('#view .card') && Date.now() - born > 2800;
    if (!ready && Date.now() - born < 15000) return;
    clearInterval(wait); sp.style.opacity = 0; setTimeout(() => { clearTimeout(timer); sp.remove(); }, 400);
  }, 150);

  const top = (label, path, fn) => { const b = el('button', ''); b.className = 'uib'; b.title = label; b.innerHTML = ic(path); b.onclick = fn; q('header').appendChild(b); };

  const nav = el('nav', 'unav');
  [['الرئيسية', '<path d="M3 3h8v8H3zM13 3h8v5h-8zM13 10h8v11h-8zM3 13h8v8H3z"/>', '#nHome'], ['البحث', '<path fill-rule="evenodd" d="M9.500 4a7 7 0 0 1 5.6 11.200l5.900 5.900-1.400 1.400-5.900-5.900A7 7 0 1 1 9.500 4zm0 2.500a4.500 4.500 0 1 0 0 9 4.500 4.500 0 0 0 0-9zM19 1l1.200 3.300L23.500 5.500l-3.300 1.200L19 10l-1.200-3.300-3.300-1.2 3.3-1.200z"/>', '#qb'], ['المكتبة', '<path d="M6 2h12v2.500H6zM4 6h16v2.500H4zM2 10h20v12H2zM10 12.800v6.400l5.500-3.200z" fill-rule="evenodd"/>', '#nFav'], ['الإعدادات', '<path d="M3 5h8v2H3zM17 5h4v2h-4zM12 3h4v6h-4zM3 11h3v2H3zM12 11h9v2h-9zM7 9h4v6H7zM3 17h10v2H3zM19 17h2v2h-2zM14 15h4v6h-4z"/>', '#set']].forEach(([n, p, target], i) => {
    const b = d.createElement('button'); b.innerHTML = ic(p) + n; if (!i) b.className = 'on';
    b.onclick = () => { if (target !== '#qb') closeSearch(); libTab = 0; q('#ucont')?.remove(); [...nav.children].forEach((x) => x.classList.toggle('on', x === b)); if (target === '#set') showSettings(); else q(target).click(); };
    nav.appendChild(b);
  });
  d.body.appendChild(nav);
  const lib = el('div', 'ulib'); lib.hidden = true; d.body.appendChild(lib);   // المفضلة / السجل / التحميلات
  [['المفضلة', '#nFav'], ['السجل', '#nHist'], ['التحميلات', '#nDl']].forEach(([n, t]) => { const b = d.createElement('button'); b.textContent = n; b.onclick = () => { libTab = [...lib.children].indexOf(b); q('#ucont')?.remove(); q(t).click(); }; lib.appendChild(b); });
  nav.addEventListener('click', () => (lib.hidden = !nav.children[2].classList.contains('on')));

  let libTab = 0;
  const cont = () => {   // أكمل المشاهدة، من السجل
    const inLib = nav.children[2].classList.contains('on') && libTab === 0;
    if (!inLib || q('#ucont') || q('#view .hero, #view .appcard, #view #out, #view .ldw')) return;
    const h = store.get('hist', []).slice(0, 8); if (!h.length) return;
    const box = el('div', 'ucont', '<h3>أكمل المشاهدة</h3><div class="t">' + h.map((m, i) => `<button data-i="${i}"><img src="${esc_(m.poster)}" alt=""><p>${esc_(m.name)}</p></button>`).join('') + '</div>');
    box.querySelectorAll('button').forEach((b) => (b.onclick = () => { const m = h[b.dataset.i]; openMeta(m.type, m.id); }));
    q('#view').prepend(box);
  };

  const search = () => {   // عمليات البحث الأخيرة + اقتراحات
    const sm = q('#sm'); if (!sm || q('#usr')) return;
    const inp = q('#smq'), recent = store.get('asq', []);
    const list = (AF.list || []).filter((m) => m.poster).slice(0, 5);
    const box = el('div', 'usr', (recent.length ? '<h3>بحثت مؤخراً</h3>' + recent.map((t) => `<button data-q="${esc_(t)}">↺ ${esc_(t)}</button>`).join('') : '')
      + (list.length ? '<h3>آخر الإضافات</h3>' + list.map((m, i) => `<button data-id="${esc_(m.id)}"><b>${i + 1}</b><img src="${esc_(m.poster)}" alt=""><span dir="auto">${esc_(m.name)}</span></button>`).join('') : ''));
    box.querySelectorAll('[data-q]').forEach((b) => (b.onclick = () => { inp.value = b.dataset.q; inp.dispatchEvent(new Event('input')); }));
    box.querySelectorAll('[data-id]').forEach((b) => (b.onclick = () => { closeSearch(); openMeta('ar', b.dataset.id); }));
    q('.smbox').prepend(el('h2', 'utitle', 'البحث'));
    box.insertAdjacentHTML('beforeend', '<h3>تصفح حسب النوع</h3><div class="ugen">' + AR_GENRES.map(([n]) => `<button type="button" data-g="${esc_(n)}">${esc_(n)}</button>`).join('') + '</div>');
    box.querySelectorAll('[data-g]').forEach((b) => (b.onclick = () => {   // نفس فلترة «أنواع» تاع الرئيسية
      const pick = [...d.querySelectorAll('#uhg button')].find((x) => x.textContent === b.dataset.g);
      if (!pick) return;
      closeSearch(); [...nav.children].forEach((x, i) => x.classList.toggle('on', i === 0)); pick.click();
    }));
    q('.smbox').appendChild(box);
    // فلترة مباشرة: كل حرف تكتبو يبانو الأنميات اللي فيهم (المحمّلين + نتائج المصدر)
    const grid = el('div', 'ugrid'); q('.smbox').appendChild(grid);
    let tick = 0, wait;
    const filter = () => {
      const text = inp.value.trim().toLowerCase(), key = normT(text) || text, now = ++tick;
      clearTimeout(wait);
      if (!text) { grid.innerHTML = ''; return; }
      let extra = [];
      const paint = (final) => {
        const found = dedupe([...(AF.list || []), ...arCache.values(), ...extra].filter((m) => String(m.name).toLowerCase().includes(text) || keysOf(m).some((k) => k.includes(key))), newSeen()).slice(0, 90);
        grid.innerHTML = found.length ? '<div class="grid">' + found.map(arCard).join('') + '</div>' : `<p class="mute">${final ? 'لا توجد نتائج' : 'جارٍ البحث…'}</p>`;
        grid.querySelectorAll('.card').forEach((c) => (c.onclick = () => { save(); closeSearch(); openMeta('ar', c.dataset.id); }));
      };
      paint(false);
      wait = setTimeout(async () => { try { extra = await smSearch(text); } catch {} if (now === tick && q('#sm')) paint(true); }, 300);
    };
    inp.oninput = filter;
    inp.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); save(); inp.blur(); } };
    q('#smx').onclick = () => { inp.value = ''; q('#smx').classList.add('hide'); box.hidden = false; filter(); inp.focus(); };
    inp.addEventListener('input', () => q('#smx').classList.toggle('hide', !inp.value));
    const save = () => { const t = inp.value.trim(); if (t) store.set('asq', [t, ...store.get('asq', []).filter((x) => x !== t)].slice(0, 3)); };
    inp.addEventListener('input', () => (box.hidden = !!inp.value.trim()));
    inp.addEventListener('keydown', (e) => e.key === 'Enter' && save(), true);
    q('#smres').addEventListener('click', save, true);
  };
  const play = () => d.querySelectorAll('#view .hbtn.go:not([data-ic]), #view #watch:not([data-ic])').forEach((b) => {   // أيقونة «شاهد الآن»
    b.dataset.ic = 1; b.setAttribute('aria-label', 'شاهد الآن');
    b.innerHTML = '<svg class="uplay" width="18" height="18" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4l13 8-13 8z"/></svg><span>شاهد الآن</span>';
  });
  const CATS = [['آخر الحلقات', 'latest', 'SERIES'], ['أفلام أنمي', 'latest', 'MOVIE'], ['مسلسلات أنمي', 'POPULARITY', 'SERIES'], ['مدبلج', 'DUB', 'SERIES'], ['أنواع']];
  let tab = 2;   // الرئيسية = مسلسلات أنمي
  let want = 2, wantGenre = '';
  const setCat = (i) => { tab = i; AF.sec = CATS[i][1]; AF.type = CATS[i][2]; AF.genre = ''; };
  setCat(2);
  q('#nHome').onclick = () => { q('#q').value = ''; setCat(want); AF.genre = wantGenre; loadCatalog(); };
  if (q('#agrid')) arMore(true);
  {   // ضغط مطول على «الرئيسية»: قائمة صغيرة
    const home = q('#unav button'), menu = el('div', 'uhm');
    menu.hidden = true; d.body.appendChild(menu);
    let timer, held = false;
    [['آخر الحلقات', 0], ['أفلام أنمي', 1], ['أنمي مدبلج', 3]].forEach(([n, i]) => {
      const b = d.createElement('button'); b.type = 'button'; b.textContent = n;
      b.onclick = () => { menu.hidden = true; want = i; try { home.onclick(); } finally { want = 2; } };
      menu.appendChild(b);
    });
    const main = [...menu.children], gl = el('div', 'uhg');
    gl.hidden = true;
    const kinds = d.createElement('button'); kinds.type = 'button'; kinds.textContent = 'أنواع';
    const view1 = (genres) => { [...main, kinds].forEach((x) => (x.hidden = genres)); gl.hidden = !genres; };
    kinds.onclick = () => view1(true);
    AR_GENRES.forEach(([n, v]) => {
      const b = d.createElement('button'); b.type = 'button'; b.textContent = n;
      b.onclick = () => { menu.hidden = true; wantGenre = v; try { home.onclick(); } finally { wantGenre = ''; } };
      gl.appendChild(b);
    });
    menu.append(kinds, gl);
    const stop = () => clearTimeout(timer);
    home.addEventListener('pointerdown', () => { held = false; stop(); timer = setTimeout(() => { held = true; view1(false); menu.hidden = false; navigator.vibrate?.(20); }, 500); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach((e) => home.addEventListener(e, stop));
    home.addEventListener('contextmenu', (e) => e.preventDefault());
    const tap = home.onclick;
    home.onclick = (e) => { if (e && held) { held = false; return; } menu.hidden = true; tap.call(home, e); };
    d.addEventListener('pointerdown', (e) => { if (!menu.contains(e.target) && !home.contains(e.target)) menu.hidden = true; }, true);
  }
  const chip = (box, text, on, fn) => { const b = d.createElement('button'); b.type = 'button'; b.textContent = text; if (on) b.className = 'on'; b.onclick = () => fn(b); box.appendChild(b); };
  const only = (box, b) => [...box.children].forEach((x) => x.classList.toggle('on', x === b));
  const cats = () => {   // أقسام الرئيسية تحت الهيرو
    const top = q('#view #ftop'); if (!top) return;
    let bar = q('#ucats');
    if (!bar) {
      bar = el('div', 'ucats', '<div class="t"></div><div class="g" hidden></div>');
      const t = bar.firstChild, g = bar.lastChild;
      CATS.forEach(([n, sec, type], i) => chip(t, n, i === tab, (b) => {
        tab = i; only(t, b); g.hidden = !!sec;
        if (sec) { AF.sec = sec; AF.type = type; AF.genre = ''; arMore(true); }
      }));
      AR_GENRES.forEach(([n, v]) => chip(g, n, AF.genre === v, (b) => { only(g, b); AF.genre = v; AF.type = 'SERIES'; arMore(true); }));
      top.before(bar);
    }
    const hero = q('#view .hhero');
    if (hero && hero.nextElementSibling !== bar) hero.after(bar);
  };
  // إعدادات أندرويد بدل إعدادات ويندوز
  const LN = () => window.Capacitor?.Plugins?.LocalNotifications;
  if (window.api) window.api.notify = async ({ title, body }) => {
    if (!LN()) return false;
    await LN().schedule({ notifications: [{ id: Date.now() % 2147483647, title: String(title || 'ANISPEED'), body: String(body || '') }] });
    return true;
  };
  let lock = null;
  const awake = async (on) => {
    try {
      if (on && store.get('awake', true)) lock = await navigator.wakeLock?.request('screen');
      else { await lock?.release(); lock = null; }
    } catch {}
  };
  d.addEventListener('play', () => awake(true), true);
  d.addEventListener('pause', () => awake(false), true);
  d.addEventListener('fullscreenchange', () => {
    awake(!!d.fullscreenElement);
    if (d.fullscreenElement && store.get('land', true)) screen.orientation?.lock?.('landscape').catch(() => {});
    else screen.orientation?.unlock?.();
  });
  const prefs = () => {
    const old = q('#view #bgk'); if (!old || q('#aland')) return;
    const rowOf = (id) => q('#view #' + id).closest('.sw').parentElement;
    const model = rowOf('nt');
    [['aland', 'land', 'تدوير الشاشة تلقائياً', 'أفقي عند ملء الشاشة'], ['aawake', 'awake', 'إبقاء الشاشة مضاءة', 'أثناء المشاهدة']].forEach(([id, key, t, sub]) => {
      const r = model.cloneNode(true), input = r.querySelector('input');
      input.id = id; input.checked = store.get(key, true);
      input.onchange = () => store.set(key, input.checked);
      r.querySelector('b').textContent = t;
      const small = r.querySelector('b').nextElementSibling; if (small) small.textContent = sub;
      const icon = r.querySelector('svg');
      if (icon) icon.innerHTML = key === 'land' ? '<rect x="3" y="7" width="18" height="10"/><path d="M8 3h8M8 21h8"/>' : '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>';
      rowOf('aut').before(r);
    });
    rowOf('bgk').style.display = rowOf('aut').style.display = 'none';
    q('#nt').addEventListener('change', (e) => e.target.checked && LN()?.requestPermissions());
    if (store.get('notifyOn', true)) LN()?.requestPermissions();
    d.querySelectorAll('#view *').forEach((x) => { if (!x.children.length && x.textContent.trim() === 'الإشعارات والخلفية') x.textContent = 'الإشعارات والمشاهدة'; });
    d.querySelectorAll('#view *').forEach((x) => { if (!x.children.length && x.textContent.includes('التشغيل مع ويندوز')) x.textContent = 'الإشعارات، تدوير الشاشة، الإضاءة'; });
  };
  const dlRow = () => {   // «التحميلات» داخل الإعدادات
    const grp = q('#view .appcard ~ .grp'); if (!grp || q('#usetdl') || !grp.firstElementChild) return;
    const r = grp.firstElementChild.cloneNode(true); r.id = 'usetdl';
    [...r.attributes].forEach((a) => a.name.startsWith('data-') && r.removeAttribute(a.name));
    r.querySelector('b').textContent = 'التحميلات';
    const sub = r.querySelector('b').nextElementSibling; if (sub) sub.textContent = 'الحلقات المنزّلة، للمشاهدة بلا أنترنت';
    const icon = r.querySelector('svg'); if (icon) icon.innerHTML = '<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>';
    r.onclick = () => q('#nDl').click();
    grp.prepend(r);
  };
  const heart = () => {   // أيقونة المفضلة بنفس مقاس أيقونة المشاهدة
    const b = q('#view .acts #fav'); if (!b || b.querySelector('.uheart')) return;
    const on = b.textContent.includes('في المفضلة'), label = on ? 'في المفضلة' : 'أضف للمفضلة';
    b.innerHTML = `<svg class="uheart" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M6 2h12v2.500H6zM4 6h16v2.500H4zM2 10h20v12H2zM10 12.800v6.400l5.500-3.200z" fill-rule="evenodd"/></svg><span>${label}</span>`;
  };
  new MutationObserver(() => { heart(); dlRow(); play(); cont(); cats(); search(); prefs(); }).observe(d.body, { childList: true, subtree: true });
})();

/* أيقونات المشغل بنفس ستايل أيقونات التطبيق: مصمتة وبزوايا حادة */
(() => {
  const P = {
    play: 'M6 3l15 9-15 9z',
    pause: 'M5 3h5v18H5zM14 3h5v18h-5z',
    next: 'M4 4l12 8-12 8zM17 4h3v16h-3z',
    back: 'M11 4v16L1 12zM22 4v16l-10-8z',
    fwd: 'M2 4l10 8-10 8zM13 4l10 8-10 8z',
    vol: 'M2 8h5l6-5v18l-6-5H2zM15 8h2.500v8H15zM19.500 5H22v14h-2.500z',
    mute: 'M2 8h5l6-5v18l-6-5H2zM15 9.800L16.800 8l2.200 2.200L21.200 8l1.800 1.800-2.200 2.200 2.200 2.200-1.800 1.800-2.200-2.200-2.200 2.200-1.800-1.800 2.200-2.200z',
    full: 'M3 3h7v3H6v4H3zM14 3h7v7h-3V6h-4zM3 14h3v4h4v3H3zM18 14h3v7h-7v-3h4z',
    close: 'M6 3.500l6 6 6-6L20.500 6l-6 6 6 6-2.500 2.500-6-6-6 6L3.500 18l6-6-6-6z',
    hd: 'M2 4h20v16H2zM5 8v8h2v-3h2v3h2V8H9v3H7V8zM13 8v8h4l2-2v-4l-2-2zM15 10h1.200l.800.800v2.400l-.800.800H15z',
    list: 'M3 4h4v4H3zM9 4h12v4H9zM3 10h4v4H3zM9 10h12v4H9zM3 16h4v4H3zM9 16h12v4H9z',
    fit: 'M1 12l7-7v5h8V5l7 7-7 7v-5H8v5z'
  };
  const icon = (k) => `<svg class="i pico" data-k="${k}" viewBox="0 0 24 24" style="fill:currentColor;stroke:none"><path fill-rule="evenodd" d="${P[k]}"/></svg>`;
  const set = (b, k) => { if (b && b.querySelector('svg')?.dataset.k !== k) b.innerHTML = icon(k); };
  const ids = { pn: 'next', pbk: 'back', pfw: 'fwd', pfs: 'full', pb: 'close', pq: 'hd', pep: 'list', pst: 'fit' };
  const paint = () => {
    const pl = document.querySelector('#pl'); if (!pl) return;
    const v = pl.querySelector('video'), q = (s) => pl.querySelector(s);
    Object.entries(ids).forEach(([id, k]) => set(q('#' + id), k));
    const main = v && v.paused ? 'play' : 'pause';
    set(q('#pp'), main); set(q('#pcn'), main);
    set(q('#pm'), v && v.muted ? 'mute' : 'vol');
  };
  new MutationObserver(paint).observe(document.body, { childList: true, subtree: true });
})();

/* ملء الشاشة: الفيديو يعمّر الشاشة كاملة بلا قص (تمديد)، وكيرجع كيف كان عند الخروج */
(() => {
  const st = document.createElement('style');
  st.textContent = '#pl .pbox:fullscreen{position:fixed;inset:0;width:100%!important;height:100%!important;max-width:none!important;max-height:none!important;margin:0;padding:0;border:0;aspect-ratio:auto}#pl .pbox:fullscreen video{position:absolute;inset:0;width:100%!important;height:100%!important;max-width:none!important;max-height:none!important}';
  document.head.appendChild(st);
  let before = null;
  document.addEventListener('fullscreenchange', () => {
    const v = document.querySelector('#pl video'); if (!v) { before = null; return; }
    if (document.fullscreenElement) { before = v.style.objectFit; v.style.objectFit = 'fill'; }
    else if (before !== null) { v.style.objectFit = before; before = null; }
  });
})();

/* أزرار 15 ثانية حدا زر التشغيل اللي ف الوسط: الرجوع على اليسر والتقديم على اليمن */
(() => {
  const st = document.createElement('style');
  st.textContent = '#pl .pbox #pbk.pside,#pl .pbox #pfw.pside{position:absolute;top:50%;transform:translateY(-50%);width:56px;height:56px;display:flex;align-items:center;justify-content:center;z-index:7;background:#0009;color:#fff;transition:opacity .3s}#pl .pbox #pbk.pside{left:calc(50% - 110px)}#pl .pbox #pfw.pside{left:calc(50% + 54px)}#pl .pbox .pside svg{width:24px;height:24px}#pl.idle:not(.paused) .pbox .pside{opacity:0;pointer-events:none}';
  document.head.appendChild(st);
  new MutationObserver(() => {
    const box = document.querySelector('#pl .pbox'); if (!box) return;
    ['#pbk', '#pfw'].forEach((id) => { const b = box.querySelector(id); if (b && !b.classList.contains('pside')) { b.classList.add('pside'); box.appendChild(b); } });
  }).observe(document.body, { childList: true, subtree: true });
})();

/* خط التقدم: بعرض الشاشة لتحت، ومساحة لمس كبيرة باش يسهل الجر */
(() => {
  const st = document.createElement('style');
  st.textContent = '#pl .pbox .pbot{padding-bottom:42px!important}#pl .pbox .pbot #pt{margin-right:auto}#pl .pbox .pbot #ps{position:absolute;left:16px;right:16px;bottom:6px;width:calc(100% - 32px);height:32px;margin:0;padding:0;touch-action:none;background:transparent;-webkit-appearance:none}#pl .pbox #ps::-webkit-slider-runnable-track{height:7px}#pl .pbox #ps::-webkit-slider-thumb{-webkit-appearance:none;width:18px;height:22px;margin-top:-7.5px}#pl:not(.idle) .pbox::before,#pl:not(.idle) .pbox::after,#pl.paused .pbox::before,#pl.paused .pbox::after{display:none}';
  document.head.appendChild(st);
})();

/* كاش «آخر الحلقات»: كيبان دغيا من الكاش، وكيتجدد فالخلفية كل 5 سوايع */
(() => {
  if (typeof witLatestPage !== 'function') return;
  const KEY = 'ucache:latest', TTL = 5 * 60 * 60 * 1000, fetchPage = witLatestPage;
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
  const save = (p, list) => { try { const c = read(); c[p] = { t: Date.now(), list }; localStorage.setItem(KEY, JSON.stringify(c)); } catch {} };
  let busy = false;
  const refresh = async () => {
    if (busy) return; busy = true;
    try {
      let changed = false;
      for (const p of [1, 2]) {
        const old = read()[p];
        if (old && Date.now() - old.t < TTL) continue;
        const list = await fetchPage(p);
        if (!list.length) continue;
        const sig = (l) => l.map((m) => m.id + ':' + (m.lastEp || '')).join();
        if (!old || sig(old.list) !== sig(list)) changed = true;
        save(p, list);
      }
      // نعاودو نرسمو اللائحة غير إلا كان المستخدم فالرئيسية لفوق وما كيتفرجش
      const home = AF.sec === 'latest' && !AF.genre && AF.type === 'SERIES' && document.querySelector('#nHome.on') && document.querySelector('#agrid');
      if (changed && home && !document.querySelector('#pl') && document.querySelector('#view').scrollTop < 100) arMore(true);
    } finally { busy = false; }
  };
  witLatestPage = async (p) => {
    let hit = p <= 6 ? read()[p] : null;
    if (hit && p > 2 && Date.now() - hit.t >= TTL) hit = null;
    if (hit) {
      hit.list.forEach((m) => arCache.set(m.id, m));
      if (Date.now() - hit.t >= TTL) setTimeout(refresh, 3000);
      return hit.list;
    }
    const list = await fetchPage(p);
    if (p <= 6 && list.length) save(p, list);
    return list;
  };
  setInterval(refresh, 5 * 60 * 1000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
})();

/* سرعة البوسترات: كاش ديال الصور + تحميل مسبق لأول الكروت */
(() => {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
    document.addEventListener('error', (e) => {
      const t = e.target, sw = navigator.serviceWorker.controller;
      if (t && t.tagName === 'IMG' && sw) sw.postMessage({ drop: t.src });
    }, true);
  }
  new MutationObserver(() => {
    document.querySelectorAll('#view .card img:not([data-sp])').forEach((img, i) => {
      img.dataset.sp = '1'; img.decoding = 'async';
      if (i < 12) { img.loading = 'eager'; img.fetchPriority = 'high'; }
    });
  }).observe(document.body, { childList: true, subtree: true });
})();

/* «عن التطبيق» يفتح الكارط ديريكت: المعلومات تبان مرة وحدة برك */
document.addEventListener('click', (e) => {
  if (!e.target.closest?.('#view .stg [data-t="ab"]')) return;
  e.preventDefault(); e.stopPropagation(); showAbout();
}, true);

// تفاعل: دخول ناعم للصفحات، ولمسة ثانية على نفس التبويب تطلعك للفوق
(() => {
  const view = document.querySelector('#view'), nav = document.querySelector('#unav');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  new MutationObserver((list) => {
    if (calm.matches || !list.some((m) => [...m.addedNodes].some((n) => n.matches?.('.sec, .hero, .detail, .stg, .grid, h3')))) return;
    view.animate([{ opacity: .25 }, { opacity: 1 }], { duration: 260, easing: 'ease-out' });
  }).observe(view, { childList: true });
  nav.addEventListener('click', (e) => {
    if (!e.target.closest('button')?.classList.contains('on')) return;
    const behavior = calm.matches ? 'auto' : 'smooth';
    view.scrollTo({ top: 0, behavior }); window.scrollTo({ top: 0, behavior });
  }, true);
})();

// الأيقونات تتحرك عند الضغط: كل تبويب عندو حركتو
(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const t = (...list) => list.map((transform) => ({ transform }));
  const nav = [
    t('none', 'scale(.6) rotate(-90deg)', 'scale(1.25) rotate(8deg)', 'none'),                      // الرئيسية: دوران
    t('none', 'translate(-4px,-3px) rotate(-20deg)', 'translate(4px,2px) rotate(20deg)', 'none'),   // البحث: العدسة تفتش
    t('none', 'translateY(-9px) scale(1.1,.9)', 'translateY(2px) scale(1.15,.85)', 'none'),         // المكتبة: قفزة
    t('none', 'rotate(-25deg)', 'rotate(20deg)', 'rotate(-10deg)', 'none')                          // الإعدادات: هزة
  ];
  const pop = t('none', 'scale(.7)', 'scale(1.3) rotate(-8deg)', 'none');
  document.addEventListener('click', (e) => {
    const b = e.target.closest('button, .sr');
    const icon = b?.querySelector('svg');
    if (!icon || calm.matches || b.closest('#pl')) return;
    const i = b.parentElement.id === 'unav' ? [...b.parentElement.children].indexOf(b) : -1;
    icon.animate(nav[i] || pop, { duration: 450, easing: 'cubic-bezier(.3,1.4,.5,1)' });
  }, true);
})();

// ارتفاع الشريط السفلي، باش اللوحة تلصق فيه بالضبط
(() => {
  const nav = document.querySelector('#unav');
  const fit = () => document.documentElement.style.setProperty('--navh', nav.offsetHeight + 'px');
  fit(); new ResizeObserver(fit).observe(nav);
})();

// الإشعارات والتطبيق مغلوق: نبعتو للجزء الأصلي رابط المصدر الخدام
(() => {
  const push = () => { if (window.AniNews && WIT) window.AniNews.save(String(WIT), !!notifyOn); };
  setInterval(push, 5000); document.addEventListener('change', () => setTimeout(push, 100));
})();
