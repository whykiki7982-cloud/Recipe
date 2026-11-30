/* ============================================================
   RAP SYNC — studio.js
   음원 업로드 · 가사 음절 분리 · 온셋(어택) 자동 추출 ·
   탭 싱크 · 미세 조정 · JSON 내보내기/불러오기 · 라이브러리
   ============================================================ */
(function () {
  const RG = (window.RG = window.RG || {});
  const U = RG.util;
  const $ = s => document.querySelector(s);
  const LANE_COLORS = ['#38bdf8', '#a855f7', '#f472b6', '#34d399'];

  const S = RG.studio = {
    buffer: null,
    fileBlob: null,
    fileName: '',
    durationMs: 0,
    lines: [],
    notes: [],
    title: '',
    artist: '',
    bpm: 0,
    offsetMs: 0,
    selected: -1,
    history: [],
    tap: { on: false, times: [], index: 0, src: null, startCtx: 0 },
    play: { on: false, src: null, startCtx: 0, offsetMs: 0 },
    raf: 0,
    songId: null,
    els: {},

    init() {
      const E = this.els = {
        title: $('#stTitle'), artist: $('#stArtist'), bpm: $('#stBpm'),
        file: $('#stAudio'), drop: $('#dropZone'), meta: $('#audioMeta'),
        wave: $('#waveCanvas'), lyrics: $('#stLyrics'), syl: $('#sylPreview'),
        analyze: $('#btnAnalyze'), analyzeInfo: $('#analyzeInfo'),
        tapBtn: $('#btnTapMode'), tapPanel: $('#tapPanel'), tapNow: $('#tapNowSyl'),
        tapIdx: $('#tapIdx'), tapBig: $('#tapBigBtn'), tapUndo: $('#btnTapUndo'),
        tapStart: $('#btnTapStart'), tapClose: $('#btnTapClose'),
        editor: $('#editorCard'), roll: $('#rollCanvas'), list: $('#noteList'),
        selInfo: $('#selInfo'),
        play: $('#btnPlayCustom'), exportBtn: $('#btnExport'), copyBtn: $('#btnCopyJson'),
        importBtn: $('#btnImportJson'), jsonFile: $('#jsonFile'), jsonArea: $('#jsonArea'),
        loadPaste: $('#btnLoadPasted'), lib: $('#libList'), back: $('#studioBack'),
        clear: $('#btnStudioClear')
      };

      E.file.addEventListener('change', e => {
        const f = e.target.files && e.target.files[0];
        if (f) this.loadFile(f);
        e.target.value = '';
      });
      ['dragenter', 'dragover'].forEach(ev => E.drop.addEventListener(ev, e => {
        e.preventDefault(); E.drop.classList.add('drag');
      }));
      ['dragleave', 'drop'].forEach(ev => E.drop.addEventListener(ev, e => {
        e.preventDefault(); E.drop.classList.remove('drag');
      }));
      E.drop.addEventListener('drop', e => {
        const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
        if (f) this.loadFile(f);
      });
      E.lyrics.addEventListener('input', () => this.parseLyricPreview());
      E.analyze.addEventListener('click', () => this.analyze());
      E.tapBtn.addEventListener('click', () => this.toggleTap());
      E.tapStart.addEventListener('click', () => this.startTap());
      E.tapBig.addEventListener('click', () => this.tapOnce());
      E.tapUndo.addEventListener('click', () => this.tapUndo());
      E.tapClose.addEventListener('click', () => this.stopTap(true));
      E.play.addEventListener('click', () => this.playCustom());
      E.exportBtn.addEventListener('click', () => this.exportJson());
      E.copyBtn.addEventListener('click', () => this.copyJson());
      E.importBtn.addEventListener('click', () => E.jsonFile.click());
      E.jsonFile.addEventListener('change', e => {
        const f = e.target.files && e.target.files[0];
        if (!f) return;
        const r = new FileReader();
        r.onload = () => { try { this.importJson(r.result, f.name); } catch (err) { RG.app.toast('JSON을 읽을 수 없어요: ' + err.message); } };
        r.readAsText(f);
        e.target.value = '';
      });
      E.loadPaste.addEventListener('click', () => {
        try { this.importJson(E.jsonArea.value, '붙여넣은 JSON'); }
        catch (err) { RG.app.toast('JSON 오류: ' + err.message); }
      });
      E.title.addEventListener('input', () => { this.title = E.title.value; if (this.fileBlob) { } });
      E.artist.addEventListener('input', () => { this.artist = E.artist.value; });
      E.preview = $('#btnPreview');
      E.preview.addEventListener('click', () => {
        if (this.play.on) this.stopPlay(); else this.previewPlay();
      });
      E.bpm.addEventListener('input', () => { this.bpm = parseFloat(E.bpm.value) || 0; });
      E.back.addEventListener('click', () => { this.stopAll(); RG.app.show('home'); });
      E.roll.addEventListener('click', e => this.rollClickHandler(e));
      E.clear.addEventListener('click', () => this.reset(true));
      E.wave.addEventListener('click', e => {
        if (!this.buffer) return;
        const r = E.wave.getBoundingClientRect();
        const p = U.clamp((e.clientX - r.left) / r.width, 0, 1);
        this.stopPlay();
        this.seekTo = p * this.durationMs;
        this.drawWave();
        this.drawRoll();
      });

      // 미세 조정 버튼
      const bar = $('#editorBar');
      Array.from(bar.querySelectorAll('button')).forEach(b => {
        b.addEventListener('click', () => {
          const op = b.dataset.op;
          const d = parseInt(b.dataset.d || '0', 10);
          this.edit(op, d);
        });
      });

      document.addEventListener('keydown', e => {
        if (!$('#scr-studio').classList.contains('show')) return;
        if (e.code === 'Space') {
          e.preventDefault();
          if (this.tap.on) this.tapOnce();
          else if (this.play.on) this.stopPlay();
          else this.previewPlay();
        }
        if (this.tap.on && e.code === 'Backspace') { e.preventDefault(); this.tapUndo(); }
      });

      this.canvasLoop();
      this.renderLibrary();
    },

    /* ---------- 열기/초기화 ---------- */
    open() {
      this.renderLibrary();
      setTimeout(() => { this.drawWave(); this.drawRoll(); }, 30);
    },

    reset(ask) {
      if (ask && (this.notes.length || this.buffer)) {
        if (!confirm('스튜디오의 곡과 음원을 모두 지울까요? (라이브러리에 저장한 곡은 남아 있어요)')) return;
      }
      this.stopAll();
      this.buffer = null; this.fileBlob = null; this.fileName = '';
      this.durationMs = 0; this.lines = []; this.notes = []; this.selected = -1;
      this.title = ''; this.artist = ''; this.bpm = 0; this.offsetMs = 0;
      this.songId = null; this.history = [];
      this.els.title.value = ''; this.els.artist.value = ''; this.els.bpm.value = '';
      this.els.lyrics.value = '';
      this.els.meta.innerHTML = '';
      this.els.syl.innerHTML = '';
      this.els.analyzeInfo.textContent = '';
      this.els.list.innerHTML = '';
      this.els.jsonArea.value = '';
      this.els.editor.style.display = 'none';
      this.els.tapPanel.hidden = true;
      this.drawWave(); this.drawRoll();
      this.updateButtons();
    },

    /* ---------- 음원 ---------- */
    async loadFile(file) {
      try {
        if (!/^audio\//.test(file.type) && !/\.(wav|mp3|m4a|ogg|aac|flac|webm)$/i.test(file.name)) {
          RG.app.toast('음원 파일(WAV·MP3·M4A)을 올려 주세요');
          return;
        }
        const ab = await file.arrayBuffer();
        RG.audio.ensure();
        const ctx = RG.audio.ctx;
        const buf = await new Promise((res, rej) => {
          const p = ctx.decodeAudioData(ab.slice(0), res, rej);
          if (p && p.then) p.then(res, rej);
        });
        this.buffer = buf;
        this.fileBlob = file;
        this.fileName = file.name;
        this.durationMs = Math.round(buf.duration * 1000);
        if (!this.title) {
          this.title = file.name.replace(/\.[^.]+$/, '');
          this.els.title.value = this.title;
        }
        if (!this.songId) this.songId = 'c' + Date.now().toString(36) + Math.floor(Math.random() * 1000);
        const bpm = this.estimateBpm(buf);
        if (bpm && !this.bpm) {
          this.bpm = bpm;
          this.els.bpm.value = bpm;
        }
        this.els.meta.innerHTML =
          '<span class="chip">🖥 ' + U.esc(file.name) + '</span>' +
          '<span class="chip">' + U.fmtTime(this.durationMs) + '</span>' +
          '<span class="chip">' + (buf.sampleRate / 1000).toFixed(1) + 'kHz</span>' +
          (bpm ? '<span class="chip normal">추정 ' + bpm + ' BPM</span>' : '');
        this.els.analyzeInfo.textContent = '음원을 읽었어요. 가사를 붙여넣고 「자동 싱크 분석」을 눌러 보세요.';
        this.drawWave();
        this.updateButtons();
      } catch (err) {
        console.error(err);
        RG.app.toast('음원을 해석하지 못했어요. 다른 파일로 시도해 주세요.');
      }
    },

    estimateBpm(buffer) {
      try {
        const onsets = this.detectOnsets(buffer);
        if (onsets.length < 8) return 0;
        const iv = [];
        for (let i = 1; i < onsets.length; i++) {
          const d = onsets[i] - onsets[i - 1];
          if (d > 180 && d < 1200) iv.push(d);
        }
        if (iv.length < 6) return 0;
        iv.sort((a, b) => a - b);
        const med = iv[Math.floor(iv.length / 2)];
        let bpm = 60000 / med;
        while (bpm < 70) bpm *= 2;
        while (bpm > 180) bpm /= 2;
        return Math.round(bpm);
      } catch (e) { return 0; }
    },

    detectOnsets(buffer) {
      const sr = buffer.sampleRate;
      const ch0 = buffer.getChannelData(0);
      const ch1 = buffer.numberOfChannels > 1 ? buffer.getChannelData(1) : null;
      const hop = Math.max(128, Math.round(sr * 0.01));
      const frames = Math.floor(ch0.length / hop);
      const energy = new Float32Array(frames);
      for (let f = 0; f < frames; f++) {
        let sum = 0;
        const st = f * hop;
        for (let i = st; i < st + hop; i += 2) {
          const v = ch1 ? (ch0[i] + ch1[i]) * 0.5 : ch0[i];
          sum += v * v;
        }
        energy[f] = Math.sqrt(sum / Math.max(1, hop / 2));
      }
      const sm = new Float32Array(frames);
      for (let f = 0; f < frames; f++) {
        let s = 0, c = 0;
        for (let k = -2; k <= 2; k++) { const j = f + k; if (j >= 0 && j < frames) { s += energy[j]; c++; } }
        sm[f] = s / c;
      }
      const flux = new Float32Array(frames);
      for (let f = 1; f < frames; f++) flux[f] = Math.max(0, sm[f] - sm[f - 1] * 0.98);
      const means = new Float32Array(frames);
      const win = 45;
      let acc = 0;
      for (let f = 0; f < frames; f++) {
        acc += flux[f];
        if (f - win * 2 - 1 >= 0) acc -= flux[f - win * 2 - 1];
        const c = Math.min(f + 1, win * 2 + 1);
        means[f] = acc / c;
      }
      const onsets = [];
      let last = -1e9;
      for (let f = 2; f < frames - 1; f++) {
        const th = means[f] * 1.45 + 0.0035;
        if (flux[f] > th && flux[f] >= flux[f - 1] && flux[f] >= flux[f + 1]) {
          const t = (f * hop / sr) * 1000;
          if (t - last > 75) { onsets.push(t); last = t; }
        }
      }
      return onsets;
    },

    /* ---------- 가사 ---------- */
    parseLyricPreview() {
      this.lines = RG.data.parseLyrics(this.els.lyrics.value);
      const el = this.els.syl;
      el.innerHTML = '';
      let total = 0;
      this.lines.forEach((line, i) => {
        total += line.sylls.length;
        const d = document.createElement('span');
        d.innerHTML = '<em>' + (i + 1) + '</em>' + U.esc(line.sylls.map(s => s.ch).join(''));
        el.appendChild(d);
      });
      this.els.analyzeInfo.textContent = this.lines.length
        ? this.lines.length + '줄 · 음절 ' + total + '개'
        : '';
      this.updateButtons();
    },

    analyze() {
      this.lines = RG.data.parseLyrics(this.els.lyrics.value);
      if (!this.buffer) { RG.app.toast('먼저 음원 파일을 올려 주세요'); return; }
      if (!this.lines.length) { RG.app.toast('가사를 붙여넣어 주세요'); return; }
      const total = this.lines.reduce((a, l) => a + l.sylls.length, 0);
      this.els.analyzeInfo.textContent = '어택(온셋) 분석 중…';
      setTimeout(() => {
        const onsets = this.detectOnsets(this.buffer);
        const times = this.alignTimes(total, onsets);
        const notes = RG.data.buildCustomNotes(this.lines, times, 'normal');
        this.notes = notes;
        this.ensureUniqueIds();
        this.selected = -1;
        this.history = [];
        const avgGap = times.length > 1 ? (times[times.length - 1] - times[0]) / (times.length - 1) : 0;
        this.els.analyzeInfo.innerHTML =
          '검출된 어택 <b style="color:#bfe9ff">' + onsets.length + '개</b> · 음절 <b style="color:#bfe9ff">' + total + '개</b> · 평균 간격 ' + Math.round(avgGap) + 'ms<br>' +
          '<span style="color:#8f9ab8">초안을 만들었어요. 아래 피아노롤에서 노트를 고르고 ±10ms로 다듬거나, 「탭으로 싱크」로 정확히 다시 잡을 수 있어요.</span>';
        this.els.editor.style.display = '';
        this.renderNoteList();
        this.drawRoll();
        this.updateButtons();
        setTimeout(() => { try { this.els.editor.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { } }, 160);
        RG.app.toast('자동 싱크 초안 완성 · 노트 ' + notes.length + '개');
      }, 40);
    },

    alignTimes(total, onsets) {
      const out = [];
      if (!total) return out;
      const usable = onsets.filter(t => t > 80);
      if (usable.length >= total) {
        for (let i = 0; i < total; i++) {
          const idx = Math.round((i * (usable.length - 1)) / Math.max(1, total - 1));
          out.push(usable[idx]);
        }
      } else if (usable.length > 1) {
        // 검출된 어택 사이를 균등 분배
        const first = usable[0], last = usable[usable.length - 1];
        for (let i = 0; i < total; i++) {
          out.push(first + ((last - first) * i) / Math.max(1, total - 1));
        }
      } else {
        const dur = this.durationMs || 30000;
        for (let i = 0; i < total; i++) out.push(1200 + (i * (dur - 2500)) / Math.max(1, total - 1));
      }
      // 최소 간격 보정
      for (let i = 1; i < out.length; i++) {
        if (out[i] < out[i - 1] + 55) out[i] = out[i - 1] + 55;
      }
      return out;
    },

    /* ---------- 탭 싱크 ---------- */
    toggleTap() {
      if (this.tap.on) { this.stopTap(true); return; }
      this.lines = RG.data.parseLyrics(this.els.lyrics.value);
      if (!this.lines.length) { RG.app.toast('먼저 가사를 붙여넣어 주세요'); return; }
      if (!this.buffer) { RG.app.toast('탭 싱크에는 음원 파일이 필요해요'); return; }
      this.els.tapPanel.hidden = false;
      this.stopPlay();
      const total = this.lines.reduce((a, l) => a + l.sylls.length, 0);
      this.els.tapNow.textContent = '준비';
      this.els.tapIdx.textContent = '0 / ' + total;
      this.els.tapPanel.scrollIntoView({ behavior: 'smooth', block: 'center' });
    },

    startTap() {
      this.lines = RG.data.parseLyrics(this.els.lyrics.value);
      const total = this.tapTotal();
      if (!total) { RG.app.toast('가사를 붙여넣어 주세요'); return; }
      if (!this.buffer) { RG.app.toast('음원이 필요해요'); return; }
      this.stopAll();
      RG.audio.ensure(); RG.audio.resume();
      const ctx = RG.audio.ctx;
      const src = ctx.createBufferSource();
      src.buffer = this.buffer;
      src.connect(RG.audio.music);
      const start = ctx.currentTime + 0.35;
      src.start(start);
      this.tap = { on: true, times: [], index: 0, src, startCtx: start };
      this.els.tapPanel.hidden = false;
      this.updateTapUi();
      RG.app.toast('음원이 시작돼요 · 첫 음절부터 박자에 맞춰 눌러 주세요');
    },

    tapTotal() {
      return this.lines.reduce((a, l) => a + l.sylls.length, 0);
    },

    tapSyllableAt(index) {
      let k = 0;
      for (const line of this.lines) {
        for (const s of line.sylls) {
          if (k === index) return { ch: s.ch, line };
          k++;
        }
      }
      return null;
    },

    tapOnce() {
      if (!this.tap.on) return;
      const t = (RG.audio.ctx.currentTime - this.tap.startCtx) * 1000;
      if (t < 0) return;
      this.tap.times.push(t);
      this.tap.index++;
      if (this.tap.index >= this.tapTotal()) {
        this.finishTap();
      } else {
        this.updateTapUi();
        RG.audio.tick();
      }
    },

    tapUndo() {
      if (!this.tap.on && !this.tap.times.length) return;
      if (this.tap.times.length) this.tap.times.pop();
      this.tap.index = Math.max(0, this.tap.times.length);
      this.updateTapUi();
    },

    updateTapUi() {
      const cur = this.tapSyllableAt(this.tap.index);
      this.els.tapNow.textContent = cur ? cur.ch : '끝!';
      this.els.tapIdx.textContent = this.tap.index + ' / ' + this.tapTotal();
      if (cur && cur.line) {
        const el = $('#tapLine');
        if (el) el.textContent = cur.line.text;
      }
    },

    finishTap() {
      this.stopTap(false);
      const total = this.tapTotal();
      const times = this.tap.times.slice();
      // 너무 짧은 간격 보정
      for (let i = 1; i < times.length; i++) if (times[i] < times[i - 1] + 55) times[i] = times[i - 1] + 55;
      const notes = RG.data.buildCustomNotes(this.lines, times, 'normal');
      this.notes = notes;
      this.ensureUniqueIds();
      this.selected = -1;
      this.history = [];
      this.els.editor.style.display = '';
      this.els.analyzeInfo.innerHTML =
        '탭으로 <b style="color:#bfe9ff">' + notes.length + '개 음절</b>을 잡았어요. 피아노롤에서 확인하고 필요한 곳만 ±10ms로 다듬어 보세요.';
      this.renderNoteList();
      this.drawRoll();
      this.updateButtons();
      RG.app.toast('탭 싱크 완료 · 노트 ' + notes.length + '개');
    },

    stopTap(silence) {
      if (this.tap.src) { try { this.tap.src.stop(); } catch (e) { } try { this.tap.src.disconnect(); } catch (e) { } }
      this.tap.on = false;
      this.tap.src = null;
      if (silence) RG.app.toast('탭 싱크를 멈췄어요');
    },

    /* ---------- 미리듣기 ---------- */
    previewPlay() {
      if (!this.buffer) { RG.app.toast('음원을 먼저 올려 주세요'); return; }
      if (this.play.on) { this.stopPlay(); return; }
      RG.audio.ensure(); RG.audio.resume();
      const ctx = RG.audio.ctx;
      const src = ctx.createBufferSource();
      src.buffer = this.buffer;
      src.connect(RG.audio.music);
      const start = ctx.currentTime + 0.08;
      src.start(start, this.play.offsetMs / 1000);
      this.play.on = true;
      this.play.src = src;
      this.play.startCtx = start;
      this.play.offsetMs = U.clamp(this.play.offsetMs, 0, Math.max(0, this.durationMs - 300));
      src.onended = () => { if (this.play.src === src) { this.play.on = false; this.play.src = null; this.play.offsetMs = 0; if (this.els.preview) this.els.preview.textContent = '▶ 미리듣기'; } };
      if (this.els.preview) this.els.preview.textContent = '■ 멈춤';
      this.drawRoll();
    },

    stopPlay() {
      const at = this.currentPlayMs();
      if (this.play.src) { try { this.play.src.stop(); } catch (e) { } try { this.play.src.disconnect(); } catch (e) { } }
      this.play.on = false;
      this.play.src = null;
      this.play.offsetMs = U.clamp(at, 0, this.durationMs || at);
      if (this.els.preview) this.els.preview.textContent = '▶ 미리듣기';
      this.drawWave();
      this.drawRoll();
    },

    currentPlayMs() {
      if (this.play.on && RG.audio.ctx) {
        return this.play.offsetMs + (RG.audio.ctx.currentTime - this.play.startCtx) * 1000;
      }
      return this.play.offsetMs;
    },

    stopAll() {
      this.stopTap(false);
      this.stopPlay();
    },

    /* ---------- 그리기 ---------- */
    fitCanvas(cv) {
      const dpr = Math.min(2.5, window.devicePixelRatio || 1);
      const w = cv.clientWidth || 300;
      const h = parseInt(cv.dataset.h || '64', 10);
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      cv.style.height = h + 'px';
      const ctx = cv.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return { ctx, w, h };
    },

    drawWave() {
      const cv = this.els.wave;
      if (!cv) return;
      const { ctx, w, h } = this.fitCanvas(cv);
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = 'rgba(56,189,248,.06)';
      ctx.fillRect(0, 0, w, h);
      // 격자
      ctx.strokeStyle = 'rgba(255,255,255,.06)';
      ctx.lineWidth = 1;
      for (let i = 1; i < 4; i++) {
        ctx.beginPath(); ctx.moveTo(0, (h * i) / 4); ctx.lineTo(w, (h * i) / 4); ctx.stroke();
      }
      if (!this.buffer) {
        ctx.fillStyle = 'rgba(154,163,189,.55)';
        ctx.font = '11px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('음원을 올리면 파형이 여기에 표시돼요', w / 2, h / 2 + 4);
        return;
      }
      const buf = this.buffer;
      const data = buf.getChannelData(0);
      const dur = buf.duration;
      const step = Math.max(1, Math.floor(data.length / w));
      const mid = h / 2;
      ctx.beginPath();
      for (let x = 0; x < w; x++) {
        let min = 1, max = -1;
        const st = Math.floor((x / w) * data.length);
        for (let i = st; i < st + step && i < data.length; i += 4) {
          const v = data[i];
          if (v < min) min = v;
          if (v > max) max = v;
        }
        const y1 = mid - max * (h * 0.42);
        const y2 = mid - min * (h * 0.42);
        ctx.moveTo(x, y1);
        ctx.lineTo(x, Math.max(y1 + 0.6, y2));
      }
      const grad = ctx.createLinearGradient(0, 0, w, 0);
      grad.addColorStop(0, '#38bdf8'); grad.addColorStop(0.55, '#a855f7'); grad.addColorStop(1, '#f472b6');
      ctx.strokeStyle = grad;
      ctx.globalAlpha = 0.9;
      ctx.stroke();
      ctx.globalAlpha = 1;

      // 노트 위치 표시
      const total = this.durationMs || (dur * 1000);
      if (this.notes.length) {
        ctx.fillStyle = 'rgba(255,255,255,.55)';
        this.notes.forEach(n => {
          const x = (n.timeMs / total) * w;
          ctx.fillRect(x, 0, 1, 4);
        });
      }
      // 재생 커서
      if (this.play.on) {
        const x = (this.currentPlayMs() / total) * w;
        ctx.fillStyle = '#7ee8ff';
        ctx.fillRect(x, 0, 2, h);
      }
      // 시간 눈금
      ctx.fillStyle = 'rgba(200,210,235,.6)';
      ctx.font = '9.5px system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(U.fmtTime(0), 4, h - 4);
      ctx.textAlign = 'right';
      ctx.fillText(U.fmtTime(total), w - 4, h - 4);
    },

    drawRoll() {
      const cv = this.els.roll;
      if (!cv) return;
      const { ctx, w, h } = this.fitCanvas(cv);
      ctx.clearRect(0, 0, w, h);
      const total = this.durationMs || 1000;
      const padL = 4, padR = 4;
      const laneH = (h - 14) / 4;
      // 레인 배경
      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = i % 2 ? 'rgba(255,255,255,.022)' : 'rgba(255,255,255,.045)';
        ctx.fillRect(0, 14 + i * laneH, w, laneH);
        ctx.fillStyle = LANE_COLORS[i];
        ctx.globalAlpha = 0.5;
        ctx.fillRect(0, 14 + i * laneH + laneH - 1, w, 1);
        ctx.globalAlpha = 1;
      }
      // 시간 격자
      const gridMs = total > 90000 ? 10000 : total > 40000 ? 5000 : 2000;
      ctx.strokeStyle = 'rgba(255,255,255,.07)';
      for (let t = 0; t <= total; t += gridMs) {
        const x = padL + (t / total) * (w - padL - padR);
        ctx.beginPath(); ctx.moveTo(x, 14); ctx.lineTo(x, h); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(200,210,235,.55)';
      ctx.font = '9px system-ui, sans-serif';
      ctx.textAlign = 'left';
      for (let t = 0; t <= total; t += gridMs * 2) {
        const x = padL + (t / total) * (w - padL - padR);
        ctx.fillText((t / 1000).toFixed(0) + 's', x + 2, 9);
      }
      // 노트
      const nw = Math.max(3, Math.min(9, w / Math.max(1, this.notes.length) * 0.7));
      this.notes.forEach((n, i) => {
        const x = padL + (n.timeMs / total) * (w - padL - padR);
        const y = 14 + n.lane * laneH + 2;
        ctx.fillStyle = LANE_COLORS[n.lane];
        ctx.globalAlpha = i === this.selected ? 1 : 0.78;
        ctx.fillRect(x, y, nw, laneH - 4);
        if (i === this.selected) {
          ctx.strokeStyle = '#fff';
          ctx.lineWidth = 1.4;
          ctx.strokeRect(x - 1, y - 1, nw + 2, laneH - 2);
        }
      });
      ctx.globalAlpha = 1;
      // 재생 커서
      if (this.play.on) {
        const x = padL + (U.clamp(this.currentPlayMs(), 0, total) / total) * (w - padL - padR);
        ctx.fillStyle = '#7ee8ff';
        ctx.fillRect(x, 0, 1.6, h);
      }
      if (!this.notes.length) {
        ctx.fillStyle = 'rgba(154,163,189,.55)';
        ctx.font = '11px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('자동 분석이나 탭 싱크를 하면 노트가 여기에 그려져요', w / 2, h / 2 + 4);
      }
    },

    canvasLoop() {
      const step = () => {
        if ($('#scr-studio').classList.contains('show')) {
          if (this.play.on) { this.drawWave(); this.drawRoll(); }
        }
        requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    },

    /* ---------- 노트 편집 ---------- */
    ensureIds() {
      let uid = 1;
      this.notes.forEach(n => { if (n.nid == null) n.nid = 'n' + (uid++); });
    },

    ensureUniqueIds() {
      let k = 0;
      this.notes.forEach(n => { n.nid = 'n' + (k++); });
    },

    pushHistory() {
      this.ensureIds();
      this.history.push({
        sel: this.selected >= 0 && this.notes[this.selected] ? this.notes[this.selected].nid : null,
        map: this.notes.map(n => [n.nid, n.timeMs, n.lane])
      });
      if (this.history.length > 40) this.history.shift();
    },

    selectNote(i) {
      this.selected = i;
      this.renderNoteList();
      this.drawRoll();
      const n = this.notes[i];
      if (n) {
        this.els.selInfo.textContent = '선택: 「' + n.syllable + '」 ' + U.fmtTimeMs(n.timeMs) + ' · ' + (n.lane + 1) + '번 레인';
      } else {
        this.els.selInfo.textContent = '노트를 선택하면 미세 조정할 수 있어요';
      }
    },

    edit(op, d) {
      if (!this.notes.length) return;
      this.ensureIds();
      const i = this.selected;
      const target = i >= 0 ? this.notes[i] : null;

      if (op === 'undo') {
        const snap = this.history.pop();
        if (!snap) { RG.app.toast('되돌릴 작업이 없어요'); return; }
        const byId = {};
        snap.map.forEach(m => { byId[m[0]] = m; });
        this.notes.forEach(n => {
          const m = byId[n.nid];
          if (m) { n.timeMs = m[1]; n.lane = m[2]; }
        });
        this.notes.sort((a, b) => a.timeMs - b.timeMs);
        this.selected = snap.sel ? this.notes.findIndex(n => n.nid === snap.sel) : -1;
        this.refreshEditor();
        return;
      }

      this.pushHistory();
      let changed = false;
      if (op === 'nudge' && target) {
        target.timeMs = Math.max(0, target.timeMs + d);
        changed = true;
      } else if (op === 'line' && target) {
        const li = target.lineIndex;
        this.notes.forEach(n => { if (n.lineIndex === li) n.timeMs = Math.max(0, n.timeMs + d); });
        changed = true;
      } else if (op === 'all') {
        this.notes.forEach(n => { n.timeMs = Math.max(0, n.timeMs + d); });
        changed = true;
      } else if (op === 'lane' && target) {
        target.lane = U.clamp(target.lane + d, 0, 3);
        changed = true;
      } else if (op === 'del' && target) {
        this.notes = this.notes.filter(n => n !== target);
        this.selected = -1;
        changed = true;
      }
      if (!changed) { this.history.pop(); return; }
      const keepNid = target ? target.nid : null;
      this.notes.sort((a, b) => a.timeMs - b.timeMs);
      if (keepNid) this.selected = this.notes.findIndex(n => n.nid === keepNid);
      this.refreshEditor();
    },

    refreshEditor() {
      const n = this.selected >= 0 ? this.notes[this.selected] : null;
      if (n) {
        this.els.selInfo.textContent = '선택: 「' + n.syllable + '」 ' + U.fmtTimeMs(n.timeMs) + ' · ' + (n.lane + 1) + '번 레인';
      } else {
        this.els.selInfo.textContent = '피아노롤이나 목록에서 노트를 선택하면 미세 조정할 수 있어요';
      }
      this.renderNoteList();
      this.drawRoll();
    },

    renderNoteList() {
      const el = this.els.list;
      el.innerHTML = '';
      if (!this.notes.length) {
        el.innerHTML = '<div class="empty">아직 노트가 없어요</div>';
        return;
      }
      const max = 400;
      this.notes.slice(0, max).forEach((n, i) => {
        const row = document.createElement('div');
        row.className = 'note-item' + (i === this.selected ? ' sel' : '');
        row.innerHTML = '<b style="color:' + LANE_COLORS[n.lane] + '">' + U.esc(n.syllable) + '</b>' +
          '<span class="t">' + U.fmtTimeMs(n.timeMs) + '</span>' +
          '<span class="ln">L' + (n.lane + 1) + '</span>' +
          '<span class="li">' + (n.lineIndex + 1) + '줄</span>';
        row.addEventListener('click', () => this.selectNote(i));
        el.appendChild(row);
      });
      if (this.notes.length > max) {
        const d = document.createElement('div');
        d.className = 'empty';
        d.textContent = '… 외 ' + (this.notes.length - max) + '개 (전체는 JSON으로 확인)';
        el.appendChild(d);
      }
    },

    rollClickHandler(e) {
      const cv = this.els.roll;
      const r = cv.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      const total = this.durationMs || 1000;
      const laneH = (parseInt(cv.dataset.h, 10) - 14) / 4;
      const lane = U.clamp(Math.floor((y - 14) / laneH), 0, 3);
      const t = ((x - 4) / (r.width - 8)) * total;
      let best = -1, bd = 1e9;
      this.notes.forEach((n, i) => {
        if (n.lane !== lane) return;
        const d = Math.abs(n.timeMs - t);
        if (d < bd) { bd = d; best = i; }
      });
      if (best >= 0 && bd < total * 0.05) this.selectNote(best);
    },

    /* ---------- 곡 구성/저장/플레이 ---------- */
    buildSong() {
      const notes = this.notes.map(n => ({
        timeMs: Math.round(n.timeMs),
        lane: n.lane,
        syllable: n.syllable,
        lineIndex: n.lineIndex,
        indexInLine: n.indexInLine
      })).sort((a, b) => a.timeMs - b.timeMs);
      const lyrics = this.lines.map(l => l.text);
      const lines = RG.data.buildLines(lyrics, notes);
      const last = notes.length ? notes[notes.length - 1].timeMs : 0;
      const dur = Math.max(last + 2000, this.durationMs ? this.durationMs + 400 : 0);
      return {
        id: this.songId || ('custom-' + Date.now()),
        title: this.title || '내 랩',
        artist: this.artist || '나',
        emoji: '🎙️',
        tagline: '내가 만든 곡',
        bpm: this.bpm || 0,
        difficulty: 'custom',
        diffLabel: '커스텀',
        offsetMs: this.offsetMs || 0,
        durationMs: Math.round(dur),
        introMs: 0,
        notes,
        lines,
        builtin: false,
        style: 'custom',
        cover: 'linear-gradient(135deg,#7dd3fc,#a855f7)',
        glow: 'rgba(168,85,247,.3)',
        hasAudio: !!this.buffer
      };
    },

    playCustom() {
      if (!this.notes.length) { RG.app.toast('먼저 자동 분석이나 탭 싱크로 노트를 만들어 주세요'); return; }
      const song = this.buildSong();
      this.saveToLibrary(song).then(() => {
        this.stopAll();
        RG.app.playCustom(song, this.buffer);
      }).catch(() => {
        this.stopAll();
        RG.app.playCustom(song, this.buffer);
      });
    },

    saveToLibrary(song) {
      song = song || this.buildSong();
      const meta = {
        id: song.id, title: song.title, artist: song.artist, bpm: song.bpm,
        durationMs: song.durationMs, notes: song.notes, lyrics: (this.lines || []).map(l => l.text),
        offsetMs: song.offsetMs, createdAt: Date.now(), hasAudio: !!this.buffer
      };
      try {
        const lib = JSON.parse(localStorage.getItem('rg.library.v1') || '[]').filter(x => x.id !== meta.id);
        lib.unshift(meta);
        localStorage.setItem('rg.library.v1', JSON.stringify(lib.slice(0, 24)));
      } catch (e) {
        return Promise.reject(e);
      }
      if (this.buffer && this.fileBlob) {
        return idbPut('audio:' + song.id, this.fileBlob).catch(() => { });
      }
      return Promise.resolve();
    },

    exportJson() {
      if (!this.notes.length) { RG.app.toast('노트가 없어요'); return; }
      const song = this.buildSong();
      const data = {
        title: song.title,
        artist: song.artist,
        bpm: this.bpm || null,
        offsetMs: this.offsetMs || 0,
        durationMs: song.durationMs,
        lyrics: this.lines.map(l => l.text),
        notes: song.notes.map(n => ({
          timeMs: n.timeMs, lane: n.lane, syllable: n.syllable,
          lineIndex: n.lineIndex, indexInLine: n.indexInLine
        }))
      };
      const txt = JSON.stringify(data, null, 2);
      const blob = new Blob([txt], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = (song.title || 'rap-sync').replace(/[\\/:*?"<>|]/g, '_') + '.json';
      document.body.appendChild(a);
      a.click();
      setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1200);
      RG.app.toast('JSON을 저장했어요 · 현호 님 곡도 이 형식이면 바로 재생됩니다');
    },

    async copyJson() {
      if (!this.notes.length) { RG.app.toast('노트가 없어요'); return; }
      const song = this.buildSong();
      const data = {
        title: song.title, artist: song.artist, bpm: this.bpm || null,
        offsetMs: this.offsetMs || 0, durationMs: song.durationMs,
        lyrics: this.lines.map(l => l.text),
        notes: song.notes
      };
      const txt = JSON.stringify(data, null, 2);
      try {
        await navigator.clipboard.writeText(txt);
        RG.app.toast('JSON을 복사했어요');
      } catch (e) {
        this.els.jsonArea.value = txt;
        this.els.jsonArea.select();
        RG.app.toast('아래 칸에 JSON을 넣어 두었어요');
      }
    },

    importJson(text, name) {
      const obj = JSON.parse(text);
      if (!obj || !Array.isArray(obj.notes) || !obj.notes.length) throw new Error('notes 배열이 없어요');
      const notes = obj.notes.map((n, i) => ({
        timeMs: Math.max(0, Math.round(+n.timeMs || 0)),
        lane: U.clamp(parseInt(n.lane, 10) || 0, 0, 3),
        syllable: String(n.syllable != null ? n.syllable : (n.syl || '·')).slice(0, 2),
        lineIndex: parseInt(n.lineIndex, 10) || 0,
        indexInLine: n.indexInLine != null ? parseInt(n.indexInLine, 10) : i
      })).sort((a, b) => a.timeMs - b.timeMs);
      let lyrics = Array.isArray(obj.lyrics) ? obj.lyrics.slice()
        : Array.isArray(obj.lines) ? obj.lines.map(l => (typeof l === 'string' ? l : l.text || ''))
          : [];
      if (!lyrics.length) {
        const maxLi = notes.reduce((a, n) => Math.max(a, n.lineIndex), 0) + 1;
        lyrics = new Array(maxLi).fill('').map((_, i) => notes.filter(n => n.lineIndex === i).map(n => n.syllable).join(''));
      }
      this.notes = notes;
      this.ensureUniqueIds();
      this.lines = RG.data.buildLines(lyrics, notes).map(l => ({
        text: l.text || l.notes.map(n => n.syllable).join(''),
        sylls: l.sylls.length ? l.sylls : l.notes.map(n => ({ ch: n.syllable, wordIndex: 0 }))
      }));
      this.title = obj.title || (name ? name.replace(/\.json$/i, '') : '가져온 곡');
      this.artist = obj.artist || '';
      this.bpm = obj.bpm || this.bpm || 0;
      this.offsetMs = obj.offsetMs || 0;
      this.selected = -1;
      this.history = [];
      this.els.title.value = this.title;
      this.els.artist.value = this.artist;
      if (this.bpm) this.els.bpm.value = this.bpm;
      this.els.lyrics.value = this.lines.map(l => l.text).join('\n');
      this.songId = 'json' + Date.now().toString(36);
      this.parseLyricPreview();
      this.els.analyzeInfo.innerHTML = 'JSON을 불러왔어요 · 노트 <b style="color:#bfe9ff">' + notes.length + '개</b>. 음원 파일을 함께 올리면 소리와 같이 플레이할 수 있어요.';
      this.els.editor.style.display = '';
      this.renderNoteList();
      this.drawRoll();
      this.drawWave();
      this.updateButtons();
      RG.app.toast('JSON 불러오기 완료 · 노트 ' + notes.length + '개');
    },

    updateButtons() {
      const hasNotes = this.notes.length > 0;
      this.els.play.disabled = !hasNotes;
      this.els.exportBtn.disabled = !hasNotes;
      this.els.copyBtn.disabled = !hasNotes;
      if (this.els.editor) this.els.editor.style.display = hasNotes ? '' : 'none';
    },

    /* ---------- 라이브러리 ---------- */
    library() {
      try { return JSON.parse(localStorage.getItem('rg.library.v1') || '[]'); } catch (e) { return []; }
    },

    renderLibrary() {
      const el = this.els.lib;
      if (!el) return;
      const lib = this.library();
      el.innerHTML = '';
      if (!lib.length) {
        el.innerHTML = '<div class="empty">아직 저장한 곡이 없어요.<br>음원과 가사를 넣고 「이 곡으로 플레이」를 누르면 여기에 저장돼요.</div>';
        return;
      }
      lib.forEach(item => {
        const row = document.createElement('div');
        row.className = 'lib-row';
        row.innerHTML = '<div class="mini">🎵</div>' +
          '<div class="info"><b>' + U.esc(item.title) + '</b>' +
          '<small>' + item.notes.length + '노트 · ' + U.fmtTime(item.durationMs || 0) + (item.hasAudio ? '' : ' · 음원없음') + '</small></div>';
        const play = document.createElement('button');
        play.className = 'mini';
        play.innerHTML = '▶';
        play.addEventListener('click', () => this.playFromLibrary(item));
        const del = document.createElement('button');
        del.className = 'mini';
        del.innerHTML = '🗑';
        del.addEventListener('click', () => {
          if (!confirm('「' + item.title + '」을 라이브러리에서 지울까요?')) return;
          const rest = this.library().filter(x => x.id !== item.id);
          localStorage.setItem('rg.library.v1', JSON.stringify(rest));
          idbDel('audio:' + item.id).catch(() => { });
          this.renderLibrary();
          RG.app.renderCustomSongs();
          RG.app.toast('삭제했어요');
        });
        row.appendChild(play);
        row.appendChild(del);
        el.appendChild(row);
      });
    },

    async playFromLibrary(item) {
      const notes = item.notes;
      const lines = RG.data.buildLines(item.lyrics || [], notes).map(l => ({
        text: l.text || l.notes.map(n => n.syllable).join(''),
        sylls: l.sylls.length ? l.sylls : l.notes.map(n => ({ ch: n.syllable, wordIndex: 0 }))
      }));
      const song = {
        id: item.id, title: item.title, artist: item.artist || '나', emoji: '🎙️',
        tagline: '내 라이브러리', bpm: item.bpm || 0, difficulty: 'custom', diffLabel: '커스텀',
        durationMs: item.durationMs || (notes[notes.length - 1].timeMs + 2000),
        notes: notes, lines: lines, builtin: false, style: 'custom',
        cover: 'linear-gradient(135deg,#7dd3fc,#a855f7)', hasAudio: !!item.hasAudio
      };
      let buf = null;
      if (item.hasAudio) {
        try {
          const blob = await idbGet('audio:' + item.id);
          if (blob) {
            const ab = await blob.arrayBuffer();
            RG.audio.ensure();
            buf = await new Promise((res, rej) => {
              const p = RG.audio.ctx.decodeAudioData(ab.slice(0), res, rej);
              if (p && p.then) p.then(res, rej);
            });
          }
        } catch (e) { console.warn(e); }
      }
      if (!buf) RG.app.toast('음원이 없어 차트만 재생할게요');
      RG.app.playCustom(song, buf);
    }
  };

  /* ---------- IndexedDB (음원 저장) ---------- */
  function idbOpen() {
    return new Promise((res, rej) => {
      const r = indexedDB.open('rapsync', 1);
      r.onupgradeneeded = e => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains('audio')) db.createObjectStore('audio');
      };
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    });
  }
  function idbPut(key, blob) {
    return idbOpen().then(db => new Promise((res, rej) => {
      const tx = db.transaction('audio', 'readwrite');
      tx.objectStore('audio').put(blob, key);
      tx.oncomplete = () => res(true);
      tx.onerror = () => rej(tx.error);
    }));
  }
  function idbGet(key) {
    return idbOpen().then(db => new Promise((res, rej) => {
      const tx = db.transaction('audio', 'readonly');
      const rq = tx.objectStore('audio').get(key);
      rq.onsuccess = () => res(rq.result || null);
      rq.onerror = () => rej(rq.error);
    }));
  }
  function idbDel(key) {
    return idbOpen().then(db => new Promise((res, rej) => {
      const tx = db.transaction('audio', 'readwrite');
      tx.objectStore('audio').delete(key);
      tx.oncomplete = () => res(true);
      tx.onerror = () => rej(tx.error);
    }));
  }
  RG.studio.idb = { put: idbPut, get: idbGet, del: idbDel };
})();
