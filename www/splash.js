/* تبقى حتى توصل البيانات وأول البوسترات (على الأقل ثانيتين، على الأكثر 12)، ولا ضغطة تفوّتها */
(() => {
  const s = document.getElementById('splash'), start = Date.now();
  let gone = false;
  const hide = () => { if (gone) return; gone = true; clearInterval(t); s.classList.add('out'); setTimeout(() => s.remove(), 500); };
  const ready = () => {
    if (document.querySelector('#view p.oops')) return true;
    const imgs = [...document.querySelectorAll('#view .card img')].slice(0, 4);
    return imgs.length > 0 && imgs.every((i) => i.complete);
  };
  const t = setInterval(() => {
    const age = Date.now() - start;
    if (age > 12000 || (age > 2000 && ready())) hide();
  }, 200);
  s.onclick = hide;
})();
