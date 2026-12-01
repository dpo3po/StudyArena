/* Original synthesized effects. No sampled game audio. */
(function (root) {
  "use strict";
  const SA = root.StudyArena;
  function Sfx() {
    this.ctx = null;
    this.on = true;
    this.volume = 0.7;
    this.master = null;
    this.last = {};
  }
  Sfx.prototype.ensure = function () {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.on ? this.volume : 0;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === "suspended") this.ctx.resume();
    this.master.gain.value = this.on ? this.volume : 0;
    return this.ctx;
  };
  Sfx.prototype.setVolume = function (v) {
    this.volume = Math.max(0, Math.min(1, v));
    if (this.master) this.master.gain.value = this.on ? this.volume : 0;
  };
  Sfx.prototype.env = function (peak, dur, type) {
    const ctx = this.ensure();
    if (!ctx || !this.on || this.volume <= 0) return null;
    const g = ctx.createGain();
    const t = ctx.currentTime;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.001, peak * this.volume), t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    const filter = ctx.createBiquadFilter();
    filter.type = type || "lowpass";
    filter.frequency.value = 1400;
    g.connect(filter);
    filter.connect(this.master);
    return { ctx: ctx, g: g, t: t, filter: filter };
  };
  Sfx.prototype.tone = function (freq, dur, type, peak, slide, filterFreq) {
    const bus = this.env(peak || 0.2, dur, "lowpass");
    if (!bus) return;
    if (filterFreq) bus.filter.frequency.value = filterFreq;
    const o = bus.ctx.createOscillator();
    o.type = type || "sine";
    o.frequency.setValueAtTime(freq, bus.t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq * slide), bus.t + dur);
    o.connect(bus.g);
    o.start(bus.t);
    o.stop(bus.t + dur + 0.02);
  };
  Sfx.prototype.noise = function (dur, peak, freq, type) {
    const bus = this.env(peak || 0.15, dur, type || "lowpass");
    if (!bus) return;
    bus.filter.frequency.value = freq || 700;
    const n = Math.floor(bus.ctx.sampleRate * dur);
    const buf = bus.ctx.createBuffer(1, Math.max(1, n), bus.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const src = bus.ctx.createBufferSource();
    src.buffer = buf;
    src.connect(bus.g);
    src.start(bus.t);
  };
  Sfx.prototype.allow = function (key, gap) {
    const now = performance.now();
    if (now - (this.last[key] || 0) < gap) return false;
    this.last[key] = now;
    return true;
  };
  Sfx.prototype.play = function (type) {
    if (!this.on || this.volume <= 0) return;
    if (type === "hit") {
      if (!this.allow("hit", 55)) return;
      this.noise(0.07, 0.22, 380, "bandpass");
      this.tone(140, 0.08, "sine", 0.28, 0.6, 500);
      return;
    }
    if (type === "arrow" || type === "shot") {
      if (!this.allow("shot", 50)) return;
      this.tone(720, 0.07, "triangle", 0.12, 1.6, 2200);
      this.noise(0.04, 0.06, 2400, "highpass");
      return;
    }
    if (type === "deploy") {
      this.tone(196, 0.16, "sine", 0.3, 1.7, 900);
      this.noise(0.08, 0.08, 600, "lowpass");
      return;
    }
    if (type === "fireball") { this.noise(0.22, 0.28, 420, "lowpass"); this.tone(180, 0.24, "sine", 0.22, 0.45, 500); return; }
    if (type === "rocket") { this.noise(0.38, 0.34, 240, "lowpass"); this.tone(90, 0.4, "sine", 0.3, 0.4, 300); return; }
    if (type === "snowball") { this.noise(0.16, 0.16, 900, "bandpass"); this.tone(520, 0.12, "sine", 0.1, 0.7, 1600); return; }
    if (type === "void") { this.tone(110, 0.35, "triangle", 0.18, 0.7, 400); this.tone(164, 0.3, "sine", 0.08, 1, 600); return; }
    if (type === "vines") { this.noise(0.2, 0.12, 500, "bandpass"); this.tone(220, 0.18, "triangle", 0.1, 0.8, 700); return; }
    if (type === "zap") { this.tone(640, 0.06, "triangle", 0.16, 1.8, 2400); this.noise(0.05, 0.08, 1800, "highpass"); return; }
    if (type === "lightning") { this.noise(0.12, 0.22, 900, "bandpass"); this.tone(240, 0.16, "sine", 0.2, 0.5, 800); return; }
    if (type === "towerhit") {
      if (!this.allow("tower", 80)) return;
      this.tone(98, 0.1, "sine", 0.22, 0.7, 400);
      return;
    }
    if (type === "crown" || type === "towerdown") {
      this.noise(0.35, 0.3, 280, "lowpass");
      this.tone(220, 0.4, "sine", 0.2, 0.4, 600);
      return;
    }
    if (type === "correct") { this.tone(523, 0.1, "sine", 0.16, 1, 2000); this.tone(659, 0.16, "sine", 0.14, 1, 2000); return; }
    if (type === "wrong") { this.tone(196, 0.16, "triangle", 0.12, 0.75, 500); return; }
    if (type === "win") { this.tone(392, 0.12, "sine", 0.16, 1, 1800); this.tone(523, 0.14, "sine", 0.16, 1, 1800); this.tone(659, 0.22, "sine", 0.16, 1, 1800); return; }
    if (type === "lose") { this.tone(330, 0.18, "sine", 0.14, 0.7, 800); this.tone(220, 0.28, "sine", 0.12, 0.8, 600); return; }
    if (type === "ui") this.tone(480, 0.05, "sine", 0.08, 1.1, 1600);
  };
  SA.Sfx = Sfx;
})(typeof globalThis !== "undefined" ? globalThis : this);
