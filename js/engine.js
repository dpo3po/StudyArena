/* Arena simulation. Tile space is 18 wide by 32 tall.
   y = 0 is the far (rival) back line. y = 32 is your back line.
   Ground troops cross the river only on the bridges. */
(function (root) {
  "use strict";
  const SA = (root.StudyArena = root.StudyArena || {});
  const U = SA.UNITS;
  const CARD = SA.CARD;

  const W = 18;
  const H = 32;
  const R0 = 14.55;
  const R1 = 17.45;
  const BRIDGES = [
    { x0: 2.15, x1: 6.05 },
    { x0: 11.95, x1: 15.85 },
  ];
  const DEPLOY = 1;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function dist(a, b) {
    const dx = a.x - b.x;
    const dy = a.y - b.y;
    return Math.hypot(dx, dy);
  }
  function onBridge(x, y) {
    if (y < R0 - 0.45 || y > R1 + 0.45) return false;
    for (let i = 0; i < BRIDGES.length; i++) {
      const b = BRIDGES[i];
      if (x >= b.x0 && x <= b.x1) return true;
    }
    return false;
  }
  function inRiver(x, y) {
    return y > R0 && y < R1 && !onBridge(x, y);
  }
  function bridgeNear(x) {
    let best = BRIDGES[0];
    let bestD = 1e9;
    for (let i = 0; i < BRIDGES.length; i++) {
      const m = (BRIDGES[i].x0 + BRIDGES[i].x1) / 2;
      const d = Math.abs(m - x);
      if (d < bestD) { bestD = d; best = BRIDGES[i]; }
    }
    return best;
  }
  function offsets(n) {
    if (n <= 1) return [[0, 0]];
    const r = n <= 3 ? 0.48 : n <= 6 ? 0.72 : n <= 10 ? 0.95 : 1.15;
    const out = [];
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (i * Math.PI * 2) / n;
      out.push([Math.cos(a) * r, Math.sin(a) * r * 0.82]);
    }
    return out;
  }

  function Match(opts) {
    opts = opts || {};
    this.mode = opts.mode || "practice";
    this.difficulty = opts.difficulty || "medium";
    this.playerDeck = (opts.deck || SA.DEFAULT_DECK).slice();
    this.aiDeck = (SA.AI_DECKS[this.difficulty] || SA.AI_DECKS.medium).slice();
    this.timeLeft = 180;
    this.elapsed = 0;
    this.phase = "countdown";
    this.countT = 3.15;
    this.paused = false;
    this.over = false;
    this.winner = null;
    this.winReason = "";
    this.finishSoon = 0;
    this.doubled = false;
    this.tripled = false;
    this.shake = 0;
    this.banner = null;
    this.events = [];
    this.fx = [];
    this.floaters = [];
    this.projectiles = [];
    this.zones = [];
    this.units = [];
    this.towers = [];
    this.crowns = { player: 0, enemy: 0 };
    this.focus = { player: 5, enemy: 5 };
    this.hands = { player: [], enemy: [] };
    this.champOut = { player: null, enemy: null };
    this.queues = { player: [], enemy: [] };
    this.aiCd = 1.1;
    this._id = 1;
    this._recentQ = [];
    this.placeTower("player", "king", 9, 30, 2);
    this.placeTower("player", "princess", 3.5, 23.5, 1.5);
    this.placeTower("player", "princess", 14.5, 23.5, 1.5);
    this.placeTower("enemy", "king", 9, 5.6, 2);
    this.placeTower("enemy", "princess", 3.5, 8.5, 1.5);
    this.placeTower("enemy", "princess", 14.5, 8.5, 1.5);
    this.deal("player", this.playerDeck);
    this.deal("enemy", this.aiDeck);
  }

  Match.prototype.placeTower = function (side, kind, x, y, radius) {
    const level = kind === "king"
      ? { hp: 4824, dmg: 109, hit: 1.0, range: 7, projectile: "cannon", shot: 18 }
      : { hp: 3052, dmg: 109, hit: 0.8, range: 7.5, projectile: "arrow", shot: 12 };
    this.towers.push({
      id: this._id++,
      side: side,
      towerKind: kind,
      x: x,
      y: y,
      radius: radius,
      hp: level.hp,
      maxHp: level.hp,
      dmg: level.dmg,
      hit: level.hit,
      range: level.range,
      projectile: level.projectile,
      shotSpeed: level.shot,
      targets: "both",
      active: kind !== "king",
      activateT: 0,
      cd: kind === "king" ? 0 : 0.4,
      swing: 0,
      hitPending: false,
      dead: false,
      rubble: false,
      flash: 0,
      hpShow: 0,
      flying: false,
      building: true,
    });
  };

  Match.prototype.deal = function (side, ids) {
    const deck = ids.slice();
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = deck[i]; deck[i] = deck[j]; deck[j] = t;
    }
    this.hands[side] = deck.slice(0, 4);
    this.queues[side] = deck.slice(4);
  };

  Match.prototype.nextCard = function (side) {
    return this.queues[side][0] || null;
  };

  Match.prototype.cycle = function (side, handIndex, played) {
    const nxt = this.queues[side].shift();
    this.hands[side][handIndex] = nxt || null;
    const card = CARD[played];
    if (card && card.champion) this.champOut[side] = played;
    else this.queues[side].push(played);
  };

  Match.prototype.focusRate = function () {
    if (this.phase === "overtime" && this.timeLeft <= 60) return SA.FOCUS_RATE * 3;
    if (this.phase === "overtime") return SA.FOCUS_RATE * 2;
    if (this.phase === "battle" && this.timeLeft <= 60) return SA.FOCUS_RATE * 2;
    return SA.FOCUS_RATE;
  };

  Match.prototype.emit = function (type, data) {
    this.events.push({ type: type, data: data || {} });
    if (this.events.length > 40) this.events.shift();
  };

  Match.prototype.ownSide = function (side, x, y) {
    if (x < 0.35 || x > W - 0.35 || y < 0.35 || y > H - 0.35) return false;
    if (side === "player") return y >= R1 + 0.05;
    return y <= R0 - 0.05;
  };

  Match.prototype.pockets = function (side) {
    const out = [];
    for (let i = 0; i < this.towers.length; i++) {
      const t = this.towers[i];
      if (t.towerKind !== "princess" || !t.dead || t.side === side) continue;
      const left = t.x < 9;
      if (side === "player") out.push({ x0: left ? 0 : 9, x1: left ? 9 : W, y0: t.y, y1: R0 });
      else out.push({ x0: left ? 0 : 9, x1: left ? 9 : W, y0: R1, y1: t.y });
    }
    return out;
  };

  Match.prototype.inPocket = function (side, x, y) {
    const list = this.pockets(side);
    for (let i = 0; i < list.length; i++) {
      const p = list[i];
      if (x >= p.x0 && x <= p.x1 && y >= p.y0 && y <= p.y1) return true;
    }
    return false;
  };

  Match.prototype.behindKing = function (side, x, y) {
    for (let i = 0; i < this.towers.length; i++) {
      const t = this.towers[i];
      if (t.towerKind !== "king" || t.side !== side || t.dead) continue;
      if (Math.abs(x - t.x) > t.radius + 0.35) return false;
      if (side === "player") return y > t.y - 0.3;
      return y < t.y + 0.3;
    }
    return false;
  };

  Match.prototype.blockedByTower = function (x, y) {
    for (let i = 0; i < this.towers.length; i++) {
      const t = this.towers[i];
      if (t.dead) continue;
      if (dist({ x: x, y: y }, t) < t.radius + 0.35) return true;
    }
    return false;
  };

  Match.prototype.validPlacement = function (side, cardId, x, y) {
    let card = CARD[cardId];
    if (!card) return false;
    if (card.id === "mirror") {
      const prev = this.lastPlayed && this.lastPlayed[side];
      if (prev && CARD[prev] && prev !== "mirror") card = CARD[prev];
    }
    if (x < 0.4 || x > W - 0.4 || y < 0.4 || y > H - 0.4) return false;
    if (card.kind === "spell" || card.deployAnywhere) return true;
    if (!this.ownSide(side, x, y) && !this.inPocket(side, x, y)) return false;
    if (this.behindKing(side, x, y)) return false;
    if (inRiver(x, y)) return false;
    if (this.blockedByTower(x, y)) return false;
    if (card.kind === "building") {
      for (let i = 0; i < this.units.length; i++) {
        const u = this.units[i];
        if (!u.building || u.dead || u.side !== side) continue;
        if (dist({ x: x, y: y }, u) < 1.7) return false;
      }
    }
    return true;
  };

  Match.prototype.deploy = function (side, cardId, x, y, handIndex) {
    const card = CARD[cardId];
    if (!card) return { ok: false, reason: "bad" };
    if (this.over || this.phase === "countdown" || this.phase === "tiebreak") return { ok: false, reason: "time" };
    let played = card;
    let pay = card.cost;
    if (card.alt) {
      const picked = this.useAlt && this.useAlt[side];
      const affordAir = this.focus[side] + 1e-4 >= card.cost;
      const ground = !!picked || (side === "enemy" && (!affordAir || Math.random() < 0.4));
      if (ground && this.focus[side] + 1e-4 >= card.alt.cost) {
        pay = card.alt.cost;
        played = Object.assign({}, card, { cost: pay, summons: [{ unit: card.alt.unit, n: 1 }] });
      }
    }
    if (card.id === "mirror") {
      const prev = this.lastPlayed && this.lastPlayed[side];
      if (!prev || !CARD[prev] || prev === "mirror") return { ok: false, reason: "mirror" };
      played = CARD[prev];
      pay = played.cost + 1;
    }
    if (this.focus[side] + 1e-4 < pay) return { ok: false, reason: "focus" };
    if (!this.validPlacement(side, cardId, x, y)) return { ok: false, reason: "place" };
    this.focus[side] -= pay;
    if (handIndex == null) handIndex = this.hands[side].indexOf(cardId);
    if (handIndex >= 0) this.cycle(side, handIndex, cardId);
    this.levelBoost = card.id === "mirror" ? 1.1 : 0;
    this.spawnCard(side, played, x, y);
    this.levelBoost = 0;
    this.lastPlayed = this.lastPlayed || {};
    this.lastPlayed[side] = played.id;
    this.emit("deploy", { side: side, card: cardId });
    this.fx.push({ kind: "deploy", x: x, y: y, t: 0, life: 0.45, radius: card.spell ? card.spell.radius : 1.1 });
    return { ok: true };
  };

  Match.prototype.spawnCard = function (side, card, x, y) {
    if (card.kind === "spell") {
      this.castSpell(side, card, x, y);
      return;
    }
    const parts = [];
    card.summons.forEach(function (s) {
      for (let i = 0; i < s.n; i++) parts.push(s.unit);
    });
    const off = offsets(parts.length);
    for (let i = 0; i < parts.length; i++) {
      let px = x + off[i][0];
      let py = y + off[i][1];
      if (card.line && parts.length > 1) {
        px = 1.4 + (15.2 / (parts.length - 1)) * i;
        py = y;
      }
      this.spawnUnit(side, parts[i], px, py, true, card.champion && i === 0 ? card.id : "");
    }
  };

  Match.prototype.spawnUnit = function (side, key, x, y, fromCard, championCard) {
    if (this.units.length > 96) return null;
    const src = U[key];
    if (!src) return null;
    const u = {
      id: this._id++,
      key: key,
      side: side,
      visual: src.visual,
      x: clamp(x, 0.4, W - 0.4),
      y: clamp(y, 0.4, H - 0.4),
      hp: src.hp,
      maxHp: src.hp,
      shield: src.shield || 0,
      maxShield: src.shield || 0,
      dmg: src.dmg || 0,
      dmgRamp: src.dmgRamp || 0,
      rampTime: src.rampTime || 0,
      ramp: 0,
      hit: src.hit || 1,
      spd: src.spd || 0,
      range: src.range || 0,
      projRange: src.projRange || 0,
      minRange: src.minRange || 0,
      sight: src.sight || 5.5,
      radius: src.radius || 0.4,
      mass: src.mass || 3,
      targets: src.targets || "ground",
      flying: !!src.flying,
      projectile: src.projectile || "",
      splash: src.splash || 0,
      splashSelf: !!src.splashSelf,
      slow: src.slow || 0,
      stun: src.stun || 0,
      knock: src.knock || 0,
      charge: !!src.charge,
      chargeDist: 0,
      kamikaze: src.kamikaze || null,
      onDeath: src.onDeath || null,
      spawnEvery: src.spawnEvery || 0,
      spawnId: src.spawnId || "",
      spawnN: src.spawnN || 1,
      spawnCd: src.spawnEvery ? src.spawnEvery * 0.65 : 0,
      lifetime: src.lifetime || 0,
      lifeLeft: src.lifetime || 0,
      elixirEvery: src.elixirEvery || 0,
      elixirCd: src.elixirEvery || 0,
      building: !!src.building,
      hideIdle: !!src.hideIdle,
      buried: 1,
      deploySplash: src.deploySplash || null,
      resetOnStun: !!src.resetOnStun,
      scale: src.scale || 1.3,
      deploy: fromCard ? (src.deployTime || DEPLOY) : 0,
      deployMax: fromCard ? (src.deployTime || DEPLOY) : 0,
      slowPow: 1,
      crownDmg: src.crownDmg || 0,
      dual: !!src.dual,
      jumpDmg: src.jumpDmg || 0,
      jumpMin: src.jumpMin || 0,
      jumpMax: src.jumpMax || 0,
      jumpCd: 0,
      enrageAt: src.enrageAt || 0,
      dashDmg: src.dashDmg || 0,
      dashMin: src.dashMin || 0,
      dashMax: src.dashMax || 0,
      dashCd: 0,
      dashSafe: !!src.dashSafe,
      ram: !!src.ram,
      chain: src.chain || 0,
      hex: !!src.hex,
      healOnHit: src.healOnHit || 0,
      reflect: src.reflect || 0,
      hook: !!src.hook,
      snare: src.snare || null,
      snareCd: src.snare ? 1 : 0,
      rocket: src.rocket || null,
      rocketCd: src.rocket ? src.rocket.every : 0,
      enchant: src.enchant || 0,
      enchantN: src.enchantN || 0,
      enchantRange: src.enchantRange || 0,
      panicAt: src.panicAt || 0,
      parry: src.parry || 0,
      parryCd: 0,
      parryReady: !!src.parry,
      championCard: championCard || "",
      ability: championCard && CARD[championCard] ? CARD[championCard].ability : null,
      abilityUses: championCard && CARD[championCard] && CARD[championCard].ability ? CARD[championCard].ability.uses : 0,
      abilityCd: 0,
      abilityLeft: 0,
      abilityHaste: 0,
      abilitySlow: 0,
      souls: 0,
      goldDashes: 0,
      linkLeft: 0,
      comboDmg: src.comboDmg || 0,
      standRamp: !!src.standRamp,
      stand: 0,
      canCloak: !!src.canCloak,
      cloak: src.canCloak ? 1 : 0,
      cloakBack: 0,
      cd: (src.hit || 1) * 0.45,
      swing: 0,
      hitPending: false,
      freeze: 0,
      slowT: 0,
      rageT: 0,
      flash: 0,
      hpShow: 0,
      dead: false,
      gone: false,
      deathT: 0,
      didDeath: false,
      targetId: 0,
      locked: false,
      retarget: 0,
      anim: Math.random(),
      vx: 0,
      vy: 0,
      aimX: 0,
      aimY: side === "player" ? -1 : 1,
      jiggle: 0,
      moving: false,
      attacking: false,
    };
    if (this.levelBoost) {
      u.maxHp = Math.max(1, Math.round(u.maxHp * this.levelBoost));
      u.hp = u.maxHp;
      if (u.dmg) u.dmg = Math.round(u.dmg * this.levelBoost);
    }
    this.units.push(u);
    return u;
  };

  Match.prototype.castSpell = function (side, card, x, y) {
    const s = card.spell;
    this.emit("spell", { spell: s.type, side: side });
    const king = this.towerOf(side, "king");
    if (s.type === "zap") {
      this.damageArea(side, x, y, s.radius, s.dmg, { stun: s.stun, air: true, crown: s.crown });
      this.fx.push({ kind: "zap", x: x, y: y, t: 0, life: 0.45, radius: s.radius });
      this.fx.push({ kind: "scorch", x: x, y: y, t: 0, life: 1.1, radius: s.radius * 0.55, tint: "zap" });
      this.shake = Math.max(this.shake, 3);
    } else if (s.type === "fireball" || s.type === "rocket" || s.type === "snowball") {
      this.projectiles.push({
        kind: s.type, side: side, x: king.x, y: king.y - 0.4, ox: king.x, oy: king.y - 0.4, tx: x, ty: y,
        speed: s.speed, dmg: s.dmg, crown: s.crown, splash: s.radius, homing: false, alive: true, style: s.type,
        knock: s.knock || 0, slow: s.slow || 0, slowPow: s.slowPow || 0.7,
        total: Math.hypot(x - king.x, y - (king.y - 0.4)) || 1, gone: 0, trail: 0,
      });
    } else if (s.type === "lightning") {
      this.zones.push({ kind: "lightning", side: side, x: x, y: y, spell: s, t: 0, life: (s.delay || 0.35) + 0.45, delay: s.delay || 0.35, fired: false });
      this.fx.push({ kind: "sky", x: x, y: y, t: 0, life: (s.delay || 0.35) + 0.4, radius: s.radius });
    } else if (s.type === "void") {
      this.zones.push({
        kind: "void", side: side, x: x, y: y, radius: s.radius, t: 0, life: s.duration,
        next: 1, strikes: 0,
        dmg1: s.dmg1, crown1: s.crown1, dmg24: s.dmg24, crown24: s.crown24, dmg5: s.dmg5, crown5: s.crown5,
      });
      this.fx.push({ kind: "void", x: x, y: y, t: 0, life: s.duration, radius: s.radius });
    } else if (s.type === "vines") {
      this.zones.push({
        kind: "vines", side: side, x: x, y: y, radius: s.radius, dmg: s.dmg, crown: s.crown,
        t: 0, life: (s.delay || 0.9) + (s.duration || 2), delay: s.delay || 0.9, duration: s.duration || 2,
        grabbed: false, ids: [], nextTick: -1,
      });
      this.fx.push({ kind: "vines", x: x, y: y, t: 0, life: (s.delay || 0.9) + (s.duration || 2), radius: s.radius });
    } else if (s.type === "arrows") {
      this.zones.push({ kind: "arrows", side: side, x: x, y: y, radius: s.radius, dmg: s.dmg, crown: s.crown, t: 0, life: 1.2, waves: s.waves || 3, next: 0.12, fired: 0 });
      this.fx.push({ kind: "arrows", x: x, y: y, t: 0, life: 1.1, radius: s.radius });
    } else if (s.type === "poison") {
      this.zones.push({ kind: "poison", side: side, x: x, y: y, radius: s.radius, dps: s.dps, crown: s.crown, t: 0, life: s.duration, tick: 0.05 });
      this.fx.push({ kind: "poison", x: x, y: y, t: 0, life: s.duration, radius: s.radius });
    } else if (s.type === "quake") {
      this.zones.push({ kind: "quake", side: side, x: x, y: y, radius: s.radius, dmg: s.dmg, buildingDmg: s.buildingDmg, crown: s.crown, slow: s.slow, slowPow: s.slowPow, t: 0, life: 3.1, pulses: s.pulses || 3, next: 0.15, fired: 0 });
      this.fx.push({ kind: "quake", x: x, y: y, t: 0, life: 3, radius: s.radius });
      this.shake = Math.max(this.shake, 5);
    } else if (s.type === "log" || s.type === "barrel") {
      const dir = side === "player" ? -1 : 1;
      this.projectiles.push({
        kind: "log", side: side, x: x, y: y, dir: dir, speed: s.speed, left: s.distance || (s.type === "barrel" ? 4.5 : 10.1), width: s.width, gone: 0,
        dmg: s.dmg, crown: s.crown, knock: s.knock, hit: {}, alive: true, style: "log", spawn: s.spawn || "",
      });
    } else if (s.type === "tornado") {
      this.zones.push({ kind: "tornado", side: side, x: x, y: y, radius: s.radius, dmg: s.dmg, crown: s.crown, pull: s.pull, t: 0, life: s.duration, tick: 0.05 });
      this.fx.push({ kind: "tornado", x: x, y: y, t: 0, life: s.duration, radius: s.radius });
    } else if (s.type === "freeze") {
      this.zones.push({ kind: "freeze", side: side, x: x, y: y, radius: s.radius, dmgLeft: s.dmg, crown: s.crown, t: 0, life: s.duration });
      this.fx.push({ kind: "freeze", x: x, y: y, t: 0, life: s.duration, radius: s.radius });
    } else if (s.type === "delivery") {
      this.damageArea(side, x, y, s.radius, s.dmg, { noAir: true, troopsOnly: true });
      this.spawnUnit(side, s.spawn, x, y, false);
      this.fx.push({ kind: "boom", x: x, y: y, t: 0, life: 0.35, radius: s.radius });
    } else if (s.type === "curse") {
      this.damageArea(side, x, y, s.radius, s.dmg, { air: true, crown: s.crown });
      for (let i = 0; i < this.units.length; i++) {
        const u = this.units[i];
        if (u.dead || u.side === side || u.building) continue;
        if (dist({ x: x, y: y }, u) <= s.radius) u.curse = side;
      }
      this.fx.push({ kind: "poison", x: x, y: y, t: 0, life: 0.8, radius: s.radius });
    } else if (s.type === "rage") {
      this.zones.push({ kind: "rage", side: side, x: x, y: y, radius: s.radius, t: 0, life: s.duration });
      this.damageArea(side, x, y, s.radius, s.dmg, { air: true, crown: s.crown, troopsOnly: true });
      this.fx.push({ kind: "rage", x: x, y: y, t: 0, life: s.duration, radius: s.radius });
    } else if (s.type === "clone") {
      const copies = [];
      for (let i = 0; i < this.units.length; i++) {
        const u = this.units[i];
        if (u.dead || u.side !== side || u.building || u.hp <= 1) continue;
        if (dist({ x: x, y: y }, u) <= s.radius) copies.push(u.key);
      }
      copies.forEach(function (key) {
        const baby = this.spawnUnit(side, key, x + (Math.random() - 0.5), y + (Math.random() - 0.5), false);
        if (baby) { baby.hp = 1; baby.maxHp = 1; }
      }, this);
      this.fx.push({ kind: "rage", x: x, y: y, t: 0, life: 0.6, radius: s.radius });
    } else if (s.type === "goblin-barrel") {
      const king = this.towerOf(side, "king");
      this.projectiles.push({
        kind: "barrel", side: side, x: king.x, y: king.y - 0.4, tx: x, ty: y,
        speed: s.speed, dmg: 0, splash: 0, homing: false, alive: true, style: "barrel",
      });
    } else if (s.type === "graveyard") {
      this.zones.push({ kind: "graveyard", side: side, x: x, y: y, radius: s.radius, every: s.every, tick: 0.2, t: 0, life: s.duration });
      this.fx.push({ kind: "grave", x: x, y: y, t: 0, life: s.duration, radius: s.radius });
    }
  };

  Match.prototype.towerOf = function (side, kind) {
    for (let i = 0; i < this.towers.length; i++) {
      if (this.towers[i].side === side && this.towers[i].towerKind === kind) return this.towers[i];
    }
    return this.towers[0];
  };

  Match.prototype.findById = function (id) {
    if (!id) return null;
    for (let i = 0; i < this.units.length; i++) if (this.units[i].id === id) return this.units[i];
    for (let i = 0; i < this.towers.length; i++) if (this.towers[i].id === id) return this.towers[i];
    return null;
  };

  Match.prototype.canHit = function (att, vic) {
    if (!vic || vic.dead || vic.side === att.side) return false;
    if (vic.hideIdle && vic.buried > 0.55) return false;
    if (vic.canCloak && vic.cloak > 0.5) return false;
    if (vic.deploy > 0.05 && vic !== att) {
      /* deploy is targetable, matching live play */
    }
    const air = !!vic.flying;
    if (att.targets === "buildings") return !!(vic.building || vic.towerKind);
    if (air && att.targets === "ground") return false;
    if (!air && att.targets === "air") return false;
    return true;
  };

  Match.prototype.goalTower = function (unit) {
    let best = null;
    let bestD = 1e9;
    const princesses = [];
    for (let i = 0; i < this.towers.length; i++) {
      const t = this.towers[i];
      if (t.side === unit.side || t.dead) continue;
      if (t.towerKind === "princess") princesses.push(t);
    }
    const pool = princesses.length ? princesses : this.towers.filter(function (t) {
      return t.side !== unit.side && !t.dead;
    });
    for (let i = 0; i < pool.length; i++) {
      const d = dist(unit, pool[i]);
      if (d < bestD) { bestD = d; best = pool[i]; }
    }
    return best;
  };

  Match.prototype.nearestBuilding = function (unit) {
    let best = null;
    let bestD = 1e9;
    const consider = function (o) {
      if (!o || o.dead || o.side === unit.side) return;
      if (!(o.building || o.towerKind)) return;
      const d = dist(unit, o);
      if (d < bestD) { bestD = d; best = o; }
    };
    for (let i = 0; i < this.towers.length; i++) consider(this.towers[i]);
    for (let i = 0; i < this.units.length; i++) if (this.units[i].building) consider(this.units[i]);
    return best;
  };

  Match.prototype.nearestFriend = function (unit) {
    let best = null;
    let bestD = 1e9;
    for (let i = 0; i < this.units.length; i++) {
      const f = this.units[i];
      if (f.dead || f.side !== unit.side || f.building || f.id === unit.id) continue;
      let d = dist(unit, f);
      if (f.hp < f.maxHp) d -= 3;
      if (d < bestD) { bestD = d; best = f; }
    }
    return best;
  };

  Match.prototype.dropLock = function (unit) {
    unit.locked = false;
    unit.swing = 0;
    unit.hitPending = false;
  };

  Match.prototype.aggroRange = function (unit) {
    return Math.max(unit.sight || 5.5, unit.range || 0);
  };

  Match.prototype.nearestInSight = function (unit) {
    const sight = this.aggroRange(unit);
    let best = null;
    let bestD = sight;
    const consider = (o) => {
      if (!this.canHit(unit, o)) return;
      const d = dist(unit, o);
      if (d <= bestD) { bestD = d; best = o; }
    };
    for (let i = 0; i < this.units.length; i++) consider(this.units[i]);
    for (let i = 0; i < this.towers.length; i++) consider(this.towers[i]);
    return best;
  };

  Match.prototype.laneGoal = function (unit) {
    const left = unit.x < 9;
    const pool = [];
    const add = (o) => {
      if (!o || o.dead || o.side === unit.side) return;
      if (!(o.building || o.towerKind)) return;
      pool.push(o);
    };
    for (let i = 0; i < this.towers.length; i++) add(this.towers[i]);
    for (let i = 0; i < this.units.length; i++) if (this.units[i].building) add(this.units[i]);
    const same = pool.filter(function (o) { return (o.x < 9) === left; });
    const lane = same.length ? same : pool;
    let best = null;
    let bestD = 1e9;
    for (let i = 0; i < lane.length; i++) {
      const d = dist(unit, lane[i]);
      if (d < bestD) { bestD = d; best = lane[i]; }
    }
    return best || this.goalTower(unit);
  };

  Match.prototype.acquire = function (unit) {
    if (unit.locked) {
      const cur = this.findById(unit.targetId);
      if (cur && !cur.dead && this.canHit(unit, cur) && this.inAttackRange(unit, cur)) return cur;
      this.dropLock(unit);
    }
    const seen = this.nearestInSight(unit);
    if (seen && (unit.targets !== "buildings" || seen.building || seen.towerKind)) return seen;
    return this.laneGoal(unit);
  };

  Match.prototype.inAttackRange = function (unit, target) {
    if (!target) return false;
    const reach = unit.range + (target.radius || 0) * 0.75 + (unit.radius || 0) * 0.2;
    const d = dist(unit, target);
    if (unit.minRange && d < unit.minRange) return false;
    return d <= reach;
  };

  Match.prototype.waypoint = function (unit, tx, ty) {
    if (unit.flying || unit.building) return { x: tx, y: ty };
    const south = unit.y >= R1 - 0.08;
    const north = unit.y <= R0 + 0.08;
    const goalSouth = ty >= R1 - 0.08;
    const goalNorth = ty <= R0 + 0.08;
    const crosses = (unit.y > R1 && ty < R0) || (unit.y < R0 && ty > R1);
    if (!crosses && !inRiver(unit.x, unit.y)) return { x: tx, y: ty };
    const b = bridgeNear((unit.x + tx) * 0.5);
    const mid = (b.x0 + b.x1) / 2;
    if (unit.y > ty) {
      if (unit.y > R1 + 0.4) return { x: mid, y: R1 + 0.02 };
      if (unit.y > R0 - 0.05) return { x: mid, y: R0 - 0.28 };
      return { x: tx, y: ty };
    }
    if (unit.y < R0 - 0.4) return { x: mid, y: R0 - 0.02 };
    if (unit.y < R1 + 0.05) return { x: mid, y: R1 + 0.28 };
    return { x: tx, y: ty };
  };

  Match.prototype.moveToward = function (unit, tx, ty, dt) {
    let haste = 1;
    if (unit.slowT > 0) haste *= unit.slowPow || 0.65;
    if (unit.rageT > 0) haste *= 1.3;
    if (unit.abilitySlow) haste *= unit.abilitySlow;
    if (unit.enrageAt && unit.hp <= unit.maxHp * unit.enrageAt) haste *= 1.6;
    if (unit.charge && unit.chargeDist > 2.6) haste *= 2.4 / Math.max(0.4, unit.spd);
    const step = unit.spd * haste * dt;
    const dx = tx - unit.x;
    const dy = ty - unit.y;
    const d = Math.hypot(dx, dy) || 1;
    const m = Math.min(step, d);
    unit.x += (dx / d) * m;
    unit.y += (dy / d) * m;
    unit.vx = dx / d;
    unit.vy = dy / d;
    unit.aimX = dx / d;
    unit.aimY = dy / d;
    unit.moving = m > 0.002;
    if (unit.charge && unit.moving) unit.chargeDist += m;
    if (inRiver(unit.x, unit.y)) {
      const b = bridgeNear(unit.x);
      const mid = (b.x0 + b.x1) / 2;
      unit.x += Math.sign(mid - unit.x) * step * 1.4;
    }
    unit.x = clamp(unit.x, 0.35, W - 0.35);
    unit.y = clamp(unit.y, 0.35, H - 0.35);
  };

  Match.prototype.hurt = function (vic, amount, src, opt) {
    if (!vic || vic.dead || amount <= 0) return;
    if (vic.intangible > 0) return;
    if (vic.hideIdle && vic.buried > 0.55) return;
    if (vic.monkOn) {
      if (!src) {
        const back = opt.from ? this.findById(opt.from) : null;
        if (back && !back.dead && back.side !== vic.side) this.hurt(back, amount, null, { noReflect: true });
        else {
          const tower = this.goalTower(vic);
          if (tower) this.hurt(tower, Math.round(amount * 0.35), null, { noReflect: true });
        }
      }
      amount = Math.max(1, Math.round(amount * 0.35));
    }
    if (vic.parryReady && src && !opt.noReflect && !src.towerKind && !src.building && !src.flying && (src.range || 0) <= 2.2) {
      vic.parryReady = false;
      vic.parryCd = vic.parry;
      this.hurt(src, amount * 2, null, { noReflect: true, stun: 0.3 });
      this.fx.push({ kind: "slash", x: vic.x, y: vic.y, t: 0, life: 0.2 });
      return;
    }
    opt = opt || {};
    let dmg = amount;
    if (vic.towerKind && opt.crown != null) dmg = opt.crown;
    if (vic.reflect && src && !opt.noReflect && !src.towerKind && !src.building) {
      this.hurt(src, vic.reflect, null, { noReflect: true });
    }
    if (vic.shield > 0) {
      const use = Math.min(vic.shield, dmg);
      vic.shield -= use;
      dmg -= use;
      if (vic.shield <= 0) this.fx.push({ kind: "shield", x: vic.x, y: vic.y, t: 0, life: 0.3 });
    }
    if (dmg <= 0) {
      vic.hpShow = 1.6;
      return;
    }
    vic.hp -= dmg;
    if (vic.towerKind && vic.hp > 0) this.emit("towerhit", {});
    vic.flash = 0.12;
    vic.jiggle = 0.16;
    vic.hpShow = 2.2;
    this.floaters.push({
      text: String(Math.round(dmg)),
      x: vic.x + (Math.random() - 0.5) * 0.3,
      y: vic.y - (vic.radius || 0.4),
      t: 0,
      life: 0.75,
      crit: dmg > 500,
    });
    if (vic.towerKind === "king" && !vic.active) this.wakeKing(vic);
    if (opt.stun) this.applyStun(vic, opt.stun);
    if (opt.slow) {
      vic.slowT = Math.max(vic.slowT, opt.slow);
      vic.slowPow = Math.min(vic.slowPow || 1, opt.slowPow || 0.65);
    }
    if (opt.freeze) {
      if (!(vic.freeze > 0)) this.resetAttack(vic);
      vic.freeze = Math.max(vic.freeze || 0, opt.freeze);
    }
    if (vic.hp <= 0) this.kill(vic, src);
  };

  Match.prototype.resetAttack = function (unit) {
    if (!unit) return;
    unit.locked = false;
    unit.targetId = 0;
    unit.swing = 0;
    unit.hitPending = false;
    unit.attacking = false;
    unit.cd = unit.hit || 1;
    if (unit.charge) unit.chargeDist = 0;
    if (unit.dmgRamp) unit.ramp = 0;
    unit.beamX = null;
    unit.beamY = null;
  };

  Match.prototype.applyStun = function (vic, dur) {
    vic.freeze = Math.max(vic.freeze || 0, dur);
    this.resetAttack(vic);
  };

  Match.prototype.wakeKing = function (king) {
    if (king.active || king.activateT > 0) return;
    king.activateT = 4;
    this.fx.push({ kind: "wake", x: king.x, y: king.y, t: 0, life: 4, side: king.side });
    this.emit("wake", { side: king.side });
  };

  Match.prototype.kill = function (vic) {
    if (vic.dead) return;
    vic.dead = true;
    vic.hp = 0;
    vic.deathT = 0.45;
    if (vic.towerKind) {
      vic.rubble = true;
      this.onTowerDown(vic);
      return;
    }
    if (vic.curse && !vic.building) this.spawnUnit(vic.curse, vic.curseUnit || "goblin", vic.x, vic.y, false);
    if (!vic.building && !vic.towerKind) {
      for (let i = 0; i < this.units.length; i++) {
        const king = this.units[i];
        if (king.dead || !king.ability || king.ability.kind !== "souls" || king === vic) continue;
        king.souls = Math.min(10, (king.souls || 0) + 1);
      }
    }
    if (vic.championCard && this.champOut[vic.side] === vic.championCard) {
      this.queues[vic.side].push(vic.championCard);
      this.champOut[vic.side] = null;
    }
    this.fx.push({ kind: "poof", x: vic.x, y: vic.y, t: 0, life: 0.45, scale: vic.scale || 1 });
    if (!vic.didDeath) {
      vic.didDeath = true;
      this.resolveDeath(vic);
    }
  };

  Match.prototype.resolveDeath = function (unit) {
    const od = unit.onDeath;
    if (!od) return;
    const self = this;
    const go = function () {
      if (od.bomb) {
        self.damageArea(unit.side, unit.x, unit.y, od.bomb.radius, od.bomb.dmg, { air: true });
        self.fx.push({ kind: "boom", x: unit.x, y: unit.y, t: 0, life: 0.5, radius: od.bomb.radius });
        self.shake = Math.max(self.shake, od.bomb.dmg > 400 ? 9 : 5);
        self.emit("explode", {});
      }
      if (od.hatch && unit.hatched) {
        self.spawnUnit(unit.side, od.hatch, unit.x, unit.y, false);
      }
      if (od.spawn && !(od.hatch && !unit.hatched)) {
        od.spawn.forEach(function (s) {
          const off = offsets(s.n);
          for (let i = 0; i < s.n; i++) self.spawnUnit(unit.side, s.unit, unit.x + off[i][0], unit.y + off[i][1], false);
        });
      }
      if (od.rage) {
        self.zones.push({ kind: "rage", side: unit.side, x: unit.x, y: unit.y, radius: od.rage.radius, t: 0, life: od.rage.duration });
        self.fx.push({ kind: "rage", x: unit.x, y: unit.y, t: 0, life: od.rage.duration, radius: od.rage.radius });
      }
      if (od.gift) {
        const other = unit.side === "player" ? "enemy" : "player";
        self.focus[other] = Math.min(SA.FOCUS_MAX, self.focus[other] + od.gift);
        self.floaters.push({ text: "+" + od.gift, x: unit.x, y: unit.y - 0.6, t: 0, life: 0.7, good: true });
      }
      if (od.slow) {
        self.damageArea(unit.side, unit.x, unit.y, od.slow.radius, od.slow.dmg, { slow: od.slow.duration, air: true });
        self.fx.push({ kind: "freeze", x: unit.x, y: unit.y, t: 0, life: 0.6, radius: od.slow.radius });
      }
    };
    if (od.bomb && od.bomb.fuse) {
      this.fx.push({ kind: "fuse", x: unit.x, y: unit.y, t: 0, life: od.bomb.fuse });
      const wait = od.bomb.fuse;
      this.zones.push({ kind: "fuse", t: 0, life: wait, fire: go });
    } else go();
  };

  Match.prototype.onTowerDown = function (tower) {
    const scorer = tower.side === "player" ? "enemy" : "player";
    this.fx.push({ kind: "rubble", x: tower.x, y: tower.y, t: 0, life: 1.2, big: tower.towerKind === "king" });
    this.fx.push({ kind: "crown", x: tower.x, y: tower.y - 0.4, t: 0, life: 1.15 });
    this.shake = Math.max(this.shake, tower.towerKind === "king" ? 14 : 8);
    this.emit("crown", { side: scorer, kind: tower.towerKind });
    if (tower.towerKind === "princess") {
      this.crowns[scorer] += 1;
      const king = this.towerOf(tower.side, "king");
      if (king && !king.dead) this.wakeKing(king);
      if (this.phase === "overtime") this.scheduleWin(scorer, "sudden");
    } else {
      this.crowns[scorer] = 3;
      this.scheduleWin(scorer, "king");
    }
  };

  Match.prototype.scheduleWin = function (side, reason) {
    if (this.winner && this.winReason === "sudden") {
      this.winner = null;
      this.finishSoon = 0;
      return;
    }
    this.winner = side;
    this.winReason = reason;
    this.finishSoon = reason === "king" ? 1.25 : 1.05;
  };

  Match.prototype.damageArea = function (side, x, y, radius, dmg, opt) {
    opt = opt || {};
    const self = this;
    const hitOne = function (o) {
      if (!o || o.dead || o.side === side) return;
      if (opt.troopsOnly && (o.building || o.towerKind)) return;
      if (!opt.air && o.flying) return;
      if (opt.noAir && o.flying) return;
      if (opt.groundOnly && (o.flying || o.towerKind || o.building)) return;
      if (dist({ x: x, y: y }, o) <= radius + (o.radius || 0) * 0.3) {
        const hitOpt = Object.assign({}, opt);
        if (o.towerKind && opt.crown != null) hitOpt.crown = opt.crown;
        let amount = dmg;
        if (o.building && !o.towerKind && opt.buildingDmg) amount = opt.buildingDmg;
        self.hurt(o, amount, null, hitOpt);
      }
    };
    for (let i = 0; i < this.units.length; i++) hitOne(this.units[i]);
    for (let i = 0; i < this.towers.length; i++) hitOne(this.towers[i]);
  };

  Match.prototype.lightning = function (side, x, y, s) {
    const pool = [];
    const add = function (o) {
      if (!o || o.dead || o.side === side) return;
      if (dist({ x: x, y: y }, o) <= s.radius + (o.radius || 0)) pool.push(o);
    };
    for (let i = 0; i < this.units.length; i++) add(this.units[i]);
    for (let i = 0; i < this.towers.length; i++) add(this.towers[i]);
    pool.sort(function (a, b) { return b.hp - a.hp; });
    const n = Math.min(s.hits, pool.length);
    for (let i = 0; i < n; i++) {
      this.hurt(pool[i], pool[i].towerKind ? (s.crown || s.dmg) : s.dmg, null, { stun: s.stun, crown: pool[i].towerKind ? s.crown : null });
      this.fx.push({ kind: "bolt", x: x, y: y, x2: pool[i].x, y2: pool[i].y, t: 0, life: 0.35 });
    }
    this.shake = Math.max(this.shake, 7);
  };

  Match.prototype.performHit = function (unit, target) {
    if (!target || target.dead) return;
    let dmg = unit.dmg;
    if (unit.dmgRamp) {
      const ramp = clamp(unit.ramp / unit.rampTime, 0, 1);
      dmg = unit.dmg + (unit.dmgRamp - unit.dmg) * ramp;
    }
    if (target.towerKind && unit.crownDmg) dmg = unit.crownDmg;
    if (unit.comboDmg) {
      unit.comboN = (unit.comboN || 0) + 1;
      if (unit.comboN % 3 === 0) {
        dmg = unit.comboDmg;
        if (!target.flying && !target.building && !target.towerKind) {
          const dx = target.x - unit.x;
          const dy = target.y - unit.y;
          const d = Math.hypot(dx, dy) || 1;
          target.kbx = (target.kbx || 0) + (dx / d) * 1.2;
          target.kby = (target.kby || 0) + (dy / d) * 1.2;
        }
      }
    }
    if (unit.runeLeft > 0 && unit.runeBonus) {
      unit.runeCount = (unit.runeCount || 0) + 1;
      if (unit.runeCount % 3 === 0) dmg += unit.runeBonus;
    }
    if (unit.charge && unit.chargeDist > 2.6) {
      dmg *= 2;
      unit.chargeDist = 0;
      this.fx.push({ kind: "charge", x: unit.x, y: unit.y, t: 0, life: 0.25 });
    }
    const opts = {};
    if (unit.stun) opts.stun = unit.stun;
    if (unit.slow) opts.slow = unit.slow;
    if (unit.kamikaze) {
      const k = unit.kamikaze;
      if (k.heal) {
        for (let i = 0; i < this.units.length; i++) {
          const f = this.units[i];
          if (f.dead || f.side !== unit.side || f.building || f === unit) continue;
          if (dist(unit, f) <= k.radius) f.hp = Math.min(f.maxHp, f.hp + k.heal);
        }
        if (k.dmg) this.damageArea(unit.side, unit.x, unit.y, k.radius, k.dmg, { air: true });
        this.fx.push({ kind: "rage", x: unit.x, y: unit.y, t: 0, life: 0.4, radius: k.radius });
      } else {
        this.damageArea(unit.side, unit.x, unit.y, k.radius, k.dmg, { freeze: k.freeze, stun: k.stun, air: true, buildingDmg: k.buildingDmg });
        this.fx.push({ kind: k.stun ? "zap" : "freeze", x: unit.x, y: unit.y, t: 0, life: 0.4, radius: k.radius });
      }
      unit.hp = 0;
      this.kill(unit);
      return;
    }
      if (unit.projectile === "boulder") {
        const bdx = target.x - unit.x;
        const bdy = target.y - unit.y;
        const bd = Math.hypot(bdx, bdy) || 1;
        this.projectiles.push({
          kind: "boulder", side: unit.side, x: unit.x, y: unit.y,
          vx: bdx / bd, vy: bdy / bd, left: 6.5, speed: 4.2, gone: 0,
          dmg: dmg, knock: unit.knock || 2.2, width: 0.7, hit: {}, alive: true, style: "boulder",
        });
        this.emit("shot", { style: "boulder" });
      } else if (unit.projectile === "axe") {
        const adx = target.x - unit.x;
        const ady = target.y - unit.y;
        const ad = Math.hypot(adx, ady) || 1;
        this.projectiles.push({
          kind: "axe", side: unit.side, owner: unit.id, x: unit.x, y: unit.y,
          vx: adx / ad, vy: ady / ad, left: unit.projRange || 6.5, speed: 7, phase: "out", gone: 0,
          dmg: dmg, knock: 0.7, width: 0.65, hit: {}, alive: true, style: "axe",
        });
        this.emit("shot", { style: "axe" });
      } else if (unit.projectile === "line") {
        const ldx = target.x - unit.x;
        const ldy = target.y - unit.y;
        const ld = Math.hypot(ldx, ldy) || 1;
        this.projectiles.push({
          kind: "line", side: unit.side, x: unit.x, y: unit.y,
          vx: ldx / ld, vy: ldy / ld, left: unit.projRange || 7.5, speed: 12, gone: 0,
          dmg: dmg, width: 0.4, hit: {}, alive: true, style: "line",
        });
        this.emit("shot", { style: "line" });
      } else if (unit.projectile === "beam" || unit.projectile === "chain" || unit.hook || (!unit.projectile && unit.range <= 2.2)) {
      if (unit.splash && unit.splashSelf) {
        this.damageArea(unit.side, unit.x, unit.y, unit.splash, dmg, { air: unit.targets !== "ground" });
      } else if (unit.splash) {
        this.damageArea(unit.side, target.x, target.y, unit.splash, dmg, { air: unit.targets !== "ground" });
      } else {
        this.hurt(target, dmg, unit, opts);
      }
      if (unit.knock && !target.flying && !target.towerKind && !target.building) {
        const dx = target.x - unit.x;
        const dy = target.y - unit.y;
        const d = Math.hypot(dx, dy) || 1;
        const push = unit.knock * (4 / (target.mass || 4));
        target.x += (dx / d) * push;
        target.y += (dy / d) * push;
      }
      if (unit.dual) {
        let second = null;
        let secondD = unit.range + 1;
        for (let i = 0; i < this.units.length; i++) {
          const o = this.units[i];
          if (o === target || !this.canHit(unit, o)) continue;
          const dd = dist(unit, o);
          if (dd < secondD) { secondD = dd; second = o; }
        }
        if (!second) {
          for (let i = 0; i < this.towers.length; i++) {
            const o = this.towers[i];
            if (o === target || !this.canHit(unit, o)) continue;
            const dd = dist(unit, o);
            if (dd < secondD) { secondD = dd; second = o; }
          }
        }
        if (second) this.hurt(second, unit.dmg, unit, { stun: unit.stun });
      }
      if (unit.chain > 1) {
        const seen = {};
        seen[target.id] = 1;
        let from = target;
        for (let n = 1; n < unit.chain; n++) {
          let nxt = null;
          let nxtD = 3.2;
          const pool = this.units.concat(this.towers);
          for (let i = 0; i < pool.length; i++) {
            const o = pool[i];
            if (seen[o.id] || !this.canHit(unit, o)) continue;
            const dd = dist(from, o);
            if (dd < nxtD) { nxtD = dd; nxt = o; }
          }
          if (!nxt) break;
          seen[nxt.id] = 1;
          this.hurt(nxt, unit.dmg, unit, { stun: unit.stun });
          this.fx.push({ kind: "bolt", x: from.x, y: from.y, x2: nxt.x, y2: nxt.y, t: 0, life: 0.2 });
          from = nxt;
        }
      }
      this.fx.push({ kind: "slash", x: (unit.x + target.x) / 2, y: (unit.y + target.y) / 2, t: 0, life: 0.2 });
      if (unit.splash) {
        const sx = unit.splashSelf ? unit.x : target.x;
        const sy = unit.splashSelf ? unit.y : target.y;
        this.fx.push({ kind: "splashring", x: sx, y: sy, t: 0, life: 0.28, radius: unit.splash });
      }
      if (unit.projectile === "beam" || unit.stun) {
        this.fx.push({ kind: "bolt", x: unit.x, y: unit.y - 0.2, x2: target.x, y2: target.y, t: 0, life: 0.18 });
      }
      this.emit("hit", { melee: !unit.projectile });
      if (unit.dmgRamp) unit.ramp += unit.hit;
      if (unit.canCloak && !(unit.abilityLeft > 0)) { unit.cloak = 0; unit.cloakBack = 1.5; }
      if (unit.healOnHit) {
        for (let i = 0; i < this.units.length; i++) {
          const f = this.units[i];
          if (f.dead || f.side !== unit.side || f.building || f === unit) continue;
          if (dist(unit, f) <= 2.5) f.hp = Math.min(f.maxHp, f.hp + unit.healOnHit);
        }
      }
      if (unit.hook && !target.building && !target.towerKind && !target.flying) {
        const hx = unit.x - target.x;
        const hy = unit.y - target.y;
        const hd = Math.hypot(hx, hy) || 1;
        target.x = clamp(unit.x - (hx / hd) * 1.1, 0.6, 17.4);
        target.y = clamp(unit.y - (hy / hd) * 1.1, 0.6, 31.4);
        this.fx.push({ kind: "bolt", x: unit.x, y: unit.y, x2: target.x, y2: target.y, t: 0, life: 0.25 });
      }
      if (unit.ram && (target.building || target.towerKind)) {
        unit.hp = 0;
        this.kill(unit);
      }
    } else {
      this.projectiles.push({
        kind: "shot",
        side: unit.side,
        x: unit.x,
        y: unit.y - 0.2,
        targetId: target.id,
        tx: target.x,
        ty: target.y,
        speed: unit.projectile === "boulder" || unit.projectile === "shell" ? 7 : unit.projectile === "bomb" ? 8 : 16,
        dmg: dmg,
        splash: unit.splash || 0,
        homing: unit.projectile !== "boulder" && unit.projectile !== "shell",
        alive: true,
        style: unit.projectile,
        stun: unit.stun || 0,
        slow: unit.slow || 0,
        knock: unit.knock || 0,
        air: unit.targets !== "ground",
        hex: unit.hex ? unit.side : "",
        from: unit.id,
      });
      this.emit("shot", { style: unit.projectile });
    }
  };

  Match.prototype.stepUnit = function (unit, dt) {
    if (unit.gone) return;
    if (unit.dead) {
      unit.deathT -= dt;
      if (unit.deathT <= 0) unit.gone = true;
      return;
    }
    unit.anim += dt;
    unit.flash = Math.max(0, unit.flash - dt);
    unit.jiggle = Math.max(0, (unit.jiggle || 0) - dt);
    unit.hpShow = Math.max(0, unit.hpShow - dt);
    unit.freeze = Math.max(0, unit.freeze - dt);
    if (unit.rooted) unit.rooted = Math.max(0, unit.rooted - dt);
    if (unit.freeze <= 0 && unit.wasFlying) {
      unit.flying = true;
      unit.wasFlying = false;
    }
    if (unit.kbx || unit.kby) {
      const ease = 1 - Math.pow(0.04, dt / 0.22);
      unit.x = clamp(unit.x + unit.kbx * ease, 0.4, 17.6);
      unit.y = clamp(unit.y + unit.kby * ease, 0.4, 31.6);
      unit.kbx *= 1 - ease;
      unit.kby *= 1 - ease;
      if (Math.hypot(unit.kbx, unit.kby) < 0.02) { unit.kbx = 0; unit.kby = 0; }
    }
    unit.slowT = Math.max(0, unit.slowT - dt);
    if (unit.slowT <= 0) unit.slowPow = 1;
    unit.rageT = Math.max(0, unit.rageT - dt);
    if (unit.jumpCd > 0) unit.jumpCd -= dt;
    if (unit.dashCd > 0) unit.dashCd -= dt;
    if (unit.canCloak && unit.cloakBack > 0) {
      unit.cloakBack -= dt;
      unit.cloak = 0;
      if (unit.cloakBack <= 0) unit.cloak = 1;
    }
    if (unit.deploy > 0) {
      unit.deploy -= dt;
      if (unit.deploy <= 0) {
        this.fx.push({ kind: "dust", x: unit.x, y: unit.y, t: 0, life: 0.42, radius: unit.radius || 0.5 });
      }
      if (unit.deploy <= 0 && unit.deploySplash) {
        this.damageArea(unit.side, unit.x, unit.y, unit.deploySplash.radius, unit.deploySplash.dmg, { air: true, stun: unit.deploySplash.stun || 0 });
        this.fx.push({ kind: "slam", x: unit.x, y: unit.y, t: 0, life: 0.4, radius: unit.deploySplash.radius });
        this.shake = Math.max(this.shake, 6);
        this.emit("slam", {});
      }
      return;
    }
    if (unit.lifetime) {
      unit.lifeLeft -= dt;
      if (unit.lifeLeft <= 0) {
        unit.hatched = true;
        unit.hp = 0;
        this.kill(unit);
        return;
      }
    }
    if (unit.spawnEvery) {
      unit.spawnCd -= dt;
      if (unit.spawnCd <= 0) {
        unit.spawnCd = unit.spawnEvery;
        const off = offsets(unit.spawnN);
        for (let i = 0; i < unit.spawnN; i++) {
          this.spawnUnit(unit.side, unit.spawnId, unit.x + off[i][0], unit.y + (unit.side === "player" ? -0.8 : 0.8) + off[i][1], false);
        }
      }
    }
    if (unit.parryCd > 0) {
      unit.parryCd -= dt;
      if (unit.parryCd <= 0) unit.parryReady = true;
    }
    if (unit.runeLeft > 0) unit.runeLeft -= dt;
    if (unit.intangible > 0) unit.intangible -= dt;
    if (unit.standRamp) {
      if (unit.attacking && !unit.moving) unit.stand = Math.min(1, (unit.stand || 0) + dt * 0.55);
      else unit.stand = Math.max(0, (unit.stand || 0) - dt * 3);
    }
    if (unit.abilityCd > 0) unit.abilityCd -= dt;
    if (unit.abilityLeft > 0) {
      unit.abilityLeft -= dt;
      if (unit.ability && unit.ability.kind === "cloak") { unit.canCloak = true; unit.cloak = 1; }
      if (unit.abilityLeft <= 0) {
        unit.abilityHaste = 0;
        unit.abilitySlow = 0;
        unit.monkOn = false;
        if (unit.ability && unit.ability.kind === "cloak") { unit.canCloak = false; unit.cloak = 0; }
      }
    }
    if (unit.linkLeft > 0) {
      unit.linkLeft -= dt;
      unit.linkTick = (unit.linkTick || 0) - dt;
      if (unit.linkTick <= 0) {
        unit.linkTick = 0.5;
        const tick = Math.round((unit.ability.link || 188) * 0.5);
        this.damageArea(unit.side, unit.x, unit.y, unit.ability.radius || 2, tick, { air: true });
        for (let i = 0; i < this.units.length; i++) {
          const m = this.units[i];
          if (m.dead || m.side !== unit.side || m.key !== "goblin-monster") continue;
          this.damageArea(unit.side, m.x, m.y, unit.ability.radius || 2, tick, { air: true });
        }
      }
    }
    if (unit.goldDashes > 0 && unit.freeze <= 0) {
      let nxt = null;
      let best = unit.goldRange || 5;
      const pool = this.units.concat(this.towers);
      for (let i = 0; i < pool.length; i++) {
        const o = pool[i];
        if (!o || o.dead || o.side === unit.side || (unit.goldHit && unit.goldHit[o.id])) continue;
        if (o.flying) continue;
        const d = dist(unit, o);
        if (d < best) { best = d; nxt = o; }
      }
      if (nxt) {
        const dir = unit.side === "player" ? 1 : -1;
        unit.x = clamp(nxt.x, 0.6, 17.4);
        unit.y = clamp(nxt.y + dir * 0.5, 0.6, 31.4);
        unit.intangible = 0.3;
        this.hurt(nxt, unit.goldDmg || unit.dmg, unit, {});
        unit.goldHit[nxt.id] = 1;
        unit.goldDashes -= 1;
        if (nxt.towerKind) unit.goldDashes = 0;
        this.fx.push({ kind: "slash", x: nxt.x, y: nxt.y, t: 0, life: 0.18 });
      }
    }
    if (unit.panicAt && !unit.panicked && unit.hp <= unit.maxHp * unit.panicAt) {
      unit.panicked = true;
      unit.targets = "buildings";
      unit.projectile = "";
      unit.range = 1.2;
      unit.spd = 2.4;
    }
    if (unit.rocket) {
      unit.rocketCd -= dt;
      if (unit.rocketCd <= 0) {
        let prey = null;
        let preyD = unit.rocket.max;
        const consider = (o) => {
          if (!o || o.dead || o.side === unit.side) return;
          if (o.building && !o.towerKind) return;
          const d = dist(unit, o);
          if (d >= unit.rocket.min && d < preyD) { preyD = d; prey = o; }
        };
        for (let i = 0; i < this.units.length; i++) consider(this.units[i]);
        for (let i = 0; i < this.towers.length; i++) consider(this.towers[i]);
        if (prey) {
          unit.rocketCd = unit.rocket.every;
          this.projectiles.push({
            kind: "shot", side: unit.side, x: unit.x, y: unit.y - 0.3, tx: prey.x, ty: prey.y,
            speed: 8, dmg: unit.rocket.dmg, splash: unit.rocket.splash || 1.5, homing: false,
            alive: true, style: "bomb", air: true, from: unit.id,
          });
        }
      }
    }
    if (unit.enchant) {
      const pals = [];
      for (let i = 0; i < this.units.length; i++) {
        const f = this.units[i];
        if (f.dead || f.side !== unit.side || f.building || f.id === unit.id) continue;
        if (dist(unit, f) <= unit.enchantRange) pals.push(f);
      }
      pals.sort(function (a, b) { return dist(unit, a) - dist(unit, b); });
      for (let i = 0; i < Math.min(unit.enchantN, pals.length); i++) {
        pals[i].runeBonus = unit.enchant;
        pals[i].runeLeft = 5;
      }
    }
    if (unit.snare) {
      unit.snareCd -= dt;
      if (unit.snareCd <= 0) {
        unit.snareCd = unit.snare.every || 2.2;
        let prey = null;
        let preyD = unit.snare.range || 5.5;
        for (let i = 0; i < this.units.length; i++) {
          const o = this.units[i];
          if (o.dead || o.side === unit.side || o.building || o.flying) continue;
          const d = dist(unit, o);
          if (d < preyD) { preyD = d; prey = o; }
        }
        if (prey) {
          this.projectiles.push({
            kind: "shot", side: unit.side, x: unit.x, y: unit.y - 0.2, targetId: prey.id,
            tx: prey.x, ty: prey.y, speed: 14, dmg: unit.snare.dmg || 70, splash: 0,
            homing: true, alive: true, style: "ice", slow: unit.snare.slow || 2.5, air: false, from: unit.id,
          });
        }
      }
    }
    if (unit.elixirEvery) {
      unit.elixirCd -= dt;
      if (unit.elixirCd <= 0) {
        unit.elixirCd = unit.elixirEvery;
        this.focus[unit.side] = Math.min(SA.FOCUS_MAX, this.focus[unit.side] + 1);
        this.floaters.push({ text: "+1", x: unit.x, y: unit.y - 0.8, t: 0, life: 0.7, crit: false, good: true });
      }
    }
    if (unit.range <= 0 && !unit.kamikaze) {
      unit.moving = false;
      unit.attacking = false;
      return;
    }
    if (unit.freeze > 0) {
      unit.moving = false;
      unit.attacking = false;
      unit.chargeDist = 0;
      return;
    }
    let target = this.acquire(unit);
    if (unit.kamikaze && unit.kamikaze.heal) target = this.nearestFriend(unit);
    if (target && unit.minRange && dist(unit, target) < unit.minRange) {
      target = null;
      const alt = this.goalTower(unit);
      if (alt && dist(unit, alt) >= unit.minRange) target = alt;
    }
    const prevId = unit.targetId;
    const nextId = target ? target.id : 0;
    if (prevId && nextId !== prevId) {
      unit.cd = unit.hit || 1;
      unit.swing = 0;
      unit.hitPending = false;
      if (unit.charge) unit.chargeDist = 0;
    }
    if (unit.dmgRamp && nextId !== prevId) unit.ramp = 0;
    unit.targetId = nextId;
    unit.beamX = null;
    unit.beamY = null;
    if (unit.hideIdle) unit.buried = target ? Math.max(0, unit.buried - dt * 3) : Math.min(1, unit.buried + dt * 2);
    if (!target) {
      if (unit.kamikaze && unit.kamikaze.heal) {
        const king = this.goalTower(unit);
        if (king) {
          unit.moving = true;
          const wp = this.waypoint(unit, king.x, king.y);
          this.moveToward(unit, wp.x, wp.y, dt);
          return;
        }
      }
      unit.moving = false;
      unit.attacking = false;
      return;
    }
    if (unit.jumpDmg && unit.jumpCd <= 0 && !unit.building) {
      const jd = dist(unit, target);
      if (jd >= unit.jumpMin && jd <= unit.jumpMax) {
        const dir = unit.side === "player" ? 1 : -1;
        unit.x = clamp(target.x, 0.6, 17.4);
        unit.y = clamp(target.y + dir * 0.9, 0.6, 31.4);
        this.damageArea(unit.side, target.x, target.y, 1.6, unit.jumpDmg, { air: false });
        this.fx.push({ kind: "slam", x: unit.x, y: unit.y, t: 0, life: 0.35, radius: 1.6 });
        this.shake = Math.max(this.shake, 5);
        unit.jumpCd = 3.2;
      }
    }
    if (unit.dashDmg && unit.dashCd <= 0 && !unit.building && target && !target.towerKind) {
      const jd = dist(unit, target);
      if (jd >= unit.dashMin && jd <= unit.dashMax) {
        const dir = unit.side === "player" ? 1 : -1;
        unit.x = clamp(target.x, 0.6, 17.4);
        unit.y = clamp(target.y + dir * 0.6, 0.6, 31.4);
        this.hurt(target, unit.dashDmg, unit, {});
        if (unit.dashSafe) unit.intangible = 0.35;
        this.fx.push({ kind: "slash", x: target.x, y: target.y, t: 0, life: 0.22 });
        unit.dashCd = 4;
        if (unit.canCloak && !(unit.abilityLeft > 0)) { unit.cloak = 0; unit.cloakBack = 1.5; }
      }
    }
    const ranged = this.inAttackRange(unit, target);
    if (unit.building && !ranged) {
      unit.moving = false;
      unit.attacking = false;
      unit.swing = 0;
      unit.hitPending = false;
      return;
    }
    if (ranged || unit.building) {
      unit.moving = false;
      const adx = target.x - unit.x;
      const ady = target.y - unit.y;
      const ad = Math.hypot(adx, ady) || 1;
      unit.aimX = adx / ad;
      unit.aimY = ady / ad;
      if (!unit.building && unit.charge) {
        /* keep charge until the hit lands */
      }
      unit.attacking = true;
      let haste = 1;
      if (unit.rageT > 0) haste *= 1.3;
      if (unit.abilityHaste) haste *= unit.abilityHaste;
      if (unit.standRamp) haste *= 1 + Math.min(1, unit.stand || 0) * 2;
      if (unit.enrageAt && unit.hp <= unit.maxHp * unit.enrageAt) haste *= 1.6;
      if (unit.slowT > 0) haste *= unit.slowPow || 0.65;
      const period = unit.hit / haste;
      if (unit.swing <= 0) {
        unit.cd -= dt * haste;
        if (unit.cd <= 0) {
          unit.cd = period;
          unit.swing = Math.min(0.42, Math.max(0.18, period * 0.42));
          unit.hitPending = true;
          unit.locked = true;
        }
      }
      if (unit.swing > 0) {
        const before = unit.swing;
        unit.swing -= dt;
        if (unit.hitPending && before > 0.1 && unit.swing <= 0.1) {
          unit.hitPending = false;
          this.performHit(unit, target);
        }
        if (unit.swing < 0) unit.swing = 0;
      }
      if (unit.projectile === "beam") {
        unit.beamX = target.x;
        unit.beamY = target.y;
      }
    } else {
      unit.attacking = false;
      unit.swing = 0;
      unit.hitPending = false;
      if (unit.dmgRamp && unit.ramp > 0) unit.ramp = Math.max(0, unit.ramp - dt * 2);
      const wp = this.waypoint(unit, target.x, target.y);
      this.moveToward(unit, wp.x, wp.y, dt);
    }
  };

  Match.prototype.stepTower = function (tower, dt) {
    if (tower.dead) return;
    tower.flash = Math.max(0, tower.flash - dt);
    tower.hpShow = Math.max(0, tower.hpShow - dt);
    tower.freeze = Math.max(0, (tower.freeze || 0) - dt);
    tower.slowT = Math.max(0, (tower.slowT || 0) - dt);
    tower.rageT = Math.max(0, (tower.rageT || 0) - dt);
    if (tower.activateT > 0) {
      tower.activateT -= dt;
      if (tower.activateT <= 0) {
        tower.active = true;
        tower.cd = 0.15;
      }
      return;
    }
    if (!tower.active || tower.freeze > 0) return;
    let best = null;
    let bestD = tower.range + 0.2;
    for (let i = 0; i < this.units.length; i++) {
      const o = this.units[i];
      if (!this.canHit(tower, o)) continue;
      const d = dist(tower, o);
      if (d < bestD) { bestD = d; best = o; }
    }
    tower.attacking = !!best;
    if (!best) return;
    let haste = 1;
    if (tower.rageT > 0) haste *= 1.3;
    if (tower.slowT > 0) haste *= tower.slowPow || 0.65;
    tower.cd -= dt * haste;
    if (tower.cd <= 0) {
      tower.cd = tower.hit / haste;
      tower.swing = 0.18;
      this.projectiles.push({
        kind: "shot",
        side: tower.side,
        x: tower.x,
        y: tower.y - (tower.towerKind === "king" ? 1.3 : 1.05),
        targetId: best.id,
        tx: best.x,
        ty: best.y,
        speed: tower.shotSpeed,
        dmg: tower.dmg,
        splash: 0,
        homing: true,
        alive: true,
        style: tower.projectile,
        air: true,
        from: tower.id,
      });
      this.emit("shot", { style: tower.projectile });
    }
    if (tower.swing > 0) tower.swing -= dt;
  };

  Match.prototype.stepProjectile = function (p, dt) {
    if (!p.alive) return;
    if (p.kind === "boulder") {
      p.x += p.vx * p.speed * dt;
      p.y += p.vy * p.speed * dt;
      p.left -= p.speed * dt;
      p.gone = (p.gone || 0) + p.speed * dt;
      for (let i = 0; i < this.units.length; i++) {
        const u = this.units[i];
        if (u.dead || u.side === p.side || u.flying || u.building || p.hit[u.id]) continue;
        if (dist(p, u) < p.width + (u.radius || 0.4)) {
          p.hit[u.id] = 1;
          const push = p.knock * Math.min(1, 4 / (u.mass || 4));
          this.hurt(u, p.dmg, null, {});
          u.kbx = (u.kbx || 0) + p.vx * push;
          u.kby = (u.kby || 0) + p.vy * push;
          this.fx.push({ kind: "impact", style: "boulder", x: u.x, y: u.y, t: 0, life: 0.2, radius: 0.6 });
        }
      }
      for (let i = 0; i < this.towers.length; i++) {
        const t = this.towers[i];
        if (t.dead || t.side === p.side || p.hit[t.id]) continue;
        if (dist(p, t) < p.width + t.radius) {
          p.hit[t.id] = 1;
          this.hurt(t, p.dmg, null, {});
        }
      }
      if (p.left <= 0) p.alive = false;
      return;
    }
    if (p.kind === "line") {
      p.x += p.vx * p.speed * dt;
      p.y += p.vy * p.speed * dt;
      p.left -= p.speed * dt;
      p.gone = (p.gone || 0) + p.speed * dt;
      const pierce = (o) => {
        if (!o || o.dead || o.side === p.side || p.hit[o.id]) return;
        if (o.building && !o.towerKind) return;
        if (dist(p, o) < p.width + (o.radius || 0.35)) {
          p.hit[o.id] = 1;
          this.hurt(o, p.dmg, null, {});
        }
      };
      for (let i = 0; i < this.units.length; i++) pierce(this.units[i]);
      for (let i = 0; i < this.towers.length; i++) pierce(this.towers[i]);
      if (p.left <= 0 || p.x < 0 || p.x > 18 || p.y < 0 || p.y > 32) p.alive = false;
      return;
    }
    if (p.kind === "axe") {
      if (p.phase === "back") {
        const owner = this.findById(p.owner);
        if (!owner || owner.dead) { p.alive = false; return; }
        const dx = owner.x - p.x;
        const dy = owner.y - p.y;
        const d = Math.hypot(dx, dy) || 1;
        if (d < 0.5) { p.alive = false; return; }
        p.vx = dx / d;
        p.vy = dy / d;
      }
      p.x += p.vx * p.speed * dt;
      p.y += p.vy * p.speed * dt;
      p.gone = (p.gone || 0) + p.speed * dt;
      p.left -= p.speed * dt;
      const pierce = (o) => {
        if (!o || o.dead || o.side === p.side || p.hit[o.id]) return;
        if (o.building && !o.towerKind) return;
        if (dist(p, o) < p.width + (o.radius || 0.4)) {
          p.hit[o.id] = 1;
          this.hurt(o, p.dmg, null, {});
          if (!o.towerKind) {
            o.kbx = (o.kbx || 0) + p.vx * p.knock;
            o.kby = (o.kby || 0) + p.vy * p.knock;
          }
        }
      };
      for (let i = 0; i < this.units.length; i++) pierce(this.units[i]);
      for (let i = 0; i < this.towers.length; i++) pierce(this.towers[i]);
      if (p.phase === "out" && (p.left <= 0 || p.x < 0.3 || p.x > 17.7 || p.y < 0.3 || p.y > 31.7)) {
        p.phase = "back";
        p.hit = {};
      }
      return;
    }
    if (p.kind === "log") {
      p.y += p.dir * p.speed * dt;
      p.left -= p.speed * dt;
      p.gone = (p.gone || 0) + p.speed * dt;
      for (let i = 0; i < this.units.length; i++) {
        const u = this.units[i];
        if (u.dead || u.side === p.side || u.flying || u.building || p.hit[u.id]) continue;
        if (Math.abs(u.x - p.x) < p.width + u.radius * 0.4 && Math.abs(u.y - p.y) < 0.55) {
          p.hit[u.id] = 1;
          this.hurt(u, p.dmg, null, {});
          const push = p.knock * (4 / (u.mass || 4));
          u.y += p.dir * push;
          u.chargeDist = 0;
        }
      }
      for (let i = 0; i < this.towers.length; i++) {
        const t = this.towers[i];
        if (t.dead || t.side === p.side || p.hit[t.id]) continue;
        if (Math.abs(t.x - p.x) < p.width + t.radius * 0.3 && Math.abs(t.y - p.y) < t.radius) {
          p.hit[t.id] = 1;
          this.hurt(t, p.crown || Math.round(p.dmg * 0.13), null, { crown: p.crown });
        }
      }
      this.fx.push({ kind: "logdust", x: p.x, y: p.y, t: 0, life: 0.25 });
      if (p.left <= 0 || p.y < 0.2 || p.y > H - 0.2) {
        p.alive = false;
        if (p.spawn) this.spawnUnit(p.side, p.spawn, p.x, p.y, false);
      }
      return;
    }
    let tx = p.tx;
    let ty = p.ty;
    if (p.homing && p.targetId) {
      const t = this.findById(p.targetId);
      if (t && !t.dead) { tx = t.x; ty = t.y; p.tx = tx; p.ty = ty; }
    }
    const dx = tx - p.x;
    const dy = ty - p.y;
    const d = Math.hypot(dx, dy);
    const step = p.speed * dt;
    if (d <= step + 0.18) {
      p.alive = false;
      p.x = tx;
      p.y = ty;
      this.resolveImpact(p);
    } else {
      p.x += (dx / d) * step;
      p.y += (dy / d) * step;
      p.gone = (p.gone || 0) + step;
      if (p.kind === "fireball" || p.kind === "rocket" || p.kind === "snowball") {
        p.trail = (p.trail || 0) - dt;
        if (p.trail <= 0 && this.fx.length < 160) {
          p.trail = 0.04;
          this.fx.push({ kind: "trail", style: p.kind, x: p.x, y: p.y, t: 0, life: 0.28, radius: 0.35 });
        }
      }
    }
  };

  Match.prototype.resolveImpact = function (p) {
    if (p.kind === "barrel") {
      const off = offsets(3);
      for (let i = 0; i < 3; i++) this.spawnUnit(p.side, "goblin", p.x + off[i][0], p.y + off[i][1], false);
      this.fx.push({ kind: "boom", x: p.x, y: p.y, t: 0, life: 0.35, radius: 1.1 });
      this.emit("deploy", { side: p.side, card: "goblin-barrel" });
      return;
    }
    if (p.kind === "fireball" || p.kind === "rocket" || p.kind === "snowball") {
      const slowOpt = p.kind === "snowball" ? { slow: p.slow, slowPow: p.slowPow } : {};
      this.damageArea(p.side, p.x, p.y, p.splash, p.dmg, Object.assign({ air: true, crown: p.crown }, slowOpt));
      if (p.kind === "snowball") this.knockSnowball(p);
      if (p.kind === "fireball") this.knockAlong(p, p.knock || 1.6);
      const burst = p.kind === "snowball" ? "snow" : "boom";
      this.fx.push({ kind: burst, x: p.x, y: p.y, t: 0, life: p.kind === "rocket" ? 0.7 : 0.5, radius: p.splash, rocket: p.kind === "rocket" });
      this.fx.push({ kind: "scorch", x: p.x, y: p.y, t: 0, life: 2.2, radius: p.splash, tint: p.kind });
      this.shake = Math.max(this.shake, p.kind === "rocket" ? 11 : p.kind === "snowball" ? 3 : 6);
      this.emit("explode", {});
      return;
    }
    const target = p.targetId ? this.findById(p.targetId) : null;
    if (p.splash) {
      this.damageArea(p.side, p.x, p.y, p.splash, p.dmg, { air: p.air, stun: p.stun, slow: p.slow });
      if (p.hex) {
        for (let i = 0; i < this.units.length; i++) {
          const u = this.units[i];
          if (u.dead || u.side === p.side || u.building) continue;
          if (dist(p, u) <= p.splash) { u.curse = p.hex; u.curseUnit = "hog"; }
        }
      }
    } else if (target && !target.dead) {
      this.hurt(target, p.dmg, null, { stun: p.stun, slow: p.slow, from: p.from });
      if (p.hex && !target.building && !target.towerKind) {
        target.curse = p.hex;
        target.curseUnit = "hog";
      }
      if (p.knock && !target.flying && !target.building && !target.towerKind) {
        target.y += (p.side === "player" ? -1 : 1) * p.knock * (3 / (target.mass || 3));
      }
    }
    this.fx.push({ kind: "impact", style: p.style || "arrow", x: p.x, y: p.y, t: 0, life: 0.28, radius: p.splash || 0.45 });
    if (p.splash) this.fx.push({ kind: "splashring", x: p.x, y: p.y, t: 0, life: 0.25, radius: p.splash });
  };

  Match.prototype.knockAlong = function (p, amount) {
    const dx = (p.tx || p.x) - (p.ox || p.x);
    const dy = (p.ty || p.y) - (p.oy || p.y);
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len;
    const uy = dy / len;
    for (let i = 0; i < this.units.length; i++) {
      const u = this.units[i];
      if (u.dead || u.side === p.side || u.building) continue;
      if (dist(p, u) > (p.splash || 2) + (u.radius || 0) * 0.3) continue;
      const push = amount * Math.min(1, 3 / (u.mass || 4));
      u.kbx = (u.kbx || 0) + ux * push;
      u.kby = (u.kby || 0) + uy * push;
      u.chargeDist = 0;
    }
  };

  Match.prototype.knockSnowball = function (p) {
    const dx = p.tx - p.ox;
    const dy = p.ty - p.oy;
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len;
    const uy = dy / len;
    for (let i = 0; i < this.units.length; i++) {
      const u = this.units[i];
      if (u.dead || u.side === p.side || u.building) continue;
      if (dist(p, u) > p.splash + (u.radius || 0) * 0.3) continue;
      const mass = u.mass || 4;
      const push = Math.min(1.8, p.knock || 1.8) * Math.min(1, 1.15 / mass);
      u.kbx = (u.kbx || 0) + ux * push;
      u.kby = (u.kby || 0) + uy * push;
      u.chargeDist = 0;
    }
  };

  Match.prototype.voidStrike = function (z) {
    const hits = [];
    const consider = (o) => {
      if (!o || o.dead || o.side === z.side) return;
      if (dist(z, o) <= z.radius + (o.radius || 0) * 0.25) hits.push(o);
    };
    for (let i = 0; i < this.units.length; i++) consider(this.units[i]);
    for (let i = 0; i < this.towers.length; i++) consider(this.towers[i]);
    const n = hits.length;
    if (!n) return;
    let dmg = z.dmg5;
    let crown = z.crown5;
    if (n === 1) { dmg = z.dmg1; crown = z.crown1; }
    else if (n <= 4) { dmg = z.dmg24; crown = z.crown24; }
    for (let i = 0; i < hits.length; i++) {
      const o = hits[i];
      this.hurt(o, o.towerKind ? crown : dmg, null, { crown: o.towerKind ? crown : null });
      this.fx.push({ kind: "voidhit", x: o.x, y: o.y, t: 0, life: 0.35 });
    }
    this.shake = Math.max(this.shake, 4);
  };

  Match.prototype.vineGrab = function (z) {
    const pool = [];
    const consider = (o) => {
      if (!o || o.dead || o.side === z.side) return;
      if (dist(z, o) <= z.radius + (o.radius || 0) * 0.3) pool.push(o);
    };
    for (let i = 0; i < this.units.length; i++) consider(this.units[i]);
    for (let i = 0; i < this.towers.length; i++) consider(this.towers[i]);
    pool.sort(function (a, b) { return b.hp - a.hp; });
    const picked = pool.slice(0, 3);
    z.ids = picked.map(function (o) { return o.id; });
    for (let i = 0; i < picked.length; i++) this.vineHit(picked[i], z, true);
    z.nextTick = 1;
    this.fx.push({ kind: "vinelock", x: z.x, y: z.y, t: 0, life: z.duration, ids: z.ids.slice() });
  };

  Match.prototype.vineHit = function (o, z, root) {
    if (!o || o.dead) return;
    const fixed = !!(o.building || o.towerKind);
    if (root && !fixed) {
      o.freeze = Math.max(o.freeze || 0, z.duration);
      o.rooted = z.duration;
      if (o.flying) {
        o.wasFlying = true;
        o.flying = false;
      }
      this.fx.push({ kind: "vinewrap", x: o.x, y: o.y, ox: z.x, oy: z.y, t: 0, life: z.duration });
    }
    this.hurt(o, o.towerKind ? z.crown : z.dmg, null, { crown: o.towerKind ? z.crown : null, stun: root && !fixed ? 0.05 : 0 });
  };

  Match.prototype.stepZone = function (z, dt) {
    z.t += dt;
    if (z.kind === "fuse") {
      if (z.t >= z.life) z.fire();
      return;
    }
    if (z.kind === "arrowstorm") {
      if (!z.fired && z.t >= z.life) {
        z.fired = true;
        this.damageArea(z.side, z.x, z.y, z.radius, z.dmg, { air: true, crown: z.crown });
        this.emit("explode", {});
      }
      return;
    }
    if (z.kind === "arrows") {
      if (z.fired < z.waves && z.t >= z.next) {
        z.fired += 1;
        z.next += 0.32;
        this.damageArea(z.side, z.x, z.y, z.radius, z.dmg, { air: true, crown: z.crown });
        this.fx.push({ kind: "arrowwave", x: z.x, y: z.y, t: 0, life: 0.28, radius: z.radius });
      }
      return;
    }
    if (z.kind === "quake") {
      if (z.fired < z.pulses && z.t >= z.next) {
        z.fired += 1;
        z.next += 1;
        this.damageArea(z.side, z.x, z.y, z.radius, z.dmg, { noAir: true, crown: z.crown, buildingDmg: z.buildingDmg });
        for (let i = 0; i < this.units.length; i++) {
          const u = this.units[i];
          if (u.dead || u.side === z.side || u.flying) continue;
          if (dist(z, u) <= z.radius + (u.radius || 0)) { u.slowT = z.slow; u.slowPow = z.slowPow; }
        }
        this.fx.push({ kind: "quakepulse", x: z.x, y: z.y, t: 0, life: 0.35, radius: z.radius });
        this.shake = Math.max(this.shake, 4);
      }
      return;
    }
    if (z.kind === "poison") {
      z.tick -= dt;
      if (z.tick <= 0) {
        z.tick = 0.5;
        this.damageArea(z.side, z.x, z.y, z.radius, z.dps * 0.5, { air: true, crown: (z.crown || 0) * 0.5, slow: 0.45, slowPow: 0.85 });
      }
      return;
    }
    if (z.kind === "freeze") {
      const self = this;
      const touch = function (o) {
        if (!o || o.dead || o.side === z.side) return;
        if (dist(z, o) <= z.radius + (o.radius || 0) * 0.25) {
          if (!(o.freeze > 0)) self.resetAttack(o);
          o.freeze = Math.max(o.freeze || 0, 0.25);
        }
      };
      for (let i = 0; i < this.units.length; i++) touch(this.units[i]);
      for (let i = 0; i < this.towers.length; i++) touch(this.towers[i]);
      if (z.dmgLeft) {
        this.damageArea(z.side, z.x, z.y, z.radius, z.dmgLeft, { air: true, crown: z.crown });
        z.dmgLeft = 0;
      }
      return;
    }
    if (z.kind === "rage") {
      for (let i = 0; i < this.units.length; i++) {
        const u = this.units[i];
        if (u.dead || u.side !== z.side || u.building) continue;
        if (dist(z, u) <= z.radius) u.rageT = 0.3;
      }
      return;
    }
    if (z.kind === "graveyard") {
      z.tick -= dt;
      if (z.tick <= 0) {
        z.tick = z.every;
        const a = Math.random() * Math.PI * 2;
        const r = Math.random() * z.radius * 0.85;
        this.spawnUnit(z.side, "skeleton", z.x + Math.cos(a) * r, z.y + Math.sin(a) * r, false);
      }
      return;
    }
    if (z.kind === "lightning") {
      if (!z.fired && z.t >= z.delay) {
        z.fired = true;
        this.lightning(z.side, z.x, z.y, z.spell);
      }
      return;
    }
    if (z.kind === "void") {
      while (z.strikes < 3 && z.t >= 1 + z.strikes) {
        z.strikes += 1;
        this.voidStrike(z);
      }
      return;
    }
    if (z.kind === "vines") {
      if (!z.grabbed && z.t >= z.delay) {
        z.grabbed = true;
        this.vineGrab(z);
      } else if (z.grabbed && z.nextTick > 0) {
        z.nextTick -= dt;
        if (z.nextTick <= 0) {
          z.nextTick = -1;
          for (let i = 0; i < z.ids.length; i++) this.vineHit(this.findById(z.ids[i]), z, false);
        }
      }
      return;
    }
    if (z.kind === "tornado") {
      z.tick = (z.tick == null ? 0.4 : z.tick) - dt;
      if (z.tick <= 0) {
        z.tick = 0.45;
        this.damageArea(z.side, z.x, z.y, z.radius, z.dmg, { air: true, crown: z.crown });
      }
      for (let i = 0; i < this.units.length; i++) {
        const u = this.units[i];
        if (u.dead || u.building || u.side === z.side) continue;
        const d = dist(z, u);
        if (d > z.radius || d < 0.08) continue;
        const step = Math.min((z.pull || 6) * dt, d);
        u.x += ((z.x - u.x) / d) * step;
        u.y += ((z.y - u.y) / d) * step;
        u.chargeDist = 0;
      }
      for (let i = 0; i < this.towers.length; i++) {
        const t = this.towers[i];
        if (t.dead || t.towerKind !== "king" || t.side === z.side) continue;
        if (dist(z, t) <= z.radius + t.radius) this.wakeKing(t);
      }
    }
  };

  Match.prototype.separate = function () {
    const list = this.units;
    for (let i = 0; i < list.length; i++) {
      const a = list[i];
      if (a.dead || a.building) continue;
      for (let j = i + 1; j < list.length; j++) {
        const b = list[j];
        if (b.dead || b.building) continue;
        if (!!a.flying !== !!b.flying) continue;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const d = Math.hypot(dx, dy) || 0.001;
        const min = (a.radius + b.radius) * 0.82;
        if (d >= min) continue;
        const push = (min - d) * 0.5;
        const ix = (dx / d) * push;
        const iy = (dy / d) * push;
        const wa = b.mass / (a.mass + b.mass);
        const wb = a.mass / (a.mass + b.mass);
        a.x -= ix * wa * 2 * wb;
        a.y -= iy * wa * 2 * wb;
        b.x += ix * wb * 2 * wa;
        b.y += iy * wb * 2 * wa;
      }
      for (let k = 0; k < this.towers.length; k++) {
        const t = this.towers[k];
        if (t.dead) continue;
        const dx = a.x - t.x;
        const dy = a.y - t.y;
        const d = Math.hypot(dx, dy) || 0.001;
        const min = t.radius * 0.82 + a.radius * 0.5;
        if (d < min) {
          a.x += (dx / d) * (min - d);
          a.y += (dy / d) * (min - d);
        }
      }
      if (!a.flying && inRiver(a.x, a.y)) {
        const b = bridgeNear(a.x);
        const mid = (b.x0 + b.x1) / 2;
        a.x += Math.sign(mid - a.x) * 0.08;
      }
      a.x = clamp(a.x, 0.3, W - 0.3);
      a.y = clamp(a.y, 0.3, H - 0.3);
    }
  };

  Match.prototype.tickClock = function (dt) {
    if (this.phase === "countdown" || this.phase === "tiebreak" || this.phase === "end") return;
    this.timeLeft -= dt;
    this.elapsed += dt;
    if (this.phase === "battle" && !this.doubled && this.timeLeft <= 60) {
      this.doubled = true;
      this.banner = { text: "2× FOCUS", sub: "Last minute", life: 2.15 };
      this.emit("banner", { text: "2x" });
    }
    if (this.timeLeft > 0) return;
    if (this.phase === "battle") {
      if (this.crowns.player === this.crowns.enemy) {
        this.phase = "overtime";
        this.timeLeft = 120;
        this.banner = { text: "OVERTIME", sub: "Sudden death", life: 2.3 };
        this.emit("banner", { text: "ot" });
        for (let i = 0; i < this.towers.length; i++) {
          if (this.towers[i].towerKind === "king" && !this.towers[i].dead) this.wakeKing(this.towers[i]);
        }
      } else {
        this.winner = this.crowns.player > this.crowns.enemy ? "player" : "enemy";
        this.winReason = "time";
        this.finish("time");
      }
      return;
    }
    if (this.phase === "overtime") {
      this.phase = "tiebreak";
      this.timeLeft = 0;
      this.banner = { text: "TIEBREAKER", sub: "Lowest tower falls", life: 2.2 };
      for (let i = 0; i < this.units.length; i++) this.units[i].gone = true;
      this.projectiles.length = 0;
    }
  };

  Match.prototype.stepTiebreak = function (dt) {
    const alive = this.towers.filter(function (t) { return !t.dead; });
    if (!alive.length) { this.finish("draw"); return; }
    let low = alive[0];
    let tied = false;
    for (let i = 1; i < alive.length; i++) {
      if (Math.abs(alive[i].hp - low.hp) < 2) tied = true;
      else if (alive[i].hp < low.hp) { low = alive[i]; tied = false; }
    }
    const same = alive.filter(function (t) { return Math.abs(t.hp - low.hp) < 2; });
    if (same.length > 1 && same.length === alive.length) {
      this.winner = null;
      this.winReason = "draw";
      this.finish("draw");
      return;
    }
    this.hurt(low, 1400 * dt, null, {});
  };

  Match.prototype.finish = function (reason) {
    if (this.over) return;
    this.over = true;
    this.phase = "end";
    this.winReason = this.winReason || reason || "";
    if (!this.winner && reason === "time") {
      if (this.crowns.player !== this.crowns.enemy) {
        this.winner = this.crowns.player > this.crowns.enemy ? "player" : "enemy";
      }
    }
    this.emit("end", { winner: this.winner, reason: this.winReason });
  };

  Match.prototype.championUnit = function (side) {
    for (let i = 0; i < this.units.length; i++) {
      const u = this.units[i];
      if (!u.dead && u.side === side && u.championCard) return u;
    }
    return null;
  };

  Match.prototype.tryAbility = function (side) {
    const u = this.championUnit(side);
    if (!u || !u.ability || u.abilityUses <= 0 || u.abilityCd > 0) return false;
    if (this.focus[side] + 1e-4 < u.ability.cost) return false;
    if (side === "enemy" && this.focus[side] < u.ability.cost + 2) return false;
    this.focus[side] -= u.ability.cost;
    u.abilityUses -= 1;
    if (u.ability.cooldown) u.abilityCd = u.ability.cooldown;
    this.runAbility(u);
    this.emit("ability", { side: side, kind: u.ability.kind });
    return true;
  };

  Match.prototype.runAbility = function (u) {
    const ab = u.ability;
    const self = this;
    if (ab.kind === "cloak") {
      u.abilityLeft = ab.duration;
      u.abilityHaste = ab.haste;
      u.abilitySlow = ab.slow;
      u.canCloak = true;
      u.cloak = 1;
    } else if (ab.kind === "chaindash") {
      u.goldDashes = ab.dashes;
      u.goldDmg = ab.dashDmg;
      u.goldRange = ab.range;
      u.goldHit = {};
    } else if (ab.kind === "escape") {
      const ox = u.x;
      const oy = u.y;
      u.x = clamp(18 - u.x, 0.6, 17.4);
      u.intangible = 0.5;
      this.zones.push({
        kind: "fuse", t: 0, life: 1, fire: function () {
          self.damageArea(u.side, ox, oy, 2, ab.bomb, { air: true });
          self.fx.push({ kind: "boom", x: ox, y: oy, t: 0, life: 0.4, radius: 2 });
          for (let i = 0; i < self.units.length; i++) {
            const o = self.units[i];
            if (o.dead || o.side === u.side || o.building) continue;
            if (dist({ x: ox, y: oy }, o) > 2.2) continue;
            const dx = o.x - ox;
            const dy = o.y - oy;
            const d = Math.hypot(dx, dy) || 1;
            o.kbx = (o.kbx || 0) + (dx / d) * 1.8;
            o.kby = (o.kby || 0) + (dy / d) * 1.8;
          }
        },
      });
    } else if (ab.kind === "souls") {
      const n = (ab.min || 6) + Math.min(ab.souls || 10, u.souls || 0);
      u.souls = 0;
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2;
        const r = 0.6 + Math.random() * 3.2;
        this.spawnUnit(u.side, "skeleton", u.x + Math.cos(a) * r, u.y + Math.sin(a) * r, false);
      }
      this.fx.push({ kind: "grave", x: u.x, y: u.y, t: 0, life: 0.6, radius: 3 });
    } else if (ab.kind === "monk") {
      u.monkOn = true;
      u.abilityLeft = ab.duration;
    } else if (ab.kind === "rescue") {
      const dir = u.side === "player" ? -1 : 1;
      const g = this.spawnUnit(u.side, ab.unit, u.x, u.y + dir * 1.2, false);
      if (g) {
        g.dashDmg = ab.charge;
        g.dashMin = 0.2;
        g.dashMax = 6;
        g.dashCd = 0;
      }
    } else if (ab.kind === "link") {
      u.linkLeft = ab.duration;
      u.linkTick = 0;
    } else if (ab.kind === "getaway") {
      u.canCloak = true;
      u.cloak = 1;
      u.abilityLeft = ab.hide || 1;
      const id = u.id;
      const y0 = u.y;
      const side = u.side;
      this.zones.push({
        kind: "fuse", t: 0, life: ab.hide || 1, fire: function () {
          const who = self.findById(id);
          if (!who || who.dead) return;
          const dir = side === "player" ? 1 : -1;
          who.y = clamp(y0 + dir * (ab.distance || 6), 0.6, 31.4);
          who.intangible = 0.3;
        },
      });
    }
  };

  Match.prototype.ai = function (dt) {
    this.aiCd -= dt;
    if (this.aiCd > 0) return;
    const diff = this.difficulty;
    this.aiCd = diff === "hard" ? 0.62 : diff === "easy" ? 2.5 : 1.25;
    if (diff === "easy" && Math.random() < 0.42) return;
    const side = "enemy";
    this.tryAbility(side);
    const hand = this.hands[side];
    const focus = this.focus[side];
    const affordable = [];
    for (let i = 0; i < hand.length; i++) {
      if (CARD[hand[i]] && CARD[hand[i]].cost <= focus + 1e-4) affordable.push({ id: hand[i], i: i });
    }
    if (!affordable.length) return;
    const threats = [];
    for (let i = 0; i < this.units.length; i++) {
      const u = this.units[i];
      if (u.dead || u.side !== "player" || u.deploy > 0) continue;
      if (u.y < R0 + 7) threats.push(u);
    }
    threats.sort(function (a, b) { return a.y - b.y; });
    if (threats.length && diff !== "easy" || (threats.length && Math.random() < 0.75)) {
      const spell = this.bestSpell(affordable, "player");
      if (spell && diff === "hard") {
        this.deploy(side, spell.id, spell.x, spell.y, spell.i);
        return;
      }
      if (threats[0].y < R0 + 1.5) {
        let def = null;
        for (let i = 0; i < affordable.length; i++) {
          const c = CARD[affordable[i].id];
          if (c.kind === "troop" && c.cost <= 5 && !(U[c.summons[0].unit] && U[c.summons[0].unit].targets === "buildings")) {
            if (!def || c.cost < CARD[def.id].cost) def = affordable[i];
          }
          if (c.kind === "building" && c.id !== "elixir-collector" && c.cost <= 5) {
            if (!def || c.cost <= 4) def = affordable[i];
          }
        }
        if (def) {
          const t = threats[0];
          const y = clamp(t.y - 1.3, 1.2, R0 - 0.7);
          const x = clamp(t.x + (Math.random() - 0.5), 1.2, W - 1.2);
          if (this.deploy(side, def.id, x, y, def.i).ok) return;
        }
      }
    }
    const gate = diff === "hard" ? 5.5 : diff === "medium" ? 7 : 8.5;
    if (focus < gate && !(threats.length && focus >= 6)) return;
    let pick = affordable[0];
    for (let i = 0; i < affordable.length; i++) {
      const c = CARD[affordable[i].id];
      const pc = CARD[pick.id];
      const score = (c.kind === "troop" ? 2 : 0) + (c.summons && U[c.summons[0].unit] && U[c.summons[0].unit].targets === "buildings" ? 4 : 0) + c.cost * 0.2;
      const ps = (pc.kind === "troop" ? 2 : 0) + (pc.summons && U[pc.summons[0].unit] && U[pc.summons[0].unit].targets === "buildings" ? 4 : 0) + pc.cost * 0.2;
      if (score > ps) pick = affordable[i];
    }
    const pockets = this.pockets(side);
    if (pockets.length && pick && CARD[pick.id].kind !== "spell" && Math.random() < 0.6) {
      const pocket = pockets[Math.floor(Math.random() * pockets.length)];
      const px = (pocket.x0 + pocket.x1) / 2;
      const py = (pocket.y0 + pocket.y1) / 2;
      if (this.deploy(side, pick.id, px, py, pick.i).ok) return;
    }
    const lane = Math.random() < 0.5 ? 4.1 : 13.9;
    const y = R0 - 1.15;
    if (!this.deploy(side, pick.id, lane, y, pick.i).ok) {
      this.deploy(side, pick.id, 9, 4.2, pick.i);
    }
  };

  Match.prototype.bestSpell = function (affordable, victimSide) {
    let best = null;
    for (let i = 0; i < affordable.length; i++) {
      const c = CARD[affordable[i].id];
      if (!c.spell) continue;
      const r = c.spell.radius || 2;
      let cx = 0;
      let cy = 0;
      let n = 0;
      let hp = 0;
      for (let k = 0; k < this.units.length; k++) {
        const u = this.units[k];
        if (u.dead || u.side !== victimSide || u.building) continue;
        cx += u.x; cy += u.y; n++; hp += u.hp;
      }
      if (n < (this.difficulty === "hard" ? 3 : 4)) continue;
      cx /= n; cy /= n;
      if (hp < c.cost * 180) continue;
      best = { id: affordable[i].id, i: affordable[i].i, x: cx, y: cy };
    }
    return best;
  };

  Match.prototype.update = function (dt) {
    dt = Math.min(dt, 0.05);
    if (this.paused) return;
    if (this.banner) {
      this.banner.life -= dt;
      if (this.banner.life <= 0) this.banner = null;
    }
    this.shake *= Math.pow(0.04, dt);
    if (this.shake < 0.05) this.shake = 0;
    for (let i = this.fx.length - 1; i >= 0; i--) {
      this.fx[i].t += dt;
      if (this.fx[i].t >= this.fx[i].life) this.fx.splice(i, 1);
    }
    for (let i = this.floaters.length - 1; i >= 0; i--) {
      this.floaters[i].t += dt;
      this.floaters[i].y -= dt * 0.8;
      if (this.floaters[i].t >= this.floaters[i].life) this.floaters.splice(i, 1);
    }
    if (this.phase === "countdown") {
      this.countT -= dt;
      if (this.countT <= 0) {
        this.phase = "battle";
        this.banner = { text: "BATTLE", sub: "Answer to deploy", life: 1.15 };
        this.emit("fight", {});
      }
      return;
    }
    if (this.over) return;
    if (this.phase === "tiebreak") {
      this.stepTiebreak(dt);
      return;
    }
    const rate = this.focusRate();
    this.focus.player = Math.min(SA.FOCUS_MAX, this.focus.player + rate * dt);
    this.focus.enemy = Math.min(SA.FOCUS_MAX, this.focus.enemy + rate * dt);
    if (this.phase === "overtime" && !this.tripled && this.timeLeft <= 60) {
      this.tripled = true;
      this.banner = { text: "3× FOCUS", sub: "Final minute", life: 2.15 };
      this.emit("banner", { text: "3x" });
    }
    this.tickClock(dt);
    if (this.over) return;
    for (let i = this.zones.length - 1; i >= 0; i--) {
      this.stepZone(this.zones[i], dt);
      if (this.zones[i].t >= this.zones[i].life) this.zones.splice(i, 1);
    }
    for (let i = 0; i < this.projectiles.length; i++) this.stepProjectile(this.projectiles[i], dt);
    this.projectiles = this.projectiles.filter(function (p) { return p.alive; });
    for (let i = 0; i < this.towers.length; i++) this.stepTower(this.towers[i], dt);
    const n = this.units.length;
    for (let i = 0; i < n; i++) this.stepUnit(this.units[i], dt);
    this.separate();
    this.units = this.units.filter(function (u) { return !u.gone; });
    if (this.winner && this.finishSoon > 0) {
      this.finishSoon -= dt;
      if (this.finishSoon <= 0) this.finish(this.winReason);
    } else if (!this.winner && this.phase !== "tiebreak") {
      this.ai(dt);
    }
  };

  Match.prototype.countLabel = function () {
    if (this.phase !== "countdown") return "";
    if (this.countT > 2.2) return "3";
    if (this.countT > 1.25) return "2";
    if (this.countT > 0.35) return "1";
    return "BATTLE";
  };

  SA.ARENA = { W: W, H: H, R0: R0, R1: R1, BRIDGES: BRIDGES };
  SA.formation = offsets;
  SA.Match = Match;
  SA.bridgeNear = bridgeNear;
  SA.inRiver = inRiver;
})(typeof globalThis !== "undefined" ? globalThis : this);
