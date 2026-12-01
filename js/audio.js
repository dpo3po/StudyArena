/* Small original effects made with oscillators. No sampled game audio. */
(function (root) {
  "use strict";
  const SA = root.StudyArena;
  function Sfx() {
    this.ctx = null;
    this.on = true;
    this.lastHit = 0;
  }
  Sfx.prototype.ensure = function () {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
    }
    if (this.ctx.state === "suspended") this.ctx.resume();
    return this.ctx;
  };
  Sfx.prototype.tone = function (freq, dur, type, gain, slide) {
    if (!this.on) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const t = ctx.currentTime;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type || "square";
    o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq * slide), t + dur);
    g.gain.setValueAtTime(gain || 0.05, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g);
    g.connect(ctx.destination);
    o.start(t);
    o.stop(t + dur + 0.02);
  };
  Sfx.prototype.noise = function (dur, gain) {
    if (!this.on) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const n = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, n, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < n; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const g = ctx.createGain();
    const f = ctx.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.value = 900;
    g.gain.value = gain || 0.08;
    src.connect(f);
    f.connect(g);
    g.connect(ctx.destination);
    src.start();
  };
  Sfx.prototype.play = function (type) {
    const now = performance.now();
    if (type === "hit" || type === "shot") {
      if (now - this.lastHit < 70) return;
      this.lastHit = now;
      if (type === "shot") this.tone(520, 0.06, "square", 0.03, 1.4);
      else this.tone(180, 0.05, "sawtooth", 0.04, 0.5);
      return;
    }
    if (type === "deploy") this.tone(240, 0.12, "triangle", 0.06, 1.8);
    else if (type === "spell" || type === "explode") this.noise(0.18, 0.07);
    else if (type === "crown") this.tone(523, 0.18, "square", 0.06, 1.5);
    else if (type === "correct") this.tone(660, 0.12, "triangle", 0.06, 1.4);
    else if (type === "wrong") this.tone(140, 0.16, "sawtooth", 0.05, 0.6);
    else if (type === "fight" || type === "banner") this.tone(392, 0.1, "square", 0.05, 1.2);
    else if (type === "ui") this.tone(480, 0.04, "square", 0.03, 1);
  };
  SA.Sfx = Sfx;
})(typeof globalThis !== "undefined" ? globalThis : this);
