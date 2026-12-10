package com.yeonho.timetablewidget;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.util.TypedValue;
import android.widget.RemoteViews;

import java.util.Calendar;
import java.util.List;

/**
 * 위젯 화면(RemoteViews) 만들기 + 모든 위젯 다시 그리기.
 *
 * 투명도·글자 크기·테마·보기 방식은 앱 설정(MainActivity)에서 바꾸고, 바꾸면 이 클래스가 곧바로 다시 그린다.
 */
public final class W {

    public static final int GOLD = 0xFFD9B26A;
    public static final int ACCENT = 0xFFA97DF5;
    public static final int ACCENT_SOFT = 0xFF7C5CE0;

    private W() {}

    // ── 색 ────────────────────────────────────────────────

    /** 위젯 바탕: 불투명도(0~100%)를 알파로 바꾼 유리 느낌. */
    public static int bgColor(Context c) {
        int alpha = Math.round(255f * DataStore.getOpacity(c) / 100f);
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
        return PendingIntent.getBroadcast(c, 1001, i,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    public static PendingIntent openIntent(Context c) {
        Intent i = new Intent(Intent.ACTION_VIEW, Uri.parse(DataStore.WEB_URL));
        i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        return PendingIntent.getActivity(c, 1002, i,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    // ── 그리기 ─────────────────────────────────────────────

    public static RemoteViews build(Context c, int appWidgetId) {
        RemoteViews rv = new RemoteViews(c.getPackageName(), R.layout.widget_timetable);

        List<Lesson> all = DataStore.cached(c);
        Calendar today = Dues.todayKst();
        int todayIdx = Dues.dayIndex(today);
        boolean todayOnly = DataStore.isTodayOnly(c);

        int todayCount = 0;
        for (Lesson l : all) if (l.day == todayIdx) todayCount++;

        // 바탕 · 글자색
        rv.setInt(R.id.widget_root, "setBackgroundColor", bgColor(c));
        rv.setInt(R.id.header_day, "setBackgroundColor", Color.TRANSPARENT);

        // 제목 — 이번 주 날짜(또는 오늘 날짜)
        Calendar monday = (Calendar) today.clone();
        monday.add(Calendar.DAY_OF_MONTH, -todayIdx);
        Calendar sunday = (Calendar) monday.clone();
        sunday.add(Calendar.DAY_OF_MONTH, 6);

        String title;
        if (todayOnly) {
            title = (today.get(Calendar.MONTH) + 1) + "월 " + today.get(Calendar.DAY_OF_MONTH) + "일 ("
                    + Lesson.DAY_NAMES[todayIdx] + ")";
        } else {
            title = (monday.get(Calendar.MONTH) + 1) + "/" + monday.get(Calendar.DAY_OF_MONTH)
                    + " – " + (sunday.get(Calendar.MONTH) + 1) + "/" + sunday.get(Calendar.DAY_OF_MONTH);
        }
        rv.setTextViewText(R.id.header_title, title);
        rv.setTextViewTextSize(R.id.header_title, TypedValue.COMPLEX_UNIT_SP, 14.5f * scale(c));
        rv.setTextColor(R.id.header_title, textMain(c));

        // 부제 — 오늘 수업 수 + 마지막 동기화
        String sub;
        if (all.isEmpty()) {
            sub = "시간표를 불러오는 중…";
        } else {
            String clock = "";
            long okAt = DataStore.lastOkAt(c);
            if (okAt > 0) {
                Calendar f = Calendar.getInstance(Dues.kst());
                f.setTimeInMillis(okAt);
                clock = " · " + String.format(java.util.Locale.KOREA, "%02d:%02d",
                        f.get(Calendar.HOUR_OF_DAY), f.get(Calendar.MINUTE));
            }
            String err = DataStore.lastError(c);
            sub = "오늘 " + todayCount + "수업" + clock + (err.isEmpty() ? "" : " · " + err);
        }
        rv.setTextViewText(R.id.header_sub, sub);
        rv.setTextViewTextSize(R.id.header_sub, TypedValue.COMPLEX_UNIT_SP, 9.5f * scale(c));
        rv.setTextColor(R.id.header_sub, textDim(c));

        // 새로고침 · 열기 버튼 (벡터 아이콘에 색을 입힌다)
        try {
            rv.setInt(R.id.btn_refresh, "setColorFilter", textMain(c));
            rv.setInt(R.id.btn_open, "setColorFilter", DataStore.isLight(c) ? 0xFFA9791F : GOLD);
        } catch (Exception ignored) {
        }
        rv.setOnClickPendingIntent(R.id.btn_refresh, refreshIntent(c));
        rv.setOnClickPendingIntent(R.id.btn_open, openIntent(c));
        rv.setContentDescription(R.id.btn_refresh, "시간표 새로고침");
        rv.setContentDescription(R.id.btn_open, "연호 시간표 열기");

        // 목록(요일별 시간표)
        Intent svc = new Intent(c, TimetableWidgetService.class);
        svc.putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, appWidgetId);
        svc.setData(Uri.parse(svc.toUri(Intent.URI_INTENT_SCHEME)));
        rv.setRemoteAdapter(R.id.list, svc);
        rv.setEmptyView(R.id.list, R.id.empty_view);

        rv.setTextViewText(R.id.empty_view,
                all.isEmpty() ? "↻ 를 눌러 시간표를 불러와 주세요" : "표시할 수업이 없습니다");
        rv.setTextViewTextSize(R.id.empty_view, TypedValue.COMPLEX_UNIT_SP, 11f * scale(c));
        rv.setTextColor(R.id.empty_view, textDim(c));

        // 목록 항목을 누르면 웹 시간표가 열린다.
        rv.setPendingIntentTemplate(R.id.list, openIntent(c));

        return rv;
    }

    /** 모든 위젯을 다시 그린다. (설정 변경 · 동기화 직후) */
    public static void updateAll(Context c) {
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
                mgr.updateAppWidget(id, build(c, id));
                mgr.notifyAppWidgetViewDataChanged(id, R.id.list);
            } catch (Exception ignored) {
            }
        }
    }
}
