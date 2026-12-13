package com.yeonho.timetablewidget;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.util.DisplayMetrics;
import android.util.TypedValue;
import android.view.View;
import android.widget.RemoteViews;

import java.util.Calendar;
import java.util.List;
import java.util.Locale;

/**
 * 위젯 화면(RemoteViews) 만들기 + 모든 위젯 다시 그리기.
 *
 * 보기 방식
 *  · 주간 격자표(기본) — 월~일 7열 × 오전 9:00~오후 11:00 을 Bitmap 에 그려 ImageView 로 넣는다.
 *    겹치는 수업은 웹 시간표처럼 좌우로 나눠 그리고, 투명 배경(기본 0%) 위에 뜬다.
 *  · 요일별 목록 / 오늘만 — v1.0.0 의 세로 목록 그대로.
 *
 * 투명도·글자 크기·배경용 글씨색·보기 방식은 앱 설정(MainActivity)에서 바꾸고, 바꾸면 곧바로 다시 그린다.
 */
public final class W {

    public static final int GOLD = 0xFFD9B26A;
    public static final int ACCENT = 0xFFA97DF5;
    public static final int ACCENT_SOFT = 0xFF7C5CE0;

    /** 격자표 Bitmap 을 넣을 때 비워 둘 머리글·여백 (dp) — widget_timetable.xml 과 맞춘 값 */
    private static final float GRID_HEADER_DP = 44f;
    private static final float GRID_SIDE_DP = 16f;

    private W() {}

    // ── 색 ────────────────────────────────────────────────

    /** 위젯 바탕: 불투명도(0~100%)를 알파로 바꾼 유리 느낌. 0% 면 완전 투명. */
    public static int bgColor(Context c) {
        return bgColor(c, DataStore.getOpacity(c));
    }

    public static int bgColor(Context c, int opacity) {
        int alpha = Math.round(255f * Math.max(0, Math.min(100, opacity)) / 100f);
        if (alpha <= 0) return Color.TRANSPARENT;
        return DataStore.isLight(c)
                ? Color.argb(alpha, 250, 247, 242)
                : Color.argb(alpha, 18, 16, 26);
    }

    public static int rowTodayColor(Context c) {
        int alpha = Math.round(255f * DataStore.getOpacity(c) / 100f * 0.40f);
        return DataStore.isLight(c)
                ? Color.argb(alpha, 124, 92, 224)
                : Color.argb(Math.round(alpha * 0.75f), 169, 125, 245);
    }

    public static int textMain(Context c) {
        return DataStore.isLight(c) ? 0xFF1B1726 : 0xFFF5F2FA;
    }

    public static int textDim(Context c) {
        return DataStore.isLight(c) ? 0x8A1B1726 : 0x8AF5F2FA;
    }

    public static int textFaint(Context c) {
        return DataStore.isLight(c) ? 0x5A1B1726 : 0x5AF5F2FA;
    }

    /** 학생 색을 어두운 유리 위에서도 읽히게 살짝 밝힌다. (밝은 유리는 그대로) */
    public static int stripeColor(Context c, String hex) {
        int col;
        try {
            col = Color.parseColor(hex);
        } catch (Exception e) {
            col = ACCENT;
        }
        if (DataStore.isLight(c)) return col;
        int r = (int) (Color.red(col) * 0.55f + 255 * 0.45f);
        int g = (int) (Color.green(col) * 0.55f + 255 * 0.45f);
        int b = (int) (Color.blue(col) * 0.55f + 255 * 0.45f);
        // 아주 연한 파스텔(휴강색 등)은 흰색에 가까워지므로 원래 색을 조금 더 남긴다
        if (Math.min(Color.red(col), Math.min(Color.green(col), Color.blue(col))) > 200) {
            return col;
        }
        return Color.rgb(r, g, b);
    }

    /** 글자 크기 배율 (0 작게 / 1 보통 / 2 크게) */
    public static float scale(Context c) {
        switch (DataStore.getTextScale(c)) {
            case 0: return 0.88f;
            case 2: return 1.18f;
            default: return 1f;
        }
    }

    // ── 인텐트 ─────────────────────────────────────────────

    public static PendingIntent refreshIntent(Context c) {
        Intent i = new Intent(c, TimetableWidgetProvider.class);
        i.setAction(TimetableWidgetProvider.ACTION_REFRESH);
        i.setPackage(c.getPackageName());   // 이 앱 안의 리시버로만 (Android 14+ 암시적 브로드캐스트 제한 대비)
        return PendingIntent.getBroadcast(c, 1001, i,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    public static PendingIntent periodicIntent(Context c) {
        Intent i = new Intent(c, TimetableWidgetProvider.class);
        i.setAction(TimetableWidgetProvider.ACTION_PERIODIC);
        i.setPackage(c.getPackageName());
        return PendingIntent.getBroadcast(c, 1003, i,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    public static PendingIntent openIntent(Context c) {
        Intent i = new Intent(Intent.ACTION_VIEW, Uri.parse(DataStore.WEB_URL));
        i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        return PendingIntent.getActivity(c, 1002, i,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    // ── 크기 ─────────────────────────────────────────────

    /** 위젯이 차지하는 실제 크기(px) 추정 — 홈 화면이 알려 준 min/max 사이 값. */
    public static int[] widgetSizePx(Context c, int appWidgetId) {
        int minW = 250, maxW = 0, minH = 180, maxH = 0;
        try {
            AppWidgetManager mgr = AppWidgetManager.getInstance(c);
            Bundle o = mgr.getAppWidgetOptions(appWidgetId);
            if (o != null) {
                minW = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, minW);
                maxW = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_WIDTH, 0);
                minH = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT, minH);
                maxH = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT, 0);
            }
        } catch (Exception ignored) {
        }

        DisplayMetrics dm = c.getResources().getDisplayMetrics();
        float d = dm.density;
        float wDp = pick(minW, maxW);
        float hDp = pick(minH, maxH);

        int w = Math.round((wDp - GRID_SIDE_DP) * d);
        int h = Math.round((hDp - GRID_HEADER_DP) * d);

        // 메모리 안전장치: RemoteViews 가 허용하는 크기(화면 넓이의 1.5배)를 넘지 않게
        long maxArea = (long) (dm.widthPixels * (double) dm.heightPixels * 1.5d);
        if ((long) w * h > maxArea && maxArea > 0) {
            double f = Math.sqrt(maxArea / ((double) w * h));
            w = (int) Math.round(w * f);
            h = (int) Math.round(h * f);
        }
        w = Math.min(w, Math.round(dm.widthPixels * 1.5f));
        h = Math.min(h, Math.round(dm.heightPixels * 1.5f));
        w = Math.max(w, Math.round(150 * d));
        h = Math.max(h, Math.round(120 * d));
        return new int[]{w, h};
    }

    private static float pick(int min, int max) {
        if (max <= 0 || max < min) return min;
        if (max <= min * 1.2f) return max;
        // 리사이즈 범위가 넓으면 지금 크기는 그 사이다 — 가운데로 잡는다
        return (min + max) / 2f;
    }

    // ── 그리기 ─────────────────────────────────────────────

    public static RemoteViews build(Context c, int appWidgetId) {
        return build(c, appWidgetId, null);
    }

    /**
     * @param subOverride 부제를 잠깐 바꿔 보여 줄 때 (예: "새로고침 중…"). null 이면 평소대로.
     */
    public static RemoteViews build(Context c, int appWidgetId, String subOverride) {
        RemoteViews rv = new RemoteViews(c.getPackageName(), R.layout.widget_timetable);

        List<Lesson> all = DataStore.cached(c);
        Calendar today = Dues.todayKst();
        int todayIdx = Dues.dayIndex(today);
        int view = DataStore.getView(c);
        boolean grid = view == 0;
        boolean todayOnly = view == 2;

        int todayCount = 0;
        for (Lesson l : all) if (l.day == todayIdx) todayCount++;

        // 배경 불투명도 — 격자표는 기본 완전 투명(0%).
        // 목록·오늘 보기는 불투명도를 한 번도 안 정했으면 예전처럼 유리 판(55%)을 깔아 글씨가 배경에 묻히지 않게 한다.
        int opacity = DataStore.getOpacity(c);
        if (!grid && !DataStore.hasOpacity(c) && opacity < 20) opacity = 55;

        // 바탕 · 글자색
        rv.setInt(R.id.widget_root, "setBackgroundColor", bgColor(c, opacity));
        rv.setInt(R.id.header_day, "setBackgroundColor", Color.TRANSPARENT);

        // 제목
        String title;
        if (grid) {
            title = "연호 시간표";
        } else if (todayOnly) {
            title = (today.get(Calendar.MONTH) + 1) + "월 " + today.get(Calendar.DAY_OF_MONTH) + "일 ("
                    + Lesson.DAY_NAMES[todayIdx] + ")";
        } else {
            Calendar end = (Calendar) today.clone();
            end.add(Calendar.DAY_OF_MONTH, 6);
            title = (today.get(Calendar.MONTH) + 1) + "/" + today.get(Calendar.DAY_OF_MONTH)
                    + " – " + (end.get(Calendar.MONTH) + 1) + "/" + end.get(Calendar.DAY_OF_MONTH);
        }
        rv.setTextViewText(R.id.header_title, title);
        rv.setTextViewTextSize(R.id.header_title, TypedValue.COMPLEX_UNIT_SP, 14.5f * scale(c));
        rv.setTextColor(R.id.header_title, textMain(c));

        // 부제 — 마지막 동기화 시각 (+ 오늘 수업 수)
        String sub;
        if (all.isEmpty()) {
            sub = "시간표를 불러오는 중…";
        } else {
            String clock = "";
            long okAt = DataStore.lastOkAt(c);
            if (okAt > 0) {
                Calendar f = Calendar.getInstance(Dues.kst());
                f.setTimeInMillis(okAt);
                clock = String.format(Locale.KOREA, "최근 동기화 %02d:%02d",
                        f.get(Calendar.HOUR_OF_DAY), f.get(Calendar.MINUTE));
            }
            String err = DataStore.lastError(c);
            sub = (grid ? clock : "오늘 " + todayCount + "개" + (clock.isEmpty() ? "" : " · " + clock));
            if (sub.isEmpty()) sub = "오늘 " + todayCount + "개";
            if (!err.isEmpty()) sub += " · " + err;
        }
        rv.setTextViewText(R.id.header_sub, subOverride != null ? subOverride : sub);
        rv.setTextViewTextSize(R.id.header_sub, TypedValue.COMPLEX_UNIT_SP, 9.5f * scale(c));
        rv.setTextColor(R.id.header_sub, textDim(c));

        // 머리글 아이콘 · 새로고침 · 열기 버튼
        try {
            rv.setInt(R.id.header_icon, "setColorFilter", DataStore.isLight(c) ? 0xFFA9741A : GOLD);
            rv.setInt(R.id.btn_refresh, "setColorFilter", textMain(c));
            rv.setInt(R.id.btn_open, "setColorFilter", DataStore.isLight(c) ? 0xFFA9791F : GOLD);
        } catch (Exception ignored) {
        }
        rv.setOnClickPendingIntent(R.id.btn_refresh, refreshIntent(c));
        rv.setOnClickPendingIntent(R.id.btn_open, openIntent(c));
        rv.setContentDescription(R.id.btn_refresh, "시간표 새로고침");
        rv.setContentDescription(R.id.btn_open, "연호 시간표 열기");

        if (grid) {
            // ── 주간 격자표 ──
            rv.setViewVisibility(R.id.grid_image, View.VISIBLE);
            rv.setViewVisibility(R.id.list, View.GONE);
            rv.setViewVisibility(R.id.empty_view, View.GONE);

            int[] wh = widgetSizePx(c, appWidgetId);
            GridRenderer.Style st = new GridRenderer.Style();
            st.opacity = opacity;
            st.light = DataStore.isLight(c);
            st.textScale = DataStore.getTextScale(c);
            st.density = c.getResources().getDisplayMetrics().density;
            st.todayIndex = todayIdx;

            try {
                Bitmap bmp = AndroidPen.render(c, wh[0], wh[1], all, st);
                if (bmp != null) {
                    rv.setImageViewBitmap(R.id.grid_image, bmp);
                } else {
                    rv.setImageViewBitmap(R.id.grid_image, null);
                }
            } catch (Throwable t) {
                // 너무 큰 비트맵 등으로 실패하면 목록 보기로 물러난다 (위젯이 비지 않게)
                rv.setViewVisibility(R.id.grid_image, View.GONE);
                rv.setViewVisibility(R.id.list, View.VISIBLE);
                rv.setTextViewText(R.id.header_sub, "격자표를 그리지 못했어요 · " + t.getClass().getSimpleName());
                bindList(c, rv, appWidgetId, all);
            }
            rv.setOnClickPendingIntent(R.id.grid_image, openIntent(c));
            rv.setContentDescription(R.id.grid_image, "연호 시간표 열기");
            return rv;
        }

        // ── 요일별 목록 / 오늘만 ──
        rv.setViewVisibility(R.id.grid_image, View.GONE);
        rv.setViewVisibility(R.id.list, View.VISIBLE);
        rv.setViewVisibility(R.id.empty_view, View.VISIBLE);
        bindList(c, rv, appWidgetId, all);
        return rv;
    }

    private static void bindList(Context c, RemoteViews rv, int appWidgetId, List<Lesson> all) {
        Intent svc = new Intent(c, TimetableWidgetService.class);
        svc.putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, appWidgetId);
        svc.setData(Uri.parse(svc.toUri(Intent.URI_INTENT_SCHEME)));
        rv.setRemoteAdapter(R.id.list, svc);
        rv.setEmptyView(R.id.list, R.id.empty_view);
        rv.setTextViewText(R.id.empty_view,
                all.isEmpty() ? "새로고침 버튼을 눌러 시간표를 받아 주세요" : "표시할 수업이 없습니다");
        rv.setTextViewTextSize(R.id.empty_view, TypedValue.COMPLEX_UNIT_SP, 11f * scale(c));
        rv.setTextColor(R.id.empty_view, textDim(c));
    }

    /** 모든 위젯을 다시 그린다. (설정 변경 · 동기화 직후) */
    public static void updateAll(Context c) {
        updateAll(c, null);
    }

    /** 모든 위젯을 다시 그린다. subOverride 는 부제를 잠깐 바꿔 보여 줄 때("새로고침 중…"). */
    public static void updateAll(Context c, String subOverride) {
        AppWidgetManager mgr = AppWidgetManager.getInstance(c);
        ComponentName cn = new ComponentName(c, TimetableWidgetProvider.class);
        int[] ids;
        try {
            ids = mgr.getAppWidgetIds(cn);
        } catch (Exception e) {
            return;
        }
        if (ids == null || ids.length == 0) return;
        for (int id : ids) {
            try {
                mgr.updateAppWidget(id, build(c, id, subOverride));
                mgr.notifyAppWidgetViewDataChanged(id, R.id.list);
            } catch (Throwable ignored) {
            }
        }
    }
}
