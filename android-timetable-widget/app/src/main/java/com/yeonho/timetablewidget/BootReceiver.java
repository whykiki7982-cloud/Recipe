package com.yeonho.timetablewidget;

import android.appwidget.AppWidgetManager;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** 재부팅 · 앱 업데이트 뒤 15분 자동 동기화(JobScheduler + 보조 알람)를 다시 건다. */
public class BootReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context c, Intent intent) {
        if (c == null) return;
        Alarms.schedule(c);
        Sync.schedulePeriodic(c);
        boolean hasWidget = false;
        try {
            int[] ids = AppWidgetManager.getInstance(c)
                    .getAppWidgetIds(new android.content.ComponentName(c, TimetableWidgetProvider.class));
            hasWidget = ids != null && ids.length > 0;
        } catch (Exception ignored) {
        }
        if (hasWidget) {
            Sync.requestNow(c, false);
            TimetableWidgetProvider.refreshAsync(c);
        }
    }
}
