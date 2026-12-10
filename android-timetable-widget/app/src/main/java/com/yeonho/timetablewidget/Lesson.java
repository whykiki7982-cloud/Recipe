package com.yeonho.timetablewidget;

import java.util.ArrayList;
import java.util.List;

/**
 * 시간표 일정 한 건.
 *
 * Firebase `yeonho_studio_data/events` 의 한 항목과 같은 모양이다.
 *   { id, n(이름), d(요일 0=월 ~ 6=일), s(시작 분), e(끝 분), c(색 #RRGGBB), m(메모),
 *     isMeal(식사 여부), paid:['2026-12'], prevColor, h('left'/'right' 칸 나눔) }
 *
 * 위젯은 읽기만 한다. (DB 에 쓰는 코드는 이 앱에 없다)
 */
public final class Lesson {
    public static final String[] DAY_NAMES = {"월", "화", "수", "목", "금", "토", "일"};

    public final String id;
    /** 저장된 이름 그대로. '*' 는 화면에서 🚗 로 바뀐다. */
    public final String rawName;
    public final String color;
    public final int day;
    public final int start;   // 자정부터 분
    public final int end;     // 자정부터 분
    public final boolean meal;
    public final String half; // 'left' / 'right' / null
    public final List<String> paid;

    public Lesson(String id, String rawName, String color, int day, int start, int end,
                  boolean meal, String half, List<String> paid) {
        this.id = id;
        this.rawName = rawName == null ? "" : rawName;
        this.color = color == null ? "#A97DF5" : color;
        this.day = day;
        this.start = start;
        this.end = end;
        this.meal = meal;
        this.half = half;
        this.paid = paid == null ? new ArrayList<>() : paid;
    }

    /** 화면에 보여 줄 이름. '*' → 🚗 (저장된 데이터는 건드리지 않는다) */
    public String displayName() {
        return rawName.replace("*", "🚗");
    }

    public int durationMin() {
        return Math.max(0, end - start);
    }

    public static String hhmm(int minutes) {
        int m = Math.max(0, minutes);
        return String.format(java.util.Locale.KOREA, "%02d:%02d", m / 60, m % 60);
    }

    public String timeText() {
        return hhmm(start) + " – " + hhmm(end);
    }
}
