/* ============================================================
   랩 박자 훈련소 v2 — engine.js
   Web Audio 합성 힙합 비트(붐뱁·트랩·로파이) + 악기 가이드 + 고정밀 스케줄러
   - 오디오 클럭(currentTime) 하나로 합성·판정을 맞춥니다
   - 25ms마다 0.7초 앞까지 마디 단위 예약
   ============================================================ */
(function () {
  const FLOW = (window.FLOW = window.FLOW || {});
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  /* 코드 진행 (Am7 · Fmaj7 · Cmaj7 · G) */
  const PROG = [
    { root: 55.00, notes: [220.00, 261.63, 329.63] },
    { root: 43.65, notes: [174.61, 220.00, 261.63] },
    { root: 65.41, notes: [261.63, 329.63, 392.00] },
    { root: 49.00, notes: [196.00, 246.94, 293.66] }
  ];

  const E = (FLOW.engine = {
    ctx: null,
    master: null, comp: null,
    tGain: null, drumBus: null, beatGain: null, guideGain: null, clickGain: null, tapGain: null, uiGain: null,
    noiseBuf: null,
    nodes: new Set(),

    bpm: 90,
    loop: false,
    beatOn: true,
    beatVol: 0.65,
    beatStyle: 'boombap',
    guideSound: 'wood',
    click: false,

    show: null,
    slots: [],
    sectionBars: 1,
    t0: 0,
    nextBar: 0,
    running: false,
    cycles: [],
    timer: 0,
    latency: 0,
    vinyl: null,
    uiStep: 0,

    /* ---------- 시간 ---------- */
    beatSec() { return 60 / this.bpm; },
    barSec() { return 240 / this.bpm; },
    barTime(bar) { return this.t0 + bar * this.barSec(); },
    nowBar() { return this.ctx ? (this.ctx.currentTime - this.t0) / this.barSec() : 0; },
    tapTime() { return this.ctx ? this.ctx.currentTime - this.latency : 0; },

    ensure() {
      if (this.ctx) {
        if (this.ctx.state === 'suspended') this.ctx.resume().catch(function () { });
        return this.ctx;
      }
      const AC = window.AudioContext || window.webkitAudioContext;
      const ctx = new AC({ latencyHint: 'interactive' });
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -16;
      comp.knee.value = 24;
      comp.ratio.value = 3.2;
      comp.attack.value = 0.004;
      comp.release.value = 0.22;

      const limiter = ctx.createWaveShaper();
      const curve = new Float32Array(2048);
      for (let i = 0; i < 2048; i++) curve[i] = Math.tanh((i / 1024 - 1) * 1.1);
      limiter.curve = curve;

      const master = ctx.createGain();
      master.gain.value = 0.9;
      comp.connect(limiter);
      limiter.connect(master);
      master.connect(ctx.destination);

      const tGain = ctx.createGain(); tGain.gain.value = 1;
      const drumBus = ctx.createGain(); drumBus.gain.value = 0.9;
      const beatGain = ctx.createGain(); beatGain.gain.value = this.beatVol;
      const guideGain = ctx.createGain(); guideGain.gain.value = 0.85;
      const clickGain = ctx.createGain(); clickGain.gain.value = 0.4;
      const tapGain = ctx.createGain(); tapGain.gain.value = 0.9;
      const uiGain = ctx.createGain(); uiGain.gain.value = 0.5;

      drumBus.connect(beatGain);
      beatGain.connect(tGain);
      guideGain.connect(tGain);
      clickGain.connect(tGain);
      tapGain.connect(tGain);
      tGain.connect(comp);
      uiGain.connect(comp);      /* UI 소리는 정지 후에도 남도록 */

      const len = Math.floor(ctx.sampleRate * 1.0);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;

      this.ctx = ctx;
      this.master = master;
      this.comp = comp;
      this.tGain = tGain;
      this.drumBus = drumBus;
      this.beatGain = beatGain;
      this.guideGain = guideGain;
      this.clickGain = clickGain;
      this.tapGain = tapGain;
      this.uiGain = uiGain;
      this.noiseBuf = buf;
      this.updateLatency();
      return ctx;
    },

    updateLatency() {
      const c = this.ctx;
      if (!c) return 0;
      this.latency = clamp((c.outputLatency || c.baseLatency || 0), 0, 0.3);
      return this.latency;
    },

    /* ---------- 기본 블록 ---------- */
    _track(node, stopAt) {
      this.nodes.add(node);
      const self = this;
      node.onended = function () { self.nodes.delete(node); };
      if (stopAt != null) { try { node.stop(stopAt); } catch (e) { } }
      return node;
    },

    _osc(type, freq, t, dur, peak, dest) {
      const ctx = this.ctx;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = type;
      o.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(peak, t + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g);
      if (dest) g.connect(dest);
      o.start(t);
      return this._track(o, t + dur + 0.02);
    },

    _noise(t, dur, type, freq, q, peak, dest) {
      const ctx = this.ctx;
      const s = ctx.createBufferSource();
      s.buffer = this.noiseBuf;
      const f = ctx.createBiquadFilter();
      f.type = type;
      f.frequency.value = freq;
      if (q) f.Q.value = q;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(peak, t + 0.002);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      s.connect(f); f.connect(g);
      if (dest) g.connect(dest);
      s.start(t, Math.random() * 0.4);
      return this._track(s, t + dur + 0.02);
    },

    /* ---------- 드럼 ---------- */
    kick(t, v, deep) {
      const ctx = this.ctx;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(deep ? 120 : 150, t);
      o.frequency.exponentialRampToValueAtTime(deep ? 38 : 47, t + (deep ? 0.22 : 0.1));
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime((deep ? 0.88 : 0.85) * v, t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, t + (deep ? 0.75 : 0.3));
      o.connect(g); g.connect(this.drumBus);
      o.start(t);
      this._track(o, t + (deep ? 0.8 : 0.35));
      this._noise(t, 0.016, 'highpass', 2200, 0, 0.1 * v, this.drumBus);
    },

    snare(t, v) {
      this._noise(t, 0.16, 'bandpass', 1900, 0.9, 0.46 * v, this.drumBus);
      const o = this._osc('triangle', 195, t, 0.1, 0.2 * v, this.drumBus);
      o.frequency.exponentialRampToValueAtTime(155, t + 0.09);
    },

    clap(t, v) {
      for (let i = 0; i < 3; i++) {
        this._noise(t + i * 0.011, i === 2 ? 0.11 : 0.02, 'bandpass', 1500, 1.2, (i === 2 ? 0.24 : 0.15) * v, this.drumBus);
      }
    },

    hat(t, v, open) {
      this._noise(t, open ? 0.18 : 0.035, 'highpass', open ? 7200 : 8600, 0.6, 0.085 * v, this.drumBus);
      this._noise(t, open ? 0.14 : 0.028, 'bandpass', 11000, 0.9, 0.04 * v, this.drumBus);
    },

    bass(t, freq, dur, v) {
      const ctx = this.ctx;
      const o = ctx.createOscillator();
      const o2 = ctx.createOscillator();
      const g = ctx.createGain();
      const f = ctx.createBiquadFilter();
      f.type = 'lowpass'; f.frequency.value = 420; f.Q.value = 0.8;
      o.type = 'sine'; o.frequency.setValueAtTime(freq, t);
      o2.type = 'triangle'; o2.frequency.setValueAtTime(freq * 2, t);
      const g2 = ctx.createGain(); g2.gain.value = 0.35;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.55 * v, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); o2.connect(g2); g2.connect(g); g.connect(f); f.connect(this.drumBus);
      o.start(t); o2.start(t);
      this._track(o, t + dur + 0.05);
      this._track(o2, t + dur + 0.05);
    },

    sub808(t, freq, dur, v) {
      const ctx = this.ctx;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(freq * 1.7, t);
      o.frequency.exponentialRampToValueAtTime(freq, t + 0.09);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.55 * v, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(this.drumBus);
      o.start(t);
      this._track(o, t + dur + 0.05);
      /* 휴대폰 스피커에서도 들리도록 한 옥타브 위를 살짝 겹칩니다 */
      this._osc('sine', freq * 2, t, dur * 0.7, 0.14 * v, this.drumBus);
    },

    chord(t, freqs, dur, v) {
      const ctx = this.ctx;
      const g = ctx.createGain();
      const f = ctx.createBiquadFilter();
      f.type = 'lowpass'; f.frequency.value = 1500; f.Q.value = 0.5;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.05 * v, t + 0.06);
      g.gain.setValueAtTime(0.05 * v, t + dur * 0.7);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      g.connect(f); f.connect(this.drumBus);
      freqs.forEach((fr, i) => {
        const o = ctx.createOscillator();
        const og = ctx.createGain();
        o.type = i === 0 ? 'triangle' : 'sine';
        o.frequency.setValueAtTime(fr, t);
        o.detune.value = (i - 1) * 4;
        og.gain.value = i === 0 ? 0.5 : 0.32;
        o.connect(og); og.connect(g);
        o.start(t);
        this._track(o, t + dur + 0.05);
      });
    },

    /* ---------- 가이드 타격음 (악기) ---------- */
    guide(t, acc) {
      const kind = this.guideSound;
      const v = acc ? 1 : 0.72;
      if (kind === 'rim') {
        this._noise(t, acc ? 0.07 : 0.05, 'bandpass', 2500, 1.4, (acc ? 0.5 : 0.34) * v, this.guideGain);
        this._osc('square', acc ? 980 : 760, t, 0.035, 0.09 * v, this.guideGain);
      } else if (kind === 'pluck') {
        const ctx = this.ctx;
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        const f = ctx.createBiquadFilter();
        f.type = 'lowpass'; f.frequency.setValueAtTime(3400, t);
        f.frequency.exponentialRampToValueAtTime(900, t + 0.16);
        o.type = 'triangle';
        o.frequency.setValueAtTime(acc ? 880 : 660, t);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime((acc ? 0.5 : 0.34) * v, t + 0.005);
        g.gain.exponentialRampToValueAtTime(0.0001, t + (acc ? 0.3 : 0.2));
        o.connect(g); g.connect(f); f.connect(this.guideGain);
        o.start(t);
        this._track(o, t + 0.34);
        this._osc('sine', acc ? 1760 : 1320, t, 0.06, 0.06 * v, this.guideGain);
      } else {
        /* 우드블록 */
        this._osc('sine', acc ? 1180 : 900, t, acc ? 0.09 : 0.06, (acc ? 0.5 : 0.34) * v, this.guideGain);
        this._osc('sine', acc ? 3080 : 2350, t, acc ? 0.05 : 0.04, (acc ? 0.12 : 0.08) * v, this.guideGain);
        this._noise(t, acc ? 0.03 : 0.02, 'bandpass', 2600, 1.4, 0.09 * v, this.guideGain);
      }
    },

    /* ---------- 클릭 · UI · 탭 ---------- */
    metro(t, strong, v) {
      const f = strong ? 1400 : 1000;
      this._osc('sine', f, t, strong ? 0.05 : 0.035, (strong ? 0.22 : 0.13) * v, this.clickGain);
    },

    countCue(t, strong) {
      /* 카운트인: 나무 소리로 1·2·3·4 */
      this._osc('sine', strong ? 1240 : 940, t, 0.08, strong ? 0.42 : 0.28, this.clickGain);
      this._osc('sine', strong ? 3240 : 2460, t, 0.045, 0.08, this.clickGain);
    },

    /* UI 버튼: 부드러운 마림바 */
    ui(i) {
      const ctx = this.ensure();
      if (!ctx) return;
      if (ctx.state === 'suspended') ctx.resume().catch(function () { });
      const scale = [523.25, 587.33, 659.25, 783.99, 880.00, 1046.50];
      const f = scale[(this.uiStep = (this.uiStep + 1) % scale.length)];
      if (i != null) this.uiStep = i;
      this.marimba(this.ctx.currentTime + 0.001, f, 0.16);
    },

    marimba(t, f, v) {
      const ctx = this.ctx;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(v, t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.34);
      g.connect(this.uiGain);
      [1, 3.9, 9.2].forEach((mult, i) => {
        const o = ctx.createOscillator();
        const og = ctx.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(f * mult, t);
        og.gain.value = i === 0 ? 1 : (i === 1 ? 0.24 : 0.07);
        o.connect(og); og.connect(g);
        o.start(t);
        this._track(o, t + 0.4);
      });
      this._noise(t, 0.02, 'bandpass', 3200, 1.2, 0.05 * v, this.uiGain);
    },

    /* 리듬 탭: 묵직한 킥 */
    tapHit(v) {
      const ctx = this.ctx;
      if (!ctx) return;
      const t = ctx.currentTime + 0.001;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(150, t);
      o.frequency.exponentialRampToValueAtTime(56, t + 0.08);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.5 * (v || 1), t + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.17);
      o.connect(g); g.connect(this.tapGain);
      o.start(t);
      this._track(o, t + 0.2);
      this._noise(t, 0.012, 'lowpass', 900, 0, 0.05, this.tapGain);
    },

    /* ---------- 비트 한 마디 ---------- */
    beatBar(t, bar) {
      if (!this.beatOn || this.beatStyle === 'none') return;
      const bs = this.beatSec();
      const at = b => t + b * bs;
      const prog = PROG[bar % 4];

      if (this.beatStyle === 'trap') {
        [0, 0.75, 2.5].forEach((b, i) => this.kick(at(b), i === 0 ? 0.95 : 0.8, true));
        this.snare(at(2), 0.85);
        if (bar % 4 === 3) this.snare(at(3.5), 0.5);
        for (let b = 0; b < 4; b++) {
          for (let s = 0; s < 4; s++) {
            const pos = b + s / 4;
            if (bar % 4 === 3 && b === 3) continue;
            this.hat(at(pos), s === 0 ? 0.95 : (s === 2 ? 0.6 : 0.3), false);
          }
        }
        if (bar % 4 === 3) {
          for (let k = 0; k < 3; k++) this.hat(at(3 + k / 3), 0.55);
          for (let k = 0; k < 3; k++) this.hat(at(3 + 2 / 3 + k / 6), 0.4);
        }
        this.sub808(at(0), prog.root, 1.6 * bs, 1);
        this.sub808(at(2.5), prog.root * 1.5, 1.2 * bs, 0.8);
        return;
      }

      if (this.beatStyle === 'lofi') {
        this.kick(at(0), 0.9);
        this.kick(at(2.5), 0.7);
        this.snare(at(1), 0.5);
        this.snare(at(3), 0.52);
        for (let b = 0; b < 4; b++) {
          this.hat(at(b), 0.55, false);
          this.hat(at(b + 0.5), 0.34, false);
        }
        this.bass(at(0), prog.root * 2, 2 * bs, 0.75);
        this.bass(at(2.5), prog.root * 2, 1.2 * bs, 0.5);
        this.chord(at(0), prog.notes, 3.4 * bs, 1);
        return;
      }

      /* 붐뱁 */
      const kicks = [0, 1.75, 2.5];
      if (bar % 4 === 3) kicks.push(3.75);
      kicks.forEach((b, i) => this.kick(at(b), i === 0 ? 1 : 0.78));
      this.snare(at(1), 0.85);
      this.snare(at(3), 0.88);
      if (bar % 2 === 1) this.snare(at(2.75), 0.22);
      for (let b = 0; b < 4; b++) {
        this.hat(at(b), 0.85, false);
        this.hat(at(b + 0.5 + 0.055), 0.5, false);
      }
      if (bar % 2 === 1) this.hat(at(3.5), 0.4, true);
      this.bass(at(0), prog.root * 2, 1.6 * bs, 0.85);
      this.bass(at(2.5), prog.root * 2, 1.1 * bs, 0.6);
      this.chord(at(0), prog.notes, 3.6 * bs, bar % 2 === 0 ? 1 : 0.6);
    },

    /* ---------- 사이클(카운트인 · 듣기 · 따라치기) ---------- */
    _pushCycle(countIn) {
      const prev = this.cycles[this.cycles.length - 1];
      const startBar = prev ? prev.endBar : 0;
      const ci = countIn ? 1 : 0;
      const n = this.sectionBars;
      const cyc = {
        index: this.cycles.length,
        startBar: startBar,
        countInBars: ci,
        callStart: startBar + ci,
        respStart: startBar + ci + n,
        endBar: startBar + ci + n + n,
        dispatched: false,
        targets: null,
        result: null
      };
      this.cycles.push(cyc);
      if (this.cycles.length > 4) this.cycles.splice(0, this.cycles.length - 4);
      return cyc;
    },

    _cycleFor(bar) {
      for (let i = 0; i < this.cycles.length; i++) {
        const c = this.cycles[i];
        if (bar >= c.startBar && bar < c.endBar) return c;
      }
      const last = this.cycles[this.cycles.length - 1];
      if (!last) return null;
      if (bar >= last.endBar) {
        if (!this.loop) return null;
        return this._pushCycle(false);
      }
      return null;
    },

    _scheduleBar(bar, cyc, t) {
      const bs = this.beatSec();
      this.beatBar(t, bar);

      const inCycle = bar - cyc.startBar;
      if (inCycle < cyc.countInBars) {
        for (let b = 0; b < 4; b++) this.countCue(t + b * bs, b === 0);
        return;
      }
      if (this.click) {
        for (let b = 0; b < 4; b++) this.metro(t + b * bs, b === 0, b === 0 ? 0.9 : 0.65);
      }
      const inCall = bar < cyc.respStart;
      if (!inCall) return;

      const si = (bar - cyc.callStart) % this.sectionBars;
      const slot = this.slots[si];
      if (!slot) return;
      const now = this.ctx.currentTime;
      const items = slot.pat.byBar[slot.idx] || [];
      for (let i = 0; i < items.length; i++) {
        const nt = items[i].note;
        const when = t + items[i].pInBar * bs + (nt.o || 0) / 1000;
        if (when < now - 0.03) continue;
        this.guide(when, nt.acc >= 0.8);
      }
    },

    _schedule() {
      if (!this.running || !this.ctx) return;
      const horizon = this.ctx.currentTime + 0.7;
      let guard = 0;
      while (guard++ < 64) {
        const t = this.barTime(this.nextBar);
        if (t > horizon) break;
        const cyc = this._cycleFor(this.nextBar);
        if (!cyc) break;
        this._scheduleBar(this.nextBar, cyc, t);
        this.nextBar++;
      }
    },

    /* ---------- 재생 제어 ---------- */
    start(show, opts) {
      opts = opts || {};
      const ctx = this.ensure();
      this._halt(0.06);
      this.show = show;
      this.slots = show.slots;
      this.sectionBars = show.slots.length;
      if (opts.bpm) this.bpm = clamp(opts.bpm, 55, 150);
      if (opts.loop != null) this.loop = !!opts.loop;
      this.updateLatency();
      const now = ctx.currentTime;
      this.tGain.gain.cancelScheduledValues(now);
      this.tGain.gain.setValueAtTime(0.0001, now);
      this.tGain.gain.linearRampToValueAtTime(1, now + (opts.lead != null ? opts.lead : 0.5));
      this.beatGain.gain.value = this.beatOn ? this.beatVol : 0;
      this.t0 = now + (opts.lead != null ? opts.lead : 0.55);
      this.cycles = [];
      this.nextBar = 0;
      this.running = true;
      this._pushCycle(true);
      this._startVinyl();
      clearInterval(this.timer);
      this.timer = setInterval(() => this._schedule(), 25);
      this._schedule();
      return this.cycles[0];
    },

    _startVinyl() {
      if (this.beatStyle !== 'lofi' || !this.beatOn) return;
      const ctx = this.ctx;
      const s = ctx.createBufferSource();
      s.buffer = this.noiseBuf;
      s.loop = true;
      const f = ctx.createBiquadFilter();
      f.type = 'lowpass'; f.frequency.value = 780;
      const g = ctx.createGain(); g.gain.value = 0.018;
      s.connect(f); f.connect(g); g.connect(this.drumBus);
      s.start(this.t0);
      this.vinyl = s;
    },

    _halt(fade) {
      clearInterval(this.timer);
      this.timer = 0;
      if (!this.ctx || !this.tGain) return;
      const now = this.ctx.currentTime;
      const g = this.tGain.gain;
      try {
        g.cancelScheduledValues(now);
        g.setValueAtTime(g.value, now);
        g.linearRampToValueAtTime(0.0001, now + (fade || 0.12));
      } catch (e) { }
      this.nodes.forEach(n => {
        try { if (n.stop) n.stop(now + (fade || 0.12) + 0.02); } catch (e) { }
      });
      if (this.vinyl) {
        try { this.vinyl.stop(now + 0.05); } catch (e) { }
        this.vinyl = null;
      }
    },

    stop() {
      this.running = false;
      this._halt(0.14);
      this.cycles = [];
      this.nextBar = 0;
    },

    /* ---------- 판정 타깃 ---------- */
    targetsFor(cyc) {
      if (cyc.targets) return cyc.targets;
      const bs = this.beatSec();
      const out = [];
      this.slots.forEach((slot, si) => {
        const base = this.barTime(cyc.respStart + si);
        const items = slot.pat.byBar[slot.idx] || [];
        items.forEach(item => {
          const nt = item.note;
          out.push({
            i: out.length,
            slot: si,
            bar: si,
            noteIdx: item.i,
            pInBar: item.pInBar,
            acc: nt.acc,
            o: nt.o || 0,
            t: base + item.pInBar * bs + (nt.o || 0) / 1000,
            grade: null,
            d: null
          });
        });
      });
      cyc.targets = out;
      return out;
    },

    cycleAt(barF) {
      for (let i = this.cycles.length - 1; i >= 0; i--) {
        const c = this.cycles[i];
        if (barF >= c.startBar && barF < c.endBar) return c;
      }
      return null;
    },

    setBeats(o) {
      if (o.bpm != null) this.bpm = clamp(o.bpm, 55, 150);
      if (o.beatOn != null) this.beatOn = !!o.beatOn;
      if (o.beatVol != null) this.beatVol = clamp(o.beatVol, 0, 1);
      if (o.beatStyle) this.beatStyle = o.beatStyle;
      if (o.guideSound) this.guideSound = o.guideSound;
      if (o.click != null) this.click = !!o.click;
      if (this.beatGain) this.beatGain.gain.value = this.beatOn ? this.beatVol : 0;
    }
  });
})();
