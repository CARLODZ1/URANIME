/* المشاهدة المشتركة: المضيف يتحكم، والضيوف يتبعوه (نفس الحلقة، تشغيل/إيقاف، الوقت) */
(() => {
  const BROKER = 'wss://broker.emqx.io:8084/mqtt';
  const LIB = 'https://cdn.jsdelivr.net/npm/mqtt@5.10.1/dist/mqtt.min.js';
  const ICON = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="3.2"/><path d="M3 19c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5M16 5.2a3 3 0 0 1 0 5.6M17.5 14c2.1.7 3.5 2.5 3.5 5"/></svg>';
  const me = Math.random().toString(36).slice(2, 10), seen = new Map();
  const count = () => { seen.forEach((t, k) => { if (Date.now() - t > 10000) seen.delete(k); }); return seen.size + 1; };
  let cli = null, code = '', host = false, now = null, opening = '';

  const ic = (d) => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
  const say = (t) => { try { toast(t); } catch {} };
  const lib = () => window.mqtt ? Promise.resolve() : new Promise((ok, ko) => {
    const s = document.createElement('script'); s.src = LIB; s.onload = ok; s.onerror = () => { s.remove(); ko(); }; document.head.appendChild(s);
  });
  const topic = () => 'uranime/party/' + code;
  const video = () => { const pl = document.getElementById('pl'), v = pl && pl.querySelector('video'); return v && !pl.querySelector('iframe') ? { pl, v } : null; };

  function leave() { if (cli) cli.end(true); cli = null; code = ''; seen.clear(); opening = ''; badge(); }

  async function join(c, asHost) {
    leave();
    try { await lib(); } catch { return say('تعذّر الاتصال، تحقّق من الأنترنت'); }
    code = c; host = asHost;
    cli = window.mqtt.connect(BROKER, { clientId: 'ura-' + Math.random().toString(36).slice(2, 10) });
    cli.on('connect', () => { if (!host) cli.subscribe(topic()); cli.subscribe(topic() + '/here'); here(); say(host ? 'الغرفة جاهزة: ' + code : 'دخلت الغرفة ' + code); badge(); });
    cli.on('message', (tp, data) => {
      if (String(tp).endsWith('/here')) { const id = data.toString(); if (id !== me) { const fresh = !seen.has(id); seen.set(id, Date.now()); if (fresh) here(); refresh(); } return; }
      if (!host) { try { apply(JSON.parse(data.toString())); } catch {} } });
    badge();
  }

  function here() { if (cli && cli.connected) cli.publish(topic() + '/here', me); }
  function refresh() {
    document.querySelectorAll('.ptyn').forEach((e) => { e.textContent = count(); });
  }
  setInterval(() => { here(); refresh(); }, 3000);

  // المضيف: يبعث الحالة
  function send() {
    const p = video(); if (!host || !cli || !cli.connected || !now || !p) return;
    cli.publish(topic(), JSON.stringify({ ...now, t: (p.pl._off || 0) + p.v.currentTime, playing: !p.v.paused }));
  }
  setInterval(send, 3000);
  ['play', 'pause', 'seeked'].forEach((n) => document.addEventListener(n, send, true));

  // نعرفو الحلقة اللي تحلّت
  document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('#view .eps button:not(.miss)'); if (!b) return;
    setTimeout(() => {
      const h = store.get('hist', [])[0]; if (!h) return;
      now = { id: h.id, ep: (b.textContent.match(/\d+(\.\d+)?/) || [''])[0], m: arCache.get(h.id) || null };
    }, 0);
  }, true);

  // الضيف: يتبع المضيف
  function apply(s) {
    if (typeof s.id !== 'string' || typeof s.t !== 'number') return;
    const key = s.id + '|' + s.ep, p = video();
    if (!now || now.id + '|' + now.ep !== key) {
      if (opening === key) return;
      opening = key;
      if (s.m && !arCache.has(s.id)) arCache.set(s.id, s.m);
      document.getElementById('more')?.remove();
      openAr(s.id, s.ep);
      return;
    }
    if (!p || p.v.readyState < 1) return;
    const t = s.t - (p.pl._off || 0);
    if (t >= 0 && Math.abs(p.v.currentTime - t) > 3) p.v.currentTime = t;
    if (s.playing && p.v.paused) p.v.play().catch(() => {});
    if (!s.playing && !p.v.paused) p.v.pause();
  }

  function badge() {
    document.getElementById('ptyb')?.remove();
    if (!code) return;
    const b = document.createElement('button'); b.id = 'ptyb'; b.type = 'button';
    b.innerHTML = `${ICON} <span class="ptyn">${count()}</span> · ${code}`;
    b.style.cssText = 'position:fixed;top:calc(8px + env(safe-area-inset-top,0px));left:50%;transform:translateX(-50%);z-index:100000;background:#e50914;color:#fff;border:0;border-radius:20px;padding:4px 14px;font-size:12px;opacity:.85;display:flex;gap:6px;align-items:center';
    b.onclick = () => window.waParty();
    document.body.appendChild(b);
  }

  window.waParty = () => {
    document.getElementById('pty')?.remove();
    const d = document.createElement('div'); d.id = 'pty'; d.dir = 'rtl';
    d.style.cssText = 'position:fixed;inset:0;z-index:100001;background:#000d;display:flex;align-items:center;justify-content:center';
    const btn = 'display:flex;align-items:center;justify-content:center;gap:8px;width:100%;margin-top:10px;padding:12px;border:0;border-radius:6px;font-size:15px;';
    d.innerHTML = `<div style="width:80%;max-width:320px;background:#17171c;color:#fff;border-radius:12px;padding:18px;text-align:center"><div style="color:#e50914">${ICON.replace(/="16"/g, '="40"')}</div><h3 style="margin:0">مشاهدة مشتركة</h3>` +
      (code ? `<p>كود الغرفة</p><b style="font-size:28px;letter-spacing:4px;user-select:all">${code}</b><p>المشاهدين: <b class="ptyn">${count()}</b></p><button data-a="leave" style="${btn}background:#e50914;color:#fff">${ic('M9 4H5v16h4M15 8l4 4-4 4M19 12H9')}خروج من الغرفة</button>`
        : `<button data-a="new" style="${btn}background:#e50914;color:#fff">${ic('M12 5v14M5 12h14')}إنشاء غرفة</button><input maxlength="6" placeholder="كود الغرفة" autocapitalize="characters" style="${btn}box-sizing:border-box;background:#000;color:#fff;text-align:center"><button data-a="join" style="${btn}background:#fff;color:#000">${ic('M15 4h4v16h-4M10 8l4 4-4 4M14 12H4')}دخول</button>`) +
      `<button data-a="x" style="${btn}background:none;color:#aaa">${ic('M6 6l12 12M18 6L6 18')}إغلاق</button></div>`;
    d.onclick = async (e) => {
      const a = e.target.closest('[data-a]')?.dataset.a; if (!a) return;
      if (a === 'x') return d.remove();
      if (a === 'leave') { leave(); return d.remove(); }
      const c = a === 'new' ? Array.from({ length: 6 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.random() * 32 | 0]).join('') : d.querySelector('input').value.trim().toUpperCase();
      if (!/^[A-Z0-9]{6}$/.test(c)) return say('الكود فيه 6 حروف أو أرقام');
      await join(c, a === 'new');
      d.remove(); if (a === 'new') window.waParty();
    };
    document.body.appendChild(d);
  };

  // زر مقابل اللوغو فالهيدر
  const head = document.querySelector('header');
  if (head) {
    const h = document.createElement('button'); h.id = 'ptyh'; h.type = 'button'; h.title = 'مشاهدة مشتركة'; h.setAttribute('aria-label', h.title);
    h.innerHTML = ICON.replace(/="16"/g, '="24"'); h.onclick = () => window.waParty();
    head.appendChild(h);
  }

  // نفس الزر داخل المشغّل (غير المشغّل العادي: iframe ما يتزامنش)
  new MutationObserver(() => {
    const top = document.querySelector('#pl .ptop'); if (!top || top.querySelector('#ptyp')) return;
    const b = document.createElement('button'); b.id = 'ptyp'; b.type = 'button'; b.title = 'مشاهدة مشتركة'; b.setAttribute('aria-label', b.title);
    b.innerHTML = ICON.replace(/="16"/g, '="24"');
    b.onclick = (e) => { e.stopPropagation(); window.waParty(); };
    top.appendChild(b);
  }).observe(document.body, { childList: true, subtree: true });
})();
