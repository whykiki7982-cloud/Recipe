package com.yeonho.timetablewidget;

import android.app.job.JobInfo;
import android.app.job.JobScheduler;
import android.content.ComponentName;
import android.content.Context;
import android.os.Build;
import android.os.PersistableBundle;

/**
 * 동기화 예약.
 *
 *  · 15분 자동 동기화  → JobScheduler 주기 작업 (OS 가 관리하므로 삼성 절전 정책에서도 계속 돈다)
 *  · ↻ 즉시 동기화     → 사용자가 누른 순간의 '사용자 시작(user-initiated) + 긴급(expedited)' 작업
 *
 * 왜 JobScheduler 인가
 *  예전에는 AlarmManager 로 15분 알람을 걸고 BroadcastReceiver 안에서 직접 인터넷을 썼는데,
 *  Android 14~16(삼성 One UI)은 홈 화면 위젯처럼 화면에 없는 앱의 백그라운드 네트워크를 막는다.
 *  JobScheduler 에 NETWORK_TYPE_ANY 를 걸어 두면 OS 가 네트워크를 열어 준 상태에서 작업을 실행하므로
 *  ↻ 를 눌렀을 때와 15분 자동 동기화가 훨씬 안정적으로 동작한다.
 */
final class Sync {

    /** 즉시 동기화 작업 (한 번) */
    static final int JOB_ONCE = 4101;
    /** 15분 주기 자동 동기화 */
    static final int JOB_PERIODIC = 4102;

    static final long PERIOD_MS = 15L * 60L * 1000L;
    /** 사용자가 ↻ 를 눌러 생긴 작업인지 (위젯 부제에 "새로고침 중…" 을 보여 준다) */
    static final String EXTRA_UI = "show_progress";
    /** 실패했을 때 다시 시도하기까지 */
    private static final long BACKOFF_MS = 15L * 1000L;

    private Sync() {}

    private static ComponentName component(Context c) {
        return new ComponentName(c.getApplicationContext(), SyncService.class);
    }

    private static JobScheduler scheduler(Context c) {
        try {
            return (JobScheduler) c.getApplicationContext()
                    .getSystemService(Context.JOB_SCHEDULER_SERVICE);
        } catch (Throwable t) {
            return null;
        }
    }

    /** 15분마다 자동 동기화. 이미 걸려 있으면 다시 걸지 않는다. */
    static void schedulePeriodic(Context c) {
        JobScheduler js = scheduler(c);
        if (js == null) return;
        try {
            if (Build.VERSION.SDK_INT >= 24 && js.getPendingJob(JOB_PERIODIC) != null) return;
            JobInfo.Builder b = new JobInfo.Builder(JOB_PERIODIC, component(c))
                    .setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY)
                    .setPeriodic(PERIOD_MS);
            if (Build.VERSION.SDK_INT >= 24) b.setPersisted(true);   // 재부팅 뒤에도 유지
            js.schedule(b.build());
        } catch (Throwable ignored) {
        }
    }

    static void cancelPeriodic(Context c) {
        JobScheduler js = scheduler(c);
        if (js == null) return;
        try {
            js.cancel(JOB_PERIODIC);
        } catch (Throwable ignored) {
        }
    }

    /**
     * 지금 바로 동기화.
     *  · userInitiated = true  → 위젯의 ↻ 를 눌렀을 때. OS 가 '사용자 시작'으로 보고 곧바로 실행하고 네트워크를 열어 준다.
     *  · userInitiated = false → 화면을 새로 그릴 때 등 조용한 갱신.
     */
    static void requestNow(Context c, boolean userInitiated) {
        JobScheduler js = scheduler(c);
        if (js == null) return;
        try {
            PersistableBundle extras = new PersistableBundle();
            extras.putBoolean(EXTRA_UI, userInitiated);

            JobInfo.Builder b = new JobInfo.Builder(JOB_ONCE, component(c))
                    .setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY)
                    .setBackoffCriteria(BACKOFF_MS, JobInfo.BACKOFF_POLICY_EXPONENTIAL)
                    .setExtras(extras);
            if (userInitiated) {
                // ↻ 를 누른 순간 — OS 가 네트워크를 열어 주고 곧바로 실행한다
                if (Build.VERSION.SDK_INT >= 31) {
                    b.setExpedited(true);
                    b.setUserInitiated(true);
                } else {
                    b.setOverrideDeadline(0);
                }
            }
            // 조용한 갱신은 긴급 작업 쿼터를 쓰지 않고, 망이 열리는 대로 OS 가 실행한다
            js.schedule(b.build());                          // 같은 작업이 있으면 새 내용으로 바뀐다
        } catch (Throwable ignored) {
        }
    }
}
