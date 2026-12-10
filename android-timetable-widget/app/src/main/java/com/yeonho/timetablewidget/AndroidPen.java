package com.yeonho.timetablewidget;

import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Paint;
import android.graphics.RectF;
import android.graphics.Typeface;

/**
 * {@link GridRenderer.Pen} 의 안드로이드 구현 — Canvas 에 그린다.
 *
 * 격자표는 Bitmap 에 그린 뒤 RemoteViews 의 ImageView 에 넣는다.
 * (RemoteViews 만으로는 30/40/60분 비례 배치·겹침 분할을 표현할 수 없다)
 */
public final class AndroidPen implements GridRenderer.Pen {

    private final Canvas canvas;
    private final Paint fill = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final Paint stroke = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final Paint textPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final RectF tmp = new RectF();
    private final Typeface normal = Typeface.create(Typeface.DEFAULT, Typeface.NORMAL);
    private final Typeface boldTf = Typeface.create(Typeface.DEFAULT, Typeface.BOLD);

    public AndroidPen(Canvas canvas) {
        this.canvas = canvas;
        fill.setStyle(Paint.Style.FILL);
        stroke.setStyle(Paint.Style.STROKE);
        stroke.setStrokeCap(Paint.Cap.ROUND);
        textPaint.setTextSkewX(0f);
    }

    /** 지금 설정대로 Bitmap 을 만들어 준다. */
    public static Bitmap render(android.content.Context ctx, int w, int h,
                                java.util.List<Lesson> lessons, GridRenderer.Style style) {
        if (w <= 0 || h <= 0) return null;
        Bitmap bmp = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888);
        Canvas canvas = new Canvas(bmp);
        GridRenderer.draw(new AndroidPen(canvas), w, h, lessons, style);
        return bmp;
    }

    @Override
    public void rect(float l, float t, float r, float b, int argb) {
        fill.setColor(argb);
        canvas.drawRect(l, t, r, b, fill);
    }

    @Override
    public void roundRect(float l, float t, float r, float b, float radius, int argb) {
        fill.setColor(argb);
        tmp.set(l, t, r, b);
        canvas.drawRoundRect(tmp, radius, radius, fill);
    }

    @Override
    public void roundRectStroke(float l, float t, float r, float b, float radius, int argb, float width) {
        stroke.setColor(argb);
        stroke.setStrokeWidth(width);
        tmp.set(l, t, r, b);
        canvas.drawRoundRect(tmp, radius, radius, stroke);
    }

    @Override
    public void line(float x1, float y1, float x2, float y2, int argb, float width) {
        stroke.setColor(argb);
        stroke.setStrokeWidth(width);
        canvas.drawLine(x1, y1, x2, y2, stroke);
    }

    @Override
    public void circle(float cx, float cy, float radius, int argb) {
        fill.setColor(argb);
        canvas.drawCircle(cx, cy, radius, fill);
    }

    @Override
    public void text(String s, float anchorX, float baselineY, float sizePx, boolean bold,
                     int argb, int align, boolean shadow) {
        if (s == null || s.isEmpty()) return;
        textPaint.reset();
        textPaint.setAntiAlias(true);
        textPaint.setTypeface(bold ? boldTf : normal);
        textPaint.setTextSize(sizePx);
        textPaint.setColor(argb);
        if (shadow) {
            // 배경화면 위에서도 읽히도록 살짝 그림자 (웹 시간표의 drop-shadow 와 같은 역할)
            boolean lightText = ((argb >> 16) & 0xFF) + ((argb >> 8) & 0xFF) + (argb & 0xFF) > 380;
            int shadowColor = lightText ? 0x66000000 : 0x8CFFFFFF;
            textPaint.setShadowLayer(Math.max(1f, sizePx * 0.20f), 0f, Math.max(0.6f, sizePx * 0.05f), shadowColor);
        }
        textPaint.setTextAlign(align == GridRenderer.ALIGN_CENTER ? Paint.Align.CENTER
                : (align == GridRenderer.ALIGN_RIGHT ? Paint.Align.RIGHT : Paint.Align.LEFT));
        canvas.drawText(s, anchorX, baselineY, textPaint);
    }

    @Override
    public float textWidth(String s, float sizePx, boolean bold) {
        if (s == null || s.isEmpty()) return 0f;
        textPaint.reset();
        textPaint.setAntiAlias(true);
        textPaint.setTypeface(bold ? boldTf : normal);
        textPaint.setTextSize(sizePx);
        return textPaint.measureText(s);
    }

    @Override
    public float ascent(float sizePx, boolean bold) {
        textPaint.reset();
        textPaint.setTypeface(bold ? boldTf : normal);
        textPaint.setTextSize(sizePx);
        return -textPaint.ascent();
    }

    @Override
    public float descent(float sizePx, boolean bold) {
        textPaint.reset();
        textPaint.setTypeface(bold ? boldTf : normal);
        textPaint.setTextSize(sizePx);
        return textPaint.descent();
    }

    @Override
    public void pushClip(float l, float t, float r, float b) {
        canvas.save();
        canvas.clipRect(l, t, r, b);
    }

    @Override
    public void popClip() {
        canvas.restore();
    }
}
