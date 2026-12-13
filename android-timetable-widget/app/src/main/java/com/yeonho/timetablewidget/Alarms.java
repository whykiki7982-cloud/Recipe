package com.yeonho.timetablewidget;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.Context;

/**
 * 15분마다 한 번씩 동기화를 깨우는 보조 알람.
 *
 * v1.1.2 부터는 JobScheduler 주기 작업(Sync.schedulePeriodic)이 본체이고,
 * 이 알람은 그 위에 얹는 보조 장치다. (삼성 절전 모드에서 알람이 미뤄지더라도 JobScheduler 가 계속 돈다)
 * 알람은 ↻ 누른 것과 구분되도록 조용한 동기화(ACTION_PERIODIC)를 보낸다 — 위젯에 "새로고침 중…" 이 뜨지 않는다.
 */
final class Alarms {

    static final long INTERVAL_MS = 15L * 60L * 1000L;

    private Alarms() {}

    static void schedule(Context c) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        PendingIntent pi = W.periodicIntent(c);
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
            am.cancel(W.periodicIntent(c));
        } catch (Exception ignored) {
        }
    }
}
