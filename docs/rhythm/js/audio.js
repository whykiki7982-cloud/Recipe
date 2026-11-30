/* ============================================================
   RAP SYNC — audio.js
   Web Audio API 합성 엔진 + 스케줄러 (currentTime 동기)
   ============================================================ */
(function () {
  const RG = (window.RG = window.RG || {});
  const U = RG.util;

  const VOWELS = {
    // 한글 모음 인덱스 → 포먼트 (F1, F2)
    0: [800, 1200], 1: [660, 1720], 2: [780, 1250], 3: [640, 1700],
    4: [560, 1000], 5: [530, 1840], 6: [540, 1050], 7: [520, 1800],
    8: [450, 800], 9: [520, 920], 10: [500, 900], 11: [430, 780],
    12: [440, 820], 13: [330, 720], 14: [420, 800], 15: [400, 760],
    16: [380, 740], 17: [320, 760], 18: [430, 1300], 19: [400, 1250],
    20: [300, 2300]
  };

  function formantsFor(ch) {
    const code = ch.charCodeAt(0) - 0xAC00;
    if (code < 0 || code > 11171) return [520, 1150];
    const vi = Math.floor((code % 588) / 28);
    return VOWELS[vi] || [520, 1150];
  }

  const A = RG.audio = {
    ctx: null,
    master: null, music: null, sfx: null, comp: null,
    noiseBuf: null,
    nodes: new Set(),
    song: null, events: [], evIndex: 0,
    speed: 1, baseMs: 0, startCtx: 0, playing: false, paused: false,
    timer: null,
    buffer: null, bufferSrc: null,
    bgmVol: 0.8, sfxVol: 0.8, sfxOn: true,
    onEnd: null,

    /* ---------- 메트로놈 (곡 박자에 위상 고정) ---------- */
    metroOn: false,
    metroBpm: 132,
    metroAnchor: 86.9,
    metroPer: 454.545,
    metroNext: null,
    metroLevel: 0.9,

    setMetronome(on) {
      this.metroOn = !!on;
      this.metroNext = null;
    },

    setBeatGrid(bpm, anchorMs, periodMs) {
      if (bpm) {
        this.metroBpm = bpm;
        this.metroPer = periodMs || (60000 / bpm);
      }
      if (anchorMs != null) this.metroAnchor = anchorMs;
      this.metroNext = null;
    },

    metroClick(when, strong) {
      const ctx = this.ctx;
      if (!ctx) return;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'square';
      o.frequency.value = strong ? 1900 : 1250;
      const lvl = (strong ? 0.30 : 0.15) * this.metroLevel;
      g.gain.setValueAtTime(0.0001, when);
      g.gain.exponentialRampToValueAtTime(lvl, when + 0.0015);
      g.gain.exponentialRampToValueAtTime(0.0001, when + (strong ? 0.055 : 0.035));
      o.connect(g); g.connect(this.sfx || this.master);
      o.start(when); o.stop(when + 0.09);
      this.reg(o, when + 0.09);
    },

    tickMetronome(nowMs) {
      if (!this.metroOn || !this.ctx || !this.playing) return;
      const P = this.metroPer;
      const horizon = nowMs + 1300;
      if (this.metroNext == null) {
        const k = Math.ceil((this.baseMs - this.metroAnchor) / P);
        this.metroNext = this.metroAnchor + k * P;
      }
      let guard = 0;
      while (this.metroNext <= horizon && guard++ < 64) {
        const when = this.startCtx + (this.metroNext - this.baseMs) / 1000 / this.speed;
        if (when >= this.ctx.currentTime - 0.02) {
          const idx = Math.round((this.metroNext - this.metroAnchor) / P);
          this.metroClick(when, ((idx % 4) + 4) % 4 === 0);
        }
        this.metroNext += P;
      }
    },

    ensure() {
      if (this.ctx) return this.ctx;
      const AC = window.AudioContext || window.webkitAudioContext;
      const ctx = new AC();
      this.ctx = ctx;
      this.master = ctx.createGain();
      this.master.gain.value = 0.92;
      this.comp = ctx.createDynamicsCompressor();
      this.comp.threshold.value = -14;
      this.comp.knee.value = 22;
      this.comp.ratio.value = 3.2;
      this.comp.attack.value = 0.004;
      this.comp.release.value = 0.22;
      this.music = ctx.createGain();
      this.music.gain.value = this.bgmVol;
      this.sfx = ctx.createGain();
      this.sfx.gain.value = this.sfxVol;
      this.music.connect(this.comp);
      this.sfx.connect(this.comp);
      this.comp.connect(this.master);
      this.master.connect(ctx.destination);

      // 노이즈 버퍼
      const len = Math.floor(ctx.sampleRate * 2);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      this.noiseBuf = buf;
      return ctx;
    },

    resume() {
      if (!this.ctx) return Promise.resolve();
      if (this.ctx.state === 'suspended') return this.ctx.resume();
      return Promise.resolve();
    },

    /* ---------- 실제 음원 로딩 (OTL 등) ---------- */
    buffers: {},
    loadBuffer(url, onProgress) {
      if (this.buffers[url]) return Promise.resolve(this.buffers[url]);
      this.ensure();
      const ctx = this.ctx;
      const self = this;
      return fetch(url).then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const total = Number(res.headers.get('content-length') || 0);
        if (!res.body || !total || !onProgress) return res.arrayBuffer();
        const reader = res.body.getReader();
        const chunks = [];
        let got = 0;
        function pump() {
          return reader.read().then(function (r) {
            if (r.done) {
              const out = new Uint8Array(got);
              let off = 0;
              chunks.forEach(function (c) { out.set(c, off); off += c.length; });
              return out.buffer;
            }
            chunks.push(r.value);
            got += r.value.length;
            try { onProgress(got / total); } catch (e) { }
            return pump();
          });
        }
        return pump();
      }).then(function (ab) {
        return new Promise(function (resolve, reject) {
          const p = ctx.decodeAudioData(ab, function (b) { self.buffers[url] = b; resolve(b); },
            function () { reject(new Error('음원 디코딩 실패')); });
          if (p && p.then) p.then(function (b) { self.buffers[url] = b; resolve(b); }).catch(reject);
        });
      });
    },

    setVolumes(bgm, sfx) {
      this.bgmVol = U.clamp(bgm, 0, 1);
      this.sfxVol = U.clamp(sfx, 0, 1);
      if (this.music) this.music.gain.value = this.bgmVol;
      if (this.sfx) this.sfx.gain.value = this.sfxVol;
    },

    /* ---------- 기본 악기 ---------- */
    reg(node, stopAt) {
      const self = this;
      this.nodes.add(node);
      node.onended = function () { self.nodes.delete(node); };
      if (stopAt != null) {
        try { node.stop(stopAt); } catch (e) { }
      }
      return node;
    },

    kick(when, v) {
      const ctx = this.ctx;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(168, when);
      o.frequency.exponentialRampToValueAtTime(46, when + 0.12);
      g.gain.setValueAtTime(0.0001, when);
      g.gain.linearRampToValueAtTime(0.95 * v, when + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, when + 0.34);
      o.connect(g); g.connect(this.music);
      o.start(when); this.reg(o, when + 0.38);
      // 클릭
      const n = ctx.createBufferSource(); n.buffer = this.noiseBuf;
      const ng = ctx.createGain(); const hp = ctx.createBiquadFilter();
      hp.type = 'highpass'; hp.frequency.value = 1200;
      ng.gain.setValueAtTime(0.22 * v, when);
      ng.gain.exponentialRampToValueAtTime(0.0001, when + 0.02);
      n.connect(hp); hp.connect(ng); ng.connect(this.music);
      n.start(when, Math.random()); this.reg(n, when + 0.03);
    },

    snare(when, v) {
      const ctx = this.ctx;
      const n = ctx.createBufferSource(); n.buffer = this.noiseBuf;
      const bp = ctx.createBiquadFilter(); bp.type = 'bandpass';
      bp.frequency.value = 1750; bp.Q.value = 0.8;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, when);
      g.gain.linearRampToValueAtTime(0.5 * v, when + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, when + 0.16);
      n.connect(bp); bp.connect(g); g.connect(this.music);
      n.start(when, Math.random()); this.reg(n, when + 0.2);

      const o = ctx.createOscillator(); const og = ctx.createGain();
      o.type = 'triangle'; o.frequency.setValueAtTime(196, when);
      o.frequency.exponentialRampToValueAtTime(150, when + 0.09);
      og.gain.setValueAtTime(0.26 * v, when);
      og.gain.exponentialRampToValueAtTime(0.0001, when + 0.12);
      o.connect(og); og.connect(this.music);
      o.start(when); this.reg(o, when + 0.14);
    },

    clap(when, v) {
      const ctx = this.ctx;
      for (let i = 0; i < 3; i++) {
        const t = when + i * 0.011;
        const n = ctx.createBufferSource(); n.buffer = this.noiseBuf;
        const bp = ctx.createBiquadFilter(); bp.type = 'bandpass';
        bp.frequency.value = 1350; bp.Q.value = 1.4;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.34 * v, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + (i === 2 ? 0.13 : 0.028));
        n.connect(bp); bp.connect(g); g.connect(this.music);
        n.start(t, Math.random()); this.reg(n, t + 0.16);
      }
    },

    hat(when, v, open) {
      const ctx = this.ctx;
      const n = ctx.createBufferSource(); n.buffer = this.noiseBuf;
      const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 7600;
      const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 10500; bp.Q.value = 0.7;
      const g = ctx.createGain();
      const d = open ? 0.24 : 0.045;
      g.gain.setValueAtTime(0.0001, when);
      g.gain.linearRampToValueAtTime(0.2 * v, when + 0.002);
      g.gain.exponentialRampToValueAtTime(0.0001, when + d);
      n.connect(hp); hp.connect(bp); bp.connect(g); g.connect(this.music);
      n.start(when, Math.random()); this.reg(n, when + d + 0.03);
    },

    bass(when, midi, durSec, v) {
      const ctx = this.ctx;
      const f = 440 * Math.pow(2, (midi - 69) / 12);
      const o = ctx.createOscillator(); o.type = 'sawtooth';
      o.frequency.setValueAtTime(f, when);
      const sub = ctx.createOscillator(); sub.type = 'sine';
      sub.frequency.setValueAtTime(f / 2, when);
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass';
      lp.frequency.setValueAtTime(520, when);
      lp.frequency.exponentialRampToValueAtTime(200, when + Math.max(0.12, durSec * 0.8));
      lp.Q.value = 4;
      const g = ctx.createGain();
      const d = Math.max(0.1, durSec);
      g.gain.setValueAtTime(0.0001, when);
      g.gain.linearRampToValueAtTime(0.3 * v, when + 0.008);
      g.gain.setValueAtTime(0.3 * v, when + d * 0.7);
      g.gain.exponentialRampToValueAtTime(0.0001, when + d);
      o.connect(lp); sub.connect(lp); lp.connect(g); g.connect(this.music);
      o.start(when); sub.start(when);
      this.reg(o, when + d + 0.03); this.reg(sub, when + d + 0.03);
    },

    sub808(when, midi, durSec, v) {
      const ctx = this.ctx;
      const f = 440 * Math.pow(2, (midi - 69) / 12);
      const o = ctx.createOscillator(); o.type = 'sine';
      o.frequency.setValueAtTime(f * 2.1, when);
      o.frequency.exponentialRampToValueAtTime(f, when + 0.055);
      const g = ctx.createGain();
      const d = Math.max(0.2, durSec);
      g.gain.setValueAtTime(0.0001, when);
      g.gain.linearRampToValueAtTime(0.62 * v, when + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, when + d);
      // 살짝 왜곡
      const ws = ctx.createWaveShaper();
      const curve = new Float32Array(1024);
      for (let i = 0; i < 1024; i++) {
        const x = i / 512 - 1;
        curve[i] = Math.tanh(x * 1.8);
      }
      ws.curve = curve;
      o.connect(ws); ws.connect(g); g.connect(this.music);
      o.start(when); this.reg(o, when + d + 0.05);
    },

    pad(when, midis, durSec, v) {
      const ctx = this.ctx;
      const g = ctx.createGain();
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass';
      lp.frequency.setValueAtTime(380, when);
      lp.frequency.linearRampToValueAtTime(880, when + durSec * 0.5);
      lp.frequency.linearRampToValueAtTime(420, when + durSec);
      lp.Q.value = 1.2;
      g.gain.setValueAtTime(0.0001, when);
      g.gain.linearRampToValueAtTime(0.16 * v, when + Math.min(0.6, durSec * 0.4));
      g.gain.setValueAtTime(0.16 * v, when + durSec * 0.8);
      g.gain.exponentialRampToValueAtTime(0.0001, when + durSec);
      lp.connect(g); g.connect(this.music);
      midis.forEach(m => {
        const f = 440 * Math.pow(2, (m - 69) / 12);
        for (let k = 0; k < 2; k++) {
          const o = ctx.createOscillator(); o.type = 'sawtooth';
          o.frequency.value = f * (k === 0 ? 1 : 1.0035);
          const og = ctx.createGain(); og.gain.value = 0.16 / midis.length;
          o.connect(og); og.connect(lp);
          o.start(when); this.reg(o, when + durSec + 0.08);
        }
      });
    },

    stab(when, midis, durSec, v) {
      const ctx = this.ctx;
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass';
      lp.frequency.setValueAtTime(2600, when);
      lp.frequency.exponentialRampToValueAtTime(700, when + durSec);
      lp.Q.value = 2;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, when);
      g.gain.linearRampToValueAtTime(0.2 * v, when + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, when + durSec);
      lp.connect(g); g.connect(this.music);
      midis.forEach(m => {
        const f = 440 * Math.pow(2, (m - 69) / 12);
        const o = ctx.createOscillator(); o.type = 'square'; o.frequency.value = f;
        const og = ctx.createGain(); og.gain.value = 0.3 / midis.length;
        o.connect(og); og.connect(lp);
        o.start(when); this.reg(o, when + durSec + 0.03);
      });
    },

    bell(when, midi, durSec, v) {
      const ctx = this.ctx;
      const f = 440 * Math.pow(2, (midi - 69) / 12);
      const car = ctx.createOscillator(); car.type = 'sine'; car.frequency.value = f;
      const mod = ctx.createOscillator(); mod.type = 'sine'; mod.frequency.value = f * 2.01;
      const mg = ctx.createGain(); mg.gain.setValueAtTime(f * 0.6, when);
      mg.gain.exponentialRampToValueAtTime(1, when + durSec);
      mod.connect(mg); mg.connect(car.frequency);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, when);
      g.gain.linearRampToValueAtTime(0.12 * v, when + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, when + durSec);
      car.connect(g); g.connect(this.music);
      car.start(when); mod.start(when);
      this.reg(car, when + durSec + 0.03); this.reg(mod, when + durSec + 0.03);
    },

    /* 랩 보컬 신스 (음절 발음 느낌) */
    vocal(when, midi, durMs, v, syl) {
      const ctx = this.ctx;
      const dur = U.clamp(durMs / 1000, 0.07, 0.4);
      const f = 440 * Math.pow(2, (midi - 69) / 12);
      const [f1, f2] = formantsFor(syl || '아');

      const out = ctx.createGain();
      out.gain.setValueAtTime(0.0001, when);
      out.gain.linearRampToValueAtTime(0.5 * v, when + 0.016);
      out.gain.setValueAtTime(0.42 * v, when + Math.max(0.03, dur * 0.75));
      out.gain.exponentialRampToValueAtTime(0.0001, when + dur);

      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 4200;
      const bp1 = ctx.createBiquadFilter(); bp1.type = 'bandpass'; bp1.frequency.value = f1; bp1.Q.value = 5;
      const bp2 = ctx.createBiquadFilter(); bp2.type = 'bandpass'; bp2.frequency.value = f2; bp2.Q.value = 7;
      const mix = ctx.createGain(); mix.gain.value = 1;
      lp.connect(bp1); lp.connect(bp2); bp1.connect(mix); bp2.connect(mix);
      const dry = ctx.createGain(); dry.gain.value = 0.22;
      lp.connect(dry); dry.connect(mix);
      mix.connect(out); out.connect(this.music);

      const o1 = ctx.createOscillator(); o1.type = 'sawtooth';
      o1.frequency.setValueAtTime(f * 1.02, when);
      o1.frequency.exponentialRampToValueAtTime(f, when + Math.min(0.09, dur));
      const o2 = ctx.createOscillator(); o2.type = 'square';
      o2.frequency.setValueAtTime(f * 0.5, when);
      const g2 = ctx.createGain(); g2.gain.value = 0.35;
      o1.connect(lp); o2.connect(g2); g2.connect(lp);
      o1.start(when); o2.start(when);
      this.reg(o1, when + dur + 0.05); this.reg(o2, when + dur + 0.05);

      // 자음 어택 (ㅋ/ㅌ/ㅊ/ㅅ 등)
      const n = ctx.createBufferSource(); n.buffer = this.noiseBuf;
      const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 2400;
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.001, when);
      ng.gain.linearRampToValueAtTime(0.16 * v, when + 0.004);
      ng.gain.exponentialRampToValueAtTime(0.0001, when + 0.042);
      n.connect(hp); hp.connect(ng); ng.connect(out);
      n.start(when, Math.random()); this.reg(n, when + 0.06);
    },

    riser(when, durSec, v) {
      const ctx = this.ctx;
      const n = ctx.createBufferSource(); n.buffer = this.noiseBuf; n.loop = true;
      const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 2.2;
      bp.frequency.setValueAtTime(400, when);
      bp.frequency.exponentialRampToValueAtTime(6000, when + durSec);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, when);
      g.gain.linearRampToValueAtTime(0.14 * v, when + durSec * 0.85);
      g.gain.exponentialRampToValueAtTime(0.0001, when + durSec);
      n.connect(bp); bp.connect(g); g.connect(this.music);
      n.start(when); this.reg(n, when + durSec + 0.05);
    },

    crash(when, v) {
      const ctx = this.ctx;
      const n = ctx.createBufferSource(); n.buffer = this.noiseBuf;
      const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 5200;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, when);
      g.gain.linearRampToValueAtTime(0.18 * v, when + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, when + 1.2);
      n.connect(hp); hp.connect(g); g.connect(this.music);
      n.start(when, Math.random()); this.reg(n, when + 1.25);
    },

    vinyl(when, durSec, v) {
      const ctx = this.ctx;
      const n = ctx.createBufferSource(); n.buffer = this.noiseBuf; n.loop = true;
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2400;
      const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 500;
      const g = ctx.createGain(); g.gain.value = 0.03 * v;
      n.connect(hp); hp.connect(lp); lp.connect(g); g.connect(this.music);
      n.start(when); this.reg(n, when + durSec);
    },

    /* ---------- 타격음 ---------- */
    hit(kind) {
      if (!this.sfxOn || !this.ctx) return;
      const ctx = this.ctx;
      const when = ctx.currentTime + 0.001;
      const base = kind === 'perfect' ? 1320 : kind === 'great' ? 1040 : kind === 'good' ? 880 : 300;
      const o = ctx.createOscillator(); o.type = 'triangle';
      o.frequency.setValueAtTime(base, when);
      o.frequency.exponentialRampToValueAtTime(base * 1.5, when + 0.03);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, when);
      g.gain.linearRampToValueAtTime(kind === 'miss' ? 0.1 : 0.24, when + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, when + (kind === 'miss' ? 0.1 : 0.13));
      o.connect(g); g.connect(this.sfx);
      o.start(when); this.reg(o, when + 0.16);

      const n = ctx.createBufferSource(); n.buffer = this.noiseBuf;
      const hp = ctx.createBiquadFilter(); hp.type = 'bandpass';
      hp.frequency.value = kind === 'miss' ? 700 : 4200; hp.Q.value = 1.2;
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.1, when);
      ng.gain.exponentialRampToValueAtTime(0.0001, when + 0.05);
      n.connect(hp); hp.connect(ng); ng.connect(this.sfx);
      n.start(when, Math.random()); this.reg(n, when + 0.07);
    },

    tick() {
      if (!this.sfxOn || !this.ctx) return;
      const ctx = this.ctx;
      const when = ctx.currentTime + 0.001;
      const o = ctx.createOscillator(); o.type = 'sine';
      o.frequency.setValueAtTime(1500, when);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.08, when);
      g.gain.exponentialRampToValueAtTime(0.0001, when + 0.04);
      o.connect(g); g.connect(this.sfx);
      o.start(when); this.reg(o, when + 0.05);
    },

    /* ---------- 곡 이벤트 생성 ---------- */
    buildEvents(song) {
      const ev = [];
      const beat = 60000 / song.bpm;
      const bar = beat * 4;
      const totalBars = Math.ceil(song.durationMs / bar) + 1;
      const rng = U.rng(U.hashStr(song.id + ':beat'));
      const swing = (song.swing || 0) * beat * 0.5;
      const style = song.style;
      const prog = song.prog || [45, 41, 48, 43];

      const at = (barIndex, pos) => barIndex * bar + pos * beat + (pos % 0.5 !== 0 ? 0 : 0);

      for (let b = 0; b < totalBars; b++) {
        const root = prog[b % prog.length];
        const intro = b * bar < song.introMs;
        const barStart = b * bar;

        if (style === 'trap') {
          const kicks = b % 2 === 0 ? [0, 0.75, 2.5, 3.25] : [0, 1.5, 2.5];
          if (!intro) kicks.forEach(k => ev.push({ t: barStart + k * beat, k: 'sub', midi: root - 12, dur: 0.7 * beat / 1000, v: 1 }));
          const claps = [2];
          if (b % 4 === 3) claps.push(3.5);
          if (!intro) claps.forEach(p => ev.push({ t: barStart + p * beat, k: 'clap', v: 0.85 }));
          // 16분 하이햇
          for (let s = 0; s < 16; s++) {
            if (intro && s % 4 !== 0) continue;
            const pos = s * 0.25;
            const acc = s % 4 === 0 ? 0.85 : (s % 2 === 0 ? 0.55 : 0.34);
            if (b % 8 === 7 && (s === 13 || s === 14)) continue;
            ev.push({ t: barStart + pos * beat, k: 'hat', v: acc * (0.75 + rng() * 0.3), open: false });
          }
          if (b % 8 === 7) {
            for (let s = 0; s < 6; s++) {
              ev.push({ t: barStart + (3 + s / 6) * beat, k: 'hat', v: 0.4, open: false });
            }
          }
          if (b % 4 === 0) {
            const chord = [root + 12, root + 15, root + 19];
            ev.push({ t: barStart, k: 'pad', midis: chord, dur: bar * 2 / 1000 * 1.0, v: 0.9 });
          }
          if (!intro && b % 2 === 1) {
            [0.5, 1.75, 3.0].forEach((p, i) => {
              if (rng() < 0.6) ev.push({ t: barStart + p * beat, k: 'bell', midi: root + 24 + [0, 3, 7][i % 3], dur: 0.5 * beat / 1000, v: 0.8 });
            });
          }
        } else if (style === 'cipher') {
          const kicks = [0, 1.25, 2, 3.5];
          if (!intro) kicks.forEach(k => ev.push({ t: barStart + k * beat, k: 'kick', v: 0.95 }));
          if (!intro) [1, 3].forEach(p => ev.push({ t: barStart + p * beat, k: 'snare', v: 0.9 }));
          for (let s = 0; s < 8; s++) {
            const pos = s * 0.5 + (s % 2 ? swing / beat : 0);
            ev.push({ t: barStart + pos * beat, k: 'hat', v: (s % 2 ? 0.36 : 0.62) * (0.8 + rng() * 0.3), open: s === 7 && b % 4 === 3 });
          }
          if (b % 4 === 3) {
            for (let s = 0; s < 4; s++) ev.push({ t: barStart + (3 + s * 0.25) * beat, k: 'snare', v: 0.35 });
          }
          const bassPos = [0, 0.75, 1.5, 2.5, 3.0];
          bassPos.forEach((p, i) => {
            const m = root - 12 + (i === 2 || i === 4 ? 7 : 0) + (i === 3 ? 12 : 0);
            ev.push({ t: barStart + p * beat, k: 'bass', midi: m, dur: 0.42 * beat / 1000, v: 1 });
          });
          [1.5, 3.5].forEach(p => ev.push({ t: barStart + p * beat, k: 'stab', midis: [root + 12, root + 15, root + 19], dur: 0.22 * beat / 1000, v: 0.85 }));
        } else {
          // boom bap
          const kicks = b % 4 === 3 ? [0, 0.75, 1.75, 2.5, 3.5] : [0, 1.75, 2.5];
          if (!intro) kicks.forEach(k => ev.push({ t: barStart + k * beat, k: 'kick', v: 0.98 }));
          if (!intro) [1, 3].forEach(p => ev.push({ t: barStart + p * beat, k: 'snare', v: 0.9 }));
          for (let s = 0; s < 8; s++) {
            const pos = s * 0.5 + (s % 2 ? swing / beat : 0);
            ev.push({ t: barStart + pos * beat, k: 'hat', v: (s % 2 ? 0.4 : 0.66) * (0.82 + rng() * 0.25), open: s === 7 && b % 8 === 7 });
          }
          if (!intro && b % 8 === 7) {
            for (let s = 0; s < 4; s++) ev.push({ t: barStart + (3.5 + s * 0.125) * beat, k: 'snare', v: 0.4 });
          }
          const bassPos = [[0, 0], [0.75, 0], [1.5, 7], [2.5, 0], [3.25, 10]];
          bassPos.forEach((bp, i) => {
            if (intro && i > 2) return;
            ev.push({ t: barStart + bp[0] * beat, k: 'bass', midi: root - 12 + bp[1], dur: (i === 0 ? 0.9 : 0.42) * beat / 1000, v: 1 });
          });
          [0, 2.75].forEach(p => ev.push({ t: barStart + p * beat, k: 'stab', midis: [root + 12, root + 15, root + 19, root + 22], dur: 0.3 * beat / 1000, v: 0.8 }));
        }
      }

      // 보컬 노트
      song.notes.forEach(n => {
        ev.push({ t: n.timeMs, k: 'vocal', midi: n.midi || 57, dur: n.durMs || 160, syl: n.syllable, v: 0.85 });
      });

      // 인트로 라이저 + 곡 시작 크래시
      ev.push({ t: 0, k: 'crash', v: 1 });
      if (song.introMs > 400) {
        ev.push({ t: Math.max(0, song.introMs - 4 * beat), k: 'riser', dur: 4 * beat / 1000, v: 1 });
      }
      ev.sort((a, b) => a.t - b.t);
      return ev;
    },

    playEvent(e, when) {
      const sp = this.speed || 1;
      const d = (ms) => (ms || 0) / sp;
      switch (e.k) {
        case 'kick': this.kick(when, e.v); break;
        case 'snare': this.snare(when, e.v); break;
        case 'clap': this.clap(when, e.v); break;
        case 'hat': this.hat(when, e.v, e.open); break;
        case 'bass': this.bass(when, e.midi, d(e.dur), e.v); break;
        case 'sub': this.sub808(when, e.midi, d(e.dur), e.v); break;
        case 'pad': this.pad(when, e.midis, d(e.dur), e.v); break;
        case 'stab': this.stab(when, e.midis, d(e.dur), e.v); break;
        case 'bell': this.bell(when, e.midi, d(e.dur), e.v); break;
        case 'vocal': this.vocal(when, e.midi, d(e.dur), e.v, e.syl); break;
        case 'riser': this.riser(when, d(e.dur), e.v); break;
        case 'crash': this.crash(when, e.v); break;
      }
    },

    /* ---------- 재생 제어 ---------- */
    songMs() {
      if (!this.playing || !this.ctx) return this.baseMs;
      return this.baseMs + (this.ctx.currentTime - this.startCtx) * 1000 * this.speed;
    },

    start(song, opts) {
      opts = opts || {};
      this.ensure();
      this.stopSources();
      this.song = song;
      this.speed = opts.speed || 1;
      this.baseMs = opts.fromMs || 0;
      this.buffer = opts.buffer || null;
      this.startCtx = this.ctx.currentTime + (opts.leadIn != null ? opts.leadIn : 1.6);
      this.playing = true;
      this.paused = false;
      this.metroNext = null;
      if (song.beat) this.setBeatGrid(song.beat.bpm, song.beat.anchorMs, song.beat.periodMs);
      this.events = (song.builtin && !opts.buffer) ? this.buildEvents(song) : [];
      this.evIndex = this.lowerBound(this.baseMs);
      const ctx = this.ctx;

      if (this.buffer) {
        const src = ctx.createBufferSource();
        src.buffer = this.buffer;
        src.playbackRate.value = this.speed;
        src.connect(this.music);
        try {
          src.start(this.startCtx, this.baseMs / 1000);
        } catch (err) {
          src.start(this.startCtx);
        }
        this.bufferSrc = src;
        this.nodes.add(src);
        src.onended = () => { this.nodes.delete(src); };
      } else if (song.style === 'boombap') {
        this.vinyl(this.startCtx, (song.durationMs - this.baseMs) / 1000 + 2, 1);
      }

      const self = this;
      clearInterval(this.timer);
      this.timer = setInterval(function () { self.tickSchedule(); }, 28);
      this.tickSchedule();    },

    lowerBound(ms) {
      let lo = 0, hi = this.events.length;
      while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if (this.events[mid].t < ms - 20) lo = mid + 1; else hi = mid;
      }
      return lo;
    },

    tickSchedule() {
      if (!this.playing || !this.ctx) return;
      const now = this.songMs();
      const horizon = now + 1100;
      while (this.evIndex < this.events.length && this.events[this.evIndex].t <= horizon) {
        const e = this.events[this.evIndex++];
        let when = this.startCtx + (e.t - this.baseMs) / 1000 / this.speed;
        if (when < this.ctx.currentTime - 0.03) continue;
        if (when < this.ctx.currentTime + 0.003) when = this.ctx.currentTime + 0.003;
        try { this.playEvent(e, when); } catch (err) { }
      }
      try { this.tickMetronome(now); } catch (err) { }
      if (now > this.song.durationMs + 900) {
        const cb = this.onEnd;
        this.stop();
        if (cb) cb();
      }
    },

    pause() {
      if (!this.playing) return;
      this.baseMs = Math.min(this.songMs(), this.song.durationMs);
      this.playing = false;
      this.paused = true;
      clearInterval(this.timer);
      this.timer = null;
      this.stopSources();
    },

    resume(fromMs, leadIn) {
      if (!this.song) return;
      const pos = fromMs != null ? fromMs : this.baseMs;
      this.start(this.song, { speed: this.speed, fromMs: pos, buffer: this.buffer, leadIn: leadIn != null ? leadIn : 0.45 });
    },

    stopSources() {
      if (this.bufferSrc) {
        try { this.bufferSrc.stop(); } catch (e) { }
        try { this.bufferSrc.disconnect(); } catch (e) { }
        this.bufferSrc = null;
      }
      this.nodes.forEach(n => {
        try { if (n.stop) n.stop(); } catch (e) { }
        try { n.disconnect(); } catch (e) { }
      });
      this.nodes.clear();
    },

    stop() {
      this.playing = false;
      this.paused = false;
      clearInterval(this.timer);
      this.timer = null;
      this.stopSources();
      this.song = null;
      this.baseMs = 0;
      this.events = [];
      this.evIndex = 0;
    }
  };
})();
