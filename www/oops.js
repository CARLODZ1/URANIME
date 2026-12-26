/* خطأ في جلب البيانات: صورة + رسالة + زر إعادة المحاولة */
(() => {
  const ERR = /^(خطأ|تعذّر|فشل|لم |لا |هذه (الميزة|الصيغة)|التورنت)|HTTP \d{3}|Failed to fetch/;
  const NET = /^(خطأ|تعذّر الاتصال|تعذّر تحميل|تعذّر جلب)|Failed to fetch/;
  // رسائل الخطأ ما كتذكرش أسماء المصادر
  const SRC = /\s*[(«]?\s*(Stardima|WitAnime|Anime4up|Animeify|Anime3rb|AniList|Mediafire|Torrentio|custom\.json)\s*[)»]?/gi;
  const clean = (el) => {
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let n; (n = w.nextNode());) { const t = n.nodeValue.replace(SRC, ''); if (t !== n.nodeValue) n.nodeValue = t; }
  };
  const mark = () => {
    document.querySelectorAll('.toast:not(.err)').forEach((t) => { if (ERR.test(t.textContent.trim())) { t.classList.add('err'); clean(t); } });
    document.querySelectorAll('p.mute:not(.oops):not(#desc):not(.alnote)').forEach((p) => {
    const txt = (p.firstChild && p.firstChild.textContent || '').trim();
    if (!ERR.test(txt) || /^(لا شيء هنا|لا يوجد وصف|لم تُضف)/.test(txt)) return;
    p.classList.add('oops');
    clean(p);
    if (NET.test(txt) || !navigator.onLine) p.classList.add('net');
    const b = document.createElement('button');
    b.className = 'retry'; b.type = 'button';
    b.innerHTML = '<svg class="i" viewBox="0 0 24 24"><path d="M20 11a8 8 0 1 0-2.3 6.3"/><path d="M20 4v7h-7"/></svg><span>إعادة المحاولة</span>';
    b.onclick = () => location.reload();
    p.append(b);
    });
  };
  new MutationObserver(mark).observe(document.body, { childList: true, subtree: true, characterData: true });
  mark();
})();
