package com.sunanime.app;

import android.content.pm.ActivityInfo;
import android.os.Bundle;
import android.webkit.JavascriptInterface;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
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
                    }
                });
            }
        }, "SunOrient");
    }
}
