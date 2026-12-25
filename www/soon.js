/* مواعيد الحلقات بشكل «قريباً»: صورة عريضة + ذكّرني + معلومات */
(() => {
  const view = document.getElementById('view');
  const find = async (row) => {
    for (const q of [row.dataset.q, row.dataset.q2]) {
      const r = q ? await window.api.ar.search(q).catch(() => []) : [];
      if (r.length) return r[0];
    }
    return null;
  };
  function build() {
    view.querySelectorAll('.sched .schrow:not(.cs-row)').forEach((row) => {
      row.classList.add('cs-row');
      const list = row.closest('.stcard'), day = (list.previousElementSibling || {}).textContent || '';
      const card = document.createElement('div'); card.className = 'cs';
      row.before(card); card.appendChild(row);
      const time = (row.querySelector('em') || {}).textContent || '';
      card.insertAdjacentHTML('beforeend', '<div class="cs-acts"><button type="button" class="cs-bell"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9a6 6 0 0 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9M10 20a2.2 2.2 0 0 0 4 0"/></svg>ذكّرني</button><button type="button" class="cs-info"><i>ⓘ</i>معلومات</button></div><p></p>');
      card.querySelector('p').textContent = 'قادم: ' + day + (time ? ' · ' + time : '');
      const bell = card.querySelector('.cs-bell');
      bell.onclick = async () => {
        const m = await find(row);
        if (!m) return toast('لم نعثر على هذا الأنمي لإضافة التذكير');
        arCache.set(m.id, m);
        if (!isFavId(m.id)) toggleFav({ id: m.id, type: 'ar', name: m.name, poster: m.poster });
        bell.classList.add('on'); bell.lastChild.textContent = 'تم التذكير';
        toast('أُضيف إلى قائمتي، وسيصلك إشعار عند صدور حلقة جديدة');
      };
      card.querySelector('.cs-info').onclick = () => row.click();
    });
  }
  new MutationObserver(build).observe(view, { childList: true, subtree: true });
})();
