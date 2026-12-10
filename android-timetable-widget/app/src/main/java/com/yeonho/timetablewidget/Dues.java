package com.yeonho.timetablewidget;

import java.util.Calendar;
import java.util.List;
import java.util.Locale;
import java.util.TimeZone;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * 회비일(💰) 판정 — 웹 시간표 v14 의 규칙을 그대로 옮겼다.
 *
 *  · 이름 뒤(끝)의 1~31 숫자가 그 학생의 매월 회비일 (앞 숫자는 학생 번호라 무시)
 *  · 오늘(Asia/Seoul) 기준 0일 ~ +7일 안에 도래할 때만 강조
 *  · 이미 이번 달 회비 완료(paid 에 'YYYY-MM')면 강조하지 않는다
 *  · 파란색 계열 일정은 회비일 대상에서 뺀다
 */
public final class Dues {

    private static final Pattern TRAILING_DAY = Pattern.compile("(?:^|\\D)([1-9]|[12]\\d|3[01])$");

    private static final String[] BLUE_FAMILY = {"#1D4ED8", "#3B76E1", "#69A1F8", "#BBD7FC", "#E3EFFD"};

    private Dues() {}

    public static TimeZone kst() {
        return TimeZone.getTimeZone("Asia/Seoul");
    }

    public static Calendar todayKst() {
        return Calendar.getInstance(kst(), Locale.KOREA);
    }

    /** 0 = 월 … 6 = 일 (웹 시간표의 d 값과 같은 기준) */
    public static int dayIndex(Calendar c) {
        return (c.get(Calendar.DAY_OF_WEEK) + 5) % 7;
    }

    /** 이름 끝의 회비일 숫자. 없으면 0. */
    public static int parseDuesDay(String name) {
        if (name == null) return 0;
        String s = name.replaceAll("\\s+$", "");
        Matcher m = TRAILING_DAY.matcher(s);
        if (!m.find()) return 0;
        try {
            return Integer.parseInt(m.group(1));
        } catch (NumberFormatException e) {
            return 0;
        }
    }

    /** 파란색(변동 대기함 색) 계열인지. */
    public static boolean isBlue(String hex) {
        if (hex == null || hex.isEmpty() || "none".equalsIgnoreCase(hex)) return false;
        String u = hex.toUpperCase(Locale.ROOT);
        for (String b : BLUE_FAMILY) {
            if (b.equals(u)) return true;
        }
        if (!u.matches("^#[0-9A-F]{6}$")) return false;
        float r = Integer.parseInt(u.substring(1, 3), 16) / 255f;
        float g = Integer.parseInt(u.substring(3, 5), 16) / 255f;
        float b = Integer.parseInt(u.substring(5, 7), 16) / 255f;
        float mx = Math.max(r, Math.max(g, b));
        float mn = Math.min(r, Math.min(g, b));
        float d = mx - mn;
        if (d == 0f) return false;
        float h = mx == b ? 60f * (4f + (r - g) / d)
                : mx == g ? 60f * (2f + (b - r) / d)
                : 60f * ((g - b) / d);
        if (h < 0) h += 360f;
        float l = (mx + mn) / 2f;
        float s = (1f - Math.abs(2f * l - 1f)) == 0f ? 0f : d / (1f - Math.abs(2f * l - 1f));
        return h >= 195f && h <= 240f && s >= 0.2f;
    }

    private static String ymKey(int y, int m) {
        return y + "-" + String.format(Locale.ROOT, "%02d", m);
    }

    private static int daysInMonth(int y, int m) {
        Calendar c = Calendar.getInstance(kst(), Locale.KOREA);
        c.clear();
        c.set(y, m - 1, 1);
        return c.getActualMaximum(Calendar.DAY_OF_MONTH);
    }

    private static boolean isPaid(Lesson l, String ym) {
        List<String> paid = l.paid;
        return paid != null && paid.contains(ym);
    }

    /** 오늘부터 7일 안에 회비일이 오고 아직 완료 표시가 없으면 true. */
    public static boolean isDue(Lesson l) {
        return isDue(l, todayKst());
    }

    public static boolean isDue(Lesson l, Calendar today) {
        if (isBlue(l.color)) return false;
        int dues = parseDuesDay(l.rawName);
        if (dues == 0) return false;
        for (int k = 0; k <= 7; k++) {
            Calendar c = (Calendar) today.clone();
            c.add(Calendar.DAY_OF_MONTH, k);
            int y = c.get(Calendar.YEAR);
            int m = c.get(Calendar.MONTH) + 1;
            int dim = Math.min(dues, daysInMonth(y, m));
            if (c.get(Calendar.DAY_OF_MONTH) != dim) continue;
            return !isPaid(l, ymKey(y, m));
        }
        return false;
    }
}
