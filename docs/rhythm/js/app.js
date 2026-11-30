/* ============================================================
   RAP SYNC — app.js
   화면 전환 · 홈(곡 선택/설정) · 결과 · 도움말
   ============================================================ */
(function () {
  const RG = (window.RG = window.RG || {});
  const U = RG.util;
  const $ = s => document.querySelector(s);

  const DEFAULT_SETTINGS = { noteSpeed: 1, musicRate: 1, offset: 0, sfx: true, bgm: 0.8, vol: 0.8, otlMode: 'original', metronome: false, playMode: 'one' };
  const SRC_LABEL = { original: '🎤 원곡', inst: '🎹 인스트만', vocal: '🎙️ 보컬 온리' };

  const App = RG.app = {
    settings: Object.assign({}, DEFAULT_SETTINGS),
    current: 'home',
    lastResult: null,

    init() {
      this.loadSettings();
      RG.game.init();
      RG.studio.init();
      this.bindHome();
      this.buildEq();
      this.renderSongs();
      this.renderCustomSongs();
      this.applySettings();
      this.show('home');
    },

    loadSettings() {
      try {
        const s = JSON.parse(localStorage.getItem('rg.settings.v1') || '{}');
        this.settings = Object.assign({}, DEFAULT_SETTINGS, s);
        if (s.noteSpeed == null && s.speed) this.settings.noteSpeed = s.speed; // 이전 버전 호칭
        if (!this.settings.musicRate) this.settings.musicRate = 1;
        if (this.settings.playMode !== 'lane4') this.settings.playMode = 'one'; // 기본은 1버튼 연습
      } catch (e) { this.settings = Object.assign({}, DEFAULT_SETTINGS); }
    },

    saveSettings(patch) {
      Object.assign(this.settings, patch || {});
      try { localStorage.setItem('rg.settings.v1', JSON.stringify(this.settings)); } catch (e) { }
      this.applySettings();
    },

    applySettings() {
      RG.audio.sfxOn = !!this.settings.sfx;
      RG.audio.setVolumes(this.settings.bgm, this.settings.vol);
      if (RG.game && RG.game.setPlayMode) {
        RG.game.setPlayMode(this.settings.playMode === 'lane4' ? 'lane4' : 'one', { fromSettings: true, silent: true });
      }
      Array.from(document.querySelectorAll('#speedSeg button')).forEach(b => {
        b.classList.toggle('on', parseFloat(b.dataset.speed) === this.settings.noteSpeed);
      });
      Array.from(document.querySelectorAll('#rateSeg button')).forEach(b => {
        b.classList.toggle('on', parseFloat(b.dataset.rate) === this.settings.musicRate);
      });
      Array.from(document.querySelectorAll('#otlSourceSeg button')).forEach(b => {
        b.classList.toggle('on', b.dataset.mode === (this.settings.otlMode || 'original'));
      });
      const ov = $('#offsetVal');
      if (ov) ov.textContent = (this.settings.offset > 0 ? '+' : '') + this.settings.offset + 'ms';
      const fmtx = v => (Math.round(v * 100) / 100).toFixed(2).replace(/0$/, '') + 'x';
      const nsv = $('#noteSpeedVal'); if (nsv) nsv.textContent = fmtx(this.settings.noteSpeed);
      const mrv = $('#musicRateVal'); if (mrv) mrv.textContent = fmtx(this.settings.musicRate);
      const om = $('#otlModeVal'); if (om) om.textContent = SRC_LABEL[this.settings.otlMode] || SRC_LABEL.original;
      const mt = $('#metroToggle'); if (mt) mt.classList.toggle('on', !!this.settings.metronome);
      const ml = $('#metroBpmVal'); if (ml) ml.textContent = (this.settings.metronome ? 'ON' : 'OFF') + ' · 132 BPM';
      const tg = $('#sfxToggle');
      if (tg) tg.classList.toggle('on', !!this.settings.sfx);
    },

    show(name) {
      const map = {
        home: '#scr-home', play: '#scr-play', result: '#scr-result', studio: '#scr-studio'
      };
      Object.keys(map).forEach(k => {
        const el = $(map[k]);
        if (el) el.classList.toggle('show', k === name);
      });
      this.current = name;
      if (name === 'home') {
        this.renderSongs();
        this.renderCustomSongs();
      }
      if (name === 'studio') RG.studio.open();
      const el = $(map[name]);
      if (el && name !== 'play') el.scrollTop = 0;
      if (name !== 'play' && RG.game.song && !RG.game.finished && name !== 'result') {
        // 다른 화면으로 나가면 게임 정지
        RG.game.quit();
      }
    },

    bindHome() {
      Array.from(document.querySelectorAll('#playModeSeg button')).forEach(b => {
        b.addEventListener('click', () => {
          RG.game.setPlayMode(b.dataset.mode);
        });
      });
      Array.from(document.querySelectorAll('#speedSeg button')).forEach(b => {
        b.addEventListener('click', () => {
          this.saveSettings({ noteSpeed: parseFloat(b.dataset.speed) });
          RG.app.toast('노트 속도 ' + b.textContent.trim() + ' · 빠를수록 빨리 떨어져요');
        });
      });
      Array.from(document.querySelectorAll('#rateSeg button')).forEach(b => {
        b.addEventListener('click', () => {
          this.saveSettings({ musicRate: parseFloat(b.dataset.rate) });
          RG.app.toast('음악 속도 ' + b.textContent.trim() + ' · 연습할 때 느리게');
        });
      });
      Array.from(document.querySelectorAll('#otlSourceSeg button')).forEach(b => {
        b.addEventListener('click', () => {
          const mode = b.dataset.mode;
          const patch = { otlMode: mode };
          if (mode === 'vocal') patch.metronome = true;   // 보컬 온리는 메트로놈 기본 ON
          this.saveSettings(patch);
          RG.audio.setMetronome(this.settings.metronome);
          RG.app.toast(mode === 'vocal' ? '🎙️ 보컬 온리 · 메트로놈 자동 ON'
            : mode === 'inst' ? '🎹 인스트만 · 반주에 맞춰 직접 랩해 보세요'
              : '🎤 원곡 · 현호 님 목소리로 플레이');
          this.renderSongs();
        });
      });
      const metroBtn = $('#metroToggle');
      if (metroBtn) metroBtn.addEventListener('click', () => {
        this.saveSettings({ metronome: !this.settings.metronome });
        RG.audio.setMetronome(this.settings.metronome);
        RG.app.toast('🥁 메트로놈 ' + (this.settings.metronome ? 'ON · 132 BPM' : 'OFF'));
      });
      Array.from(document.querySelectorAll('#homeOffset button')).forEach(b => {
        b.addEventListener('click', () => {
          const d = parseInt(b.dataset.d, 10);
          const v = U.clamp(this.settings.offset + d, -200, 200);
          this.saveSettings({ offset: v });
        });
      });
      $('#sfxToggle').addEventListener('click', () => {
        this.saveSettings({ sfx: !this.settings.sfx });
      });
      $('#openStudio').addEventListener('click', () => this.show('studio'));
      $('#openStudio2').addEventListener('click', () => {
        this.show('studio');
        setTimeout(() => { try { document.getElementById('jsonFile').click(); } catch (e) { } }, 260);
      });
      $('#openHelp').addEventListener('click', () => {
        $('#helpModal').classList.add('show');
      });
      $('#helpClose').addEventListener('click', () => $('#helpModal').classList.remove('show'));
      $('#helpModal').addEventListener('click', e => {
        if (e.target.id === 'helpModal') e.target.classList.remove('show');
      });
      $('#btnResultStudio').addEventListener('click', () => this.show('studio'));
    },

    buildEq() {
      const eq = document.getElementById('eqBars');
      if (!eq || eq.children.length) return;
      for (let i = 0; i < 40; i++) {
        const b = document.createElement('i');
        b.style.height = (12 + Math.random() * 68) + '%';
        b.style.animationDelay = (-Math.random() * 1.1).toFixed(2) + 's';
        b.style.animationDuration = (0.8 + Math.random() * 0.9).toFixed(2) + 's';
        eq.appendChild(b);
      }
    },

    renderSongs() {
      const wrap = $('#songList');
      if (!wrap) return;
      wrap.innerHTML = '';
      RG.data.builtin().forEach(song => {
        let best = null;
        try { best = JSON.parse(localStorage.getItem('rg.best.' + song.id) || 'null'); } catch (e) { }
        const card = document.createElement('button');
        card.className = 'song-card' + (song.featured ? ' featured' : '');
        card.style.setProperty('--cover', song.cover);
        card.style.setProperty('--glow', song.glow);
        card.innerHTML =
          '<span class="round"></span>' +
          '<span class="art">' + song.emoji + '</span>' +
          '<span class="info">' +
          '<b>' + U.esc(song.title) + (song.featured ? ' <em class="tag-new">대표</em>' : '') + '</b>' +
          '<span class="sub">' +
          '<span class="chip ' + song.difficulty + '">' + song.diffLabel + '</span>' +
          '<small>' + (song.artist ? U.esc(song.artist) + ' · ' : '') + song.bpm + ' BPM · ' + song.notes.length + '노트 · ' + U.fmtTime(song.durationMs)
            + '</small>' +
          '</span></span>' +
          (best ? '<span class="best">BEST ' + best.rank + ' ' + Math.round(best.acc) + '%</span>' : '') +
          '<span class="go">▶</span>';
        card.addEventListener('click', () => this.playSong(song));
        wrap.appendChild(card);
      });
    },

    renderCustomSongs() {
      const wrap = $('#customList');
      if (!wrap) return;
      wrap.innerHTML = '';
      let lib = [];
      try { lib = JSON.parse(localStorage.getItem('rg.library.v1') || '[]'); } catch (e) { }
      if (!lib.length) {
        wrap.innerHTML = '<div class="empty" style="padding:8px 2px">아직 내가 만든 곡이 없어요. 스튜디오에서 음원과 가사를 넣어 첫 곡을 만들어 보세요.</div>';
        return;
      }
      lib.slice(0, 6).forEach(item => {
        const row = document.createElement('button');
        row.className = 'lib-row';
        row.style.width = '100%';
        row.innerHTML = '<div class="mini" style="background:linear-gradient(135deg,#7dd3fc,#a855f7);color:#080612;border:0">🎙️</div>' +
          '<div class="info"><b>' + U.esc(item.title) + '</b>' +
          '<small>' + item.notes.length + '노트 · ' + U.fmtTime(item.durationMs || 0) + '</small></div>' +
          '<div class="mini">▶</div>';
        row.addEventListener('click', () => RG.studio.playFromLibrary(item));
        wrap.appendChild(row);
      });
    },

    playSong(song) {
      RG.audio.ensure();
      RG.audio.resume();
      const opts = { speed: this.settings.musicRate || 1, noteSpeed: this.settings.noteSpeed || 1, offset: this.settings.offset };
      RG.audio.setMetronome(!!this.settings.metronome);
      if (!song.audioUrls && !song.audioUrl) {
        RG.game.start(song, opts);
        return;
      }
      let mode = this.settings.otlMode || 'original';
      // 드럼 비트 차트는 반주가 있어야 의미가 있어서 보컬 온리 선택이면 인스트로 대체
      if (song.id === 'otl-beat' && mode === 'vocal') mode = 'inst';
      const url = (song.audioUrls && song.audioUrls[mode]) || song.audioUrl;
      const cached = RG.audio.buffers[url];
      if (cached) { RG.game.start(song, Object.assign({ buffer: cached, audioMode: mode }, opts)); return; }
      if (this._loading) return;
      this._loading = true;
      const label = (SRC_LABEL[mode] || '').replace(/^\S+\s/, '');
      this.toast('🎧 ' + song.title + ' ' + label + ' 음원 불러오는 중… 0%');
      RG.audio.loadBuffer(url, p => {
        this.toast('🎧 ' + song.title + ' ' + label + ' 음원 불러오는 중… ' + Math.round(p * 100) + '%');
      }).then(buf => {
        this._loading = false;
        RG.game.start(song, Object.assign({ buffer: buf, audioMode: mode }, opts));
      }).catch(err => {
        this._loading = false;
        console.warn(err);
        this.toast('음원을 불러오지 못했어요 — 네트워크를 확인해 주세요');
      });
    },

    playCustom(song, buffer) {
      RG.audio.ensure();
      RG.audio.resume();
      if (!buffer && !(song.hasAudio)) this.toast('음원 없이 차트만 재생해요');
      RG.game.start(song, {
        speed: this.settings.musicRate || 1,
        noteSpeed: this.settings.noteSpeed || 1,
        offset: this.settings.offset,
        buffer: buffer, custom: true
      });
    },

    showResult(res) {
      this.lastResult = res;
      const s = res.song;
      $('#resultRank').textContent = res.rank;
      $('#resultTitle').textContent = s.title;
      $('#resultSub').textContent = s.artist + ' · ' + res.total + '노트';
      $('#resultScore').textContent = res.score.toLocaleString('en-US');
      $('#resultAcc').textContent = res.acc.toFixed(1) + '%';
      $('#resultCombo').textContent = res.maxCombo;
      $('#resultGrade').textContent = res.rank + ' 랭크';
      const msg = {
        S: '완벽한 플로우! 무대를 찢었어요 🔥',
        A: '박자감 최고! 거의 다 왔어요 ✨',
        B: '좋아요, 조금만 더 붙여 봐요 💪',
        C: '가사 따라가는 중! 다시 도전 🎤',
        D: '일단 완주! 다음엔 더 잘할 수 있어요'
      }[res.rank] || '';
      $('#resultMsg').textContent = msg;

      const counts = res.counts;
      const total = Math.max(1, res.total);
      [['perfect', counts.perfect], ['great', counts.great], ['good', counts.good], ['miss', counts.miss]].forEach(([k, v]) => {
        $('#cnt-' + k).textContent = v;
        const bar = $('#bar-' + k);
        bar.style.width = '0%';
        setTimeout(() => { bar.style.width = (v / total * 100).toFixed(1) + '%'; }, 60);
      });
      this.show('result');
    },

    toast(msg) {
      const t = $('#toast');
      if (!t) return;
      t.textContent = msg;
      t.classList.add('show');
      clearTimeout(t._t);
      t._t = setTimeout(() => t.classList.remove('show'), 2400);
    }
  };

  window.addEventListener('load', () => {
    try { App.init(); }
    catch (err) {
      console.error(err);
      const t = document.getElementById('toast');
      if (t) { t.textContent = '앱 초기화 오류: ' + err.message; t.classList.add('show'); }
    }
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('./sw.js').catch(() => { });
    }
  });
})();
