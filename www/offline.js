/* شاشة انقطاع الإنترنت: تغطي التطبيق كله، وتختفي عند عودة الاتصال */
(() => {
  let box = null, busy = false, starting = true;
  setTimeout(() => (starting = false), 15000); // مهلة فحص الاتصال عند فتح التطبيق
  const ping = async () => {
    if (!navigator.onLine) return false;
    for (const u of ['https://www.gstatic.com/generate_204', 'https://cloudflare.com/cdn-cgi/trace']) {
      try {
        await Promise.race([
          fetch(u, { mode: 'no-cors', cache: 'no-store' }),
          new Promise((_, no) => setTimeout(no, 6000)),
        ]);
        return true;
      } catch {}
    }
    return false;
  };
  const show = () => {
    if (box) return;
    document.querySelectorAll('video').forEach((v) => v.pause());
    box = document.createElement('div');
    box.id = 'offline';
    box.setAttribute('role', 'alert');
    box.innerHTML = '<h2>لا يوجد اتصال بالإنترنت</h2><p>تحقّق من اتصالك ثم أعد المحاولة.</p><button class="retry" type="button"><svg class="i" viewBox="0 0 24 24"><path d="M20 11a8 8 0 1 0-2.3 6.3"/><path d="M20 4v7h-7"/></svg><span>إعادة المحاولة</span></button>';
    box.querySelector('button').onclick = () => check(true);
    const dl = document.createElement('button');
    dl.type = 'button'; dl.className = 'dlo'; dl.textContent = 'التنزيلات';
    dl.onclick = () => window.waOpenDownloads();
    box.append(dl);
    document.body.append(box);
    if (starting) window.waOpenDownloads(); // فتح التطبيق بلا إنترنت: التنزيلات مباشرة
  };
  const check = async (manual) => {
    if (busy) return;
    busy = true;
    const b = box && box.querySelector('button');
    if (b) { b.classList.add('busy'); b.lastChild.textContent = 'جارٍ التحقق…'; }
    const ok = await ping();
    busy = false;
    if (!ok) { show(); if (b) { b.classList.remove('busy'); b.lastChild.textContent = 'إعادة المحاولة'; } return; }
    // ما نعاودوش التحميل والمستخدم في التنزيلات
    if (box && !document.getElementById('dlp')) location.reload();
    else if (b) { b.classList.remove('busy'); b.lastChild.textContent = 'إعادة المحاولة'; }
  };
  addEventListener('offline', show);
  addEventListener('online', () => check());
  setInterval(() => { if (box) check(); }, 5000);
  // عند ظهور رسالة خطأ، نتأكد من الاتصال
  new MutationObserver((list) => {
    if (list.some((m) => [...m.addedNodes].some((n) => n.nodeType === 1 && (n.matches('.oops') || n.querySelector('.oops'))))) check();
  }).observe(document.getElementById('view'), { childList: true, subtree: true });
  if (!navigator.onLine) show(); else check();
})();
