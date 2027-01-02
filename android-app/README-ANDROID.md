# SUNanime — نسخة أندرويد (Capacitor)

نفس الواجهة (`index.html` + `renderer.js`) كتخدم داخل WebView. الطلبات ديال `main.js` (Animeify، WitAnime، AniList، Stardima، المانجا، الحساب…) كتتشغّل فـ الهاتف عبر HTTP أصلي (بلا CORS) بفضل `bridge/`. ما تبدّل والو فـ `main.js` / `renderer.js`.

## بناء الـ APK بلا Android Studio (GitHub Actions)
1. ارفع كامل مجلد SUNanime (فيه `android-app/` و`.github/`) لريبو على GitHub.
2. Actions ← **Build Android APK** ← Run workflow.
3. نزّل `SUNanime-android-apk` ← `app-debug.apk` وثبّتو فـ الهاتف (فعّل «تثبيت من مصادر غير معروفة»).

## بناء محلي
شرط: Node 18+، JDK 17، Android SDK (أو Android Studio).
```
cd android-app
npm install
npm run apk        # الناتج: android/app/build/outputs/apk/debug/app-debug.apk
npm run open       # أو افتح المشروع فـ Android Studio
```
كل ما بدّلتي شي حاجة فـ `index.html`/`renderer.js`/`main.js`: `npm run sync`.
