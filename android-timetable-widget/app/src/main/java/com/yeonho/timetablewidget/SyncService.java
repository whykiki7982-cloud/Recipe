package com.yeonho.timetablewidget;

import android.app.job.JobParameters;
import android.app.job.JobService;

/**
 * JobScheduler 가 실행하는 동기화 서비스.
 *
 * OS 가 NETWORK_TYPE_ANY 조건을 만족시켜 줄 때 실행되므로, 앱이 화면에 없어도
 * (삼성 One UI 의 백그라운드 네트워크 제한과 상관없이) Firebase 에서 시간표를 받아 올 수 있다.
 *
 *  · 받아 오면 저장하고 위젯을 다시 그린다
 *  · 사용자가 ↻ 를 눌러 시작된 작업이 실패하면 백오프를 두고 한 번 더 시도한다
 */
public class SyncService extends JobService {

    @Override
    public boolean onStartJob(final JobParameters params) {
        final boolean ui = params != null && params.getExtras() != null
                && params.getExtras().getBoolean(Sync.EXTRA_UI, false);

        // 눌린 느낌 먼저 — 부제를 "새로고침 중…" 으로 바꿔 둔다
        if (ui) {
            try {
                W.updateAll(this, "새로고침 중…");
            } catch (Throwable ignored) {
            }
        }

        new Thread(() -> {
            boolean ok = false;
            try {
                ok = DataStore.refresh(SyncService.this);
            } catch (Throwable ignored) {
            }
            try {
                W.updateAll(SyncService.this);   // 성공하면 새 시간표, 실패해도 저장된 사본 + 오류 표시
            } catch (Throwable ignored) {
            }
            try {
                // 실패했고 사용자가 누른 일이면 다시 시도 (성공했거나 조용한 갱신이면 그만)
                jobFinished(params, ui && !ok);
            } catch (Throwable ignored) {
            }
        }, "tt-widget-job").start();

        return true;   // 작업 스레드를 따로 돌리므로 true
    }

    @Override
    public boolean onStopJob(JobParameters params) {
        return true;   // 도중에 멈췄으면 다시 예약해 달라
    }
}
