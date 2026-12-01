/* Arena paint. Grass, river, and towers are original. Actors animate live. */
(function (root) {
  "use strict";
  const SA = root.StudyArena;
  const A = SA.ARENA;

  function hash(x, y) {
    let n = (x * 374761393 + y * 668265263) | 0;
    n = (n ^ (n >> 13)) * 1274126177;
    return ((n ^ (n >> 16)) >>> 0) / 4294967296;
  }
  function rr(ctx, x, y, w, h, r) {
    const a = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + a, y);
    ctx.arcTo(x + w, y, x + w, y + h, a);
    ctx.arcTo(x + w, y + h, x, y + h, a);
    ctx.arcTo(x, y + h, x, y, a);
    ctx.arcTo(x, y, x + w, y, a);
    ctx.closePath();
  }

  function Renderer(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.terrain = null;
    this.key = "";
  }

  Renderer.prototype.ensure = function () {
    const w = this.canvas.width;
    const h = this.canvas.height;
    const key = w + "x" + h;
    if (this.terrain && this.key === key) return;
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const ctx = c.getContext("2d");
    const s = w / A.W;
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#2f7d34");
    g.addColorStop(0.5, "#3c9440");
    g.addColorStop(1, "#2a7030");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < A.H; y++) {
      for (let x = 0; x < A.W; x++) {
        const n = hash(x, y);
        ctx.fillStyle = n > 0.72 ? "rgba(255,255,255,.05)" : n < 0.18 ? "rgba(0,0,0,.08)" : "rgba(0,0,0,0)";
        ctx.fillRect(x * s, y * s, s + 0.5, s + 0.5);
        if (n > 0.86) {
          ctx.fillStyle = "rgba(20,80,24,.55)";
          ctx.fillRect(x * s + s * 0.35, y * s + s * 0.62, 2, s * 0.22);
        }
      }
    }
    ctx.strokeStyle = "rgba(12,40,16,.16)";
    ctx.lineWidth = 1;
    for (let i = 0; i <= A.W; i++) {
      ctx.beginPath();
      ctx.moveTo(i * s + 0.5, 0);
      ctx.lineTo(i * s + 0.5, h);
      ctx.stroke();
    }
    for (let i = 0; i <= A.H; i++) {
      ctx.beginPath();
      ctx.moveTo(0, i * s + 0.5);
      ctx.lineTo(w, i * s + 0.5);
      ctx.stroke();
    }
    ctx.fillStyle = "rgba(196,148,84,.55)";
    [3.5, 14.5].forEach(function (lx) {
      ctx.fillRect((lx - 0.85) * s, 0, 1.7 * s, h);
    });
    const river = ctx.createLinearGradient(0, A.R0 * s, 0, A.R1 * s);
    river.addColorStop(0, "#8d6a3e");
    river.addColorStop(0.18, "#1a6fa3");
    river.addColorStop(0.5, "#3ec4ea");
    river.addColorStop(0.82, "#1a6fa3");
    river.addColorStop(1, "#8d6a3e");
    ctx.fillStyle = river;
    ctx.fillRect(0, A.R0 * s, w, (A.R1 - A.R0) * s);
    A.BRIDGES.forEach(function (b) {
      const x = b.x0 * s;
      const y = (A.R0 - 0.2) * s;
      const bw = (b.x1 - b.x0) * s;
      const bh = (A.R1 - A.R0 + 0.4) * s;
      ctx.fillStyle = "#6b3e1e";
      ctx.fillRect(x - 4, y, bw + 8, bh);
      ctx.fillStyle = "#d39a55";
      ctx.fillRect(x, y + 5, bw, bh - 10);
      ctx.strokeStyle = "rgba(80,40,12,.4)";
      ctx.lineWidth = Math.max(1, s * 0.04);
      for (let i = 0; i < 7; i++) {
        const py = y + 8 + ((bh - 16) * i) / 6;
        ctx.beginPath();
        ctx.moveTo(x + 3, py);
        ctx.lineTo(x + bw - 3, py);
        ctx.stroke();
      }
      ctx.strokeStyle = "#f5e6c8";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x + 2, y + 6);
      ctx.lineTo(x + 2, y + bh - 6);
      ctx.moveTo(x + bw - 2, y + 6);
      ctx.lineTo(x + bw - 2, y + bh - 6);
      ctx.stroke();
    });
    this.terrain = c;
    this.key = key;
  };

  Renderer.prototype.water = function (ctx, s, time) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, (A.R0 + 0.35) * s, A.W * s, (A.R1 - A.R0 - 0.7) * s);
    A.BRIDGES.forEach(function (b) {
      ctx.rect(b.x0 * s - 2, A.R0 * s, (b.x1 - b.x0) * s + 4, (A.R1 - A.R0) * s);
    });
    ctx.clip("evenodd");
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      const base = (A.R0 + 0.55 + i * 0.42) * s;
      ctx.moveTo(0, base);
      for (let x = 0; x <= A.W; x += 0.35) {
        ctx.lineTo(x * s, base + Math.sin(time * 1.8 + x * 0.85 + i) * s * 0.1);
      }
      ctx.strokeStyle = i % 2 ? "rgba(255,255,255,.45)" : "rgba(14,90,140,.35)";
      ctx.lineWidth = i % 2 ? 1.5 : 2;
      ctx.stroke();
    }
    ctx.restore();
  };

  Renderer.prototype.tower = function (ctx, t, s, time) {
    if (t.dead) {
      ctx.fillStyle = "rgba(0,0,0,.25)";
      ctx.beginPath();
      ctx.ellipse(t.x * s, t.y * s, s * 1.1, s * 0.35, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#6d675c";
      rr(ctx, t.x * s - s * 0.7, t.y * s - s * 0.4, s * 1.4, s * 0.55, 4);
      ctx.fill();
      ctx.strokeStyle = "#172033";
      ctx.stroke();
      return;
    }
    const king = t.towerKind === "king";
    const foot = (t.radius || (king ? 2 : 1.5)) * 2;
    const w = foot * s;
    const h = foot * s * (king ? 1.08 : 1.12);
    const x = t.x * s;
    const y = t.y * s;
    const team = t.side === "player" ? "#3b82f6" : "#ef4444";
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = "rgba(0,0,0,.28)";
    ctx.beginPath();
    ctx.ellipse(w * 0.06, s * 0.42, w * 0.62, w * 0.2, 0, 0, Math.PI * 2);
    ctx.fill();
    const top = -h * 0.62;
    const depth = Math.min(w, h) * 0.4;
    ctx.fillStyle = "#4a453e";
    ctx.beginPath();
    ctx.moveTo(w / 2, top + h);
    ctx.lineTo(w / 2 + depth, top + h - depth);
    ctx.lineTo(w / 2 + depth, top + depth * 0.35);
    ctx.lineTo(w / 2, top);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#172033";
    ctx.lineWidth = Math.max(2, s * 0.05);
    ctx.stroke();
    const stone = ctx.createLinearGradient(-w / 2, top, w / 2, top + h);
    stone.addColorStop(0, "#f7f1e6");
    stone.addColorStop(0.45, "#d9d0c3");
    stone.addColorStop(1, "#6d675c");
    ctx.beginPath();
    ctx.moveTo(-w / 2, top);
    ctx.lineTo(w / 2, top);
    ctx.lineTo(w / 2, top + h);
    ctx.lineTo(-w / 2, top + h);
    ctx.closePath();
    ctx.fillStyle = stone;
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#fbf7f0";
    ctx.beginPath();
    ctx.moveTo(-w / 2, top);
    ctx.lineTo(w / 2, top);
    ctx.lineTo(w / 2 + depth * 0.85, top - depth * 0.7);
    ctx.lineTo(-w / 2 + depth * 0.15, top - depth * 0.7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,.28)";
    ctx.fillRect(-w / 2 + 3, top + 4, w * 0.28, h * 0.45);
    ctx.strokeStyle = "rgba(40,30,20,.22)";
    ctx.lineWidth = 1;
    for (let i = 1; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(-w / 2 + 3, top + (h * i) / 4);
      ctx.lineTo(w / 2 - 3, top + (h * i) / 4);
      ctx.stroke();
    }
    ctx.fillStyle = "#6b3e22";
    rr(ctx, -w * 0.12, top + h * 0.45, w * 0.24, h * 0.4, 3);
    ctx.fill();
    const n = king ? 5 : 4;
    for (let i = 0; i < n; i++) {
      const mx = -w / 2 + 3 + (i * (w - 6)) / n;
      ctx.fillStyle = "#efe8dc";
      ctx.fillRect(mx, top - s * 0.16, (w - 6) / n - 3, s * 0.22);
      ctx.strokeStyle = "#172033";
      ctx.strokeRect(mx, top - s * 0.16, (w - 6) / n - 3, s * 0.22);
    }
    if (king) {
      ctx.save();
      ctx.translate(0, top + s * 0.55);
      ctx.rotate(t.swing > 0 ? -0.2 : 0);
      rr(ctx, -s * 0.1, -s * 0.45, s * 0.72, s * 0.26, 4);
      ctx.fillStyle = t.active || t.activateT > 0 ? "#1f2937" : "#6b7280";
      ctx.fill();
      ctx.strokeStyle = "#172033";
      ctx.stroke();
      ctx.restore();
    } else {
      ctx.save();
      ctx.translate(0, top + h * 0.28);
      ctx.scale(s / 52, s / 52);
      SA.drawActor(ctx, "archer", t.side, {
        gait: time, moving: false, swing: t.swing || 0,
        front: t.side !== "player", yaw: 0,
      });
      ctx.restore();
    }
    const wave = Math.sin(time * 3 + (t.side === "player" ? 1 : 2)) * 0.25;
    ctx.save();
    ctx.translate(0, top - s * 0.2);
    ctx.rotate(wave);
    ctx.fillStyle = team;
    ctx.fillRect(-1.5, 0, 3, s * 0.5);
    ctx.beginPath();
    ctx.moveTo(1.5, 0);
    ctx.quadraticCurveTo(s * 0.45, s * 0.12, 1.5, s * 0.28);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#172033";
    ctx.stroke();
    ctx.restore();
    const ratio = Math.max(0, t.hp / t.maxHp);
    const bw = w * 0.55;
    const by = top - s * 0.42;
    ctx.fillStyle = "#0f172a";
    rr(ctx, -bw / 2, by, bw, s * 0.14, 3);
    ctx.fill();
    ctx.fillStyle = ratio > 0.55 ? "#4ade80" : ratio > 0.28 ? "#fbbf24" : "#f87171";
    rr(ctx, -bw / 2, by, Math.max(0, bw * ratio), s * 0.14, 3);
    ctx.fill();
    ctx.restore();
  };

  Renderer.prototype.actor = function (ctx, u, s) {
    const diameter = Math.max(0.5, (u.radius || 0.5) * 2);
    const k = (diameter * s) / 40;
    const pop = u.deploy > 0 && u.deployMax ? Math.max(0.15, 1 - u.deploy / u.deployMax) : 1;
    const ease = pop < 1 ? 1 - Math.pow(1 - pop, 3) : 1;
    const px = u.x * s;
    const ground = u.y * s;
    const lift = (u.flying ? Math.sin((u.anim || 0) * 6) * s * 0.12 + s * 0.7 : (u.buried || 0) * diameter * s * 0.2) + (u.rooted ? s * 0.35 : 0);
    const ax = u.aimX || 0;
    const ay = u.aimY == null ? (u.side === "player" ? -1 : 1) : u.aimY;
    const am = Math.hypot(ax, ay) || 1;
    const yaw = Math.max(-1, Math.min(1, (ax / am) * 1.45));
    const front = ay / am > -0.2;
    const jx = u.jiggle > 0 ? Math.sin((u.jiggle || 0) * 60) * s * 0.2 : 0;
    const drop = (1 - ease) * diameter * s * 1.15;
    ctx.save();
    ctx.fillStyle = "rgba(0,0,0,.3)";
    ctx.beginPath();
    ctx.ellipse(px + s * 0.08, ground + s * 0.16, diameter * s * 0.7 * ease, diameter * s * 0.24 * ease, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = u.side === "player" ? "rgba(59,130,246,.28)" : "rgba(239,68,68,.28)";
    ctx.beginPath();
    ctx.ellipse(px, ground + s * 0.08, diameter * s * 0.42 * ease, diameter * s * 0.14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.translate(px + jx, ground - lift - drop);
    ctx.scale(k * ease, k * (0.82 + 0.18 * ease));
    SA.drawActor(ctx, u.visual, u.side, {
      gait: u.anim || 0,
      moving: u.moving && u.deploy <= 0,
      swing: u.swing || 0,
      flash: u.flash || 0,
      front: front,
      yaw: yaw,
    });
    ctx.restore();
    if (!u.dead && (u.hp < u.maxHp || u.hpShow > 0)) {
      const ratio = Math.max(0, u.hp / u.maxHp);
      const bw = Math.max(14, diameter * s * 0.9);
      const by = ground - lift - diameter * s * 1.35 * ease;
      ctx.fillStyle = "rgba(15,23,42,.8)";
      ctx.fillRect(px - bw / 2, by, bw, 4);
      ctx.fillStyle = ratio > 0.5 ? "#4ade80" : ratio > 0.25 ? "#fbbf24" : "#fb7185";
      ctx.fillRect(px - bw / 2, by, bw * ratio, 4);
      if (u.maxShield) {
        ctx.fillStyle = "#93c5fd";
        ctx.fillRect(px - bw / 2, by - 3, bw * Math.max(0, u.shield / u.maxShield), 2);
      }
    }
    if (u.deploy > 0) {
      ctx.strokeStyle = u.side === "player" ? "rgba(147,197,253,.95)" : "rgba(252,165,165,.95)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(px, ground, s * (0.45 + (1 - ease) * 0.8), (u.anim || 0) * 5, (u.anim || 0) * 5 + 4.2);
      ctx.stroke();
    }
  };

  Renderer.prototype.fx = function (ctx, fx, s) {
    const x = fx.x * s;
    const y = fx.y * s;
    const k = Math.min(1, fx.t / fx.life);
    ctx.save();
    ctx.globalAlpha = fx.kind === "poison" || fx.kind === "rage" || fx.kind === "grave" ? 0.28 + 0.1 * Math.sin(fx.t * 8) : 1 - k;
    if (fx.kind === "boom" || fx.kind === "slam" || fx.kind === "deploy") {
      const r = (fx.radius || 1.1) * s * (0.25 + k);
      ctx.strokeStyle = fx.kind === "boom" ? "#fb923c" : "#fff7d6";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.stroke();
      if (fx.kind === "boom") {
        ctx.fillStyle = "rgba(251,146,60,.35)";
        ctx.beginPath();
        ctx.arc(x, y, r * 0.6, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (fx.kind === "zap" || fx.kind === "bolt") {
      ctx.strokeStyle = "#fde68a";
      ctx.lineWidth = 3;
      ctx.beginPath();
      if (fx.x2 != null) {
        ctx.moveTo(x, y);
        const mx = (x + fx.x2 * s) / 2 + 8;
        const my = (y + fx.y2 * s) / 2 - 10;
        ctx.quadraticCurveTo(mx, my, fx.x2 * s, fx.y2 * s);
      } else ctx.arc(x, y, (fx.radius || 2) * s * (0.6 + k * 0.4), 0, Math.PI * 2);
      ctx.stroke();
    } else if (fx.kind === "freeze" || fx.kind === "poison" || fx.kind === "rage" || fx.kind === "tornado" || fx.kind === "grave" || fx.kind === "arrows") {
      const col = { freeze: "#7dd3fc", poison: "#84cc16", rage: "#fb7185", tornado: "#e2e8f0", grave: "#d6d3d1", arrows: "#f8fafc" }[fx.kind];
      ctx.strokeStyle = col;
      ctx.lineWidth = 2;
      ctx.setLineDash(fx.kind === "tornado" ? [6, 4] : []);
      ctx.beginPath();
      ctx.arc(x, y, (fx.radius || 2) * s, fx.t * 2, Math.PI * 2 + fx.t * 2);
      ctx.stroke();
    } else if (fx.kind === "void" || fx.kind === "vines" || fx.kind === "sky") {
      ctx.strokeStyle = fx.kind === "void" ? "#6d28d9" : fx.kind === "vines" ? "#16a34a" : "#fde68a";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(x, y, (fx.radius || 2) * s, 0, Math.PI * 2);
      ctx.stroke();
      if (fx.kind === "void") {
        ctx.fillStyle = "rgba(76,29,149,.28)";
        ctx.fill();
      }
    } else if (fx.kind === "voidhit") {
      ctx.strokeStyle = "#c4b5fd";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x, y - s * 1.4);
      ctx.lineTo(x, y);
      ctx.stroke();
    } else if (fx.kind === "snow") {
      ctx.fillStyle = "rgba(224,242,254,.55)";
      ctx.beginPath();
      ctx.arc(x, y, (fx.radius || 2) * s * (0.4 + k), 0, Math.PI * 2);
      ctx.fill();
    } else if (fx.kind === "dust") {
      ctx.fillStyle = "rgba(214,196,160,.8)";
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const spread = (0.2 + k) * (fx.radius || 0.5) * s;
        ctx.beginPath();
        ctx.ellipse(x + Math.cos(a) * spread, y + Math.sin(a) * spread * 0.4, s * 0.16 * (1 - k), s * 0.07, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (fx.kind === "poof") {
      ctx.fillStyle = "#f8fafc";
      for (let i = 0; i < 6; i++) {
        const a = i + k * 2;
        ctx.beginPath();
        ctx.arc(x + Math.cos(a) * k * s * 0.7, y + Math.sin(a) * k * s * 0.45 - k * 8, s * 0.1, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (fx.kind === "crown") {
      ctx.globalAlpha = 1;
      ctx.translate(x, y - k * s * 1.6);
      ctx.rotate(Math.sin(fx.t * 8) * 0.2);
      ctx.fillStyle = "#f5c451";
      ctx.beginPath();
      ctx.moveTo(-10, 6);
      ctx.lineTo(-10, -6);
      ctx.lineTo(-4, 1);
      ctx.lineTo(0, -10);
      ctx.lineTo(4, 1);
      ctx.lineTo(10, -6);
      ctx.lineTo(10, 6);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#172033";
      ctx.lineWidth = 2;
      ctx.stroke();
    } else if (fx.kind === "rubble") {
      ctx.fillStyle = "#a8a29e";
      for (let i = 0; i < 7; i++) {
        ctx.save();
        ctx.translate(x + (i - 3) * 7, y - k * 18 * (0.4 + (i % 3) * 0.2));
        ctx.rotate(i + k);
        ctx.fillRect(-3, -3, 6, 6);
        ctx.restore();
      }
    }
    ctx.restore();
  };

  Renderer.prototype.shot = function (ctx, p, s) {
    const x = p.x * s;
    const y = p.y * s;
    ctx.save();
    if (p.kind === "log" || p.style === "log") {
      ctx.translate(x, y);
      ctx.rotate(p.dir < 0 ? -0.15 : 0.15);
      ctx.fillStyle = "#c4894a";
      rr(ctx, -s * 0.95, -s * 0.2, s * 1.9, s * 0.4, 8);
      ctx.fill();
      ctx.strokeStyle = "#172033";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.strokeStyle = "rgba(90,40,10,.45)";
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath();
        ctx.moveTo(i * s * 0.28, -s * 0.16);
        ctx.lineTo(i * s * 0.28, s * 0.16);
        ctx.stroke();
      }
    } else if (p.kind === "snowball" || p.style === "snowball") {
      const ang = Math.atan2((p.ty || p.y) - (p.oy || p.y), (p.tx || p.x) - (p.ox || p.x));
      ctx.translate(x, y);
      ctx.rotate(ang);
      ctx.fillStyle = "rgba(186,230,253,.55)";
      ctx.beginPath();
      ctx.ellipse(-16, 0, 22, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#e0f2fe";
      ctx.beginPath();
      ctx.arc(0, 0, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(-3, -3, 4, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === "fireball" || p.kind === "rocket" || p.style === "fire" || p.style === "rocket") {
      const hot = p.kind === "rocket" || p.style === "rocket";
      const ang = Math.atan2((p.ty || p.y) - (p.oy || p.y), (p.tx || p.x) - (p.ox || p.x));
      ctx.translate(x, y);
      ctx.rotate(ang);
      const tail = ctx.createLinearGradient(hot ? -48 : -36, 0, 0, 0);
      tail.addColorStop(0, "rgba(251,146,60,0)");
      tail.addColorStop(1, hot ? "rgba(244,63,94,.9)" : "rgba(251,146,60,.95)");
      ctx.fillStyle = tail;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(hot ? -52 : -38, hot ? 8 : 6);
      ctx.lineTo(hot ? -52 : -38, hot ? -8 : -6);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = hot ? "rgba(244,63,94,.35)" : "rgba(251,146,60,.4)";
      ctx.beginPath();
      ctx.arc(0, 0, hot ? 16 : 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = hot ? "#fb7185" : "#fdba74";
      ctx.beginPath();
      ctx.arc(0, 0, hot ? 9 : 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fff7d6";
      ctx.beginPath();
      ctx.arc(-2, -2, 3, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === "barrel" || p.style === "barrel") {
      ctx.translate(x, y);
      ctx.rotate(0.4);
      ctx.fillStyle = "#92400e";
      rr(ctx, -s * 0.16, -s * 0.22, s * 0.32, s * 0.42, 4);
      ctx.fill();
      ctx.strokeStyle = "#172033";
      ctx.stroke();
    } else if (p.style === "boulder" || p.style === "bomb" || p.style === "shell") {
      ctx.fillStyle = p.style === "bomb" ? "#1f2937" : "#94a3b8";
      ctx.beginPath();
      ctx.arc(x, y, s * 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#172033";
      ctx.stroke();
    } else if (p.style === "zap" || p.style === "spark") {
      ctx.strokeStyle = "#fde68a";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x - 6, y + 2);
      ctx.lineTo(x, y - 7);
      ctx.lineTo(x + 3, y - 1);
      ctx.lineTo(x + 8, y - 8);
      ctx.stroke();
    } else {
      const ang = Math.atan2((p.ty || y) - p.y, (p.tx || x) - p.x);
      ctx.translate(x, y);
      ctx.rotate(ang);
      ctx.fillStyle = "#f8fafc";
      ctx.beginPath();
      ctx.moveTo(8, 0);
      ctx.lineTo(-6, 3);
      ctx.lineTo(-3, 0);
      ctx.lineTo(-6, -3);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#172033";
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    ctx.restore();
  };

  Renderer.prototype.draw = function (match, preview, time) {
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;
    const s = w / A.W;
    this.ensure();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const mag = match.shake || 0;
    ctx.save();
    if (mag > 0.2) ctx.translate(Math.sin(time * 46) * mag, Math.cos(time * 38) * mag * 0.65);
    ctx.drawImage(this.terrain, 0, 0);
    this.water(ctx, s, time);
    if (preview && preview.showZone) {
      ctx.fillStyle = "rgba(59,130,246,.18)";
      ctx.fillRect(0, A.R1 * s, w, (A.H - A.R1) * s);
      ctx.strokeStyle = "rgba(191,219,254,.7)";
      ctx.setLineDash([8, 6]);
      ctx.strokeRect(4, A.R1 * s + 4, w - 8, (A.H - A.R1) * s - 8);
      ctx.setLineDash([]);
    }
    const list = [];
    for (let i = 0; i < match.towers.length; i++) list.push(match.towers[i]);
    for (let i = 0; i < match.units.length; i++) if (!match.units[i].dead) list.push(match.units[i]);
    list.sort(function (a, b) { return a.y - b.y; });
    for (let i = 0; i < list.length; i++) {
      if (list[i].towerKind) this.tower(ctx, list[i], s, time);
      else this.actor(ctx, list[i], s);
    }
    for (let i = 0; i < match.units.length; i++) {
      const u = match.units[i];
      if (!u.rooted || u.dead) continue;
      ctx.strokeStyle = "#15803d";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(u.x * s, u.y * s);
      ctx.quadraticCurveTo(u.x * s + 10, u.y * s - s * 0.4, u.x * s, u.y * s - s * 0.9);
      ctx.stroke();
    }
    for (let i = 0; i < match.projectiles.length; i++) this.shot(ctx, match.projectiles[i], s);
    for (let i = 0; i < match.fx.length; i++) this.fx(ctx, match.fx[i], s);
    ctx.font = "700 " + Math.max(13, s * 0.38) + "px ArenaDisplay, Impact, sans-serif";
    ctx.textAlign = "center";
    ctx.lineJoin = "round";
    for (let i = 0; i < match.floaters.length; i++) {
      const f = match.floaters[i];
      ctx.globalAlpha = Math.max(0, 1 - f.t / f.life);
      ctx.lineWidth = 4;
      ctx.strokeStyle = "#172033";
      ctx.fillStyle = f.good ? "#f0abfc" : f.crit ? "#fb7185" : "#fff7ed";
      ctx.strokeText(f.text, f.x * s, f.y * s);
      ctx.fillText(f.text, f.x * s, f.y * s);
    }
    ctx.globalAlpha = 1;
    if (preview && preview.x != null) {
      ctx.strokeStyle = preview.valid ? "#86efac" : "#fca5a5";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(preview.x * s, preview.y * s, (preview.radius || 0.75) * s, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = preview.valid ? "rgba(134,239,172,.25)" : "rgba(252,165,165,.2)";
      ctx.fill();
    }
    ctx.restore();
  };

  SA.Renderer = Renderer;
})(typeof globalThis !== "undefined" ? globalThis : this);
