/* Live illustrated actors. Continuous walk and swing, original study-academy designs. */
(function (root) {
  "use strict";
  const SA = root.StudyArena;
  const INK = "#172033";

  function ink(ctx, w) {
    ctx.lineWidth = w || 3.2;
    ctx.strokeStyle = INK;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.stroke();
  }
  function ellipse(ctx, x, y, rx, ry, fill, wob) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.fillStyle = "rgba(255,255,255,.62)";
    ctx.beginPath();
    ctx.ellipse(x - rx * 0.32, y - ry * 0.4, rx * 0.55, ry * 0.42, -0.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(0,0,0,.34)";
    ctx.beginPath();
    ctx.ellipse(x + rx * 0.08, y + ry * 0.42, rx * 0.78, ry * 0.42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.beginPath();
    ctx.ellipse(x, y, rx * 0.9, ry * 0.9, 0, -1.15, 0.15);
    ctx.strokeStyle = "rgba(255,255,255,.55)";
    ctx.lineWidth = Math.max(1.1, Math.min(rx, ry) * 0.14);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ink(ctx, wob || 2.6);
  }
  function poly(ctx, pts, fill) {
    ctx.beginPath();
    ctx.moveTo(pts[0], pts[1]);
    for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ink(ctx, 3);
  }
  function limb(ctx, x1, y1, x2, y2, color, width) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.strokeStyle = INK;
    ctx.lineWidth = width + 3.2;
    ctx.lineCap = "round";
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  }
  function eye(ctx, x, y, mood) {
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(x, y, 1.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.fillRect(x - 0.4, y - 1.3, 1.1, 1.1);
  }
  function book(ctx, x, y, s, cover) {
    poly(ctx, [x, y, x + s, y - 2, x + s, y + s * 0.7, x, y + s * 0.75], cover || "#f8fafc");
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(x + 2, y + 2);
    ctx.lineTo(x + s - 2, y + 1);
    ctx.moveTo(x + 2, y + 5);
    ctx.lineTo(x + s - 3, y + 4);
    ctx.stroke();
  }

  function colors(team) {
    if (team === "neutral") {
      return {
        cloth: "#d6d3d1",
        deep: "#57534e",
        trim: "#f5f5f4",
        skin: "#f6c7a4",
        skinD: "#e0a67c",
        metal: "#e8eef6",
        metalD: "#94a3b8",
        gold: "#f5c451",
        wood: "#b47843",
        woodD: "#7a4a24",
        ink: INK,
      };
    }
    const blue = team !== "enemy";
    return {
      cloth: blue ? "#3b82f6" : "#ef4444",
      deep: blue ? "#1d4ed8" : "#b91c1c",
      trim: blue ? "#bfdbfe" : "#fecaca",
      skin: "#f6c7a4",
      skinD: "#e0a67c",
      metal: "#e8eef6",
      metalD: "#94a3b8",
      gold: "#f5c451",
      wood: "#b47843",
      woodD: "#7a4a24",
      ink: INK,
    };
  }

  function pose(state) {
    const t = state.gait || 0;
    const moving = !!state.moving;
    const swing = state.swing || 0;
    let phase = moving ? "walk" : "idle";
    let leg = moving ? Math.sin(t * 9) : 0;
    let arm = moving ? -leg * 0.9 : Math.sin(t * 2.2) * 0.12;
    let bob = moving ? Math.abs(Math.sin(t * 9)) * -4.5 : Math.sin(t * 2.3) * -1.6;
    let lunge = 0;
    if (swing > 0) {
      const p = 1 - Math.min(1, swing / 0.42);
      if (p < 0.34) {
        phase = "windup";
        arm = -1.7 * (p / 0.34);
        lunge = -6 * (p / 0.34);
      } else if (p < 0.56) {
        phase = "strike";
        const u = (p - 0.34) / 0.22;
        arm = -1.7 + 3.4 * u;
        lunge = -6 + 16 * u;
      } else {
        phase = "recoil";
        const u = (p - 0.56) / 0.44;
        arm = 1.7 * (1 - u);
        lunge = 10 * (1 - u);
      }
      bob -= 2.2;
      leg *= 0.2;
    }
    return {
      leg: leg,
      arm: arm,
      bob: bob,
      lunge: lunge,
      phase: phase,
      breath: 1 + Math.sin(t * 2.3) * 0.03,
      flap: Math.sin(t * (moving ? 13 : 5.5)),
      front: !!(state && state.front),
      yaw: (state && state.yaw) || 0,
    };
  }

  function weapon(ctx, kind, ang, C) {
    ctx.save();
    ctx.rotate(ang);
    if (kind === "sword" || kind === "big") {
      const len = kind === "big" ? 36 : 26;
      limb(ctx, 0, 2, len, -4, C.metal, kind === "big" ? 5 : 3.5);
      poly(ctx, [-2, -2, 8, -2, 8, 6, -2, 6], C.gold);
    } else if (kind === "pencil") {
      limb(ctx, 2, 4, 8, -22, "#facc15", 3.5);
      poly(ctx, [6, -22, 14, -30, 12, -18], "#f8fafc");
      poly(ctx, [4, 2, 12, 6, 6, 10], "#fb7185");
    } else if (kind === "musket") {
      limb(ctx, -2, 4, 32, -2, "#3f3a34", 4.5);
      ellipse(ctx, 30, -2, 3.2, 3.2, "#1c1917", 2);
    } else if (kind === "axe") {
      limb(ctx, 0, 6, 14, -18, C.wood, 3.5);
      ellipse(ctx, 18, -20, 8, 11, C.metal, 2.4);
    } else if (kind === "staff" || kind === "fire" || kind === "ice") {
      limb(ctx, 0, 8, 6, -28, C.wood, 3.5);
      ellipse(ctx, 6, -32, 6, 6, kind === "fire" ? "#fb7185" : kind === "ice" ? "#7dd3fc" : "#c4b5fd", 2.2);
    } else if (kind === "lance") {
      limb(ctx, -4, 10, 30, -30, C.wood, 3.5);
      poly(ctx, [28, -34, 38, -26, 26, -20], C.metal);
    } else if (kind === "club") {
      limb(ctx, 0, 8, 16, -8, C.woodD, 6);
      ellipse(ctx, 22, -12, 8, 8, C.wood, 2.4);
    } else if (kind === "bomb") {
      ellipse(ctx, 12, -4, 8, 8, "#1f2937", 2.4);
      limb(ctx, 16, -10, 22, -18, "#f59e0b", 2);
    } else if (kind === "boulder") {
      ellipse(ctx, 14, 0, 11, 11, "#9aa8ba", 2.6);
    } else if (kind === "pick") {
      limb(ctx, 0, 6, 16, -16, C.wood, 3.5);
      limb(ctx, 8, -12, 24, -6, C.metal, 3.5);
    } else if (kind === "spear") {
      limb(ctx, 0, 8, 8, -30, C.wood, 3);
      poly(ctx, [8, -36, 15, -26, 4, -26], C.metal);
    } else if (kind === "cannon") {
      poly(ctx, [2, -6, 24, -8, 24, 4, 2, 6], "#4b5563");
      ellipse(ctx, 2, 0, 5, 5, C.wood, 2);
    } else if (kind === "fist") {
      ellipse(ctx, 14, -2, 8, 8, C.metal, 2.4);
      ellipse(ctx, -4, 0, 7, 7, C.metalD, 2.2);
    } else if (kind === "zap") {
      limb(ctx, -8, 6, -2, -20, C.wood, 3);
      limb(ctx, 8, 6, 2, -20, C.wood, 3);
      ellipse(ctx, -2, -24, 4, 4, "#fde68a", 2);
      ellipse(ctx, 2, -24, 4, 4, "#fde68a", 2);
    }
    ctx.restore();
  }

  const PEOPLE = {
    knight: { body: "armor", hat: "helm", weapon: "sword", shield: 1 },
    archer: { body: "cloth", hat: "hood", weapon: "pencil", slim: 1 },
    musketeer: { body: "coat", hat: "tricorn", weapon: "musket" },
    "mini-pekka": { body: "armor", hat: "horns", weapon: "big", bulk: 1.12 },
    valkyrie: { body: "armor", hat: "wings", weapon: "axe", hair: "#f6e7a8" },
    barbarian: { body: "bare", hat: "hair", weapon: "sword", beard: 1, hair: "#e7b15a" },
    "elite-barbarian": { body: "bare", hat: "hair", weapon: "big", beard: 1, hair: "#e7b15a", bulk: 1.18 },
    witch: { body: "robe", hat: "point", weapon: "staff", skin: "#b6d98a", coat: "#6d28d9" },
    bomber: { body: "cloth", hat: "hood", weapon: "bomb", coat: "#334155" },
    wizard: { body: "robe", hat: "wizard", weapon: "fire", coat: "#2563eb" },
    "ice-wizard": { body: "robe", hat: "wizard", weapon: "ice", coat: "#7dd3fc", skin: "#e0f2fe" },
    "electro-wizard": { body: "robe", hat: "spike", weapon: "zap", coat: "#facc15" },
    princess: { body: "dress", hat: "tiara", weapon: "pencil", hair: "#f6e7a8" },
    miner: { body: "cloth", hat: "lamp", weapon: "pick", coat: "#57534e" },
    lumberjack: { body: "cloth", hat: "cap", weapon: "axe", coat: "#dc2626", beard: 1 },
    bowler: { body: "bare", hat: "cap", weapon: "boulder", bulk: 1.25, beard: 1, hair: "#7c4a1e" },
    giant: { body: "cloth", hat: "none", weapon: "club", bulk: 1.35, beard: 1, hair: "#8a5a32" },
    "royal-giant": { body: "cloth", hat: "crown", weapon: "cannon", bulk: 1.28, beard: 1 },
    pekka: { body: "armor", hat: "visor", weapon: "big", bulk: 1.35, coat: "#111827" },
    "mega-knight": { body: "armor", hat: "helm", weapon: "fist", bulk: 1.4, coat: "#3b2f63" },
    guard: { body: "bone", hat: "none", weapon: "spear", shield: 1 },
    firecracker: { body: "dress", hat: "hood", weapon: "fire", hair: "#fb7185", coat: "#9f1239", slim: 1 },
    hunter: { body: "coat", hat: "hood", weapon: "musket", coat: "#3f6212" },
    executioner: { body: "robe", hat: "hood", weapon: "axe", coat: "#7f1d1d" },
    zappy: { body: "cloth", hat: "spike", weapon: "zap", coat: "#facc15", slim: 1 },
    bandit: { body: "cloth", hat: "hood", weapon: "sword", coat: "#4c1d95", slim: 1 },
    "night-witch": { body: "robe", hat: "point", weapon: "staff", coat: "#1e1b4b", skin: "#b6d98a" },
    "royal-ghost": { body: "bone", hat: "hood", weapon: "sword", coat: "#312e81" },
    "magic-archer": { body: "cloth", hat: "hood", weapon: "pencil", coat: "#be185d", slim: 1, hair: "#f9a8d4" },
    "mother-witch": { body: "robe", hat: "point", weapon: "staff", coat: "#9d174d", skin: "#b6d98a" },
    fisherman: { body: "cloth", hat: "cap", weapon: "spear", coat: "#0f766e", beard: 1 },
    "cannon-cart": { body: "cloth", hat: "cap", weapon: "cannon", coat: "#57534e" },
    "battle-healer": { body: "dress", hat: "hood", weapon: "staff", coat: "#86efac", hair: "#f6e7a8" },
    "electro-giant": { body: "cloth", hat: "none", weapon: "club", bulk: 1.35, beard: 1, coat: "#facc15", hair: "#8a5a32" },
    "spirit-ground": { body: "robe", hat: "point", weapon: "staff", coat: "#7c3aed", hair: "#e9d5ff" },
    "boss-bandit": { body: "cloth", hat: "hood", weapon: "sword", coat: "#7f1d1d", bulk: 1.15 },
    ronin: { body: "cloth", hat: "hood", weapon: "big", coat: "#1e293b", hair: "#e2e8f0" },
    "archer-queen": { body: "cloth", hat: "crown", weapon: "pencil", hair: "#c084fc", coat: "#6b21a8", slim: 1 },
    "golden-knight": { body: "armor", hat: "crown", weapon: "sword", shield: 1, coat: "#f5c451" },
    "skeleton-king": { body: "bone", hat: "crown", weapon: "big", coat: "#1e3a8a" },
    monk: { body: "robe", hat: "hood", weapon: "staff", coat: "#f59e0b" },
    "little-prince": { body: "cloth", hat: "crown", weapon: "pencil", coat: "#38bdf8", slim: 1, hair: "#fde68a" },
    "goblin-doctor": { body: "coat", hat: "spike", weapon: "zap", coat: "#16a34a", slim: 1 },
    berserker: { body: "bare", hat: "hair", weapon: "sword", hair: "#ef4444", coat: "#991b1b", slim: 1 },
    "wall-breaker": { body: "cloth", hat: "hood", weapon: "bomb", coat: "#7c2d12", slim: 1 },
  };

  function hat(ctx, kind, C, spec) {
    if (kind === "helm") {
      ellipse(ctx, 0, -52, 12, 8, C.metal, 2.4);
      poly(ctx, [-14, -48, 14, -48, 12, -42, -12, -42], C.metalD);
    } else if (kind === "hood") {
      poly(ctx, [-13, -40, 0, -58, 13, -40, 10, -36, -10, -36], spec.coat || C.deep);
    } else if (kind === "tricorn") {
      ellipse(ctx, 0, -50, 16, 6, "#1f2937", 2.2);
      ellipse(ctx, -12, -46, 6, 3.5, "#1f2937", 2);
      ellipse(ctx, 12, -46, 6, 3.5, "#1f2937", 2);
    } else if (kind === "horns") {
      poly(ctx, [-14, -44, 14, -44, 12, -56, 4, -46, 0, -60, -4, -46, -12, -56], "#4b5568");
    } else if (kind === "wings") {
      ellipse(ctx, 0, -50, 10, 6, C.metal, 2);
      ellipse(ctx, -14, -54, 7, 3.5, C.gold, 2);
      ellipse(ctx, 14, -54, 7, 3.5, C.gold, 2);
    } else if (kind === "hair") {
      ellipse(ctx, 0, -52, 13, 8, spec.hair || "#e7b15a", 2.2);
    } else if (kind === "point" || kind === "wizard") {
      poly(ctx, [0, -68, 14, -40, -14, -40], spec.coat || "#2563eb");
      ellipse(ctx, 0, -40, 14, 4, spec.coat || "#2563eb", 2);
    } else if (kind === "spike") {
      limb(ctx, -8, -44, -12, -62, "#fde68a", 3);
      limb(ctx, 0, -46, 0, -66, "#fde68a", 3);
      limb(ctx, 8, -44, 12, -62, "#fde68a", 3);
    } else if (kind === "tiara") {
      poly(ctx, [-10, -46, -4, -58, 0, -48, 6, -60, 10, -46], C.gold);
    } else if (kind === "crown") {
      poly(ctx, [-12, -44, -12, -58, -4, -50, 0, -62, 4, -50, 12, -58, 12, -44], C.gold);
    } else if (kind === "lamp") {
      poly(ctx, [-12, -42, 12, -42, 10, -54, -10, -54], "#44403c");
      ellipse(ctx, 12, -52, 4, 4, "#fde68a", 2);
    } else if (kind === "cap") {
      poly(ctx, [-12, -44, 12, -44, 14, -52, -10, -54], spec.coat || "#dc2626");
      poly(ctx, [-2, -46, 16, -44, 16, -40, -2, -42], spec.coat || "#dc2626");
    } else if (kind === "visor") {
      poly(ctx, [-16, -40, 16, -40, 14, -58, -14, -58], "#0f172a");
      ctx.fillStyle = "#67e8f9";
      ctx.fillRect(-7, -50, 5, 3);
      ctx.fillRect(2, -50, 5, 3);
    }
  }

  function human(ctx, spec, P, C) {
    const bulk = spec.bulk || 1;
    const front = !!P.front;
    const yaw = P.yaw || 0;
    const coat = spec.coat || C.cloth;
    const skin = spec.body === "bone" ? "#f8fafc" : (spec.skin || C.skin);
    const pants = spec.body === "bone" ? "#e7e5e4" : "#334155";
    const bw = 15 * bulk;
    const bh = spec.body === "dress" ? 26 : 20;
    const fill = spec.body === "armor" ? C.metal : spec.body === "bare" ? skin : spec.body === "bone" ? "#f5f5f4" : coat;
    const step = P.leg * 8;
    const hx = yaw * 6;
    limb(ctx, -7 * bulk, -8, -8 * bulk + step, 3, pants, 6.2);
    limb(ctx, 7 * bulk, -8, 8 * bulk - step, 3, pants, 6.2);
    ellipse(ctx, -8 * bulk + step, 4.5, 4.6, 2.6, "#1e293b", 2);
    ellipse(ctx, 8 * bulk - step, 4.5, 4.6, 2.6, "#1e293b", 2);
    ctx.save();
    ctx.translate(hx * 0.25, 0);
    ctx.scale(1, P.breath || 1);
    poly(ctx, [-bw, -10 - bh, bw, -10 - bh, bw * 0.78, -8, -bw * 0.78, -8], fill);
    ctx.fillStyle = "rgba(255,255,255,.2)";
    ctx.beginPath();
    ctx.ellipse(-bw * 0.28, -10 - bh * 0.62, bw * 0.38, bh * 0.26, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(0,0,0,.16)";
    ctx.fillRect(-bw * 0.9, -14, bw * 1.8, 3.2);
    if (front) {
      ctx.fillStyle = C.gold;
      ctx.fillRect(-bw * 0.55, -15, bw * 1.1, 3);
      ctx.fillStyle = C.deep;
      ctx.beginPath();
      ctx.arc(0, -10 - bh * 0.55, 3.2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      poly(ctx, [-bw * 0.72, -8 - bh, bw * 0.72, -8 - bh, bw * 0.4, -12, -bw * 0.4, -12], C.deep);
    }
    ctx.restore();
    if (spec.shield && (front || yaw < 0.2)) {
      poly(ctx, [-bw - 10, -30, -bw + 2, -32, -bw + 2, -12, -bw - 10, -14], C.cloth);
      book(ctx, -bw - 8, -28, 7, "#fff");
    }
    const reach = P.lunge || 0;
    limb(ctx, -bw * 0.85, -12 - bh * 0.55, -bw - 2 + yaw * 4, -4 + P.arm * 7, skin, 4.6);
    limb(ctx, bw * 0.7, -18, bw * 0.9 + reach * 0.35, -6 - P.arm * 8, skin, 4.6);
    ctx.save();
    ctx.translate(bw * 0.85 + reach * 0.45 + hx, -20 - (front ? 0 : 4));
    weapon(ctx, spec.weapon, P.arm + (P.phase === "strike" ? 0.9 : P.phase === "windup" ? -1.15 : 0.1), C);
    ctx.restore();
    const hy = -16 - bh;
    ellipse(ctx, hx, hy, 12.5, 13, front ? skin : (spec.hair || skin), 2.4);
    if (front) {
      eye(ctx, hx - 4.5, hy - 1);
      eye(ctx, hx + 4.5, hy - 1);
      ctx.fillStyle = "rgba(0,0,0,.18)";
      ctx.beginPath();
      ctx.ellipse(hx, hy + 3.2, 2, 2.4, 0, 0, Math.PI * 2);
      ctx.fill();
      if (spec.beard) poly(ctx, [hx - 7, hy + 2, hx, hy + 12, hx + 7, hy + 2], spec.hair || "#7c4a1e");
      if (spec.hair && spec.hat !== "hair") {
        ctx.beginPath();
        ctx.arc(hx, hy - 2, 11, Math.PI, 0);
        ctx.fillStyle = spec.hair;
        ctx.fill();
      }
    } else {
      ellipse(ctx, hx, hy - 1, 11, 10, spec.hair || C.deep, 2);
    }
    ctx.save();
    ctx.translate(hx, 0);
    hat(ctx, spec.hat, C, spec);
    ctx.restore();
  }

  function goblin(ctx, P, C, tool) {
    limb(ctx, -6, -6, -7 + P.leg * 6, 2, "#3f6212", 4);
    limb(ctx, 6, -6, 7 - P.leg * 6, 2, "#3f6212", 4);
    ellipse(ctx, 0, -16, 12, 11, "#84cc16", 2.6);
    ellipse(ctx, -12, -20, 6, 3.2, "#65a30d", 2);
    ellipse(ctx, 12, -20, 6, 3.2, "#65a30d", 2);
    if (P.front) {
      eye(ctx, -4 + (P.yaw || 0), -17);
      eye(ctx, 4 + (P.yaw || 0), -17);
    } else {
      ellipse(ctx, (P.yaw || 0), -20, 8, 6, "#3f6212", 2);
    }
    ctx.save();
    ctx.translate(8, -12);
    weapon(ctx, tool, P.arm, C);
    ctx.restore();
  }

  function skeleton(ctx, P, big) {
    const s = big ? 1.35 : 1;
    ctx.save();
    ctx.scale(s, s);
    limb(ctx, -6, -6, -7 + P.leg * 6, 2, "#f8fafc", 4);
    limb(ctx, 6, -6, 7 - P.leg * 6, 2, "#f8fafc", 4);
    poly(ctx, [-8, -26, 8, -26, 6, -8, -6, -8], "#f8fafc");
    ellipse(ctx, 0, -36, 10, 11, "#f8fafc", 2.4);
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(-4, -37, 2.2, 0, Math.PI * 2);
    ctx.arc(4, -37, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.translate(8, -18);
    weapon(ctx, big ? "bomb" : "sword", P.arm, colors("player"));
    ctx.restore();
    ctx.restore();
  }

  function minion(ctx, P, armored) {
    const f = P.flap * 0.5;
    ctx.save();
    ctx.rotate(-0.5 + f);
    ellipse(ctx, -14, -6, 12, 5, armored ? "#64748b" : "#7c3aed", 2);
    ctx.restore();
    ctx.save();
    ctx.rotate(0.5 - f);
    ellipse(ctx, 14, -6, 12, 5, armored ? "#64748b" : "#7c3aed", 2);
    ctx.restore();
    ellipse(ctx, 0, -8, armored ? 11 : 9, armored ? 10 : 8, armored ? "#475569" : "#6d28d9", 2.4);
    eye(ctx, -3, -9);
    eye(ctx, 3, -9);
    if (armored) poly(ctx, [-8, -16, 8, -16, 6, -10, -6, -10], "#cbd5e1");
  }

  function bat(ctx, P) {
    const f = P.flap * 8;
    poly(ctx, [0, -2, -18, -12 - f, -6, 4], "#111827");
    poly(ctx, [0, -2, 18, -12 - f, 6, 4], "#111827");
    ellipse(ctx, 0, -2, 4.5, 4.5, "#1f2937", 2);
    ctx.fillStyle = "#fda4af";
    ctx.fillRect(-2, -3, 1.4, 1.4);
    ctx.fillRect(1, -3, 1.4, 1.4);
  }

  function dragon(ctx, P) {
    const f = P.flap * 0.45;
    ctx.save();
    ctx.translate(-6, -10);
    ctx.rotate(-0.5 + f);
    ellipse(ctx, 0, 0, 16, 6, "#fb923c", 2.2);
    ctx.restore();
    ctx.save();
    ctx.translate(8, -10);
    ctx.rotate(0.5 - f);
    ellipse(ctx, 0, 0, 16, 6, "#fb923c", 2.2);
    ctx.restore();
    ellipse(ctx, 0, -4, 13, 10, "#f97316", 2.6);
    ellipse(ctx, 12, -10, 7, 6, "#fdba74", 2.2);
    eye(ctx, 14, -11);
    if (P.arm > 0.4) {
      poly(ctx, [16, -8, 30, -4, 16, 0], "#fde68a");
    }
  }

  function balloon(ctx) {
    ellipse(ctx, 0, -22, 16, 18, "#ef4444", 2.8);
    ctx.fillStyle = "rgba(255,255,255,.35)";
    ctx.beginPath();
    ctx.ellipse(-5, -28, 5, 7, -0.5, 0, Math.PI * 2);
    ctx.fill();
    limb(ctx, -6, -6, -6, 8, "#78716c", 2);
    limb(ctx, 6, -6, 6, 8, "#78716c", 2);
    poly(ctx, [-12, 6, 12, 6, 10, 18, -10, 18], "#92400e");
    ellipse(ctx, 0, 14, 5, 5, "#1f2937", 2);
  }

  function golem(ctx, small, ice) {
    ctx.save();
    if (small) ctx.scale(0.72, 0.72);
    const body = ice ? "#bae6fd" : "#78716c";
    const head = ice ? "#e0f2fe" : "#a8a29e";
    poly(ctx, [-18, -8, 18, -8, 14, 4, -14, 4], body);
    poly(ctx, [-14, -28, 14, -28, 16, -8, -16, -8], body);
    ellipse(ctx, 0, -38, 12, 10, head, 2.4);
    ctx.fillStyle = ice ? "#0369a1" : "#7f1d1d";
    ctx.fillRect(-6, -40, 4, 4);
    ctx.fillRect(3, -40, 4, 4);
    if (!ice) {
      ctx.fillStyle = "#fb7185";
      ctx.fillRect(-4, -16, 8, 4);
    }
    ctx.restore();
  }

  function hound(ctx, pup) {
    ctx.save();
    if (pup) ctx.scale(0.55, 0.55);
    ellipse(ctx, -2, -8, 18, 12, "#9a3412", 2.6);
    ellipse(ctx, 16, -14, 8, 7, "#c2410c", 2.2);
    ctx.fillStyle = "#fdba74";
    ctx.fillRect(-10, -6, 4, 7);
    ctx.fillRect(0, -4, 4, 8);
    ctx.fillRect(8, -6, 4, 7);
    eye(ctx, 18, -15);
    ctx.restore();
  }

  function bush(ctx, P) {
    const w = Math.sin((P.flap || 0) * 2) * 1.5;
    ellipse(ctx, -8, -6 + w, 10, 8, "#166534", 2);
    ellipse(ctx, 8, -4 - w, 10, 8, "#15803d", 2);
    ellipse(ctx, 0, -12, 12, 10, "#22c55e", 2.2);
  }

  function glider(ctx, P) {
    const flap = Math.sin((P.flap || 0) * 8) * 6;
    ellipse(ctx, -16, -8 + flap, 14, 4, "#94a3b8", 2);
    ellipse(ctx, 16, -8 - flap, 14, 4, "#94a3b8", 2);
    ellipse(ctx, 0, -4, 10, 8, "#334155", 2.2);
    ellipse(ctx, 8, -8, 5, 4, "#fde68a", 2);
  }

  function spirit(ctx, P, body, head) {
    const b = Math.sin((P.flap || 0) * 2) * 2;
    ellipse(ctx, 0, b - 10, 8, 11, body || "#e0f2fe", 2.2);
    ellipse(ctx, 0, b - 20, 5, 5, head || "#7dd3fc", 2);
    eye(ctx, -2, b - 21);
    eye(ctx, 2, b - 21);
  }

  function sparky(ctx, P) {
    const glow = 0.5 + 0.5 * Math.sin((P.flap || 0) * 3);
    poly(ctx, [-18, -4, 18, -4, 16, 10, -16, 10], "#334155");
    ellipse(ctx, -10, 10, 5, 5, "#0f172a", 2);
    ellipse(ctx, 10, 10, 5, 5, "#0f172a", 2);
    ellipse(ctx, 0, -16, 8 + glow * 3, 8 + glow * 3, "#67e8f9", 2.2);
    limb(ctx, -6, -16, 0, -30, "#a5f3fc", 2.5);
    limb(ctx, 6, -16, 0, -30, "#a5f3fc", 2.5);
  }

  function mount(ctx, kind, P, C) {
    const col = kind === "boar" ? "#8a5a3b" : C.deep;
    limb(ctx, -16, -4, -18 + P.leg * 4, 6, col, 4.5);
    limb(ctx, 0, -4, 2 - P.leg * 4, 6, col, 4.5);
    limb(ctx, 10, -4, 12 + P.leg * 4, 6, col, 4.5);
    ellipse(ctx, 0, -12, 20, 10, col, 2.6);
    ellipse(ctx, 18, -18, 8, 6, col, 2.2);
    if (kind === "boar") limb(ctx, 22, -20, 30, -14, "#f6c7a4", 3);
    eye(ctx, 20, -19);
  }

  function prop(ctx, visual, C) {
    if (visual === "cannon") {
      poly(ctx, [-18, -2, 16, -2, 14, 12, -16, 12], C.wood);
      ellipse(ctx, -12, 12, 5, 5, "#44403c", 2);
      ellipse(ctx, 8, 12, 5, 5, "#44403c", 2);
      poly(ctx, [4, -10, 24, -12, 24, -2, 4, 0], "#4b5563");
    } else if (visual === "tesla") {
      poly(ctx, [-14, 0, 14, 0, 12, 14, -12, 14], "#57534e");
      limb(ctx, 0, 0, 0, -28, "#94a3b8", 4);
      ellipse(ctx, 0, -32, 7, 7, "#67e8f9", 2.2);
    } else if (visual === "mortar") {
      poly(ctx, [-16, 2, 16, 2, 14, 14, -14, 14], "#78716c");
      ctx.save();
      ctx.translate(0, -2);
      ctx.rotate(-0.8);
      poly(ctx, [0, -6, 22, -8, 22, 4, 0, 6], "#44403c");
      ctx.restore();
    } else if (visual === "inferno") {
      poly(ctx, [-14, -6, 14, -6, 12, 14, -12, 14], "#44403c");
      poly(ctx, [0, -34, 10, -6, -10, -6], "#fb7185");
      ellipse(ctx, 0, -14, 4, 4, "#fde68a", 2);
    } else if (visual === "bomb-tower") {
      poly(ctx, [-14, -8, 14, -8, 12, 14, -12, 14], "#57534e");
      ellipse(ctx, 0, -16, 8, 8, "#111827", 2.2);
      limb(ctx, 4, -22, 10, -30, "#f59e0b", 2);
    } else if (visual === "tombstone") {
      poly(ctx, [-12, 10, -12, -10, 0, -22, 12, -10, 12, 10], "#e7e5e4");
      ctx.fillStyle = INK;
      ctx.fillRect(-2, -8, 4, 10);
    } else if (visual === "goblin-hut") {
      poly(ctx, [-18, 0, 18, 0, 16, 14, -16, 14], "#a16207");
      poly(ctx, [-20, 0, 0, -22, 20, 0], "#7c2d12");
      poly(ctx, [-5, 2, 5, 2, 5, 14, -5, 14], "#1c1917");
    } else if (visual === "collector") {
      poly(ctx, [-16, 0, 16, 0, 14, 14, -14, 14], "#6d28d9");
      ellipse(ctx, 0, -10, 10, 10, "#e879f9", 2.4);
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(-3, -12, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawActor(ctx, visual, team, state) {
    const C = colors(team === "enemy" ? "enemy" : "player");
    const src = state || {};
    if (src.front == null) src.front = team === "enemy";
    const P = pose(src);
    ctx.save();
    if (src.flash > 0) ctx.filter = "brightness(" + (1.35 + src.flash * 3).toFixed(2) + ")";
    ctx.translate((P.yaw || 0) * 4 + (P.lunge || 0) * 0.15, P.bob);
    if (visual === "hog" || visual === "battle-ram") {
      mount(ctx, "boar", P, C);
      ctx.save();
      ctx.translate(0, -22);
      ctx.scale(0.72, 0.72);
      human(ctx, { body: "cloth", hat: "cap", weapon: "club", coat: C.cloth }, P, C);
      ctx.restore();
    } else if (visual === "prince" || visual === "dark-prince" || visual === "ram-rider") {
      const dark = visual === "dark-prince";
      const rider = visual === "ram-rider";
      mount(ctx, rider ? "boar" : "horse", P, dark ? { deep: "#111827", cloth: "#111827" } : C);
      ctx.save();
      ctx.translate(0, -24);
      ctx.scale(0.7, 0.7);
      human(ctx, { body: "armor", hat: "crown", weapon: dark ? "axe" : "lance", shield: dark, coat: dark ? "#111827" : C.cloth }, P, C);
      ctx.restore();
    } else if (visual === "bush") bush(ctx, P);
    else if (visual === "goblin") goblin(ctx, P, C, "sword");
    else if (visual === "goblin-machine") { goblin(ctx, P, C, "club"); ellipse(ctx, -8, 4, 4, 4, "#334155", 2); ellipse(ctx, 8, 4, 4, 4, "#334155", 2); }
    else if (visual === "demolisher") goblin(ctx, P, C, "bomb");
    else if (visual === "spear-goblin") goblin(ctx, P, C, "spear");
    else if (visual === "dart-goblin") goblin(ctx, P, C, "pencil");
    else if (visual === "skeleton") skeleton(ctx, P, false);
    else if (visual === "giant-skeleton") skeleton(ctx, P, true);
    else if (visual === "minion") minion(ctx, P, false);
    else if (visual === "mega-minion") minion(ctx, P, true);
    else if (visual === "bat") bat(ctx, P);
    else if (visual === "baby-dragon" || visual === "inferno-dragon" || visual === "electro-dragon" || visual === "phoenix" || visual === "spirit-dragon") dragon(ctx, P);
    else if (visual === "balloon") balloon(ctx);
    else if (visual === "flying-machine") glider(ctx, P);
    else if (visual === "golem" || visual === "elixir-golem") golem(ctx, false, false);
    else if (visual === "golemite") golem(ctx, true, false);
    else if (visual === "ice-golem") golem(ctx, false, true);
    else if (visual === "lava-hound") hound(ctx, false);
    else if (visual === "lava-pup") hound(ctx, true);
    else if (visual === "ice-spirit") spirit(ctx, P, "#e0f2fe", "#7dd3fc");
    else if (visual === "fire-spirit") spirit(ctx, P, "#fb923c", "#fde68a");
    else if (visual === "electro-spirit") spirit(ctx, P, "#fde68a", "#67e8f9");
    else if (visual === "heal-spirit") spirit(ctx, P, "#86efac", "#bbf7d0");
    else if (visual === "sparky") sparky(ctx, P);
    else if (PEOPLE[visual]) human(ctx, PEOPLE[visual], P, C);
    else prop(ctx, visual, C);
    ctx.restore();
  }

  function drawSpellGlyph(ctx, type) {
    ctx.save();
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.strokeStyle = INK;
    if (type === "zap" || type === "lightning") {
      ctx.strokeStyle = type === "lightning" ? "#facc15" : "#fde68a";
      ctx.beginPath();
      ctx.moveTo(-4, -14);
      ctx.lineTo(3, -2);
      ctx.lineTo(-3, 0);
      ctx.lineTo(6, 14);
      ctx.stroke();
      if (type === "lightning") {
        ctx.beginPath();
        ctx.moveTo(6, -12);
        ctx.lineTo(12, -2);
        ctx.lineTo(8, 0);
        ctx.lineTo(14, 10);
        ctx.stroke();
      }
    } else if (type === "snowball") {
      ctx.fillStyle = "#e0f2fe";
      ctx.beginPath();
      ctx.arc(0, 0, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#0284c7";
      ctx.stroke();
    } else if (type === "void") {
      ctx.fillStyle = "#4c1d95";
      ctx.beginPath();
      ctx.arc(0, 0, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#ddd6fe";
      ctx.stroke();
    } else if (type === "vines") {
      ctx.strokeStyle = "#166534";
      ctx.beginPath();
      ctx.moveTo(-8, 12);
      ctx.quadraticCurveTo(0, -4, 0, -14);
      ctx.moveTo(8, 12);
      ctx.quadraticCurveTo(2, 0, 6, -12);
      ctx.stroke();
    } else if (type === "fireball" || type === "rocket") {
      ctx.fillStyle = type === "rocket" ? "#e11d48" : "#f97316";
      ctx.beginPath();
      ctx.arc(0, 0, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fff7d6";
      ctx.beginPath();
      ctx.arc(-3, -3, 4, 0, Math.PI * 2);
      ctx.fill();
    } else if (type === "arrows") {
      ctx.strokeStyle = "#f8fafc";
      ctx.lineWidth = 2.4;
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.moveTo(-10, i * 5);
        ctx.lineTo(10, i * 5 - 6);
        ctx.stroke();
      }
    } else if (type === "poison") {
      ctx.fillStyle = "#84cc16";
      ctx.beginPath();
      ctx.arc(0, 2, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (type === "quake") {
      ctx.strokeStyle = "#a16207";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, 6, 0, Math.PI * 2);
      ctx.arc(0, 0, 12, 0.2, 2.4);
      ctx.stroke();
    } else if (type === "log") {
      ctx.fillStyle = "#a16207";
      ctx.fillRect(-16, -5, 32, 10);
      ctx.strokeRect(-16, -5, 32, 10);
    } else if (type === "tornado") {
      ctx.strokeStyle = "#e2e8f0";
      ctx.beginPath();
      ctx.arc(0, 0, 8, 0.4, 4.2);
      ctx.arc(0, 0, 13, 1, 5);
      ctx.stroke();
    } else if (type === "freeze") {
      ctx.strokeStyle = "#7dd3fc";
      ctx.beginPath();
      ctx.arc(0, 0, 11, 0, Math.PI * 2);
      ctx.moveTo(0, -14);
      ctx.lineTo(0, 14);
      ctx.moveTo(-12, 0);
      ctx.lineTo(12, 0);
      ctx.stroke();
    } else if (type === "poison") {
      ctx.fillStyle = "#84cc16";
      ctx.beginPath();
      ctx.arc(0, 2, 10, 0, Math.PI * 2);
      ctx.fill();
    } else if (type === "rage") {
      ctx.fillStyle = "#fb7185";
      ctx.beginPath();
      ctx.moveTo(0, -14);
      ctx.lineTo(11, 10);
      ctx.lineTo(-11, 10);
      ctx.fill();
    } else if (type === "barrel") {
      ctx.fillStyle = "#92400e";
      ctx.fillRect(-8, -12, 16, 24);
      ctx.strokeRect(-8, -12, 16, 24);
    } else if (type === "graveyard") {
      ctx.fillStyle = "#e7e5e4";
      ctx.beginPath();
      ctx.moveTo(-8, 10);
      ctx.lineTo(-8, -4);
      ctx.quadraticCurveTo(0, -18, 8, -4);
      ctx.lineTo(8, 10);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.strokeStyle = "#e2e8f0";
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0.2, 5.4);
      ctx.stroke();
    }
    ctx.restore();
  }

  SA.drawActor = drawActor;
  SA.drawSpellGlyph = drawSpellGlyph;
})(typeof globalThis !== "undefined" ? globalThis : this);
