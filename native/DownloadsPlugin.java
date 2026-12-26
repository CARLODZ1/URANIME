package com.wayanime.app;

import android.app.DownloadManager;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.database.Cursor;
import android.net.Uri;
import android.os.Environment;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.*;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.*;
import java.util.concurrent.*;
import javax.crypto.Cipher;
import javax.crypto.spec.IvParameterSpec;
import javax.crypto.spec.SecretKeySpec;

/** تحميل حقيقي: MP4/MKV بواسطة DownloadManager (في الخلفية)، وبثّ HLS بتحميل المقاطع ودمجها (يتطلب بقاء التطبيق مفتوحاً). */
@CapacitorPlugin(name = "Downloads")
public class DownloadsPlugin extends Plugin {
    private final ExecutorService pool = Executors.newFixedThreadPool(2);
    private final Map<String, Boolean> active = new ConcurrentHashMap<>(); // id -> ملغى؟

    private SharedPreferences prefs() { return getContext().getSharedPreferences("wa_downloads", Context.MODE_PRIVATE); }
    private DownloadManager dm() { return (DownloadManager) getContext().getSystemService(Context.DOWNLOAD_SERVICE); }
    private File dir() {
        File d = getContext().getExternalFilesDir(Environment.DIRECTORY_MOVIES);
        if (d != null && !d.exists()) d.mkdirs();
        return d;
    }

    private synchronized JSONArray readList() {
        try { return new JSONArray(prefs().getString("list", "[]")); } catch (Exception e) { return new JSONArray(); }
    }
    private synchronized void put(JSONObject item) {
        JSONArray a = readList(), out = new JSONArray();
        boolean found = false;
        for (int i = 0; i < a.length(); i++) {
            JSONObject o = a.optJSONObject(i);
            if (o.optString("id").equals(item.optString("id"))) { out.put(item); found = true; } else out.put(o);
        }
        if (!found) out.put(item);
        prefs().edit().putString("list", out.toString()).apply();
    }
    private synchronized JSONObject take(String id, boolean remove) {
        JSONArray a = readList(), out = new JSONArray();
        JSONObject hit = null;
        for (int i = 0; i < a.length(); i++) {
            JSONObject o = a.optJSONObject(i);
            if (o.optString("id").equals(id)) { hit = o; if (!remove) out.put(o); } else out.put(o);
        }
        if (remove) prefs().edit().putString("list", out.toString()).apply();
        return hit;
    }

    @PluginMethod
    public void start(PluginCall call) {
        try {
            String url = call.getString("url"), title = call.getString("title", "episode");
            JSObject h = call.getObject("headers", new JSObject());
            boolean hls = Boolean.TRUE.equals(call.getBoolean("hls", false));
            if (url == null || !url.startsWith("http")) { call.reject("رابط غير صالح"); return; }
            String id = String.valueOf(System.currentTimeMillis());
            String base = title.replaceAll("[\\\\/:*?\"<>|\\n\\r]", " ").trim();
            if (base.length() > 80) base = base.substring(0, 80);
            JSONObject it = new JSONObject().put("id", id).put("title", title).put("status", "running").put("progress", 0);
            if (hls) {
                File out = new File(dir(), base + " " + id + ".ts");
                it.put("type", "hls").put("file", out.getAbsolutePath());
                put(it);
                active.put(id, false);
                pool.execute(() -> runHls(it, url, h, out));
            } else {
                String ext = url.toLowerCase().contains(".mkv") ? ".mkv" : ".mp4";
                File out = new File(dir(), base + " " + id + ext);
                DownloadManager.Request r = new DownloadManager.Request(Uri.parse(url));
                for (Iterator<String> k = h.keys(); k.hasNext(); ) { String n = k.next(); r.addRequestHeader(n, h.getString(n)); }
                r.setTitle(title);
                r.setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED);
                r.setDestinationUri(Uri.fromFile(out));
                it.put("type", "dm").put("file", out.getAbsolutePath()).put("dm", dm().enqueue(r));
                put(it);
            }
            String poster = call.getString("poster", "");
            if (poster.startsWith("http")) new Thread(() -> savePoster(id, poster)).start();
            call.resolve(new JSObject().put("id", id));
        } catch (Exception e) { call.reject(String.valueOf(e.getMessage())); }
    }

    private File posterFile(String id) { return new File(dir(), id + ".jpg"); }

    /** نحفظ البوستر في الهاتف باش يبان بلا إنترنت */
    private void savePoster(String id, String url) {
        try {
            byte[] data = bytes(url, new JSObject().put("User-Agent", "Mozilla/5.0"));
            android.graphics.Bitmap b = android.graphics.BitmapFactory.decodeByteArray(data, 0, data.length);
            if (b == null) return;
            if (b.getWidth() > 300) b = android.graphics.Bitmap.createScaledBitmap(b, 300, b.getHeight() * 300 / b.getWidth(), true);
            try (FileOutputStream o = new FileOutputStream(posterFile(id))) {
                b.compress(android.graphics.Bitmap.CompressFormat.JPEG, 85, o);
            }
        } catch (Exception ignored) {}
    }

    private HttpURLConnection open(String url, JSObject h) throws Exception {
        HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
        c.setConnectTimeout(20000);
        c.setReadTimeout(30000);
        for (Iterator<String> k = h.keys(); k.hasNext(); ) { String n = k.next(); c.setRequestProperty(n, h.getString(n)); }
        if (c.getResponseCode() >= 400) throw new IOException("HTTP " + c.getResponseCode());
        return c;
    }
    private byte[] bytes(String url, JSObject h) throws Exception {
        Exception last = null;
        for (int t = 0; t < 3; t++) {
            try (InputStream in = open(url, h).getInputStream()) {
                ByteArrayOutputStream b = new ByteArrayOutputStream();
                byte[] buf = new byte[65536];
                for (int n; (n = in.read(buf)) > 0; ) b.write(buf, 0, n);
                return b.toByteArray();
            } catch (Exception e) { last = e; }
        }
        throw last;
    }
    private static String attr(String line, String name) {
        java.util.regex.Matcher m = java.util.regex.Pattern.compile("(?:[:,])" + name + "=(\"[^\"]*\"|[^,]*)").matcher(line);
        return m.find() ? m.group(1).replace("\"", "") : null;
    }

    private boolean cancelled(String id) { return !Boolean.FALSE.equals(active.get(id)); }

    private void runHls(JSONObject it, String url, JSObject h, File out) {
        String id = it.optString("id");
        try {
            String text = new String(bytes(url, h), "UTF-8");
            if (text.contains("#EXT-X-STREAM-INF")) { // اختيار أعلى جودة
                String[] L = text.split("\\r?\\n");
                long best = -1; String pick = null;
                for (int i = 0; i + 1 < L.length; i++) {
                    if (!L[i].startsWith("#EXT-X-STREAM-INF")) continue;
                    if (attr(L[i], "AUDIO") != null && text.matches("(?s).*TYPE=AUDIO[^\\n]*URI=.*")) throw new IOException("الصوت منفصل في هذا البث");
                    String b = attr(L[i], "BANDWIDTH");
                    long bw = b == null ? 0 : Long.parseLong(b);
                    if (bw > best) { best = bw; pick = L[i + 1].trim(); }
                }
                if (pick == null) throw new IOException("قائمة غير صالحة");
                url = new URL(new URL(url), pick).toString();
                text = new String(bytes(url, h), "UTF-8");
            }
            if (!text.startsWith("#EXTM3U") || !text.contains("#EXT-X-ENDLIST") || text.contains("#EXT-X-BYTERANGE"))
                throw new IOException("هذا البث لا يمكن تحميله");
            String[] L = text.split("\\r?\\n");
            int total = 0, done = 0;
            for (String s : L) if (!s.isEmpty() && !s.startsWith("#")) total++;
            long seq = 0; byte[] key = null; String iv = null;
            try (OutputStream o = new BufferedOutputStream(new FileOutputStream(out))) {
                for (String s : L) {
                    if (s.startsWith("#EXT-X-MEDIA-SEQUENCE:")) seq = Long.parseLong(s.substring(22).trim());
                    else if (s.startsWith("#EXT-X-KEY")) {
                        String m = attr(s, "METHOD");
                        if ("NONE".equals(m)) key = null;
                        else if ("AES-128".equals(m)) { key = bytes(new URL(new URL(url), attr(s, "URI")).toString(), h); iv = attr(s, "IV"); }
                        else throw new IOException("البث محمي");
                    } else if (s.startsWith("#EXT-X-MAP")) {
                        o.write(bytes(new URL(new URL(url), attr(s, "URI")).toString(), h));
                        File mp4 = new File(out.getPath().replaceAll("\\.ts$", ".mp4"));
                        it.put("rename", mp4.getAbsolutePath());
                    } else if (!s.isEmpty() && !s.startsWith("#")) {
                        if (cancelled(id)) throw new InterruptedException();
                        byte[] data = bytes(new URL(new URL(url), s.trim()).toString(), h);
                        if (key != null) {
                            byte[] v = new byte[16];
                            if (iv != null) {
                                String hex = iv.substring(2);
                                while (hex.length() < 32) hex = "0" + hex;
                                for (int i = 0; i < 16; i++) v[i] = (byte) Integer.parseInt(hex.substring(i * 2, i * 2 + 2), 16);
                            } else for (int i = 0; i < 8; i++) v[15 - i] = (byte) (seq >>> (8 * i));
                            Cipher c = Cipher.getInstance("AES/CBC/PKCS5Padding");
                            c.init(Cipher.DECRYPT_MODE, new SecretKeySpec(key, "AES"), new IvParameterSpec(v));
                            data = c.doFinal(data);
                        }
                        o.write(data);
                        seq++; done++;
                        it.put("progress", done * 100 / total);
                        if (!cancelled(id)) put(it);
                    }
                }
            }
            String mp4 = it.optString("rename", "");
            if (!mp4.isEmpty() && out.renameTo(new File(mp4))) it.put("file", mp4);
            if (cancelled(id)) throw new InterruptedException();
            it.put("status", "done").put("progress", 100);
            put(it);
        } catch (Exception e) {
            out.delete();
            if (!cancelled(id)) {
                try { it.put("status", "failed").put("error", String.valueOf(e.getMessage())); put(it); } catch (Exception ignored) {}
            }
        } finally { active.remove(id); }
    }

    @PluginMethod
    public void list(PluginCall call) {
        try {
            JSONArray a = readList();
            JSArray res = new JSArray();
            for (int i = a.length() - 1; i >= 0; i--) {
                JSONObject o = a.getJSONObject(i);
                if ("dm".equals(o.optString("type")) && "running".equals(o.optString("status"))) {
                    try (Cursor c = dm().query(new DownloadManager.Query().setFilterById(o.getLong("dm")))) {
                        if (c == null || !c.moveToFirst()) o.put("status", "failed");
                        else {
                            int st = c.getInt(c.getColumnIndexOrThrow(DownloadManager.COLUMN_STATUS));
                            long got = c.getLong(c.getColumnIndexOrThrow(DownloadManager.COLUMN_BYTES_DOWNLOADED_SO_FAR));
                            long all = c.getLong(c.getColumnIndexOrThrow(DownloadManager.COLUMN_TOTAL_SIZE_BYTES));
                            if (all > 0) o.put("progress", got * 100 / all);
                            if (st == DownloadManager.STATUS_FAILED) o.put("status", "failed");
                            if (st == DownloadManager.STATUS_SUCCESSFUL) {
                                String mime = String.valueOf(c.getString(c.getColumnIndexOrThrow(DownloadManager.COLUMN_MEDIA_TYPE)));
                                // صفحة ويب بدل الفيديو ليست تنزيلاً ناجحاً
                                o.put("status", mime.startsWith("text/") || got < 100000 ? "failed" : "done").put("progress", 100);
                            }
                        }
                    }
                    put(o);
                } else if ("hls".equals(o.optString("type")) && "running".equals(o.optString("status")) && !active.containsKey(o.optString("id"))) {
                    o.put("status", "failed"); // أُغلق التطبيق أثناء التحميل
                    put(o);
                }
                o.put("size", new File(o.optString("file")).length());
                File pf = posterFile(o.optString("id"));
                if (pf.exists()) {
                    try (FileInputStream in = new FileInputStream(pf)) {
                        byte[] d = new byte[(int) pf.length()];
                        new DataInputStream(in).readFully(d);
                        o.put("poster", "data:image/jpeg;base64," + android.util.Base64.encodeToString(d, android.util.Base64.NO_WRAP));
                    }
                }
                res.put(o);
            }
            call.resolve(new JSObject().put("items", res));
        } catch (Exception e) { call.reject(String.valueOf(e.getMessage())); }
    }

    @PluginMethod
    public void remove(PluginCall call) {
        String id = call.getString("id", "");
        if (active.containsKey(id)) active.put(id, true);
        JSONObject o = take(id, true);
        if (o != null) {
            if (o.has("dm")) dm().remove(o.optLong("dm"));
            new File(o.optString("file")).delete();
            posterFile(id).delete();
        }
        call.resolve();
    }

    @PluginMethod
    public void play(PluginCall call) {
        try {
            JSONObject o = take(call.getString("id", ""), false);
            File f = new File(o.getString("file"));
            if (!f.exists()) { call.reject("الملف غير موجود"); return; }
            // مشغل التطبيق فقط: ما نفتحوش أي تطبيق خارجي
            Intent in = new Intent(getContext(), PlayerActivity.class)
                    .putExtra("file", f.getAbsolutePath()).putExtra("title", o.optString("title"));
            getActivity().startActivity(in);
            call.resolve();
        } catch (Exception e) { call.reject("تعذّر تشغيل الفيديو"); }
    }
}
