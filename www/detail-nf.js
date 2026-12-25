/* صفحة معلومات المسلسل/الفيلم بشكل منصات البث */
(() => {
  const view = document.getElementById('view');
  const el = (tag, cls, html) => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html || ''; return e; };
  const set = (e, t) => { if (e && e.textContent !== t) e.textContent = t; };
  const next = () => view.querySelector('.eps button:not(.seen):not(.miss)') || view.querySelector('.eps button:not(.miss)');

  function build(hero, body, sec) {
    hero.classList.add('nf');
    const meta = el('div', 'nmeta'), play = el('button', 'nplay', '▶ تشغيل'), label = el('b', 'nep'), cast = el('p', 'ncast');
    const acts = el('div', 'nacts'), like = el('button', 'nlike', '<i>👍</i>أعجبني'), share = el('button', 'nshare', '<i>➤</i>مشاركة');
    const story = body.querySelector('.story'), name = () => (body.querySelector('h1,h2') || {}).textContent || '';
    play.type = like.type = share.type = 'button';
    play.onclick = () => next()?.click();
    const liked = () => store.get('liked', []).includes(name());
    like.classList.toggle('on', liked());
    like.onclick = () => { const l = store.get('liked', []); store.set('liked', liked() ? l.filter((x) => x !== name()) : [...l, name()]); like.classList.toggle('on', liked()); };
    share.onclick = async () => {
      const N = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Notify;
      try { if (N) await N.share({
        text: name() + '\nشاهده على تطبيق U`RANIME\nإنستغرام المطور: https://www.instagram.com/azzou_ben1',
        image: (view.querySelector('.hero img.dp') || {}).src || ''
      }); else if (navigator.share) await navigator.share({ title: name(), text: name() }); else { await navigator.clipboard.writeText(name()); toast('تم نسخ الاسم'); } } catch {}
    };
    acts.append(body.querySelector('#fav'), like, share);
    body.querySelector('.drow').after(meta, play, label, story, cast, acts);

    // تبويبان: الحلقات / أعمال مشابهة
    const tabs = el('div', 'ntabs', '<button class="on">الحلقات</button><button>أعمال مشابهة</button>');
    const more = el('div', 'nmore hide'), eps = sec.querySelector('#t_eps');
    sec.prepend(tabs); sec.append(more);
    const [a, b] = tabs.children;
    const show = (similar) => { a.classList.toggle('on', !similar); b.classList.toggle('on', similar); eps.classList.toggle('hide', similar); more.classList.toggle('hide', !similar); };
    a.onclick = () => show(false);
    b.onclick = async () => {
      show(true);
      if (more.childElementCount) return;
      more.innerHTML = '<p class="mute">جارٍ التحميل…</p>';
      const genre = (body.querySelector('.sub')?.textContent || '').split('·').map((x) => x.trim()).filter(Boolean).find((x) => AR_GENRES.some((g) => g[1] === x));
      const list = genre ? await window.api.ar.list({ filterType: 'GENRE', filterData: genre, type: 'SERIES', limit: 10, from: 0 }).catch(() => []) : [];
      const others = list.filter((m) => m.name !== name()).slice(0, 9);
      more.innerHTML = others.length ? '' : '<p class="mute">لا توجد أعمال مشابهة حاليًا.</p>';
      others.forEach((m) => {
        const c = el('button', '', '<img alt="">'); c.type = 'button';
        c.firstChild.src = m.poster; c.setAttribute('aria-label', m.name);
        c.onclick = () => { arCache.set(m.id, m); openAr(m.id); };
        more.appendChild(c);
      });
    };
  }

  function sync() {
    const hero = view.querySelector('.hero'), body = hero?.querySelector('.dbody'), sec = view.querySelector('.hero+.sec');
    if (!body || !sec) return;
    if (!hero.classList.contains('nf')) { if (!body.querySelector('#fav') || !sec.querySelector('#t_eps')) return; build(hero, body, sec); }
    const n = view.querySelectorAll('.eps button').length, b = next();
    set(body.querySelector('.nmeta'), n > 1 ? n + ' حلقة' : '');
    set(body.querySelector('.nep'), b ? 'الحلقة ' + b.textContent.trim() : '');
    const names = [...body.querySelectorAll('.chars .ch b')].slice(0, 4).map((x) => x.textContent.trim());
    set(body.querySelector('.ncast'), names.length ? 'الشخصيات: ' + names.join('، ') : '');
  }
  new MutationObserver(sync).observe(view, { childList: true, subtree: true });
})();
