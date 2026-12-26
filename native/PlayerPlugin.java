package com.wayanime.app;

import android.app.Activity;
import android.os.Handler;
import android.os.Looper;
import android.view.ViewGroup;
import android.webkit.CookieManager;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.io.ByteArrayInputStream;
import java.util.*;

/** proxy: تشغيل الروابط التي تتطلب ترويسات. sniff: التقاط رابط الفيديو من صفحة خادم غير معروف. */
@CapacitorPlugin(name = "Player")
public class PlayerPlugin extends Plugin {

    @PluginMethod
    public void proxy(PluginCall call) {
        try {
            JSObject h = call.getObject("headers", new JSObject());
            Map<String, String> m = new HashMap<>();
            for (Iterator<String> k = h.keys(); k.hasNext(); ) { String n = k.next(); m.put(n, h.getString(n)); }
            boolean hls = Boolean.TRUE.equals(call.getBoolean("hls", false));
            call.resolve(new JSObject().put("url", StreamProxy.get().add(call.getString("url"), m, hls)));
        } catch (Exception e) { call.reject(String.valueOf(e.getMessage())); }
    }

    @PluginMethod
    public void sniff(PluginCall call) {
        final String page = call.getString("url", "");
        final Activity a = getActivity();
        a.runOnUiThread(() -> {
            try {
                final WebView w = new WebView(a);
                final Handler main = new Handler(Looper.getMainLooper());
                final boolean[] done = {false};
                WebSettings s = w.getSettings();
                s.setJavaScriptEnabled(true);
                s.setDomStorageEnabled(true);
                s.setMediaPlaybackRequiresUserGesture(false);
                final String agent = s.getUserAgentString().replace("; wv", "");
                s.setUserAgentString(agent);
                CookieManager.getInstance().setAcceptThirdPartyCookies(w, true);

                final Runnable giveUp = () -> {
                    if (done[0]) return;
                    done[0] = true;
                    destroy(w);
                    call.resolve(new JSObject());
                };
                w.setWebViewClient(new WebViewClient() {
                    @Override
                    public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest req) {
                        final String u = req.getUrl().toString();
                        String p = String.valueOf(req.getUrl().getPath()).toLowerCase(Locale.US);
                        if (!(p.endsWith(".m3u8") || p.endsWith(".mp4") || p.endsWith("master.txt"))) return null;
                        final Map<String, String> sent = req.getRequestHeaders();
                        main.post(() -> {
                            if (done[0]) return;
                            done[0] = true;
                            main.removeCallbacks(giveUp);
                            JSObject h = new JSObject();
                            h.put("User-Agent", agent);
                            h.put("Referer", sent.containsKey("Referer") ? sent.get("Referer") : page);
                            if (sent.containsKey("Origin")) h.put("Origin", sent.get("Origin"));
                            String ck = CookieManager.getInstance().getCookie(u);
                            if (ck != null) h.put("Cookie", ck);
                            destroy(w);
                            call.resolve(new JSObject().put("url", u).put("headers", h).put("hls", !u.toLowerCase(Locale.US).contains(".mp4")));
                        });
                        return new WebResourceResponse("text/plain", "utf-8", new ByteArrayInputStream(new byte[0]));
                    }
                    @Override
                    public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest req) {
                        // منع إعلانات التحويل إلى صفحات أخرى
                        return !req.isRedirect();
                    }
                    @Override
                    public void onPageFinished(WebView v, String url) {
                        String js = "(function(){var n=0,t=setInterval(function(){document.querySelectorAll('video').forEach(function(x){x.muted=true;x.play&&x.play()});"
                                + "var b=document.querySelector('.jw-icon-display,.vjs-big-play-button,.plyr__control--overlaid,#vplayer,.play-button,.playbtn,[class*=play]');"
                                + "b&&b.click();if(++n>8)clearInterval(t)},1500)})()";
                        v.evaluateJavascript(js, null);
                    }
                });
                // تُوضع خلف واجهة التطبيق فلا يراها المستخدم
                ((ViewGroup) a.findViewById(android.R.id.content)).addView(w, 0, new ViewGroup.LayoutParams(-1, -1));
                main.postDelayed(giveUp, 18000);
                w.loadUrl(page);
            } catch (Exception e) { call.reject(String.valueOf(e.getMessage())); }
        });
    }

    private static void destroy(WebView w) {
        w.stopLoading();
        if (w.getParent() != null) ((ViewGroup) w.getParent()).removeView(w);
        w.destroy();
    }
}
