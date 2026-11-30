/* ============================================================
   랩 박자 훈련소 — app.js
   화면 · 타임라인 렌더 · 실시간 판정 · 채점/기록
   ============================================================ */
(function () {
  const FLOW = (window.FLOW = window.FLOW || {});
  const E = FLOW.engine;
  const PATS = FLOW.patterns;

  const $ = s => document.querySelector(s);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const div = (cls) => { const d = document.createElement('div'); if (cls) d.className = cls; return d; };

  const GRADE_KO = { perfect: 'PERFECT', good: 'GOOD', fast: '빠름', slow: '늦음', miss: 'MISS' };
  const GRADE_COLOR = { perfect: '#4dd0f7', good: '#34d399', fast: '#fbbf24', slow: '#a78bfa', miss: '#fb7185' };
  const W = { perfect: 1, good: 0.72, fast: 0.32, slow: 0.32, miss: 0 };

  const S = {
    settings: { bpm: 90, guide: true, loop: false, filter: 0 },
    pattern: null,
    playing: false,
    cycle: null,
    taps: [],
    raf: 0,
    phase: '',
    rowIndex: -1,
    countDigit: 0,
    result: null,
    rows: []
  };

  /* ---------------- 저장 ---------------- */
  function loadProgress() {
    try { return JSON.parse(localStorage.getItem('flow.progress.v1') || '{}') || {}; } catch (e) { return {}; }
  }
  function loadSettings() {
    try {
      const s = JSON.parse(localStorage.getItem('flow.settings.v1') || '{}') || {};
      S.settings.bpm = clamp(Number(s.bpm) || 90, 70, 130);
      S.settings.guide = s.guide == null ? true : !!s.guide;
      S.settings.loop = !!s.loop;
    } catch (e) { }
  }
  function saveSettings() {
    try { localStorage.setItem('flow.settings.v1', JSON.stringify(S.settings)); } catch (e) { }
  }
  function saveProgress(id, acc, stars, pass) {
    const all = loadProgress();
    const rec = all[id] || { best: 0, stars: 0, clears: 0 };
    rec.best = Math.max(rec.best || 0, Math.round(acc * 10) / 10);
    rec.stars = Math.max(rec.stars || 0, stars);
    if (pass) rec.clears = (rec.clears || 0) + 1;
    rec.lastAt = Date.now();
    all[id] = rec;
    try { localStorage.setItem('flow.progress.v1', JSON.stringify(all)); } catch (e) { }
  }
  function starsFor(acc) { return acc >= 96 ? 3 : acc >= 88 ? 2 : acc >= 80 ? 1 : 0; }
  function starsHtml(n, cls) {
    let s = '';
    for (let i = 0; i < 3; i++) s += '<i class="' + (i < n ? 'on' : '') + '">★</i>';
    return '<span class="stars ' + (cls || '') + '">' + s + '</span>';
  }

  /* ---------------- 화면 전환 ---------------- */
  function show(name) {
    ['home', 'play', 'result'].forEach(k => {
      const el = document.getElementById('scr-' + k);
      if (el) el.classList.toggle('show', k === name);
    });
    window.scrollTo(0, 0);
  }

  /* ---------------- 타임라인 렌더 ---------------- */
  /* 한 마디(4박) 행: 박마다 칸 수가 패턴에 맞춰 달라집니다 (16분=4칸, 3연음=3칸, 5연음=5칸) */
  function buildBarRow(pat, barIdx, opts) {
    opts = opts || {};
    const row = div('tl-bar');
    const track = div('tl-track');
    const cellsAll = [];
    for (let b = 0; b < 4; b++) {
      const beatIdx = barIdx * 4 + b;
      const sub = pat.subs[beatIdx] || 4;
      const beat = div('tl-beat');
      const cells = div('tl-cells');
      for (let c = 0; c < sub; c++) {
        const cell = document.createElement('i');
        cell.className = 'cell';
        cell.dataset.p = String(b + c / sub);
        cell.dataset.t = String(beatIdx + c / sub);
        cells.appendChild(cell);
        cellsAll.push(cell);
      }
      beat.appendChild(cells);
      const bn = document.createElement('span');
      bn.className = 'bn';
      bn.textContent = String(b + 1);
      beat.appendChild(bn);
      track.appendChild(beat);
    }
    row.appendChild(track);

    /* 패턴 노트 표시 */
    const noteCells = [];
    pat.notes.forEach((nt, i) => {
      const bi = Math.floor(nt.p / 4 + 1e-9);
      if (bi !== barIdx) return;
      const frac = nt.p - bi * 4;
      let bestCell = null, bestErr = 1e9;
      cellsAll.forEach(cell => {
        const err = Math.abs(parseFloat(cell.dataset.p) - frac);
        if (err < bestErr) { bestErr = err; bestCell = cell; }
      });
      if (bestCell && bestErr < 0.001 + 1e-6) {
        bestCell.classList.add('on');
        bestCell.dataset.note = String(i);
        if (nt.acc >= 0.8) bestCell.classList.add('acc');
        noteCells.push({ cell: bestCell, note: nt });
      }
    });

    const out = { row: row, track: track, cells: cellsAll, noteCells: noteCells };
    if (!opts.mini) {
      out.marks = div('tl-marks');
      row.appendChild(out.marks);
      out.head = div('tl-head');
      row.appendChild(out.head);
      if (pat.bars > 1) {
        const tag = div('tl-tag');
        tag.textContent = (barIdx + 1) + '마디';
        row.appendChild(tag);
      }
    }
    return out;
  }

  function buildTimeline(container, pat, opts) {
    container.innerHTML = '';
    const rows = [];
    for (let b = 0; b < pat.bars; b++) rows.push(buildBarRow(pat, b, opts));
    rows.forEach(r => container.appendChild(r.row));
    return rows;
  }

  /* ---------------- 홈 ---------------- */
  function renderHome() {
    const prog = loadProgress();
    let cleared = 0, stars = 0;
    PATS.forEach(p => {
      const r = prog[p.id];
      if (r && r.stars) { cleared++; stars += r.stars; }
    });
    $('#progClear').textContent = '클리어 ' + cleared + ' / 20';
    $('#progStars').innerHTML = '<span class="pstar">★</span> <b>' + stars + '</b><small>/ 60</small>';

    const list = $('#patternList');
    list.innerHTML = '';
    PATS.filter(p => !S.settings.filter || p.lv === S.settings.filter).forEach(p => {
      const rec = prog[p.id];
      const card = document.createElement('button');
      card.className = 'pcard' + (rec && rec.stars ? ' cleared' : '');
      card.dataset.id = p.id;
      const miniWrap = div('pc-mini');
      buildTimeline(miniWrap, p, { mini: true });
      card.innerHTML =
        '<div class="pc-top">' +
        '<span class="pc-no">' + p.no + '</span>' +
        '<span class="pc-name"><b>' + esc(p.ko) + '</b><small>' + esc(p.en) + ' · ' + p.count + '타</small></span>' +
        '<span class="lv lv' + p.lv + '">' + p.lvLabel + '</span>' +
        '</div>';
      card.appendChild(miniWrap);
      const bot = div('pc-bot');
      bot.innerHTML = '<span class="pc-tip">' + esc(p.tip) + '</span>' +
        '<span class="pc-stat">' + starsHtml(rec ? rec.stars : 0) +
        (rec && rec.best ? '<em>' + Math.round(rec.best) + '%</em>' : '') + '</span>';
      card.appendChild(bot);
      card.addEventListener('click', () => startPattern(p));
      list.appendChild(card);
    });

    Array.from(document.querySelectorAll('#levelChips .chip')).forEach(b => {
      b.classList.toggle('on', Number(b.dataset.lv) === S.settings.filter);
    });
    $('#bpmVal').textContent = S.settings.bpm;
    $('#bpmRange').value = S.settings.bpm;
    $('#guideToggle').classList.toggle('on', S.settings.guide);
    $('#loopToggle').classList.toggle('on', S.settings.loop);
  }

  /* ---------------- 플레이 ---------------- */
  function startPattern(p) {
    S.pattern = p;
    S.taps = [];
    S.cycle = null;
    S.phase = '';
    S.rowIndex = -1;
    E.ensure();
    $('#pName').textContent = p.ko;
    $('#pMeta').textContent = p.lvLabel + ' · ' + p.count + '타 · ' + S.settings.bpm + ' BPM';
    S.rows = buildTimeline($('#tlWrap'), p, {});
    $('#tlWrap').classList.toggle('hide-guide', !S.settings.guide);
    $('#btnGuide2').classList.toggle('on', S.settings.guide);
    $('#btnLoop2').classList.toggle('on', S.settings.loop);
    $('#loopBadge').hidden = !S.settings.loop;
    $('#judgePop').className = 'judge';
    $('#playHint').textContent = '카운트 1·2·3·4 뒤 패턴이 나와요';
    resetMeter();
    show('play');
    E.bpm = S.settings.bpm;
    E.start(p, { bpm: S.settings.bpm, loop: S.settings.loop, lead: 0.75 });
    S.playing = true;
    setPhase('wait');
    cancelAnimationFrame(S.raf);
    S.raf = requestAnimationFrame(frame);
  }

  function setPhase(phase) {
    if (S.phase === phase) return;
    S.phase = phase;
    const b = $('#phaseBanner');
    b.className = 'phase ' + phase;
    if (phase === 'wait') b.innerHTML = '<b>준비…</b><span>START</span>';
    else if (phase === 'countin') b.innerHTML = '<b>👂 잘 들으세요</b><span>COUNT IN</span>';
    else if (phase === 'call') b.innerHTML = '<b>👂 잘 들으세요</b><span>CALL</span>';
    else if (phase === 'response') b.innerHTML = '<b>👆 따라 치세요!</b><span>RESPONSE</span>';
    const stage = $('#scr-play');
    stage.classList.toggle('is-response', phase === 'response');
    stage.classList.toggle('is-call', phase === 'call' || phase === 'countin');
    $('#beatPulse').classList.toggle('count', phase === 'countin');
    const st = $('#stageText');
    if (st) {
      st.textContent = phase === 'countin' ? '카운트 1 · 2 · 3 · 4'
        : phase === 'call' ? '잘 듣고 있어요 — 다음은 내 차례!'
          : phase === 'response' ? '지금 내 차례! 방금 들은 그대로'
            : '카운트를 기다려요';
    }
    const cue = $('#bigCue');
    if (cue) {
      const b = cue.querySelector('b');
      const s = cue.querySelector('span');
      if (phase === 'call') { b.textContent = 'LISTEN'; s.textContent = '잘 듣고 그대로'; }
      else if (phase === 'response') { b.textContent = 'YOUR TURN'; s.textContent = '지금 내 차례'; }
      else { b.textContent = 'READY'; s.textContent = '카운트 1 · 2 · 3 · 4'; }
    }
  }

  function updateBeatPulse(beat) {
    const bp = $('#beatPulse');
    if (!bp) return;
    const items = bp.children;
    for (let i = 0; i < items.length; i++) {
      items[i].classList.toggle('on', i === beat);
      items[i].classList.toggle('first', i === 0 && i === beat);
    }
  }

  function frame() {
    if (!S.playing) return;
    const barF = E.nowBar();
    const cyc = E.cycleAt(barF);
    if (cyc) {
      S.cycle = cyc;
      paint(cyc, barF);
    } else if (barF < 0) {
      setPhase('wait');
    }

    /* 응답 마디가 끝난 사이클은 반드시 한 번 채점한다 */
    let ended = null;
    for (let i = 0; i < E.cycles.length; i++) {
      const c = E.cycles[i];
      if (!c.dispatched && barF >= c.endBar + 0.18) { ended = c; break; }
    }
    if (ended) {
      ended.dispatched = true;
      finishCycle(ended);
    }
    if (S.playing) S.raf = requestAnimationFrame(frame);
  }

  function paint(cyc, barF) {
    const inCount = barF < cyc.callStart;
    const inCall = barF >= cyc.callStart && barF < cyc.respStart;
    const inResp = barF >= cyc.respStart;
    setPhase(inCount ? 'countin' : inCall ? 'call' : 'response');

    const frac = barF - Math.floor(barF);
    updateBeatPulse(Math.min(3, Math.floor(frac * 4 + 1e-9)));
    const rowIdx = inCount ? 0 : clamp(Math.floor(barF) - (inCall ? cyc.callStart : cyc.respStart), 0, S.pattern.bars - 1);
    const headFrac = frac;

    /* 행 활성/플레이헤드 */
    if (S.rowIndex !== rowIdx) {
      S.rowIndex = rowIdx;
      S.rows.forEach((r, i) => {
        r.row.classList.toggle('live', i === rowIdx);
        if (i !== rowIdx) r.row.classList.remove('lit-row');
      });
      if (inCall) clearLit();
    }
    S.rows.forEach((r, i) => {
      if (!r.head) return;
      const on = i === rowIdx;
      r.head.style.opacity = on ? '1' : '0';
      if (on) r.head.style.left = (headFrac * 100).toFixed(2) + '%';
    });

    /* CALL: 지나간 칸을 켜 준다 */
    if (inCall && S.settings.guide) {
      const elapsed = (barF - cyc.callStart) * 4; /* 패턴 전체 박 기준 */
      S.rows.forEach((r, i) => {
        r.cells.forEach(cell => {
          const t = parseFloat(cell.dataset.t);
          const should = t <= elapsed + 1e-6 && t > elapsed - 4 - 1e-6;
          if (should && cell.classList.contains('on')) cell.classList.add('lit');
          else if (!should) cell.classList.remove('lit');
        });
      });
    } else if (inResp) {
      clearLit();
    }

    /* 사이클 진행 바 */
    const pr = clamp((barF - cyc.startBar) / (cyc.endBar - cyc.startBar), 0, 1);
    $('#cycleFill').style.width = (pr * 100).toFixed(2) + '%';

    /* 안내 문구 */
    const hint = $('#playHint');
    if (inCount) hint.textContent = '카운트에 맞춰 준비하세요';
    else if (inCall) hint.textContent = S.settings.guide ? '빛나는 칸을 눈으로도 기억해 두세요' : '귀로만 듣고 기억하세요';
    else hint.textContent = S.taps.length ? '좋아요, 계속!' : '방금 들은 그대로!';
  }

  function clearLit() {
    S.rows.forEach(r => r.cells.forEach(c => c.classList.remove('lit')));
  }

  function clearMarks() {
    S.rows.forEach(r => { if (r.marks) r.marks.innerHTML = ''; });
  }

  /* 화면에 내가 친 위치 점 찍기 */
  function markTap(tap) {
    if (!S.rows.length) return;
    const pos = clamp(tap.pos, 0, S.pattern.bars * 4 - 0.001);
    const rowIdx = Math.floor(pos / 4);
    const row = S.rows[rowIdx];
    if (!row || !row.marks) return;
    const d = div('tap-dot ' + (tap.grade || 'extra'));
    d.style.left = (((pos - rowIdx * 4) / 4) * 100).toFixed(2) + '%';
    row.marks.appendChild(d);
  }

  /* ---------------- 입력 ---------------- */
  function tap() {
    if (!S.playing || !S.cycle || !E.ctx) return;
    if (E.ctx.state === 'suspended') E.ctx.resume().catch(function () { });
    const cyc = S.cycle;
    const tNow = E.tapTime();
    const barF = (tNow - E.t0) / E.barSec();
    if (barF < cyc.respStart - 0.06) {
      flashHint('지금은 듣는 시간이에요 👂');
      return;
    }
    if (barF > cyc.endBar + 0.3) return;

    const targets = E.targetsFor(cyc);
    let best = null, bd = 1e9;
    for (let i = 0; i < targets.length; i++) {
      const tg = targets[i];
      if (tg.d !== null) continue;
      const d = (tNow - tg.t) * 1000;
      if (Math.abs(d) <= 175 && Math.abs(d) < Math.abs(bd)) { bd = d; best = tg; }
    }
    const pos = (barF - cyc.respStart) * 4;
    if (!best) {
      const rec = { pos: pos, d: null, grade: 'extra', p: pos };
      cyc.taps.push(rec);
      markTap(rec);
      return;
    }
    const ad = Math.abs(bd);
    const grade = ad <= 35 ? 'perfect' : ad <= 70 ? 'good' : (bd < 0 ? 'fast' : 'slow');
    best.d = Math.round(bd);
    best.grade = grade;
    const rec = { pos: pos, d: Math.round(bd), grade: grade, p: best.p, target: best.i };
    cyc.taps.push(rec);
    markTap(rec);
    showJudge(grade, bd);
    pulseTap();
  }

  function showJudge(grade, d) {
    const el = $('#judgePop');
    const label = grade === 'perfect' ? 'PERFECT' : grade === 'good' ? 'GOOD' : grade === 'fast' ? '빠름' : '늦음';
    const ms = (d > 0 ? '+' : '') + Math.round(d) + 'ms';
    el.innerHTML = '<b>' + label + '</b><small>' + ms + '</small>';
    el.className = 'judge ' + grade;
    void el.offsetWidth;
    el.classList.add('pop');
    setMeter(d, grade);
  }

  /* 타이밍 미터: 왼쪽(빠름) ↔ 오른쪽(늦음) */
  function setMeter(d, grade) {
    const n = $('#lmNeedle');
    const v = $('#lmVal');
    if (!n || !v) return;
    const pct = 50 + clamp(d / 150, -1, 1) * 50;
    n.style.left = pct.toFixed(1) + '%';
    n.className = 'lm-needle ' + (grade || '');
    const word = grade === 'perfect' ? '딱 붙었어요'
      : grade === 'good' ? '좋아요'
        : grade === 'fast' ? '조금 빨라요'
          : grade === 'slow' ? '조금 늦어요' : '';
    v.textContent = (d > 0 ? '+' : '') + Math.round(d) + 'ms · ' + word;
    v.classList.add('hit');
    clearTimeout(v._t);
    v._t = setTimeout(() => {
      v.textContent = '';
      v.classList.remove('hit');
      n.style.left = '50%';
      n.className = 'lm-needle';
    }, 1600);
  }

  function resetMeter() {
    const n = $('#lmNeedle');
    const v = $('#lmVal');
    if (n) { n.style.left = '50%'; n.className = 'lm-needle'; }
    if (v) { v.textContent = ''; v.classList.remove('hit'); }
  }

  function flashHint(msg) {
    const h = $('#playHint');
    h.textContent = msg;
    h.classList.add('flash');
    clearTimeout(h._t);
    h._t = setTimeout(() => h.classList.remove('flash'), 600);
  }

  function pulseTap() {
    const b = $('#tapBtn');
    b.classList.remove('pulse');
    void b.offsetWidth;
    b.classList.add('pulse');
  }

  /* ---------------- 채점 ---------------- */
  function scoreCycle(cyc) {
    const targets = E.targetsFor(cyc);
    const counts = { perfect: 0, good: 0, fast: 0, slow: 0, miss: 0 };
    let sum = 0, hits = 0, dsum = 0;
    targets.forEach(tg => {
      const g = tg.grade || 'miss';
      counts[g] = (counts[g] || 0) + 1;
      sum += W[g];
      if (tg.grade) { hits++; dsum += tg.d; }
    });
    const acc = targets.length ? (sum / targets.length) * 100 : 0;
    const avg = hits ? dsum / hits : 0;
    const accR = Math.round(acc);
    return {
      acc: acc, avg: avg, hits: hits, counts: counts,
      total: targets.length, targets: targets, taps: cyc.taps.slice(),
      /* 화면에 보이는 퍼센트(반올림)와 PASS 판정을 일치시킨다 */
      pass: accR >= 80, stars: starsFor(accR)
    };
  }

  function avgText(avg, hits) {
    if (!hits) return '한 번도 못 맞췄어요 — 다시 해 볼까요?';
    const a = Math.round(avg);
    const sign = (a > 0 ? '+' : '') + a + 'ms';
    if (Math.abs(a) <= 12) return '평균 ' + sign + ' · 박자에 딱 붙었어요 👏';
    if (Math.abs(a) <= 30) return '평균 ' + sign + ' · ' + (a > 0 ? '아주 살짝 늦지만 안정적이에요' : '아주 살짝 빠르지만 안정적이에요');
    if (a > 0) return '평균 ' + sign + ' · 늦어요, 조금 앞에서 쳐 보세요';
    return '평균 ' + sign + ' · 빨라요, 조금 기다렸다 치세요';
  }

  function finishCycle(cyc) {
    const r = scoreCycle(cyc);
    cyc.result = r;
    saveProgress(S.pattern.id, r.acc, r.stars, r.pass);
    if (S.settings.loop) {
      showLoopToast(r);
      setTimeout(() => clearMarks(), 700);
      S.rowIndex = -1;
      S.taps = [];
      resetMeter();
      return;
    }
    S.playing = false;
    E.stop();
    cancelAnimationFrame(S.raf);
    showResult(r);
  }

  function showLoopToast(r) {
    const t = $('#loopToast');
    t.innerHTML = '<b>' + (r.pass ? '🎉 PASS' : '🔁 다시') + '</b><span>' + Math.round(r.acc) + '%</span>';
    t.className = 'loop-toast show ' + (r.pass ? 'pass' : 'fail');
    clearTimeout(t._t);
    t._t = setTimeout(() => t.classList.remove('show'), 1300);
  }

  /* ---------------- 결과 화면 ---------------- */
  function showResult(r) {
    S.result = r;
    const v = $('#verdict');
    v.textContent = r.pass ? '🎉 PASS!' : '🔁 한 번 더';
    v.className = 'verdict ' + (r.pass ? 'pass' : 'fail');
    $('#resAcc').innerHTML = Math.round(r.acc) + '<small>%</small>';
    $('#resStars').innerHTML = starsHtml(r.stars);
    $('#resAvg').textContent = avgText(r.avg, r.hits);
    $('#resPattern').textContent = S.pattern.no + '. ' + S.pattern.ko + ' · ' + S.pattern.lvLabel;

    const order = ['perfect', 'good', 'fast', 'slow', 'miss'];
    $('#resCounts').innerHTML = order.map(k =>
      '<div class="cnt ' + k + '"><i></i><b>' + r.counts[k] + '</b><span>' + GRADE_KO[k] + '</span></div>'
    ).join('');

    /* 목표 vs 내 타이밍 */
    const wrap = $('#resTimeline');
    wrap.innerHTML = '';
    const rows = buildTimeline(wrap, S.pattern, {});
    r.targets.forEach(tg => {
      const bi = Math.floor(tg.p / 4 + 1e-9);
      const frac = tg.p - bi * 4;
      const row = rows[bi];
      if (!row) return;
      const g = tg.grade || 'miss';
      const stem = div('tg-stem ' + g);
      stem.style.left = ((frac / 4) * 100).toFixed(2) + '%';
      if (tg.grade) stem.title = (tg.d > 0 ? '+' : '') + tg.d + 'ms';
      row.marks.appendChild(stem);
    });
    r.taps.forEach(t2 => {
      if (t2.grade === 'extra') return;
      const bi = Math.floor(t2.pos / 4);
      const frac = t2.pos - bi * 4;
      const row = rows[bi];
      if (!row) return;
      const dot = div('tap-dot ' + t2.grade);
      dot.style.left = ((frac / 4) * 100).toFixed(2) + '%';
      row.marks.appendChild(dot);
    });

    const nx = FLOW.next(S.pattern.id);
    $('#btnNext').hidden = !nx;
    if (nx) {
      $('#nextName').textContent = nx.no + '. ' + nx.ko + ' · ' + nx.lvLabel;
    }

    /* PASS면 '다음 단계'가 큰 버튼, 아니면 '한 번 더'가 큰 버튼 */
    const btnNext = $('#btnNext'), btnRetry = $('#btnRetry'), btnHome = $('#btnHome');
    btnRetry.textContent = r.pass ? '🔁 한 번 더 (완벽하게)' : '🔁 한 번 더!';
    if (r.pass) {
      btnNext.className = 'btn primary wide'; btnNext.style.order = 0;
      btnRetry.className = 'btn ghost'; btnRetry.style.order = 1;
    } else {
      btnRetry.className = 'btn primary wide'; btnRetry.style.order = 0;
      btnNext.className = 'btn ghost'; btnNext.style.order = 1;
    }
    btnHome.className = 'btn ghost'; btnHome.style.order = 2;
    show('result');
  }

  /* ---------------- 이벤트 연결 ---------------- */
  function bind() {
    /* 홈: BPM */
    const setBpm = (v, quiet) => {
      S.settings.bpm = clamp(Math.round(v), 70, 130);
      saveSettings();
      $('#bpmVal').textContent = S.settings.bpm;
      if (!quiet) renderHome();
    };
    $('#bpmDown').addEventListener('click', () => setBpm(S.settings.bpm - 5));
    $('#bpmUp').addEventListener('click', () => setBpm(S.settings.bpm + 5));
    $('#bpmRange').addEventListener('input', e => setBpm(Number(e.target.value), true));
    $('#bpmRange').addEventListener('change', () => renderHome());

    $('#guideToggle').addEventListener('click', () => {
      S.settings.guide = !S.settings.guide;
      saveSettings();
      renderHome();
    });
    $('#loopToggle').addEventListener('click', () => {
      S.settings.loop = !S.settings.loop;
      saveSettings();
      renderHome();
    });

    Array.from(document.querySelectorAll('#levelChips .chip')).forEach(b => {
      b.addEventListener('click', () => {
        S.settings.filter = Number(b.dataset.lv);
        renderHome();
      });
    });

    $('#btnReset').addEventListener('click', () => {
      if (!window.confirm('저장된 별·기록을 모두 지울까요?')) return;
      try { localStorage.removeItem('flow.progress.v1'); } catch (e) { }
      renderHome();
    });

    /* 플레이 */
    $('#btnQuit').addEventListener('click', quit);
    $('#btnRestart').addEventListener('click', () => startPattern(S.pattern));
    $('#btnGuide2').addEventListener('click', () => {
      S.settings.guide = !S.settings.guide;
      saveSettings();
      $('#tlWrap').classList.toggle('hide-guide', !S.settings.guide);
      $('#btnGuide2').classList.toggle('on', S.settings.guide);
      clearLit();
    });
    $('#btnLoop2').addEventListener('click', () => {
      S.settings.loop = !S.settings.loop;
      saveSettings();
      $('#btnLoop2').classList.toggle('on', S.settings.loop);
      $('#loopBadge').hidden = !S.settings.loop;
      E.loop = S.settings.loop;
      flashHint(S.settings.loop ? '🔁 무한 루프 ON — 계속 이어져요' : '🔁 무한 루프 OFF — 한 번만 채점해요');
    });

    const play = $('#scr-play');
    play.addEventListener('pointerdown', e => {
      if (e.target.closest('button:not(.tapbtn), a, input, .no-tap')) return;
      e.preventDefault();
      tap();
    }, { passive: false });

    document.addEventListener('keydown', e => {
      if (!play.classList.contains('show')) return;
      if (e.code === 'Escape') { quit(); return; }
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.repeat) return;
      if (e.code === 'Tab') return;
      e.preventDefault();
      tap();
    });

    $('#btnRetry').addEventListener('click', () => startPattern(S.pattern));
    $('#btnNext').addEventListener('click', () => {
      const nx = FLOW.next(S.pattern.id);
      if (nx) startPattern(nx);
    });
    $('#btnHome').addEventListener('click', () => { show('home'); renderHome(); });
  }

  function quit() {
    S.playing = false;
    cancelAnimationFrame(S.raf);
    E.stop();
    clearLit();
    show('home');
    renderHome();
  }

  /* ---------------- 부트 ---------------- */
  function boot() {
    loadSettings();
    bind();
    renderHome();
    $('#btnGuide2').classList.toggle('on', S.settings.guide);
    $('#btnLoop2').classList.toggle('on', S.settings.loop);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && S.playing) quit();
    });
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('./sw.js').catch(() => { });
    }
  }
  window.addEventListener('load', boot);

  /* ---------------- 테스트/검수용 ---------------- */
  FLOW.debug = {
    tapNow() { tap(); },
    state() {
      return {
        playing: S.playing, phase: S.phase, bpm: S.settings.bpm, loop: S.settings.loop,
        pattern: S.pattern ? S.pattern.id : null,
        bar: Math.round(E.nowBar() * 100) / 100,
        cycle: S.cycle ? { start: S.cycle.startBar, call: S.cycle.callStart, resp: S.cycle.respStart, end: S.cycle.endBar } : null,
        taps: S.cycle ? S.cycle.taps.length : 0,
        latency: Math.round(E.latency * 1000)
      };
    },
    /* 응답 구간을 기다렸다가 지정 오차로 전부 채점 (스크린샷용) */
    fill(offset, jitter) {
      const cyc = S.cycle;
      if (!cyc) return 0;
      const targets = E.targetsFor(cyc);
      let n = 0;
      targets.forEach((tg, i) => {
        if (tg.d !== null) return;
        const d = (offset || 0) + (jitter ? Math.sin(i * 1.9) * jitter : 0);
        const ab = Math.abs(d);
        const grade = ab <= 35 ? 'perfect' : ab <= 70 ? 'good' : (d < 0 ? 'fast' : 'slow');
        tg.d = Math.round(d);
        tg.grade = grade;
        const rec = { pos: tg.p, d: Math.round(d), grade: grade, p: tg.p, target: i };
        cyc.taps.push(rec);
        markTap(rec);
        n++;
      });
      return n;
    },
    jumpToResponse() {
      const cyc = S.cycle;
      if (!cyc) return false;
      /* 디버그: 응답 구간 시작으로 즉시 이동 */
      E.t0 -= (E.nowBar() - cyc.respStart) * E.barSec();
      return true;
    }
  };
})();
