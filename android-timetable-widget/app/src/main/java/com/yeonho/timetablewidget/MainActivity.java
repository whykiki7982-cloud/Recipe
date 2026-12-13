package com.yeonho.timetablewidget;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.Typeface;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.Settings;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.widget.Button;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.RadioGroup;
import android.widget.SeekBar;
import android.widget.TextView;

import java.util.Calendar;
import java.util.List;
import java.util.Locale;

/**
 * 앱 아이콘을 누르면 열리는 설정 · 미리보기 화면.
 *
 *  · 위젯 모양 미리보기 (주간 격자표는 위젯과 같은 Canvas 코드로 그려서 보여 준다)
 *  · 배경 불투명도 · 글자 크기 · 배경 위 글씨색 · 보기(격자표/목록/오늘만) → 바꾸면 위젯이 바로 따라 바뀐다
 *  · 지금 새로고침 · 시간표 열기 · 위젯 추가 방법
 */
public class MainActivity extends Activity {

    private TextView status;
    private TextView opacityValue;
    private LinearLayout previewInner;
    private SeekBar seek;
    private RadioGroup groupText, groupTheme, groupMode;
    private Button btnRefresh;

    private boolean binding = false;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_main);

        status = findViewById(R.id.status);
        opacityValue = findViewById(R.id.opacity_value);
        previewInner = findViewById(R.id.preview_inner);
        seek = findViewById(R.id.seek_opacity);
        groupText = findViewById(R.id.group_text);
        groupTheme = findViewById(R.id.group_theme);
        groupMode = findViewById(R.id.group_mode);
        btnRefresh = findViewById(R.id.btn_refresh);

        bindPrefsToUi();
        wireEvents();

        renderPreview();
        renderStatus();

        // 저장된 시간표가 없거나 오래됐으면 조용히 새로 받아 온다
        if (DataStore.cached(this).isEmpty()
                || System.currentTimeMillis() - DataStore.lastOkAt(this) > 5 * 60 * 1000L) {
            TimetableWidgetProvider.refreshAsync(this, () -> runOnUiThread(() -> {
                renderPreview();
                renderStatus();
            }));
        }
    }

    @Override
    protected void onResume() {
        super.onResume();
        renderPreview();
        renderStatus();
    }

    // ── 설정값 ↔ 화면 ──────────────────────────────────────

    private void bindPrefsToUi() {
        binding = true;

        int opacity = DataStore.getOpacity(this);
        seek.setProgress(opacity);
        opacityValue.setText(opacity + "%");

        switch (DataStore.getTextScale(this)) {
            case 0: groupText.check(R.id.rb_text_small); break;
            case 2: groupText.check(R.id.rb_text_large); break;
            default: groupText.check(R.id.rb_text_normal); break;
        }
        groupTheme.check(DataStore.isLight(this) ? R.id.rb_theme_light : R.id.rb_theme_dark);
        switch (DataStore.getView(this)) {
            case 1: groupMode.check(R.id.rb_mode_list); break;
            case 2: groupMode.check(R.id.rb_mode_today); break;
            default: groupMode.check(R.id.rb_mode_grid); break;
        }

        binding = false;
    }

    private void wireEvents() {
        seek.setOnSeekBarChangeListener(new SeekBar.OnSeekBarChangeListener() {
            @Override
            public void onProgressChanged(SeekBar bar, int value, boolean fromUser) {
                opacityValue.setText(value + "%");
                if (binding) return;
                DataStore.prefs(MainActivity.this).edit().putInt(DataStore.K_OPACITY, value).apply();
                W.updateAll(MainActivity.this);
            }

            @Override public void onStartTrackingTouch(SeekBar bar) {}

            @Override public void onStopTrackingTouch(SeekBar bar) {
                renderPreview();
            }
        });

        groupText.setOnCheckedChangeListener((group, id) -> {
            if (binding) return;
            int v = id == R.id.rb_text_small ? 0 : (id == R.id.rb_text_large ? 2 : 1);
            DataStore.prefs(this).edit().putInt(DataStore.K_TEXT, v).apply();
            W.updateAll(this);
            renderPreview();
        });

        groupTheme.setOnCheckedChangeListener((group, id) -> {
            if (binding) return;
            int v = id == R.id.rb_theme_light ? 1 : 0;
            DataStore.prefs(this).edit().putInt(DataStore.K_THEME, v).apply();
            W.updateAll(this);
            renderPreview();
        });

        groupMode.setOnCheckedChangeListener((group, id) -> {
            if (binding) return;
            int v = id == R.id.rb_mode_list ? 1 : (id == R.id.rb_mode_today ? 2 : 0);
            DataStore.prefs(this).edit().putInt(DataStore.K_VIEW, v).apply();
            W.updateAll(this);
            renderPreview();
        });

        btnRefresh.setOnClickListener(v -> {
            btnRefresh.setEnabled(false);
            btnRefresh.setText("새로고침 중…");
            TimetableWidgetProvider.refreshAsync(this, () -> runOnUiThread(() -> {
                btnRefresh.setEnabled(true);
                btnRefresh.setText(R.string.btn_refresh);
                renderPreview();
                renderStatus();
            }));
        });

        findViewById(R.id.btn_open).setOnClickListener(v -> openWeb());

        findViewById(R.id.btn_help).setOnClickListener(v -> showHelp());

        findViewById(R.id.btn_battery).setOnClickListener(v -> askBatteryExempt());
    }

    /** 삼성 휴대폰에서 앱이 「잠자기 앱」이 되면 15분 자동 동기화가 멈춘다 — 배터리 절전 예외로 빼 둔다. */
    private void askBatteryExempt() {
        boolean already = false;
        try {
            if (Build.VERSION.SDK_INT >= 23) {
                android.os.PowerManager pm = (android.os.PowerManager) getSystemService(POWER_SERVICE);
                already = pm != null && pm.isIgnoringBatteryOptimizations(getPackageName());
            }
        } catch (Throwable ignored) {
        }
        if (already) {
            new AlertDialog.Builder(this)
                    .setTitle("이미 설정되어 있어요")
                    .setMessage("이 앱은 배터리 절전 예외로 되어 있습니다.\n15분마다 자동으로 시간표를 맞추고, ↻ 를 누르면 바로 받아 옵니다.")
                    .setPositiveButton("확인", null)
                    .show();
            return;
        }
        new AlertDialog.Builder(this)
                .setTitle("배터리 절전에서 빼기")
                .setMessage("삼성 휴대폰이 이 앱을 「잠자기 앱」으로 잠재우면 자동 새로고침이 멈춥니다.\n"
                        + "다음 화면에서 「허용」을 눌러 주시면 15분 자동 동기화가 끊기지 않습니다.\n\n"
                        + "(전화·문자·다른 앱 사용에는 영향이 없습니다)")
                .setPositiveButton("설정 열기", (d, w) -> openBatteryExemptSetting())
                .setNegativeButton("나중에", null)
                .show();
    }

    private void openBatteryExemptSetting() {
        try {
            Intent i = new Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS,
                    Uri.parse("package:" + getPackageName()));
            startActivity(i);
            return;
        } catch (Throwable ignored) {
        }
        try {
            startActivity(new Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS));
        } catch (Throwable ignored) {
        }
    }

    private void openWeb() {
        try {
            startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(DataStore.WEB_URL)));
        } catch (Exception ignored) {
        }
    }

    private void showHelp() {
        String msg = "1. 홈 화면 빈 곳을 1초 정도 꾹 누릅니다.\n"
                + "2. 아래쪽 「위젯」을 누릅니다.\n"
                + "3. 목록에서 「연호 시간표 (투명 위젯)」을 찾습니다.\n"
                + "4. 홈 화면으로 끌어다 놓습니다. (4×3 칸 이상 권장 — 격자표는 세로로 길수록 잘 보입니다)\n\n"
                + "· 위젯의 ↻ 를 누르면 바로 새로고침합니다. (15분마다 자동으로도 맞춰집니다)\n"
                + "· ↻ 를 눌러도 예전 시간표가 그대로면, 아래 「배터리 절전에서 빼기」를 한 번만 눌러 주세요.\n"
                + "· 위젯의 격자표를 누르면 시간표 웹앱이 열립니다.\n"
                + "· 위젯 가장자리를 끌면 크기를 바꿀 수 있습니다. 이 화면의 설정이 위젯에 바로 적용됩니다.\n"
                + "· 배경 불투명도 0% 면 배경화면 사진이 그대로 비칩니다. 글씨가 안 보이면 「밝은 배경」으로 바꿔 보세요.";
        new AlertDialog.Builder(this)
                .setTitle("홈 화면에 위젯 추가하기")
                .setMessage(msg)
                .setPositiveButton("확인", null)
                .show();
    }

    // ── 미리보기 ───────────────────────────────────────────

    private void renderPreview() {
        previewInner.removeAllViews();

        List<Lesson> all = DataStore.cached(this);
        Calendar today = Dues.todayKst();
        int todayIdx = Dues.dayIndex(today);
        int view = DataStore.getView(this);
        boolean grid = view == 0;
        boolean todayOnly = view == 2;

        int todayCount = 0;
        for (Lesson l : all) if (l.day == todayIdx) todayCount++;

        Calendar end = (Calendar) today.clone();
        end.add(Calendar.DAY_OF_MONTH, 6);

        String title;
        if (grid) {
            title = "연호 시간표";
        } else if (todayOnly) {
            title = (today.get(Calendar.MONTH) + 1) + "월 " + today.get(Calendar.DAY_OF_MONTH) + "일 ("
                    + Lesson.DAY_NAMES[todayIdx] + ")";
        } else {
            title = (today.get(Calendar.MONTH) + 1) + "/" + today.get(Calendar.DAY_OF_MONTH)
                    + " – " + (end.get(Calendar.MONTH) + 1) + "/" + end.get(Calendar.DAY_OF_MONTH);
        }

        // 머리글
        LinearLayout header = new LinearLayout(this);
        header.setOrientation(LinearLayout.HORIZONTAL);
        header.setGravity(Gravity.CENTER_VERTICAL);

        ImageView icon = new ImageView(this);
        LinearLayout.LayoutParams ilp = new LinearLayout.LayoutParams(dp(13), dp(13));
        ilp.setMargins(0, 0, dp(5), 0);
        icon.setLayoutParams(ilp);
        icon.setImageResource(R.drawable.ic_calendar);
        icon.setColorFilter(DataStore.isLight(this) ? 0xFFA9741A : W.GOLD);
        header.addView(icon);

        LinearLayout titles = new LinearLayout(this);
        titles.setOrientation(LinearLayout.VERTICAL);
        titles.setLayoutParams(new LinearLayout.LayoutParams(0,
                ViewGroup.LayoutParams.WRAP_CONTENT, 1f));

        TextView t1 = new TextView(this);
        t1.setText(title);
        t1.setTextColor(W.textMain(this));
        t1.setTypeface(Typeface.DEFAULT_BOLD);
        t1.setTextSize(15f);
        titles.addView(t1);

        TextView t2 = new TextView(this);
        t2.setText(all.isEmpty() ? "시간표를 불러오는 중…" : (grid ? syncText() : ("오늘 수업 " + todayCount + "개")));
        t2.setTextColor(W.textDim(this));
        t2.setTextSize(10f);
        titles.addView(t2);

        header.addView(titles);
        header.addView(pillIcon(R.drawable.ic_refresh, W.textMain(this)));
        header.addView(pillIcon(R.drawable.ic_open, DataStore.isLight(this) ? 0xFFA9791F : W.GOLD));
        previewInner.addView(header);

        if (all.isEmpty()) {
            TextView empty = new TextView(this);
            empty.setText("새로고침 버튼을 눌러 시간표를 받아 주세요");
            empty.setTextColor(W.textDim(this));
            empty.setTextSize(12f);
            empty.setGravity(Gravity.CENTER);
            empty.setPadding(0, 46, 0, 46);
            previewInner.addView(empty);
            return;
        }

        if (grid) {
            // 위젯과 똑같은 Canvas 코드(AndroidPen + GridRenderer)로 그린다
            int w = Math.max(dp(240), getResources().getDisplayMetrics().widthPixels - dp(76));
            int h = Math.round(w * 0.66f);
            GridRenderer.Style st = new GridRenderer.Style();
            st.opacity = 0;   // 투명 배경 그대로 (카드 위에서 배경화면 역할)
            st.light = DataStore.isLight(this);
            st.textScale = DataStore.getTextScale(this);
            st.density = getResources().getDisplayMetrics().density;
            st.todayIndex = todayIdx;
            Bitmap bmp = AndroidPen.render(this, w, h, all, st);

            ImageView iv = new ImageView(this);
            LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(
                    ViewGroup.LayoutParams.MATCH_PARENT, Math.round(h * 0.92f));
            lp.setMargins(0, dp(6), 0, 0);
            iv.setLayoutParams(lp);
            iv.setScaleType(ImageView.ScaleType.FIT_XY);
            iv.setImageBitmap(bmp);
            previewInner.addView(iv);
            return;
        }

        // 오늘 요일 머리글 + 수업 줄 (목록 보기)
        previewInner.addView(dayHeader(Lesson.DAY_NAMES[todayIdx],
                (today.get(Calendar.MONTH) + 1) + "/" + today.get(Calendar.DAY_OF_MONTH),
                todayCount + "개"));

        int shown = 0;
        for (Lesson l : all) {
            if (l.day != todayIdx) continue;
            if (shown >= 6) break;
            previewInner.addView(eventRow(l, true));
            shown++;
        }
        if (shown == 0) {
            TextView none = new TextView(this);
            none.setText("오늘은 수업이 없습니다");
            none.setTextColor(W.textDim(this));
            none.setTextSize(12f);
            none.setPadding(4, 14, 4, 14);
            previewInner.addView(none);
        }
    }

    private String syncText() {
        long okAt = DataStore.lastOkAt(this);
        if (okAt <= 0) return "최근 동기화 —";
        Calendar f = Calendar.getInstance(Dues.kst(), Locale.KOREA);
        f.setTimeInMillis(okAt);
        return String.format(Locale.KOREA, "최근 동기화 %02d:%02d",
                f.get(Calendar.HOUR_OF_DAY), f.get(Calendar.MINUTE));
    }

    private ImageView pillIcon(int res, int tint) {
        ImageView iv = new ImageView(this);
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(dp(30), dp(27));
        lp.setMargins(dp(4), 0, 0, 0);
        iv.setLayoutParams(lp);
        iv.setBackgroundResource(R.drawable.bg_pill);
        iv.setImageResource(res);
        iv.setColorFilter(tint);
        iv.setPadding(dp(7), dp(7), dp(7), dp(7));
        return iv;
    }

    private View dayHeader(String day, String date, String count) {
        LinearLayout row = new LinearLayout(this);
        row.setOrientation(LinearLayout.HORIZONTAL);
        row.setGravity(Gravity.CENTER_VERTICAL);
        row.setPadding(dp(2), dp(12), dp(2), dp(2));

        View dot = new View(this);
        dot.setLayoutParams(new LinearLayout.LayoutParams(dp(4), dp(4)));
        dot.setBackgroundColor(W.ACCENT);
        LinearLayout.LayoutParams dlp = (LinearLayout.LayoutParams) dot.getLayoutParams();
        dlp.setMargins(0, 0, dp(5), 0);
        row.addView(dot);

        TextView d = new TextView(this);
        d.setText(day);
        d.setTextColor(W.GOLD);
        d.setTypeface(Typeface.DEFAULT_BOLD);
        d.setTextSize(12.5f);
        row.addView(d);

        TextView dt = new TextView(this);
        dt.setText(date);
        dt.setTextColor(W.GOLD);
        dt.setTextSize(9.5f);
        dt.setPadding(dp(4), 0, 0, 0);
        row.addView(dt);

        TextView cnt = new TextView(this);
        cnt.setText(count);
        cnt.setTextColor(W.textFaint(this));
        cnt.setTextSize(9f);
        cnt.setLayoutParams(new LinearLayout.LayoutParams(0,
                ViewGroup.LayoutParams.WRAP_CONTENT, 1f));
        cnt.setGravity(Gravity.END);
        row.addView(cnt);

        return row;
    }

    private View eventRow(Lesson l, boolean today) {
        boolean due = Dues.isDue(l);
        LinearLayout row = new LinearLayout(this);
        row.setOrientation(LinearLayout.HORIZONTAL);
        row.setGravity(Gravity.CENTER_VERTICAL);
        row.setPadding(dp(2), dp(3), dp(3), dp(3));
        if (today) row.setBackgroundColor(W.rowTodayColor(this));

        View stripe = new View(this);
        stripe.setLayoutParams(new LinearLayout.LayoutParams(dp(3), dp(21)));
        stripe.setBackgroundColor(W.stripeColor(this, l.color));
        row.addView(stripe);

        LinearLayout times = new LinearLayout(this);
        times.setOrientation(LinearLayout.VERTICAL);
        LinearLayout.LayoutParams tlp = new LinearLayout.LayoutParams(dp(45),
                ViewGroup.LayoutParams.WRAP_CONTENT);
        tlp.setMargins(dp(7), 0, 0, 0);
        times.setLayoutParams(tlp);

        TextView s = new TextView(this);
        s.setText(Lesson.hhmm(l.start));
        s.setTextColor(W.textMain(this));
        s.setTypeface(Typeface.DEFAULT_BOLD);
        s.setTextSize(12f);
        times.addView(s);

        TextView e = new TextView(this);
        e.setText(Lesson.hhmm(l.end));
        e.setTextColor(W.textFaint(this));
        e.setTextSize(9f);
        times.addView(e);
        row.addView(times);

        TextView name = new TextView(this);
        name.setText(l.displayName());
        name.setTextColor(due ? W.GOLD : W.textMain(this));
        name.setTextSize(12.5f);
        name.setMaxLines(1);
        name.setEllipsize(android.text.TextUtils.TruncateAt.END);
        name.setLayoutParams(new LinearLayout.LayoutParams(0,
                ViewGroup.LayoutParams.WRAP_CONTENT, 1f));
        row.addView(name);

        if (due) {
            TextView badge = new TextView(this);
            badge.setText("💰");
            badge.setTextSize(11f);
            row.addView(badge);
        }

        return row;
    }

    private void renderStatus() {
        int count = DataStore.cached(this).size();
        long okAt = DataStore.lastOkAt(this);
        String when = "아직 없음";
        if (okAt > 0) {
            Calendar f = Calendar.getInstance(Dues.kst(), Locale.KOREA);
            f.setTimeInMillis(okAt);
            when = String.format(Locale.KOREA, "%d/%d %02d:%02d",
                    f.get(Calendar.MONTH) + 1, f.get(Calendar.DAY_OF_MONTH),
                    f.get(Calendar.HOUR_OF_DAY), f.get(Calendar.MINUTE));
        }
        String text = "마지막 동기화 " + when + " · 수업 " + count + "건";

        // 시간표 데이터 자체가 마지막으로 바뀐 때 (웹에서 고친 시각) — 위젯이 예전 것을 보여 주는지 바로 알 수 있다
        long dbAt = DataStore.dbUpdatedAt(this);
        if (dbAt > 0) {
            Calendar f = Calendar.getInstance(Dues.kst(), Locale.KOREA);
            f.setTimeInMillis(dbAt);
            text += "\n시간표 데이터 갱신 " + String.format(Locale.KOREA, "%d/%d %02d:%02d",
                    f.get(Calendar.MONTH) + 1, f.get(Calendar.DAY_OF_MONTH),
                    f.get(Calendar.HOUR_OF_DAY), f.get(Calendar.MINUTE));
        }

        String err = DataStore.lastError(this);
        if (!err.isEmpty()) {
            text += "\n불러오기 실패(" + err + ") — 저장된 시간표를 보여 주고 있습니다.";
        }
        status.setText(text);
    }

    private int dp(int v) {
        return Math.round(v * getResources().getDisplayMetrics().density);
    }

    private int dp(float v) {
        return Math.round(v * getResources().getDisplayMetrics().density);
    }
}
