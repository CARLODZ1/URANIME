/* ديزاين ستايل Netflix (للأندرويد) */
(() => {
if (!document.documentElement.classList.contains('android')) return;
const st = document.createElement('style');
st.textContent = `
html.android .waves{display:none}
html.android body{background:#0b0b0f}
html.android header{background:linear-gradient(#0b0b0f,#0b0b0fe0)!important}
html.android main{padding:calc(64px + var(--sat)) 12px calc(84px + var(--sab))!important}
html.android #side{inset:auto 0 0 0!important;height:calc(62px + var(--sab))!important;padding:0 6px var(--sab)!important;background:#101016f7!important;box-shadow:0 -1px 0 #ffffff14!important;justify-content:space-around}
html.android #side .links{display:flex!important;flex:1;flex-direction:row!important;justify-content:space-around}
html.android #side .links button{flex:1;display:flex!important;flex-direction:column;align-items:center;justify-content:center;gap:3px;background:none!important;box-shadow:none!important;border:0!important}
html.android #side .links .lb{display:block!important;opacity:1!important;width:auto!important;font-size:11px}
html.android #side .links button::after,html.android #side .links button::before{display:none!important}
html.android .tt,html.android .chip{clip-path:none!important;border-radius:999px!important;border:1px solid #ffffff2b!important}
html.android .chip{padding:6px 14px!important}
html.android .chip.on{background:#6c63ff!important;color:#fff!important}
html.android .card,html.android .card img{border-radius:8px!important;clip-path:none!important}
html.android .grid{grid-template-columns:repeat(3,1fr)!important;gap:8px!important}
.nf-hero{position:relative;height:56vh;margin:0 -12px 18px;background:#1a1a22 center/cover;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:12px;padding:20px}
.nf-hero::before{content:"";position:absolute;inset:0;background:linear-gradient(transparent 45%,#0b0b0f)}
.nf-hero>*{position:relative}
.nf-hero h2{margin:0;font-size:26px;color:#fff;text-align:center}
.nf-hero button{border:0;border-radius:8px;background:#6c63ff;color:#fff;font:700 15px inherit;padding:10px 34px}
.nf-t{margin:6px 0 10px;font-size:17px;color:#fff}
.nf-row{display:flex;gap:28px;overflow-x:auto;padding:0 22px 14px 4px}
.nf-row div{position:relative;flex:0 0 112px;height:164px;border-radius:8px;background:center/cover}
.nf-row b{position:absolute;right:-20px;bottom:-10px;font-size:64px;line-height:1;color:#fff;text-shadow:0 2px 8px #000c}
html.android header .sb,html.android header .sb::before,html.android header .sb::after,html.android header .sb input{clip-path:none!important;border-radius:4px!important}
html.android header .sb::before,html.android header .sb::after{display:none!important}
html.android header .sb{background:#1a1a22!important;border:1px solid #6c63ff!important;box-shadow:none!important;height:40px;overflow:hidden}
html.android header .sb input{background:transparent!important;border:0!important;box-shadow:none!important;height:100%}
html.android header .brand img.logo{height:76px!important;width:76px!important}
/* بلا فراغ فوق: الهيرو كيطلع تحت اللوغو */
html.android body:has(#view .nf-hero) main{padding-top:0!important}
html.android .nf-hero{height:calc(56vh + 64px + var(--sat))}
`;
document.head.appendChild(st);
const view = document.getElementById('view');
const open = id => view.querySelector(`.grid .card[data-id="${CSS.escape(id)}"]`)?.click();
function draw() {
  const home = document.getElementById('nHome').classList.contains('on');
  const cards = [...view.querySelectorAll('.grid .card')].filter(c => c.offsetParent && c.querySelector('img'));
  const list = cards.slice(0, 10);
  const key = home ? list.map(c => c.dataset.id).join() : '';
  const old = view.querySelector(':scope > .nf');
  if ((old?.dataset.key || '') === key) return;
  old?.remove();
  if (!key) return;
  const box = document.createElement('div');
  box.className = 'nf'; box.dataset.key = key;
  box.innerHTML = '<div class="nf-hero"><h2></h2><button type="button">▶ شاهد الآن</button></div><h3 class="nf-t">أفضل 10</h3><div class="nf-row"></div>';
  const bg = c => `url("${c.querySelector('img').src.replace(/"/g, '%22')}")`;
  const hero = box.firstChild, f = list[0];
  hero.style.backgroundImage = bg(f);
  const h2 = hero.querySelector('h2'); h2.dir = 'auto'; h2.textContent = f.querySelector('p')?.textContent.trim() || '';
  hero.querySelector('button').onclick = () => open(f.dataset.id);
  list.forEach((c, i) => {
    const d = document.createElement('div');
    d.style.backgroundImage = bg(c); d.innerHTML = `<b>${i + 1}</b>`; d.onclick = () => open(c.dataset.id);
    box.lastChild.appendChild(d);
  });
  view.prepend(box);
}
let t;
new MutationObserver(() => { clearTimeout(t); t = setTimeout(draw, 200); }).observe(view, { childList: true, subtree: true });
})();
