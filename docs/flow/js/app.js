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

  /* 패턴별 색 — 화이트·골드·퍼플 무드에 맞춘 차분한 6색 (판정색과 구분) */
  const PATC = ['#7b5cd6', '#2e8f88', '#c0577f', '#8a8b2e', '#b06a38', '#5a6b8c'];
  const INK_RGB = [36, 29, 49];
  function patColor(pat) {
    const no = pat && pat.no ? pat.no : 1;
    return PATC[(no - 1) % PATC.length];
  }
  function hex2rgb(h) {
    const n = parseInt(String(h).replace('#', ''), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function rgbaOf(hex, a) {
    const c = hex2rgb(hex);
    return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')';
  }
  function inkOf(hex, t) {
    const c = hex2rgb(hex);
    return 'rgb(' + [0, 1, 2].map(i => Math.round(c[i] * (1 - t) + INK_RGB[i] * t)).join(',') + ')';
  }
  function paintAccent(el, hex) {
    el.style.setProperty('--pc', hex);
    el.style.setProperty('--pct', rgbaOf(hex, 0.14));
    el.style.setProperty('--pcb', rgbaOf(hex, 0.52));
    el.style.setProperty('--pcd', inkOf(hex, 0.3));
  }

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
    filter: 1,
    barMarks: [],
    cdN: -1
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

  /* ---------------- 내 프로필 · 진도 ---------------- */
  const PF_KEY = 'flow.profile.v1';
  function loadProfile() {
    try { return JSON.parse(localStorage.getItem(PF_KEY) || '{}') || {}; } catch (e) { return {}; }
  }
  function saveProfile(p) {
    try { localStorage.setItem(PF_KEY, JSON.stringify(p)); } catch (e) { }
  }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function dayKey(d) {
    const x = d || new Date();
    return x.getFullYear() + '-' + pad2(x.getMonth() + 1) + '-' + pad2(x.getDate());
  }
  function streakOf(days) {
    let n = 0;
    const d = new Date();
    if (!days[dayKey(d)]) d.setDate(d.getDate() - 1);
    while (days[dayKey(d)]) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }
  const TIERS = [
    { min: 0, ko: '비기너' }, { min: 3, ko: '루키' }, { min: 9, ko: '그루브' },
    { min: 21, ko: '플로우' }, { min: 39, ko: '프로' }, { min: 59, ko: '마스터' }
  ];
  function tierFor(stars) {
    let i = 0;
    for (let k = 0; k < TIERS.length; k++) if (stars >= TIERS[k].min) i = k;
    return { i: i + 1, ko: TIERS[i].ko };
  }
  function recordPlay(acc) {
    const p = loadProfile();
    const k = dayKey();
    p.plays = (p.plays || 0) + 1;
    p.accSum = (p.accSum || 0) + (acc || 0);
    p.accN = (p.accN || 0) + 1;
    p.days = p.days || {};
    p.days[k] = (p.days[k] || 0) + 1;
    p.bestStreak = Math.max(p.bestStreak || 0, streakOf(p.days));
    saveProfile(p);
  }
  function computeProfile() {
    const prog = loadProgress();
    const pf = loadProfile();
    let cleared = 0, stars = 0;
    FLOW.items.forEach(it => {
      const r = prog[it.id];
      if (r && r.stars) { cleared++; stars += r.stars; }
    });
    const total = FLOW.items.length;
    const days = pf.days || {};
    const streak = streakOf(days);
    const levels = [1, 2, 3].map(lv => {
      const pats = PATS.filter(p => p.lv === lv);
      const tests = TESTS.filter(t => t.lv === lv);
      return {
        lv: lv,
        pats: pats.length, pc: pats.filter(p => prog[p.id] && prog[p.id].stars).length,
        tests: tests.length, tc: tests.filter(t => prog[t.id] && prog[t.id].stars).length
      };
    });
    return {
      cleared: cleared, total: total,
      pct: total ? Math.round((cleared / total) * 100) : 0,
      stars: stars, maxStars: total * 3,
      tier: tierFor(stars),
      streak: streak,
      bestStreak: Math.max(pf.bestStreak || 0, streak),
      plays: pf.plays || 0,
      avgAcc: pf.accN ? Math.round(pf.accSum / pf.accN) : 0,
      levels: levels
    };
  }
  function updateProfCard() {
    const st = computeProfile();
    $('#pfLv').textContent = 'Lv.' + st.tier.i + ' ' + st.tier.ko;
    $('#pfProg').textContent = '완료 ' + st.cleared + ' / ' + st.total + ' · ' + st.pct + '%';
    $('#pfStreak').textContent = st.streak > 0 ? '🔥 ' + st.streak + '일 연속' : '🔥 0일';
    $('#pfBar').style.width = st.pct + '%';
    $('#profCard').classList.toggle('has-streak', st.streak > 0);
  }
  function renderProfileSheet() {
    const st = computeProfile();
    const cell = (k, v) => '<div class="pf-cell"><span>' + k + '</span><b>' + v + '</b></div>';
    $('#profBody').innerHTML =
      '<div class="pf-hero">' +
        '<b>' + st.cleared + '<small>/' + st.total + '</small></b>' +
        '<span class="pf-hero-lb">전체 진도 ' + st.pct + '% · ★ ' + st.stars + ' / ' + st.maxStars + '</span>' +
      '</div>' +
      '<div class="pf-bar big"><i style="width:' + st.pct + '%"></i></div>' +
      '<div class="pf-grid">' +
        cell('총 연습', st.plays + '회') +
        cell('평균 정확도', st.avgAcc + '%') +
        cell('연속 연습', st.streak + '일') +
        cell('최장 연속', st.bestStreak + '일') +
      '</div>' +
      '<div class="pf-levels">' +
        st.levels.map(l =>
          '<div class="pf-lvrow">' +
            '<b>Lv' + l.lv + '</b>' +
            '<span>패턴 <i>' + l.pc + '/' + l.pats + '</i></span>' +
            '<span>테스트 <i>' + l.tc + '/' + l.tests + '</i></span>' +
            '<em>' + Math.round(((l.pc + l.tc) / Math.max(1, l.pats + l.tests)) * 100) + '%</em>' +
          '</div>').join('') +
      '</div>' +
      '<p class="sheet-foot">' + st.tier.i + '단계 ' + st.tier.ko + ' · ' +
        (st.stars < TIERS[Math.min(TIERS.length - 1, st.tier.i)].min
          ? '다음 단계까지 ★ ' + (TIERS[Math.min(TIERS.length - 1, st.tier.i)].min - st.stars) + '개'
          : '최고 단계예요') +
      '</p>';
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

    /* 레벨별로 — 패턴 먼저, 그 아래에 그 레벨의 중간 테스트 */
    const wrap = $('#lessonList');
    wrap.innerHTML = '';
    const levels = S.filter ? [S.filter] : [1, 2, 3];
    levels.forEach(lv => {
      const pats = PATS.filter(p => p.lv === lv);
      const tests = TESTS.filter(t => t.lv === lv);
      if (!pats.length && !tests.length) return;

      const head = mk('div', 'lv-head');
      head.innerHTML = '<b>Lv' + lv + '</b><span>' + esc(LV_NAME[lv] || '') + '</span>' +
        '<em>' + pats.length + '개 패턴</em>';
      wrap.appendChild(head);

      pats.forEach(p => wrap.appendChild(patternCard(p, prog)));

      if (tests.length) {
        const th = mk('div', 'grp-head');
        th.innerHTML = '<b>🔥 중간 테스트</b><span>배운 패턴을 이어서</span>';
        wrap.appendChild(th);
        tests.forEach(t => wrap.appendChild(testCard(t, prog)));
      }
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
    updateProfCard();
  }

  const LV_NAME = { 1: '기초', 2: '중급', 3: '실전' };

  function patternCard(p, prog) {
    const rec = prog[p.id];
    const card = mk('button', 'pcard' + (rec && rec.stars ? ' cleared' : ''));
    paintAccent(card, patColor(p));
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
    return card;
  }

  function testCard(t, prog) {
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
    return b;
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
    S.barMarks = [];
    S.cdN = -1;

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
    $('#countDown').classList.remove('show');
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
      d.title = (i + 1) + '마디 · ' + sl.pat.ko;
      d.style.setProperty('--pc', patColor(sl.pat));
      strip.appendChild(d);
    });
  }

  /* ---------------- 악보 ---------------- */
  function renderNotation(si) {
    if (!S.show) return;
    const n = S.show.slots.length;
    const slot = S.show.slots[si] || S.show.slots[0];
    const wrap = $('#notation');
    wrap.innerHTML = '';
    const nb = NOTE.renderBar(
      { pat: slot.pat, idx: slot.idx },
      {
        lyric: S.settings.lyric,
        color: patColor(slot.pat),
        barLabel: n > 1 ? (si + 1) + '/' + n : null
      }
    );
    wrap.appendChild(nb.svg);
    wrap.classList.remove('swap');
    void wrap.offsetWidth;
    wrap.classList.add('swap');
    S.notation = nb;
    S.slotIdx = si;
    renderStaffHead(si);
    Array.from(document.querySelectorAll('#barStrip .seg')).forEach((d, i) => {
      d.className = 'seg' + (i === si ? ' on' : (i < si ? ' past' : ''));
    });
  }

  /* 악보 위 머리말 — 지금 마디 / 다음 마디를 색으로 구분 */
  function renderStaffHead(si) {
    const el = $('#staffHead');
    if (!el || !S.show) return;
    const n = S.show.slots.length;
    const cur = S.show.slots[si];
    if (!cur) { el.innerHTML = ''; return; }
    const nx = S.show.slots[(si + 1) % n];
    el.innerHTML =
      '<span class="sh-bar" style="--pc:' + patColor(cur.pat) + '"><i></i><b>' + (si + 1) + '마디</b>' +
      '<span>' + esc(cur.pat.ko) + '</span></span>' +
      (n > 1
        ? '<span class="sh-next" style="--pc:' + patColor(nx.pat) + '"><i></i>다음 <b>' +
          (((si + 1) % n) + 1) + '마디</b> <span>' + esc(nx.pat.ko) + '</span></span>'
        : '');
  }

  /* ---------------- 노트 레인 ---------------- */
  function buildLane(cyc) {
    const box = $('#laneNotes');
    box.innerHTML = '';
    S.laneEls = [];
    S.barMarks = [];
    const targets = E.targetsFor(cyc);
    targets.forEach(tg => {
      const slot = S.show.slots[tg.slot];
      const lines = slot.pat.lyricByBar[S.settings.lyric] || [];
      const idxInBar = slot.pat.byBar[slot.idx].findIndex(it => it.i === tg.noteIdx);
      const syl = (lines[slot.idx] || [])[idxInBar] || ''; /* 가사 음절 */
      const el = mk('i', 'ln' + (tg.acc >= 0.9 ? ' nacc' : ''));
      el.dataset.i = String(tg.i);
      el.innerHTML = '<b>' + esc(syl) + '</b>';
      paintAccent(el, patColor(slot.pat));      /* 노트 = 그 마디 패턴 색 */
      box.appendChild(el);
      S.laneEls[tg.i] = el;
    });
    /* 마디 경계 표시 — 노트와 같은 타임라인으로 함께 흘러간다 */
    S.show.slots.forEach((sl, si) => {
      const m = mk('i', 'lbmark');
      m.innerHTML = '<b>' + (si + 1) + '마디</b>';
      paintAccent(m, patColor(sl.pat));
      box.appendChild(m);
      S.barMarks[si] = m;
    });
  }

  /* 미리보기 길이(초) — 다음 마디가 화면에 미리 보이도록 한 마디 가까이 잡는다 */
  function lookSec() {
    const n = Math.max(1, S.show ? S.show.slots.length : 1);
    const barSec = E.barSec();
    return Math.max(0.7, Math.min(barSec * 0.92, n * barSec - 0.45));
  }

  /* 듣기 사본 / 따라치기 사본 중 지금 화면에 들어오는 쪽의 시각 (연속 타임라인) */
  function dispTime(tResp, now, look, n) {
    return (tResp - now > look) ? tResp - n * E.barSec() : tResp;
  }

  function updateLane(cyc, barF, phase) {
    const lane = $('#lane');
    const H = lane.clientHeight;
    const Wd = lane.clientWidth;
    const now = E.tapTime();
    const n = Math.max(1, S.show.slots.length);
    const look = lookSec();
    const fall = S.settings.scroll !== 'flow';

    for (let i = 0; i < S.laneEls.length; i++) {
      const tg = S.targets[i];
      const el = S.laneEls[i];
      if (!el || !tg) continue;
      /* 마디 경계와 무관하게, 전체 마디를 하나의 절대 시간으로 이어서 보여 준다 */
      const dt = dispTime(tg.t, now, look, n) - now;
      if (dt > look + 0.08 || dt < -0.13) {
        if (el.style.display !== 'none') el.style.display = 'none';
        continue;
      }
      if (el.style.display === 'none') el.style.display = '';
      const prog = clamp(1 - dt / look, 0, 1);
      /* 판정선을 지난 노트는 바로 사라져 다음 노트를 가리지 않게 */
      el.style.opacity = dt < 0 ? String(Math.max(0, 1 + dt / 0.13).toFixed(2)) : '';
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

    /* 마디 경계 표시도 같은 규칙으로 */
    const marks = S.barMarks || [];
    for (let si = 0; si < marks.length; si++) {
      const m = marks[si];
      if (!m) continue;
      const dt = dispTime(E.barTime(cyc.respStart + si), now, look, n) - now;
      if (dt > look + 0.08 || dt < -0.13) {
        if (m.style.display !== 'none') m.style.display = 'none';
        continue;
      }
      if (m.style.display === 'none') m.style.display = '';
      const prog = clamp(1 - dt / look, 0, 1);
      if (fall) {
        m.style.transform = 'translate3d(0,' + (14 + prog * (H - 40)).toFixed(1) + 'px,0)';
      } else {
        m.style.transform = 'translate3d(' + (18 + prog * (Wd - 40)).toFixed(1) + 'px,0,0)';
      }
    }
  }

  function resetLane() {
    S.laneEls.forEach((el, i) => {
      if (!el) return;
      const tg = S.targets && S.targets[i];
      el.className = 'ln' + (tg && tg.acc >= 0.9 ? ' nacc' : '');
    });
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
    updateCountdown(cyc, barF, phase);
    updateNotation(cyc, phase, barF, slotIdx);
  }

  /* 듣기 마지막 3박 → 따라치기: 3 · 2 · 1 카운트다운 */
  function updateCountdown(cyc, barF, phase) {
    const box = $('#countDown');
    if (!box) return;
    let n = 0;
    if (phase === 'call') {
      const left = (cyc.respStart - barF) * 4;   /* 남은 박 */
      if (left <= 3.02 && left > 0.002) n = Math.ceil(left - 1e-6);
    }
    if (n <= 0) {
      if (S.cdN !== 0) { box.classList.remove('show'); S.cdN = 0; }
      return;
    }
    if (n !== S.cdN) {
      S.cdN = n;
      const b = $('#cdNum');
      b.textContent = String(n);
      b.classList.remove('pop');
      void b.offsetWidth;
      b.classList.add('pop');
      box.classList.add('show');
    }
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
    if (!S.settings.loop) recordPlay(r.acc);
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
      paintAccent(row, patColor(slot.pat));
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
      const g = tg.grade || 'miss';
      if (g === 'fast' || g === 'slow' || g === 'miss') {
        issues.push({
          slot: tg.slot, label: (tg.slot + 1) + '마디 ' + posLabel(tg.pInBar),
          grade: g, d: tg.d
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
    /* 설정 시트 (⚙) */
    const sheet = $('#settingsSheet');
    const openSheet = () => { sheet.classList.add('open'); sheet.setAttribute('aria-hidden', 'false'); };
    const closeSheet = () => { sheet.classList.remove('open'); sheet.setAttribute('aria-hidden', 'true'); };
    $('#btnSettings').addEventListener('click', openSheet);
    $('#btnSettingsClose').addEventListener('click', closeSheet);
    sheet.addEventListener('click', e => { if (e.target.closest('[data-close]')) closeSheet(); });

    /* 내 프로필 시트 */
    const psheet = $('#profileSheet');
    const openProf = () => {
      renderProfileSheet();
      psheet.classList.add('open');
      psheet.setAttribute('aria-hidden', 'false');
    };
    const closeProf = () => { psheet.classList.remove('open'); psheet.setAttribute('aria-hidden', 'true'); };
    $('#profCard').addEventListener('click', openProf);
    $('#btnProfileClose').addEventListener('click', closeProf);
    psheet.addEventListener('click', e => { if (e.target.closest('[data-close]')) closeProf(); });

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
