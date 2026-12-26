package com.wayanime.app;

import android.Manifest;
import android.content.ClipData;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.net.Uri;
import android.os.Build;

import androidx.core.app.ActivityCompat;
import androidx.core.content.FileProvider;
import androidx.work.Constraints;
import androidx.work.ExistingPeriodicWorkPolicy;
import androidx.work.NetworkType;
import androidx.work.PeriodicWorkRequest;
import androidx.work.WorkManager;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.concurrent.TimeUnit;

@CapacitorPlugin(name = "Notify")
public class NotifyPlugin extends Plugin {

    private static final String WORK_NAME = "wa_episode_check";

    @Override
    public void load() {
        handleOpen(getActivity().getIntent());
    }

    @Override
    protected void handleOnNewIntent(Intent intent) {
        handleOpen(intent);
    }

    private void handleOpen(Intent intent) {
        if (intent == null || !intent.hasExtra("wa_id")) return;
        JSObject o = new JSObject();
        o.put("id", intent.getStringExtra("wa_id"));
        o.put("name", intent.getStringExtra("wa_name"));
        o.put("poster", intent.getStringExtra("wa_poster"));
        o.put("ep", intent.getStringExtra("wa_ep"));
        intent.removeExtra("wa_id");
        notifyListeners("open", o, true);
    }

    @PluginMethod
    public void share(PluginCall call) {
        String text = call.getString("text", "");
        String image = call.getString("image", "");
        new Thread(() -> {
            Uri poster = image.startsWith("http") ? download(image) : null;
            Intent send = new Intent(Intent.ACTION_SEND);
            send.putExtra(Intent.EXTRA_TEXT, text);
            if (poster == null) {
                send.setType("text/plain");
            } else {
                send.setType("image/jpeg");
                send.putExtra(Intent.EXTRA_STREAM, poster);
                send.setClipData(ClipData.newRawUri("", poster));
                send.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            }
            getActivity().runOnUiThread(() -> {
                getActivity().startActivity(Intent.createChooser(send, "مشاركة"));
                call.resolve();
            });
        }).start();
    }

    /** ينزل البوستر إلى الكاش ويحوله إلى JPEG. يرجع null إذا فشل (تتم المشاركة بالنص فقط). */
    private Uri download(String url) {
        try {
            HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
            c.setConnectTimeout(8000);
            c.setReadTimeout(8000);
            c.setRequestProperty("User-Agent", "Mozilla/5.0");
            try (InputStream in = c.getInputStream()) {
                Bitmap bmp = BitmapFactory.decodeStream(in);
                if (bmp == null) return null;
                File f = new File(getContext().getCacheDir(), "share_poster.jpg");
                try (FileOutputStream out = new FileOutputStream(f)) {
                    bmp.compress(Bitmap.CompressFormat.JPEG, 92, out);
                }
                return FileProvider.getUriForFile(getContext(), getContext().getPackageName() + ".fileprovider", f);
            } finally {
                c.disconnect();
            }
        } catch (Exception e) {
            return null;
        }
    }

    @PluginMethod
    public void setEnabled(PluginCall call) {
        WorkManager wm = WorkManager.getInstance(getContext());
        if (!call.getBoolean("enabled", true)) {
            wm.cancelUniqueWork(WORK_NAME);
            call.resolve();
            return;
        }
        if (Build.VERSION.SDK_INT >= 33 && getContext().checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS)
                != PackageManager.PERMISSION_GRANTED) {
            ActivityCompat.requestPermissions(getActivity(), new String[]{Manifest.permission.POST_NOTIFICATIONS}, 7001);
        }
        Constraints net = new Constraints.Builder().setRequiredNetworkType(NetworkType.CONNECTED).build();
        PeriodicWorkRequest req = new PeriodicWorkRequest.Builder(EpisodeWorker.class, 30, TimeUnit.MINUTES)
                .setConstraints(net)
                .build();
        wm.enqueueUniquePeriodicWork(WORK_NAME, ExistingPeriodicWorkPolicy.KEEP, req);
        call.resolve();
    }

    @PluginMethod
    public void show(PluginCall call) {
        String id = call.getString("id", "");
        String title = call.getString("title", "");
        String body = call.getString("body", "");
        String image = call.getString("image", "");
        float ep = call.getFloat("ep", 0f);
        Context ctx = getContext();
        SharedPreferences p = ctx.getSharedPreferences(EpisodeWorker.PREFS, Context.MODE_PRIVATE);
        // باش ما يتكررش نفس الإشعار من الفحص فـ الخلفية
        if (ep > 0 && p.getFloat("ep_" + id, 0) >= ep) {
            call.resolve();
            return;
        }
        if (ep > 0) p.edit().putFloat("ep_" + id, ep).apply();
        new Thread(() -> EpisodeWorker.show(ctx, id, title, body, image, ep > 0 ? EpisodeWorker.num(ep) : "")).start();
        call.resolve();
    }
}
