/* 연호 스튜디오 레슨 시간표
 * - 이 기기에 먼저 저장(localStorage)하고, Firebase Realtime Database 주소를 넣으면
 *   lessons 경로로 실시간 동기화합니다.
 * - 김재호 선생님과 같은 주소를 쓰면 서로의 수정이 바로 보입니다.
 */
(function () {
  'use strict';

  /* ── 기본값 ─────────────────────────────────────────── */
  var DAYS = ['월', '화', '수', '목', '금', '토', '일'];
  var DAY_FULL = { '월': '월요일', '화': '화요일', '수': '수요일', '목': '목요일', '금': '금요일', '토': '토요일', '일': '일요일' };
  var DAY_JS = { '일': 0, '월': 1, '화': 2, '수': 3, '목': 4, '금': 5, '토': 6 };
  var DAY_START = 9 * 60;          // 1교시 오전 9:00
  var DAY_END = 23 * 60;           // 14교시 오후 10:00 + 1시간
  var ROWS = (DAY_END - DAY_START) / 60;   // 14
  var STORE_KEY = 'yeonho-timetable-v1';
  var DEFAULT_COLOR = '#a855f7';

  var PALETTE = [
    ['#e11d48', '#f43f5e', '#fb7185', '#fda4af', '#fecdd3'],
    ['#c2410c', '#ea580c', '#fb923c', '#fdba74', '#fed7aa'],
    ['#ca8a04', '#eab308', '#facc15', '#fde047', '#fef08a'],
    ['#15803d', '#22c55e', '#4ade80', '#86efac', '#bbf7d0'],
    ['#1d4ed8', '#2563eb', '#3b82f6', '#93c5fd', '#bfdbfe'],
    ['#5b21b6', '#7c3aed', '#a855f7', '#c084fc', '#e9d5ff'],
    ['#374151', '#6b7280', '#9ca3af', '#d1d5db', '#e5e7eb']
  ];
  var FAMILY_NAMES = ['분홍 계열', '주황 계열', '노랑 계열', '초록 계열', '파랑 계열', '보라 계열', '회색 계열'];
  var FAMILY_PRESET = { 5: 30, 1: 40, 3: 60 };   // 보라 30분 · 주황 40분 · 초록 1시간
  var FB_APP = 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
  var FB_DB = 'https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js';

  /* ── 작은 도우미 ────────────────────────────────────── */
  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function hhmm(min) {
    var m = ((Math.round(min) % 1440) + 1440) % 1440;
    return pad2(Math.floor(m / 60)) + ':' + pad2(m % 60);
  }
  function clock12(min) {           // 오전 9:00
    var m = ((Math.round(min) % 1440) + 1440) % 1440;
    var h = Math.floor(m / 60), mm = m % 60;
    var ap = h < 12 ? '오전' : '오후';
    var hh = h % 12; if (hh === 0) hh = 12;
    return ap + ' ' + hh + ':' + pad2(mm);
  }
  function clock12pad(min) {        // 오후 02:00
    var m = ((Math.round(min) % 1440) + 1440) % 1440;
    var h = Math.floor(m / 60), mm = m % 60;
    var ap = h < 12 ? '오전' : '오후';
    var hh = h % 12; if (hh === 0) hh = 12;
    return ap + ' ' + pad2(hh) + ':' + pad2(mm);
  }
  function durText(d) {
    if (d % 60 === 0 && d >= 120) return (d / 60) + '시간';
    if (d === 60) return '1시간';
    if (d > 60) return Math.floor(d / 60) + '시간 ' + (d % 60 ? (d % 60) + '분' : '').trim();
    return d + '분';
  }
  function uid() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }
  function textColorFor(hex) {
    var m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(hex || '');
    if (!m) return '#ffffff';
    var h = m[1];
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16);
    var lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
    return lum > 0.63 ? '#1d2330' : '#ffffff';
  }
  function paletteFamily(hex) {
    if (!hex) return -1;
    var low = String(hex).toLowerCase();
    for (var i = 0; i < PALETTE.length; i++) {
      if (PALETTE[i].indexOf(low) !== -1) return i;
    }
    return -1;
  }

  /* ── 저장소 ─────────────────────────────────────────── */
  var state = {
    lessons: {},
    log: [],
    unread: 0,
    remote: null,
    pendingDeletes: [],
    settings: { dbUrl: '', path: 'lessons', autoConnect: false }
  };

  function load() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (!raw) return;
      var d = JSON.parse(raw) || {};
      if (d.lessons && typeof d.lessons === 'object') {
        var parsed = {};
        Object.keys(d.lessons).forEach(function (id) {
          var item = normalizeLesson(id, d.lessons[id]);
          if (!item) return;
          item.id = id;
          item._dirty = !!d.lessons[id]._dirty;
          parsed[id] = item;
        });
        state.lessons = parsed;
      }
      if (Array.isArray(d.log)) state.log = d.log.slice(0, 60);
      state.unread = Number(d.unread) || 0;
      if (Array.isArray(d.pendingDeletes)) state.pendingDeletes = d.pendingDeletes;
      if (d.settings && typeof d.settings === 'object') {
        state.settings.dbUrl = d.settings.dbUrl || '';
        state.settings.path = d.settings.path || 'lessons';
        state.settings.autoConnect = !!d.settings.autoConnect;
      }
    } catch (e) { /* 저장소를 읽지 못하면 빈 시간표로 시작 */ }
  }

  function save() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify({
        lessons: state.lessons,
        log: state.log.slice(0, 60),
        unread: state.unread,
        pendingDeletes: state.pendingDeletes,
        settings: state.settings
      }));
    } catch (e) { /* 저장 공간이 꽉 찼을 때는 화면만 유지 */ }
  }

  /* ── 알림 내역 ──────────────────────────────────────── */
  function addLog(type, text, silent) {
    state.log.unshift({ t: Date.now(), type: type, text: text });
    if (state.log.length > 60) state.log.length = 60;
    if (!silent) state.unread = Math.min(99, state.unread + 1);
    save();
    renderBellBadge();
    if (!$('bellPop').hidden) renderLog();
  }
  function logTime(t) {
    var d = new Date(t), now = new Date();
    var diff = (now - d) / 1000;
    if (diff < 60) return '방금';
    var sameDay = d.toDateString() === now.toDateString();
    var y = new Date(now.getTime() - 86400000);
    var hm = pad2(d.getHours()) + ':' + pad2(d.getMinutes());
    if (sameDay) return '오늘 ' + hm;
    if (d.toDateString() === y.toDateString()) return '어제 ' + hm;
    return (d.getMonth() + 1) + '월 ' + d.getDate() + '일 ' + hm;
  }
  var LOG_ICON = { add: '+', edit: '✎', del: '×', move: '↔', sync: '⟳' };

  function renderBellBadge() {
    var b = $('bellCount');
    if (state.unread > 0) { b.textContent = state.unread > 9 ? '9+' : String(state.unread); b.hidden = false; }
    else b.hidden = true;
  }
  function renderLog() {
    var list = $('logList');
    if (!state.log.length) {
      list.innerHTML = '<div class="log-empty">아직 기록이 없어요.<br>수업을 등록하면 여기에 쌓입니다.</div>';
      return;
    }
    var html = '';
    for (var i = 0; i < state.log.length; i++) {
      var l = state.log[i];
      html += '<div class="log-item"><span class="ico ' + (LOG_ICON[l.type] ? l.type : 'sync') + '">' +
        (LOG_ICON[l.type] || '⟳') + '</span><div class="log-body"><div class="log-text">' +
        esc(l.text) + '</div><div class="log-time">' + esc(logTime(l.t)) + '</div></div></div>';
    }
    list.innerHTML = html;
  }

  /* ── 시간표 그리기 ──────────────────────────────────── */
  var boardBody, boardHead;

  function buildHead() {
    var html = '<div class="th-time"></div>';
    for (var i = 0; i < DAYS.length; i++) {
      var d = DAYS[i];
      var cls = 'th-day' + (d === '일' ? ' sun' : d === '토' ? ' sat' : '');
      html += '<div class="' + cls + '">' + d + '</div>';
    }
    boardHead.innerHTML = html;
  }

  function renderBoard() {
    var i;
    if (!boardHead.childElementCount) buildHead();
    boardBody.innerHTML = '';

    var axis = document.createElement('div');
    axis.className = 'axis';
    var axHtml = '';
    for (i = 0; i < ROWS; i++) {
      axHtml += '<div class="axis-item" style="top:calc(var(--row-h) * ' + i + ')">' +
        '<span class="n">' + (i + 1) + '</span><span class="t">' + clock12(DAY_START + i * 60) + '</span></div>';
    }
    axis.innerHTML = axHtml;
    boardBody.appendChild(axis);

    var byDay = {};
    for (var k = 0; k < DAYS.length; k++) byDay[DAYS[k]] = [];
    Object.keys(state.lessons).forEach(function (id) {
      var l = state.lessons[id];
      if (!l || byDay[l.day] === undefined) return;
      byDay[l.day].push(l);
    });

    DAYS.forEach(function (day) {
      var col = document.createElement('div');
      col.className = 'daycol';
      col.dataset.day = day;
      var list = byDay[day].sort(function (a, b) { return a.start - b.start || a.duration - b.duration; });
      layoutLanes(list).forEach(function (item) {
        col.appendChild(buildCard(item.lesson, item.lane, item.lanes));
      });
      if (col.childElementCount) col.setAttribute('aria-label', day + '요일 수업 ' + col.childElementCount + '개');
      boardBody.appendChild(col);
    });

    var hint = $('startHint');
    if (hint) hint.hidden = Object.keys(state.lessons).length > 0;
  }

  function layoutLanes(list) {
    var out = [], cluster = [], clusterEnd = -1;
    function flush() {
      if (!cluster.length) return;
      var lanes = [], startIdx = out.length;
      cluster.forEach(function (it) {
        var li = -1;
        for (var i = 0; i < lanes.length; i++) { if (lanes[i] <= it.start) { li = i; break; } }
        if (li === -1) { li = lanes.length; lanes.push(0); }
        lanes[li] = it.start + it.duration;
        out.push({ lesson: it, lane: li, lanes: 0 });
      });
      for (var j = startIdx; j < out.length; j++) out[j].lanes = lanes.length;
      cluster = []; clusterEnd = -1;
    }
    list.forEach(function (it) {
      if (cluster.length && it.start >= clusterEnd) flush();
      cluster.push(it);
      clusterEnd = Math.max(clusterEnd, it.start + it.duration);
    });
    flush();
    return out;
  }

  function buildCard(lesson, lane, lanes) {
    var card = document.createElement('button');
    card.type = 'button';
    card.className = 'card' + (lesson.color ? '' : ' no-color');
    card.dataset.id = lesson.id;
    var top = (lesson.start - DAY_START) / 60;
    var h = lesson.duration / 60;
    var w = 100 / lanes;
    card.style.top = 'calc(var(--row-h) * ' + top + ')';
    card.style.height = 'calc(var(--row-h) * ' + h + ' - 2px)';
    card.style.left = 'calc(' + (lane * w) + '% + 1px)';
    card.style.width = 'calc(' + w + '% - 2px)';
    if (lesson.color) {
      card.style.background = lesson.color;
      card.style.color = textColorFor(lesson.color);
    }
    card.setAttribute('aria-label', lesson.day + '요일 ' + clock12(lesson.start) + ' ' + lesson.student + ' ' + durText(lesson.duration));
    card.innerHTML = '<span class="c-name">' + esc(lesson.student) + '</span>' +
      (lesson.note ? '<span class="c-note">' + esc(lesson.note) + '</span>' : '') +
      '<span class="resize" aria-hidden="true"></span>';
    attachCardEvents(card);
    return card;
  }

  /* ── 카드 드래그 · 크기 조절 ────────────────────────── */
  var drag = null, suppressClick = false;

  function attachCardEvents(card) {
    card.addEventListener('pointerdown', function (e) {
      if (e.button !== undefined && e.button !== 0) return;
      var lesson = state.lessons[card.dataset.id];
      if (!lesson) return;
      var mode = e.target && e.target.classList && e.target.classList.contains('resize') ? 'resize' : 'move';
      drag = {
        id: lesson.id, mode: mode, card: card, lesson: lesson,
        x0: e.clientX, y0: e.clientY, active: false, timer: null,
        ghost: null, hint: null, hintCol: null, x: e.clientX, y: e.clientY,
        pointerId: e.pointerId, touch: e.pointerType === 'touch'
      };
      if (drag.touch) {
        drag.timer = setTimeout(function () { if (drag) beginDrag(); }, 240);
      }
      window.addEventListener('pointermove', onDragMove, { passive: false });
      window.addEventListener('pointerup', onDragEnd);
      window.addEventListener('pointercancel', onDragEnd);
    });
    card.addEventListener('contextmenu', function (e) { if (drag && drag.active) e.preventDefault(); });
  }

  function beginDrag() {
    if (!drag || drag.active) return;
    drag.active = true;
    suppressClick = true;
    var r = drag.card.getBoundingClientRect();
    var g = document.createElement('div');
    g.className = 'drag-ghost';
    g.textContent = drag.lesson.student;
    g.style.width = r.width + 'px';
    g.style.height = r.height + 'px';
    g.style.background = drag.lesson.color || '#fff';
    g.style.color = textColorFor(drag.lesson.color);
    g.style.border = drag.lesson.color ? '0' : '1px dashed #c7cdd8';
    document.body.appendChild(g);
    drag.ghost = g;
    drag.card.classList.add('dragging');
    if (navigator.vibrate) { try { navigator.vibrate(8); } catch (e) { } }
    moveGhost(drag.x, drag.y);
  }

  function moveGhost(x, y) {
    if (!drag || !drag.ghost) return;
    drag.ghost.style.left = x + 'px';
    drag.ghost.style.top = y + 'px';
  }

  function onDragMove(e) {
    if (!drag) return;
    drag.x = e.clientX; drag.y = e.clientY;
    if (!drag.active) {
      var dist = Math.abs(e.clientX - drag.x0) + Math.abs(e.clientY - drag.y0);
      if (drag.touch) {
        if (dist > 9) { clearTimeout(drag.timer); cleanupDrag(); return; }
        return;
      }
      if (dist > 6) beginDrag();
      if (!drag.active) return;
    }
    e.preventDefault();
    moveGhost(e.clientX, e.clientY);
    autoScroll(e.clientY);
    updateDropHint(e.clientX, e.clientY);
  }

  function autoScroll(y) {
    var edge = 64;
    if (y < edge) window.scrollBy(0, -Math.ceil((edge - y) / 7));
    else if (y > window.innerHeight - edge) window.scrollBy(0, Math.ceil((y - (window.innerHeight - edge)) / 7));
  }

  function dropTarget(x, y) {
    var rect = boardBody.getBoundingClientRect();
    var axis = boardBody.querySelector('.axis');
    var axisRight = axis ? axis.getBoundingClientRect().right : rect.left + 50;
    var colW = (rect.right - axisRight) / 7;
    var dayIdx = clamp(Math.floor((x - axisRight) / colW), 0, 6);
    var minutes = DAY_START + ((y - rect.top) / rect.height) * (ROWS * 60);
    return { day: DAYS[dayIdx], minutes: minutes, axisRight: axisRight, colW: colW, rect: rect };
  }

  function updateDropHint(x, y) {
    var t = dropTarget(x, y);
    if (drag.mode === 'move') {
      drag.preview = { day: t.day, start: clamp(Math.round(t.minutes / 15) * 15, DAY_START, DAY_END - drag.lesson.duration) };
    } else {
      var end = clamp(Math.round(t.minutes / 15) * 15, drag.lesson.start + 15, Math.min(drag.lesson.start + 240, DAY_END));
      drag.preview = { day: drag.lesson.day, start: drag.lesson.start, duration: end - drag.lesson.start };
    }
    var p = drag.preview;
    var col = boardBody.querySelector('.daycol[data-day="' + p.day + '"]');
    if (!col) return;
    if (drag.hintCol !== col) {
      if (drag.hint && drag.hint.parentNode) drag.hint.parentNode.removeChild(drag.hint);
      var h = document.createElement('div');
      h.className = 'drop-hint';
      col.appendChild(h);
      drag.hint = h; drag.hintCol = col;
    }
    var dur = p.duration || drag.lesson.duration;
    drag.hint.style.top = 'calc(var(--row-h) * ' + ((p.start - DAY_START) / 60) + ')';
    drag.hint.style.height = 'calc(var(--row-h) * ' + (dur / 60) + ' - 2px)';
  }

  function onDragEnd() {
    window.removeEventListener('pointermove', onDragMove);
    window.removeEventListener('pointerup', onDragEnd);
    window.removeEventListener('pointercancel', onDragEnd);
    if (!drag) return;
    var d = drag;
    if (!d.active) { cleanupDrag(); return; }
    var lesson = state.lessons[d.id];
    if (lesson && d.preview) {
      if (d.mode === 'move' && (lesson.day !== d.preview.day || lesson.start !== d.preview.start)) {
        lesson.day = d.preview.day;
        lesson.start = d.preview.start;
        lesson.updatedAt = Date.now();
        lesson._dirty = true;
        addLog('move', lesson.student + ' 수업을 ' + lesson.day + '요일 ' + clock12(lesson.start) + '으로 옮겼어요');
        persistLessons();
        pushLesson(lesson);
      } else if (d.mode === 'resize' && d.preview.duration && lesson.duration !== d.preview.duration) {
        lesson.duration = d.preview.duration;
        lesson.updatedAt = Date.now();
        lesson._dirty = true;
        addLog('edit', lesson.student + ' 수업을 ' + durText(lesson.duration) + '으로 바꿨어요');
        persistLessons();
        pushLesson(lesson);
      }
    }
    cleanupDrag();
    setTimeout(function () { suppressClick = false; }, 60);
  }

  function cleanupDrag() {
    if (!drag) return;
    if (drag.timer) clearTimeout(drag.timer);
    if (drag.ghost && drag.ghost.parentNode) drag.ghost.parentNode.removeChild(drag.ghost);
    if (drag.hint && drag.hint.parentNode) drag.hint.parentNode.removeChild(drag.hint);
    if (drag.card) drag.card.classList.remove('dragging');
    if (drag.active) { /* 드래그 뒤 클릭 한 번은 무시 */ suppressClick = true; setTimeout(function () { suppressClick = false; }, 120); }
    drag = null;
  }

  function persistLessons() {
    save();
    renderBoard();
    updateSyncBadge();
  }

  /* ── 수업 등록 · 수정 시트 ──────────────────────────── */
  var draft = null;

  function openLessonModal(opts) {
    opts = opts || {};
    if (opts.id) {
      var lesson = state.lessons[opts.id];
      if (!lesson) return;
      draft = {
        id: lesson.id, day: lesson.day, start: lesson.start, duration: lesson.duration,
        student: lesson.student, color: lesson.color || '', note: lesson.note || '',
        durationManual: true
      };
    } else {
      draft = {
        id: null, day: opts.day || '월', start: opts.start == null ? DAY_START : opts.start,
        duration: 30, student: '', color: DEFAULT_COLOR, note: '', durationManual: false
      };
    }
    renderLessonForm();
    openModal('lessonModal');
    if (!draft.id) {
      setTimeout(function () {
        var input = $('lessonName');
        try { input.focus({ preventScroll: true }); } catch (e) { input.focus(); }
      }, 280);
    }
  }

  function renderLessonForm() {
    $('lessonTitle').textContent = draft.id ? '수업 수정' : '수업 등록';
    $('lessonName').value = draft.student;
    $('lessonNote').value = draft.note;
    $('lessonDelete').hidden = !draft.id;
    $('lessonSave').textContent = '저장하기';

    /* 최근 학생 칩 */
    var chips = $('recentChips');
    var recent = [];
    Object.keys(state.lessons).sort(function (a, b) {
      return (state.lessons[b].updatedAt || 0) - (state.lessons[a].updatedAt || 0);
    }).forEach(function (id) {
      var l = state.lessons[id];
      if (!l || !l.student) return;
      if (recent.some(function (x) { return x.student === l.student; })) return;
      recent.push(l);
      if (recent.length >= 10) return;
    });
    if (recent.length) {
      chips.innerHTML = recent.slice(0, 9).map(function (l) {
        return '<button type="button" class="chip" data-name="' + esc(l.student) + '" data-color="' + esc(l.color || '') + '">' +
          '<span class="sq" style="background:' + (l.color || '#cbd0d8') + '"></span>' + esc(l.student) + '</button>';
      }).join('');
    } else {
      chips.innerHTML = '';
    }

    renderDayPicker();
    renderTimeSelects();
    renderDurationChips();
    renderColorRow();
    renderLessonSub();
  }

  function renderLessonSub() {
    $('lessonSub').textContent = '매주 ' + DAY_FULL[draft.day] + ' · ' + durText(draft.duration) + ' 수업';
  }

  function renderDayPicker() {
    $('dayPicker').innerHTML = DAYS.map(function (d) {
      return '<button type="button" class="day-pick' + (draft.day === d ? ' on' : '') + '" data-day="' + d + '" aria-pressed="' + (draft.day === d) + '">' + d + '</button>';
    }).join('');
  }

  function renderTimeSelects() {
    var startSel = $('startSel'), endSel = $('endSel');
    var html = '';
    for (var m = DAY_START; m <= DAY_END - 30; m += 30) {
      html += '<option value="' + m + '">' + clock12pad(m) + '</option>';
    }
    if ((draft.start - DAY_START) % 30 !== 0 && draft.start < DAY_END) {
      html += '<option value="' + draft.start + '">' + clock12pad(draft.start) + '</option>';
    }
    startSel.innerHTML = html;
    startSel.value = String(draft.start);

    var endVal = draft.start + draft.duration;
    var eh = '';
    for (var e = draft.start + 10; e <= Math.min(draft.start + 240, DAY_END); e += 5) {
      eh += '<option value="' + e + '">' + clock12pad(e) + '</option>';
    }
    if (endVal > Math.min(draft.start + 240, DAY_END)) {
      eh += '<option value="' + endVal + '">' + clock12pad(endVal) + '</option>';
    }
    endSel.innerHTML = eh;
    endSel.value = String(endVal);

    $('durLabel').textContent = '(' + durText(draft.duration) + ')';
    renderLessonSub();
  }

  function renderDurationChips() {
    var chips = $('durChips').querySelectorAll('.dur-chip');
    for (var i = 0; i < chips.length; i++) {
      var v = Number(chips[i].dataset.dur);
      chips[i].classList.toggle('on', draft.duration === v);
    }
  }

  function renderColorRow() {
    var fam = paletteFamily(draft.color);
    var preset = fam >= 0 ? FAMILY_PRESET[fam] : null;
    var badge = $('familyBadge');
    if (draft.color) {
      badge.textContent = (fam >= 0 ? FAMILY_NAMES[fam] : '선택 색상') + ' · ' + (preset ? '+' + durText(preset) : durText(draft.duration));
    } else {
      badge.textContent = '색상 없음 · ' + durText(draft.duration);
    }
    var sw = $('colorSw');
    sw.classList.toggle('none', !draft.color);
    sw.style.background = draft.color || '';
    $('colorText').textContent = !draft.color ? '색상 없음' : '선택 색상' + (preset ? ' (+' + durText(preset) + ')' : '');
  }

  function setDuration(min, manual) {
    draft.duration = clamp(min, 15, DAY_END - draft.start);
    if (manual) draft.durationManual = true;
    renderTimeSelects();
    renderDurationChips();
    renderColorRow();
  }

  function saveDraft() {
    var name = $('lessonName').value.trim();
    if (!name) {
      showToast('학생 이름을 입력해 주세요.');
      $('lessonName').focus();
      return;
    }
    var fields = {
      day: draft.day, start: draft.start, duration: draft.duration,
      student: name, color: draft.color || '', note: $('lessonNote').value.trim()
    };
    if (draft.id) {
      var prev = state.lessons[draft.id];
      var next = Object.assign({}, prev, fields, { updatedAt: Date.now(), _dirty: true });
      delete next._sample;
      state.lessons[draft.id] = next;
      addLog('edit', next.student + ' · ' + next.day + '요일 ' + clock12(next.start) + ' 수업을 수정했어요');
      persistLessons();
      pushLesson(next);
    } else {
      var id = uid();
      var lesson = Object.assign({ id: id, teacher: '', updatedAt: Date.now(), _dirty: true }, fields);
      state.lessons[id] = lesson;
      addLog('add', lesson.student + ' · ' + lesson.day + '요일 ' + clock12(lesson.start) + ' 수업을 등록했어요');
      persistLessons();
      pushLesson(lesson);
    }
    closeModal('lessonModal');
    showToast(draft.id ? '수업을 수정했어요' : '수업을 등록했어요');
  }

  function deleteDraft() {
    if (!draft || !draft.id) return;
    var btn = $('lessonDelete');
    if (btn.dataset.armed !== '1') {
      btn.dataset.armed = '1';
      btn.textContent = '한 번 더 누르면 삭제';
      setTimeout(function () {
        if (btn.dataset.armed === '1') { btn.dataset.armed = ''; btn.textContent = '삭제'; }
      }, 3000);
      return;
    }
    var lesson = state.lessons[draft.id];
    delete state.lessons[draft.id];
    if (lesson) addLog('del', lesson.student + ' · ' + lesson.day + '요일 ' + clock12(lesson.start) + ' 수업을 삭제했어요');
    state.pendingDeletes.push(draft.id);
    persistLessons();
    removeLessonRemote(draft.id);
    closeModal('lessonModal');
    showToast('수업을 삭제했어요');
  }

  /* ── 색상 팔레트 ────────────────────────────────────── */
  function renderPalette() {
    var html = '';
    for (var r = 0; r < PALETTE.length; r++) {
      for (var c = 0; c < PALETTE[r].length; c++) {
        var hex = PALETTE[r][c];
        html += '<button type="button" class="sw-cell' + (draft && draft.color === hex ? ' on' : '') +
          '" data-color="' + hex + '" style="background:' + hex + '" aria-label="' + FAMILY_NAMES[r] + ' ' + (c + 1) + '"></button>';
      }
    }
    $('palette').innerHTML = html;
    $('colorNone').classList.toggle('on', !!(draft && !draft.color));
  }

  function pickColor(hex) {
    if (!draft) return;
    draft.color = hex || '';
    var fam = paletteFamily(draft.color);
    var preset = fam >= 0 ? FAMILY_PRESET[fam] : null;
    if (preset && !draft.durationManual) {
      draft.duration = clamp(preset, 15, DAY_END - draft.start);
      renderTimeSelects();
      renderDurationChips();
    }
    renderColorRow();
    closeModal('colorModal');
  }

  /* ── 달력 팝업 ──────────────────────────────────────── */
  var calView = new Date();
  var today = new Date();

  function renderCalendar() {
    var y = calView.getFullYear(), m = calView.getMonth();
    $('calLabel').textContent = y + '년 ' + (m + 1) + '월';
    $('calWeek').innerHTML = '<span class="sun">일</span><span>월</span><span>화</span><span>수</span><span>목</span><span>금</span><span class="sat">토</span>';

    var first = new Date(y, m, 1);
    var offset = first.getDay();
    var daysInMonth = new Date(y, m + 1, 0).getDate();
    var prevDays = new Date(y, m, 0).getDate();
    var total = Math.ceil((offset + daysInMonth) / 7) * 7;
    var html = '';
    for (var i = 0; i < total; i++) {
      var dayNum, cls = 'cal-day', dateObj;
      if (i < offset) {
        dayNum = prevDays - offset + 1 + i;
        cls += ' out';
        dateObj = new Date(y, m - 1, dayNum);
      } else if (i >= offset + daysInMonth) {
        dayNum = i - (offset + daysInMonth) + 1;
        cls += ' out';
        dateObj = new Date(y, m + 1, dayNum);
      } else {
        dayNum = i - offset + 1;
        dateObj = new Date(y, m, dayNum);
      }
      var wd = dateObj.getDay();
      if (wd === 0) cls += ' sun';
      if (dateObj.toDateString() === today.toDateString()) cls += ' today';
      html += '<div class="' + cls + '">' + dayNum + '</div>';
    }
    $('calGrid').innerHTML = html;
    var wdNames = ['일', '월', '화', '수', '목', '금', '토'];
    $('calTodayText').textContent = '오늘은 ' + today.getFullYear() + '년 ' + (today.getMonth() + 1) + '월 ' + today.getDate() + '일 (' + wdNames[today.getDay()] + ')';
  }

  /* ── 팝업 · 시트 열고 닫기 ──────────────────────────── */
  var modalStack = [];

  function openModal(id) {
    var m = $(id);
    if (!m) return;
    m.hidden = false;
    if (modalStack.indexOf(id) === -1) modalStack.push(id);
    m.style.zIndex = String(60 + modalStack.indexOf(id) * 10);
    document.body.style.overflow = 'hidden';
    var t = $('toast');
    if (t && !t.hidden) t.classList.add('above');
  }
  function closeModal(id) {
    var m = $(id);
    if (!m) return;
    m.hidden = true;
    var i = modalStack.indexOf(id);
    if (i !== -1) modalStack.splice(i, 1);
    if (!modalStack.length) {
      document.body.style.overflow = '';
      var t = $('toast');
      if (t && !t.hidden) t.classList.remove('above');
    }
  }
  function closeTopModal() {
    if (!modalStack.length) return;
    closeModal(modalStack[modalStack.length - 1]);
  }

  function openPopover(id, anchor) {
    var pop = $(id);
    var others = ['calPop', 'bellPop'].filter(function (x) { return x !== id; });
    others.forEach(function (x) { $(x).hidden = true; });
    pop.hidden = false;
    var r = anchor.getBoundingClientRect();
    var w = pop.offsetWidth, h = pop.offsetHeight;
    var left = clamp(r.left + r.width / 2 - w / 2, 10, window.innerWidth - w - 10);
    var top = r.bottom + 8;
    if (top + h > window.innerHeight - 10) top = Math.max(10, window.innerHeight - h - 10);
    pop.style.left = Math.round(left) + 'px';
    pop.style.top = Math.round(top) + 'px';
    anchor.setAttribute('aria-expanded', 'true');
  }
  function closePopovers() {
    ['calPop', 'bellPop'].forEach(function (id) { $(id).hidden = true; });
    $('calBtn').setAttribute('aria-expanded', 'false');
    $('bellBtn').setAttribute('aria-expanded', 'false');
  }

  var toastTimer = null;
  function showToast(text) {
    var t = $('toast');
    t.textContent = text;
    t.classList.toggle('above', modalStack.length > 0);
    t.hidden = false;
    requestAnimationFrame(function () { t.classList.add('show'); });
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      t.classList.remove('show');
      setTimeout(function () { t.hidden = true; }, 220);
    }, 2200);
  }

  /* ── 동기화 (Firebase Realtime Database) ────────────── */
  var fb = null;              // { app, db, ref, mod, path, unsub }
  var syncStatus = 'local';   // local | connecting | live | error
  var syncError = '';
  var inflight = {};
  var recentLocalWrites = {};
  var syncWatchdog = null;

  function updateSyncBadge() {
    var badge = $('syncBadge');
    badge.classList.remove('is-connecting', 'is-live', 'is-error');
    var label = '로컬 저장';
    if (syncStatus === 'connecting') { label = '연결 중…'; badge.classList.add('is-connecting'); }
    else if (syncStatus === 'live') { label = '실시간 동기화'; badge.classList.add('is-live'); }
    else if (syncStatus === 'error') { label = '동기화 오류'; badge.classList.add('is-error'); }
    $('syncText').textContent = label;
    badge.setAttribute('aria-label', '동기화 상태: ' + label);

    var line = $('syncStateLine');
    if (syncStatus === 'live') {
      line.className = 'sync-state live';
      line.textContent = '실시간 동기화 중 · ' + (fb ? fb.path : 'lessons') + ' 경로';
    } else if (syncStatus === 'connecting') {
      line.className = 'sync-state';
      line.textContent = '연결하는 중입니다…';
    } else if (syncStatus === 'error') {
      line.className = 'sync-state error';
      line.textContent = '연결하지 못했습니다: ' + (syncError || '주소와 권한을 확인해 주세요.') + ' · 이 기기에만 저장 중';
    } else {
      line.className = 'sync-state';
      line.textContent = state.settings.dbUrl ? '연결이 끊겨 이 기기에만 저장 중입니다.' : '아직 연결하지 않았습니다 · 이 기기에만 저장 중';
    }
  }

  function normalizeUrl(url) {
    var u = String(url || '').trim();
    if (!u) return '';
    if (!/^https?:\/\//i.test(u)) {
      u = 'https://' + u.replace(/^\/+/, '');
    }
    return u.replace(/\/+$/, '');
  }

  function normalizePath(p) {
    var s = String(p || '').trim().replace(/^\/+|\/+$/g, '');
    return s || 'lessons';
  }

  function connectSync(url, path, opts) {
    opts = opts || {};
    var clean = normalizeUrl(url);
    if (!clean) { syncError = '주소가 비어 있습니다'; syncStatus = 'error'; updateSyncBadge(); return; }
    if (fb) disconnectSync(true);
    syncStatus = 'connecting'; syncError = ''; updateSyncBadge();
    Promise.all([import(FB_APP), import(FB_DB)]).then(function (mods) {
      var appMod = mods[0], dbMod = mods[1];
      var app;
      try {
        app = appMod.initializeApp({ databaseURL: clean }, 'yh-' + Date.now());
      } catch (e) {
        app = appMod.getApp ? appMod.getApp() : null;
      }
      var db = dbMod.getDatabase(app);
      var dir = normalizePath(path);
      var ref = dbMod.ref(db, dir);
      fb = { app: app, db: db, ref: ref, mod: dbMod, path: dir, unsub: null };
      var firstShot = true;
      clearTimeout(syncWatchdog);
      syncWatchdog = setTimeout(function () {
        if (syncStatus === 'connecting') {
          syncError = '서버 응답이 없습니다 · 주소와 규칙을 확인해 주세요';
          syncStatus = 'error';
          updateSyncBadge();
        }
      }, 9000);
      fb.unsub = dbMod.onValue(ref, function (snap) {
        clearTimeout(syncWatchdog);
        applyRemote(snap.val() || {});
        syncStatus = 'live'; syncError = ''; updateSyncBadge();
        flushPending();
        firstShot = false;
      }, function (err) {
        clearTimeout(syncWatchdog);
        syncStatus = 'error';
        syncError = (err && err.code ? err.code + ' · ' : '') + (err && err.message ? err.message : '권한을 확인해 주세요');
        updateSyncBadge();
      });
      state.settings.dbUrl = clean;
      state.settings.path = dir;
      state.settings.autoConnect = true;
      save();
      updateSyncBadge();
      if (!opts.silent) showToast('실시간 동기화를 시작했어요');
    }).catch(function (err) {
      fb = null;
      syncStatus = 'error';
      syncError = (err && err.message) || 'Firebase를 불러오지 못했습니다 (인터넷 연결 확인)';
      updateSyncBadge();
      if (!opts.silent) showToast('연결하지 못했어요. 주소를 확인해 주세요.');
    });
  }

  function disconnectSync(silent) {
    clearTimeout(syncWatchdog);
    if (fb) {
      try { if (fb.unsub) fb.unsub(); } catch (e) { }
      try { if (fb.app && fb.app.delete) fb.app.delete(); } catch (e) { }
    }
    fb = null; inflight = {};
    syncStatus = 'local'; syncError = '';
    state.settings.autoConnect = false;
    save();
    updateSyncBadge();
    if (!silent) showToast('실시간 동기화를 끊었어요');
  }

  function pickValue(obj, keys) {
    for (var i = 0; i < keys.length; i++) {
      var v = obj[keys[i]];
      if (v !== undefined && v !== null && v !== '') return v;
    }
    return undefined;
  }

  function normDay(v) {
    if (v === undefined || v === null) return null;
    if (typeof v === 'number') return DAYS[(v + 6) % 7];   // 0=일요일
    var s = String(v).trim().toLowerCase();
    if (s.indexOf('월') === 0) return '월';
    if (s.indexOf('화') === 0) return '화';
    if (s.indexOf('수') === 0) return '수';
    if (s.indexOf('목') === 0) return '목';
    if (s.indexOf('금') === 0) return '금';
    if (s.indexOf('토') === 0) return '토';
    if (s.indexOf('일') === 0) return '일';
    var map = { mon: '월', tue: '화', wed: '수', thu: '목', fri: '금', sat: '토', sun: '일', monday: '월', tuesday: '화', wednesday: '수', thursday: '목', friday: '금', saturday: '토', sunday: '일' };
    return map[s] || null;
  }

  function parseTimeVal(v) {
    if (v === undefined || v === null || v === '') return null;
    if (typeof v === 'number') {
      if (!isFinite(v)) return null;
      if (v <= 24) return Math.round(v * 60);
      return Math.round(v);
    }
    var s = String(v).trim();
    var m = /(오전|오후|am|pm)?\s*(\d{1,2})\s*[:시]\s*(\d{1,2})?\s*(분)?/i.exec(s);
    if (!m) return null;
    var ap = m[1] ? m[1].toLowerCase() : '';
    var h = parseInt(m[2], 10);
    var mm = m[3] ? parseInt(m[3], 10) : 0;
    if (ap === '오후' || ap === 'pm') { if (h < 12) h += 12; }
    else if (ap === '오전' || ap === 'am') { if (h === 12) h = 0; }
    if (!isFinite(h) || !isFinite(mm)) return null;
    return h * 60 + mm;
  }

  function normColor(v) {
    if (v === undefined || v === null || v === '') return '';
    var s = String(v).trim();
    if (/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(s)) return s.toLowerCase();
    var fam = -1;
    if (s.indexOf('분홍') === 0 || s.indexOf('핑크') === 0) fam = 0;
    else if (s.indexOf('주황') === 0) fam = 1;
    else if (s.indexOf('노랑') === 0) fam = 2;
    else if (s.indexOf('초록') === 0 || s.indexOf('녹색') === 0) fam = 3;
    else if (s.indexOf('파랑') === 0 || s.indexOf('블루') === 0) fam = 4;
    else if (s.indexOf('보라') === 0 || s.indexOf('퍼플') === 0) fam = 5;
    else if (s.indexOf('회색') === 0 || s.indexOf('그레이') === 0) fam = 6;
    return fam >= 0 ? PALETTE[fam][2] : '';
  }

  function looksLikeLesson(o) {
    if (!o || typeof o !== 'object') return false;
    var keys = ['day', 'time', 'start', 'student', 'name', 'startTime'];
    for (var i = 0; i < keys.length; i++) if (o[keys[i]] !== undefined) return true;
    return false;
  }

  function normalizeLesson(id, raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw) && typeof raw[0] !== 'object') return null;
    var day = normDay(pickValue(raw, ['day', 'dayOfWeek', 'weekday', 'yoil']));
    if (!day) return null;
    var start = parseTimeVal(pickValue(raw, ['start', 'startTime', 'time', 'from', 'begin']));
    if (start === null) {
      var smin = Number(pickValue(raw, ['startMin', 'startMinutes']));
      if (isFinite(smin)) start = smin;
    }
    if (start === null || !isFinite(start)) return null;
    start = clamp(Math.round(start), DAY_START, DAY_END - 15);

    var dur = Number(pickValue(raw, ['duration', 'minutes', 'length', 'dur']));
    var end = parseTimeVal(pickValue(raw, ['end', 'endTime', 'to']));
    if (!isFinite(dur) || dur <= 0) dur = end !== null ? end - start : 30;
    dur = clamp(Math.round(dur), 15, Math.min(240, DAY_END - start));

    var student = pickValue(raw, ['student', 'name', 'studentName', 'title']);
    return {
      id: id,
      day: day,
      start: start,
      duration: dur,
      student: String(student == null ? '' : student).slice(0, 24),
      color: normColor(pickValue(raw, ['color', 'colorHex', 'hex', 'colorName'])),
      note: String(pickValue(raw, ['note', 'memo', 'description', 'desc']) || '').slice(0, 200),
      teacher: String(pickValue(raw, ['teacher', 'teacherName', 'instructor']) || ''),
      updatedAt: Number(pickValue(raw, ['updatedAt', 'updated', 'createdAt'])) || 0
    };
  }

  function applyRemote(val) {
    var data = val && typeof val === 'object' ? val : {};
    if (data.lessons && typeof data.lessons === 'object' && !looksLikeLesson(data.lessons)) data = data.lessons;

    var remote = {};
    Object.keys(data).forEach(function (id) {
      if (id === 'lessons') return;
      var l = normalizeLesson(id, data[id]);
      if (l) remote[id] = l;
    });

    var prev = state.remote || {};
    Object.keys(remote).forEach(function (id) {
      if (recentLocalWrites[id] && Date.now() - recentLocalWrites[id] < 7000) return;
      var now = remote[id], before = prev[id];
      if (!before && !state.lessons[id]) {
        if (now.student) addLog('sync', '다른 기기에서 ' + now.student + ' · ' + now.day + '요일 ' + clock12(now.start) + ' 수업이 등록됐어요');
      } else if (before && now.updatedAt && before.updatedAt && now.updatedAt !== before.updatedAt) {
        if (now.student) addLog('sync', '다른 기기에서 ' + now.student + ' 수업이 바뀌었어요');
      }
    });
    Object.keys(prev).forEach(function (id) {
      if (remote[id]) return;
      if (recentLocalWrites[id] && Date.now() - recentLocalWrites[id] < 7000) return;
      if (state.lessons[id]) return;
      if (prev[id].student) addLog('sync', '다른 기기에서 ' + prev[id].student + ' 수업이 삭제됐어요');
    });

    var merged = {};
    Object.keys(remote).forEach(function (id) { merged[id] = remote[id]; });
    Object.keys(state.lessons).forEach(function (id) {
      var l = state.lessons[id];
      if (l && (l._dirty || l._sample)) merged[id] = l;
    });

    state.remote = remote;
    state.lessons = merged;
    save();
    renderBoard();
    updateSyncBadge();
  }

  function payloadFor(l) {
    var start = hhmm(l.start);
    var end = hhmm(l.start + l.duration);
    return {
      day: l.day,
      time: start,
      start: start,
      startTime: start,
      end: end,
      startMin: l.start,
      duration: l.duration,
      student: l.student,
      color: l.color || '',
      note: l.note || '',
      description: l.note || '',
      teacher: l.teacher || '',
      updatedAt: l.updatedAt || Date.now()
    };
  }

  function pushLesson(lesson) {
    if (lesson && lesson._sample) return;
    if (!fb || syncStatus !== 'live') return;
    if (inflight[lesson.id]) return;
    inflight[lesson.id] = true;
    recentLocalWrites[lesson.id] = Date.now();
    var path = fb.path + '/' + lesson.id;
    fb.mod.update(fb.mod.ref(fb.db, path), payloadFor(lesson)).then(function () {
      var cur = state.lessons[lesson.id];
      if (cur && cur.updatedAt === lesson.updatedAt) { delete cur._dirty; save(); }
    }).catch(function (err) {
      syncStatus = 'error';
      syncError = (err && err.code) || '쓰기 실패';
      updateSyncBadge();
    }).then(function () { delete inflight[lesson.id]; });
  }

  function removeLessonRemote(id) {
    var i = state.pendingDeletes.indexOf(id);
    if (i === -1) state.pendingDeletes.push(id);
    if (!fb || syncStatus !== 'live') return;
    recentLocalWrites[id] = Date.now();
    fb.mod.remove(fb.mod.ref(fb.db, fb.path + '/' + id)).then(function () {
      state.pendingDeletes = state.pendingDeletes.filter(function (x) { return x !== id; });
      save();
    }).catch(function (err) {
      syncStatus = 'error';
      syncError = (err && err.code) || '삭제 실패';
      updateSyncBadge();
    });
  }

  function flushPending() {
    if (!fb || syncStatus !== 'live') return;
    Object.keys(state.lessons).forEach(function (id) {
      var l = state.lessons[id];
      if (l && l._dirty && !l._sample) pushLesson(l);
    });
    state.pendingDeletes.slice().forEach(function (id) {
      if (state.lessons[id]) return;
      fb.mod.remove(fb.mod.ref(fb.db, fb.path + '/' + id)).then(function () {
        state.pendingDeletes = state.pendingDeletes.filter(function (x) { return x !== id; });
        save();
      }).catch(function () { });
    });
  }

  /* ── 데이터 백업 · 복원 ─────────────────────────────── */
  function stripLesson(l) {
    var o = {};
    Object.keys(l).forEach(function (k) { if (k !== '_dirty') o[k] = l[k]; });
    return o;
  }
  function downloadBackup() {
    var data = {
      app: '연호 스튜디오 레슨 시간표',
      version: 1,
      exportedAt: new Date().toISOString(),
      lessons: {}
    };
    Object.keys(state.lessons).forEach(function (id) { data.lessons[id] = stripLesson(state.lessons[id]); });
    var blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    var d = new Date();
    a.href = url;
    a.download = '연호스튜디오-시간표-' + d.getFullYear() + pad2(d.getMonth() + 1) + pad2(d.getDate()) + '.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
    showToast('백업 파일을 내려받았어요');
  }

  function restoreFromFile(file) {
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var raw = JSON.parse(String(reader.result));
        var lessons = raw && raw.lessons ? raw.lessons : raw;
        if (Array.isArray(lessons)) {
          var obj = {};
          lessons.forEach(function (l, i) { obj[l.id || ('r' + i)] = l; });
          lessons = obj;
        }
        if (!lessons || typeof lessons !== 'object') throw new Error('형식 오류');
        var count = 0, next = {};
        Object.keys(lessons).forEach(function (id) {
          var l = normalizeLesson(id, lessons[id]);
          if (l) { next[id] = Object.assign(l, { id: id, _dirty: true }); count++; }
        });
        if (!count) { showToast('복원할 수업을 찾지 못했어요'); return; }
        state.lessons = next;
        state.pendingDeletes = [];
        persistLessons();
        flushPending();
        addLog('sync', '백업 파일에서 수업 ' + count + '개를 복원했어요');
        showToast('수업 ' + count + '개를 복원했어요');
      } catch (e) {
        showToast('백업 파일을 읽지 못했어요');
      }
    };
    reader.readAsText(file);
  }

  function loadSample() {
    var now = Date.now();
    var rows = [
      ['월', 13 * 60, 60, '김하늘', '#3b82f6', '1번방'],
      ['월', 15 * 60, 30, '이준서', '#a855f7', ''],
      ['월', 16 * 60, 40, '박서연', '#ea580c', '보컬'],
      ['월', 18 * 60, 30, '정민지', '#22c55e', ''],
      ['화', 15 * 60, 30, '최우진', '#a855f7', ''],
      ['화', 16 * 60, 60, '한지우', '#3b82f6', '합주'],
      ['수', 14 * 60, 40, '오세훈', '#ea580c', ''],
      ['수', 17 * 60, 30, '윤가온', '#22c55e', ''],
      ['목', 15 * 60, 30, '서지안', '#a855f7', ''],
      ['목', 18 * 60, 30, '임도현', '#3b82f6', ''],
      ['금', 14 * 60, 30, '강예린', '#a855f7', ''],
      ['금', 16 * 60, 40, '문태오', '#ea580c', '2번방'],
      ['토', 11 * 60, 60, '백지호', '#22c55e', ''],
      ['토', 13 * 60, 30, '신유나', '#a855f7', '']
    ];
    rows.forEach(function (r, i) {
      var id = 'sample' + i + '_' + Math.random().toString(36).slice(2, 5);
      state.lessons[id] = {
        id: id, day: r[0], start: r[1], duration: r[2], student: r[3],
        color: r[4], note: r[5], teacher: '', updatedAt: now - i * 1000,
        _dirty: false, _sample: true
      };
    });
    persistLessons();
    addLog('sync', '예시 수업을 채웠어요 (이 기기에만 저장)');
    showToast('예시 수업을 채웠어요');
  }

  /* ── 설치 · 서비스 워커 ─────────────────────────────── */
  var deferredPrompt = null;
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferredPrompt = e;
    $('installHint').textContent = '이 기기에 앱으로 설치할 수 있어요. 아래 버튼을 눌러 주세요.';
  });
  window.addEventListener('appinstalled', function () {
    deferredPrompt = null;
    $('installHint').textContent = '설치되었습니다. 홈 화면의 ‘연호 시간표’를 눌러 주세요.';
    showToast('홈 화면에 설치했어요');
  });

  function doInstall() {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      deferredPrompt.userChoice.then(function () { deferredPrompt = null; }).catch(function () { });
      return;
    }
    if (window.matchMedia('(display-mode: standalone)').matches) {
      showToast('이미 앱으로 열려 있어요');
      return;
    }
    showToast('Chrome 오른쪽 위 ⋮ → ‘앱 설치’를 눌러 주세요');
  }

  function registerSW() {
    if (!('serviceWorker' in navigator)) return;
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('./sw.js').catch(function () { });
    });
  }

  /* ── 이벤트 연결 ────────────────────────────────────── */
  function bindEvents() {
    /* 상단 바 */
    $('calBtn').addEventListener('click', function (e) {
      e.stopPropagation();
      if (!$('calPop').hidden) { closePopovers(); return; }
      calView = new Date(today.getFullYear(), today.getMonth(), 1);
      renderCalendar();
      openPopover('calPop', $('calBtn'));
    });
    $('calPrev').addEventListener('click', function () { calView.setMonth(calView.getMonth() - 1); renderCalendar(); });
    $('calNext').addEventListener('click', function () { calView.setMonth(calView.getMonth() + 1); renderCalendar(); });
    $('calToday').addEventListener('click', function () {
      calView = new Date(today.getFullYear(), today.getMonth(), 1);
      renderCalendar();
    });
    $('calClose').addEventListener('click', closePopovers);

    $('bellBtn').addEventListener('click', function (e) {
      e.stopPropagation();
      if (!$('bellPop').hidden) { closePopovers(); return; }
      renderLog();
      openPopover('bellPop', $('bellBtn'));
      state.unread = 0;
      save();
      renderBellBadge();
    });
    $('bellClear').addEventListener('click', function () {
      state.unread = 0; save(); renderBellBadge();
      showToast('알림을 모두 읽음으로 표시했어요');
    });

    $('settingsBtn').addEventListener('click', function () {
      closePopovers();
      $('dbUrl').value = state.settings.dbUrl || '';
      $('dbPath').value = state.settings.path || 'lessons';
      $('syncStateLine').className = 'sync-state';
      updateSyncBadge();
      openModal('settingsModal');
    });
    $('settingsClose').addEventListener('click', function () { closeModal('settingsModal'); });
    $('syncBadge').addEventListener('click', function () {
      $('dbUrl').value = state.settings.dbUrl || '';
      $('dbPath').value = state.settings.path || 'lessons';
      updateSyncBadge();
      openModal('settingsModal');
    });

    /* 문서 바깥 누르면 팝업 닫기 */
    document.addEventListener('pointerdown', function (e) {
      if ($('calPop').hidden && $('bellPop').hidden) return;
      var inPop = e.target.closest && (e.target.closest('#calPop') || e.target.closest('#bellPop'));
      var inBtn = e.target.closest && (e.target.closest('#calBtn') || e.target.closest('#bellBtn'));
      if (!inPop && !inBtn) closePopovers();
    });

    /* 바깥 클릭 닫기용 data-close */
    document.querySelectorAll('[data-close]').forEach(function (el) {
      el.addEventListener('click', function () { closeModal(el.dataset.close); });
    });

    /* 시간표 본문 */
    boardBody.addEventListener('click', function (e) {
      var card = e.target.closest ? e.target.closest('.card') : null;
      if (card) {
        if (suppressClick) { suppressClick = false; return; }
        openLessonModal({ id: card.dataset.id });
        return;
      }
      var col = e.target.closest ? e.target.closest('.daycol') : null;
      if (col && !suppressClick) {
        var rect = col.getBoundingClientRect();
        var minutes = DAY_START + ((e.clientY - rect.top) / rect.height) * (ROWS * 60);
        var start = clamp(Math.floor(minutes / 30) * 30, DAY_START, DAY_END - 30);
        openLessonModal({ day: col.dataset.day, start: start });
      }
      suppressClick = false;
    });

    $('fab').addEventListener('click', function () {
      var d = new Date();
      var dayIdx = (d.getDay() + 6) % 7;
      var nowMin = d.getHours() * 60 + Math.floor(d.getMinutes() / 30) * 30;
      openLessonModal({ day: DAYS[dayIdx], start: clamp(nowMin, DAY_START, DAY_END - 30) });
    });

    /* 수업 시트 */
    $('lessonBack').addEventListener('click', function () { closeModal('lessonModal'); });
    $('lessonDone').addEventListener('click', saveDraft);
    $('lessonSave').addEventListener('click', saveDraft);
    $('lessonDelete').addEventListener('click', deleteDraft);
    $('lessonName').addEventListener('input', function () { draft.student = this.value; });
    $('lessonNote').addEventListener('input', function () { draft.note = this.value; });
    $('lessonName').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); saveDraft(); } });

    $('dayPicker').addEventListener('click', function (e) {
      var btn = e.target.closest('.day-pick');
      if (!btn) return;
      draft.day = btn.dataset.day;
      renderDayPicker();
      renderLessonSub();
    });

    $('startSel').addEventListener('change', function () {
      draft.start = Number(this.value);
      if (draft.start + draft.duration > DAY_END) draft.duration = DAY_END - draft.start;
      renderTimeSelects();
      renderDurationChips();
      renderColorRow();
    });
    $('endSel').addEventListener('change', function () {
      var end = Number(this.value);
      draft.duration = clamp(end - draft.start, 15, DAY_END - draft.start);
      draft.durationManual = true;
      $('durLabel').textContent = '(' + durText(draft.duration) + ')';
      renderDurationChips();
      renderColorRow();
      renderLessonSub();
    });
    $('durChips').addEventListener('click', function (e) {
      var btn = e.target.closest('.dur-chip');
      if (!btn) return;
      setDuration(Number(btn.dataset.dur), true);
    });

    $('recentChips').addEventListener('click', function (e) {
      var chip = e.target.closest('.chip');
      if (!chip) return;
      $('lessonName').value = chip.dataset.name;
      draft.student = chip.dataset.name;
      if (chip.dataset.color) {
        draft.color = chip.dataset.color;
        renderColorRow();
      }
    });

    /* 색상 */
    $('colorRow').addEventListener('click', function () {
      renderPalette();
      openModal('colorModal');
    });
    $('colorBack').addEventListener('click', function () { closeModal('colorModal'); });
    $('palette').addEventListener('click', function (e) {
      var cell = e.target.closest('.sw-cell');
      if (cell) pickColor(cell.dataset.color);
    });
    $('colorNone').addEventListener('click', function () { pickColor(''); });

    /* 설정 */
    $('connectBtn').addEventListener('click', function () {
      var url = $('dbUrl').value.trim();
      var path = $('dbPath').value.trim();
      if (!url) { showToast('Firebase 주소를 입력해 주세요'); return; }
      connectSync(url, path);
      setTimeout(function () { updateSyncBadge(); }, 50);
    });
    $('disconnectBtn').addEventListener('click', function () { disconnectSync(); });
    $('applyConfig').addEventListener('click', function () {
      var txt = $('dbConfig').value.trim();
      if (!txt) { showToast('config JSON을 붙여넣어 주세요'); return; }
      try {
        var cfg = JSON.parse(txt);
        if (cfg.databaseURL) { $('dbUrl').value = cfg.databaseURL; showToast('주소를 채웠어요'); }
        else showToast('databaseURL을 찾지 못했어요');
      } catch (e) { showToast('JSON 형식을 확인해 주세요'); }
    });
    $('backupBtn').addEventListener('click', downloadBackup);
    $('restoreBtn').addEventListener('click', function () { $('restoreFile').click(); });
    $('restoreFile').addEventListener('change', function () {
      if (this.files && this.files[0]) restoreFromFile(this.files[0]);
      this.value = '';
    });
    $('sampleBtn').addEventListener('click', loadSample);
    $('startSample').addEventListener('click', loadSample);
    $('wipeBtn').addEventListener('click', function () {
      var btn = this;
      if (btn.dataset.armed !== '1') {
        btn.dataset.armed = '1';
        btn.textContent = '한 번 더 누르면 삭제';
        setTimeout(function () { btn.dataset.armed = ''; btn.textContent = '전체 삭제'; }, 3000);
        return;
      }
      var ids = Object.keys(state.lessons);
      ids.forEach(function (id) { removeLessonRemote(id); });
      state.lessons = {};
      state.pendingDeletes = state.pendingDeletes.concat(ids);
      persistLessons();
      btn.dataset.armed = '';
      btn.textContent = '전체 삭제';
      showToast('모든 수업을 지웠어요');
    });
    $('installBtn').addEventListener('click', doInstall);

    /* 키보드 */
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        if (modalStack.length) { closeTopModal(); return; }
        closePopovers();
      }
    });

    /* 화면 크기 · 스크롤 */
    window.addEventListener('resize', function () {
      syncTopbarHeight();
      closePopovers();
    });
    window.addEventListener('orientationchange', function () { setTimeout(syncTopbarHeight, 120); });
    window.addEventListener('scroll', function () { if (!$('calPop').hidden || !$('bellPop').hidden) closePopovers(); }, { passive: true });
  }

  function syncTopbarHeight() {
    var h = $('topbar').offsetHeight;
    document.documentElement.style.setProperty('--topbar-h', h + 'px');
  }

  /* ── 시작 ───────────────────────────────────────────── */
  function init() {
    load();
    boardBody = $('boardBody');
    boardHead = $('boardHead');
    renderBoard();
    renderBellBadge();
    updateSyncBadge();
    bindEvents();
    syncTopbarHeight();
    setTimeout(syncTopbarHeight, 300);
    registerSW();

    if (state.settings.dbUrl && state.settings.autoConnect) {
      connectSync(state.settings.dbUrl, state.settings.path, { silent: true });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
