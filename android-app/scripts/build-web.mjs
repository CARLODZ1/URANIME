// كيجمّع الواجهة + الجسر فـ www/ (باش Capacitor يحطو فـ الـ APK)
import { build } from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');        // android-app
const src = path.resolve(root, '..');         // مجلد SUNanime
const www = path.join(root, 'www');
const ver = JSON.parse(fs.readFileSync(path.join(src, 'package.json'), 'utf8')).version;

fs.rmSync(www, { recursive: true, force: true });
fs.mkdirSync(www, { recursive: true });
const cp = (rel) => fs.cpSync(path.join(src, rel), path.join(www, rel), { recursive: true });
['renderer.js', 'watchparty.js', 'turkish.js', 'sunshine-fx.js', 'netflix.js', 'assets', 'fonts'].forEach(cp);
fs.rmSync(path.join(www, 'assets', 'itachi.mp4'), { force: true }); // غير إلا ما كان مستعمل فـ الكود (تقدر تمسح هاد السطر)

const stub = (n) => path.join(root, 'bridge', `stub-${n}.js`);
await build({
  entryPoints: [path.join(root, 'bridge', 'entry.js')],
  outfile: path.join(www, 'bridge.js'),
  bundle: true, format: 'iife', platform: 'browser', target: 'chrome100', minify: false, logLevel: 'info',
  define: { __dirname: '"/"', __filename: '"/main.js"', __APP_VERSION__: JSON.stringify(ver), 'process.env.NODE_ENV': '"production"' },
  alias: {
    electron: path.join(root, 'bridge', 'electron-mock.js'),
    fs: stub('fs'), os: stub('os'), http: stub('http'), child_process: stub('child_process'), url: stub('url'), crypto: stub('crypto'),
    path: 'path-browserify', webtorrent: stub('webtorrent'), 'ffmpeg-static': stub('ffmpeg')
  },
  plugins: [{ name: 'expose-ref', setup(b) { b.onLoad({ filter: /[\\/]main\.js$/ }, (a) => { let t = fs.readFileSync(a.path, 'utf8'); if (!/const dlRefFor = /.test(t)) throw new Error('dlRefFor ما لقيتوش فـ main.js'); return { contents: t + '\nglobalThis.__refFor = dlRefFor;\n', loader: 'js', resolveDir: path.dirname(a.path) }; }); } }, { name: 'discord-stub', setup(b) { b.onResolve({ filter: /(^|\/)discord(\.js)?$/ }, () => ({ path: stub('discord') })); } }],
  nodePaths: [path.join(root, 'node_modules')]
});

// index.html: نحطو الجسر قبل renderer، CSP يسمح بالسكريبتات المحلية، وفيو-بورت للهاتف
let html = fs.readFileSync(path.join(src, 'index.html'), 'utf8');
html = html.replace(/<meta name="viewport"[^>]*>/, '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">');
html = html.replace(/(<meta http-equiv="Content-Security-Policy" content=")([^"]*)(")/, (_m, a, c, z) => {
  if (!/script-src/.test(c)) c += "; script-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net";
  return a + c.replace(/img-src ([^;]*)/, "img-src $1 blob:") + z;
});
html = html.replace('<script src="renderer.js"></script>', '<script src="bridge.js"></script>\n<script src="renderer.js"></script>');
fs.copyFileSync(path.join(root, 'android-ui.js'), path.join(www, 'android-ui.js'));
fs.copyFileSync(path.join(root, 'sw.js'), path.join(www, 'sw.js'));
html = html.replace('<script src="renderer.js"></script>', '<script src="renderer.js"></script>\n<script src="android-ui.js"></script>');
html = html.replace('</head>', '<link rel="stylesheet" href="android.css">\n</head>');
fs.writeFileSync(path.join(www, 'index.html'), html);
fs.copyFileSync(path.join(root, 'android.css'), path.join(www, 'android.css'));
console.log('www/ جاهز — النسخة', ver);
