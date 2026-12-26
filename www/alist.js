/* ===== قائمة الأنمي: الفهرس كامل من Animeify (مسلسلات + أفلام) مرتب أبجدياً مع بحث ===== */
window.waAnimeList = async function () {
  setNav('nHome'); AF.token++;
  view.innerHTML = '<div class="sec"><div class="sched"><h2>قائمة الأنمي</h2><p class="mute" id="alCount"></p><input id="alFind" type="search" placeholder="ابحث فـ القائمة…"><div class="stcard" id="alRows"></div><div id="alEnd" style="height:2px"></div></div></div>';
  $('.wrap').classList.add('hh'); view.scrollTop = 0;
  const box = $('#alRows'), count = $('#alCount'), find = $('#alFind');
  let all = store.get('alist', []), shown = [], n = 0, loading = false;
  const row = (m) => `<button type="button" class="schrow" data-id="${esc(m.id)}"><img loading="lazy" src="${esc(m.poster)}" alt=""><span><b>${esc(m.name)}</b><small>${m.type === 'MOVIE' ? 'فيلم' : 'مسلسل'}</small></span></button>`;
  const more = () => { box.insertAdjacentHTML('beforeend', shown.slice(n, n + 100).map(row).join('')); n += 100; };
  const draw = () => {
    const q = normT(find.value);
    shown = q ? all.filter((m) => normT(m.name + ' ' + m.nameEn).includes(q)) : all;
    box.innerHTML = ''; n = 0; more();
    count.textContent = shown.length + ' أنمي' + (loading ? ' · جارٍ التحميل…' : '');
  };
  find.oninput = draw;
  box.onclick = (e) => { const b = e.target.closest('[data-id]'); if (!b) return; const m = all.find((x) => String(x.id) === b.dataset.id); arCache.set(m.id, { ...m }); openAr(m.id); };
  new IntersectionObserver((es) => { if (es[0].isIntersecting && n < shown.length) more(); }, { rootMargin: '600px' }).observe($('#alEnd'));
  // الفهرس المدمج فـ التطبيق + لي محفوظ: ما يتنحى حتى أنمي
  const merge = (...lists) => [...new Map(lists.flat().map((m) => [m.id, m])).values()].sort((a, b) => a.name.localeCompare(b.name));
  const inside = await window.fetch('catalog.json').then((r) => r.json()).catch(() => []);
  if (!box.isConnected) return;
  all = merge(inside, all);
  draw();
  if (all.length && Date.now() - store.get('alistAt', 0) < 86400000) return;

  loading = true;
  const got = new Map(); let failed = false;
  for (const type of ['SERIES', 'MOVIE']) {
    for (let from = 0, page = 0; page < 300 && box.isConnected; page++) {
      const r = await window.api.ar.list({ type, from, limit: 50 }).catch(() => { failed = true; return []; });
      const fresh = r.filter((m) => !got.has(m.id));
      if (!fresh.length) break;
      fresh.forEach((m) => got.set(m.id, { id: m.id, name: m.name, nameEn: m.nameEn || '', poster: m.poster, genres: m.genres || '', score: m.score || '', type }));
      from += r.length;
      if (got.size > all.length) { all = [...got.values()]; if (page % 4 === 0 && !find.value && view.scrollTop < 300) draw(); else count.textContent = all.length + ' أنمي · جارٍ التحميل…'; }
    }
  }
  loading = false;
  if (!box.isConnected) return;
  all = merge(all, [...got.values()]);
  if (got.size && !failed) { store.set('alist', all); store.set('alistAt', Date.now()); }
  draw();
  if (failed) count.textContent += ' · القائمة ناقصة، عاود حلها';
};
