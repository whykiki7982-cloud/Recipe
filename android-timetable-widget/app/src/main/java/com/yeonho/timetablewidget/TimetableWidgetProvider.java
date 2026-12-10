package com.yeonho.timetablewidget;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;
import android.content.Intent;
import android.os.Bundle;

/**
 * 홈 화면 시간표 위젯.
 *
 *  · onUpdate      → 저장된 시간표로 즉시 그리고, 15분 알람을 건다
 *  · 새로고침 버튼 → Firebase 에서 다시 받아 온다 (읽기 전용 GET)
 *  · 위젯/목록 탭  → 연호 시간표 웹앱 열기
 */
public class TimetableWidgetProvider extends AppWidgetProvider {

    public static final String ACTION_REFRESH = "com.yeonho.timetablewidget.action.REFRESH";

    @Override
    public void onUpdate(Context c, AppWidgetManager mgr, int[] ids) {
        // 캐시로 먼저 그려서 위젯이 비어 보이지 않게 한다
        W.updateAll(c);
        Alarms.schedule(c);
    }

    @Override
    public void onAppWidgetOptionsChanged(Context c, AppWidgetManager mgr, int id, Bundle opts) {
        try {
            mgr.updateAppWidget(id, W.build(c, id));
            mgr.notifyAppWidgetViewDataChanged(id, R.id.list);
        } catch (Exception ignored) {
        }
    }

    @Override
    public void onEnabled(Context c) {
        Alarms.schedule(c);
        refreshAsync(c);
    }

    @Override
    public void onDisabled(Context c) {
        Alarms.cancel(c);
    }

    @Override
    public void onReceive(Context c, Intent intent) {
        super.onReceive(c, intent);
        String action = intent == null ? null : intent.getAction();
        if (ACTION_REFRESH.equals(action) || AppWidgetManager.ACTION_APPWIDGET_UPDATE.equals(action)) {
            final PendingResult result = goAsync();
            new Thread(() -> {
                try {
                    DataStore.refresh(c);
                    W.updateAll(c);
                } catch (Exception ignored) {
                } finally {
                    try {
                        result.finish();
                    } catch (Exception ignored) {
                    }
                }
            }, "tt-widget-sync").start();
        }
    }

    /** 앱 화면(설정)에서도 같은 동기화를 부를 수 있게 열어 둔다. */
    public static void refreshAsync(Context c) {
        refreshAsync(c, null);
    }

    /** 앱 화면에서 즉시 새로고침하고, 끝났을 때 알려 준다. */
    public static void refreshAsync(Context c, Runnable done) {
        final Context app = c.getApplicationContext();
        new Thread(() -> {
            try {
                DataStore.refresh(app);
                W.updateAll(app);
            } catch (Exception ignored) {
            } finally {
                if (done != null) {
                    try {
                        done.run();
                    } catch (Exception ignored) {
                    }
                }
            }
        }, "tt-widget-sync").start();
    }

    public static PendingIntent refreshPendingIntent(Context c) {
        return W.refreshIntent(c);
    }
}
