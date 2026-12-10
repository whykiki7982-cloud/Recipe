package com.yeonho.timetablewidget;

import java.util.ArrayList;
import java.util.List;

/**
 * 주간 격자표(월~일 × 오전 9:00~오후 11:00)를 그리는 순수 자바 렌더러.
 *
 *  · android.graphics 를 쓰지 않는다 — 그리기 명령만 {@link Pen} 으로 내보낸다.
 *    그래서 위젯에서는 {@link AndroidPen}(Canvas) 이, PC 미리보기 하네스에서는 AwtPen 이 같은 코드를 그대로 실행한다.
 *    (레이아웃 계산·색·겹침 분할은 한 곳에서만 관리한다)
 *  · 웹 시간표 v14 의 배치 규칙을 그대로 옮겼다: 09:00~24:00 15시간, 시작/길이 비례, 겹치면 좌우 1/2·1/3 분할.
 */
public final class GridRenderer {

    public static final int START_MIN = 540;   // 09:00
    public static final int END_MIN = 1440;    // 24:00
    public static final int HOURS = (END_MIN - START_MIN) / 60;   // 15

    public static final int ALIGN_LEFT = 0;
    public static final int ALIGN_CENTER = 1;
    public static final int ALIGN_RIGHT = 2;

    /** 그리기 도구. 플랫폼(안드로이드 Canvas / PC Java2D)마다 따로 구현한다. */
    public interface Pen {
        void rect(float l, float t, float r, float b, int argb);

        void roundRect(float l, float t, float r, float b, float radius, int argb);

        void roundRectStroke(float l, float t, float r, float b, float radius, int argb, float width);

        void line(float x1, float y1, float x2, float y2, int argb, float width);

        void circle(float cx, float cy, float radius, int argb);

        /** anchorX 는 align 기준점(왼쪽·가운데·오른쪽), baselineY 는 글자 기준선. */
        void text(String s, float anchorX, float baselineY, float sizePx, boolean bold,
                  int argb, int align, boolean shadow);

        float textWidth(String s, float sizePx, boolean bold);

        /** 기준선 위쪽 높이(양수). */
        float ascent(float sizePx, boolean bold);

        /** 기준선 아래쪽 높이(양수). */
        float descent(float sizePx, boolean bold);

        void pushClip(float l, float t, float r, float b);

        void popClip();
    }

    /** 위젯 설정값. */
    public static final class Style {
        public int opacity = 0;        // 0~100 배경 불투명도
        public boolean light = false;  // true = 밝은 배경용(어두운 글씨)
        public int textScale = 1;      // 0 작게 / 1 보통 / 2 크게
        public float density = 2.75f;  // dp → px
        public int todayIndex = 0;     // 0=월 … 6=일
    }

    /** 한 칸 안에서의 가로 자리(%) */
    public static final class Slot {
        public float l;
        public float w;
        public boolean split;
    }

    private GridRenderer() {}

    // ── 색 ────────────────────────────────────────────────

    /** 웹 v14 팔레트 — 연한 색(3·4번째)은 어두운 글씨. */
    private static final String[][] PALETTE = {
            {"#C6480C", "#E86A33", "#F6835F", "#FDE8D7", "#FFF3E6"},
            {"#C58B00", "#E59F00", "#F2B71D", "#FFF59D", "#FFFDE7"},
            {"#147A63", "#4CAF50", "#66BB6A", "#D5E3C8", "#E5F5E8"},
            {"#1D4ED8", "#3B76E1", "#69A1F8", "#BBD7FC", "#E3EFFD"},
            {"#5E17EB", "#8A56E8", "#A97DF5", "#E5C2FA", "#F7EEFE"},
            {"#D81B60", "#EC407A", "#FF6E91", "#FFC1D3", "#FFE4EC"},
            {"#4B5563", "#6B7280", "#9CA3AF", "#D1D5DB", "#ECECEC"}
    };

    /** 배경색에 맞는 글씨색 — 웹 v14 의 textForBg 와 같은 규칙(팔레트 3번째부터 어두운 글씨). */
    public static int textColorFor(String hex) {
        if (hex == null || hex.isEmpty() || "none".equalsIgnoreCase(hex)) return 0xFF222222;
        String u = hex.trim().toUpperCase(java.util.Locale.ROOT);
        if ("#F5EAD6".equals(u) || "#E5C2FA".equals(u)) return 0xFF222222;
        for (String[] family : PALETTE) {
            for (int i = 0; i < family.length; i++) {
                if (family[i].equals(u)) return i >= 3 ? 0xFF222222 : 0xFFFFFFFF;
            }
        }
        return luminance(u) > 0.62f ? 0xFF222222 : 0xFFFFFFFF;
    }

    /** #RRGGBB 파싱. 실패하면 fallback. */
    public static int parseColor(String hex, int fallback) {
        if (hex == null) return fallback;
        String s = hex.trim();
        if (s.isEmpty() || "none".equalsIgnoreCase(s)) return fallback;
        if (s.startsWith("#")) s = s.substring(1);
        if (s.length() != 6 && s.length() != 8) return fallback;
        try {
            long v = Long.parseLong(s, 16);
            if (s.length() == 6) v |= 0xFF000000L;
            return (int) v;
        } catch (NumberFormatException e) {
            return fallback;
        }
    }

    public static float luminance(String hex) {
        int c = parseColor(hex, 0xFF808080);
        return luminance(c);
    }

    public static float luminance(int argb) {
        float r = ((argb >> 16) & 0xFF) / 255f;
        float g = ((argb >> 8) & 0xFF) / 255f;
        float b = (argb & 0xFF) / 255f;
        return 0.299f * r + 0.587f * g + 0.114f * b;
    }

    // ── 겹침 분할 (웹 v14 computeLayout 이식) ──────────────

    /**
     * 한 요일의 수업들을 시작 시각 순으로 받아, 각 수업이 칸 안에서 차지할 가로 위치를 돌려준다.
     * 반환 배열은 들어온 목록과 같은 순서다.
     */
    public static Slot[] layout(List<Lesson> dayLessons) {
        int n = dayLessons.size();
        Slot[] out = new Slot[n];
        for (int i = 0; i < n; i++) {
            out[i] = new Slot();
            out[i].l = 0;
            out[i].w = 100f;
        }
        if (n == 0) return out;

        // 시작 → 끝 순서
        List<Integer> order = new ArrayList<>();
        for (int i = 0; i < n; i++) order.add(i);
        java.util.Collections.sort(order, (a, b) -> {
            Lesson x = dayLessons.get(a), y = dayLessons.get(b);
            if (x.start != y.start) return x.start - y.start;
            return x.end - y.end;
        });

        // 시간이 이어지거나 겹치는 것끼리 한 덩어리(연결 성분)
        List<List<Integer>> clusters = new ArrayList<>();
        List<Integer> cur = new ArrayList<>();
        int curEnd = -1;
        for (int idx : order) {
            Lesson it = dayLessons.get(idx);
            if (!cur.isEmpty() && it.start >= curEnd) {
                clusters.add(cur);
                cur = new ArrayList<>();
                curEnd = -1;
            }
            cur.add(idx);
            curEnd = Math.max(curEnd, it.end);
        }
        if (!cur.isEmpty()) clusters.add(cur);

        for (List<Integer> cl : clusters) {
            if (cl.size() == 1) {
                Slot s = out[cl.get(0)];
                String h = dayLessons.get(cl.get(0)).half;
                if ("left".equals(h)) {
                    s.l = 0;
                    s.w = 50;
                    s.split = true;
                } else if ("right".equals(h)) {
                    s.l = 50;
                    s.w = 50;
                    s.split = true;
                }
                continue;
            }

            int fixedCount = 0;
            for (int idx : cl) {
                String h = dayLessons.get(idx).half;
                if ("left".equals(h) || "right".equals(h)) fixedCount++;
            }

            if (fixedCount == cl.size()) {
                for (int idx : cl) {
                    Slot s = out[idx];
                    s.l = "right".equals(dayLessons.get(idx).half) ? 50 : 0;
                    s.w = 50;
                    s.split = true;
                }
            } else if (fixedCount == 0) {
                // 웹과 같이: 자기와 실제로 겹치는 카드 수만큼 나눠 갖는다
                for (int idx : cl) {
                    Lesson it = dayLessons.get(idx);
                    List<Integer> ov = new ArrayList<>();
                    for (int other : cl) {
                        Lesson o = dayLessons.get(other);
                        if (it.start < o.end && it.end > o.start) ov.add(other);
                    }
                    if (ov.size() > 1) {
                        int pos = ov.indexOf(idx);
                        float w = 100f / ov.size();
                        Slot s = out[idx];
                        s.l = pos * w;
                        s.w = w;
                        s.split = true;
                    }
                }
            } else {
                // 고정 반쪽 + 새 카드가 섞인 칸: 겹치는 것끼리 빈 줄(lane)로 비켜 간다
                List<Integer> laneEnd = new ArrayList<>();
                int[] laneOf = new int[n];
                for (int idx : cl) {
                    Lesson it = dayLessons.get(idx);
                    int lane = -1;
                    for (int i = 0; i < laneEnd.size(); i++) {
                        if (laneEnd.get(i) <= it.start) {
                            lane = i;
                            break;
                        }
                    }
                    if (lane < 0) {
                        laneEnd.add(it.end);
                        lane = laneEnd.size() - 1;
                    } else {
                        laneEnd.set(lane, it.end);
                    }
                    laneOf[idx] = lane;
                }
                int lanes = laneEnd.size();
                for (int idx : cl) {
                    Slot s = out[idx];
                    s.l = laneOf[idx] * (100f / lanes);
                    s.w = 100f / lanes;
                    s.split = lanes > 1;
                }
            }
        }
        return out;
    }

    // ── 그리기 ────────────────────────────────────────────

    public static void draw(Pen p, int w, int h, List<Lesson> lessons, Style st) {
        if (w <= 0 || h <= 0) return;
        final float d = Math.max(1f, st.density);
        final float sc = st.textScale == 0 ? 0.88f : (st.textScale >= 2 ? 1.18f : 1f);

        final int base = st.light ? 0xFF17131F : 0xFFF7F4FB;
        final int dim = withAlpha(base, 0.66f);
        final int hourLine = st.light ? 0x24000000 : 0x24FFFFFF;
        final int headLine = st.light ? 0x3D000000 : 0x3AFFFFFF;
        final int gold = st.light ? 0xFFA9741A : 0xFFE7BE6C;

        // 배경(불투명도). 0% 면 아무것도 칠하지 않아 완전 투명.
        if (st.opacity > 0) {
            int a = Math.round(255f * Math.min(100, st.opacity) / 100f);
            int bg = st.light ? (a << 24) | 0x00FAF7F2 : (a << 24) | 0x0012101A;
            p.rect(0, 0, w, h, bg);
        }

        // ── 자리 계산 ──
        float padL = Math.max(2f, 3.5f * d);
        float padR = Math.max(2f, 3f * d);
        float padT = Math.max(1f, 2f * d);
        float padB = Math.max(1f, 2f * d);

        float axisW = clamp(w * 0.072f, 21f * d, 34f * d);
        float colW = (w - padL - padR - axisW) / 7f;
        float headerH = clamp(colW * 0.40f, 12.5f * d, 19f * d);

        float gridL = padL + axisW;
        float gridR = w - padR;
        float gridT = padT + headerH;
        float gridB = h - padB;
        float gridH = Math.max(4f, gridB - gridT);
        float hourH = gridH / HOURS;

        // ── 시간 구분선 ──
        p.line(padL, gridT, gridR, gridT, headLine, Math.max(1f, 0.6f * d));
        for (int i = 1; i <= HOURS; i++) {
            float y = gridT + i * hourH;
            if (y > gridB + 0.5f) break;
            p.line(gridL, y, gridR, y, hourLine, Math.max(1f, 0.55f * d));
        }

        // ── 요일 머리글 ──
        float daySize = clamp(colW * 0.24f, 8f * d, 11.2f * d) * sc;
        float dayAsc = p.ascent(daySize, true);
        float dayDesc = p.descent(daySize, true);
        float dayBase = padT + (headerH - (dayAsc + dayDesc)) / 2f + dayAsc;
        for (int i = 0; i < 7; i++) {
            boolean today = i == st.todayIndex;
            float cx = gridL + (i + 0.5f) * colW;
            String label = Lesson.DAY_NAMES[i];
            p.text(label, cx, dayBase, daySize, today, today ? gold : dim, ALIGN_CENTER, true);
            if (today) {
                float tw = p.textWidth(label, daySize, true);
                float r = Math.max(1.2f, 1.5f * d);
                p.circle(cx + tw / 2f + r * 2.1f, dayBase - dayAsc * 0.62f, r, gold);
            }
        }

        // ── 시간축 (1~15 · 9:00~11:00) ──
        for (int i = 0; i < HOURS; i++) {
            float cellTop = gridT + i * hourH;
            int h24 = 9 + i;
            boolean pm = h24 >= 13;
            int h12 = h24 > 12 ? h24 - 12 : h24;
            String hourTxt = h12 + ":00";

            // 칸이 낮으면 시각만 한 줄로 (숫자 생략)
            if (hourH < 20f * d) {
                float s2 = clamp(hourH * 0.50f, 5.4f * d, 8.6f * d) * sc;
                float b2 = cellTop + (hourH - (p.ascent(s2, false) + p.descent(s2, false))) / 2f
                        + p.ascent(s2, false);
                String one = pm ? "오후 " + h12 : h12 + ":00";
                float maxW = axisW - 2.2f * d;
                float tw1 = p.textWidth(one, s2, false);
                if (tw1 > maxW) s2 = Math.max(4.6f * d, s2 * maxW / tw1);
                p.text(one, gridL - 2.2f * d, b2, s2, false, withAlpha(base, 0.54f), ALIGN_RIGHT, true);
                continue;
            }

            float numSize = clamp(hourH * 0.24f, 5.2f * d, 7.4f * d) * sc;
            float hourSize = clamp(hourH * 0.30f, 6.4f * d, 9.2f * d) * sc;
            float numBase = cellTop + 0.6f * d + p.ascent(numSize, false);
            float hourBase = numBase + hourSize * 1.06f;

            p.text(String.valueOf(i + 1), gridL - 2.2f * d, numBase, numSize, false,
                    withAlpha(base, 0.40f), ALIGN_RIGHT, true);
            // 오후는 시각과 함께: 「오후 1:00」
            String two = pm ? "오후 " + hourTxt : hourTxt;
            float maxW2 = axisW - 2.2f * d;
            float tw2 = p.textWidth(two, hourSize, false);
            if (tw2 > maxW2) hourSize = Math.max(5f * d, hourSize * maxW2 / tw2);
            p.text(two, gridL - 2.2f * d, hourBase, hourSize, false, withAlpha(base, 0.52f), ALIGN_RIGHT, true);
        }

        // ── 수업 블록 ──
        float span = END_MIN - START_MIN;
        if (lessons == null || lessons.isEmpty()) {
            float es = clamp(colW * 0.34f, 7f * d, 10.5f * d) * sc;
            p.text("↻ 를 눌러 시간표를 불러와 주세요", (gridL + gridR) / 2f, gridT + gridH * 0.46f,
                    es, false, dim, ALIGN_CENTER, true);
            return;
        }
        List<Lesson> dayList = new ArrayList<>();
        for (int day = 0; day < 7; day++) {
            dayList.clear();
            for (Lesson l : lessons) if (l.day == day) dayList.add(l);
            if (dayList.isEmpty()) continue;
            java.util.Collections.sort(dayList, (a, b) -> {
                if (a.start != b.start) return a.start - b.start;
                return a.end - b.end;
            });
            Slot[] slots = layout(dayList);
            float colLeft = gridL + day * colW;

            for (int i = 0; i < dayList.size(); i++) {
                Lesson l = dayList.get(i);
                float s = clamp(l.start, START_MIN, END_MIN);
                float e = clamp(l.end, START_MIN, END_MIN);
                if (e <= s) continue;
                Slot sl = slots[i];
                float left = colLeft + colW * sl.l / 100f + 0.5f;
                float right = colLeft + colW * (sl.l + sl.w) / 100f - 0.5f;
                float top = gridT + (s - START_MIN) / span * gridH + 0.7f;
                float bottom = gridT + (e - START_MIN) / span * gridH - 1f;
                if (right - left < 2f || bottom - top < 2f) continue;
                drawBlock(p, l, left, top, right, bottom, sl.split, d, sc);
            }
        }
    }

    private static void drawBlock(Pen p, Lesson l, float left, float top, float right, float bottom,
                                  boolean split, float d, float sc) {
        String hex = l.color;
        boolean noColor = hex == null || hex.isEmpty() || "none".equalsIgnoreCase(hex);
        int bg = noColor ? 0xFFFFFFFF : parseColor(hex, 0xFFA97DF5);
        int fg = textColorFor(noColor ? null : hex);
        float bw = right - left;
        float bh = bottom - top;
        float radius = Math.min(2.4f * d, Math.min(bw * 0.22f, bh * 0.30f));

        p.roundRect(left, top, right, bottom, radius, bg);
        if (noColor) p.roundRectStroke(left, top, right, bottom, radius, 0xFFCBD5E1, Math.max(1f, 0.7f * d));

        boolean due = Dues.isDue(l);
        if (due && bh >= 9f * d) {
            p.roundRectStroke(left, top, right, bottom, radius, 0xFFF0B429, Math.max(1.1f, 1.2f * d));
        }

        // 이름 ( * → 🚗 )
        String name = l.displayName();
        float padX = Math.min(2.6f * d, bw * 0.14f);
        float badge = due ? Math.min(bh * 0.52f, 8.6f * d) : 0f;
        float availW = bw - padX * 2f - (due ? badge * 1.15f : 0f);

        float nameDp = Math.max(5.4f, Math.min(11.6f, (bw / d) * 0.32f));
        float size = Math.min(nameDp * sc * d, bh * 0.74f);
        if (size >= 4.2f * d && availW > 2f) {
            // 이름이 칸보다 길면 먼저 글씨를 조금 줄이고, 그래도 넘치면 … 로 자른다 (좁은 위젯에서 이름이 더 보이게)
            float w0 = p.textWidth(name, size, false);
            if (w0 > availW) {
                size = Math.max(5.2f * d, Math.min(size, size * (availW / w0) * 0.97f));
            }
            float asc = p.ascent(size, false);
            float desc = p.descent(size, false);
            float baseY = top + (bh - (asc + desc)) / 2f + asc;
            if (bh < (asc + desc) * 1.15f) baseY = top + Math.max(0.4f * d, (bh - (asc + desc)) / 2f) + asc;

            String fitted = fit(p, name, size, availW);
            p.pushClip(left + 0.5f, top + 0.5f, right - 0.5f, bottom - 0.5f);
            p.text(fitted, left + padX, baseY, size, false, fg, ALIGN_LEFT, false);
            p.popClip();
        }

        if (due && badge >= 3.5f * d) {
            float ba = p.ascent(badge, false);
            float bBase = top + Math.min(bh * 0.30f, badge * 0.55f) + ba * 0.45f;
            p.text("💰", right - 1.6f * d, bBase, badge, false, fg, ALIGN_RIGHT, false);
        }
    }

    /** 폭에 안 들어가면 끝을 … 로 줄인다. (🚗 같은 서로게이트 문자를 반으로 자르지 않는다) */
    private static String fit(Pen p, String s, float size, float maxW) {
        if (s == null || s.isEmpty()) return "";
        if (p.textWidth(s, size, false) <= maxW) return s;
        String ell = "…";
        float ellW = p.textWidth(ell, size, false);
        StringBuilder sb = new StringBuilder();
        int i = 0;
        while (i < s.length()) {
            int next = s.offsetByCodePoints(i, 1);
            String candidate = sb.toString() + s.substring(i, next);
            if (p.textWidth(candidate, size, false) + ellW > maxW) return candidate + ell;
            sb.append(s, i, next);
            i = next;
        }
        return sb.toString();
    }

    private static int withAlpha(int argb, float factor) {
        int a = Math.round(((argb >>> 24) & 0xFF) * factor);
        return (a << 24) | (argb & 0x00FFFFFF);
    }

    public static float clamp(float v, float lo, float hi) {
        return v < lo ? lo : (v > hi ? hi : v);
    }
}
