package com.yeonho.timetablewidget;

import android.content.Context;
import android.graphics.Color;
import android.util.TypedValue;
import android.view.View;
import android.widget.RemoteViews;
import android.widget.RemoteViewsService;

import java.util.ArrayList;
import java.util.Calendar;
import java.util.List;
import java.util.Locale;

/**
 * 위젯 목록의 한 줄씩 만들기.
 *
 *  · 요일 머리글 (월 12/8 · 5개) — 오늘이면 금색
 *  · 수업 줄 — 학생 색 띠 + 시작·끝 시각 + 이름( * → 🚗 ) + 회비일이면 💰
 */
public class TimetableWidgetFactory implements RemoteViewsService.RemoteViewsFactory {

    private static final int TYPE_DAY = 0;
    private static final int TYPE_EVENT = 1;

    private final Context ctx;
    private final List<Row> rows = new ArrayList<>();

    private static final class Row {
        int type;
        String label = "";
        String date = "";
        String count = "";
        boolean today;
        Lesson lesson;
    }

    public TimetableWidgetFactory(Context ctx) {
        this.ctx = ctx;
    }

    @Override
    public void onCreate() {
        buildRows();
    }

    @Override
    public void onDataSetChanged() {
        buildRows();
    }

    @Override
    public void onDestroy() {
        rows.clear();
    }

    private void buildRows() {
        rows.clear();
        List<Lesson> all = DataStore.cached(ctx);
        Calendar today = Dues.todayKst();
        int todayIdx = Dues.dayIndex(today);
        boolean todayOnly = DataStore.isTodayOnly(ctx);

        Calendar monday = (Calendar) today.clone();
        monday.add(Calendar.DAY_OF_MONTH, -todayIdx);

        for (int i = 0; i < 7; i++) {
            // 오늘부터 시계 방향으로 월~일을 돌려 읽는다. (오늘 수업이 맨 위에 오도록)
            int d = (todayIdx + i) % 7;
            if (todayOnly && i > 0) break;
            List<Lesson> dayLessons = new ArrayList<>();
            for (Lesson l : all) if (l.day == d) dayLessons.add(l);
            if (dayLessons.isEmpty() && d != todayIdx) continue;

            Row head = new Row();
            head.type = TYPE_DAY;
            head.label = Lesson.DAY_NAMES[d];
            Calendar dc = (Calendar) monday.clone();
            dc.add(Calendar.DAY_OF_MONTH, d);
            head.date = String.format(Locale.KOREA, "%d/%d",
                    dc.get(Calendar.MONTH) + 1, dc.get(Calendar.DAY_OF_MONTH));
            if (d < todayIdx) {
                // 다음 주로 넘어간 요일은 날짜도 다음 주로 맞춘다
                dc.add(Calendar.DAY_OF_MONTH, 7);
                head.date = String.format(Locale.KOREA, "%d/%d",
                        dc.get(Calendar.MONTH) + 1, dc.get(Calendar.DAY_OF_MONTH));
            }
            head.count = dayLessons.size() + "개";
            head.today = (d == todayIdx);
            rows.add(head);

            for (Lesson l : dayLessons) {
                Row r = new Row();
                r.type = TYPE_EVENT;
                r.lesson = l;
                r.today = (d == todayIdx);
                rows.add(r);
            }
        }
    }

    @Override
    public int getCount() {
        return rows.size();
    }

    @Override
    public RemoteViews getViewAt(int position) {
        if (position < 0 || position >= rows.size()) return null;
        Row r = rows.get(position);
        float sc = W.scale(ctx);
        RemoteViews rv;
        if (r.type == TYPE_DAY) {
            rv = new RemoteViews(ctx.getPackageName(), R.layout.widget_row_day);
            rv.setTextViewText(R.id.day_label, r.label);
            rv.setTextViewText(R.id.day_date, r.date);
            rv.setTextViewText(R.id.day_count, r.count);
            rv.setTextViewTextSize(R.id.day_label, TypedValue.COMPLEX_UNIT_SP, 12.5f * sc);
            rv.setTextViewTextSize(R.id.day_date, TypedValue.COMPLEX_UNIT_SP, 9.5f * sc);
            rv.setTextViewTextSize(R.id.day_count, TypedValue.COMPLEX_UNIT_SP, 9f * sc);
            rv.setTextColor(R.id.day_label, r.today ? W.GOLD : W.textMain(ctx));
            rv.setTextColor(R.id.day_date, r.today ? W.GOLD : W.textFaint(ctx));
            rv.setTextColor(R.id.day_count, W.textFaint(ctx));
            rv.setViewVisibility(R.id.day_dot, r.today ? View.VISIBLE : View.INVISIBLE);
            rv.setInt(R.id.day_dot, "setBackgroundColor", W.ACCENT);
        } else {
            Lesson l = r.lesson;
            boolean due = Dues.isDue(l, Dues.todayKst());
            rv = new RemoteViews(ctx.getPackageName(), R.layout.widget_row_event);
            rv.setInt(R.id.row_root, "setBackgroundColor",
                    r.today ? W.rowTodayColor(ctx) : Color.TRANSPARENT);
            rv.setInt(R.id.ev_stripe, "setBackgroundColor", W.stripeColor(ctx, l.color));
            rv.setTextViewText(R.id.ev_start, Lesson.hhmm(l.start));
            rv.setTextViewText(R.id.ev_end, Lesson.hhmm(l.end));
            rv.setTextViewTextSize(R.id.ev_start, TypedValue.COMPLEX_UNIT_SP, 12f * sc);
            rv.setTextViewTextSize(R.id.ev_end, TypedValue.COMPLEX_UNIT_SP, 9f * sc);
            rv.setTextColor(R.id.ev_start, W.textMain(ctx));
            rv.setTextColor(R.id.ev_end, W.textFaint(ctx));
            rv.setTextViewText(R.id.ev_name, l.displayName());
            rv.setTextViewTextSize(R.id.ev_name, TypedValue.COMPLEX_UNIT_SP, 12.5f * sc);
            rv.setTextColor(R.id.ev_name, due ? W.GOLD : W.textMain(ctx));
            rv.setViewVisibility(R.id.ev_dues, due ? View.VISIBLE : View.GONE);
            rv.setTextViewTextSize(R.id.ev_dues, TypedValue.COMPLEX_UNIT_SP, 11f * sc);
        }
        // 줄을 누르면 웹 시간표가 열린다.
        // (목록 안에서는 pendingIntentTemplate 대신 줄마다 직접 PendingIntent 를 붙인다 —
        //  Android 12+ 의 PendingIntent 변조 제한과 무관하게 동작한다)
        rv.setOnClickPendingIntent(r.type == TYPE_DAY ? R.id.day_root : R.id.row_root,
                W.openIntent(ctx));
        return rv;
    }

    @Override
    public RemoteViews getLoadingView() {
        return null;
    }

    @Override
    public int getViewTypeCount() {
        return 2;
    }

    @Override
    public long getItemId(int position) {
        return position;
    }

    @Override
    public boolean hasStableIds() {
        return false;
    }
}
