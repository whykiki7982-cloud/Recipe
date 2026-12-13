package com.yeonho.timetablewidget;

import android.content.Context;
import android.content.SharedPreferences;
import android.net.ConnectivityManager;
import android.net.Network;
import android.net.NetworkCapabilities;
import android.os.Build;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.SocketTimeoutException;
import java.net.URL;
import java.net.UnknownHostException;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.List;

/**
 * Firebase 실시간 DB(연호 시간표) 읽기 전용 접근 + 위젯 설정값 보관.
 *
 * ★ 이 앱은 DB 에 절대 쓰지 않는다. GET 만 한다.
 * ★ 받은 시간표는 SharedPreferences 에 마지막 사본으로 남겨, 인터넷이 끊겨도 위젯이 마지막 시간표를 보여 준다.
 */
public final class DataStore {

    /** 웹 시간표 v14 와 같은 노드. (REST GET) */
    public static final String DB_URL =
            "https://ynstudio-44906-default-rtdb.asia-southeast1.firebasedatabase.app/yeonho_studio_data.json";
    public static final String WEB_URL =
            "https://whykiki7982-cloud.github.io/Recipe/lesson-timetable/";

    private static final String PREFS = "yeonho_widget_prefs";
    private static final String K_JSON = "cache_json";
    private static final String K_CACHE_AT = "cache_at";
    private static final String K_OK_AT = "last_ok_at";
    private static final String K_ERROR = "last_error";
    /** DB 안의 updatedAt — '시간표 데이터가 마지막으로 바뀐 때' (받아 온 때와 다르다) */
    private static final String K_DB_AT = "db_updated_at";

    /** 두 곳(위젯 탭 스레드 · JobScheduler 작업)이 동시에 받아 오지 않게 하는 잠금 */
    private static final java.util.concurrent.locks.ReentrantLock LOCK =
            new java.util.concurrent.locks.ReentrantLock();
    /** 방금 받아 온 사본이 있으면 다시 받지 않는다 (같은 순간 두 번 눌렀을 때) */
    private static final long FRESH_MS = 3000L;

    // 설정
    public static final String K_OPACITY = "opacity";      // 0~100 (배경 불투명도)
    public static final String K_TEXT = "text_scale";      // 0 작게, 1 보통, 2 크게
    public static final String K_THEME = "theme";          // 0 어두운 배경(흰 글씨), 1 밝은 배경(어두운 글씨)
    public static final String K_VIEW = "view_mode";       // 0 주간 격자표(기본), 1 요일별 목록, 2 오늘만
    /** v1.0.0 의 보기 설정. 새 키(K_VIEW)로 옮겨 왔고, 예전 값은 읽지 않는다. */
    public static final String K_MODE_OLD = "mode";

    private DataStore() {}

    public static SharedPreferences prefs(Context c) {
        return c.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    }

    /** 배경 불투명도 %. 기본 0 = 완전 투명 (배경화면이 그대로 비친다) */
    public static int getOpacity(Context c) {
        return clamp(prefs(c).getInt(K_OPACITY, 0), 0, 100);
    }

    /** 불투명도를 한 번이라도 직접 정했는지 (기본값과 구분) */
    public static boolean hasOpacity(Context c) {
        return prefs(c).contains(K_OPACITY);
    }

    /** 0 주간 격자표(기본) · 1 요일별 목록 · 2 오늘만 */
    public static int getView(Context c) {
        return clamp(prefs(c).getInt(K_VIEW, 0), 0, 2);
    }

    public static boolean isGrid(Context c) {
        return getView(c) == 0;
    }

    public static int getTextScale(Context c) {
        return clamp(prefs(c).getInt(K_TEXT, 1), 0, 2);
    }

    public static boolean isLight(Context c) {
        return prefs(c).getInt(K_THEME, 0) == 1;
    }

    public static boolean isTodayOnly(Context c) {
        return getView(c) == 2;
    }

    public static long lastOkAt(Context c) {
        return prefs(c).getLong(K_OK_AT, 0L);
    }

    public static long cacheAt(Context c) {
        return prefs(c).getLong(K_CACHE_AT, 0L);
    }

    public static String lastError(Context c) {
        return prefs(c).getString(K_ERROR, "");
    }

    /** 시간표 데이터가 마지막으로 바뀐 때(DB 의 updatedAt). 모르면 0. */
    public static long dbUpdatedAt(Context c) {
        return prefs(c).getLong(K_DB_AT, 0L);
    }

    /** 지금 인터넷을 쓸 수 있는지 (없으면 기다리지 않고 바로 알려 준다). */
    public static boolean hasNetwork(Context c) {
        try {
            ConnectivityManager cm = (ConnectivityManager) c.getSystemService(Context.CONNECTIVITY_SERVICE);
            if (cm == null) return true;
            if (Build.VERSION.SDK_INT >= 23) {
                Network n = cm.getActiveNetwork();
                if (n == null) return false;
                NetworkCapabilities nc = cm.getNetworkCapabilities(n);
                if (nc == null) return false;
                return nc.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET);
            }
        } catch (Throwable ignored) {
        }
        return true;
    }

    private static int clamp(int v, int lo, int hi) {
        return v < lo ? lo : (v > hi ? hi : v);
    }

    // ── 읽기 ──────────────────────────────────────────────

    /** 저장된 마지막 시간표. 없으면 빈 목록. (네트워크 없이 즉시) */
    public static List<Lesson> cached(Context c) {
        return parse(prefs(c).getString(K_JSON, null));
    }

    /**
     * Firebase 에서 최신 시간표를 받아 온다. 반드시 백그라운드 스레드에서 부른다.
     * 성공하면 true. 실패해도 저장된 사본은 그대로 남는다.
     */
    public static boolean refresh(Context c) {
        // 이미 다른 쪽이 받아 오는 중이면 그쪽이 위젯을 갱신하므로 여기서는 기다리지 않는다
        if (!LOCK.tryLock()) return true;
        try {
            // 방금 받아 온 사본이 있으면 그대로 쓴다 (두 갈래 요청이 겹칠 때)
            long okAt = lastOkAt(c);
            if (okAt > 0 && System.currentTimeMillis() - okAt < FRESH_MS) return true;

            if (!hasNetwork(c)) {
                fail(c, "인터넷 연결 없음");
                return false;
            }
            HttpURLConnection conn = null;
            try {
                // ★ 캐시 버스팅 — 주소 뒤에 지금 시각을 붙여 어떤 캐시도 예전 사본을 주지 않게 한다
                URL url = new URL(DB_URL + (DB_URL.contains("?") ? "&" : "?") + "t=" + System.currentTimeMillis());
                conn = (HttpURLConnection) url.openConnection();
                conn.setUseCaches(false);
                conn.setDefaultUseCaches(false);
                conn.setRequestMethod("GET");
                conn.setConnectTimeout(8000);
                conn.setReadTimeout(10000);
                conn.setInstanceFollowRedirects(true);
                conn.setRequestProperty("Accept", "application/json");
                conn.setRequestProperty("Cache-Control", "no-cache, no-store, max-age=0");
                conn.setRequestProperty("Pragma", "no-cache");
                conn.setRequestProperty("Connection", "close");
                int code = conn.getResponseCode();
                if (code != 200) {
                    fail(c, "HTTP " + code);
                    return false;
                }
                String body;
                try (InputStream in = conn.getInputStream()) {
                    body = readAll(in);
                }
                List<Lesson> list = parse(body);
                if (list.isEmpty()) {
                    fail(c, "시간표가 비어 있음");
                    return false;
                }
                long dbAt = 0L;
                try {
                    dbAt = new JSONObject(body).optLong("updatedAt", 0L);
                } catch (Throwable ignored) {
                }
                long now = System.currentTimeMillis();
                prefs(c).edit()
                        .putString(K_JSON, body)
                        .putLong(K_CACHE_AT, now)
                        .putLong(K_OK_AT, now)
                        .putLong(K_DB_AT, dbAt)
                        .remove(K_ERROR)
                        .commit();   // 위젯을 곧바로 다시 그리므로 즉시 반영(apply 의 지연 없이)
                return true;
            } catch (UnknownHostException e) {
                fail(c, "네트워크 연결 실패");
                return false;
            } catch (SocketTimeoutException e) {
                fail(c, "응답 시간 초과");
                return false;
            } catch (Exception e) {
                fail(c, e.getClass().getSimpleName());
                return false;
            } finally {
                if (conn != null) conn.disconnect();
            }
        } finally {
            LOCK.unlock();
        }
    }

    private static void fail(Context c, String why) {
        prefs(c).edit().putString(K_ERROR, why == null ? "" : why).apply();
    }

    private static String readAll(InputStream in) throws Exception {
        ByteArrayOutputStream buf = new ByteArrayOutputStream();
        byte[] b = new byte[8192];
        int n;
        while ((n = in.read(b)) > 0) buf.write(b, 0, n);
        return buf.toString(StandardCharsets.UTF_8.name());
    }

    /** Firebase 응답(JSON) → 일정 목록. 형식이 어긋난 항목은 조용히 건너뛴다. */
    public static List<Lesson> parse(String json) {
        List<Lesson> out = new ArrayList<>();
        if (json == null || json.trim().isEmpty()) return out;
        try {
            JSONObject root = new JSONObject(json);
            JSONArray arr = root.optJSONArray("events");
            if (arr == null) return out;
            for (int i = 0; i < arr.length(); i++) {
                JSONObject o = arr.optJSONObject(i);
                if (o == null) continue;
                String name = o.optString("n", "");
                String color = o.optString("c", "#A97DF5");
                int d = o.optInt("d", 0);
                int s = o.optInt("s", 0);
                int e = o.optInt("e", 0);
                if (d < 0 || d > 6 || e <= s) continue;
                List<String> paid = new ArrayList<>();
                JSONArray p = o.optJSONArray("paid");
                if (p != null) {
                    for (int j = 0; j < p.length(); j++) paid.add(p.optString(j, ""));
                }
                String half = o.optString("h", "");
                out.add(new Lesson(
                        o.optString("id", "row" + i),
                        name,
                        color,
                        d,
                        s,
                        e,
                        o.optBoolean("isMeal", false),
                        half.isEmpty() ? null : half,
                        paid));
            }
        } catch (Exception ignored) {
        }
        Collections.sort(out, new Comparator<Lesson>() {
            @Override
            public int compare(Lesson a, Lesson b) {
                if (a.day != b.day) return a.day - b.day;
                if (a.start != b.start) return a.start - b.start;
                return a.displayName().compareTo(b.displayName());
            }
        });
        return out;
    }
}
