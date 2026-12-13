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
 *  · onUpdate      → 저장된 시간표로 즉시 그리고, 15분 자동 동기화를 건다
 *  · ↻ 새로고침     → ① 부제를 "새로고침 중…" 으로 바꿔 눌린 느낌을 주고
 *                    ② JobScheduler(OS 가 네트워크를 열어 주는 작업)로 Firebase 에서 다시 받아 온다
 *                    ③ 그 작업이 잘려도 대비해 이 자리에서도 한 번 받아 온다
 *  · 위젯/격자 탭   → 연호 시간표 웹앱 열기
 *
 * v1.1.2 — 삼성 One UI 백그라운드 네트워크 제한 때문에 ↻ 를 눌러도 예전 시간표가 그대로이던 문제 수정.
 */
public class TimetableWidgetProvider extends AppWidgetProvider {

    public static final String ACTION_REFRESH = "com.yeonho.timetablewidget.action.REFRESH";
    /** 15분 보조 알람이 보내는 조용한 동기화 (↻ 누른 것과 구분 — "새로고침 중…" 을 띄우지 않는다) */
    public static final String ACTION_PERIODIC = "com.yeonho.timetablewidget.action.PERIODIC";

    @Override
    public void onUpdate(Context c, AppWidgetManager mgr, int[] ids) {
        // 캐시로 먼저 그려서 위젯이 비어 보이지 않게 한다
        W.updateAll(c);
        Alarms.schedule(c);
        Sync.schedulePeriodic(c);
        // 위젯이 새로 놓였거나 OS 가 주기 갱신을 불렀을 때도 한 번 받아 온다 (조용히)
        Sync.requestNow(c, false);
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
        Sync.schedulePeriodic(c);
        refreshAsync(c);
    }

    @Override
    public void onDisabled(Context c) {
        Alarms.cancel(c);
        Sync.cancelPeriodic(c);
    }

    @Override
    public void onReceive(Context c, Intent intent) {
        String action = intent == null ? null : intent.getAction();

        if (ACTION_REFRESH.equals(action)) {
            handleRefresh(c);
            return;
        }
        if (ACTION_PERIODIC.equals(action)) {
            handlePeriodic(c);
            return;
        }
        // APPWIDGET_UPDATE 등 나머지는 AppWidgetProvider 기본 처리(→ onUpdate)
        super.onReceive(c, intent);
    }

    /** ↻ 를 눌렀을 때 — 눌린 느낌 → JobScheduler 작업 → 이 자리에서도 한 번. */
    private void handleRefresh(final Context c) {
        final Context app = c.getApplicationContext();

        // ① 바로 보이는 반응: 부제를 "새로고침 중…" 으로
        try {
            W.updateAll(app, "새로고침 중…");
        } catch (Throwable ignored) {
        }

        // ② OS 가 네트워크를 열어 주고 실행하는 작업 (앱이 잠들어 있어도 실행된다)
        try {
            Sync.requestNow(app, true);
        } catch (Throwable ignored) {
        }

        // ③ 작업이 늦거나 잘려도 이 자리에서 한 번 더 (DataStore 안의 잠금·최신 사본 확인으로 중복 요청은 걸러진다)
        final PendingResult result = goAsync();
        new Thread(() -> {
            try {
                DataStore.refresh(app);
                W.updateAll(app);
            } catch (Throwable ignored) {
            } finally {
                try {
                    result.finish();
                } catch (Throwable ignored) {
                }
            }
        }, "tt-widget-tap").start();
    }

    /** 15분 보조 알람 — 위젯 모습은 그대로 두고 조용히 받아 온다. */
    private void handlePeriodic(Context c) {
        final Context app = c.getApplicationContext();
        try {
            Sync.requestNow(app, false);
        } catch (Throwable ignored) {
        }
        final PendingResult result = goAsync();
        new Thread(() -> {
            try {
                DataStore.refresh(app);
                W.updateAll(app);
            } catch (Throwable ignored) {
            } finally {
                try {
                    result.finish();
                } catch (Throwable ignored) {
                }
            }
        }, "tt-widget-alarm").start();
    }

    /** 앱 화면(설정)에서도 같은 동기화를 부를 수 있게 열어 둔다. */
    public static void refreshAsync(Context c) {
        refreshAsync(c, null);
    }

    /** 앱 화면에서 즉시 새로고침하고, 끝났을 때 알려 준다. (화면이 떠 있으므로 여기서는 직접 받아도 된다) */
    public static void refreshAsync(Context c, Runnable done) {
        final Context app = c.getApplicationContext();
        new Thread(() -> {
            try {
                DataStore.refresh(app);
                W.updateAll(app);
            } catch (Throwable ignored) {
            } finally {
                if (done != null) {
                    try {
                        done.run();
                    } catch (Throwable ignored) {
                    }
                }
            }
        }, "tt-widget-sync").start();
    }

    public static PendingIntent refreshPendingIntent(Context c) {
        return W.refreshIntent(c);
    }
}
