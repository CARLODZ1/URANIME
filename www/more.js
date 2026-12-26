/* صفحة «المزيد»: أكمل المشاهدة (الأكثر مشاهدة كبطاقة كبيرة، والباقي ملصقات) */
window.waMore = () => {
  document.getElementById('more')?.remove();
  const saved = store.get('cw', []);
  const items = store.get('hist', []).map((h) => ({ ...h, ...saved.find((c) => c.id === h.id) }));
  const top = items.reduce((a, b) => ((b.n || 0) > (a.n || 0) ? b : a), items[0]);
  const epText = (c) => (c.ep ? 'الحلقة ' + esc(c.ep) : '');
  const bar = (c) => (c.d ? `<i style="width:${Math.min(100, c.t / c.d * 100)}%"></i>` : '');
  const isFav = () => top && store.get('fav', []).some((f) => f.id === top.id);
  const rest = items.filter((c) => c !== top);
  const page = document.createElement('div'); page.id = 'more'; page.dir = 'rtl';
  page.innerHTML = `<button class="mset" data-k="party"><span><svg class="mi" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="3.2"/><path d="M3 19c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5M16 5.2a3 3 0 0 1 0 5.6M17.5 14c2.1.7 3.5 2.5 3.5 5"/></svg>مشاهدة مشتركة</span><span>‹</span></button><button class="mset" data-k="dl"><span><svg class="mi" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12M7 10l5 5 5-5M4 20h16"/></svg>التنزيلات</span><span>‹</span></button><button class="mset" data-k="set"><span><svg class="mi" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>الإعدادات</span><span>‹</span></button>` +
    (!top ? '<p class="mempty">لم تشاهد أي حلقة بعد. ابدأ المشاهدة وستظهر هنا.</p>' : `<h3>أكمل المشاهدة</h3>
    <div class="mhero"><img src="${esc(top.poster)}" alt=""><div class="mhb"><b>${esc(top.name)}</b><small>${epText(top)}</small>${bar(top)}
    <div class="nx-btns"><button id="mPlay">▶ تشغيل</button><button id="mList">${isFav() ? '✓' : '+'} قائمتي</button></div></div></div>` +
    (rest.length ? `<h3>شاهدت أيضًا</h3><div class="mgrid">${rest.map((c, i) => `<button data-i="${i}"><img src="${esc(c.poster)}" alt="${esc(c.name)}"><span>${epText(c)}</span>${bar(c)}</button>`).join('')}</div>` : ''));
  const play = (c) => { page.remove(); window.waPlayCw(c); };
  page.onclick = (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.i) return play(rest[b.dataset.i]);
    if (b.id === 'mPlay') return play(top);
    if (b.id === 'mList') {
      const fav = store.get('fav', []);
      store.set('fav', isFav() ? fav.filter((f) => f.id !== top.id) : [{ id: top.id, type: top.type, name: top.name, poster: top.poster }, ...fav]);
      b.textContent = (isFav() ? '✓' : '+') + ' قائمتي';
      return;
    }
    if (b.dataset.k === 'party') return window.waParty();
    if (b.dataset.k === 'dl') return window.waOpenDownloads();
    if (b.dataset.k === 'set') window.waSettings();
  };
  document.body.appendChild(page);
};
/* صورة ما تحمّلاتش: نجرّبو AniList بالسمية، وإلا نحطو لوغو التطبيق */
document.addEventListener('error', async (e) => {
  const img = e.target;
  if (!img.matches || !img.matches('#more img') || img.dataset.fb) return;
  img.dataset.fb = '1';
  const fallback = () => { img.classList.add('noimg'); img.src = 'assets/logo-red.png'; };
  const name = img.alt || img.closest('.mhero')?.querySelector('b')?.textContent;
  try {
    const r = await window.fetch('https://graphql.anilist.co', { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: 'query($s:String){Media(search:$s,type:ANIME){coverImage{extraLarge}}}', variables: { s: name } }) });
    const url = (await r.json()).data.Media.coverImage.extraLarge;
    img.onerror = () => { img.onerror = null; fallback(); };
    img.src = url;
  } catch { fallback(); }
}, true);
