/* ============================================================
   랩 박자 훈련소 — engine.js
   Web Audio 실시간 합성 + 고정밀 스케줄러 (Call & Response 트랜스포트)
    - 오디오 클럭(ctx.currentTime) 하나로 합성·판정을 맞춥니다 (0ms 오차 스케줄링)
    - 마디 단위 lookahead 스케줄러: 25ms마다 0.7초 앞까지 예약
   ============================================================ */
(function () {
  const FLOW = (window.FLOW = window.FLOW || {});
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  const E = (FLOW.engine = {
    ctx: null,
    master: null, comp: null, drum: null, clickBus: null, guideBus: null,
    noiseBuf: null,
    nodes: new Set(),

    bpm: 90,
    pattern: null,
    loop: true,
    t0: 0,
    nextBar: 0,
    running: false,
    finished: false,
    cycles: [],
    timer: 0,
    latency: 0,

    /* ---------- 시간 ---------- */
    beatSec() { return 60 / this.bpm; },
    barSec() { return 240 / this.bpm; },
    barTime(bar) { return this.t0 + bar * this.barSec(); },
    nowBar() { return this.ctx ? (this.ctx.currentTime - this.t0) / this.barSec() : 0; },
    /* 사용자가 '들은' 시각: 출력 지연만큼 빼서 판정 (블루투스 이어폰도 어느 정도 보정) */
    tapTime() { return this.ctx ? this.ctx.currentTime - this.latency : 0; },

    ensure() {
      if (this.ctx) {
        if (this.ctx.state === 'suspended') this.ctx.resume().catch(function () { });
        return this.ctx;
      }
      const AC = window.AudioContext || window.webkitAudioContext;
      const ctx = new AC({ latencyHint: 'interactive' });
      const master = ctx.createGain();
      master.gain.value = 0.85;
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -15;
      comp.knee.value = 22;
      comp.ratio.value = 3.4;
      comp.attack.value = 0.004;
      comp.release.value = 0.2;
      const limiter = ctx.createWaveShaper();
      const curve = new Float32Array(2048);
      for (let i = 0; i < 2048; i++) {
        const x = i / 1024 - 1;
        curve[i] = Math.tanh(x * 1.15);
      }
      limiter.curve = curve;
      const drum = ctx.createGain(); drum.gain.value = 0.58;
      const clickBus = ctx.createGain(); clickBus.gain.value = 0.55;
      const guideBus = ctx.createGain(); guideBus.gain.value = 0.95;
      drum.connect(comp);
      clickBus.connect(comp);
      guideBus.connect(comp);
      comp.connect(limiter);
      limiter.connect(master);
      master.connect(ctx.destination);

      const len = Math.floor(ctx.sampleRate * 1.0);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;

      this.ctx = ctx;
      this.master = master;
      this.comp = comp;
      this.drum = drum;
      this.clickBus = clickBus;
      this.guideBus = guideBus;
      this.noiseBuf = buf;
      this.updateLatency();
      return ctx;
    },

    updateLatency() {
      const c = this.ctx;
      if (!c) return 0;
      const out = c.outputLatency || 0;
      const base = c.baseLatency || 0;
      this.latency = clamp(out || base || 0, 0, 0.35);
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

    /* ---------- 악기 ---------- */
    kick(t, v) {
      const ctx = this.ctx;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(165, t);
      o.frequency.exponentialRampToValueAtTime(47, t + 0.11);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.92 * v, t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.32);
      o.connect(g); g.connect(this.drum);
      o.start(t);
      this._track(o, t + 0.35);
      this._noise(t, 0.02, 'highpass', 1800, 0, 0.16 * v, this.drum);
    },

    snare(t, v) {
      this._noise(t, 0.17, 'bandpass', 1800, 0.9, 0.5 * v, this.drum);
      const o = this._osc('triangle', 190, t, 0.1, 0.22 * v, this.drum);
      o.frequency.exponentialRampToValueAtTime(150, t + 0.09);
    },

    hat(t, v, open) {
      this._noise(t, open ? 0.2 : 0.038, 'highpass', 7800, 0.6, 0.11 * v, this.drum);
      this._noise(t, open ? 0.16 : 0.03, 'bandpass', 10800, 0.8, 0.05 * v, this.drum);
    },

    /* 메트로놈 클릭 — 판정 기준이 되는 정박 */
    metro(t, strong, v) {
      const f = strong ? 1580 : 1120;
      this._osc('sine', f, t, strong ? 0.045 : 0.032, (strong ? 0.24 : 0.15) * v, this.clickBus);
      this._osc('square', f * 2, t, 0.012, 0.035 * v, this.clickBus);
    },

    /* 가이드 타격음 — 우드블록(보통) / 클랩 겹친 강타(악센트) */
    guide(t, acc) {
      const f = acc ? 1230 : 900;
      this._osc('sine', f, t, acc ? 0.1 : 0.062, (acc ? 0.62 : 0.4), this.guideBus);
      this._osc('sine', f * 2.62, t, acc ? 0.07 : 0.045, acc ? 0.16 : 0.1, this.guideBus);
      this._noise(t, acc ? 0.05 : 0.03, 'bandpass', acc ? 3000 : 2400, 1.6, acc ? 0.2 : 0.12, this.guideBus);
      if (acc) {
        /* 강세는 짧은 클랩을 겹쳐 '강/약'이 귀로 바로 구분되게 */
        for (let i = 0; i < 3; i++) {
          this._noise(t + i * 0.009, i === 2 ? 0.05 : 0.02, 'bandpass', 1400, 1.3, i === 2 ? 0.16 : 0.12, this.guideBus);
        }
      }
    },

    /* ---------- 반주 그루브 ---------- */
    groove(t, kind, bar) {
      const bs = this.beatSec();
      const at = b => t + b * bs;
      if (kind === 'halftime') {
        this.kick(at(0), 1);
        this.snare(at(2), 0.92);
        this.kick(at(2.5), 0.62);
        for (let b = 0; b < 4; b++) this.hat(at(b), 0.85, false);
        return;
      }
      if (kind === 'swing') {
        [0, 1.75, 2.5].forEach(b => this.kick(at(b), b === 0 ? 1 : 0.82));
        [1, 3].forEach(b => this.snare(at(b), 0.9));
        for (let b = 0; b < 4; b++) {
          this.hat(at(b), 1, false);
          this.hat(at(b + 2 / 3), 0.55, false);
        }
        return;
      }
      /* 기본 붐뱁 */
      const kicks = [0, 1.75, 2.5];
      if (bar % 4 === 3) kicks.push(3.75);
      kicks.forEach(b => this.kick(at(b), b === 0 ? 1 : 0.78));
      [1, 3].forEach(b => this.snare(at(b), 0.88));
      for (let b = 0; b < 4; b++) {
        this.hat(at(b), 1, false);
        this.hat(at(b + 0.5), 0.6, false);
      }
    },

    /* ---------- 사이클(카운트인 · CALL · RESPONSE) ---------- */
    _pushCycle(countIn) {
      const prev = this.cycles[this.cycles.length - 1];
      const startBar = prev ? prev.endBar : 0;
      const ci = countIn ? 1 : 0;
      const bars = this.pattern.bars;
      const callStart = startBar + ci;
      const respStart = callStart + bars;
      const endBar = respStart + bars;
      const cyc = {
        index: this.cycles.length,
        startBar: startBar,
        countInBars: ci,
        callStart: callStart,
        respStart: respStart,
        endBar: endBar,
        dispatched: false,
        targets: [],
        taps: [],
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
      const p = this.pattern;
      const inCycle = bar - cyc.startBar;

      /* 카운트인 마디: 1·2·3·4 클릭만 */
      if (inCycle < cyc.countInBars) {
        for (let b = 0; b < 4; b++) this.metro(t + b * bs, b === 0, b === 0 ? 1.25 : 0.95);
        return;
      }

      const barInPattern = bar - cyc.callStart;
      this.groove(t, p.groove || 'boombap', bar);
      for (let b = 0; b < 4; b++) this.metro(t + b * bs, b === 0, b === 0 ? 0.85 : 0.6);

      /* 가이드 타격은 CALL 구간에서만 — RESPONSE 때는 반주·메트로놈만 남습니다 */
      if (barInPattern >= 0 && barInPattern < p.bars) {
        const now = this.ctx.currentTime;
        for (let i = 0; i < p.notes.length; i++) {
          const nt = p.notes[i];
          const nb = Math.floor(nt.p / 4 + 1e-9);
          if (nb !== barInPattern) continue;
          const when = t + (nt.p - nb * 4) * bs + (nt.o || 0) / 1000;
          if (when < now - 0.03) continue;
          this.guide(when, nt.acc >= 0.8);
        }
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
    start(pattern, opts) {
      opts = opts || {};
      const ctx = this.ensure();
      this._halt(0.05);
      this.pattern = pattern;
      if (opts.bpm) this.bpm = clamp(opts.bpm, 50, 180);
      if (opts.loop != null) this.loop = !!opts.loop;
      this.updateLatency();
      const now = ctx.currentTime;
      this.master.gain.cancelScheduledValues(now);
      this.master.gain.setValueAtTime(0.85, now);
      this.t0 = now + (opts.lead != null ? opts.lead : 0.6);
      this.cycles = [];
      this.nextBar = 0;
      this.running = true;
      this.finished = false;
      this._pushCycle(true);
      clearInterval(this.timer);
      this.timer = setInterval(() => this._schedule(), 25);
      this._schedule();
      return this.cycles[0];
    },

    _halt(fade) {
      clearInterval(this.timer);
      this.timer = 0;
      if (!this.ctx || !this.master) return;
      const now = this.ctx.currentTime;
      const g = this.master.gain;
      try {
        g.cancelScheduledValues(now);
        g.setValueAtTime(g.value, now);
        g.linearRampToValueAtTime(0.0001, now + (fade || 0.12));
      } catch (e) { }
      this.nodes.forEach(n => {
        try { if (n.stop) n.stop(now + (fade || 0.12) + 0.02); } catch (e) { }
      });
    },

    stop() {
      this.running = false;
      this.finished = true;
      this._halt(0.12);
      this.pattern = null;
      this.cycles = [];
      this.nextBar = 0;
    },

    /* ---------- 판정용 타깃 ---------- */
    targetsFor(cyc) {
      if (cyc.targets && cyc.targets.length) return cyc.targets;
      const p = this.pattern;
      const bs = this.beatSec();
      const base = this.barTime(cyc.respStart);
      cyc.targets = p.notes.map((nt, i) => ({
        i: i,
        p: nt.p,
        acc: nt.acc,
        o: nt.o || 0,
        t: base + nt.p * bs + (nt.o || 0) / 1000,
        d: null,
        grade: null
      }));
      return cyc.targets;
    },

    cycleAt(barF) {
      for (let i = this.cycles.length - 1; i >= 0; i--) {
        const c = this.cycles[i];
        if (barF >= c.startBar && barF < c.endBar) return c;
      }
      return null;
    },

    /* 화면 테스트용 상태 */
    status() {
      return {
        running: this.running,
        bpm: this.bpm,
        latency: Math.round(this.latency * 1000),
        nowBar: Math.round(this.nowBar() * 1000) / 1000,
        cycles: this.cycles.length,
        nextBar: this.nextBar,
        loop: this.loop
      };
    }
  });
})();
