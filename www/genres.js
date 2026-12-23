/* ===== صفحة الأنواع: كل نوع ببوستر، بنفس شكل بوسترات آخر الحلقات ===== */
window.waGenres = function () {
  setNav('nHome');
  const saved = store.get('genrePosters', {});
  view.innerHTML = '<div class="sec"><h3>أنواع الأنمي</h3><div class="grid" id="ggrid">' +
    AR_GENRES.map(([n, v]) => `<div class="card gcard" tabindex="0" data-g="${esc(v)}"><img alt=""${saved[v] ? ` src="${esc(saved[v])}"` : ''}><p>${esc(n)}</p></div>`).join('') +
    '</div></div>';
  $('.wrap').classList.add('hh'); view.scrollTop = 0; $('header').classList.remove('solid');

  const cards = [...view.querySelectorAll('.gcard')];
  cards.forEach((el) => {
    const open = () => { AF.sec = 'latest'; AF.genre = el.dataset.g; loadCatalog(); };
    el.onclick = open; el.onkeydown = (e) => e.key === 'Enter' && open();
  });

  /* نجيبو بوستر لكل نوع (4 فـ نفس الوقت) ونحفظوه باش المرة الجاية يبان فيسع */
  const used = new Set(Object.values(saved));
  const todo = cards.filter((el) => !saved[el.dataset.g]);
  const worker = async () => {
    let el;
    while ((el = todo.shift()) && el.isConnected) {
      const v = el.dataset.g;
      const list = await window.api.ar.list({ filterType: 'GENRE', filterData: v, type: 'SERIES', limit: 12, from: 0 }).catch(() => []);
      const m = list.find((x) => x.poster && !used.has(x.poster)) || list.find((x) => x.poster);
      if (!m) continue;
      used.add(m.poster); saved[v] = m.poster; store.set('genrePosters', saved);
      el.querySelector('img').src = m.poster;
    }
  };
  for (let i = 0; i < 4; i++) worker();
};
