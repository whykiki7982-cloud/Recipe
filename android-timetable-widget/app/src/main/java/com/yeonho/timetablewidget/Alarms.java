package com.yeonho.timetablewidget;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.Context;

/**
 * 15분마다 자동 동기화 (배터리를 아끼려고 inexact 알람).
 * 위젯이 처음 놓일 때 · 재부팅할 때 건다.
 */
final class Alarms {

    static final long INTERVAL_MS = 15L * 60L * 1000L;

    private Alarms() {}

    static void schedule(Context c) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        PendingIntent pi = W.refreshIntent(c);
        try {
            am.setInexactRepeating(AlarmManager.RTC, System.currentTimeMillis() + INTERVAL_MS,
                    INTERVAL_MS, pi);
        } catch (Exception ignored) {
        }
    }

    static void cancel(Context c) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        try {
            am.cancel(W.refreshIntent(c));
        } catch (Exception ignored) {
        }
    }
}
