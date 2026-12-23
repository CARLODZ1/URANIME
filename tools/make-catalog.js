// يتشغل وحدو فـ GitHub (npm install): يجيب فهرس الأنمي ويحطو فـ www/catalog.json داخل الـ APK
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');

async function main() {
  // نستعملو نفس كود Animeify تاع التطبيق باش ما يكونش مكرر
  const src = fs.readFileSync(path.join(root, 'www/android-api.js'), 'utf8');
  const code = src.slice(src.indexOf('const UA ='), src.indexOf("ipcMain.handle('ar:list'"));
  const arList = new Function(code + '; return arList;')();
  const got = new Map();
  for (const type of ['SERIES', 'MOVIE']) {
    for (let from = 0, page = 0; page < 300; page++) {
      let r = null;
      for (let t = 0; t < 3 && !r; t++) r = await arList({ type, from, limit: 50 }).catch(() => null);
      if (!r) break;
      const fresh = r.filter((m) => !got.has(m.id));
      if (!fresh.length) break;
      fresh.forEach((m) => got.set(m.id, { id: m.id, name: m.name, nameEn: m.nameEn || '', poster: m.poster, genres: m.genres || '', score: m.score || '', type }));
      from += r.length;
    }
  }
  console.log('CATALOG: ' + got.size + ' anime');
  if (got.size) fs.writeFileSync(path.join(root, 'www/catalog.json'), JSON.stringify([...got.values()]));
}
main().catch((e) => console.log('CATALOG failed: ' + e.message));
