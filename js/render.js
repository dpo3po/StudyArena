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
    g.addColorStop(0, "#1f8a3a");
    g.addColorStop(0.5, "#34b04a");
    g.addColorStop(1, "#1c7a34");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < A.H; y++) {
      for (let x = 0; x < A.W; x++) {
        const n = hash(x, y);
        ctx.fillStyle = (x + y) % 2 ? "rgba(255,255,220,.08)" : "rgba(8,70,24,.1)";
        ctx.fillRect(x * s, y * s, s + 0.5, s + 0.5);
        if (n > 0.78) {
          ctx.fillStyle = n > 0.94 ? "#f472b6" : n > 0.88 ? "#fde047" : "#86efac";
          ctx.beginPath();
          ctx.ellipse(x * s + s * 0.45, y * s + s * 0.55, n > 0.9 ? 2.4 : 3.4, 1.7, 0.3, 0, Math.PI * 2);
          ctx.fill();
          if (n > 0.9) {
            ctx.fillStyle = "#fff7ed";
            ctx.fillRect(x * s + s * 0.42, y * s + s * 0.5, 1.4, 1.4);
          }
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
    [3.5, 14.5].forEach(function (lx) {
      ctx.fillStyle = "#8a5a32";
      ctx.fillRect((lx - 1.15) * s, 0, 2.3 * s, h);
      ctx.fillStyle = "#e7c48a";
      ctx.fillRect((lx - 0.9) * s, 0, 1.8 * s, h);
      for (let ty = 0; ty < A.H; ty++) {
        const wear = hash(Math.floor(lx), ty);
        ctx.fillStyle = wear > 0.55 ? "rgba(90,60,30,.28)" : "rgba(255,255,255,.08)";
        ctx.fillRect((lx - 0.7) * s, ty * s + 2, 1.4 * s, s * 0.35);
      }
    });
    const river = ctx.createLinearGradient(0, A.R0 * s, 0, A.R1 * s);
    river.addColorStop(0, "#c4a574");
    river.addColorStop(0.16, "#0e7490");
    river.addColorStop(0.5, "#22d3ee");
    river.addColorStop(0.84, "#0e7490");
    river.addColorStop(1, "#c4a574");
    ctx.fillStyle = "#6b5344";
    ctx.fillRect(0, (A.R0 - 0.35) * s, w, s * 0.4);
    ctx.fillRect(0, (A.R1 - 0.05) * s, w, s * 0.4);
    ctx.fillStyle = "#d6d3d1";
    for (let px = 0; px < A.W; px += 0.7) {
      ctx.beginPath();
      ctx.ellipse(px * s, (A.R0 - 0.1) * s, 3, 1.6, 0, 0, Math.PI * 2);
      ctx.ellipse(px * s + 4, (A.R1 + 0.15) * s, 3, 1.6, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = river;
    ctx.fillRect(0, A.R0 * s, w, (A.R1 - A.R0) * s);
    ctx.fillStyle = "rgba(255,255,255,.45)";
    for (let px = 0; px < A.W; px += 0.55) {
      ctx.fillRect(px * s, (A.R0 + 0.15) * s, s * 0.22, 2);
      ctx.fillRect(px * s + 3, (A.R1 - 0.25) * s, s * 0.18, 2);
    }
    A.BRIDGES.forEach(function (b) {
      const x = b.x0 * s;
      const y = (A.R0 - 0.35) * s;
      const bw = (b.x1 - b.x0) * s;
      const bh = (A.R1 - A.R0 + 0.7) * s;
      ctx.fillStyle = "#7c4a22";
      ctx.fillRect(x - 6, y, bw + 12, bh);
      ctx.fillStyle = "#f0d2a0";
      ctx.fillRect(x, y + 6, bw, bh - 12);
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 2;
      ctx.strokeRect(x - 4, y + 2, bw + 8, bh - 4);
      const planks = Math.max(6, Math.floor(bh / 7));
      ctx.strokeStyle = "rgba(90,50,16,.55)";
      ctx.lineWidth = 1;
      for (let i = 0; i < planks; i++) {
        const py = y + 8 + ((bh - 16) * i) / (planks - 1);
        ctx.beginPath();
        ctx.moveTo(x + 2, py);
        ctx.lineTo(x + bw - 2, py);
        ctx.stroke();
      }
      ctx.strokeStyle = "#f8f1df";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x + 3, y + 8);
      ctx.lineTo(x + 3, y + bh - 8);
      ctx.moveTo(x + bw - 3, y + 8);
      ctx.lineTo(x + bw - 3, y + bh - 8);
      ctx.stroke();
      ctx.fillStyle = "#3f2a16";
      for (let i = 0; i < 4; i++) {
        const py = y + 10 + ((bh - 20) * i) / 3;
        ctx.fillRect(x - 2, py, 6, 5);
        ctx.fillRect(x + bw - 4, py, 6, 5);
      }
    });
    ctx.fillStyle = "#8d7358";
    ctx.fillRect(0, 0, s * 0.85, h);
    ctx.fillRect(w - s * 0.85, 0, s * 0.85, h);
    ctx.fillStyle = "rgba(34,120,48,.45)";
    for (let i = 0; i < 18; i++) {
      ctx.fillRect(1, i * s * 1.7, s * 0.28, s * 0.22);
      ctx.fillRect(w - s * 0.32, i * s * 1.7 + 4, s * 0.28, s * 0.22);
    }
    function lantern(lx, ly) {
      ctx.fillStyle = "#44403c";
      ctx.fillRect(lx, ly, 3, s * 0.28);
      ctx.fillStyle = "#fbbf24";
      ctx.beginPath();
      ctx.arc(lx + 1.5, ly + s * 0.32, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(253,224,71,.28)";
      ctx.beginPath();
      ctx.arc(lx + 1.5, ly + s * 0.32, 7, 0, Math.PI * 2);
      ctx.fill();
    }
    [2.4, 7.2, 12.2, 19.4, 24.6, 28.8].forEach(function (ty) {
      lantern(s * 0.28, ty * s);
      lantern(w - s * 0.42, ty * s);
    });
    ctx.fillStyle = "#3f3224";
    ctx.fillRect(0, 0, w, s * 0.55);
    ctx.fillRect(0, h - s * 0.55, w, s * 0.55);
    ctx.strokeStyle = "rgba(255,236,200,.35)";
    ctx.lineWidth = 1;
    for (let i = 0; i < 10; i++) {
      ctx.strokeRect(2, i * s * 0.7 + 2, s * 0.7, s * 0.55);
      ctx.strokeRect(w - s * 0.75, i * s * 0.7 + 2, s * 0.7, s * 0.55);
    }
    function bush(bx, by) {
      ctx.fillStyle = "#166534";
      ctx.beginPath();
      ctx.arc(bx, by, s * 0.22, 0, Math.PI * 2);
      ctx.arc(bx + s * 0.16, by + 2, s * 0.16, 0, Math.PI * 2);
      ctx.arc(bx - s * 0.14, by + 3, s * 0.14, 0, Math.PI * 2);
      ctx.fill();
    }
    [3.1, 8.8, 13.4, 19.6, 24.2, 28.4].forEach(function (ty) {
      bush(s * 1.15, ty * s);
      bush(w - s * 1.15, ty * s);
    });
    ctx.strokeStyle = "#d6d3d1";
    ctx.lineWidth = 2;
    for (let i = 1; i < 15; i++) {
      const py = i * s * 2.1;
      if (py > A.R0 * s - s && py < A.R1 * s + s) continue;
      ctx.beginPath();
      ctx.moveTo(s * 0.05, py);
      ctx.lineTo(s * 0.38, py);
      ctx.moveTo(w - s * 0.38, py);
      ctx.lineTo(w - s * 0.05, py);
      ctx.stroke();
    }
    function tree(tx, ty) {
      ctx.fillStyle = "#14532d";
      ctx.beginPath();
      ctx.moveTo(tx, ty - s * 0.85);
      ctx.lineTo(tx + s * 0.32, ty);
      ctx.lineTo(tx - s * 0.32, ty);
      ctx.fill();
      ctx.fillStyle = "#166534";
      ctx.beginPath();
      ctx.arc(tx, ty - s * 0.42, s * 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#78350f";
      ctx.fillRect(tx - s * 0.04, ty, s * 0.08, s * 0.18);
    }
    [2.2, 6.4, 11.2, 20.4, 25.6, 29.2].forEach(function (ty) {
      tree(s * 0.85, ty * s);
      tree(w - s * 0.85, ty * s);
    });
    ctx.fillStyle = "#78716c";
    [[1.3, 4.2], [16.6, 9.4], [1.2, 18.8], [16.7, 22.5], [2.1, 27.4], [15.8, 30.2]].forEach(function (rk) {
      ctx.beginPath();
      ctx.ellipse(rk[0] * s, rk[1] * s, s * 0.22, s * 0.12, 0.4, 0, Math.PI * 2);
      ctx.fill();
    });
    function banner(bx, by, color) {
      ctx.fillStyle = "#44403c";
      ctx.fillRect(bx, by, s * 0.06, s * 0.7);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(bx + s * 0.06, by + s * 0.05);
      ctx.lineTo(bx + s * 0.38, by + s * 0.16);
      ctx.lineTo(bx + s * 0.06, by + s * 0.32);
      ctx.fill();
    }
    banner(s * 0.5, s * 1.1, "#ef4444");
    banner(w - s * 0.9, s * 1.1, "#ef4444");
    banner(s * 0.5, h - s * 1.6, "#3b82f6");
    banner(w - s * 0.9, h - s * 1.6, "#3b82f6");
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
      ctx.strokeStyle = i % 2 ? "rgba(255,255,255,.62)" : "rgba(8,145,178,.4)";
      ctx.lineWidth = i % 2 ? 1.5 : 2;
      ctx.stroke();
    }
    ctx.restore();
  };

  function octagon(ctx, rx, ry) {
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = Math.PI / 8 + i * Math.PI / 4;
      const px = Math.cos(a) * rx;
      const py = Math.sin(a) * ry;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }

  Renderer.prototype.tower = function (ctx, t, s, time) {
    const king = t.towerKind === "king";
    const foot = (t.radius || (king ? 2 : 1.5)) * 2;
    const tilesTall = king ? 3.15 : 2.45;
    const team = t.side === "player" ? "#3b82f6" : "#e11d48";
    const teamDeep = t.side === "player" ? "#1e3a8a" : "#9f1239";
    const ratio = t.dead ? 0 : Math.max(0, t.hp / t.maxHp);
    ctx.save();
    ctx.translate(t.x * s, t.y * s);
    ctx.fillStyle = "rgba(0,0,0,.34)";
    ctx.beginPath();
    ctx.ellipse(s * 0.1, s * 0.34, foot * s * 0.46, foot * s * 0.15, 0, 0, Math.PI * 2);
    ctx.fill();
    if (t.dead) {
      ctx.fillStyle = "#6b6358";
      octagon(ctx, foot * s * 0.42, foot * s * 0.16);
      ctx.fill();
      ctx.strokeStyle = "#172033";
      ctx.lineWidth = 2;
      ctx.stroke();
      const bits = king ? 7 : 5;
      for (let i = 0; i < bits; i++) {
        const a = i * 1.3;
        ctx.save();
        ctx.translate(Math.cos(a) * foot * s * 0.22, Math.sin(a) * foot * s * 0.08);
        ctx.rotate(a);
        ctx.fillStyle = i % 2 ? "#a8a29e" : "#78716c";
        ctx.fillRect(-s * 0.16, -s * 0.1, s * 0.32, s * 0.18);
        ctx.strokeStyle = "#172033";
        ctx.strokeRect(-s * 0.16, -s * 0.1, s * 0.32, s * 0.18);
        ctx.restore();
      }
      ctx.restore();
      return;
    }
    const ground = s * 0.12;
    const crown = ground - tilesTall * s;
    const rx = foot * s * 0.56;
    const ry = rx * 0.36;
    const topW = rx * 2;
    const shaftW = topW;
    const topY = crown + s * 0.48;
    const botY = ground - s * 0.02;
    const cyl = ctx.createLinearGradient(-rx, 0, rx, 0);
    cyl.addColorStop(0, "#5c564e");
    cyl.addColorStop(0.18, "#f7f3ea");
    cyl.addColorStop(0.48, "#d9d1c4");
    cyl.addColorStop(0.78, "#8a8378");
    cyl.addColorStop(1, "#3f3a34");
    ctx.beginPath();
    ctx.rect(-rx, topY, rx * 2, botY - topY);
    ctx.fillStyle = cyl;
    ctx.fill();
    ctx.strokeStyle = "#172033";
    ctx.lineWidth = Math.max(1.6, s * 0.045);
    ctx.beginPath();
    ctx.moveTo(-rx, botY);
    ctx.lineTo(-rx, topY);
    ctx.moveTo(rx, botY);
    ctx.lineTo(rx, topY);
    ctx.stroke();
    ctx.save();
    ctx.beginPath();
    ctx.rect(-rx, topY, rx * 2, botY - topY);
    ctx.clip();
    ctx.strokeStyle = "rgba(55,44,32,.55)";
    ctx.lineWidth = 1;
    const rows = king ? 7 : 5;
    for (let i = 1; i < rows; i++) {
      const yy = botY + (topY - botY) * (i / rows);
      ctx.beginPath();
      ctx.moveTo(-rx, yy);
      ctx.quadraticCurveTo(0, yy + ry * 0.22, rx, yy);
      ctx.stroke();
    }
    for (let row = 0; row < rows; row++) {
      const y0 = botY + (topY - botY) * (row / rows);
      const y1 = botY + (topY - botY) * ((row + 1) / rows);
      const shift = row % 2 ? 0.5 : 0;
      for (let c = -3; c <= 3; c++) {
        const nx = (c + shift) / 3.2;
        if (Math.abs(nx) > 0.9) continue;
        ctx.beginPath();
        ctx.moveTo(nx * rx, y0);
        ctx.lineTo(nx * rx, y1);
        ctx.stroke();
      }
    }
    if (ratio < 0.7) {
      ctx.strokeStyle = "rgba(30,20,12,.9)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-rx * 0.2, botY - s * 0.2);
      ctx.lineTo(rx * 0.05, (botY + topY) / 2);
      ctx.lineTo(-rx * 0.1, topY + s * 0.4);
      ctx.stroke();
    }
    if (ratio < 0.4) {
      ctx.fillStyle = "rgba(20,14,10,.35)";
      ctx.fillRect(-rx, topY, rx * 2, botY - topY);
      ctx.fillStyle = "rgba(80,80,80,.35)";
      ctx.beginPath();
      ctx.ellipse(rx * 0.2, topY - s * 0.15, s * 0.22, s * 0.12, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    ctx.fillStyle = king ? "#f5c451" : "#c9843a";
    ctx.beginPath();
    ctx.ellipse(0, topY + ry * 0.15, rx * 1.02, ry * 0.55, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#172033";
    ctx.stroke();
    if (king) {
      ctx.fillStyle = "#f8d56a";
      ctx.beginPath();
      ctx.moveTo(-rx * 0.45, topY + ry * 0.2);
      ctx.lineTo(-rx * 0.22, topY - ry * 0.35);
      ctx.lineTo(0, topY + ry * 0.05);
      ctx.lineTo(rx * 0.22, topY - ry * 0.35);
      ctx.lineTo(rx * 0.45, topY + ry * 0.2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.ellipse(0, topY, rx * 0.92, ry * 0.85, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#f4efe4";
    ctx.fill();
    ctx.stroke();
    const merlons = king ? 7 : 5;
    for (let i = 0; i < merlons; i++) {
      const a = Math.PI * 0.15 + (i / (merlons - 1)) * Math.PI * 0.7;
      const mx = Math.cos(a) * rx * 0.82;
      const my = topY + Math.sin(a) * ry * 0.55;
      ctx.fillStyle = i % 2 ? "#efe8dc" : "#d9d0c2";
      ctx.fillRect(mx - s * 0.09, my - s * 0.26, s * 0.18, s * 0.26);
      ctx.strokeStyle = "#172033";
      ctx.strokeRect(mx - s * 0.09, my - s * 0.26, s * 0.18, s * 0.26);
    }
    if (king) {
      ctx.save();
      ctx.translate(0, topY + s * 0.08);
      const dir = t.side === "player" ? -1 : 1;
      ctx.rotate(t.swing > 0 ? dir * -0.2 : 0);
      rr(ctx, 0, -s * 0.08, s * 0.7 * (dir > 0 ? 1 : -1) > 0 ? s * 0.62 : s * 0.62, s * 0.16, 3);
      ctx.fillStyle = t.active || t.activateT > 0 ? "#1f2937" : "#4b5563";
      ctx.fillRect(dir > 0 ? 0 : -s * 0.62, -s * 0.08, s * 0.62, s * 0.16);
      ctx.strokeRect(dir > 0 ? 0 : -s * 0.62, -s * 0.08, s * 0.62, s * 0.16);
      ctx.restore();
    } else {
      ctx.save();
      ctx.translate(0, topY + ry * 0.2);
      ctx.scale(s / 72, s / 72);
      SA.drawActor(ctx, "archer", t.side, {
        gait: time, moving: false, swing: t.swing || 0,
        front: t.side !== "player", yaw: 0,
      });
      ctx.restore();
    }
    const wave = Math.sin(time * 3 + (t.side === "player" ? 1 : 2)) * 0.35;
    ctx.save();
    ctx.translate(-topW * 0.42, crown + s * 0.15);
    ctx.rotate(wave);
    ctx.fillStyle = teamDeep;
    ctx.fillRect(-1.2, 0, 2.4, s * 0.42);
    ctx.fillStyle = team;
    ctx.beginPath();
    ctx.moveTo(1.2, s * 0.05);
    ctx.lineTo(s * 0.38, s * 0.16);
    ctx.lineTo(1.2, s * 0.3);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#172033";
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.restore();
    const bw = shaftW * 0.7;
    const by = crown - s * 0.16;
    if (t.hpLag == null || t.hpLag < t.hp) t.hpLag = t.hp;
    t.hpLag += (t.hp - t.hpLag) * 0.08;
    ctx.fillStyle = "#0f172a";
    rr(ctx, -bw / 2, by, bw, s * 0.1, 2);
    ctx.fill();
    ctx.fillStyle = "rgba(248,113,113,.85)";
    rr(ctx, -bw / 2, by, Math.max(0, bw * Math.max(0, t.hpLag / t.maxHp)), s * 0.1, 2);
    ctx.fill();
    ctx.fillStyle = ratio > 0.55 ? "#4ade80" : ratio > 0.28 ? "#fbbf24" : "#f87171";
    rr(ctx, -bw / 2, by, Math.max(0, bw * ratio), s * 0.1, 2);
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
    const dying = !!u.dead;
    const fade = dying ? Math.max(0, (u.deathT || 0) / 0.45) : 1;
    ctx.save();
    if (u.canCloak && u.cloak > 0.5) ctx.globalAlpha = 0.22;
    if (dying) ctx.globalAlpha = fade;
    ctx.fillStyle = "rgba(28,18,12,.32)";
    ctx.beginPath();
    ctx.ellipse(px + s * 0.06, ground + s * 0.14, diameter * s * 0.72 * ease, diameter * s * 0.22 * ease * fade, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = u.side === "player" ? "rgba(37,99,235,.32)" : "rgba(190,40,48,.32)";
    ctx.beginPath();
    ctx.ellipse(px, ground + s * 0.06, diameter * s * 0.4 * ease, diameter * s * 0.13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.translate(px + jx, ground - lift - drop);
    const squash = u.jiggle > 0 ? 1 : 0;
    ctx.scale(k * ease * (1 + squash * 0.08) * (dying ? 1.15 - fade * 0.15 : 1), k * (0.82 + 0.18 * ease) * (1 - squash * 0.1) * fade);
    SA.drawActor(ctx, u.visual, u.side, {
      gait: u.anim || 0,
      moving: u.moving && u.deploy <= 0 && !dying,
      swing: dying ? 0 : (u.swing || 0),
      flash: u.flash || 0,
      front: front,
      yaw: yaw,
      squash: squash,
    });
    ctx.restore();
    if (!u.dead && (u.hp < u.maxHp || u.hpShow > 0)) {
      const ratio = Math.max(0, u.hp / u.maxHp);
      if (u.hpLag == null || u.hpLag < u.hp) u.hpLag = u.hp;
      u.hpLag += (u.hp - u.hpLag) * 0.12;
      const bw = Math.max(14, diameter * s * 0.9);
      const by = ground - lift - diameter * s * 1.35 * ease;
      ctx.fillStyle = "rgba(15,23,42,.8)";
      ctx.fillRect(px - bw / 2, by, bw, 4);
      ctx.fillStyle = "rgba(251,113,133,.9)";
      ctx.fillRect(px - bw / 2, by, bw * Math.max(0, u.hpLag / u.maxHp), 4);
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
      const r = (fx.radius || 1.1) * s * (0.35 + k * 0.85);
      const hot = fx.rocket ? "#fb7185" : "#fdba74";
      ctx.fillStyle = fx.rocket ? "rgba(244,63,94,.45)" : "rgba(251,146,60,.5)";
      ctx.beginPath();
      ctx.arc(x, y, r * (1 - k * 0.35), 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = hot;
      ctx.lineWidth = fx.rocket ? 5 : 3;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < (fx.rocket ? 10 : 7); i++) {
        const a = (i / 8) * Math.PI * 2 + k;
        ctx.fillStyle = i % 2 ? "#fff7ed" : hot;
        ctx.beginPath();
        ctx.arc(x + Math.cos(a) * r * k, y + Math.sin(a) * r * k * 0.55, s * 0.12, 0, Math.PI * 2);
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
    } else if (fx.kind === "tornado") {
      const rad = (fx.radius || 5.5) * s;
      ctx.strokeStyle = "rgba(226,232,240,.9)";
      ctx.lineWidth = 3;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.arc(x, y, rad * (0.35 + i * 0.22), fx.t * 6 + i, fx.t * 6 + i + 2.2);
        ctx.stroke();
      }
      ctx.fillStyle = "rgba(226,232,240,.18)";
      ctx.beginPath();
      ctx.arc(x, y, rad, 0, Math.PI * 2);
      ctx.fill();
    } else if (fx.kind === "freeze" || fx.kind === "poison" || fx.kind === "rage" || fx.kind === "grave" || fx.kind === "arrows") {
      const col = { freeze: "#7dd3fc", poison: "#84cc16", rage: "#fb7185", tornado: "#e2e8f0", grave: "#d6d3d1", arrows: "#f8fafc" }[fx.kind];
      ctx.strokeStyle = col;
      ctx.lineWidth = 2;
      ctx.setLineDash(fx.kind === "tornado" ? [6, 4] : []);
      ctx.beginPath();
      ctx.arc(x, y, (fx.radius || 2) * s, fx.t * 2, Math.PI * 2 + fx.t * 2);
      ctx.stroke();
    } else if (fx.kind === "void" || fx.kind === "vines" || fx.kind === "sky") {
      const rad = (fx.radius || 2) * s;
      if (fx.kind === "void") {
        let pulse = 0.15;
        for (let n = 1; n <= 3; n++) {
          const d = Math.abs(fx.t - n);
          if (d < 0.4) pulse = Math.max(pulse, 1 - d / 0.4);
        }
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(x, y, rad, fx.t * 2, fx.t * 2 + Math.PI * 1.4);
        ctx.stroke();
        ctx.fillStyle = "rgba(14,165,233," + (0.12 + pulse * 0.28) + ")";
        ctx.beginPath();
        ctx.arc(x, y, rad, 0, Math.PI * 2);
        ctx.fill();
        const beams = 6;
        for (let i = 0; i < beams; i++) {
          const a = (i / beams) * Math.PI * 2 + fx.t * 0.6;
          const bx = x + Math.cos(a) * rad * 0.55;
          const by = y + Math.sin(a) * rad * 0.35;
          ctx.globalAlpha = 0.25 + pulse * 0.75;
          const beam = ctx.createLinearGradient(bx, by - s * 6, bx, by);
          beam.addColorStop(0, "rgba(125,211,252,0)");
          beam.addColorStop(0.7, "rgba(56,189,248,.85)");
          beam.addColorStop(1, "rgba(224,242,254,1)");
          ctx.strokeStyle = beam;
          ctx.lineWidth = 3 + pulse * 5;
          ctx.beginPath();
          ctx.moveTo(bx, by - s * 6);
          ctx.lineTo(bx, by);
          ctx.stroke();
        }
      } else if (fx.kind === "vines") {
        ctx.strokeStyle = "#166534";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(x, y, rad * Math.min(1, 0.2 + fx.t * 1.4), 0, Math.PI * 2);
        ctx.stroke();
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2;
          const grow = Math.min(1, fx.t / 0.45);
          ctx.strokeStyle = i % 2 ? "#22c55e" : "#15803d";
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.quadraticCurveTo(x + Math.cos(a) * rad * 0.4, y - s * 0.4, x + Math.cos(a) * rad * grow, y + Math.sin(a) * rad * 0.45 * grow);
          ctx.stroke();
          ctx.fillStyle = "#4ade80";
          ctx.beginPath();
          ctx.ellipse(x + Math.cos(a) * rad * grow, y + Math.sin(a) * rad * 0.45 * grow, 5, 3, a, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        ctx.fillStyle = "rgba(30,41,59,.45)";
        ctx.beginPath();
        ctx.ellipse(x, y - s * 2.2, rad * 0.9, s * 0.45, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#fde68a";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(x, y, rad, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else if (fx.kind === "voidhit") {
      ctx.globalAlpha = 1 - k;
      const beam = ctx.createLinearGradient(x, y - s * 7, x, y);
      beam.addColorStop(0, "rgba(125,211,252,0)");
      beam.addColorStop(1, "#e0f2fe");
      ctx.strokeStyle = beam;
      ctx.lineWidth = 8 * (1 - k) + 2;
      ctx.beginPath();
      ctx.moveTo(x, y - s * 7);
      ctx.lineTo(x, y);
      ctx.stroke();
      ctx.fillStyle = "rgba(224,242,254,.8)";
      ctx.beginPath();
      ctx.arc(x, y, s * 0.35, 0, Math.PI * 2);
      ctx.fill();
    } else if (fx.kind === "vinewrap") {
      const grow = Math.min(1, fx.t / 0.35);
      ctx.strokeStyle = "#166534";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(fx.ox * s, fx.oy * s);
      ctx.quadraticCurveTo((x + fx.ox * s) / 2, y - s * 0.8, x, y);
      ctx.stroke();
      for (let i = 0; i < 3; i++) {
        ctx.strokeStyle = i === 1 ? "#4ade80" : "#15803d";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(x, y - s * 0.35, s * 0.38 * grow, s * (0.22 + i * 0.12) * grow, 0.4 * i, 0.2, Math.PI * 1.7);
        ctx.stroke();
        ctx.fillStyle = "#86efac";
        ctx.beginPath();
        ctx.ellipse(x + s * 0.2, y - s * (0.2 + i * 0.15), 6, 3.5, i, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (fx.kind === "trail") {
      ctx.globalAlpha = 1 - k;
      ctx.fillStyle = fx.style === "snowball" ? "#e0f2fe" : fx.style === "rocket" ? "#94a3b8" : "#fb923c";
      ctx.beginPath();
      ctx.arc(x, y, s * 0.18 * (1 - k * 0.5), 0, Math.PI * 2);
      ctx.fill();
    } else if (fx.kind === "scorch") {
      ctx.globalAlpha = 0.55 * (1 - k);
      ctx.fillStyle = fx.tint === "snowball" ? "rgba(186,230,253,.8)" : fx.tint === "zap" ? "rgba(253,224,71,.7)" : "rgba(68,32,16,.85)";
      ctx.beginPath();
      ctx.ellipse(x, y, (fx.radius || 1) * s * 0.7, (fx.radius || 1) * s * 0.28, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (fx.kind === "snow") {
      ctx.fillStyle = "rgba(224,242,254,.55)";
      ctx.beginPath();
      ctx.arc(x, y, (fx.radius || 2) * s * (0.4 + k), 0, Math.PI * 2);
      ctx.fill();
    } else if (fx.kind === "slash") {
      ctx.strokeStyle = "#f8fafc";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(x, y, s * 0.35 * (0.4 + k), -0.8, 1.4);
      ctx.stroke();
      ctx.fillStyle = "#fde68a";
      ctx.beginPath();
      ctx.arc(x, y, s * 0.08, 0, Math.PI * 2);
      ctx.fill();
    } else if (fx.kind === "splashring" || fx.kind === "impact") {
      const rad = (fx.radius || 0.6) * s * (0.4 + k);
      ctx.strokeStyle = fx.style === "ice" ? "#7dd3fc" : fx.style === "fire" ? "#fb923c" : fx.style === "boulder" ? "#cbd5e1" : "#fde68a";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(x, y, rad, 0, Math.PI * 2);
      ctx.stroke();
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
    ctx.fillStyle = "rgba(253,224,71,.28)";
    ctx.beginPath();
    ctx.arc(x, y, 7, 0, Math.PI * 2);
    ctx.fill();
    if (p.kind === "line") {
      ctx.strokeStyle = "#f472b6";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x - p.vx * s * 0.7, y - p.vy * s * 0.7);
      ctx.lineTo(x, y);
      ctx.stroke();
      ctx.fillStyle = "#fbcfe8";
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === "axe") {
      ctx.translate(x, y);
      ctx.rotate((p.gone || 0) * 9);
      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-s * 0.4, 0);
      ctx.lineTo(s * 0.4, 0);
      ctx.stroke();
      ctx.fillStyle = "#94a3b8";
      ctx.beginPath();
      ctx.arc(-s * 0.38, 0, s * 0.16, 0, Math.PI * 2);
      ctx.arc(s * 0.38, 0, s * 0.16, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#172033";
      ctx.stroke();
    } else if (p.kind === "log" || p.style === "log") {
      const barrel = !!p.spawn;
      const spin = (p.gone || 0) * (barrel ? 3.2 : 2.4);
      ctx.translate(x, y);
      ctx.fillStyle = "rgba(0,0,0,.28)";
      ctx.beginPath();
      ctx.ellipse(0, s * 0.22, (barrel ? 0.42 : 0.95) * s, s * 0.12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.rotate(spin);
      if (barrel) {
        ctx.fillStyle = "#a16207";
        rr(ctx, -s * 0.28, -s * 0.36, s * 0.56, s * 0.72, 6);
        ctx.fill();
        ctx.strokeStyle = "#172033";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.strokeStyle = "#f5e6c8";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-s * 0.22, -s * 0.12);
        ctx.lineTo(s * 0.22, -s * 0.12);
        ctx.moveTo(-s * 0.22, s * 0.12);
        ctx.lineTo(s * 0.22, s * 0.12);
        ctx.stroke();
      } else {
        ctx.fillStyle = "#d4a056";
        rr(ctx, -s * 1.05, -s * 0.22, s * 2.1, s * 0.44, 8);
        ctx.fill();
        ctx.strokeStyle = "#172033";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.strokeStyle = "rgba(90,40,10,.55)";
        ctx.lineWidth = 2;
        for (let i = -2; i <= 2; i++) {
          ctx.beginPath();
          ctx.moveTo(i * s * 0.32, -s * 0.16);
          ctx.lineTo(i * s * 0.32, s * 0.16);
          ctx.stroke();
        }
      }
    } else if (p.kind === "snowball" || p.style === "snowball") {
      const prog = Math.min(1, (p.gone || 0) / (p.total || 1));
      const lift = Math.sin(prog * Math.PI) * s * 2.6;
      const ball = s * 0.78;
      ctx.translate(x, y - lift);
      ctx.rotate(prog * 10);
      ctx.fillStyle = "rgba(186,230,253,.35)";
      ctx.beginPath();
      ctx.ellipse(-ball * 0.2, ball * 0.55, ball * 0.9, ball * 0.28, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#e0f2fe";
      ctx.beginPath();
      ctx.arc(0, 0, ball, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(-ball * 0.28, -ball * 0.32, ball * 0.28, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#0ea5e9";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, ball, 0, Math.PI * 2);
      ctx.stroke();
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
    } else if (p.style === "bomb" || p.style === "shell") {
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
    } else if (p.kind === "boulder" || p.style === "boulder") {
      ctx.fillStyle = "rgba(15,23,42,.28)";
      ctx.beginPath();
      ctx.ellipse(x, y + s * 0.32, s * 0.55, s * 0.16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.translate(x, y);
      ctx.rotate((p.gone || 0) * 5);
      ctx.fillStyle = "#64748b";
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#cbd5e1";
      ctx.beginPath();
      ctx.arc(-s * 0.16, -s * 0.16, s * 0.16, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#1e293b";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = "#475569";
      ctx.beginPath();
      ctx.moveTo(-s * 0.35, s * 0.1);
      ctx.lineTo(s * 0.35, -s * 0.1);
      ctx.stroke();
    } else {
      const ang = Math.atan2((p.ty || y) - p.y, (p.tx || x) - p.x);
      const st = p.style || "arrow";
      ctx.translate(x, y);
      ctx.rotate(ang);
      if (st === "bomb" || st === "shell") {
        ctx.fillStyle = st === "shell" ? "#78716c" : "#1f2937";
        ctx.beginPath();
        ctx.arc(0, 0, s * 0.22, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#f59e0b";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(s * 0.1, -s * 0.1);
        ctx.lineTo(s * 0.28, -s * 0.28);
        ctx.stroke();
      } else if (st === "fire") {
        ctx.fillStyle = "#fb923c";
        ctx.beginPath();
        ctx.arc(0, 0, s * 0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#fde68a";
        ctx.beginPath();
        ctx.arc(-s * 0.05, -s * 0.05, s * 0.08, 0, Math.PI * 2);
        ctx.fill();
      } else if (st === "ice") {
        ctx.fillStyle = "#7dd3fc";
        ctx.beginPath();
        ctx.moveTo(s * 0.28, 0);
        ctx.lineTo(-s * 0.1, s * 0.1);
        ctx.lineTo(-s * 0.02, 0);
        ctx.lineTo(-s * 0.1, -s * 0.1);
        ctx.closePath();
        ctx.fill();
      } else if (st === "zap" || st === "spark" || st === "beam") {
        ctx.strokeStyle = st === "beam" ? "#fb7185" : "#fde68a";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-s * 0.3, s * 0.08);
        ctx.lineTo(0, -s * 0.02);
        ctx.lineTo(-s * 0.08, 0);
        ctx.lineTo(s * 0.3, -s * 0.1);
        ctx.stroke();
      } else if (st === "bullet" || st === "dart" || st === "cannon") {
        ctx.fillStyle = st === "cannon" ? "#57534e" : "#e2e8f0";
        ctx.fillRect(-s * 0.16, -s * 0.05, s * 0.32, s * 0.1);
        ctx.fillStyle = "#fde68a";
        ctx.beginPath();
        ctx.arc(-s * 0.18, 0, s * 0.06, 0, Math.PI * 2);
        ctx.fill();
      } else {
        const flame = p.splash && st === "arrow";
        ctx.fillStyle = flame ? "#fb923c" : "#f8fafc";
        ctx.beginPath();
        ctx.moveTo(s * 0.28, 0);
        ctx.lineTo(-s * 0.16, s * 0.07);
        ctx.lineTo(-s * 0.06, 0);
        ctx.lineTo(-s * 0.16, -s * 0.07);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "#172033";
        ctx.lineWidth = 1;
        ctx.stroke();
      }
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
    let mag = match.shake || 0;
    for (let i = 0; i < match.towers.length; i++) {
      if (match.towers[i].flash > 0) mag = Math.max(mag, 1.6);
    }
    ctx.save();
    if (mag > 0.2) ctx.translate(Math.sin(time * 46) * mag, Math.cos(time * 38) * mag * 0.65);
    ctx.drawImage(this.terrain, 0, 0);
    this.water(ctx, s, time);
    if (preview && preview.showZone && !preview.spell) {
      ctx.fillStyle = "rgba(59,130,246,.14)";
      ctx.fillRect(0, A.R1 * s, w, (A.H - A.R1) * s);
      ctx.fillStyle = "rgba(220,38,38,.28)";
      ctx.fillRect(0, 0, w, A.R1 * s);
      const pockets = match.pockets("player");
      ctx.fillStyle = "rgba(59,130,246,.34)";
      for (let i = 0; i < pockets.length; i++) {
        const p = pockets[i];
        ctx.fillRect(p.x0 * s, p.y0 * s, (p.x1 - p.x0) * s, (p.y1 - p.y0) * s);
      }
    }
    for (let i = 0; i < match.fx.length; i++) if (match.fx[i].kind === "scorch") this.fx(ctx, match.fx[i], s);
    const list = [];
    for (let i = 0; i < match.towers.length; i++) list.push(match.towers[i]);
    for (let i = 0; i < match.units.length; i++) if (!match.units[i].dead || match.units[i].deathT > 0) list.push(match.units[i]);
    list.sort(function (a, b) { return a.y - b.y; });
    for (let i = 0; i < list.length; i++) {
      if (list[i].towerKind) this.tower(ctx, list[i], s, time);
      else this.actor(ctx, list[i], s);
    }
    if (SA.debugTargets) {
      ctx.save();
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 3]);
      const link = function (u) {
        if (!u || u.dead || !u.targetId) return;
        const t = match.findById(u.targetId);
        if (!t || t.dead) return;
        ctx.strokeStyle = u.side === "player" ? "rgba(56,189,248,.9)" : "rgba(251,113,133,.9)";
        ctx.beginPath();
        ctx.moveTo(u.x * s, u.y * s);
        ctx.lineTo(t.x * s, t.y * s);
        ctx.stroke();
      };
      for (let i = 0; i < match.units.length; i++) link(match.units[i]);
      for (let i = 0; i < match.towers.length; i++) link(match.towers[i]);
      ctx.restore();
    }
    for (let i = 0; i < match.units.length; i++) {
      const u = match.units[i];
      if (u.dead || u.beamX == null || u.projectile !== "beam") continue;
      const ramp = Math.max(0, Math.min(1, (u.ramp || 0) / (u.rampTime || 4)));
      const x1 = u.x * s;
      const y1 = u.y * s - s * 0.9;
      const x2 = u.beamX * s;
      const y2 = u.beamY * s;
      const w = 1.6 + ramp * 10;
      ctx.save();
      ctx.strokeStyle = "rgba(251,113,133," + (0.25 + ramp * 0.55) + ")";
      ctx.lineWidth = w + 7;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      ctx.strokeStyle = ramp > 0.65 ? "#fff7ed" : "#fb7185";
      ctx.lineWidth = w;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      ctx.fillStyle = "rgba(254,226,226," + (0.45 + ramp * 0.5) + ")";
      ctx.beginPath();
      ctx.arc(x2, y2, 5 + ramp * 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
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
    for (let i = 0; i < match.fx.length; i++) if (match.fx[i].kind !== "scorch") this.fx(ctx, match.fx[i], s);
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
      const ghosts = preview.ghosts || [{ x: preview.x, y: preview.y, visual: preview.visual, radius: preview.radius || 0.6 }];
      ctx.globalAlpha = preview.valid ? 0.62 : 0.4;
      if (!preview.valid) ctx.filter = "hue-rotate(-30deg) saturate(2.4)";
      if (!preview.spell) {
        ghosts.forEach(function (g) {
          const fake = {
            visual: g.visual || "knight", side: "player", x: g.x, y: g.y,
            radius: g.radius || 0.5, hp: 1, maxHp: 1, deploy: 0, aimX: 0, aimY: -1,
            anim: time, moving: false, swing: 0, flying: !!g.flying,
          };
          ctx.save();
          ctx.translate(0, g.flying ? -s * 0.45 : 0);
          this.actor(ctx, fake, s);
          ctx.restore();
          ctx.strokeStyle = preview.valid ? "rgba(134,239,172,.9)" : "rgba(252,165,165,.9)";
          ctx.lineWidth = 2;
          ctx.setLineDash([5, 4]);
          ctx.beginPath();
          ctx.ellipse(g.x * s, g.y * s, (g.radius || 0.5) * s * 1.15, (g.radius || 0.5) * s * 0.42, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
        }, this);
      }
      ctx.filter = "none";
      ctx.globalAlpha = 1;
      ctx.strokeStyle = preview.valid ? "#86efac" : "#fca5a5";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(preview.x * s, preview.y * s, (preview.radius || 0.75) * s, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = preview.valid ? "rgba(134,239,172,.18)" : "rgba(252,165,165,.16)";
      ctx.fill();
      ctx.font = "700 " + Math.max(12, s * 0.42) + "px ArenaText, sans-serif";
      ctx.textAlign = "center";
      ctx.lineWidth = 4;
      ctx.strokeStyle = "#172033";
      ctx.fillStyle = "#fff7ed";
      const ly = preview.y * s - s * 1.35;
      ctx.strokeText(preview.name || "", preview.x * s, ly);
      ctx.fillText(preview.name || "", preview.x * s, ly);
      ctx.font = "700 " + Math.max(10, s * 0.32) + "px ArenaText, sans-serif";
      ctx.strokeText("Lv 11", preview.x * s, ly + s * 0.38);
      ctx.fillText("Lv 11", preview.x * s, ly + s * 0.38);
    }
    ctx.restore();
  };

  SA.Renderer = Renderer;
})(typeof globalThis !== "undefined" ? globalThis : this);
