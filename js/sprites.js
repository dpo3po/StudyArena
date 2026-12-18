/* Original miniature fighters. Layered parts, team colors, and procedural motion. */
(function (root) {
  "use strict";
  const SA = root.StudyArena;

  function colors(team) {
    if (team === "neutral") {
      return {
        cloth: "#c4b8a8", deep: "#5c5348", trim: "#f4efe6",
        skin: "#f0c2a0", skinD: "#c98462", metal: "#e7edf5", metalD: "#8b97a8",
        gold: "#e8b84a", bronze: "#c9843a", wood: "#b47843", woodD: "#6b3f22",
        ink: "#3f342c", rim: "rgba(255,248,235,.72)",
      };
    }
    const blue = team !== "enemy";
    return {
      cloth: blue ? "#2f6fed" : "#d7263d",
      deep: blue ? "#1e3a8a" : "#7f1d1d",
      trim: blue ? "#f0c14b" : "#d97706",
      skin: "#f0c2a0",
      skinD: "#c98462",
      metal: blue ? "#dbe7f8" : "#f3d2c4",
      metalD: blue ? "#7f93b0" : "#a56b58",
      gold: blue ? "#f0c14b" : "#e8a317",
      bronze: "#c9843a",
      wood: "#b47843",
      woodD: "#6b3f22",
      ink: blue ? "#1e3a5f" : "#4a1c18",
      rim: "rgba(255,248,235,.7)",
    };
  }

  function stroke(ctx, color, w) {
    ctx.strokeStyle = color;
    ctx.lineWidth = w || 2.2;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.stroke();
  }

  function blob(ctx, x, y, rx, ry, fill, ink) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    const g = ctx.createLinearGradient(x - rx, y - ry, x + rx * 0.4, y + ry);
    g.addColorStop(0, "#ffffff");
    g.addColorStop(0.18, fill);
    g.addColorStop(1, fill);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.fillStyle = "rgba(255,255,255,.38)";
    ctx.beginPath();
    ctx.ellipse(x - rx * 0.28, y - ry * 0.38, rx * 0.55, ry * 0.36, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(40,24,16,.22)";
    ctx.beginPath();
    ctx.ellipse(x + rx * 0.1, y + ry * 0.48, rx * 0.85, ry * 0.42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    stroke(ctx, ink || "#3f342c", 2.1);
  }

  function plate(ctx, pts, fill, ink) {
    ctx.beginPath();
    ctx.moveTo(pts[0], pts[1]);
    for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    stroke(ctx, ink || "#3f342c", 2.1);
  }

  function limb(ctx, x1, y1, x2, y2, color, width, ink) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.strokeStyle = ink || "#3f342c";
    ctx.lineWidth = width + 2.4;
    ctx.lineCap = "round";
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x1, y1 - width * 0.15);
    ctx.lineTo(x2, y2 - width * 0.15);
    ctx.strokeStyle = "rgba(255,255,255,.28)";
    ctx.lineWidth = Math.max(1, width * 0.28);
    ctx.stroke();
  }

  function eye(ctx, x, y) {
    ctx.fillStyle = "#fffaf4";
    ctx.beginPath();
    ctx.ellipse(x, y, 2.1, 2.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#1f2937";
    ctx.beginPath();
    ctx.arc(x + 0.3, y + 0.2, 1.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.fillRect(x - 0.2, y - 1.1, 0.9, 0.9);
  }

  function ease(t) {
    t = Math.max(0, Math.min(1, t));
    return t * t * (3 - 2 * t);
  }

  function pose(state) {
    const t = state.gait || 0;
    const moving = !!state.moving;
    const swing = state.swing || 0;
    const stride = moving ? Math.sin(t * 8.4) : 0;
    let phase = moving ? "walk" : "idle";
    let leg = stride;
    let arm = moving ? -stride * 0.85 : Math.sin(t * 2.1) * 0.1;
    let bob = moving ? Math.abs(Math.sin(t * 8.4)) * -3.6 : Math.sin(t * 2.15) * -1.5;
    let lunge = 0;
    if (swing > 0) {
      const p = 1 - Math.min(1, swing / 0.42);
      if (p < 0.32) {
        phase = "windup";
        const u = ease(p / 0.32);
        arm = -1.55 * u;
        lunge = -5 * u;
      } else if (p < 0.58) {
        phase = "strike";
        const u = ease((p - 0.32) / 0.26);
        arm = -1.55 + 3.3 * u;
        lunge = -5 + 15 * u;
      } else {
        phase = "recoil";
        const u = ease((p - 0.58) / 0.42);
        arm = 1.55 * (1 - u);
        lunge = 9 * (1 - u);
      }
      bob -= 1.6;
      leg *= 0.15;
    }
    return {
      leg: leg,
      arm: arm,
      bob: bob,
      lunge: lunge,
      phase: phase,
      breath: 1 + Math.sin(t * 2.15) * 0.028,
      flap: Math.sin(t * (moving ? 12 : 5.2)),
      sway: Math.sin(t * (moving ? 7.2 : 2.4)) * (moving ? 5 : 2),
      spin: t * (moving ? 10 : 1.2),
      front: !!(state && state.front),
      yaw: (state && state.yaw) || 0,
    };
  }

  function weapon(ctx, kind, ang, C) {
    ctx.save();
    ctx.rotate(ang);
    const ink = C.ink;
    if (kind === "sword" || kind === "big") {
      const len = kind === "big" ? 38 : 27;
      limb(ctx, 0, 3, len, -5, "#f8fafc", kind === "big" ? 4.4 : 3.2, ink);
      plate(ctx, [-3, -3, 7, -3, 7, 5, -3, 5], C.gold, ink);
      ctx.fillStyle = C.trim;
      ctx.fillRect(8, -2, 3, 3);
    } else if (kind === "pencil") {
      limb(ctx, 2, 5, 9, -22, "#f5c542", 3.2, ink);
      plate(ctx, [7, -22, 15, -31, 13, -18], "#fff7ed", ink);
      plate(ctx, [3, 3, 11, 7, 6, 11], "#fb7185", ink);
    } else if (kind === "musket") {
      limb(ctx, -2, 4, 30, -3, "#5c4636", 4.2, ink);
      blob(ctx, 31, -3, 3.2, 3.2, "#292524", ink);
      plate(ctx, [6, 2, 14, 1, 14, 7, 6, 8], C.bronze, ink);
    } else if (kind === "axe") {
      limb(ctx, 0, 7, 13, -18, C.wood, 3.2, ink);
      blob(ctx, 18, -20, 8, 11, C.metal, ink);
      ctx.fillStyle = C.gold;
      ctx.fillRect(12, -22, 3, 8);
    } else if (kind === "staff" || kind === "fire" || kind === "ice") {
      limb(ctx, 0, 9, 5, -28, C.wood, 3.2, ink);
      const gem = kind === "fire" ? "#fb7185" : kind === "ice" ? "#7dd3fc" : "#c4b5fd";
      blob(ctx, 6, -33, 6.2, 6.2, gem, ink);
      ctx.fillStyle = "rgba(255,255,255,.7)";
      ctx.beginPath();
      ctx.arc(4, -35, 1.6, 0, Math.PI * 2);
      ctx.fill();
    } else if (kind === "lance") {
      limb(ctx, -6, 12, 32, -32, C.wood, 3.2, ink);
      plate(ctx, [30, -36, 42, -28, 28, -22], C.metal, ink);
    } else if (kind === "club") {
      limb(ctx, 0, 8, 14, -6, C.woodD, 5.5, ink);
      blob(ctx, 22, -12, 8.5, 8.5, C.wood, ink);
    } else if (kind === "bomb") {
      blob(ctx, 12, -3, 8, 8, "#1c1917", ink);
      limb(ctx, 16, -9, 23, -18, "#f59e0b", 1.8, ink);
      ctx.fillStyle = "#fde68a";
      ctx.beginPath();
      ctx.arc(24, -19, 1.6, 0, Math.PI * 2);
      ctx.fill();
    } else if (kind === "boulder") {
      blob(ctx, 14, 1, 11, 11, "#94a3b8", ink);
      ctx.strokeStyle = "rgba(30,41,59,.45)";
      ctx.beginPath();
      ctx.moveTo(6, 4);
      ctx.lineTo(20, -2);
      ctx.stroke();
    } else if (kind === "pick") {
      limb(ctx, 0, 6, 15, -16, C.wood, 3.2, ink);
      limb(ctx, 6, -12, 26, -6, C.metal, 3.2, ink);
    } else if (kind === "spear") {
      limb(ctx, 0, 9, 7, -30, C.wood, 2.8, ink);
      plate(ctx, [7, -38, 15, -27, 3, -27], C.metal, ink);
    } else if (kind === "cannon") {
      plate(ctx, [1, -7, 26, -9, 26, 5, 1, 7], "#4b5563", ink);
      blob(ctx, 2, 0, 5, 5, C.bronze, ink);
    } else if (kind === "fist") {
      blob(ctx, 14, -1, 8, 8, C.metal, ink);
      blob(ctx, -3, 1, 7, 7, C.metalD, ink);
    } else if (kind === "zap") {
      limb(ctx, -8, 6, -3, -20, C.wood, 2.8, ink);
      limb(ctx, 8, 6, 3, -20, C.wood, 2.8, ink);
      blob(ctx, -3, -24, 4, 4, "#fde68a", ink);
      blob(ctx, 3, -24, 4, 4, "#fde68a", ink);
    } else if (kind === "book") {
      plate(ctx, [2, -8, 16, -10, 16, 8, 2, 10], "#f8fafc", ink);
      ctx.strokeStyle = C.deep;
      ctx.beginPath();
      ctx.moveTo(5, -4);
      ctx.lineTo(13, -5);
      ctx.moveTo(5, 0);
      ctx.lineTo(13, -1);
      ctx.stroke();
    }
    ctx.restore();
  }

  const PEOPLE = {
    knight: { body: "armor", hat: "helm", weapon: "sword", shield: 1, cape: 1 },
    archer: { body: "cloth", hat: "hood", weapon: "pencil", slim: 1, cape: 1 },
    musketeer: { body: "coat", hat: "tricorn", weapon: "musket", cape: 1 },
    "mini-pekka": { body: "armor", hat: "horns", weapon: "big", bulk: 1.12 },
    valkyrie: { body: "armor", hat: "wings", weapon: "axe", hair: "#f6e7a8", cape: 1 },
    barbarian: { body: "bare", hat: "hair", weapon: "sword", beard: 1, hair: "#e7b15a" },
    "elite-barbarian": { body: "bare", hat: "hair", weapon: "big", beard: 1, hair: "#e7b15a", bulk: 1.18 },
    witch: { body: "robe", hat: "point", weapon: "staff", skin: "#b6d98a", coat: "#6d28d9", cape: 1 },
    bomber: { body: "cloth", hat: "hood", weapon: "bomb", coat: "#334155" },
    wizard: { body: "robe", hat: "wizard", weapon: "fire", coat: "#2563eb", cape: 1 },
    "ice-wizard": { body: "robe", hat: "wizard", weapon: "ice", coat: "#7dd3fc", skin: "#e0f2fe", cape: 1 },
    "electro-wizard": { body: "robe", hat: "spike", weapon: "zap", coat: "#facc15", cape: 1 },
    princess: { body: "dress", hat: "tiara", weapon: "pencil", hair: "#f6e7a8", cape: 1 },
    miner: { body: "cloth", hat: "lamp", weapon: "pick", coat: "#57534e" },
    lumberjack: { body: "cloth", hat: "cap", weapon: "axe", coat: "#dc2626", beard: 1 },
    bowler: { body: "bare", hat: "cap", weapon: "boulder", bulk: 1.25, beard: 1, hair: "#7c4a1e" },
    giant: { body: "cloth", hat: "none", weapon: "club", bulk: 1.35, beard: 1, hair: "#8a5a32" },
    "royal-giant": { body: "cloth", hat: "crown", weapon: "cannon", bulk: 1.28, beard: 1, cape: 1 },
    pekka: { body: "armor", hat: "visor", weapon: "big", bulk: 1.35, coat: "#111827", cape: 1 },
    "mega-knight": { body: "armor", hat: "helm", weapon: "fist", bulk: 1.4, coat: "#3b2f63", cape: 1 },
    guard: { body: "bone", hat: "none", weapon: "spear", shield: 1 },
    firecracker: { body: "dress", hat: "hood", weapon: "fire", hair: "#fb7185", coat: "#9f1239", slim: 1, cape: 1 },
    hunter: { body: "coat", hat: "hood", weapon: "musket", coat: "#3f6212", cape: 1 },
    executioner: { body: "robe", hat: "hood", weapon: "axe", coat: "#7f1d1d", cape: 1 },
    zappy: { body: "cloth", hat: "spike", weapon: "zap", coat: "#facc15", slim: 1 },
    bandit: { body: "cloth", hat: "hood", weapon: "sword", coat: "#4c1d95", slim: 1, cape: 1 },
    "night-witch": { body: "robe", hat: "point", weapon: "staff", coat: "#1e1b4b", skin: "#b6d98a", cape: 1 },
    "royal-ghost": { body: "bone", hat: "hood", weapon: "sword", coat: "#312e81", cape: 1 },
    "magic-archer": { body: "cloth", hat: "hood", weapon: "pencil", coat: "#be185d", slim: 1, hair: "#f9a8d4", cape: 1 },
    "mother-witch": { body: "robe", hat: "point", weapon: "staff", coat: "#9d174d", skin: "#b6d98a", cape: 1 },
    fisherman: { body: "cloth", hat: "cap", weapon: "spear", coat: "#0f766e", beard: 1 },
    "cannon-cart": { body: "cloth", hat: "cap", weapon: "cannon", coat: "#57534e" },
    "battle-healer": { body: "dress", hat: "hood", weapon: "staff", coat: "#86efac", hair: "#f6e7a8", cape: 1 },
    "electro-giant": { body: "cloth", hat: "none", weapon: "club", bulk: 1.35, beard: 1, coat: "#facc15", hair: "#8a5a32" },
    "spirit-ground": { body: "robe", hat: "point", weapon: "staff", coat: "#7c3aed", hair: "#e9d5ff", cape: 1 },
    "boss-bandit": { body: "cloth", hat: "hood", weapon: "sword", coat: "#7f1d1d", bulk: 1.15, cape: 1 },
    ronin: { body: "cloth", hat: "hood", weapon: "big", coat: "#1e293b", hair: "#e2e8f0", cape: 1 },
    "archer-queen": { body: "cloth", hat: "crown", weapon: "pencil", hair: "#c084fc", coat: "#6b21a8", slim: 1, cape: 1 },
    "golden-knight": { body: "armor", hat: "crown", weapon: "sword", shield: 1, coat: "#f5c451", cape: 1 },
    "skeleton-king": { body: "bone", hat: "crown", weapon: "big", coat: "#1e3a8a", cape: 1 },
    monk: { body: "robe", hat: "hood", weapon: "staff", coat: "#f59e0b", cape: 1 },
    "little-prince": { body: "cloth", hat: "crown", weapon: "pencil", coat: "#38bdf8", slim: 1, hair: "#fde68a", cape: 1 },
    "goblin-doctor": { body: "coat", hat: "spike", weapon: "zap", coat: "#16a34a", slim: 1 },
    berserker: { body: "bare", hat: "hair", weapon: "sword", hair: "#ef4444", coat: "#991b1b", slim: 1 },
    "wall-breaker": { body: "cloth", hat: "hood", weapon: "bomb", coat: "#7c2d12", slim: 1 },
  };

  function hat(ctx, kind, C, spec) {
    const ink = C.ink;
    if (kind === "helm") {
      blob(ctx, 0, -52, 12.5, 8.5, C.metal, ink);
      plate(ctx, [-14, -48, 14, -48, 12, -41, -12, -41], C.metalD, ink);
      plate(ctx, [-2, -62, 3, -62, 2, -52, -3, -52], C.trim, ink);
    } else if (kind === "hood") {
      plate(ctx, [-14, -40, 0, -60, 14, -40, 11, -35, -11, -35], spec.coat || C.deep, ink);
    } else if (kind === "tricorn") {
      blob(ctx, 0, -50, 16, 5.5, "#1f2937", ink);
      blob(ctx, -12, -46, 6, 3.4, "#1f2937", ink);
      blob(ctx, 12, -46, 6, 3.4, "#1f2937", ink);
      plate(ctx, [-3, -56, 3, -56, 2, -50, -2, -50], C.gold, ink);
    } else if (kind === "horns") {
      plate(ctx, [-14, -44, 14, -44, 12, -56, 4, -46, 0, -62, -4, -46, -12, -56], "#4b5568", ink);
    } else if (kind === "wings") {
      blob(ctx, 0, -50, 10, 6, C.metal, ink);
      blob(ctx, -15, -54, 7, 3.4, C.gold, ink);
      blob(ctx, 15, -54, 7, 3.4, C.gold, ink);
    } else if (kind === "hair") {
      blob(ctx, 0, -52, 13, 8, spec.hair || "#e7b15a", ink);
    } else if (kind === "point" || kind === "wizard") {
      plate(ctx, [0, -70, 15, -40, -15, -40], spec.coat || "#2563eb", ink);
      blob(ctx, 0, -40, 14, 4, spec.coat || "#2563eb", ink);
      ctx.fillStyle = C.gold;
      ctx.beginPath();
      ctx.arc(0, -58, 2, 0, Math.PI * 2);
      ctx.fill();
    } else if (kind === "spike") {
      limb(ctx, -8, -44, -12, -64, "#fde68a", 2.6, ink);
      limb(ctx, 0, -46, 0, -68, "#fde68a", 2.6, ink);
      limb(ctx, 8, -44, 12, -64, "#fde68a", 2.6, ink);
    } else if (kind === "tiara") {
      plate(ctx, [-10, -46, -4, -58, 0, -48, 6, -60, 10, -46], C.gold, ink);
    } else if (kind === "crown") {
      plate(ctx, [-12, -44, -12, -58, -4, -50, 0, -64, 4, -50, 12, -58, 12, -44], C.gold, ink);
      ctx.fillStyle = "#fb7185";
      ctx.beginPath();
      ctx.arc(0, -52, 1.6, 0, Math.PI * 2);
      ctx.fill();
    } else if (kind === "lamp") {
      plate(ctx, [-12, -42, 12, -42, 10, -54, -10, -54], "#44403c", ink);
      blob(ctx, 12, -52, 4, 4, "#fde68a", ink);
    } else if (kind === "cap") {
      plate(ctx, [-12, -44, 12, -44, 14, -53, -10, -55], spec.coat || "#dc2626", ink);
      plate(ctx, [-2, -46, 17, -44, 17, -40, -2, -42], spec.coat || "#dc2626", ink);
    } else if (kind === "visor") {
      plate(ctx, [-16, -40, 16, -40, 14, -58, -14, -58], "#0f172a", ink);
      ctx.fillStyle = "#67e8f9";
      ctx.fillRect(-8, -51, 6, 3);
      ctx.fillRect(2, -51, 6, 3);
    }
  }

  function human(ctx, spec, P, C) {
    const bulk = spec.bulk || 1;
    const slim = spec.slim ? 0.9 : 1;
    const front = !!P.front;
    const yaw = P.yaw || 0;
    const coat = spec.coat || C.cloth;
    const skin = spec.body === "bone" ? "#f4f1ea" : (spec.skin || C.skin);
    const pants = spec.body === "bone" ? "#e7e5e4" : "#3f4a5c";
    const bw = 14.5 * bulk * slim;
    const bh = spec.body === "dress" ? 27 : spec.body === "robe" ? 24 : 20;
    const fill = spec.body === "armor" ? (spec.coat || C.metal) : spec.body === "bare" ? skin : spec.body === "bone" ? "#f5f5f4" : coat;
    const step = P.leg * 8;
    const hx = yaw * 6;
    const ink = C.ink;

    if (spec.cape) {
      ctx.save();
      ctx.translate(P.sway * 0.15, 0);
      plate(ctx, [-bw * 0.7, -8 - bh, bw * 0.7, -8 - bh, bw * 0.95 + P.sway * 0.2, -2, -bw * 0.85, -1], C.deep, ink);
      ctx.restore();
    }

    limb(ctx, -6.5 * bulk, -9, -7.5 * bulk + step, 1, pants, 5.4, ink);
    limb(ctx, 6.5 * bulk, -9, 7.5 * bulk - step, 1, pants, 5.4, ink);
    limb(ctx, -7.5 * bulk + step, 1, -8 * bulk + step, 5, pants, 4.6, ink);
    limb(ctx, 7.5 * bulk - step, 1, 8 * bulk - step, 5, pants, 4.6, ink);
    blob(ctx, -8 * bulk + step, 6.2, 4.8, 2.5, "#292524", ink);
    blob(ctx, 8 * bulk - step, 6.2, 4.8, 2.5, "#292524", ink);

    ctx.save();
    ctx.translate(hx * 0.22, 0);
    ctx.scale(1, P.breath || 1);
    const top = -10 - bh;
    ctx.beginPath();
    ctx.moveTo(-bw, top);
    ctx.lineTo(bw, top);
    ctx.lineTo(bw * 0.76, -8);
    ctx.lineTo(-bw * 0.76, -8);
    ctx.closePath();
    const tg = ctx.createLinearGradient(-bw, top, bw, -8);
    tg.addColorStop(0, "#ffffff");
    tg.addColorStop(0.22, fill);
    tg.addColorStop(1, C.deep);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.fillStyle = "rgba(255,255,255,.22)";
    ctx.fillRect(-bw, top, bw * 0.7, bh);
    ctx.fillStyle = "rgba(20,12,8,.18)";
    ctx.fillRect(-bw, -14, bw * 2, 6);
    ctx.restore();
    stroke(ctx, ink, 2.1);
    blob(ctx, -bw * 0.92, top + 3, 5.2 * bulk, 3.6, spec.body === "armor" ? C.metal : coat, ink);
    blob(ctx, bw * 0.92, top + 3, 5.2 * bulk, 3.6, spec.body === "armor" ? C.metal : coat, ink);
    ctx.fillStyle = C.trim;
    ctx.fillRect(-bw * 0.7, -13.5, bw * 1.4, 2.4);
    if (front) {
      ctx.fillStyle = C.gold;
      ctx.beginPath();
      ctx.arc(0, top + bh * 0.42, 2.6, 0, Math.PI * 2);
      ctx.fill();
    } else {
      plate(ctx, [-bw * 0.55, top + 2, bw * 0.55, top + 2, bw * 0.3, top + 8, -bw * 0.3, top + 8], C.deep, ink);
    }
    ctx.restore();

    if (spec.shield && (front || yaw < 0.25)) {
      plate(ctx, [-bw - 11, -32, -bw + 1, -34, -bw + 1, -12, -bw - 11, -14], C.cloth, ink);
      ctx.strokeStyle = C.gold;
      ctx.lineWidth = 1.4;
      ctx.strokeRect(-bw - 8, -30, 6, 14);
    }

    const reach = P.lunge || 0;
    limb(ctx, -bw * 0.8, -12 - bh * 0.5, -bw - 1 + yaw * 3, -8 + P.arm * 6, skin, 4.2, ink);
    limb(ctx, -bw - 1 + yaw * 3, -8 + P.arm * 6, -bw + 1, -2 + P.arm * 4, skin, 3.6, ink);
    limb(ctx, bw * 0.65, -16, bw * 0.85 + reach * 0.3, -10 - P.arm * 7, skin, 4.2, ink);
    limb(ctx, bw * 0.85 + reach * 0.3, -10 - P.arm * 7, bw * 0.95 + reach * 0.4, -4 - P.arm * 6, skin, 3.6, ink);
    ctx.save();
    ctx.translate(bw * 0.9 + reach * 0.45 + hx, -18 - (front ? 0 : 3));
    weapon(ctx, spec.weapon, P.arm + (P.phase === "strike" ? 0.85 : P.phase === "windup" ? -1.1 : 0.08), C);
    ctx.restore();

    const hy = -16 - bh;
    blob(ctx, hx, hy, 12.2, 13, front ? skin : (spec.hair || skin), ink);
    if (front) {
      eye(ctx, hx - 4.4, hy - 1);
      eye(ctx, hx + 4.4, hy - 1);
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(hx - 6.2, hy - 4.2);
      ctx.lineTo(hx - 2.6, hy - 3.6);
      ctx.moveTo(hx + 2.6, hy - 3.6);
      ctx.lineTo(hx + 6.2, hy - 4.2);
      ctx.stroke();
      ctx.fillStyle = "rgba(120,60,40,.35)";
      ctx.beginPath();
      ctx.ellipse(hx, hy + 3.4, 1.6, 2.1, 0, 0, Math.PI * 2);
      ctx.fill();
      if (spec.beard) plate(ctx, [hx - 7, hy + 2, hx, hy + 13, hx + 7, hy + 2], spec.hair || "#7c4a1e", ink);
      if (spec.hair && spec.hat !== "hair") {
        ctx.beginPath();
        ctx.arc(hx, hy - 2, 11.2, Math.PI, 0);
        ctx.fillStyle = spec.hair;
        ctx.fill();
      }
    } else {
      blob(ctx, hx, hy - 1, 11, 10, spec.hair || C.deep, ink);
    }
    ctx.save();
    ctx.translate(hx, 0);
    hat(ctx, spec.hat, C, spec);
    ctx.restore();
  }

  function goblin(ctx, P, C, tool, tint) {
    const skin = tint || "#84cc16";
    const dark = tint ? "#3f6212" : "#3f6212";
    limb(ctx, -6, -7, -7 + P.leg * 6, 3, dark, 3.8, C.ink);
    limb(ctx, 6, -7, 7 - P.leg * 6, 3, dark, 3.8, C.ink);
    blob(ctx, -7 + P.leg * 6, 4.5, 3.4, 1.8, "#292524", C.ink);
    blob(ctx, 7 - P.leg * 6, 4.5, 3.4, 1.8, "#292524", C.ink);
    blob(ctx, 0, -16, 12, 11, skin, C.ink);
    blob(ctx, -13, -20, 6.2, 3.1, "#65a30d", C.ink);
    blob(ctx, 13, -20, 6.2, 3.1, "#65a30d", C.ink);
    if (P.front) {
      eye(ctx, -4 + (P.yaw || 0), -17);
      eye(ctx, 4 + (P.yaw || 0), -17);
      ctx.fillStyle = "#365314";
      ctx.beginPath();
      ctx.ellipse(0, -12, 3, 1.4, 0, 0, Math.PI);
      ctx.fill();
    } else {
      blob(ctx, P.yaw || 0, -20, 8, 6, dark, C.ink);
    }
    ctx.save();
    ctx.translate(8, -12);
    weapon(ctx, tool, P.arm + (P.phase === "strike" ? 0.6 : 0), C);
    ctx.restore();
  }

  function skeleton(ctx, P, big) {
    const s = big ? 1.38 : 1;
    const ink = "#44403c";
    ctx.save();
    ctx.scale(s, s);
    limb(ctx, -6, -7, -7 + P.leg * 6, 3, "#f8fafc", 3.6, ink);
    limb(ctx, 6, -7, 7 - P.leg * 6, 3, "#f8fafc", 3.6, ink);
    plate(ctx, [-8, -27, 8, -27, 6, -8, -6, -8], "#f8fafc", ink);
    ctx.strokeStyle = "#d6d3d1";
    ctx.beginPath();
    ctx.moveTo(-5, -22);
    ctx.lineTo(5, -22);
    ctx.moveTo(-5, -17);
    ctx.lineTo(5, -17);
    ctx.stroke();
    blob(ctx, 0, -37, 10, 11, "#f8fafc", ink);
    ctx.fillStyle = "#1c1917";
    ctx.beginPath();
    ctx.ellipse(-4, -38, 2.3, 2.8, 0, 0, Math.PI * 2);
    ctx.ellipse(4, -38, 2.3, 2.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.translate(8, -18);
    weapon(ctx, big ? "bomb" : "sword", P.arm, colors("player"));
    ctx.restore();
    ctx.restore();
  }

  function wing(ctx, x, y, dir, flap, fill, ink) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(dir * (0.45 - flap * 0.55));
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(dir * 16, -10, dir * 22, 2);
    ctx.quadraticCurveTo(dir * 12, 6, 0, 2);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    stroke(ctx, ink, 1.8);
    ctx.restore();
  }

  function minion(ctx, P, armored) {
    const ink = "#312e81";
    wing(ctx, -6, -8, -1, P.flap, armored ? "#94a3b8" : "#8b5cf6", ink);
    wing(ctx, 6, -8, 1, P.flap, armored ? "#94a3b8" : "#8b5cf6", ink);
    blob(ctx, 0, -8, armored ? 11 : 9, armored ? 10 : 8, armored ? "#475569" : "#6d28d9", ink);
    eye(ctx, -3, -9);
    eye(ctx, 3, -9);
    if (armored) plate(ctx, [-8, -16, 8, -16, 6, -10, -6, -10], "#e2e8f0", ink);
  }

  function bat(ctx, P) {
    const f = P.flap;
    wing(ctx, -2, -2, -1, f, "#1e1b4b", "#0f172a");
    wing(ctx, 2, -2, 1, f, "#1e1b4b", "#0f172a");
    blob(ctx, 0, -2, 4.6, 4.4, "#312e81", "#0f172a");
    ctx.fillStyle = "#fda4af";
    ctx.fillRect(-2.2, -3, 1.5, 1.5);
    ctx.fillRect(1, -3, 1.5, 1.5);
  }

  function dragon(ctx, P, pal) {
    const ink = pal.ink;
    wing(ctx, -4, -10, -1, P.flap, pal.wing, ink);
    wing(ctx, 6, -10, 1, P.flap, pal.wing, ink);
    blob(ctx, 0, -4, 13, 10, pal.body, ink);
    blob(ctx, 12, -10, 7, 6, pal.head, ink);
    eye(ctx, 14, -11);
    ctx.fillStyle = pal.head;
    ctx.beginPath();
    ctx.moveTo(16, -8);
    ctx.lineTo(22, -6);
    ctx.lineTo(16, -4);
    ctx.fill();
    if (P.arm > 0.35 || P.phase === "strike") {
      plate(ctx, [16, -8, 32, -4, 16, 1], pal.breath, ink);
    }
    ctx.strokeStyle = pal.body;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-10, 0);
    ctx.quadraticCurveTo(-18, 6 + P.sway * 0.2, -14, 10);
    ctx.stroke();
  }

  function balloon(ctx, P) {
    const ink = "#7f1d1d";
    blob(ctx, 0, -24, 16, 18, "#ef4444", ink);
    ctx.fillStyle = "rgba(255,255,255,.4)";
    ctx.beginPath();
    ctx.ellipse(-5, -30, 5, 7, -0.5, 0, Math.PI * 2);
    ctx.fill();
    limb(ctx, -6, -8, -6, 8, "#78716c", 1.8, ink);
    limb(ctx, 6, -8, 6, 8, "#78716c", 1.8, ink);
    plate(ctx, [-12, 6, 12, 6, 10, 18, -10, 18], "#92400e", ink);
    blob(ctx, 0, 14, 5, 5, "#1f2937", ink);
    ctx.fillStyle = "#fde68a";
    ctx.fillRect(-1, 8, 2, 4);
  }

  function golem(ctx, P, small, ice) {
    ctx.save();
    if (small) ctx.scale(0.72, 0.72);
    const body = ice ? "#bae6fd" : "#8a8178";
    const head = ice ? "#e0f2fe" : "#c4b8ae";
    const ink = ice ? "#0c4a6e" : "#44403c";
    const step = P.leg * 4;
    limb(ctx, -10, -2, -12 + step, 8, body, 6, ink);
    limb(ctx, 10, -2, 12 - step, 8, body, 6, ink);
    plate(ctx, [-18, -10, 18, -10, 15, 4, -15, 4], body, ink);
    plate(ctx, [-15, -30, 15, -30, 17, -10, -17, -10], body, ink);
    blob(ctx, 0, -40, 12, 10, head, ink);
    ctx.fillStyle = ice ? "#0369a1" : "#f97316";
    ctx.fillRect(-6, -42, 4, 4);
    ctx.fillRect(3, -42, 4, 4);
    if (!ice) {
      ctx.fillStyle = "#fb7185";
      ctx.fillRect(-4, -18, 8, 4);
    }
    ctx.restore();
  }

  function hound(ctx, P, pup) {
    ctx.save();
    if (pup) ctx.scale(0.55, 0.55);
    const ink = "#7c2d12";
    wing(ctx, -8, -10, -1, P.flap, "#fb923c", ink);
    wing(ctx, 8, -10, 1, P.flap, "#fb923c", ink);
    blob(ctx, -2, -8, 18, 12, "#9a3412", ink);
    blob(ctx, 16, -14, 8, 7, "#c2410c", ink);
    ctx.fillStyle = "#fdba74";
    ctx.fillRect(-10, -4, 4, 7);
    ctx.fillRect(0, -2, 4, 8);
    ctx.fillRect(8, -4, 4, 7);
    eye(ctx, 18, -15);
    ctx.restore();
  }

  function bush(ctx, P) {
    const w = Math.sin((P.flap || 0) * 2) * 1.4;
    blob(ctx, -8, -6 + w, 10, 8, "#166534", "#14532d");
    blob(ctx, 8, -4 - w, 10, 8, "#15803d", "#14532d");
    blob(ctx, 0, -13, 12, 10, "#22c55e", "#14532d");
    ctx.fillStyle = "#86efac";
    ctx.beginPath();
    ctx.arc(-4, -16, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  function glider(ctx, P) {
    const flap = P.flap * 5;
    const ink = "#1e293b";
    wing(ctx, -6, -8, -1, flap * 0.08, "#cbd5e1", ink);
    wing(ctx, 6, -8, 1, flap * 0.08, "#cbd5e1", ink);
    blob(ctx, 0, -4, 11, 8, "#334155", ink);
    blob(ctx, 9, -8, 5, 4, "#fde68a", ink);
    ctx.fillStyle = "#38bdf8";
    ctx.fillRect(8, -9, 3, 2);
  }

  function spirit(ctx, P, body, head) {
    const b = Math.sin((P.flap || 0) * 2) * 2.2;
    blob(ctx, 0, b - 11, 8, 12, body, "#1e3a5f");
    blob(ctx, 0, b - 22, 5.4, 5.4, head, "#1e3a5f");
    eye(ctx, -2, b - 23);
    eye(ctx, 2, b - 23);
    ctx.fillStyle = "rgba(255,255,255,.55)";
    ctx.beginPath();
    ctx.arc(-2, b - 14, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  function sparky(ctx, P) {
    const glow = 0.5 + 0.5 * Math.sin((P.flap || 0) * 3);
    const ink = "#1e293b";
    plate(ctx, [-18, -4, 18, -4, 16, 10, -16, 10], "#334155", ink);
    ctx.save();
    ctx.rotate(P.spin);
    blob(ctx, -11, 11, 5, 5, "#0f172a", ink);
    ctx.restore();
    ctx.save();
    ctx.translate(11, 11);
    ctx.rotate(P.spin);
    blob(ctx, 0, 0, 5, 5, "#0f172a", ink);
    ctx.restore();
    blob(ctx, 0, -16, 8 + glow * 2.4, 8 + glow * 2.4, "#67e8f9", ink);
    limb(ctx, -6, -16, 0, -32, "#a5f3fc", 2.4, ink);
    limb(ctx, 6, -16, 0, -32, "#a5f3fc", 2.4, ink);
  }

  function mount(ctx, kind, P, C) {
    const col = kind === "boar" ? "#8a5a3b" : C.deep;
    const ink = C.ink;
    const step = P.leg * 5;
    limb(ctx, -16, -2, -18 + step, 8, col, 4.2, ink);
    limb(ctx, -2, -2, step, 8, col, 4.2, ink);
    limb(ctx, 10, -2, 12 - step, 8, col, 4.2, ink);
    blob(ctx, 0, -12, 20, 10, col, ink);
    blob(ctx, 18, -18, 8, 6.2, col, ink);
    if (kind === "boar") {
      limb(ctx, 22, -20, 31, -15, "#f6c7a4", 2.6, ink);
      limb(ctx, 20, -22, 24, -28, "#f8fafc", 2, ink);
    } else {
      ctx.strokeStyle = "#1c1917";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-16, -16);
      ctx.quadraticCurveTo(-24, -8 + P.sway * 0.3, -20, 2);
      ctx.stroke();
    }
    eye(ctx, 20, -19);
    plate(ctx, [-8, -18, 8, -18, 6, -12, -6, -12], C.cloth, ink);
  }

  function cart(ctx, P, C) {
    const ink = C.ink;
    plate(ctx, [-16, -2, 16, -2, 14, 8, -14, 8], C.wood, ink);
    ctx.save();
    ctx.translate(-11, 10);
    ctx.rotate(P.spin);
    blob(ctx, 0, 0, 5, 5, "#44403c", ink);
    ctx.restore();
    ctx.save();
    ctx.translate(11, 10);
    ctx.rotate(P.spin);
    blob(ctx, 0, 0, 5, 5, "#44403c", ink);
    ctx.restore();
  }

  function prop(ctx, visual, C, P) {
    const ink = C.ink;
    if (visual === "cannon") {
      plate(ctx, [-18, -2, 16, -2, 14, 12, -16, 12], C.wood, ink);
      ctx.save();
      ctx.translate(-12, 12);
      ctx.rotate(P.spin);
      blob(ctx, 0, 0, 5, 5, "#44403c", ink);
      ctx.restore();
      ctx.save();
      ctx.translate(8, 12);
      ctx.rotate(P.spin);
      blob(ctx, 0, 0, 5, 5, "#44403c", ink);
      ctx.restore();
      plate(ctx, [2, -12, 26, -14, 26, -2, 2, 0], "#4b5563", ink);
      ctx.fillStyle = C.bronze;
      ctx.fillRect(20, -12, 4, 10);
    } else if (visual === "tesla") {
      plate(ctx, [-14, 0, 14, 0, 12, 14, -12, 14], "#57534e", ink);
      limb(ctx, 0, 0, 0, -28, "#94a3b8", 3.6, ink);
      blob(ctx, 0, -33, 7.5, 7.5, "#67e8f9", ink);
      ctx.strokeStyle = "#fde68a";
      ctx.beginPath();
      ctx.moveTo(-6, -40);
      ctx.lineTo(0, -34);
      ctx.lineTo(5, -42);
      ctx.stroke();
    } else if (visual === "mortar") {
      plate(ctx, [-16, 2, 16, 2, 14, 14, -14, 14], "#78716c", ink);
      ctx.save();
      ctx.translate(0, -2);
      ctx.rotate(-0.75);
      plate(ctx, [0, -6, 24, -8, 24, 5, 0, 7], "#44403c", ink);
      ctx.restore();
    } else if (visual === "inferno") {
      plate(ctx, [-14, -6, 14, -6, 12, 14, -12, 14], "#44403c", ink);
      plate(ctx, [0, -36, 11, -6, -11, -6], "#fb7185", ink);
      blob(ctx, 0, -16, 4.5, 4.5, "#fde68a", ink);
    } else if (visual === "bomb-tower") {
      plate(ctx, [-15, -8, 15, -8, 13, 14, -13, 14], "#57534e", ink);
      blob(ctx, 0, -17, 8, 8, "#111827", ink);
      limb(ctx, 4, -23, 11, -32, "#f59e0b", 1.8, ink);
    } else if (visual === "tombstone") {
      plate(ctx, [-12, 10, -12, -10, 0, -24, 12, -10, 12, 10], "#e7e5e4", ink);
      ctx.fillStyle = "#44403c";
      ctx.fillRect(-2, -8, 4, 12);
      ctx.fillRect(-6, -4, 12, 3);
    } else if (visual === "goblin-hut") {
      plate(ctx, [-18, 0, 18, 0, 16, 14, -16, 14], "#a16207", ink);
      plate(ctx, [-20, 0, 0, -24, 20, 0], "#7c2d12", ink);
      plate(ctx, [-5, 2, 5, 2, 5, 14, -5, 14], "#1c1917", ink);
      ctx.fillStyle = "#fde68a";
      ctx.fillRect(8, 4, 4, 4);
    } else if (visual === "collector") {
      plate(ctx, [-16, 0, 16, 0, 14, 14, -14, 14], "#6d28d9", ink);
      blob(ctx, 0, -11, 10, 10, "#e879f9", ink);
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(-3, -13, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const DRAGONS = {
    "baby-dragon": { body: "#f97316", head: "#fdba74", wing: "#fb923c", breath: "#fde68a", ink: "#7c2d12" },
    "inferno-dragon": { body: "#dc2626", head: "#fb7185", wing: "#f97316", breath: "#fef08a", ink: "#7f1d1d" },
    "electro-dragon": { body: "#eab308", head: "#fde68a", wing: "#facc15", breath: "#67e8f9", ink: "#713f12" },
    phoenix: { body: "#f59e0b", head: "#fde68a", wing: "#fb7185", breath: "#fff7ed", ink: "#9a3412" },
    "spirit-dragon": { body: "#7c3aed", head: "#c4b5fd", wing: "#a78bfa", breath: "#e9d5ff", ink: "#4c1d95" },
  };

  function drawActor(ctx, visual, team, state) {
    const C = colors(team === "enemy" ? "enemy" : team === "neutral" ? "neutral" : "player");
    const src = state || {};
    if (src.front == null) src.front = team === "enemy";
    const P = pose(src);
    ctx.save();
    if (src.flash > 0) ctx.filter = "brightness(" + (1.25 + src.flash * 2.4).toFixed(2) + ")";
    if (src.squash) ctx.scale(1.08, 0.9);
    ctx.translate((P.yaw || 0) * 4 + (P.lunge || 0) * 0.15, P.bob);
    if (visual === "hog" || visual === "battle-ram") {
      mount(ctx, "boar", P, C);
      ctx.save();
      ctx.translate(0, -22);
      ctx.scale(0.7, 0.7);
      human(ctx, { body: "cloth", hat: "cap", weapon: visual === "battle-ram" ? "lance" : "club", coat: C.cloth }, P, C);
      ctx.restore();
    } else if (visual === "prince" || visual === "dark-prince" || visual === "ram-rider") {
      const dark = visual === "dark-prince";
      const rider = visual === "ram-rider";
      mount(ctx, rider ? "boar" : "horse", P, dark ? { deep: "#1f2937", cloth: "#312e81", ink: "#111827", trim: "#d97706", gold: "#f0c14b" } : C);
      ctx.save();
      ctx.translate(0, -24);
      ctx.scale(0.68, 0.68);
      human(ctx, { body: "armor", hat: "crown", weapon: dark ? "axe" : "lance", shield: dark, coat: dark ? "#312e81" : C.cloth, cape: 1 }, P, C);
      ctx.restore();
    } else if (visual === "bush") bush(ctx, P);
    else if (visual === "goblin") goblin(ctx, P, C, "sword");
    else if (visual === "goblin-machine") {
      cart(ctx, P, C);
      ctx.save();
      ctx.translate(0, -8);
      ctx.scale(0.85, 0.85);
      goblin(ctx, P, C, "club");
      ctx.restore();
      plate(ctx, [10, -16, 28, -18, 28, -10, 10, -8], "#b45309", C.ink);
    } else if (visual === "demolisher") goblin(ctx, P, C, "bomb", "#a3e635");
    else if (visual === "spear-goblin") goblin(ctx, P, C, "spear");
    else if (visual === "dart-goblin") goblin(ctx, P, C, "pencil");
    else if (visual === "skeleton") skeleton(ctx, P, false);
    else if (visual === "giant-skeleton") skeleton(ctx, P, true);
    else if (visual === "minion") minion(ctx, P, false);
    else if (visual === "mega-minion") minion(ctx, P, true);
    else if (visual === "bat") bat(ctx, P);
    else if (DRAGONS[visual]) dragon(ctx, P, DRAGONS[visual]);
    else if (visual === "balloon") balloon(ctx, P);
    else if (visual === "flying-machine") glider(ctx, P);
    else if (visual === "golem") golem(ctx, P, false, false);
    else if (visual === "elixir-golem") golem(ctx, P, false, false);
    else if (visual === "golemite") golem(ctx, P, true, false);
    else if (visual === "ice-golem") golem(ctx, P, false, true);
    else if (visual === "lava-hound") hound(ctx, P, false);
    else if (visual === "lava-pup") hound(ctx, P, true);
    else if (visual === "ice-spirit") spirit(ctx, P, "#e0f2fe", "#7dd3fc");
    else if (visual === "fire-spirit") spirit(ctx, P, "#fb923c", "#fde68a");
    else if (visual === "electro-spirit") spirit(ctx, P, "#fde68a", "#67e8f9");
    else if (visual === "heal-spirit") spirit(ctx, P, "#86efac", "#bbf7d0");
    else if (visual === "sparky") sparky(ctx, P);
    else if (visual === "cannon-cart") {
      cart(ctx, P, C);
      ctx.save();
      ctx.translate(0, -6);
      ctx.scale(0.78, 0.78);
      human(ctx, PEOPLE["cannon-cart"], P, C);
      ctx.restore();
    } else if (PEOPLE[visual]) human(ctx, PEOPLE[visual], P, C);
    else prop(ctx, visual, C, P);
    ctx.restore();
  }

  function drawSpellGlyph(ctx, type) {
    ctx.save();
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.strokeStyle = "#3f342c";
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
