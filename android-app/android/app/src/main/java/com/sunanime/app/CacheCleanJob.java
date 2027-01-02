package com.sunanime.app;

import android.app.job.JobInfo;
import android.app.job.JobParameters;
import android.app.job.JobScheduler;
import android.app.job.JobService;
import android.content.ComponentName;
import android.content.Context;

import java.io.File;

// كاش التطبيق: حتى لـ 500 ميغا، ويتنظف حتى والتطبيق مغلوق
public class CacheCleanJob extends JobService {
    static final long LIMIT = 500L * 1024 * 1024;
    static volatile boolean appOpen = false;

    static void schedule(Context c) {
        JobScheduler s = (JobScheduler) c.getSystemService(Context.JOB_SCHEDULER_SERVICE);
        if (s == null || s.getPendingJob(500) != null) return;
        s.schedule(new JobInfo.Builder(500, new ComponentName(c, CacheCleanJob.class))
                .setPeriodic(12L * 60 * 60 * 1000)
                .build());
    }

    // نمسحو غير الكاش: المفضلة والسجل والتحميلات ما نقيسوهمش
    static void trim(Context c) {
        File[] dirs = {
                c.getCacheDir(),
                new File(c.getApplicationInfo().dataDir, "app_webview/Default/Service Worker/CacheStorage")
        };
        long total = 0;
        for (File d : dirs) total += size(d);
        if (total <= LIMIT) return;
        for (File d : dirs) clear(d);
    }

    private static long size(File f) {
        File[] list = f.listFiles();
        if (list == null) return f.isFile() ? f.length() : 0;
        long n = 0;
        for (File x : list) n += size(x);
        return n;
    }

    private static void clear(File dir) {
        File[] list = dir.listFiles();
        if (list == null) return;
        for (File x : list) {
            if (x.isDirectory()) clear(x);
            x.delete();
        }
    }

    @Override
    public boolean onStartJob(final JobParameters params) {
        if (appOpen) return false;
        new Thread(new Runnable() {
            @Override
            public void run() {
                trim(getApplicationContext());
                jobFinished(params, false);
            }
        }).start();
        return true;
    }

    @Override
    public boolean onStopJob(JobParameters params) {
        return false;
    }
}
