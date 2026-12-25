package com.wayanime.app;

import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.os.Build;
import android.util.Log;

import androidx.annotation.NonNull;
import androidx.core.app.NotificationCompat;
import androidx.work.Worker;
import androidx.work.WorkerParameters;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.net.URLEncoder;

/** يفحص آخر الحلقات حتى والتطبيق مغلق، ولا ينبه إلا للحلقة التي فيها رابط مشاهدة. */
public class EpisodeWorker extends Worker {

    private static final String TAG = "WA-EpisodeWorker";
    private static final String CHANNEL_ID = "wa_episodes";
    static final String PREFS = "wa_notify";
    private static final int CHECK = 20;      // عدد الأنميات من قسم "الأحدث"
    private static final int MAX_NOTIFS = 5;  // أقصى عدد إشعارات فـ المرة

    public EpisodeWorker(@NonNull Context context, @NonNull WorkerParameters params) {
        super(context, params);
    }

    @NonNull
    @Override
    public Result doWork() {
        try {
            SharedPreferences p = getApplicationContext().getSharedPreferences(PREFS, Context.MODE_PRIVATE);
            JSONObject cred = new JSONObject(request("https://api.ani-cli-arabic.dev/credentials", null,
                    "6rK9z0XyW8vQ3J7pL2mN4sB1tH5gD0fA"));
            String base = cred.getString("ANI_CLI_AR_API_BASE").replaceAll("/+$", "") + "/";
            String token = "&Token=" + enc(cred.getString("ANI_CLI_AR_TOKEN"));
            String thumbs = cred.optString("THUMBNAILS_BASE_URL", "");

            JSONArray latest = new JSONArray(request(base + "anime/load_latest_anime.php",
                    "UserId=0&Language=English&From=0" + token, null));
            boolean first = !p.getBoolean("init", false);
            int sent = 0;

            for (int i = 0; i < Math.min(latest.length(), CHECK) && !isStopped(); i++) {
                try {
                    JSONObject a = latest.getJSONObject(i);
                    String id = a.optString("AnimeId", a.optString("id"));
                    if (id.isEmpty()) continue;
                    float max = linkedMax(new JSONArray(request(base + "episodes/load_episodes.php",
                            "AnimeID=" + enc(id) + token, null)));
                    String key = "ep_" + id;
                    boolean known = p.contains(key);
                    float old = p.getFloat(key, 0);
                    if (!first && max > 0 && (!known || max > old)) {
                        if (sent >= MAX_NOTIFS) continue;   // يبقى للفحص القادم
                        String name = first(a, "AR_Title", "anime_name", "EN_Title", "Title");
                        String th = first(a, "Thumbnail", "CoverImage");
                        if (!th.isEmpty() && !th.startsWith("http")) th = thumbs + th;
                        show(getApplicationContext(), id, name, "الحلقة " + num(max) + " متوفرة الآن", th, num(max));
                        sent++;
                    }
                    p.edit().putFloat(key, Math.max(max, old)).apply();
                } catch (Exception e) {
                    Log.w(TAG, "skip anime", e);
                }
            }
            p.edit().putBoolean("init", true).apply();
            return Result.success();
        } catch (Exception e) {
            Log.e(TAG, "check failed", e);
            return Result.retry();
        }
    }

    private static float linkedMax(JSONArray eps) {
        float max = 0;
        for (int i = 0; i < eps.length(); i++) {
            JSONObject e = eps.optJSONObject(i);
            if (e == null || (first(e, "FRFhdQ", "FRLink", "FRLowQ")).isEmpty()) continue;
            try { max = Math.max(max, Float.parseFloat(e.optString("Episode"))); } catch (NumberFormatException ignored) { }
        }
        return max;
    }

    private static String first(JSONObject o, String... keys) {
        for (String k : keys) {
            String v = o.isNull(k) ? "" : o.optString(k).trim();
            if (!v.isEmpty()) return v;
        }
        return "";
    }

    static String num(float f) {
        return f == (int) f ? String.valueOf((int) f) : String.valueOf(f);
    }

    private static String enc(String s) throws Exception {
        return URLEncoder.encode(s, "UTF-8");
    }

    private static String request(String url, String form, String key) throws Exception {
        HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
        c.setConnectTimeout(10000);
        c.setReadTimeout(15000);
        c.setRequestProperty("User-Agent", "AniCliAr/2.0");
        if (key != null) c.setRequestProperty("X-Auth-Key", key);
        try {
            if (form != null) {
                c.setDoOutput(true);
                c.setRequestProperty("Content-Type", "application/x-www-form-urlencoded");
                try (OutputStream out = c.getOutputStream()) { out.write(form.getBytes("UTF-8")); }
            }
            if (c.getResponseCode() != 200) throw new Exception("HTTP " + c.getResponseCode());
            try (InputStream in = c.getInputStream()) {
                ByteArrayOutputStream b = new ByteArrayOutputStream();
                byte[] buf = new byte[8192];
                for (int n; (n = in.read(buf)) > 0; ) b.write(buf, 0, n);
                return b.toString("UTF-8");
            }
        } finally {
            c.disconnect();
        }
    }

    static void show(Context ctx, String id, String title, String body, String image, String ep) {
        NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
        if (Build.VERSION.SDK_INT >= 26) {
            nm.createNotificationChannel(new NotificationChannel(
                    CHANNEL_ID, "حلقات جديدة", NotificationManager.IMPORTANCE_DEFAULT));
        }
        Intent intent = ctx.getPackageManager().getLaunchIntentForPackage(ctx.getPackageName());
        intent.addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP);
        intent.putExtra("wa_id", id);
        intent.putExtra("wa_ep", ep);
        intent.putExtra("wa_name", title);
        intent.putExtra("wa_poster", image);
        PendingIntent pi = PendingIntent.getActivity(ctx, id.hashCode(), intent,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);

        NotificationCompat.Builder b = new NotificationCompat.Builder(ctx, CHANNEL_ID)
                .setSmallIcon(android.R.drawable.ic_media_play)
                .setContentTitle(title)
                .setContentText(body)
                .setContentIntent(pi)
                .setAutoCancel(true);
        if (image != null && image.startsWith("http")) {
            try (InputStream in = new URL(image).openStream()) {
                Bitmap bmp = BitmapFactory.decodeStream(in);
                if (bmp != null) b.setLargeIcon(bmp);
            } catch (Exception ignored) { }
        }
        nm.notify(id.hashCode(), b.build());
    }
}
