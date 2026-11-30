/* ============================================================
   RAP SYNC — game.js
   4레인 음절 낙하 · 판정 · 콤보 · 가사 하이라이트 · 결과
   ============================================================ */
(function () {
  const RG = (window.RG = window.RG || {});
  const U = RG.util;
  const LANE_COLORS = ['#38bdf8', '#a855f7', '#f472b6', '#34d399'];
  const ONE_COLOR = '#7dd3fc';
  const KEYMAP = { KeyD: 0, KeyF: 1, KeyJ: 2, KeyK: 3 };
  // 1버튼 모드: Space / Enter / D F J K 모두 같은 한 버튼
  const ONE_KEYS = { Space: 1, Enter: 1, NumpadEnter: 1, KeyD: 1, KeyF: 1, KeyJ: 1, KeyK: 1 };

  const W_PERFECT = 45, W_GREAT = 95, W_GOOD = 145;
  const BASE = { perfect: 300, great: 200, good: 100 };

  const G = RG.game = {
    song: null,
    notes: [],
    laneNotes: [[], [], [], []],
    lanePtr: [0, 0, 0, 0],
    missCursor: 0,
    stats: null,
    speed: 1,
    noteSpeed: 1,
    offsetMs: 0,
    approachMs: 1550,
    BASE_APPROACH: 1600,
    running: false,
    paused: false,
    finished: false,
    raf: 0,
    lastCount: null,
    activeNote: null,
    curLineIndex: -1,
    nextLineIndex: -1,
    lyricSpans: {},
    lyricCache: {},
    el: {},
    stageSize: { w: 0, h: 0 },
    lanes: [],
    hitY: 0,
    travel: 400,
    opts: {},
    playMode: 'one',
    onFinish: null,
    autoTimer: null,

    init() {
      const $ = s => document.querySelector(s);
      this.el = {
        screen: $('#scr-play'),
        stage: $('#stage'),
        lanes: $('#laneCols'),
        notes: $('#notesLayer'),
        fx: $('#fxLayer'),
        judge: $('#judgePop'),
        combo: $('#comboBox'),
        score: $('#hudScore'),
        acc: $('#hudAcc'),
        title: $('#hudTitle'),
        sub: $('#hudSub'),
        progress: $('#progressFill'),
        lyrics: $('#lyricsCurrent'),
        lyricNext: $('#lyricsNext'),
        lyricMeta: $('#lyricMeta'),
        countdown: $('#countdown'),
        cdText: $('#countdownText'),
        pads: Array.from(document.querySelectorAll('#scr-play .pads .lane-pad')),
        onePad: $('#onePad'),
        padsWrap: $('#padsWrap'),
        laneCols: $('#laneCols'),
        laneEls: Array.from(document.querySelectorAll('#scr-play .lane')),
        pauseModal: $('#pauseModal'),
        pauseInfo: $('#pauseInfo')
      };
      // 레인 색상 변수
      this.el.laneEls.forEach((l, i) => l.style.setProperty('--lc', LANE_COLORS[i]));
      this.el.pads.forEach((p, i) => p.style.setProperty('--lc', LANE_COLORS[i]));

      // 입력
      document.addEventListener('keydown', e => {
        if (e.repeat) return;
        if (!this.el.screen.classList.contains('show')) return;
        if (e.code === 'Escape') { this.togglePause(); return; }
        if (this.paused) {
          if (ONE_KEYS[e.code] || e.code === 'Space') { e.preventDefault(); this.resume(); }
          return;
        }
        if (this.playMode === 'one') {
          if (!ONE_KEYS[e.code]) return;
          e.preventDefault();
          this.press(0);
          return;
        }
        const lane = KEYMAP[e.code];
        if (lane != null) {
          e.preventDefault();
          this.press(lane);
        }
      });

      const padDown = (i, ev) => {
        ev.preventDefault();
        this.press(i, true);
      };
      this.el.pads.forEach((p, i) => {
        p.addEventListener('pointerdown', ev => padDown(i, ev));
      });
      if (this.el.onePad) {
        this.el.onePad.addEventListener('pointerdown', ev => padDown(0, ev));
      }
      this.el.laneEls.forEach((l, i) => {
        l.addEventListener('pointerdown', ev => padDown(this.playMode === 'one' ? 0 : i, ev));
      });
      // 1버튼 모드에서는 스테이지 빈 곳을 탭해도 같은 입력
      if (this.el.stage) {
        this.el.stage.addEventListener('pointerdown', ev => {
          if (this.playMode !== 'one') return;
          if (ev.target.closest && ev.target.closest('.pad, .lane')) return;
          ev.preventDefault();
          this.press(0, true);
        });
      }

      window.addEventListener('resize', () => {
        if (this.song && !this.finished) this.layout();
      });
      document.addEventListener('visibilitychange', () => {
        if (document.hidden && this.running && !this.paused && !this.finished) this.pause();
      });
      if (window.visualViewport) {
        window.visualViewport.addEventListener('resize', () => {
          if (this.song && !this.finished) this.layout();
        });
      }

      // 결과 화면 버튼
      $('#btnReplay').addEventListener('click', () => {
        const s = this.song;
        this.start(s, this.opts);
      });
      $('#btnToHome').addEventListener('click', () => {
        this.quit();
        RG.app.show('home');
      });

      // 일시정지 모달 — 노트 속도(낙하 속도)는 즉시, 음악 속도는 처음부터
      const pauseSpeed = $('#pauseSpeed');
      if (pauseSpeed) {
        Array.from(pauseSpeed.querySelectorAll('button')).forEach(b => {
          b.addEventListener('click', () => {
            const v = parseFloat(b.dataset.speed);
            if (v === this.noteSpeed) return;
            this.setNoteSpeed(v);
            Array.from(pauseSpeed.querySelectorAll('button')).forEach(x => x.classList.toggle('on', x === b));
            RG.app.toast('노트 속도 ' + v.toFixed(2).replace(/0$/, '') + 'x');
          });
        });
      }
      const pauseRate = $('#pauseRate');
      if (pauseRate) {
        Array.from(pauseRate.querySelectorAll('button')).forEach(b => {
          b.addEventListener('click', () => {
            const v = parseFloat(b.dataset.rate);
            if (v === this.speed) return;
            const s = this.song, o = Object.assign({}, this.opts, { speed: v });
            this.closePause();
            this.start(s, o);
            RG.app.saveSettings({ musicRate: v });
            RG.app.toast('음악 속도 ' + v.toFixed(1) + 'x · 처음부터 다시 시작');
          });
        });
      }

      const pauseSource = $('#pauseSourceSeg');
      if (pauseSource) {
        Array.from(pauseSource.querySelectorAll('button')).forEach(b => {
          b.addEventListener('click', () => this.setAudioMode(b.dataset.mode));
        });
      }
      const pauseMode = $('#pauseModeSeg');
      if (pauseMode) {
        Array.from(pauseMode.querySelectorAll('button')).forEach(b => {
          b.addEventListener('click', () => this.setPlayMode(b.dataset.mode));
        });
      }
      const pauseMetro = $('#pauseMetroToggle');
      if (pauseMetro) {
        pauseMetro.addEventListener('click', () => {
          const on = !(RG.app && RG.app.settings ? RG.app.settings.metronome : RG.audio.metroOn);
          if (RG.app) RG.app.saveSettings({ metronome: on });
          RG.audio.setMetronome(on);
          this.syncSourceUi();
          RG.app.toast('🥁 메트로놈 ' + (on ? 'ON · 132 BPM' : 'OFF'));
        });
      }

      // 일시정지 버튼
      $('#btnPause').addEventListener('click', () => this.togglePause());
      $('#btnResume').addEventListener('click', () => this.resume());
      $('#btnRestart').addEventListener('click', () => {
        const s = this.song, o = this.opts;
        this.closePause();
        this.start(s, o);
      });
      $('#btnQuit').addEventListener('click', () => {
        this.closePause();
        this.quit();
        RG.app.show('home');
      });
      const offWrap = $('#pauseOffset');
      Array.from(offWrap.querySelectorAll('button')).forEach(b => {
        b.addEventListener('click', () => {
          this.setOffset(this.offsetMs + parseInt(b.dataset.d, 10));
        });
      });
      $('#pauseOffsetVal').textContent = '0ms';
    },

    /* ---------- 시작/종료 ---------- */
    start(song, opts) {
      opts = opts || {};
      this.song = song;
      this.opts = {
        speed: opts.speed || 1,
        noteSpeed: opts.noteSpeed || (RG.app ? RG.app.settings.noteSpeed : 1) || 1,
        offset: opts.offset != null ? opts.offset : (RG.app ? RG.app.settings.offset : 0),
        buffer: opts.buffer || null,
        audioId: opts.audioId || null,
        fromMs: opts.fromMs || 0,
        audioMode: opts.audioMode || (RG.app && RG.app.settings.otlMode) || 'original',
        playMode: opts.playMode || (RG.app && RG.app.settings.playMode) || 'one',
        custom: !!opts.custom
      };
      this.speed = this.opts.speed;
      this.playMode = this.opts.playMode === 'lane4' ? 'lane4' : 'one';
      this.noteSpeed = this.opts.noteSpeed;
      this.approachMs = U.clamp(Math.round(this.BASE_APPROACH / this.noteSpeed), 480, 3200);
      this.offsetMs = this.opts.offset;
      this.chartOffset = song.offsetMs || 0;
      this.finished = false;
      this.paused = false;
      this.lastCount = null;
      this.activeNote = null;
      this.curLineIndex = -1;
      this.nextLineIndex = -1;
      this.lyricCache = {};
      this.lyricSpans = {};

      // 노트 상태 초기화 (중간부터 시작하면 지난 노트는 판정에서 제외)
      const startMs = this.opts.fromMs || 0;
      const one = this.playMode === 'one';
      this.notes = song.notes.map(n => Object.assign({}, n, {
        baseLane: n.lane, lane: one ? 0 : n.lane,
        state: (n.timeMs < startMs - 250) ? 'skip' : 'idle', delta: 0
      }));
      this.laneNotes = [[], [], [], []];
      this.notes.forEach(n => { if (n.state === 'idle' && n.lane >= 0 && n.lane < 4) this.laneNotes[n.lane].push(n); });
      this.lanePtr = [0, 0, 0, 0];
      this.missCursor = 0;
      this.applyModeDom();

      const playable = this.notes.filter(n => n.state === 'idle').length;
      this.stats = {
        score: 0, combo: 0, maxCombo: 0,
        perfect: 0, great: 0, good: 0, miss: 0,
        weight: 0, judged: 0, total: playable,
        startedAt: performance.now()
      };

      this.el.notes.innerHTML = '';
      this.el.fx.innerHTML = '';
      if (this.el.stage) this.el.stage.classList.remove('hint-off');
      this.el.judge.className = 'judge';
      this.el.combo.classList.remove('show');
      this.el.lyrics.innerHTML = '';
      this.el.lyricNext.innerHTML = '';
      this.el.score.textContent = '0';
      this.el.acc.textContent = '100.0%';
      this.el.title.textContent = song.title;
      this.el.sub.textContent = this.subText();
      this.el.progress.style.width = '0%';
      this.el.pauseInfo.textContent = song.title;

      // 일시정지 모달 상태 맞추기
      Array.from(document.querySelectorAll('#pauseSpeed button')).forEach(b => {
        b.classList.toggle('on', parseFloat(b.dataset.speed) === this.noteSpeed);
      });
      Array.from(document.querySelectorAll('#pauseRate button')).forEach(b => {
        b.classList.toggle('on', parseFloat(b.dataset.rate) === this.speed);
      });
      const fmtx = v => (Math.round(v * 100) / 100).toFixed(2).replace(/0$/, '') + 'x';
      const pn = document.getElementById('pauseNoteSpeedVal'); if (pn) pn.textContent = fmtx(this.noteSpeed);
      const pr = document.getElementById('pauseRateVal'); if (pr) pr.textContent = fmtx(this.speed);
      this.syncSourceUi();
      const srcBlk = document.getElementById('pauseSourceBlock');
      if (srcBlk) srcBlk.style.display = song.audioUrls ? '' : 'none';
      document.getElementById('pauseOffsetVal').textContent = (this.offsetMs > 0 ? '+' : '') + this.offsetMs + 'ms';

      RG.app.show('play');
      requestAnimationFrame(() => {
        this.layout();
        RG.audio.onEnd = () => this.finish();
        RG.audio.ensure();
        RG.audio.resume();
        RG.audio.start(song, {
          speed: this.speed,
          buffer: this.opts.buffer,
          fromMs: this.opts.fromMs || 0,
          leadIn: this.opts.fromMs ? 1.2 : 2.4
        });
        this.running = true;
        this.lastTickPos = -999;
        this.resumeHold = false;
        cancelAnimationFrame(this.raf);
        this.loop();
      });
    },

    layout() {
      if (!this.el.stage) return;
      const r = this.el.stage.getBoundingClientRect();
      this.stageSize = { w: r.width, h: r.height };
      this.lanes = this.el.laneEls.map(el => {
        const b = el.getBoundingClientRect();
        return { x: b.left - r.left, w: b.width, h: b.height };
      });
      // 1버튼 모드는 숨겨진 레인 대신 넓은 한 줄 트랙을 쓴다
      if (this.playMode === 'one' && this.el.laneEls[0]) {
        const b = this.el.laneEls[0].getBoundingClientRect();
        const one = { x: b.left - r.left, w: b.width || r.width - 48, h: b.height };
        this.lanes = [one, one, one, one];
      }
      this.hitY = r.height - 8;
      this.travel = Math.max(160, r.height - 64);
      // 이미 떠 있는 노트 크기 갱신
      this.notes.forEach(n => {
        if (n.el && n.lane in this.lanes) {
          const L = this.lanes[n.lane];
          n.el.style.width = (L.w - 6) + 'px';
        }
      });
    },

    judgeMs() {
      const A = RG.audio;
      if (this.resumeHold && A.playing && A.ctx) {
        if (A.ctx.currentTime < A.startCtx) return A.baseMs - this.offsetMs - (this.chartOffset || 0);
        this.resumeHold = false;
      }
      return A.songMs() - this.offsetMs - (this.chartOffset || 0);
    },

    /* ---------- 메인 루프 ---------- */
    loop() {
      if (!this.running || this.paused) return;
      const jt = this.judgeMs();
      this.updateCountdown(jt);
      if (jt > 4500 && this.el.stage && !this.el.stage.classList.contains('hint-off')) {
        this.el.stage.classList.add('hint-off');
      }
      this.updateNotes(jt);
      this.updateMisses(jt);
      this.updateLyrics(jt);
      this.updateHud(jt);

      if (jt > this.song.durationMs + 500) {
        this.finish();
        return;
      }
      this.raf = requestAnimationFrame(() => this.loop());
    },

    updateCountdown(jt) {
      const cd = this.el.countdown;
      if (jt < 650) {
        cd.classList.add('show');
        let txt;
        if (jt < 0) txt = String(Math.min(4, Math.ceil(-jt / 1000)));
        else txt = 'GO';
        if (txt !== this.lastCount) {
          this.lastCount = txt;
          this.el.cdText.textContent = txt;
          this.el.cdText.style.animation = 'none';
          void this.el.cdText.offsetWidth;
          this.el.cdText.style.animation = '';
          if (jt < 0) RG.audio.tick();
        }
      } else if (cd.classList.contains('show')) {
        cd.classList.remove('show');
      }
    },

    updateNotes(jt) {
      const layers = this.el.notes;
      const approach = this.approachMs;
      for (let i = 0; i < this.notes.length; i++) {
        const n = this.notes[i];
        const dt = n.timeMs - jt;
        if (n.state !== 'idle') {
          if (n.el) { n.el.remove(); n.el = null; }
          continue;
        }
        if (dt > approach + 60) {
          if (n.el) { n.el.remove(); n.el = null; }
          continue;
        }
        if (dt < -260) {
          if (n.el) { n.el.remove(); n.el = null; }
          continue;
        }
        if (!n.el) {
          const el = document.createElement('div');
          const oneMode = this.playMode === 'one';
          el.className = 'note' + (oneMode ? ' one' : '');
          el.style.setProperty('--lc', oneMode ? ONE_COLOR : LANE_COLORS[n.lane]);
          const b = document.createElement('b');
          b.textContent = n.syllable;
          if (String(n.syllable).length > 3) el.classList.add('long');
          el.appendChild(b);
          const L = this.lanes[n.lane];
          if (L) {
            el.style.width = (L.w - 6) + 'px';
          }
          layers.appendChild(el);
          n.el = el;
        }
        const L = this.lanes[n.lane] || { x: 0, w: 60 };
        const nh = this.playMode === 'one' ? 46 : 42;
        const yTop = this.hitY - 5 - nh - (dt / approach) * this.travel;
        n.el.style.transform = 'translate3d(' + (L.x + 3) + 'px,' + yTop + 'px,0)';
        n.el.style.opacity = dt < -120 ? '0.35' : '1';
      }
    },

    updateMisses(jt) {
      while (this.missCursor < this.notes.length) {
        const n = this.notes[this.missCursor];
        if (n.timeMs + W_GOOD >= jt) break;
        if (n.state === 'idle') this.registerMiss(n);
        this.missCursor++;
      }
      for (let l = 0; l < 4; l++) {
        const arr = this.laneNotes[l];
        while (this.lanePtr[l] < arr.length && arr[this.lanePtr[l]].timeMs < jt - W_GOOD - 50) {
          this.lanePtr[l]++;
        }
      }
    },

    updateHud(jt) {
      const s = this.stats;
      this.el.score.textContent = s.score.toLocaleString('en-US');
      const acc = s.judged ? (s.weight / s.judged) * 100 : 100;
      this.el.acc.textContent = acc.toFixed(1) + '%';
      const p = U.clamp(jt / this.song.durationMs, 0, 1);
      this.el.progress.style.width = (p * 100).toFixed(2) + '%';
    },

    /* ---------- 가사 ---------- */
    buildLyricLine(container, line) {
      container.innerHTML = '';
      const spans = [];
      if (!line) return spans;
      const text = line.text || '';
      // 글자별 단어 번호: 미리 계산된 단어 구간(OTL)이 있으면 그걸 우선
      let wmap;
      if (line.words && line.words.length) {
        wmap = new Int32Array(text.length).fill(-1);
        line.words.forEach((w, wi) => {
          for (let i = w.s; i < Math.min(w.e, text.length); i++) wmap[i] = wi;
        });
      } else {
        wmap = RG.util.wordIndexOf(text);
      }
      let word = null, curWi = -2;
      // 노트별 글자 구간(OTL)이 있으면 음절 단위로 비춘다
      let umap = null;
      if (line.notes && line.notes.length && line.notes[0].charStart != null) {
        umap = new Int32Array(text.length).fill(-1);
        line.notes.forEach((n, k) => {
          const a = Math.max(0, n.charStart | 0), b = Math.min(text.length, (n.charEnd != null ? n.charEnd : a + 1));
          for (let i = a; i < b; i++) umap[i] = (n.indexInLine != null ? n.indexInLine : k);
        });
      }
      for (let i = 0; i < text.length; i++) {
        const ch = text[i];
        if (/\s/.test(ch)) { word = null; curWi = -2; continue; }
        const isSyl = /[가-힣ㄱ-ㅎㅏ-ㅣa-zA-Z0-9]/.test(ch);
        const wi = wmap[i];
        if (!word || (isSyl && wi !== curWi)) {
          word = document.createElement('span');
          word.className = 'w';
          container.appendChild(word);
          curWi = wi;
        }
        const sp = document.createElement('span');
        sp.className = 'syl' + (isSyl ? '' : ' punct');
        sp.textContent = ch;
        if (isSyl) {
          sp.dataset.w = wi;
          if (umap && umap[i] >= 0) sp.dataset.u = umap[i];
          spans.push(sp);
        }
        word.appendChild(sp);
      }
      return spans;
    },

    updateLyrics(jt) {
      const lines = this.song.lines || [];
      if (!lines.length) return;
      let ci = -1;
      for (let i = 0; i < lines.length; i++) {
        if (lines[i].startMs <= jt + 220) ci = i; else break;
      }
      if (ci < 0) ci = 0;
      // 다음 소절이 곧 시작하면 미리 현재 줄로 당겨와 첫 음절을 비춰 준다
      const firstIdle = this.notes.find(n => n.state === 'idle');
      if (firstIdle && firstIdle.lineIndex > ci && firstIdle.timeMs - jt < 780) ci = firstIdle.lineIndex;
      const cur = lines[ci];
      const next = lines[ci + 1] || null;

      if (this.curLineIndex !== ci) {
        this.curLineIndex = ci;
        this.lyricSpans[ci] = this.buildLyricLine(this.el.lyrics, cur);
        this.lineChanged = true;
      } else {
        this.lineChanged = false;
      }
      if (this.nextLineIndex !== ci + 1) {
        this.nextLineIndex = ci + 1;
        this.buildLyricLine(this.el.lyricNext, next);
      }

      // 지금 칠 단어
      const act = this.currentActiveNote(jt);
      const actChanged = act !== this.activeNote;
      if (actChanged) this.activeNote = act;
      if (actChanged || this.lineChanged) {
        const spans = this.lyricSpans[ci] || [];
        const actW = (act && act.lineIndex === ci) ? act.wordIndex : -1;
        const actU = (act && act.lineIndex === ci && act.indexInLine != null) ? act.indexInLine : -1;
        // 이미 지나간 시각 기준 마지막 노트
        let doneW = -1, doneU = -1;
        const ln = cur.notes || [];
        for (let i = 0; i < ln.length; i++) {
          if (ln[i].timeMs < jt) { doneW = ln[i].wordIndex; doneU = ln[i].indexInLine; } else break;
        }
        spans.forEach(sp => {
          sp.classList.remove('now', 'done');
          const hasU = sp.dataset.u != null && sp.dataset.u !== '';
          if (hasU) {
            const u = parseInt(sp.dataset.u, 10);
            if (actU >= 0) {
              if (u < actU) sp.classList.add('done');
              else if (u === actU) sp.classList.add('now');
            } else if (doneU >= 0 && u <= doneU) {
              sp.classList.add('done');
            }
            return;
          }
          const w = parseInt(sp.dataset.w, 10);
          if (w < 0) return;
          if (actW >= 0) {
            if (w < actW) sp.classList.add('done');
            else if (w === actW) sp.classList.add('now');
          } else if (doneW >= 0 && w <= doneW) {
            sp.classList.add('done');
          }
        });
        // 다음 줄은 항상 흐리게
        Array.from(this.el.lyricNext.querySelectorAll('.syl')).forEach(sp => sp.classList.remove('now', 'done'));
      }
      this.el.lyricMeta.textContent = (ci + 1) + ' / ' + lines.length;
    },

    currentActiveNote(jt) {
      let lo = 0, hi = this.notes.length - 1, cand = null;
      // jt - 140 이후 첫 노트
      while (lo <= hi) {
        const mid = (lo + hi) >> 1;
        if (this.notes[mid].timeMs < jt - 140) lo = mid + 1;
        else { cand = this.notes[mid]; hi = mid - 1; }
      }
      // 아직 안 친 노트 우선
      if (cand) {
        for (let i = Math.max(0, lo - 1); i < Math.min(this.notes.length, lo + 6); i++) {
          if (this.notes[i].state === 'idle') return this.notes[i];
        }
        return cand;
      }
      return this.notes[this.notes.length - 1] || null;
    },

    /* ---------- 판정 ---------- */
    press(lane, fromTouch) {
      if (!this.el.screen.classList.contains('show')) return;
      if (this.paused || !this.running) return;
      this.flashLane(lane);
      if (!this.song) return;
      const jt = this.judgeMs();
      const arr = this.laneNotes[lane];
      let best = null, bestAbs = 1e9;
      for (let i = this.lanePtr[lane]; i < arr.length && i < this.lanePtr[lane] + 14; i++) {
        const n = arr[i];
        if (n.state !== 'idle') continue;
        const d = jt - n.timeMs;
        if (d < -W_GOOD) break;
        const a = Math.abs(d);
        if (a <= W_GOOD && a < bestAbs) { best = n; bestAbs = a; }
      }
      if (!best) return;
      this.registerHit(best, jt - best.timeMs);
    },

    registerHit(n, delta) {
      const a = Math.abs(delta);
      let grade;
      if (a <= W_PERFECT) grade = 'perfect';
      else if (a <= W_GREAT) grade = 'great';
      else grade = 'good';
      n.state = 'hit';
      n.delta = delta;
      const s = this.stats;
      s[grade]++;
      s.judged++;
      s.combo++;
      s.maxCombo = Math.max(s.maxCombo, s.combo);
      s.weight += grade === 'perfect' ? 1 : grade === 'great' ? 0.75 : 0.45;
      s.score += BASE[grade] + Math.min(s.combo, 120) * 2;
      if (n.el) { n.el.remove(); n.el = null; }
      this.showJudge(grade, delta);
      this.spawnHitFx(n, grade);
      this.flashLane(n.lane, true);
      RG.audio.hit(grade);
      this.updateCombo();
    },

    registerMiss(n) {
      n.state = 'miss';
      const s = this.stats;
      s.miss++;
      s.judged++;
      s.combo = 0;
      if (n.el) { n.el.remove(); n.el = null; }
      this.showJudge('miss', 0);
      this.updateCombo();
    },

    showJudge(grade, delta) {
      const el = this.el.judge;
      const label = grade === 'perfect' ? 'PERFECT' : grade === 'great' ? 'GREAT' : grade === 'good' ? 'GOOD' : 'MISS';
      let sub = '';
      if (grade !== 'miss') {
        const d = Math.round(delta);
        sub = (d > 0 ? '+' : '') + d + 'ms';
      } else {
        sub = '놓쳤어요';
      }
      el.innerHTML = '<b>' + label + '</b><small>' + sub + '</small>';
      el.className = 'judge ' + grade;
      void el.offsetWidth;
      el.classList.add('pop');
    },

    updateCombo() {
      const s = this.stats;
      if (s.combo >= 2) {
        this.el.combo.classList.add('show');
        this.el.combo.querySelector('b').textContent = s.combo;
      } else {
        this.el.combo.classList.remove('show');
      }
    },

    flashLane(lane, strong) {
      const one = this.playMode === 'one';
      const l = this.el.laneEls[one ? 0 : lane];
      const p = one ? this.el.onePad : this.el.pads[lane];
      if (l) {
        l.classList.add('hit');
        clearTimeout(l._t);
        l._t = setTimeout(() => l.classList.remove('hit'), 110);
      }
      if (!p) return;
      p.classList.add('press');
      clearTimeout(p._t);
      p._t = setTimeout(() => p.classList.remove('press'), 95);
    },

    spawnHitFx(n, grade) {
      const L = this.lanes[n.lane] || { x: 0, w: 60 };
      const x = L.x + L.w / 2;
      const y = this.hitY;
      const color = this.playMode === 'one' ? ONE_COLOR : LANE_COLORS[n.lane];
      const ring = document.createElement('div');
      ring.className = 'fx-ring';
      ring.style.left = x + 'px';
      ring.style.top = y + 'px';
      ring.style.setProperty('--lc', color);
      this.el.fx.appendChild(ring);
      setTimeout(() => ring.remove(), 500);

      const cnt = grade === 'perfect' ? 7 : 4;
      for (let i = 0; i < cnt; i++) {
        const sp = document.createElement('div');
        sp.className = 'fx-spark';
        const ang = (Math.PI * 2 * i) / cnt + Math.random() * 0.5;
        const d = 30 + Math.random() * 42;
        sp.style.left = x + 'px';
        sp.style.top = y + 'px';
        sp.style.setProperty('--lc', color);
        sp.style.setProperty('--dx', Math.cos(ang) * d + 'px');
        sp.style.setProperty('--dy', (Math.sin(ang) * d - 20) + 'px');
        this.el.fx.appendChild(sp);
        setTimeout(() => sp.remove(), 560);
      }
      if (grade === 'perfect' && Math.random() < 0.5) {
        const w = document.createElement('div');
        w.className = 'fx-word';
        w.style.setProperty('--lc', color);
        w.style.left = x + 'px';
        w.style.top = (y - 46) + 'px';
        w.textContent = ['🔥', '✨', '💥'][Math.floor(Math.random() * 3)];
        this.el.fx.appendChild(w);
        setTimeout(() => w.remove(), 620);
      }
    },

    /* ---------- 일시정지/결과 ---------- */
    togglePause() {
      if (!this.song || this.finished) return;
      if (this.paused) this.resume(); else this.pause();
    },

    pause() {
      if (!this.running) return;
      this.running = false;
      this.paused = true;
      RG.audio.pause();
      cancelAnimationFrame(this.raf);
      this.el.pauseModal.classList.add('show');
    },

    closePause() {
      this.el.pauseModal.classList.remove('show');
    },

    resume() {
      if (!this.paused) return;
      this.closePause();
      this.paused = false;
      this.running = true;
      this.resumeHold = true;
      RG.audio.resume(RG.audio.baseMs, 0.35);
      this.lastCount = null;
      cancelAnimationFrame(this.raf);
      this.loop();
    },

    /* 음원 모드(원곡 ↔ 인스트만) 전환: 일시정지 상태에서 버퍼만 교체하면 이어서 재생됩니다 */
    setAudioMode(mode) {
      const s = this.song;
      if (!s || !s.audioUrls || !s.audioUrls[mode] || this.opts.audioMode === mode) {
        this.syncSourceUi();
        return;
      }
      const url = s.audioUrls[mode];
      const apply = buf => {
        RG.audio.buffer = buf;
        this.opts.buffer = buf;
        this.opts.audioMode = mode;
        const patch = { otlMode: mode };
        if (mode === 'vocal') { patch.metronome = true; RG.audio.setMetronome(true); }
        if (RG.app) RG.app.saveSettings(patch);
        if (RG.app) RG.app.renderSongs();
        this.updateSub();
        this.syncSourceUi();
        RG.app.toast(mode === 'vocal' ? '🎙️ 보컬 온리 · 메트로놈 ON — 계속하기를 누르면 목소리만 나와요'
          : mode === 'inst' ? '🎹 인스트만 — 계속하기를 누르면 반주로 이어집니다'
            : '🎤 원곡 — 계속하기를 누르면 원곡으로 이어집니다');
      };
      const cached = RG.audio.buffers[url];
      if (cached) { apply(cached); return; }
      RG.app.toast('음원 준비 중…');
      RG.audio.loadBuffer(url, p => { RG.app.toast('음원 준비 중… ' + Math.round(p * 100) + '%'); })
        .then(apply)
        .catch(() => RG.app.toast('음원을 불러오지 못했어요 — 네트워크를 확인해 주세요'));
    },

    syncSourceUi() {
      const cur = this.opts.audioMode || 'original';
      Array.from(document.querySelectorAll('#pauseSourceSeg button')).forEach(b => {
        b.classList.toggle('on', b.dataset.mode === cur);
      });
      const lbl = document.getElementById('pauseSourceVal');
      if (lbl) lbl.textContent = cur === 'vocal' ? '🎙️ 보컬 온리' : cur === 'inst' ? '🎹 인스트만' : '🎤 원곡';
      const on = RG.app && RG.app.settings ? !!RG.app.settings.metronome : RG.audio.metroOn;
      const pm = document.getElementById('pauseMetroToggle');
      if (pm) pm.classList.toggle('on', on);
      const pl = document.getElementById('pauseMetroVal');
      if (pl) pl.textContent = (on ? 'ON' : 'OFF') + ' · 132 BPM';
    },

    updateSub() {
      const song = this.song; if (!song) return;
      this.el.sub.textContent = this.subText();
    },

    subText() {
      const song = this.song || {};
      return (song.bpm || 0) + ' BPM · ' + (song.diffLabel || (song.builtin ? '보통' : '커스텀'))
        + (this.playMode === 'one' ? ' · 👆 1버튼' : ' · 🎹 4레인')
        + (this.opts.audioMode === 'inst' ? ' · 🎹 인스트' : this.opts.audioMode === 'vocal' ? ' · 🎙️ 보컬' : '')
        + (this.speed !== 1 ? ' · 음악 ' + this.speed + 'x' : '') + (this.noteSpeed !== 1 ? ' · 노트 ' + this.noteSpeed + 'x' : '');
    },

    /* ---------- 플레이 모드 (👆 1버튼 / 🎹 4레인) ---------- */
    setPlayMode(mode, opts) {
      opts = opts || {};
      const next = mode === 'lane4' ? 'lane4' : 'one';
      const changed = this.playMode !== next;
      this.playMode = next;
      this.opts.playMode = next;
      this.applyModeDom();
      if (changed && this.song && !this.finished) {
        // 재시작 없이 지금 흐르는 노트부터 바꿔 준다
        this.remapLanes();
        this.layout();
        this.updateSub();
        this.el.countdown.classList.remove('show');
      }
      if (!opts.fromSettings && RG.app) {
        RG.app.saveSettings({ playMode: next });
        if (changed && !opts.silent) {
          RG.app.toast(next === 'one' ? '👆 1버튼 연습 · 가사 한 글자마다 딱 한 번!' : '🎹 4레인 게임 · 흐르는 레인을 쳐요');
        }
      }
    },

    applyModeDom() {
      const one = this.playMode === 'one';
      if (this.el.laneCols) this.el.laneCols.classList.toggle('mode-one', one);
      if (this.el.padsWrap) this.el.padsWrap.classList.toggle('mode-one', one);
      if (this.el.stage) this.el.stage.classList.toggle('mode-one', one);
      if (this.el.laneEls && this.el.laneEls[0]) {
        this.el.laneEls[0].style.setProperty('--lc', one ? ONE_COLOR : LANE_COLORS[0]);
      }
      Array.from(document.querySelectorAll('#playModeSeg button')).forEach(b => {
        b.classList.toggle('on', b.dataset.mode === this.playMode);
      });
      Array.from(document.querySelectorAll('#pauseModeSeg button')).forEach(b => {
        b.classList.toggle('on', b.dataset.mode === this.playMode);
      });
      const hv = document.getElementById('playModeVal');
      if (hv) hv.textContent = one ? '👆 1버튼 연습' : '🎹 4레인 게임';
      const pv = document.getElementById('pauseModeVal');
      if (pv) pv.textContent = one ? '👆 1버튼 연습' : '🎹 4레인 게임';
    },

    remapLanes() {
      const one = this.playMode === 'one';
      this.notes.forEach(n => {
        if (n.baseLane == null) n.baseLane = n.lane;
        n.lane = one ? 0 : n.baseLane;
        if (n.el) { n.el.remove(); n.el = null; }
      });
      this.laneNotes = [[], [], [], []];
      this.notes.forEach(n => {
        if (n.state === 'idle' && n.lane >= 0 && n.lane < 4) this.laneNotes[n.lane].push(n);
      });
      this.lanePtr = [0, 0, 0, 0];
      this.el.notes.innerHTML = '';
      this.el.fx.innerHTML = '';
    },

    setNoteSpeed(v) {
      this.noteSpeed = U.clamp(Math.round(v * 100) / 100, 0.5, 3);
      this.opts.noteSpeed = this.noteSpeed;
      this.approachMs = U.clamp(Math.round(this.BASE_APPROACH / this.noteSpeed), 480, 3200);
      if (RG.app) RG.app.saveSettings({ noteSpeed: this.noteSpeed });
    },

    setOffset(ms) {
      this.offsetMs = U.clamp(Math.round(ms), -200, 200);
      this.opts.offset = this.offsetMs;
      this.opts.offset = this.offsetMs;
      document.getElementById('pauseOffsetVal').textContent = (this.offsetMs > 0 ? '+' : '') + this.offsetMs + 'ms';
      if (RG.app) RG.app.saveSettings({ offset: this.offsetMs });
      RG.app.toast('싱크 오프셋 ' + (this.offsetMs > 0 ? '+' : '') + this.offsetMs + 'ms');
    },

    quit() {
      this.running = false;
      this.paused = false;
      this.finished = false;
      cancelAnimationFrame(this.raf);
      RG.audio.stop();
      this.closePause();
      this.el.countdown.classList.remove('show');
      if (this.el.stage) this.el.stage.classList.remove('hint-off');
      this.el.notes.innerHTML = '';
      this.el.fx.innerHTML = '';
    },

    finish() {
      if (this.finished || !this.song) return;
      this.finished = true;
      this.running = false;
      cancelAnimationFrame(this.raf);
      RG.audio.stop();
      const s = this.stats;
      const total = Math.max(1, s.total);
      const acc = (s.weight / total) * 100;
      let rank = 'D';
      if (acc >= 95) rank = 'S';
      else if (acc >= 88) rank = 'A';
      else if (acc >= 78) rank = 'B';
      else if (acc >= 65) rank = 'C';

      const res = {
        song: this.song,
        score: s.score,
        acc: acc,
        rank: rank,
        maxCombo: s.maxCombo,
        counts: { perfect: s.perfect, great: s.great, good: s.good, miss: s.miss },
        total: total
      };
      // 최고 기록 저장
      try {
        const key = 'rg.best.' + this.song.id;
        const prev = JSON.parse(localStorage.getItem(key) || 'null');
        if (!prev || res.score > prev.score) {
          localStorage.setItem(key, JSON.stringify({ score: res.score, acc: acc, rank: rank, maxCombo: s.maxCombo }));
        }
      } catch (e) { }

      if (this.onFinish) this.onFinish(res);
      RG.app.showResult(res);
    }
  };

  RG.LANE_COLORS = LANE_COLORS;

  /* 테스트/데모용: 가장 가까운 노트를 정확히 칩니다 */
  RG.debug = RG.debug || {};
  RG.debug.hitNearest = function () {
    const G2 = RG.game;
    if (!G2.song) return false;
    const jt = G2.judgeMs();
    let best = null, bd = 1e9;
    G2.notes.forEach(n => {
      if (n.state !== 'idle') return;
      const d = Math.abs(n.timeMs - jt);
      if (d < bd) { bd = d; best = n; }
    });
    if (!best || bd > 400) return false;
    G2.registerHit(best, jt - best.timeMs);
    return true;
  };
  RG.debug.autoPlay = function (sec) {
    const G2 = RG.game;
    clearInterval(G2.autoTimer);
    const t0 = performance.now();
    G2.autoTimer = setInterval(() => {
      const jt = G2.judgeMs();
      G2.notes.forEach(n => {
        if (n.state === 'idle' && Math.abs(n.timeMs - jt) < 12) {
          G2.registerHit(n, jt - n.timeMs);
        }
      });
      if (performance.now() - t0 > (sec || 6) * 1000) clearInterval(G2.autoTimer);
    }, 8);
  };
  RG.debug.startAt = function (sec) {
    const G2 = RG.game;
    if (!G2.song) return false;
    const o = Object.assign({}, G2.opts, { fromMs: Math.max(0, Math.round(sec * 1000)) });
    G2.start(G2.song, o);
    return true;
  };
  RG.debug.state = function () {
    const s = RG.game.stats || {};
    return {
      running: RG.game.running, paused: RG.game.paused, finished: RG.game.finished,
      songMs: Math.round(RG.audio.songMs()), score: s.score, combo: s.combo,
      perfect: s.perfect, great: s.great, good: s.good, miss: s.miss,
      judged: s.judged, total: s.total,
      domNotes: document.querySelectorAll('#notesLayer .note').length,
      lyricNow: (document.querySelector('#lyricsCurrent .syl.now') || {}).textContent || ''
    };
  };
})();
