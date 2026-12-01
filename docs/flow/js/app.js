/* ============================================================
   랩 박자 훈련소 v2 — app.js
   홈 · 커리큘럼/중간 테스트 · 흐르는 노트 · 실시간 판정 · 정오답 분석
   ============================================================ */
(function () {
  const FLOW = (window.FLOW = window.FLOW || {});
  const E = FLOW.engine;
  const NOTE = FLOW.notation;
  const PATS = FLOW.patterns;
  const TESTS = FLOW.tests;

  const $ = s => document.querySelector(s);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const mk = (tag, cls, html) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  };

  const W = { perfect: 1, good: 0.72, fast: 0.3, slow: 0.3, miss: 0 };
  const GRADE_KO = { perfect: 'PERFECT', good: 'GOOD', fast: '빠름', slow: '늦음', miss: '놓침' };

  const DEF = {
    bpm: 90, loop: false, beat: true, beatVol: 65,
    beatStyle: 'boombap', guideSound: 'wood', scroll: 'fall', lyric: 'ko', click: false
  };

  const S = {
    settings: Object.assign({}, DEF),
    playing: false,
    show: null,
    cycle: null,
    phase: '',
    slotIdx: -1,
    notation: null,
    laneEls: [],
    targets: null,
    raf: 0,
    extraTaps: 0,
    result: null,
    wasTest: false,
    filter: 0
  };

  /* ---------------- 저장 ---------------- */
  function loadProgress() {
    try { return JSON.parse(localStorage.getItem('flow.progress.v1') || '{}') || {}; } catch (e) { return {}; }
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
  function loadSettings() {
    try {
      const s = JSON.parse(localStorage.getItem('flow.settings.v1') || '{}') || {};
      if (s.bpm != null) S.settings.bpm = clamp(Number(s.bpm) || 90, 60, 150);
      if (s.loop != null) S.settings.loop = !!s.loop;
      ['beat', 'click'].forEach(k => { if (s[k] != null) S.settings[k] = !!s[k]; });
      if (s.beatVol != null) S.settings.beatVol = clamp(Number(s.beatVol), 0, 100);
      if (s.beatStyle) S.settings.beatStyle = s.beatStyle;
      if (s.guideSound) S.settings.guideSound = s.guideSound;
      if (s.scroll) S.settings.scroll = s.scroll;
      if (s.lyric) S.settings.lyric = s.lyric;
    } catch (e) { }
    E.setBeats({
      bpm: S.settings.bpm,
      beatOn: S.settings.beat,
      beatVol: S.settings.beatVol / 100,
      beatStyle: S.settings.beatStyle,
      guideSound: S.settings.guideSound,
      click: S.settings.click
    });
  }
  function saveSettings() {
    try { localStorage.setItem('flow.settings.v1', JSON.stringify(S.settings)); } catch (e) { }
  }
  function starsFor(acc) { return acc >= 96 ? 3 : acc >= 88 ? 2 : acc >= 80 ? 1 : 0; }
  function starsHtml(n) {
    let s = '';
    for (let i = 0; i < 3; i++) s += '<i class="' + (i < n ? 'on' : '') + '">★</i>';
    return '<span class="stars">' + s + '</span>';
  }

  /* ---------------- 화면 ---------------- */
  function show(name) {
    ['home', 'play', 'result'].forEach(k => {
      const el = document.getElementById('scr-' + k);
      if (el) el.classList.toggle('show', k === name);
    });
    window.scrollTo(0, 0);
  }

  /* ---------------- 홈 ---------------- */
  function renderHome() {
    const prog = loadProgress();
    let cleared = 0, stars = 0;
    FLOW.items.forEach(it => {
      const r = prog[it.id];
      if (r && r.stars) { cleared++; stars += r.stars; }
    });
    $('#homeStars').textContent = '★ ' + stars + ' / ' + (FLOW.items.length * 3);
    $('#homeClear').textContent = '클리어 ' + cleared + ' / ' + FLOW.items.length;

    const tl = $('#testList');
    tl.innerHTML = '';
    TESTS.forEach(t => {
      const rec = prog[t.id];
      const b = mk('button', 'tcard' + (rec && rec.stars ? ' cleared' : ''));
      b.dataset.id = t.id;
      const head = mk('div', 'tc-top');
      head.innerHTML = '<span class="tc-no">' + t.no + '</span><b>' + esc(t.ko) + '</b>' +
        '<span class="tc-meta">' + t.bars + '마디</span>' +
        '<span class="tc-stat">' + (rec && rec.stars ? starsHtml(rec.stars) : '<em class="tc-go">▶</em>') + '</span>';
      b.appendChild(head);
      const miniWrap = mk('div', 'tc-mini');
      miniWrap.appendChild(NOTE.barsMini(t.slots));
      b.appendChild(miniWrap);
      const lyTxt = t.slots.slice(0, 3).map(sl => (sl.pat.lyricByBar[S.settings.lyric][sl.idx] || []).join(' ')).join('  ·  ');
      const ly = mk('div', 'tc-ly', esc(lyTxt + (t.slots.length > 3 ? ' …' : '')));
      b.appendChild(ly);
      b.addEventListener('click', () => startTest(t));
      tl.appendChild(b);
    });

    const list = $('#patternList');
    list.innerHTML = '';
    PATS.filter(p => !S.filter || p.lv === S.filter).forEach(p => {
      const rec = prog[p.id];
      const card = mk('button', 'pcard' + (rec && rec.stars ? ' cleared' : ''));
      const top = mk('div', 'pc-top');
      top.innerHTML = '<span class="pc-no">' + p.no + '</span>' +
        '<span class="pc-name"><b>' + esc(p.ko) + '</b><small>' + esc(p.en) + ' · ' + p.count + '타</small></span>' +
        '<span class="lv lv' + p.lv + '">' + p.lvLabel + '</span>';
      card.appendChild(top);
      const miniWrap = mk('div', 'pc-mini');
      miniWrap.appendChild(NOTE.mini(p));
      card.appendChild(miniWrap);
      const bot = mk('div', 'pc-bot');
      bot.innerHTML = '<span class="pc-tip">' + esc(p.tip) + '</span>' +
        '<span class="pc-stat">' + starsHtml(rec ? rec.stars : 0) +
        (rec && rec.best ? '<em>' + Math.round(rec.best) + '%</em>' : '') + '</span>';
      card.appendChild(bot);
      card.addEventListener('click', () => startPattern(p));
      list.appendChild(card);
    });

    Array.from(document.querySelectorAll('#levelChips .chip')).forEach(b => {
      b.classList.toggle('on', Number(b.dataset.lv) === S.filter);
    });

    $('#bpmVal').textContent = S.settings.bpm;
    $('#bpmRange').value = S.settings.bpm;
    $('#beatVol').value = S.settings.beatVol;
    syncSeg('#beatStyle', S.settings.beat ? S.settings.beatStyle : 'none');
    syncSeg('#guideSound', S.settings.guideSound);
    syncSeg('#scrollMode', S.settings.scroll);
    $('#clickToggle').classList.toggle('on', S.settings.click);
  }

  function syncSeg(sel, val) {
    Array.from(document.querySelectorAll(sel + ' button')).forEach(b => {
      b.classList.toggle('on', b.dataset.v === val);
    });
  }

  /* ---------------- 시작 ---------------- */
  function showForPattern(p) {
    const slots = [];
    for (let b = 0; b < p.bars; b++) slots.push({ pat: p, idx: b });
    return {
      kind: 'pattern', id: p.id, title: p.ko,
      meta: p.lvLabel + ' · ' + p.count + '타', slots: slots
    };
  }
  function showForTest(t) {
    return {
      kind: 'test', id: t.id, title: t.ko,
      meta: '중간 테스트 · ' + t.bars + '마디', slots: t.slots.slice()
    };
  }

  function startPattern(p) { launch(showForPattern(p)); }
  function startTest(t) { launch(showForTest(t)); }

  function launch(showDef) {
    E.ensure();
    S.show = showDef;
    S.wasTest = showDef.kind === 'test';
    S.playing = true;
    S.cycle = null;
    S.phase = '';
    S.slotIdx = -1;
    S.notation = null;
    S.extraTaps = 0;
    S.laneEls = [];

    $('#pName').textContent = showDef.title;
    $('#pMeta').textContent = showDef.meta;
    $('#bpmVal2').textContent = S.settings.bpm;
    $('#btnLoop2').classList.toggle('on', S.settings.loop);
    $('#btnLyric').textContent = S.settings.lyric === 'ko' ? '가사 KO' : '가사 EN';
    $('#judgeTxt').className = 'judge-txt';
    $('#judgeTxt').textContent = '';
    $('#laneNotes').innerHTML = '';
    $('#fx').innerHTML = '';
    $('#phaseChip').textContent = '준비';
    $('#phaseChip').className = 'phase-chip';
    $('#lane').classList.toggle('flow', S.settings.scroll === 'flow');

    buildBarStrip();
    renderNotation(0);
    show('play');

    E.setBeats({
      bpm: S.settings.bpm, beatOn: S.settings.beat, beatVol: S.settings.beatVol / 100,
      beatStyle: S.settings.beatStyle, guideSound: S.settings.guideSound, click: S.settings.click
    });
    E.beatOn = S.settings.beat;
    E.start(showDef, { bpm: S.settings.bpm, loop: S.settings.loop, lead: 0.5 });
    cancelAnimationFrame(S.raf);
    S.raf = requestAnimationFrame(frame);
  }

  function buildBarStrip() {
    const strip = $('#barStrip');
    strip.innerHTML = '';
    S.show.slots.forEach((sl, i) => {
      const d = mk('i', 'seg');
      d.style.flex = String(Math.max(1, 1));
      d.title = sl.pat.ko;
      strip.appendChild(d);
    });
  }

  /* ---------------- 악보 ---------------- */
  function renderNotation(si) {
    if (!S.show) return;
    const slot = S.show.slots[si] || S.show.slots[0];
    const wrap = $('#notation');
    wrap.innerHTML = '';
    const nb = NOTE.renderBar(
      { pat: slot.pat, idx: slot.idx },
      {
        lyric: S.settings.lyric,
        barLabel: S.show.slots.length > 1 ? (si + 1) + '/' + S.show.slots.length : null
      }
    );
    wrap.appendChild(nb.svg);
    S.notation = nb;
    S.slotIdx = si;
    Array.from(document.querySelectorAll('#barStrip .seg')).forEach((d, i) => {
      d.className = 'seg' + (i === si ? ' on' : (i < si ? ' past' : ''));
    });
  }

  /* ---------------- 노트 레인 ---------------- */
  function buildLane(cyc) {
    const box = $('#laneNotes');
    box.innerHTML = '';
    S.laneEls = [];
    const targets = E.targetsFor(cyc);
    targets.forEach(tg => {
      const slot = S.show.slots[tg.slot];
      const lines = slot.pat.lyricByBar[S.settings.lyric] || [];
      const idxInBar = slot.pat.byBar[slot.idx].findIndex(it => it.i === tg.noteIdx);
      const syl = (lines[slot.idx] || [])[idxInBar] || ''; /* 가사 음절 */
      const el = mk('i', 'ln');
      el.dataset.i = String(tg.i);
      el.innerHTML = '<b>' + esc(syl) + '</b>';
      box.appendChild(el);
      S.laneEls[tg.i] = el;
    });
  }

  function updateLane(cyc, barF, phase) {
    const lane = $('#lane');
    const H = lane.clientHeight;
    const Wd = lane.clientWidth;
    const now = E.ctx.currentTime - E.latency;
    const n = S.show.slots.length;
    const shift = (phase === 'resp') ? 0 : n * E.barSec();
    const look = Math.max(1.1, 3 * E.beatSec());
    const fall = S.settings.scroll !== 'flow';

    for (let i = 0; i < S.laneEls.length; i++) {
      const tg = S.targets[i];
      const el = S.laneEls[i];
      if (!el) continue;
      const tVis = tg.t - shift;
      const dt = tVis - now;
      if (dt > look + 0.1 || dt < -0.3) {
        if (el.style.display !== 'none') el.style.display = 'none';
        continue;
      }
      if (el.style.display === 'none') el.style.display = '';
      const prog = Math.min(1, 1 - dt / look);
      el.classList.toggle('past', dt < -0.04);
      if (fall) {
        const y = 14 + prog * (H - 40);
        el.style.transform = 'translate3d(' + (Wd / 2) + 'px,' + y.toFixed(1) + 'px,0) translate(-50%,-50%)';
      } else {
        const x = 18 + prog * (Wd - 40);
        el.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + (H * 0.6).toFixed(1) + 'px,0) translate(-50%,-50%)';
      }
      el.classList.toggle('near', Math.abs(dt) < 0.1 && phase === 'resp');
      el.classList.toggle('dim', phase !== 'resp');
    }
  }

  function resetLane() {
    S.laneEls.forEach(el => { if (el) el.className = 'ln'; });
  }

  /* ---------------- 프레임 ---------------- */
  function frame() {
    if (!S.playing) return;
    const barF = E.nowBar();
    const cyc = E.cycleAt(barF);
    if (cyc) {
      if (!S.cycle || S.cycle !== cyc) {
        S.cycle = cyc;
        S.targets = E.targetsFor(cyc);
        buildLane(cyc);
        S.phase = '';
      }
      paint(cyc, barF);
    } else if (barF < 0) {
      $('#phaseChip').textContent = '준비';
    }

    for (let i = 0; i < E.cycles.length; i++) {
      const c = E.cycles[i];
      if (!c.dispatched && barF >= c.endBar + 0.12) {
        c.dispatched = true;
        finishCycle(c);
        if (!S.playing) return;
      }
    }
    S.raf = requestAnimationFrame(frame);
  }

  function paint(cyc, barF) {
    const n = S.show.slots.length;
    const inCount = barF < cyc.callStart;
    const inCall = barF >= cyc.callStart && barF < cyc.respStart;
    const phase = inCount ? 'count' : (inCall ? 'call' : 'resp');

    if (phase !== S.phase) {
      S.phase = phase;
      const chip = $('#phaseChip');
      chip.textContent = phase === 'count' ? '준비' : phase === 'call' ? '듣기' : '따라 치기';
      chip.className = 'phase-chip ' + phase;
      if (phase === 'resp') { resetLane(); S.extraTaps = 0; }
    }

    const baseBar = phase === 'resp' ? cyc.respStart : cyc.callStart;
    const si = Math.floor(barF - baseBar);
    const slotIdx = phase === 'count' ? 0 : ((si % n) + n) % n;
    if (slotIdx !== S.slotIdx) renderNotation(slotIdx);

    updateLane(cyc, barF, phase);
    updateBeats(barF);
    updateNotation(cyc, phase, barF, slotIdx);
  }

  function updateBeats(barF) {
    const beat = Math.floor((barF - Math.floor(barF)) * 4 + 1e-9);
    const dots = $('#beatDots').children;
    for (let i = 0; i < dots.length; i++) dots[i].classList.toggle('on', i === beat);
    const cn = $('#countNum');
    if (S.phase === 'count') {
      cn.textContent = String(beat + 1);
      cn.classList.add('show');
    } else {
      cn.classList.remove('show');
    }
  }

  function updateNotation(cyc, phase, barF, slotIdx) {
    if (!S.notation) return;
    const slot = S.show.slots[slotIdx];
    const items = slot.pat.byBar[slot.idx] || [];
    const beatInBar = (barF - Math.floor(barF)) * 4;
    let active = null;
    for (let i = 0; i < items.length; i++) {
      if (items[i].pInBar <= beatInBar + 1e-6) active = items[i].i;
    }
    if (phase === 'count') active = null;
    S.notation.setActive(active);
  }

  /* ---------------- 입력 ---------------- */
  function posLabel(pInBar) {
    const beat = Math.floor(pInBar + 1e-6) + 1;
    const frac = pInBar - Math.floor(pInBar + 1e-6);
    if (frac < 0.02) return beat + '박';
    if (Math.abs(frac - 0.5) < 0.03) return beat + '박 &';
    if (Math.abs(frac - 0.25) < 0.03) return beat + '박 e';
    if (Math.abs(frac - 0.75) < 0.03) return beat + '박 a';
    if (Math.abs(frac - 1 / 3) < 0.04) return beat + '박 두 번째';
    if (Math.abs(frac - 2 / 3) < 0.04) return beat + '박 세 번째';
    return beat + '박';
  }

  function tap(x, y) {
    if (!S.playing || !S.cycle || !E.ctx) return;
    if (E.ctx.state === 'suspended') E.ctx.resume().catch(function () { });
    const cyc = S.cycle;
    const tNow = E.tapTime();
    const respT0 = E.barTime(cyc.respStart);
    if (tNow < respT0 - 0.05) {
      flashJudge('wait', 0);
      return;
    }
    const targets = E.targetsFor(cyc);
    let best = null, bd = 1e9;
    for (let i = 0; i < targets.length; i++) {
      const tg = targets[i];
      if (tg.grade) continue;
      const d = (tNow - tg.t) * 1000;
      if (Math.abs(d) <= 175 && Math.abs(d) < Math.abs(bd)) { bd = d; best = tg; }
    }
    E.tapHit(1);
    ripple(x, y);
    padFlash();
    if (!best) {
      S.extraTaps++;
      flashJudge('extra', 0);
      return;
    }
    const ad = Math.abs(bd);
    const grade = ad <= 35 ? 'perfect' : ad <= 70 ? 'good' : (bd < 0 ? 'fast' : 'slow');
    best.d = Math.round(bd);
    best.grade = grade;
    const el = S.laneEls[best.i];
    if (el) {
      el.classList.add('hit', 'g-' + grade);
      setTimeout(() => { if (el) el.classList.remove('hit'); }, 260);
    }
    showJudge(grade, bd);
  }

  function showJudge(grade, d) {
    const el = $('#judgeTxt');
    const label = GRADE_KO[grade] || '';
    const ms = (d > 0 ? '+' : '') + Math.round(d) + 'ms';
    el.innerHTML = '<b>' + label + '</b><small>' + ms + '</small>';
    el.className = 'judge-txt ' + grade + ' show';
    clearTimeout(el._t);
    el._t = setTimeout(() => { el.className = 'judge-txt ' + grade; }, 620);
  }

  function flashJudge(kind, d) {
    const el = $('#judgeTxt');
    if (kind === 'wait') {
      el.innerHTML = '<small>아직 듣는 중</small>';
    } else {
      el.innerHTML = '<small>여분 타격</small>';
    }
    el.className = 'judge-txt extra show';
    clearTimeout(el._t);
    el._t = setTimeout(() => { el.className = 'judge-txt extra'; }, 520);
  }

  function ripple(x, y) {
    const lane = $('#lane');
    const r = lane.getBoundingClientRect();
    const d = mk('i', 'ripple');
    d.style.left = (x - r.left) + 'px';
    d.style.top = (y - r.top) + 'px';
    $('#fx').appendChild(d);
    setTimeout(() => { if (d.parentNode) d.parentNode.removeChild(d); }, 420);
  }

  function padFlash() {
    const p = $('#pad');
    p.classList.remove('hit');
    void p.offsetWidth;
    p.classList.add('hit');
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
    const accR = Math.round(acc);
    return {
      acc: acc, accR: accR, avg: hits ? dsum / hits : 0, hits: hits,
      counts: counts, total: targets.length, targets: targets,
      extra: S.extraTaps,
      pass: accR >= 80, stars: starsFor(accR)
    };
  }

  function finishCycle(cyc) {
    const r = scoreCycle(cyc);
    cyc.result = r;
    saveProgress(S.show.id, r.acc, r.stars, r.pass);
    if (S.settings.loop) {
      toast(r.pass ? '🎉 PASS' : '다시', r.accR + '%');
      S.phase = '';
      S.slotIdx = -1;
      return;
    }
    S.playing = false;
    E.stop();
    cancelAnimationFrame(S.raf);
    showResult(r);
  }

  function toast(a, b) {
    const t = $('#toast');
    t.innerHTML = '<b>' + a + '</b><span>' + b + '</span>';
    t.className = 'show';
    clearTimeout(t._t);
    t._t = setTimeout(() => { t.className = ''; }, 1200);
  }

  /* ---------------- 결과 ---------------- */
  function avgText(avg, hits) {
    if (!hits) return '한 번도 맞추지 못했어요';
    const a = Math.round(avg);
    if (Math.abs(a) <= 12) return '평균 ' + (a > 0 ? '+' : '') + a + 'ms · 박자에 딱 붙었어요';
    if (Math.abs(a) <= 32) return '평균 ' + (a > 0 ? '+' : '') + a + 'ms · 안정적이에요';
    return '평균 ' + (a > 0 ? '+' : '') + a + 'ms · ' + (a > 0 ? '조금 늦어요' : '조금 빨라요');
  }

  function showResult(r) {
    S.result = r;
    const v = $('#verdict');
    v.textContent = r.pass ? 'PASS' : '한 번 더';
    v.className = 'verdict ' + (r.pass ? 'pass' : 'fail');
    $('#resAcc').innerHTML = r.accR + '<small>%</small>';
    $('#resStars').innerHTML = starsHtml(r.stars);
    $('#resAvg').textContent = avgText(r.avg, r.hits);
    $('#resName').textContent = (S.wasTest ? '🔥 ' : '') + S.show.title + ' · ' + S.settings.bpm + ' BPM';

    const order = ['perfect', 'good', 'fast', 'slow', 'miss'];
    $('#resCounts').innerHTML = order.map(k =>
      '<div class="cnt ' + k + '"><i></i><b>' + r.counts[k] + '</b><span>' + GRADE_KO[k] + '</span></div>'
    ).join('');

    renderAnalysis(r);

    const nx = S.wasTest ? TESTS.filter(t => t.no === (TESTS.filter(x => x.id === S.show.id)[0].no + 1))[0] : FLOW.next(S.show.id);
    const btnNext = $('#btnNext'), btnRetry = $('#btnRetry');
    if (nx) {
      btnNext.hidden = false;
      btnNext.innerHTML = '<b>' + (S.wasTest ? '▶ 다음 테스트' : '▶ 다음 패턴') + '</b><small>' + esc(nx.ko) + '</small>';
    } else {
      btnNext.hidden = true;
    }
    btnRetry.textContent = r.pass ? '한 번 더' : '한 번 더';
    if (r.pass && nx) {
      btnNext.className = 'btn primary wide'; btnNext.style.order = 0;
      btnRetry.className = 'btn ghost'; btnRetry.style.order = 1;
    } else {
      btnRetry.className = 'btn primary wide'; btnRetry.style.order = 0;
      if (nx) { btnNext.className = 'btn ghost'; btnNext.style.order = 1; }
    }
    show('result');
  }

  function renderAnalysis(r) {
    const wrap = $('#resBars');
    wrap.innerHTML = '';
    const bySlot = {};
    r.targets.forEach(tg => {
      (bySlot[tg.slot] = bySlot[tg.slot] || []).push(tg);
    });

    const barsAcc = [];
    S.show.slots.forEach((slot, si) => {
      const list = bySlot[si] || [];
      const grades = {};
      list.forEach(tg => { grades[tg.noteIdx] = tg.grade || 'miss'; });
      const sum = list.reduce((s, tg) => s + W[tg.grade || 'miss'], 0);
      const acc = list.length ? Math.round((sum / list.length) * 100) : 0;
      barsAcc.push(acc);

      const row = mk('div', 'an-bar');
      const head = mk('div', 'an-head');
      head.innerHTML = (S.show.slots.length > 1 ? '<b>' + (si + 1) + '마디</b>' : '') +
        '<span>' + esc(slot.pat.ko) + '</span>' +
        '<em class="' + (acc >= 80 ? 'ok' : 'no') + '">' + acc + '%</em>';
      row.appendChild(head);
      const nb = NOTE.renderBar({ pat: slot.pat, idx: slot.idx }, { lyric: S.settings.lyric, small: true, grades: grades });
      row.appendChild(nb.svg);
      wrap.appendChild(row);
    });

    /* 무엇이 문제였나 — 문장 요약 */
    const issues = [];
    r.targets.forEach(tg => {
      if (tg.grade === 'fast' || tg.grade === 'slow' || tg.grade === 'miss') {
        issues.push({
          slot: tg.slot, label: (tg.slot + 1) + '마디 ' + posLabel(tg.pInBar),
          grade: tg.grade, d: tg.d
        });
      }
    });
    const box = $('#resIssues');
    box.innerHTML = '';
    const head = mk('div', 'iss-head');
    head.textContent = issues.length ? '고칠 곳' : (r.counts.good ? '놓치거나 밀린 곳은 없어요' : '모두 PERFECT!');
    box.appendChild(head);

    if (issues.length) {
      const ul = mk('ul', 'iss-list');
      issues.slice(0, 8).forEach(is => {
        const li = mk('li', is.grade);
        li.innerHTML = '<b>' + is.label + '</b><span>' +
          (is.grade === 'miss' ? '놓침' : (is.grade === 'fast' ? '빠름 ' : '늦음 ') + (is.d > 0 ? '+' : '') + is.d + 'ms') + '</span>';
        ul.appendChild(li);
      });
      box.appendChild(ul);
      if (issues.length > 8) {
        const more = mk('p', 'iss-more');
        more.textContent = '외 ' + (issues.length - 8) + '곳';
        box.appendChild(more);
      }
      const tips = [];
      const avg = Math.round(r.avg);
      if (r.counts.miss) tips.push('놓친 음표 ' + r.counts.miss + '개 — 노트가 판정선에 닿는 순간을 보고 치세요');
      if (r.counts.fast > r.counts.slow && r.counts.fast >= 2) tips.push('빠른 편이에요 — 반 박 더 기다렸다 치기');
      if (r.counts.slow > r.counts.fast && r.counts.slow >= 2) tips.push('늦은 편이에요 — 손을 조금 먼저 들어 두기');
      if (avg > 30) tips.push('전체적으로 늦어요 (평균 +' + avg + 'ms)');
      if (avg < -30) tips.push('전체적으로 빨라요 (평균 ' + avg + 'ms)');
      const worst = barsAcc.indexOf(Math.min.apply(null, barsAcc));
      if (barsAcc.length > 1 && barsAcc[worst] < 85) tips.push((worst + 1) + '마디가 가장 약해요 — 한 번만 다시 들어보세요');
      if (tips.length) {
        const p = mk('p', 'iss-tip', tips.slice(0, 2).map(t => '· ' + t).join('<br>'));
        box.appendChild(p);
      }
    } else {
      const p = mk('p', 'iss-tip', r.counts.perfect === r.total ? '· 모든 음표를 PERFECT로 맞췄어요!' : '· GOOD ' + r.counts.good + '개 — 조금만 더 붙이면 별 3개예요');
      box.appendChild(p);
    }
  }

  /* ---------------- 이벤트 ---------------- */
  function setBpm(v) {
    S.settings.bpm = clamp(Math.round(v), 60, 150);
    saveSettings();
    $('#bpmVal').textContent = S.settings.bpm;
    $('#bpmRange').value = S.settings.bpm;
    $('#bpmVal2').textContent = S.settings.bpm;
    E.setBeats({ bpm: S.settings.bpm });
    if (S.playing) {
      E.start(S.show, { bpm: S.settings.bpm, loop: S.settings.loop, lead: 0.35 });
      S.cycle = null;
      S.phase = '';
      S.slotIdx = -1;
      S.extraTaps = 0;
      $('#laneNotes').innerHTML = '';
      $('#fx').innerHTML = '';
      toast('속도', S.settings.bpm + ' BPM');
    }
  }

  function bind() {
    $('#bpmDown').addEventListener('click', () => setBpm(S.settings.bpm - 5));
    $('#bpmUp').addEventListener('click', () => setBpm(S.settings.bpm + 5));
    $('#bpmRange').addEventListener('input', e => {
      S.settings.bpm = clamp(Number(e.target.value), 60, 150);
      $('#bpmVal').textContent = S.settings.bpm;
      $('#bpmVal2').textContent = S.settings.bpm;
      E.setBeats({ bpm: S.settings.bpm });
    });
    $('#bpmRange').addEventListener('change', () => { saveSettings(); renderHome(); });

    $('#bpmDown2').addEventListener('click', () => setBpm(S.settings.bpm - 5));
    $('#bpmUp2').addEventListener('click', () => setBpm(S.settings.bpm + 5));

    $('#beatVol').addEventListener('input', e => {
      S.settings.beatVol = clamp(Number(e.target.value), 0, 100);
      E.setBeats({ beatVol: S.settings.beatVol / 100 });
    });
    $('#beatVol').addEventListener('change', () => saveSettings());

    $('#clickToggle').addEventListener('click', () => {
      S.settings.click = !S.settings.click;
      E.setBeats({ click: S.settings.click });
      saveSettings();
      renderHome();
    });

    ['#beatStyle', '#guideSound', '#scrollMode'].forEach(sel => {
      Array.from(document.querySelectorAll(sel + ' button')).forEach(b => {
        b.addEventListener('click', () => {
          const v = b.dataset.v;
          if (sel === '#beatStyle') {
            S.settings.beat = v !== 'none';
            if (v !== 'none') S.settings.beatStyle = v;
            E.setBeats({ beatOn: S.settings.beat, beatStyle: S.settings.beatStyle });
          }
          if (sel === '#guideSound') { S.settings.guideSound = v; E.setBeats({ guideSound: v }); }
          if (sel === '#scrollMode') { S.settings.scroll = v; $('#lane').classList.toggle('flow', v === 'flow'); }
          saveSettings();
          syncSeg(sel, v);
          if (sel === '#beatStyle') syncSeg('#beatStyle', S.settings.beat ? S.settings.beatStyle : 'none');
          if (sel === '#guideSound') { E.ensure(); E.guide(E.ctx.currentTime + 0.03, true); }
        });
      });
    });

    Array.from(document.querySelectorAll('#levelChips .chip')).forEach(b => {
      b.addEventListener('click', () => {
        S.filter = Number(b.dataset.lv);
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
    $('#btnLoop2').addEventListener('click', () => {
      S.settings.loop = !S.settings.loop;
      saveSettings();
      $('#btnLoop2').classList.toggle('on', S.settings.loop);
      E.loop = S.settings.loop;
      toast('반복', S.settings.loop ? '켜짐' : '꺼짐');
    });
    $('#btnLyric').addEventListener('click', () => {
      S.settings.lyric = S.settings.lyric === 'ko' ? 'en' : 'ko';
      saveSettings();
      $('#btnLyric').textContent = S.settings.lyric === 'ko' ? '가사 KO' : '가사 EN';
      renderNotation(S.slotIdx < 0 ? 0 : S.slotIdx);
      if (S.cycle) buildLane(S.cycle);
      resetLane();
    });
    $('#btnRestart').addEventListener('click', () => { if (S.show) launch(S.show); });

    const playEl = $('#scr-play');
    playEl.addEventListener('pointerdown', e => {
      if (e.target.closest('.top') || e.target.closest('.bpm-row') || e.target.closest('button')) return;
      e.preventDefault();
      tap(e.clientX, e.clientY);
    }, { passive: false });

    document.addEventListener('keydown', e => {
      if (!playEl.classList.contains('show')) return;
      if (e.code === 'Escape') { quit(); return; }
      if (e.metaKey || e.ctrlKey || e.altKey || e.repeat || e.code === 'Tab') return;
      e.preventDefault();
      tap(window.innerWidth / 2, window.innerHeight * 0.75);
    });

    /* 결과 */
    $('#btnRetry').addEventListener('click', () => { if (S.show) launch(S.show); });
    $('#btnNext').addEventListener('click', () => {
      const nx = S.wasTest
        ? TESTS.filter(t => t.no === (TESTS.filter(x => x.id === S.show.id)[0].no + 1))[0]
        : FLOW.next(S.show.id);
      if (nx) launch(S.wasTest ? showForTest(nx) : showForPattern(nx));
    });
    $('#btnHome').addEventListener('click', () => { show('home'); renderHome(); });

    /* 모든 버튼 = 마림바 */
    document.addEventListener('pointerdown', e => {
      if (e.target.closest('button, .chip, .seg button')) E.ui();
    }, true);
  }

  function quit() {
    S.playing = false;
    cancelAnimationFrame(S.raf);
    E.stop();
    resetLane();
    show('home');
    renderHome();
  }

  /* ---------------- 부트 ---------------- */
  function boot() {
    loadSettings();
    bind();
    renderHome();
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && S.playing) quit();
    });
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('./sw.js').catch(() => { });
    }
  }
  window.addEventListener('load', boot);

  /* ---------------- 검수용 ---------------- */
  FLOW.debug = {
    state() {
      return {
        playing: S.playing, phase: S.phase, bpm: S.settings.bpm,
        slot: S.slotIdx, bar: E.nowBar(), targets: S.targets ? S.targets.length : 0,
        graded: S.targets ? S.targets.filter(t => t.grade).length : 0
      };
    },
    open(kind, id) {
      if (kind === 'test') startTest(TESTS.filter(t => t.id === id)[0]);
      else startPattern(PATS.filter(p => p.id === id)[0]);
    },
    /* 지정 오차로 자동 연주 (음수=빠름, 양수=늦음) */
    auto(offset, jitter) {
      const cyc = S.cycle;
      if (!cyc) return 0;
      const now = E.tapTime();
      const targets = E.targetsFor(cyc);
      let n = 0;
      targets.forEach((tg, i) => {
        if (tg.grade) return;
        const off = (offset || 0) + (jitter ? Math.sin(i * 1.7) * jitter : 0);
        const delay = (tg.t - now) * 1000 - off;
        if (delay < -150) return;
        n++;
        setTimeout(() => {
          if (S.cycle !== cyc) return;
          tap(window.innerWidth / 2 + (i % 5) * 6, window.innerHeight * 0.72);
        }, Math.max(0, delay));
      });
      return n;
    },
    /* 남은 노트를 전부 즉시 지정 오차로 채점 (결과 화면 확인용) */
    fill(offset) {
      const cyc = S.cycle;
      if (!cyc) return 0;
      const targets = E.targetsFor(cyc);
      let n = 0;
      targets.forEach((tg, i) => {
        if (tg.grade) return;
        const d = (offset || 0) + Math.sin(i * 2.1) * 45;
        const ad = Math.abs(d);
        const grade = ad <= 35 ? 'perfect' : ad <= 70 ? 'good' : (d < 0 ? 'fast' : 'slow');
        tg.d = Math.round(d); tg.grade = grade;
        if (S.laneEls[tg.i]) S.laneEls[tg.i].classList.add('g-' + grade);
        n++;
      });
      return n;
    },
    skipToResp() {
      const cyc = S.cycle;
      if (!cyc || !E.ctx) return false;
      E.t0 -= (E.nowBar() - cyc.respStart - 0.05) * E.barSec();
      return true;
    }
  };
})();
