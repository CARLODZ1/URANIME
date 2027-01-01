/* ===== مصدر المسلسلات والأفلام التركية =====
   المصدر: qeseh.net — منقول من مزوّد eseek (re-3arabi) مع نفس الـ selectors.
   يدعم: مسلسلات تركية، أفلام تركية، آخر الحلقات، بحث، صفحة التفاصيل، السيرفرات.
   لتغيير الدومين بلا إعادة بناء: ملف domains.json فـ مجلد بيانات التطبيق: { "tr": ["https://دومين-جديد/"] } */
let TR = 'https://qeseh.net/';
const TR_DOMAINS = ['https://qeseh.net/'];
let trExtra = null;
const trBases = async () => {
  if (trExtra === null) { try { const d = await window.api.domains(); trExtra = ((d && d.tr) || []).map(x => String(x).replace(/\/*$/, '/')); } catch { trExtra = []; } }
  const all = [...new Set([...trExtra, ...TR_DOMAINS])];
  return [TR, ...all.filter(b => b !== TR)];
};
const trPathOf = (u) => { try { const x = new URL(u); return x.pathname.replace(/^\//, '') + x.search; } catch { return String(u).replace(/^\//, ''); } };
const TR_NEED = 'article.post, article.postEp, div.block-post';
const trHtml = async (u, need) => {
  const path = /^https?:/i.test(u) ? trPathOf(u) : u;
  let last;
  for (const b of await trBases()) {
    try {
      const doc = new DOMParser().parseFromString(await window.api.html(b + path), 'text/html');
      if (doc.querySelectorAll('a[href]').length > 5 && (!need || doc.querySelector(need))) { TR = b; return doc; }
      last = new Error('الصفحة ما فيهاش العناصر المتوقعة (الدومين أو التصميم تبدّل)');
    } catch (e) { last = e; if (/HTTP 404/.test(String(e && e.message))) { if (b === TR) throw e; } }
  }
  throw last || new Error('الموقع غير متاح حالياً');
};
const trAbs = (h) => { try { return new URL(h, TR).href; } catch { return ''; } };
const trIdOf = (url) => 'tr:' + encodeURIComponent(trPathOf(url));
const trUrlOf = (id) => TR + decodeURIComponent(String(id).slice(3));
const trBgUrl = (el) => {
  const m = el && (el.getAttribute('style') || '').match(/url\((['"]?)(.*?)\1\)/);
  return m ? trAbs(m[2].trim()) : '';
};
const trImg = (el) => {
  if (!el) return '';
  const bgEl = [...el.querySelectorAll('[style]')].find(x => /url\(/.test(x.getAttribute('style') || ''));
  const bg = trBgUrl(bgEl); if (bg) return bg;
  const i = el.querySelector('img'); if (!i) return '';
  const s = i.getAttribute('data-src') || i.getAttribute('data-lazy-src') || i.getAttribute('src') || '';
  return s.startsWith('data:') ? '' : trAbs(s);
};

function trCard(el) {
  const a = el.querySelector('a'); if (!a) return null;
  const href = a.getAttribute('href'); if (!href) return null;
  const t = a.querySelector('div.title, .title, h2, h3');
  let name = t ? t.textContent.trim() : String(a.getAttribute('title') || '').replace(/\s*-\s*قصة عشق\s*$/, '').trim();
  if (!name) return null;
  const url = trAbs(href);
  const isMovie = /\/movies\//.test(url);
  const en = el.querySelector('div.episodeNum span:last-child');
  const epMatch = name.match(/(?:الحلقة|حلقة)[\s-]*(\d+(?:\.\d+)?)/);
  const isEp = /\/clarus\//.test(url);
  const m = { id: trIdOf(url), name, nameEn: '', poster: trImg(el), genres: isMovie ? 'فيلم تركي' : 'مسلسل تركي', score: '', synopsis: '',
    type: isMovie ? 'فيلم' : 'مسلسل', status: '', url, src: 'tr', lastEp: isEp ? ((en && en.textContent.trim()) || (epMatch ? epMatch[1] : '')) : '' };
  arCache.set(m.id, m); return m;
}
const trCards = (doc) => {
  const seen = new Set();
  return [...doc.querySelectorAll('article.post, article.postEp, div.block-post')].map(trCard).filter(m => m && !seen.has(m.id) && seen.add(m.id));
};

const TR_SECS = [['series', 'مسلسلات تركية'], ['movies', 'أفلام تركية'], ['latest', 'آخر الحلقات'], ['dubSeries', 'مسلسلات مدبلجة']];
const TR_ICON = { series: 'SERIES', movies: 'MOVIE', latest: 'latest', dubSeries: 'DUB' };
const trSecPath = (sec, p) => {
  const base = sec === 'series' ? 'discover/' : sec === 'movies' ? 'category/yeni-filmler/' : 'son-bolumler/';
  return p > 1 ? `${base}page/${p}/` : base;
};
async function trPage(sec, p) {
  if (sec === 'dubSeries') { await ytDubLoad(); return p > 1 ? [] : ytDubCards(); }
  return trCards(await trHtml(trSecPath(sec, p), TR_NEED));
}
async function trSearch(q) {
  q = String(q || '').trim(); if (!q) return [];
  const key = (s) => String(s || '').replace(/[\s\u064B-\u0652]/g, '').toLowerCase(), kq = key(q);
  await ytDubLoad();
  const a = await trHtml('?s=' + encodeURIComponent(q)).then(d => trCards(d)).catch(() => []);
  const dub = YT_DUB.filter(d => key(d.name).includes(kq)).map(d => ({ id: 'yt:' + d.key, name: d.name, nameEn: '', poster: d.poster || '', genres: 'مسلسل مدبلج', score: '', synopsis: '', type: 'مسلسل', status: '', url: '', src: 'yt', lastEp: d.videos ? String(d.videos.length) : '' }));
  return [...dub, ...a];
}

/* ===== التفاصيل والحلقات ===== */
async function trDetails(id) {
  if (/^yt:/.test(String(id))) { await ytDubLoad(); return ytDubDetails(id); }
  let doc = await trHtml(trUrlOf(id));
  const sl = doc.querySelector('div.info h1 a[href*="/yeni-show/"]');       // صفحة حلقة → نفتح المسلسل نفسه
  if (sl && !/\/yeni-show\//.test(trUrlOf(id))) doc = await trHtml(trAbs(sl.getAttribute('href')));
  const h1 = doc.querySelector('div.info h1') || doc.querySelector('h1'); if (!h1) throw new Error('تعذّر قراءة الصفحة');
  const og = doc.querySelector('link[rel="canonical"]'), url = (sl && !/\/yeni-show\//.test(trUrlOf(id))) ? trAbs(sl.getAttribute('href')) : (og ? og.getAttribute('href') : trUrlOf(id));
  const isMovie = /\/movies\//.test(url);
  let poster = trBgUrl(doc.querySelector('div.cover div.img'));
  if (!poster) { const i = doc.querySelector('div.cover img'); poster = i ? trAbs(i.getAttribute('data-src') || i.getAttribute('src') || '') : ''; }
  if (!poster) { const og = doc.querySelector('meta[property="og:image"]'); poster = og ? trAbs(og.getAttribute('content') || '') : ''; }
  const st = doc.querySelector('div.story');
  const eps = isMovie ? [{ num: 'فيلم', tr: url }] : [...doc.querySelectorAll('article.postEp')].map((el, i) => {
    const a = el.querySelector('a'); if (!a || !a.getAttribute('href')) return null;
    const n = el.querySelector('div.episodeNum span:last-child');
    const t = el.querySelector('div.title');
    return { num: String(parseInt(n && n.textContent, 10) || ''), title: t ? t.textContent.trim() : '', tr: trAbs(a.getAttribute('href')), _i: i };
  }).filter(Boolean).reverse().map((e, i) => ({ ...e, num: e.num || String(i + 1) }));
  const m = { id: trIdOf(url), name: h1.textContent.trim(), nameEn: '', poster, genres: isMovie ? 'فيلم تركي' : 'مسلسل تركي', score: '',
    synopsis: st ? st.textContent.trim() : '', type: isMovie ? 'فيلم' : 'مسلسل', status: '', url, src: 'tr', eps };
  arCache.set(m.id, m); return m;
}
const trEps = (m) => (m.eps || []).map(e => ({ num: e.num, tr: e.tr }));

/* ===== السيرفرات (نفس منطق loadLinks فـ eseek) ===== */
const trB64Text = (s) => {
  let b = decodeURIComponent(s).replace(/-/g, '+').replace(/_/g, '/'); while (b.length % 4) b += '=';
  return decodeURIComponent(escape(atob(b)));
};
function trEmbed(name, id) {
  const l = String(name || '').toLowerCase();
  if (l.includes('youtube')) return 'https://www.youtube.com/embed/' + id;
  if (l === 'express') return id;
  if (l.includes('daily')) return 'https://www.dailymotion.com/embed/video/' + id;
  if (l.includes('facebook')) return 'https://app.videas.fr/embed/media/' + id;
  if (l.includes('estream')) return 'https://arabveturk.com/embed-' + id + '.html';
  if (l.includes('arab hd') || l.includes('arabhd')) return 'https://v.turkvearab.com/embed-' + id + '.html';
  if (l.includes('red hd') || l.includes('redhd')) return 'https://iplayerhls.com/e/' + id;
  if (l.includes('pro hd') || l.includes('prohd')) return 'https://w.larhu.com/play.php?id=' + id;
  if (l === 'pro') return 'https://mdna.upns.online/#' + id;
  if (l.includes('ok')) return 'https://ok.ru/videoembed/' + id;
  if (l.includes('box')) return 'https://youdboox.com/embed-' + id + '.html';
  if (l.includes('now')) return 'https://extreamnow.org/embed-' + id + '.html';
  return null;
}
const trNorm = (u) => { u = String(u || '').trim(); return u.startsWith('//') ? 'https:' + u : /^https?:\/\//i.test(u) ? u : ''; };
function trUrlFromCode(txt) {
  if (!txt) return '';
  const d = new DOMParser().parseFromString(txt, 'text/html');
  const el = d.querySelector('iframe[src]') || d.querySelector('source[src]');
  if (el) return trNorm(el.getAttribute('src'));
  const a = d.querySelector('a[href]'); if (a) return trNorm(a.getAttribute('href'));
  const m = txt.match(/https?:\/\/[^\s"'<>]+/); return m ? m[0] : '';
}
async function trStreams(epUrl) {
  if (/^yt:/.test(String(epUrl))) return ytStreams(epUrl);
  const doc = await trHtml(epUrl);
  const a = doc.querySelector('a.fullscreen-clickable'), raw = a && a.getAttribute('href');
  if (!raw) return [];
  let target = trAbs(raw);
  const um = target.match(/[?&]url=([^&]+)/);
  if (um) { try { const x = decodeURIComponent(um[1]); const u = /^https?:/i.test(x) ? x : trB64Text(um[1]); if (/^https?:/i.test(u)) target = u; } catch {} }
  const out = [], seen = new Set();
  const add = (name, url) => { url = trNorm(url); if (!url || seen.has(url)) return; seen.add(url); out.push({ name: name || 'سيرفر', url }); };
  const pm = target.match(/[?&]post=([^&]+)/);
  if (pm) { try { (JSON.parse(trB64Text(pm[1])).servers || []).forEach(s => { const u = s && s.name && s.id && trEmbed(s.name, s.id); if (u) add(s.name, u); }); } catch {} }
  try {
    const d2 = new DOMParser().parseFromString(await window.api.html(target), 'text/html');
    d2.querySelectorAll('ul.serversList li').forEach(li => {
      const name = (li.getAttribute('data-name') || '').trim() || li.textContent.trim(), sid = (li.getAttribute('data-server') || '').trim();
      let u = '';
      if (!sid) { const code = li.querySelector('code'); u = trUrlFromCode(code ? (code.textContent || code.innerHTML) : ''); if (!u) { const l = li.querySelector('a'); u = l ? trNorm(l.getAttribute('href')) : ''; } }
      else u = trEmbed(name, sid);
      add(name, u);
    });
  } catch {}
  return out;
}


/* ===== المسلسلات المدبلجة: قوائم تشغيل YouTube (بدل CimaClub) =====
   باش تزيد مسلسل: زيد سطر فـ YT_DUB بـ { key, name, list } (list = معرّف قائمة التشغيل PL… أو رابط playlist/show) */
const YT_DUB = [
  // مسلسل بحلقات محدّدة يدوياً (بلا قائمة تشغيل): videos = [{ id: معرّف فيديو يوتيوب, title }] + poster اختياري. زيد حلقة = زيد سطر.
  { key: 'hajar-waraq-miqas', name: 'حجرة ورقة مقص', poster: 'assets/posters/hajar-waraq.jpg', videos: [
    { id: 'tjqm-6b9BvE', title: 'الحلقة 1' },
    { id: 'd1DDx_sEqEI', title: 'الحلقة 2' },
    { id: 'FSvb5jCS0xM', title: 'الحلقة 3' },
    { id: '4ZH1BiFFg9A', title: 'الحلقة 4' },
    { id: 'RLon0pT2BvU', title: 'الحلقة 5' }
  ] },
  { key: 'hayati-ana', name: 'حياتي أنا', poster: 'assets/posters/hayati-ana.jpg', videos: [
    { id: 'vgDPBhkrjw8', n: 1, title: 'الحلقة 1' },
    { id: 'LA5ETAoYD44', n: 2, title: 'الحلقة 2' },
    { id: 'EIaEDZYbkzs', n: 3, title: 'الحلقة 3' },
    { id: 'wQjmcfxs0-I', n: 4, title: 'الحلقة 4' },
    { id: '5-kQip7D_ng', n: 5, title: 'الحلقة 5' },
    { id: 'EUChzWql_BM', n: 6, title: 'الحلقة 6' },
    { id: 'fjKXm5eM6Ac', n: 7, title: 'الحلقة 7' },
    { id: 'gSInorDge3A', n: 8, title: 'الحلقة 8' },
    { id: 'GqBiv97h9gw', n: 9, title: 'الحلقة 9' },
    { id: '1stXx7AT0tU', n: 10, title: 'الحلقة 10' },
    { id: 'V29IjqmSVfk', n: 11, title: 'الحلقة 11' },
    { id: 'A2keIUAVY-o', n: 12, title: 'الحلقة 12' },
    { id: 'VopSk5_AOk8', n: 13, title: 'الحلقة 13' },
    { id: 'cnYUOhFZHN4', n: 14, title: 'الحلقة 14' },
    { id: 'X8WOsUBoOc0', n: 15, title: 'الحلقة 15' },
    { id: 'FUTna5gIZYw', n: 16, title: 'الحلقة 16' },
    { id: 'qjuUxdt78ps', n: 17, title: 'الحلقة 17' },
    { id: 'RUXBDTEo_g0', n: 18, title: 'الحلقة 18' }
  ] }
];
let ytDubLoaded = false;
async function ytDubLoad() {
  if (ytDubLoaded) return; ytDubLoaded = true;
  try {
    const d = await window.api.domains();
    ((d && d.dub) || []).forEach((x, i) => {
      if (!x || !x.name || !x.list) return;
      const key = String(x.key || ('u' + i + '-' + String(x.list).replace(/[^\w-]/g, '').slice(-8)));
      if (!YT_DUB.some(y => y.key === key || y.list === x.list)) YT_DUB.push({ key, name: String(x.name), list: String(x.list) });
    });
  } catch {}
}
const ytDubById = (id) => YT_DUB.find(x => 'yt:' + x.key === String(id));
const ytThumb = (v) => v ? `https://i.ytimg.com/vi/${v}/hqdefault.jpg` : '';
async function ytDubCards() {
  const out = await Promise.all(YT_DUB.map(async (d) => {
    let r = d.videos ? { videos: d.videos } : null; if (!r) try { r = await window.api.yt.playlist(d.list); } catch {}
    const m = { id: 'yt:' + d.key, name: d.name, nameEn: '', poster: d.poster || ytThumb(r && r.videos && r.videos[0] && r.videos[0].id), genres: 'مسلسل مدبلج', score: '', synopsis: '',
      type: 'مسلسل', status: '', url: '', src: 'yt', lastEp: r && r.videos ? String(r.videos.length) : '' };
    arCache.set(m.id, m); return m;
  }));
  return out;
}
async function ytDubDetails(id) {
  const d = ytDubById(id); if (!d) throw new Error('المسلسل غير موجود');
  const r = d.videos ? { videos: d.videos } : await window.api.yt.playlist(d.list);
  if (!r || !r.videos || !r.videos.length) throw new Error((r && r.error) || 'تعذّر جلب قائمة التشغيل من YouTube');
  const eps = r.videos.map((v, i) => ({ num: String(v.n || i + 1), title: v.title, tr: 'yt:' + v.id }));
  const m = { id, name: d.name, nameEn: '', poster: d.poster || ytThumb(r.videos[0].id), genres: 'مسلسل مدبلج', score: '', synopsis: '', type: 'مسلسل', status: '', url: '', src: 'yt', eps };
  arCache.set(m.id, m); return m;
}
const ytStreams = (epUrl) => [{ name: 'YouTube', url: 'https://www.youtube.com/embed/' + String(epUrl).slice(3) }];

/* ===== الرئيسية: أقسام + شبكة + تحميل المزيد ===== */
const TF = { sec: 'series', page: 0, busy: false, done: false, list: [], token: 0 };
async function trMore(reset) {
  if (reset) { TF.token++; TF.page = 0; TF.done = false; TF.list = []; TF.busy = false; const g = $('#tgrid'); if (g) g.innerHTML = ''; }
  if (TF.busy || TF.done || !$('#tgrid')) return;
  TF.busy = true; const tk = TF.token, mb = $('#tmore'), cnt = $('#tcount');
  if (mb) { mb.disabled = true; mb.textContent = 'جارٍ التحميل…'; }
  try {
    const seen = new Set(TF.list.map(x => x.id)); let fresh = [];
    for (let k = 0; k < 3 && !fresh.length; k++) {                       // إلا الصفحة كلها مكرّرة نجرّبو اللي موراها
      const p = TF.page + 1;
      let batch; try { batch = await trPage(TF.sec, p); } catch (e) { if (/HTTP 404/.test(String(e && e.message)) && p > 1) batch = []; else throw e; }
      if (tk !== TF.token) return;
      TF.page = p;
      if (!batch.length) { TF.done = true; break; }
      fresh = batch.filter(m => !seen.has(m.id));
    }
    TF.list.push(...fresh);
    const g = $('#tgrid'); if (g && fresh.length) { g.insertAdjacentHTML('beforeend', fresh.map(arCard).join('')); bindCards(); }
    if (cnt) cnt.textContent = TF.list.length ? TF.list.length + ' عنصر' : '';
    if (!TF.list.length && g) g.innerHTML = '<p class="mute">لا توجد نتائج.</p>';
  } catch (e) {
    if (tk === TF.token) { const g = $('#tgrid'); if (g && !TF.list.length) g.innerHTML = '<p class="mute">تعذّر جلب القائمة: ' + esc(errMsg(e)) + '</p>'; else toast('تعذّر تحميل المزيد'); }
  } finally {
    if (tk === TF.token) { TF.busy = false; if (mb) { mb.disabled = false; mb.textContent = 'تحميل المزيد'; mb.parentElement.style.display = TF.done ? 'none' : ''; } }
  }
}
/* ===== هيرو الصفحة الرئيسية: أول 5 مسلسلات (سلايدر تلقائي) ===== */
let trHeroTimer = null, TR_HERO = null;
async function trHeroItems() {
  if (TR_HERO && TR_HERO.length) return TR_HERO;
  let l = TF.sec === 'series' ? TF.list : [];
  if (!l.length) l = await trPage('series', 1).catch(() => []);
  TR_HERO = l.filter(m => m.poster).slice(0, 5);
  return TR_HERO;
}
async function trBuildHero() {
  clearInterval(trHeroTimer);
  const items = await trHeroItems();
  if (!items.length || !$('#tgrid') || !view.querySelector('.sec')) return;   // المستخدم خرج من الصفحة أو ما كاينش مسلسلات
  const DUR = 9000;
  const box = document.createElement('div');
  box.className = 'hhero';
  box.innerHTML = items.map((m, i) => `<div class="hslide" data-i="${i}"><div class="hbg" style="background-image:url('${esc(m.poster)}')"></div>
      <div class="hinner"><img class="hpost" src="${esc(m.poster)}" alt="">
      <div class="hbody"><h2>${esc(m.name)}</h2><p class="sub">مسلسل تركي</p>
      <div class="hmeta2"></div><p class="hdesc"></p>
      <div class="hbtns"><button class="hbtn ghost" data-id="${esc(m.id)}">التفاصيل</button><button class="hbtn go" data-id="${esc(m.id)}">${I.play} شاهد الآن</button></div></div></div></div>`).join('')
    + `<div class="hstrip"><small>أبرز المسلسلات</small><div class="row">${items.map((m, i) => `<button class="hth" data-i="${i}" style="background-image:url('${esc(m.poster)}')"><span>${esc(m.name)}</span></button>`).join('')}</div></div>`;
  if (typeof resumeCardHTML === 'function') { const rc = resumeCardHTML(); if (rc) { box.insertAdjacentHTML('beforeend', rc); resumeCardBind(box); } }
  view.insertBefore(box, view.firstChild);
  $('.wrap').classList.add('hh'); view.scrollTop = 0; $('header').classList.remove('solid');
  const slides = [...box.querySelectorAll('.hslide')], ths = [...box.querySelectorAll('.hth')], loaded = new Set();
  let cur = -1, paused = false;
  const fillDesc = async (i) => {                                          // الوصف كنجيبوه من صفحة المسلسل (مرة وحدة لكل سلايد)
    try {
      const d = await trDetails(items[i].id);
      const el = slides[i] && slides[i].querySelector('.hdesc');
      if (el && d && d.synopsis) el.textContent = d.synopsis;
    } catch {}
  };
  const show = (i) => {
    cur = (i + items.length) % items.length;
    slides.forEach((s, k) => s.classList.toggle('on', k === cur));
    ths.forEach((d, k) => d.classList.toggle('on', k === cur));
    if (!loaded.has(cur)) { loaded.add(cur); fillDesc(cur); }
  };
  box.querySelectorAll('.hbtn').forEach(b => b.onclick = () => openMeta('ar', b.dataset.id));
  ths.forEach(d => d.onclick = () => show(+d.dataset.i));
  box.onmouseenter = () => (paused = true); box.onmouseleave = () => (paused = false);
  show(0);
  let t0 = Date.now();
  trHeroTimer = setInterval(() => {
    if (!document.body.contains(box)) return clearInterval(trHeroTimer);
    if (paused) { t0 += 250; return; }
    if (Date.now() - t0 >= DUR) { t0 = Date.now(); show(cur + 1); }
  }, 250);
}
let trScrollBound = false;
async function trLoadCatalog(search) {
  setNav('nHome');
  if (search) {
    say('جارٍ البحث…');
    try {
      const r = await trSearch(search);
      view.innerHTML = `<div class="sec"><h3>نتائج: ${esc(search)} (${r.length})</h3>` + (r.length ? arGrid(r) : '<p class="mute">لا توجد نتائج.</p>') + '</div>';
      bindCards();
    } catch (e) { say('خطأ: ' + errMsg(e)); }
    return;
  }
  const chips = TR_SECS.map(([v, n]) => `<button class="chip${v === TF.sec ? ' on' : ''}" data-sec="${v}">${CHIP_ICONS[TR_ICON[v]] || ''}${n}</button>`).join('');
  view.innerHTML = `<div class="sec"><div class="fbar"><div class="chips" id="fsec">${chips}</div><span class="mute" id="tcount"></span></div>
    <div class="grid" id="tgrid"></div>
    <div style="text-align:center;margin-top:26px"><button class="primary" id="tmore">تحميل المزيد</button></div></div>`;
  $('.wrap').classList.remove('hh'); view.scrollTop = 0;
  view.querySelectorAll('#fsec .chip').forEach(c => c.onclick = () => {
    TF.sec = c.dataset.sec; view.querySelectorAll('#fsec .chip').forEach(x => x.classList.toggle('on', x === c)); trMore(true);
  });
  $('#tmore').onclick = () => trMore();
  if (!trScrollBound) { trScrollBound = true; view.addEventListener('scroll', () => { if ($('#tgrid') && view.scrollTop + view.clientHeight > view.scrollHeight - 400) trMore(); }); }
  await trMore(true);
  trBuildHero();
}
