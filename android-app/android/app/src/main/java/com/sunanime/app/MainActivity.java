package com.sunanime.app;

import android.content.pm.ActivityInfo;
import android.os.Bundle;
import android.webkit.JavascriptInterface;

import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        // تنظيف الكاش قبل ما يتحل الـ WebView، وبرمجة التنظيف الدوري
        if (!CacheCleanJob.appOpen) CacheCleanJob.trim(this);
        CacheCleanJob.appOpen = true;
        CacheCleanJob.schedule(this);
        super.onCreate(savedInstanceState);
        NewEpisodesJob.schedule(this);
        if (android.os.Build.VERSION.SDK_INT >= 33) requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"}, 33);
        // الواجهة تعطينا رابط المصدر وإعداد الإشعارات
        getBridge().getWebView().addJavascriptInterface(new Object() {
            @JavascriptInterface
            public void save(String base, boolean on) {
                getSharedPreferences(NewEpisodesJob.PREFS, MODE_PRIVATE).edit().putString("base", base).putBoolean("on", on).apply();
            }
        }, "AniNews");
        // شريط الحالة وأزرار النظام بلون التطبيق
        getWindow().setStatusBarColor(android.graphics.Color.parseColor("#09061A"));
        getWindow().setNavigationBarColor(android.graphics.Color.parseColor("#120D2E"));
        if (android.os.Build.VERSION.SDK_INT >= 29) getWindow().setNavigationBarContrastEnforced(false);
        WindowInsetsControllerCompat sys = WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView());
        sys.setAppearanceLightStatusBars(false);
        sys.setAppearanceLightNavigationBars(false);
        // زر ملء الشاشة فـ المشغّل كيقلب الشاشة (landscape) وكيرجعها عادية عند الخروج
        getBridge().getWebView().addJavascriptInterface(new Object() {
            @JavascriptInterface
            public void landscape(final boolean on) {
                runOnUiThread(new Runnable() {
                    @Override
                    public void run() {
                        setRequestedOrientation(on
                                ? ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE
                                : ActivityInfo.SCREEN_ORIENTATION_UNSPECIFIED);
                        // نخبّيو شريط الحالة وأزرار النظام أثناء المشاهدة
                        WindowInsetsControllerCompat bars = WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView());
                        bars.setSystemBarsBehavior(WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
                        if (on) bars.hide(WindowInsetsCompat.Type.systemBars());
                        else bars.show(WindowInsetsCompat.Type.systemBars());
                    }
                });
            }
        }, "SunOrient");
    }

    @Override
    public void onDestroy() {
        CacheCleanJob.appOpen = false;
        super.onDestroy();
    }
}
