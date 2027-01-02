package com.sunanime.app;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.job.JobInfo;
import android.app.job.JobParameters;
import android.app.job.JobScheduler;
import android.app.job.JobService;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;
import java.net.URLDecoder;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

// يفحص «آخر الحلقات» كل ساعة تقريباً ويبعت إشعار، حتى والتطبيق مغلوق
public class NewEpisodesJob extends JobService {
    static final String PREFS = "news";

    static void schedule(Context c) {
        JobScheduler s = (JobScheduler) c.getSystemService(Context.JOB_SCHEDULER_SERVICE);
        if (s == null || s.getPendingJob(501) != null) return;
        s.schedule(new JobInfo.Builder(501, new ComponentName(c, NewEpisodesJob.class))
                .setPeriodic(60L * 60 * 1000)
                .setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY)
                .build());
    }

    @Override
    public boolean onStartJob(final JobParameters params) {
        new Thread(new Runnable() {
            @Override
            public void run() {
                try { check(); } catch (Exception e) { android.util.Log.w("AniNews", e); }
                jobFinished(params, false);
            }
        }).start();
        return true;
    }

    @Override
    public boolean onStopJob(JobParameters params) {
        return true;
    }

    private void check() throws Exception {
        SharedPreferences p = getSharedPreferences(PREFS, MODE_PRIVATE);
        String base = p.getString("base", "");
        if (!p.getBoolean("on", true) || !base.startsWith("http")) return;

        HttpURLConnection h = (HttpURLConnection) new URL(base.replaceAll("/+$", "") + "/episode/").openConnection();
        h.setConnectTimeout(15000);
        h.setReadTimeout(15000);
        h.setRequestProperty("User-Agent", "Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 Chrome/120 Mobile Safari/537.36");
        if (h.getResponseCode() != 200) return;
        StringBuilder html = new StringBuilder();
        try (BufferedReader r = new BufferedReader(new InputStreamReader(h.getInputStream(), "UTF-8"))) {
            String line;
            while ((line = r.readLine()) != null) html.append(line).append('\n');
        }

        LinkedHashSet<String> now = new LinkedHashSet<>();
        Matcher m = Pattern.compile("/episode/(?!page/)([^\"'/?#<> ]+)").matcher(html);
        while (m.find()) now.add(m.group(1));
        if (now.isEmpty()) return;

        String old = p.getString("seen", "");
        List<String> fresh = new ArrayList<>();
        for (String slug : now) if (!old.contains("|" + slug + "|")) fresh.add(slug);

        StringBuilder seen = new StringBuilder("|");
        for (String slug : now) seen.append(slug).append('|');
        if (old.length() < 20000) seen.append(old);
        p.edit().putString("seen", seen.toString()).apply();

        // أول مرة نحفظو برك، وإلا كان التطبيق محلول ما نزعجوش
        if (old.isEmpty() || fresh.isEmpty() || CacheCleanJob.appOpen) return;
        StringBuilder names = new StringBuilder();
        for (int i = 0; i < fresh.size() && i < 3; i++) {
            if (i > 0) names.append("، ");
            names.append(URLDecoder.decode(fresh.get(i), "UTF-8").replace('-', ' '));
        }
        show(fresh.size() == 1 ? "حلقة جديدة" : "حلقات جديدة: " + fresh.size(), names.toString());
    }

    private void show(String title, String body) {
        NotificationManager n = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
        Notification.Builder b;
        if (Build.VERSION.SDK_INT >= 26) {
            n.createNotificationChannel(new NotificationChannel("episodes", "الحلقات الجديدة", NotificationManager.IMPORTANCE_DEFAULT));
            b = new Notification.Builder(this, "episodes");
        } else {
            b = new Notification.Builder(this);
        }
        PendingIntent open = PendingIntent.getActivity(this, 0, new Intent(this, MainActivity.class),
                PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        n.notify(501, b.setSmallIcon(android.R.drawable.stat_notify_more)
                .setContentTitle(title)
                .setContentText(body)
                .setStyle(new Notification.BigTextStyle().bigText(body))
                .setContentIntent(open)
                .setAutoCancel(true)
                .build());
    }
}
