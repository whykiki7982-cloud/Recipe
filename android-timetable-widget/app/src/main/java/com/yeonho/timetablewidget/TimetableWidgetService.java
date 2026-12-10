package com.yeonho.timetablewidget;

import android.content.Context;
import android.content.Intent;
import android.widget.RemoteViewsService;

/** 위젯 목록(ListView)에 시간표 줄을 채워 주는 서비스. */
public class TimetableWidgetService extends RemoteViewsService {
    @Override
    public RemoteViewsFactory onGetViewFactory(Intent intent) {
        return new TimetableWidgetFactory(getApplicationContext());
    }
}
