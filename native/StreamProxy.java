package com.wayanime.app;

import java.io.*;
import java.net.*;
import java.util.*;
import java.util.concurrent.*;
import java.util.regex.*;

/** وسيط محلي (127.0.0.1) يضيف الترويسات التي يطلبها الخادم (Referer…) حتى يشغّل مشغّل التطبيق الرابط. */
public class StreamProxy {
    private static StreamProxy instance;
    private final ServerSocket server;
    private final ExecutorService pool = Executors.newCachedThreadPool();
    // المفتاح عشوائي، فلا يستطيع تطبيق آخر استعمال الوسيط
    private final Map<String, Map<String, String>> sessions = new ConcurrentHashMap<>();

    public static synchronized StreamProxy get() throws IOException {
        if (instance == null) instance = new StreamProxy();
        return instance;
    }

    private StreamProxy() throws IOException {
        server = new ServerSocket(0, 50, InetAddress.getByName("127.0.0.1"));
        pool.execute(() -> {
            while (!server.isClosed()) {
                try { Socket s = server.accept(); pool.execute(() -> serve(s)); } catch (IOException ignored) {}
            }
        });
    }

    public String add(String url, Map<String, String> headers, boolean hls) throws IOException {
        String key = UUID.randomUUID().toString().replace("-", "");
        sessions.put(key, headers);
        return link(key, url, hls);
    }

    private String link(String key, String url, boolean hls) throws IOException {
        return "http://127.0.0.1:" + server.getLocalPort() + "/" + key + "/" + (hls ? "v.m3u8" : "v.mp4") + "?u=" + URLEncoder.encode(url, "UTF-8");
    }

    private void serve(Socket s) {
        try (Socket sock = s) {
            BufferedReader in = new BufferedReader(new InputStreamReader(sock.getInputStream(), "ISO-8859-1"));
            OutputStream out = sock.getOutputStream();
            String first = in.readLine(), line, range = null;
            while ((line = in.readLine()) != null && !line.isEmpty())
                if (line.toLowerCase(Locale.US).startsWith("range:")) range = line.substring(6).trim();
            if (first == null) return;
            String[] req = first.split(" ");
            if (req[0].equals("OPTIONS")) { head(out, "204 No Content", null, null, null); return; }
            String path = req[1];
            int q = path.indexOf("?u=");
            Map<String, String> h = q < 0 ? null : sessions.get(path.split("/")[1]);
            if (h == null) { head(out, "403 Forbidden", null, null, null); return; }
            String key = path.split("/")[1], url = URLDecoder.decode(path.substring(q + 3), "UTF-8");

            HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
            c.setConnectTimeout(20000);
            c.setReadTimeout(30000);
            for (Map.Entry<String, String> e : h.entrySet()) c.setRequestProperty(e.getKey(), e.getValue());
            if (range != null) c.setRequestProperty("Range", range);
            int code = c.getResponseCode();
            String type = String.valueOf(c.getContentType()).toLowerCase(Locale.US);
            InputStream body = code < 400 ? c.getInputStream() : c.getErrorStream();
            if (code < 400 && (type.contains("mpegurl") || url.contains(".m3u8") || url.contains("master.txt"))) {
                ByteArrayOutputStream b = new ByteArrayOutputStream();
                copy(body, b);
                byte[] data = rewrite(key, c.getURL(), b.toString("UTF-8")).getBytes("UTF-8");
                head(out, "200 OK", "application/vnd.apple.mpegurl", String.valueOf(data.length), null);
                out.write(data);
            } else {
                head(out, code + (code == 206 ? " Partial Content" : " OK"), c.getContentType(), c.getHeaderField("Content-Length"), c.getHeaderField("Content-Range"));
                if (body != null && !req[0].equals("HEAD")) copy(body, out);
            }
        } catch (Exception ignored) {
            // المشغّل يغلق الاتصال عند التقديم أو الإغلاق
        }
    }

    /** كل رابط داخل قائمة HLS يمر بدوره عبر الوسيط */
    private String rewrite(String key, URL base, String text) throws IOException {
        StringBuilder r = new StringBuilder();
        boolean variant = false;
        for (String l : text.split("\\r?\\n")) {
            if (l.startsWith("#")) {
                Matcher m = Pattern.compile("URI=\"([^\"]+)\"").matcher(l);
                if (m.find()) {
                    boolean list = l.startsWith("#EXT-X-MEDIA") || l.startsWith("#EXT-X-I-FRAME");
                    l = l.substring(0, m.start(1)) + link(key, new URL(base, m.group(1)).toString(), list) + l.substring(m.end(1));
                }
                if (l.startsWith("#EXT-X-STREAM-INF")) variant = true;
            } else if (!l.trim().isEmpty()) {
                l = link(key, new URL(base, l.trim()).toString(), variant);
                variant = false;
            }
            r.append(l).append('\n');
        }
        return r.toString();
    }

    private static void head(OutputStream o, String status, String type, String length, String range) throws IOException {
        StringBuilder s = new StringBuilder("HTTP/1.1 " + status + "\r\nConnection: close\r\nAccess-Control-Allow-Origin: *\r\n"
                + "Access-Control-Allow-Headers: *\r\nAccept-Ranges: bytes\r\n");
        if (type != null) s.append("Content-Type: ").append(type).append("\r\n");
        if (length != null) s.append("Content-Length: ").append(length).append("\r\n");
        if (range != null) s.append("Content-Range: ").append(range).append("\r\n");
        o.write(s.append("\r\n").toString().getBytes("ISO-8859-1"));
    }

    private static void copy(InputStream in, OutputStream out) throws IOException {
        byte[] buf = new byte[65536];
        for (int n; (n = in.read(buf)) > 0; ) out.write(buf, 0, n);
    }
}
