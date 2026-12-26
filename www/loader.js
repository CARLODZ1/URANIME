/* أي رسالة تبدا بـ «جارٍ» تولّي لودينغ دوّار */
(() => {
  const mark = () => document.querySelectorAll('p.mute, p.perr, .smempty p').forEach((p) => {
    p.classList.toggle('wl', /^\s*(جارٍ|جاري)/.test(p.textContent));
    p.classList.toggle('gen', p.textContent.trim() === 'جارٍ التحميل…');   // بلا تكرار النص
  });
  new MutationObserver(mark).observe(document.body, { childList: true, subtree: true, characterData: true });
  mark();
})();
