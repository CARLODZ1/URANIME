/* خطأ في جلب البيانات: صورة + رسالة + زر إعادة المحاولة */
(() => {
  const view = document.getElementById('view');
  const failed = (p) => {
    const txt = (p.firstChild && p.firstChild.textContent || '').trim();
    if (/^(خطأ|تعذّر الاتصال|تعذّر تحميل)/.test(txt)) return true;
    if (!/^(لم نعثر|لا توجد)/.test(txt)) return false;
    if (!navigator.onLine) return true;
    const st = Object.values(EPM.status);   // لم يُرجع أي مصدر بيانات
    return txt.startsWith('لا توجد حلقات') && st.length > 0 && st.every((x) => !x.ok || !x.n);
  };
  const mark = () => view.querySelectorAll('p.mute:not(.oops)').forEach((p) => {
    if (!failed(p)) return;
    p.classList.add('oops');
    const b = document.createElement('button');
    b.className = 'retry'; b.type = 'button';
    b.innerHTML = '<svg class="i" viewBox="0 0 24 24"><path d="M20 11a8 8 0 1 0-2.3 6.3"/><path d="M20 4v7h-7"/></svg><span>إعادة المحاولة</span>';
    b.onclick = () => location.reload();
    p.append(b);
  });
  new MutationObserver(mark).observe(view, { childList: true, subtree: true, characterData: true });
  mark();
})();
