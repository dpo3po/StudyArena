/* StudyArena roster. Numbers follow public tournament-standard timings (level 11):
   hit speed, range, move speed, deploy, and role. Names and art are original. */
(function (root) {
  "use strict";
  const SA = (root.StudyArena = root.StudyArena || {});

  const SLOW = 0.9;
  const MED = 1.2;
  const FAST = 1.8;
  const VFAST = 2.4;
  const VSLOW = 0.6;

  const U = {
    knight: { visual: "knight", hp: 1766, dmg: 202, hit: 1.1, spd: MED, range: 1.2, sight: 5.5, radius: 0.48, mass: 6, targets: "ground", scale: 1.45 },
    archer: { visual: "archer", hp: 348, dmg: 112, hit: 1.1, spd: MED, range: 5.5, sight: 5.5, radius: 0.36, mass: 3, targets: "both", projectile: "arrow", scale: 1.28 },
    goblin: { visual: "goblin", hp: 196, dmg: 126, hit: 1.1, spd: VFAST, range: 1.1, sight: 5.5, radius: 0.32, mass: 2, targets: "ground", scale: 1.12 },
    "spear-goblin": { visual: "spear-goblin", hp: 133, dmg: 70, hit: 1.1, spd: VFAST, range: 5.0, sight: 5.5, radius: 0.32, mass: 2, targets: "both", projectile: "spear", scale: 1.12 },
    skeleton: { visual: "skeleton", hp: 81, dmg: 81, hit: 1.0, spd: VFAST, range: 0.95, sight: 5.5, radius: 0.28, mass: 1, targets: "ground", scale: 1.02 },
    musketeer: { visual: "musketeer", hp: 726, dmg: 217, hit: 1.1, spd: MED, range: 6.0, sight: 6.0, radius: 0.38, mass: 5, targets: "both", projectile: "bullet", scale: 1.4 },
    "mini-pekka": { visual: "mini-pekka", hp: 1344, dmg: 718, hit: 1.6, spd: FAST, range: 1.2, sight: 5.5, radius: 0.46, mass: 8, targets: "ground", scale: 1.42 },
    valkyrie: { visual: "valkyrie", hp: 2097, dmg: 268, hit: 1.5, spd: MED, range: 1.25, sight: 5.5, radius: 0.5, mass: 6, targets: "ground", splash: 1.9, splashSelf: true, scale: 1.48 },
    hog: { visual: "hog", hp: 1696, dmg: 318, hit: 1.6, spd: VFAST, range: 1.2, sight: 6.5, radius: 0.55, mass: 6, targets: "buildings", scale: 1.62 },
    barbarian: { visual: "barbarian", hp: 636, dmg: 189, hit: 1.4, spd: MED, range: 1.2, sight: 5.5, radius: 0.42, mass: 4, targets: "ground", scale: 1.4 },
    minion: { visual: "minion", hp: 218, dmg: 99, hit: 1.0, spd: FAST, range: 1.2, sight: 5.5, radius: 0.32, mass: 2, targets: "both", flying: true, scale: 1.16 },
    balloon: { visual: "balloon", hp: 1596, dmg: 706, hit: 3.0, spd: MED, range: 1.3, sight: 7, radius: 0.6, mass: 6, targets: "buildings", flying: true, scale: 1.9, onDeath: { bomb: { dmg: 272, radius: 2.1 } } },
    witch: { visual: "witch", hp: 838, dmg: 115, hit: 1.1, spd: MED, range: 5.5, sight: 5.5, radius: 0.4, mass: 4, targets: "both", projectile: "orb", splash: 1.2, scale: 1.42, spawnEvery: 5.5, spawnId: "skeleton", spawnN: 1 },
    bomber: { visual: "bomber", hp: 348, dmg: 223, hit: 1.9, spd: MED, range: 4.5, sight: 5.5, radius: 0.36, mass: 3, targets: "ground", projectile: "bomb", splash: 1.7, scale: 1.3 },
    "baby-dragon": { visual: "baby-dragon", hp: 1152, dmg: 159, hit: 1.5, spd: FAST, range: 3.5, sight: 5.5, radius: 0.5, mass: 4, targets: "both", flying: true, projectile: "fire", splash: 1.45, scale: 1.62 },
    prince: { visual: "prince", hp: 1748, dmg: 348, hit: 1.4, spd: MED, range: 1.6, sight: 5.5, radius: 0.58, mass: 7, targets: "ground", charge: true, scale: 1.75 },
    wizard: { visual: "wizard", hp: 726, dmg: 281, hit: 1.4, spd: MED, range: 5.5, sight: 5.5, radius: 0.4, mass: 5, targets: "both", projectile: "fire", splash: 1.65, scale: 1.42 },
    giant: { visual: "giant", hp: 4090, dmg: 254, hit: 1.5, spd: SLOW, range: 1.35, sight: 6.5, radius: 0.75, mass: 12, targets: "buildings", scale: 2.2 },
    "giant-skeleton": { visual: "giant-skeleton", hp: 2660, dmg: 178, hit: 1.5, spd: MED, range: 1.3, sight: 5.5, radius: 0.72, mass: 10, targets: "ground", scale: 2.1, onDeath: { bomb: { dmg: 720, radius: 2.8, fuse: 1.0 } } },
    pekka: { visual: "pekka", hp: 3458, dmg: 816, hit: 1.8, spd: SLOW, range: 1.3, sight: 5.5, radius: 0.7, mass: 14, targets: "ground", scale: 2.05 },
    golem: { visual: "golem", hp: 5120, dmg: 312, hit: 2.5, spd: VSLOW, range: 1.35, sight: 6.5, radius: 0.85, mass: 18, targets: "buildings", scale: 2.3, onDeath: { bomb: { dmg: 196, radius: 1.8 }, spawn: [{ unit: "golemite", n: 2 }] } },
    golemite: { visual: "golemite", hp: 1040, dmg: 86, hit: 1.5, spd: SLOW, range: 1.2, sight: 6, radius: 0.5, mass: 8, targets: "buildings", scale: 1.4, onDeath: { bomb: { dmg: 110, radius: 1.4 } } },
    "ice-wizard": { visual: "ice-wizard", hp: 726, dmg: 89, hit: 1.7, spd: MED, range: 5.5, sight: 5.5, radius: 0.4, mass: 5, targets: "both", projectile: "ice", splash: 1.5, slow: 2.5, scale: 1.42 },
    "royal-giant": { visual: "royal-giant", hp: 2544, dmg: 203, hit: 1.7, spd: SLOW, range: 6.5, sight: 7, radius: 0.68, mass: 10, targets: "buildings", projectile: "cannon", scale: 2.1 },
    guard: { visual: "guard", hp: 81, shield: 208, dmg: 111, hit: 1.1, spd: FAST, range: 1.15, sight: 5.5, radius: 0.34, mass: 3, targets: "ground", scale: 1.2 },
    princess: { visual: "princess", hp: 261, dmg: 169, hit: 3.0, spd: MED, range: 9.0, sight: 9, radius: 0.34, mass: 2, targets: "both", projectile: "arrow", splash: 1.8, scale: 1.32 },
    "dark-prince": { visual: "dark-prince", hp: 1100, shield: 260, dmg: 218, hit: 1.3, spd: MED, range: 1.5, sight: 5.5, radius: 0.58, mass: 7, targets: "ground", charge: true, splash: 1.5, scale: 1.72 },
    "lava-hound": { visual: "lava-hound", hp: 3440, dmg: 34, hit: 1.3, spd: SLOW, range: 1.5, sight: 7, radius: 0.78, mass: 12, targets: "buildings", flying: true, scale: 2.2, onDeath: { spawn: [{ unit: "lava-pup", n: 6 }] } },
    "lava-pup": { visual: "lava-pup", hp: 196, dmg: 58, hit: 1.0, spd: FAST, range: 1.2, sight: 5.5, radius: 0.3, mass: 1, targets: "both", flying: true, scale: 1.05 },
    "ice-spirit": { visual: "ice-spirit", hp: 230, dmg: 95, hit: 0.5, spd: VFAST, range: 1.1, sight: 5.5, radius: 0.3, mass: 1, targets: "ground", scale: 1.05, kamikaze: { dmg: 95, radius: 1.6, freeze: 1.2 } },
    "fire-spirit": { visual: "fire-spirit", hp: 230, dmg: 188, hit: 0.4, spd: VFAST, range: 1.1, sight: 5.5, radius: 0.3, mass: 1, targets: "both", scale: 1.05, kamikaze: { dmg: 188, radius: 1.7 } },
    "electro-spirit": { visual: "electro-spirit", hp: 230, dmg: 91, hit: 0.4, spd: VFAST, range: 1.1, sight: 5.5, radius: 0.3, mass: 1, targets: "both", scale: 1.05, kamikaze: { dmg: 91, radius: 2.4, stun: 0.5 } },
    "heal-spirit": { visual: "heal-spirit", hp: 230, dmg: 0, hit: 0.4, spd: VFAST, range: 1.2, sight: 9, radius: 0.3, mass: 1, targets: "ground", scale: 1.05, kamikaze: { heal: 172, radius: 2.6 } },
    berserker: { visual: "berserker", hp: 1320, dmg: 198, hit: 1.2, spd: FAST, range: 1.2, sight: 5.5, radius: 0.42, mass: 4, targets: "ground", scale: 1.32, enrageAt: 0.5 },
    "wall-breaker": { visual: "wall-breaker", hp: 280, dmg: 160, hit: 0.4, spd: VFAST, range: 0.7, sight: 7, radius: 0.32, mass: 2, targets: "buildings", scale: 1.15, kamikaze: { dmg: 160, radius: 1.5, buildingDmg: 720 } },
    firecracker: { visual: "firecracker", hp: 260, dmg: 186, hit: 3, spd: FAST, range: 6, sight: 6, radius: 0.32, mass: 2, targets: "both", projectile: "fire", splash: 1.2, scale: 1.2 },
    "flying-machine": { visual: "flying-machine", hp: 510, dmg: 142, hit: 1.1, spd: FAST, range: 6, sight: 6, radius: 0.4, mass: 3, targets: "both", flying: true, projectile: "bullet", scale: 1.35 },
    hunter: { visual: "hunter", hp: 690, dmg: 460, hit: 2.2, spd: MED, range: 4, sight: 5, radius: 0.42, mass: 4, targets: "both", projectile: "dart", splash: 1.6, scale: 1.35 },
    zappy: { visual: "zappy", hp: 250, dmg: 90, hit: 1.6, spd: MED, range: 4.5, sight: 5, radius: 0.32, mass: 2, targets: "both", projectile: "zap", stun: 0.5, scale: 1.05 },
    executioner: { visual: "executioner", hp: 1100, dmg: 220, hit: 2.4, spd: MED, range: 4.5, sight: 5.5, radius: 0.48, mass: 6, targets: "both", projectile: "axe", scale: 1.5 },
    bandit: { visual: "bandit", hp: 780, dmg: 160, hit: 1.0, spd: VFAST, range: 1.0, sight: 6, radius: 0.38, mass: 3, targets: "ground", scale: 1.25, dashDmg: 320, dashMin: 3.5, dashMax: 6 },
    "battle-ram": { visual: "battle-ram", hp: 1100, dmg: 220, hit: 1.4, spd: MED, range: 1.0, sight: 6, radius: 0.6, mass: 6, targets: "buildings", charge: true, scale: 1.6, ram: true, onDeath: { spawn: [{ unit: "barbarian", n: 2 }] } },
    "royal-ghost": { visual: "royal-ghost", hp: 1100, dmg: 216, hit: 1.7, spd: FAST, range: 1.2, sight: 5.5, radius: 0.4, mass: 4, targets: "ground", scale: 1.35, canCloak: true },
    "night-witch": { visual: "night-witch", hp: 750, dmg: 150, hit: 1.3, spd: MED, range: 1.5, sight: 5.5, radius: 0.42, mass: 4, targets: "ground", scale: 1.4, spawnEvery: 5, spawnId: "bat", spawnN: 2, onDeath: { spawn: [{ unit: "bat", n: 4 }] } },
    "inferno-dragon": { visual: "inferno-dragon", hp: 1100, dmg: 30, dmgRamp: 350, rampTime: 4, hit: 0.4, spd: MED, range: 3.5, sight: 5, radius: 0.5, mass: 4, targets: "both", flying: true, projectile: "beam", scale: 1.55, resetOnStun: true },
    "magic-archer": { visual: "magic-archer", hp: 440, dmg: 142, hit: 1.1, spd: MED, range: 7, sight: 7, radius: 0.36, mass: 3, targets: "both", projectile: "line", scale: 1.28 },
    "electro-dragon": { visual: "electro-dragon", hp: 680, dmg: 120, hit: 2.1, spd: MED, range: 3.5, sight: 5, radius: 0.5, mass: 4, targets: "both", flying: true, projectile: "chain", stun: 0.5, chain: 3, scale: 1.5 },
    "skel-dragon": { visual: "baby-dragon", hp: 440, dmg: 70, hit: 1.7, spd: FAST, range: 3.5, sight: 5, radius: 0.42, mass: 3, targets: "both", flying: true, projectile: "fire", splash: 1.2, scale: 1.15 },
    "goblin-giant": { visual: "giant", hp: 2800, dmg: 180, hit: 1.7, spd: MED, range: 1.4, sight: 6, radius: 0.8, mass: 12, targets: "buildings", scale: 2.05, spawnEvery: 5.5, spawnId: "spear-goblin", spawnN: 1, onDeath: { spawn: [{ unit: "spear-goblin", n: 3 }] } },
    "royal-hog": { visual: "hog", hp: 430, dmg: 90, hit: 1.2, spd: VFAST, range: 0.8, sight: 6, radius: 0.45, mass: 4, targets: "buildings", scale: 1.25 },
    "mother-witch": { visual: "mother-witch", hp: 500, dmg: 110, hit: 1.1, spd: MED, range: 5.5, sight: 5.5, radius: 0.4, mass: 4, targets: "both", projectile: "fire", splash: 1.3, hex: true, scale: 1.4 },
    fisherman: { visual: "fisherman", hp: 1000, dmg: 180, hit: 1.3, spd: MED, range: 6, sight: 6, radius: 0.45, mass: 5, targets: "ground", hook: true, scale: 1.4 },
    "ram-rider": { visual: "ram-rider", hp: 1200, dmg: 200, hit: 1.4, spd: MED, range: 1.2, sight: 6, radius: 0.55, mass: 6, targets: "buildings", charge: true, scale: 1.6, snare: { dmg: 70, slow: 2.5, range: 5.5, every: 2.2 } },
    "cannon-cart": { visual: "cannon-cart", hp: 800, dmg: 170, hit: 1.1, spd: FAST, range: 5.5, sight: 5.5, radius: 0.5, mass: 5, targets: "ground", projectile: "cannon", scale: 1.45, onDeath: { spawn: [{ unit: "cannon", n: 1 }] } },
    "elixir-golem": { visual: "elixir-golem", hp: 1600, dmg: 140, hit: 1.4, spd: MED, range: 1.2, sight: 6, radius: 0.7, mass: 10, targets: "buildings", scale: 1.9, onDeath: { spawn: [{ unit: "elixir-blob", n: 2 }] } },
    "elixir-blob": { visual: "golemite", hp: 700, dmg: 70, hit: 1.3, spd: MED, range: 1.1, sight: 6, radius: 0.45, mass: 6, targets: "buildings", scale: 1.3, onDeath: { gift: 1, spawn: [{ unit: "elixir-mite", n: 1 }] } },
    "elixir-mite": { visual: "golemite", hp: 280, dmg: 40, hit: 1.1, spd: FAST, range: 0.9, sight: 5.5, radius: 0.3, mass: 2, targets: "buildings", scale: 0.95, onDeath: { gift: 1 } },
    "skeleton-barrel": { visual: "balloon", hp: 420, dmg: 90, hit: 0.5, spd: FAST, range: 0.8, sight: 7, radius: 0.45, mass: 3, targets: "buildings", flying: true, scale: 1.3, kamikaze: { dmg: 90, radius: 1.2 }, onDeath: { spawn: [{ unit: "skeleton", n: 4 }] } },
    "battle-healer": { visual: "battle-healer", hp: 1400, dmg: 140, hit: 1.4, spd: MED, range: 1.2, sight: 5.5, radius: 0.48, mass: 5, targets: "ground", scale: 1.4, healOnHit: 80 },
    "royal-recruit": { visual: "guard", hp: 260, shield: 180, dmg: 100, hit: 1.2, spd: MED, range: 1.1, sight: 5.5, radius: 0.36, mass: 3, targets: "ground", scale: 1.15 },
    "electro-giant": { visual: "electro-giant", hp: 3200, dmg: 160, hit: 1.8, spd: SLOW, range: 1.4, sight: 6, radius: 0.85, mass: 14, targets: "buildings", scale: 2.15, reflect: 90 },
    phoenix: { visual: "phoenix", hp: 900, dmg: 180, hit: 1.2, spd: MED, range: 1.4, sight: 5.5, radius: 0.48, mass: 4, targets: "both", flying: true, scale: 1.45, onDeath: { spawn: [{ unit: "phoenix-egg", n: 1 }] } },
    "phoenix-egg": { visual: "tombstone", hp: 360, range: 0, sight: 0, radius: 0.4, mass: 4, targets: "ground", scale: 1.05, lifetime: 3.5, onDeath: { hatch: "phoenix" } },
    bush: { visual: "bush", hp: 81, dmg: 0, hit: 1, spd: MED, range: 0.8, sight: 8, radius: 0.45, mass: 2, targets: "buildings", scale: 1.15, canCloak: true, ram: true, onDeath: { spawn: [{ unit: "bush-goblin", n: 2 }] } },
    "bush-goblin": { visual: "goblin", hp: 337, dmg: 256, hit: 1.4, spd: MED, range: 0.8, sight: 5.5, radius: 0.4, mass: 3, targets: "ground", scale: 1.2 },
    "goblin-machine": { visual: "goblin-machine", hp: 2265, dmg: 232, hit: 1.2, spd: MED, range: 1.2, sight: 6, radius: 0.7, mass: 8, targets: "ground", scale: 1.7, rocket: { dmg: 304, every: 4, min: 2.5, max: 5, splash: 1.5 } },
    demolisher: { visual: "demolisher", hp: 1300, dmg: 186, hit: 1.1, spd: MED, range: 5, sight: 6, radius: 0.55, mass: 5, targets: "ground", projectile: "bomb", splash: 1.5, scale: 1.45, panicAt: 0.5, onDeath: { bomb: { dmg: 186, radius: 1.8 } } },
    "rune-giant": { visual: "giant", hp: 2816, dmg: 153, hit: 1.5, spd: MED, range: 1.2, sight: 6.5, radius: 0.9, mass: 12, targets: "buildings", scale: 2.15, enchant: 220, enchantN: 2, enchantRange: 7 },
    "spirit-air": { visual: "spirit-dragon", hp: 1121, dmg: 320, hit: 1.4, spd: MED, range: 5, sight: 5.5, radius: 0.55, mass: 5, targets: "both", flying: true, projectile: "arrow", scale: 1.7 },
    "spirit-ground": { visual: "spirit-ground", hp: 1121, dmg: 320, hit: 1.2, spd: FAST, range: 1.2, sight: 5.5, radius: 0.48, mass: 5, targets: "ground", scale: 1.45 },
    "boss-bandit": { visual: "boss-bandit", hp: 2624, dmg: 245, hit: 1.1, spd: FAST, range: 0.8, sight: 6, radius: 0.5, mass: 6, targets: "ground", scale: 1.45, dashDmg: 491, dashMin: 3.5, dashMax: 6, dashSafe: true },
    ronin: { visual: "ronin", hp: 1779, dmg: 371, hit: 1.3, spd: FAST, range: 1.2, sight: 5.5, radius: 0.5, mass: 6, targets: "ground", scale: 1.48, parry: 3.5 },
    "archer-queen": { visual: "archer-queen", hp: 1000, dmg: 232, hit: 1.2, spd: MED, range: 5, sight: 5.5, radius: 0.42, mass: 4, targets: "both", projectile: "arrow", scale: 1.4 },
    "golden-knight": { visual: "golden-knight", hp: 1799, dmg: 168, hit: 0.9, spd: MED, range: 1.2, sight: 5.5, radius: 0.55, mass: 6, targets: "ground", scale: 1.5 },
    "mighty-miner": { visual: "miner", hp: 2250, dmg: 43, dmgRamp: 409, rampTime: 4, hit: 0.4, spd: MED, range: 1.6, sight: 5.5, radius: 0.55, mass: 8, targets: "ground", scale: 1.55, resetOnStun: true },
    "skeleton-king": { visual: "skeleton-king", hp: 2298, dmg: 204, hit: 1.6, spd: MED, range: 1.2, sight: 5.5, radius: 0.65, mass: 10, targets: "ground", splash: 1.3, scale: 1.7 },
    miner: { visual: "miner", hp: 1210, dmg: 193, hit: 1.2, spd: FAST, range: 1.2, sight: 5.5, radius: 0.42, mass: 5, targets: "ground", scale: 1.36 },
    sparky: { visual: "sparky", hp: 1452, dmg: 1302, hit: 4.0, spd: SLOW, range: 5.0, sight: 5.5, radius: 0.58, mass: 8, targets: "ground", projectile: "spark", splash: 1.6, scale: 1.72, resetOnStun: true },
    bowler: { visual: "bowler", hp: 1872, dmg: 266, hit: 2.5, spd: SLOW, range: 5, sight: 5.5, radius: 0.55, mass: 8, targets: "ground", projectile: "boulder", knock: 2.4, scale: 1.65 },
    lumberjack: { visual: "lumberjack", hp: 1286, dmg: 244, hit: 0.7, spd: VFAST, range: 1.2, sight: 5.5, radius: 0.44, mass: 5, targets: "ground", scale: 1.45, onDeath: { rage: { radius: 3.2, duration: 7 } } },
    "ice-golem": { visual: "ice-golem", hp: 1232, dmg: 75, hit: 2.5, spd: SLOW, range: 1.2, sight: 5.5, radius: 0.55, mass: 8, targets: "ground", scale: 1.58, onDeath: { slow: { dmg: 75, radius: 2.5, duration: 2.5 } } },
    "mega-minion": { visual: "mega-minion", hp: 695, dmg: 258, hit: 1.5, spd: MED, range: 1.4, sight: 5.5, radius: 0.4, mass: 4, targets: "both", flying: true, scale: 1.38 },
    "dart-goblin": { visual: "dart-goblin", hp: 261, dmg: 116, hit: 0.7, spd: VFAST, range: 6.5, sight: 6.5, radius: 0.32, mass: 2, targets: "both", projectile: "dart", scale: 1.18 },
    "electro-wizard": { visual: "electro-wizard", hp: 726, dmg: 100, hit: 1.8, spd: FAST, range: 5.0, sight: 5.5, radius: 0.4, mass: 5, targets: "both", projectile: "zap", stun: 0.5, scale: 1.42 },
    "elite-barbarian": { visual: "elite-barbarian", hp: 1150, dmg: 318, hit: 1.4, spd: VFAST, range: 1.2, sight: 5.5, radius: 0.46, mass: 6, targets: "ground", scale: 1.52 },
    bat: { visual: "bat", hp: 81, dmg: 67, hit: 1.1, spd: VFAST, range: 1.0, sight: 5.5, radius: 0.24, mass: 1, targets: "both", flying: true, scale: 0.92 },
    "mega-knight": { visual: "mega-knight", hp: 3650, dmg: 278, hit: 1.7, spd: MED, range: 1.35, sight: 5.5, radius: 0.75, mass: 12, targets: "ground", splash: 1.75, splashSelf: true, scale: 2.2, deploySplash: { dmg: 318, radius: 2.2 } },
    cannon: { visual: "cannon", building: true, hp: 824, dmg: 211, hit: 0.8, range: 5.5, sight: 5.5, radius: 0.75, mass: 30, targets: "ground", projectile: "cannon", lifetime: 30, scale: 1.75 },
    tesla: { visual: "tesla", building: true, hp: 954, dmg: 160, hit: 1.1, range: 5.5, sight: 5.5, radius: 0.7, mass: 30, targets: "both", projectile: "zap", lifetime: 30, scale: 1.7, hideIdle: true },
    mortar: { visual: "mortar", building: true, hp: 1312, dmg: 228, hit: 5.0, range: 11, minRange: 4.5, sight: 11, radius: 0.75, mass: 30, targets: "ground", projectile: "shell", splash: 1.8, lifetime: 30, scale: 1.8 },
    inferno: { visual: "inferno", building: true, hp: 1716, dmg: 28, dmgRamp: 440, rampTime: 4.0, hit: 0.4, range: 6.0, sight: 6, radius: 0.75, mass: 30, targets: "both", projectile: "beam", lifetime: 30, scale: 1.85, resetOnStun: true },
    "bomb-tower": { visual: "bomb-tower", building: true, hp: 1664, dmg: 211, hit: 1.6, range: 6.0, sight: 6, radius: 0.8, mass: 30, targets: "ground", projectile: "bomb", splash: 1.65, lifetime: 30, scale: 1.85 },
    tombstone: { visual: "tombstone", building: true, hp: 422, range: 0, sight: 0, radius: 0.65, mass: 30, targets: "ground", lifetime: 30, scale: 1.5, spawnEvery: 3.1, spawnId: "skeleton", spawnN: 1, onDeath: { spawn: [{ unit: "skeleton", n: 4 }] } },
    "goblin-hut": { visual: "goblin-hut", building: true, hp: 1032, range: 0, sight: 0, radius: 0.8, mass: 30, targets: "ground", lifetime: 29, scale: 1.9, spawnEvery: 4.7, spawnId: "spear-goblin", spawnN: 1 },
    collector: { visual: "collector", building: true, hp: 1020, range: 0, sight: 0, radius: 0.75, mass: 30, targets: "ground", lifetime: 70, scale: 1.65, elixirEvery: 8.75 },
    brawler: { visual: "goblin", hp: 1410, dmg: 190, hit: 1.1, spd: FAST, range: 0.8, sight: 5.5, radius: 0.5, mass: 6, targets: "ground", scale: 1.35 },
    cage: { visual: "tombstone", building: true, hp: 810, range: 0, sight: 0, radius: 0.7, mass: 30, targets: "ground", lifetime: 20, scale: 1.6, onDeath: { spawn: [{ unit: "brawler", n: 1 }] } },
    "barb-hut": { visual: "goblin-hut", building: true, hp: 1120, range: 0, sight: 0, radius: 0.85, mass: 30, targets: "ground", lifetime: 30, scale: 1.9, spawnEvery: 8, spawnId: "barbarian", spawnN: 1 },
    drill: { visual: "cannon", building: true, hp: 1120, range: 0, sight: 0, radius: 0.7, mass: 30, targets: "ground", lifetime: 12, scale: 1.5, spawnEvery: 2.4, spawnId: "goblin", spawnN: 1, onDeath: { spawn: [{ unit: "goblin", n: 2 }] } },
    xbow: { visual: "mortar", building: true, hp: 1320, dmg: 26, hit: 0.25, range: 11.5, sight: 11.5, radius: 0.8, mass: 30, targets: "ground", projectile: "arrow", lifetime: 30, scale: 1.85 },
  };

  function troop(id, name, cost, rarity, summons, blurb, extra) {
    return Object.assign({ id, name, cost, rarity, kind: "troop", summons, blurb }, extra || {});
  }
  function bld(id, name, cost, rarity, unit, blurb) {
    return { id, name, cost, rarity, kind: "building", summons: [{ unit, n: 1 }], blurb };
  }

  const CARDS = [
    troop("knight", "Hall Monitor", 3, "common", [{ unit: "knight", n: 1 }], "Melee guard with a shield. Walks at a steady pace and soaks hits."),
    troop("archers", "Pencil Pair", 3, "common", [{ unit: "archer", n: 2 }], "Two pencil-bows. They shoot ground and air."),
    troop("goblins", "Ink Gremlins", 2, "common", [{ unit: "goblin", n: 4 }], "Four very fast stabbers. They fall apart if splashed."),
    troop("spear-goblins", "Quill Gremlins", 2, "common", [{ unit: "spear-goblin", n: 3 }], "Three very fast throwers with a medium reach."),
    troop("skeletons", "Scrap Notes", 1, "common", [{ unit: "skeleton", n: 3 }], "The cheapest distraction on the desk."),
    troop("musketeer", "Proctor", 4, "rare", [{ unit: "musketeer", n: 1 }], "One precise long shot, ground or air. Keep a tank in front."),
    troop("mini-pekka", "Blue Blade", 4, "rare", [{ unit: "mini-pekka", n: 1 }], "Fast, single-target chops. Built to delete tanks."),
    troop("valkyrie", "Spin Scholar", 4, "rare", [{ unit: "valkyrie", n: 1 }], "Spins in a full circle. Clears notes and gremlins."),
    troop("hog-rider", "Rush Boar", 4, "rare", [{ unit: "hog", n: 1 }], "Very fast. Ignores troops and heads for buildings."),
    troop("barbarians", "Reading Circle", 5, "common", [{ unit: "barbarian", n: 5 }], "Five melee readers. A wall against a single rusher."),
    troop("minions", "Margin Imps", 3, "common", [{ unit: "minion", n: 3 }], "Three flyers. Ground-only fighters cannot touch them."),
    troop("minion-horde", "Imp Cloud", 5, "common", [{ unit: "minion", n: 6 }], "Six imps. Enormous damage if they are not spelled."),
    troop("balloon", "Bomb Blimp", 5, "epic", [{ unit: "balloon", n: 1 }], "Flies at buildings and bursts when it goes down."),
    troop("witch", "Cite Caster", 5, "epic", [{ unit: "witch", n: 1 }], "Splash bolts, plus a scrap note on a timer."),
    troop("skeleton-army", "Note Flood", 3, "epic", [{ unit: "skeleton", n: 14 }], "A crowd of notes. Deadly to anything that hits one at a time."),
    troop("bomber", "Eraser Toss", 2, "common", [{ unit: "bomber", n: 1 }], "Lobs erasers at ground groups. Cannot shoot up."),
    troop("baby-dragon", "Pocket Drake", 4, "epic", [{ unit: "baby-dragon", n: 1 }], "A flying splash attacker."),
    troop("prince", "Lance Scholar", 5, "epic", [{ unit: "prince", n: 1 }], "After a long run the next hit hits twice as hard."),
    troop("wizard", "Formula Sage", 5, "rare", [{ unit: "wizard", n: 1 }], "Area fire that reaches ground and air."),
    troop("giant", "Bound Giant", 5, "rare", [{ unit: "giant", n: 1 }], "Slow building-seeker. Put ranged cards behind him."),
    troop("giant-skeleton", "Bomb Binder", 6, "epic", [{ unit: "giant-skeleton", n: 1 }], "Drops a huge bomb shortly after he falls."),
    troop("pekka", "Iron Final", 7, "epic", [{ unit: "pekka", n: 1 }], "Slow armor and a sword that ends a duel in one or two hits."),
    troop("golem", "Tome Golem", 8, "epic", [{ unit: "golem", n: 1 }], "The slowest tank. Splits into two smaller tomes."),
    troop("ice-wizard", "Frost Lecturer", 3, "legendary", [{ unit: "ice-wizard", n: 1 }], "Low damage. Every splash hit slows movement and attacks."),
    troop("royal-giant", "Long Dean", 6, "common", [{ unit: "royal-giant", n: 1 }], "Outranges a side tower and only aims at buildings."),
    troop("guards", "Shield Notes", 3, "epic", [{ unit: "guard", n: 3 }], "Shields break first. The spears are still there after."),
    troop("princess", "Laureate", 3, "legendary", [{ unit: "princess", n: 1 }], "Very long splash range. She dies if anything reaches her."),
    troop("dark-prince", "Night Lance", 4, "epic", [{ unit: "dark-prince", n: 1 }], "A shielded charge that splashes when it connects."),
    troop("three-musketeers", "Three Proctors", 9, "rare", [{ unit: "musketeer", n: 3 }], "Three proctors. Spread them or one spell takes the set."),
    troop("lava-hound", "Ember Hound", 7, "legendary", [{ unit: "lava-hound", n: 1 }], "A flying tank that bursts into pups."),
    troop("ice-spirit", "Frost Wisp", 1, "common", [{ unit: "ice-spirit", n: 1 }], "Dashes in, freezes a small circle, and is gone."),
    troop("fire-spirit", "Ember Wisp", 1, "common", [{ unit: "fire-spirit", n: 1 }], "Leaps onto ground or air and pops in a small flame."),
    troop("electro-spirit", "Spark Wisp", 1, "common", [{ unit: "electro-spirit", n: 1 }], "Pops with a short stun. Resets a charging coil."),
    troop("heal-spirit", "Mending Wisp", 1, "rare", [{ unit: "heal-spirit", n: 1 }], "Runs to a hurt friend and patches them, then vanishes."),
    troop("berserker", "Red Marker", 4, "rare", [{ unit: "berserker", n: 1 }], "Swings faster and runs harder once she drops under half health."),
    troop("wall-breakers", "Crack Notes", 2, "epic", [{ unit: "wall-breaker", n: 2 }], "Two runners that ignore troops and blow a hole in a building."),
    troop("firecracker", "Firework Note", 3, "common", [{ unit: "firecracker", n: 1 }], "A long spark that bursts. She falls if anything reaches her."),
    troop("flying-machine", "Desk Glider", 4, "rare", [{ unit: "flying-machine", n: 1 }], "A flyer with a steady long shot, ground or air."),
    troop("hunter", "Scatter Quill", 4, "epic", [{ unit: "hunter", n: 1 }], "A wide short blast. Dangerous up close, weak at the edge."),
    troop("zappies", "Quiz Bolts", 4, "rare", [{ unit: "zappy", n: 3 }], "Three small zappers. Each shot stuns for a moment."),
    troop("executioner", "Loop Axe", 5, "epic", [{ unit: "executioner", n: 1 }], "Throws an axe that flies out and comes back, cutting both ways."),
    troop("bandit", "Ink Dash", 3, "legendary", [{ unit: "bandit", n: 1 }], "Dashes to a troop a few tiles away and hits once, then swings."),
    troop("battle-ram", "Reader Ram", 4, "rare", [{ unit: "battle-ram", n: 1 }], "Charges buildings. Two readers climb out when it connects or breaks."),
    troop("royal-ghost", "Quiet Reader", 3, "legendary", [{ unit: "royal-ghost", n: 1 }], "Stays unseen until the swing. Towers ignore him while he is quiet."),
    troop("night-witch", "Night Citer", 4, "legendary", [{ unit: "night-witch", n: 1 }], "Sends ink bats while she walks, and a cloud of them when she falls."),
    troop("inferno-dragon", "Beam Drake", 4, "legendary", [{ unit: "inferno-dragon", n: 1 }], "A flying beam that grows until the lock breaks or a stun lands."),
    troop("magic-archer", "Line Pencil", 4, "legendary", [{ unit: "magic-archer", n: 1 }], "A thin shot that keeps going and cuts everyone in the line."),
    troop("electro-dragon", "Chain Drake", 5, "epic", [{ unit: "electro-dragon", n: 1 }], "A flying zap that jumps to two more targets and stuns each."),
    troop("skeleton-dragons", "Bone Drakes", 4, "common", [{ unit: "skel-dragon", n: 2 }], "Two small flyers. Their breath splashes ground and air."),
    troop("goblin-giant", "Gremlin Giant", 6, "epic", [{ unit: "goblin-giant", n: 1 }], "Walks only at buildings. Quill gremlins hop off his back."),
    troop("royal-hogs", "Reader Hogs", 5, "rare", [{ unit: "royal-hog", n: 4 }], "Four fast riders that ignore troops and split across buildings."),
    troop("mother-witch", "Hog Hex", 4, "legendary", [{ unit: "mother-witch", n: 1 }], "Splashes a curse. A cursed troop that falls comes back as a hog for you."),
    troop("fisherman", "Hook Scholar", 3, "legendary", [{ unit: "fisherman", n: 1 }], "Hooks a ground troop in and yanks it next to him."),
    troop("ram-rider", "Snare Rider", 5, "legendary", [{ unit: "ram-rider", n: 1 }], "Rides at buildings and throws a snare that slows a troop."),
    troop("cannon-cart", "Gun Cart", 5, "epic", [{ unit: "cannon-cart", n: 1 }], "A moving cannon. When the cart breaks, the gun stays and keeps firing."),
    troop("elixir-golem", "Focus Golem", 3, "rare", [{ unit: "elixir-golem", n: 1 }], "A cheap building-seeker. Each piece that falls hands Focus to the other side."),
    troop("skeleton-barrel", "Note Barrel", 3, "common", [{ unit: "skeleton-barrel", n: 1 }], "Flies at buildings, then spills scrap notes where it pops."),
    troop("battle-healer", "Field Mender", 4, "rare", [{ unit: "battle-healer", n: 1 }], "Each swing patches nearby friends."),
    troop("royal-recruits", "Line Readers", 7, "common", [{ unit: "royal-recruit", n: 6 }], "Six shielded readers spread across the row you choose.", { line: true }),
    troop("electro-giant", "Spark Giant", 7, "epic", [{ unit: "electro-giant", n: 1 }], "Walks only at buildings. Anyone who hits him takes a shock."),
    troop("phoenix", "Ash Bird", 4, "legendary", [{ unit: "phoenix", n: 1 }], "A flyer that leaves an egg. If the egg lasts, the bird returns."),
    troop("bush", "Quiet Hedge", 2, "rare", [{ unit: "bush", n: 1 }], "An unseen shrub that walks at buildings. Two gremlins pop out when it arrives or a spell breaks it."),
    troop("goblin-machine", "Quill Rig", 5, "legendary", [{ unit: "goblin-machine", n: 1 }], "Melee arms up close, and a rocket for anything standing a few tiles out."),
    troop("demolisher", "Blast Gremlin", 4, "rare", [{ unit: "demolisher", n: 1 }], "Lobs blasts. Under half health he sprints at the nearest building, and he bursts when he falls."),
    troop("rune-giant", "Mark Giant", 4, "epic", [{ unit: "rune-giant", n: 1 }], "Walks at buildings. The two nearest friends deal extra damage on every third hit."),
    Object.assign(troop("spirit-empress", "Spirit Queen", 6, "legendary", [{ unit: "spirit-air", n: 1 }], "Tap the cost to switch. 6 rides the spirit dragon. 3 fights on foot."), { alt: { cost: 3, unit: "spirit-ground" } }),
    troop("boss-bandit", "Forest Boss", 6, "champion", [{ unit: "boss-bandit", n: 1 }], "Dashes in and cannot be hit while she is dashing. The button throws two getaways.", { champion: true, ability: { kind: "getaway", cost: 1, uses: 2, cooldown: 3, hide: 1, distance: 6 } }),
    troop("archer-queen", "Crown Archer", 5, "champion", [{ unit: "archer-queen", n: 1 }], "One champion per deck. Her button cloaks her and speeds her shots.", { champion: true, ability: { kind: "cloak", cost: 1, uses: 1, duration: 3.5, haste: 2.8, slow: 0.5 } }),
    troop("golden-knight", "Gold Dash", 4, "champion", [{ unit: "golden-knight", n: 1 }], "His button chains dashes through ground troops, then stops on a tower.", { champion: true, ability: { kind: "chaindash", cost: 1, uses: 1, dashes: 10, dashDmg: 335, range: 5 } }),
    troop("mighty-miner", "Drill Dean", 4, "champion", [{ unit: "mighty-miner", n: 1 }], "His drill ramps on one target. The button burrows across and leaves a bomb.", { champion: true, ability: { kind: "escape", cost: 1, uses: 1, bomb: 332 } }),
    troop("skeleton-king", "Bone King", 4, "champion", [{ unit: "skeleton-king", n: 1 }], "He collects souls. The button spends them to raise scrap notes.", { champion: true, ability: { kind: "souls", cost: 2, uses: 1, min: 6, souls: 10 } }),
    troop("ronin", "Page Ronin", 5, "legendary", [{ unit: "ronin", n: 1 }], "Parries one melee hit every few seconds and sends double that damage back."),
    troop("miner", "Stack Digger", 3, "legendary", [{ unit: "miner", n: 1 }], "Can be placed on either side of the river.", { deployAnywhere: true }),
    troop("sparky", "Coil Cart", 6, "legendary", [{ unit: "sparky", n: 1 }], "Charges a blast that erases clumps. A stun resets the coil."),
    troop("bowler", "Boulder Roll", 5, "epic", [{ unit: "bowler", n: 1 }], "Rolls a stone that knocks ground troops backward."),
    troop("lumberjack", "Red Editor", 4, "legendary", [{ unit: "lumberjack", n: 1 }], "Very fast chops. Drops a crunch-time vial when he falls."),
    troop("ice-golem", "Frost Block", 2, "rare", [{ unit: "ice-golem", n: 1 }], "A cheap slow body. Chills nearby enemies when it breaks."),
    troop("mega-minion", "Armored Imp", 3, "rare", [{ unit: "mega-minion", n: 1 }], "One tough flyer. Harder to remove than a swarm."),
    troop("dart-goblin", "Pin Gremlin", 3, "rare", [{ unit: "dart-goblin", n: 1 }], "Very fast, long range, and quick to fall."),
    troop("goblin-gang", "Gremlin Crew", 3, "common", [{ unit: "goblin", n: 3 }, { unit: "spear-goblin", n: 2 }], "Stabbers and quill-throwers on one card."),
    troop("electro-wizard", "Volt Tutor", 4, "legendary", [{ unit: "electro-wizard", n: 1 }], "Zaps and briefly stuns. Resets a charging coil."),
    troop("elite-barbarians", "Sprint Readers", 6, "common", [{ unit: "elite-barbarian", n: 2 }], "Two very fast, heavy hitters."),
    troop("bats", "Ink Bats", 2, "common", [{ unit: "bat", n: 5 }], "A cloud of tiny flyers. Any splash removes them."),
    troop("mega-knight", "Slam Dean", 7, "legendary", [{ unit: "mega-knight", n: 1 }], "Slams on landing, then splashes every swing."),

    { id: "fireball", name: "Comet Mark", cost: 4, rarity: "rare", kind: "spell", blurb: "A comet thrown from your tower. The blast shoves troops along its path.", spell: { type: "fireball", radius: 2.5, dmg: 688, crown: 159, speed: 14, knock: 1.6 } },
    { id: "rocket", name: "Final Comet", cost: 6, rarity: "rare", kind: "spell", blurb: "A slow, heavy comet. Small radius, very high damage.", spell: { type: "rocket", radius: 2, dmg: 1484, crown: 342, speed: 8 } },
    { id: "void", name: "Blank Field", cost: 5, rarity: "epic", kind: "spell", blurb: "Three dark strikes. Fewer targets means more damage each.", spell: { type: "void", radius: 2.5, duration: 4, dmg1: 696, crown1: 97, dmg24: 307, crown24: 51, dmg5: 153, crown5: 35 } },
    { id: "snowball", name: "Bench Snowball", cost: 2, rarity: "common", kind: "spell", blurb: "Rolls in from your tower, knocks back, and slows for 3 seconds.", spell: { type: "snowball", radius: 2.5, dmg: 179, crown: 45, speed: 13, knock: 1.8, slow: 3, slowPow: 0.7 } },
    { id: "vines", name: "Root Notes", cost: 3, rarity: "epic", kind: "spell", blurb: "After a short delay, roots the three toughest targets and pulls flyers to the ground.", spell: { type: "vines", radius: 2.5, dmg: 153, crown: 38, hits: 3, duration: 2, delay: 0.9 } },
    { id: "zap", name: "Jolt", cost: 2, rarity: "common", kind: "spell", blurb: "An instant burst. Stuns for half a second and resets charges.", spell: { type: "zap", radius: 2.5, dmg: 192, crown: 48, stun: 0.5 } },
    { id: "lightning", name: "Sky Bolts", cost: 6, rarity: "epic", kind: "spell", blurb: "Three bolts from the sky hit the highest health in the circle and stun.", spell: { type: "lightning", radius: 3.5, dmg: 1057, crown: 265, stun: 0.5, hits: 3, delay: 0.35 } },
    { id: "arrows", name: "Margin Notes", cost: 3, rarity: "common", kind: "spell", blurb: "Three waves of notes. Hits flyers and buildings. No push.", spell: { type: "arrows", radius: 3.5, dmg: 122, crown: 31, waves: 3 } },
    { id: "poison", name: "Ink Cloud", cost: 4, rarity: "epic", kind: "spell", blurb: "Ink ticks on everything in the puddle, buildings included.", spell: { type: "poison", radius: 3.5, dps: 75, crown: 18, duration: 8 } },
    { id: "quake", name: "Desk Quake", cost: 3, rarity: "rare", kind: "spell", blurb: "Three ground pulses. Buildings take extra. Troops slow.", spell: { type: "quake", radius: 3.5, dmg: 92, buildingDmg: 230, crown: 46, pulses: 3, slow: 3, slowPow: 0.5 } },
    { id: "log", name: "Rolling Ruler", cost: 2, rarity: "legendary", kind: "spell", blurb: "A ruler rolls down the lane, shoving ground troops.", spell: { type: "log", dmg: 290, crown: 48, knock: 1.5, width: 1.9, speed: 3.6, distance: 10.1 } },
    { id: "barb-barrel", name: "Reader Tube", cost: 2, rarity: "epic", kind: "spell", blurb: "Rolls like the ruler, then a reader hops out.", spell: { type: "barrel", dmg: 212, crown: 42, knock: 1.2, width: 1.5, speed: 2.4, distance: 4.5, spawn: "barbarian" } },
    { id: "tornado", name: "Study Draft", cost: 3, rarity: "epic", kind: "spell", blurb: "Pulls troops to the center. Ignores buildings. Can wake a king.", spell: { type: "tornado", radius: 5.5, dmg: 36, crown: 9, pull: 6, duration: 1.05 } },
    { id: "freeze", name: "Quiet Bell", cost: 4, rarity: "epic", kind: "spell", blurb: "A short stop for troops and buildings. Charges stay charged.", spell: { type: "freeze", radius: 3, dmg: 95, crown: 40, duration: 4 } },
    { id: "graveyard", name: "Scrap Yard", cost: 5, rarity: "legendary", kind: "spell", blurb: "Notes crawl out of the patch for several seconds.", spell: { type: "graveyard", radius: 4, duration: 9, every: 0.5 } },
    { id: "delivery", name: "Hall Drop", cost: 3, rarity: "common", kind: "spell", blurb: "A package hits ground troops, then a reader climbs out. Buildings are spared.", spell: { type: "delivery", radius: 3, dmg: 242, crown: 0, spawn: "barbarian" } },
    { id: "curse", name: "Margin Hex", cost: 2, rarity: "epic", kind: "spell", blurb: "Marks enemies. If they fall while marked, a friendly gremlin takes their place.", spell: { type: "curse", radius: 3, dmg: 121, crown: 24, duration: 5 } },
    { id: "rage", name: "Review Rush", cost: 2, rarity: "epic", kind: "spell", blurb: "Friends move and swing faster. A small sting to enemy troops.", spell: { type: "rage", radius: 5, dmg: 68, crown: 14, duration: 6 } },
    { id: "clone", name: "Carbon Copy", cost: 3, rarity: "epic", kind: "spell", blurb: "Copies your troops in the circle at 1 hit point. Skips buildings.", spell: { type: "clone", radius: 3 } },
    { id: "mirror", name: "Second Try", cost: 1, rarity: "epic", kind: "spell", blurb: "Plays your previous card again for one more Focus, a bit stronger.", spell: { type: "mirror" } },
    { id: "goblin-barrel", name: "Ink Barrel", cost: 3, rarity: "epic", kind: "spell", blurb: "A barrel flies in and three gremlins jump out. No blast.", spell: { type: "goblin-barrel", speed: 8 } },

    bld("cannon", "Courtyard Gun", 3, "common", "cannon", "Quick ground defense. Fades after 30 seconds."),
    bld("tesla", "Hidden Coil", 4, "common", "tesla", "Pops up to hit ground and air, then ducks when idle."),
    bld("mortar", "Siege Tube", 4, "common", "mortar", "Long shells. Blind to anything standing too close."),
    bld("inferno-tower", "Beam Spire", 5, "rare", "inferno", "A beam that grows until the lock breaks or the target is stunned."),
    bld("bomb-tower", "Splash Keep", 4, "rare", "bomb-tower", "Splash defense against ground swarms."),
    bld("tombstone", "Note Stone", 3, "rare", "tombstone", "Spawns notes, then spills more when it breaks."),
    bld("goblin-hut", "Quill Hut", 4, "rare", "goblin-hut", "Sends a quill gremlin out on a timer."),
    bld("elixir-collector", "Focus Well", 6, "rare", "collector", "Pumps extra Focus. Protect it."),
    bld("cage", "Gremlin Cage", 4, "rare", "cage", "A decoy. When it breaks, a brawler climbs out."),
    bld("barb-hut", "Reader Hut", 6, "rare", "barb-hut", "Sends a reader out on a slow timer."),
    Object.assign(bld("drill", "Ink Drill", 4, "epic", "drill", "Can be placed on either side. Gremlins pop out, and more when it breaks."), { deployAnywhere: true }),
    bld("xbow", "Long Quill", 6, "legendary", "xbow", "A very long, rapid shot at ground targets and buildings."),
  ];

  const byId = {};
  CARDS.forEach(function (c) { byId[c.id] = c; });

  SA.UNITS = U;
  SA.CARDS = CARDS;
  SA.CARD = byId;
  SA.FOCUS_MAX = 10;
  SA.FOCUS_RATE = 1 / 2.8;
  SA.DEPLOY_TIME = 1;
  SA.DEFAULT_DECK = ["knight", "archers", "musketeer", "giant", "fireball", "zap", "cannon", "minions"];
  SA.AI_DECKS = {
    easy: ["knight", "archers", "goblins", "cannon", "zap", "snowball", "bomber", "minions"],
    medium: ["hog-rider", "musketeer", "valkyrie", "cannon", "fireball", "vines", "skeletons", "mini-pekka"],
    hard: ["hog-rider", "musketeer", "mega-knight", "void", "rocket", "zap", "bats", "mini-pekka"],
  };
  SA.rarityColor = function (r) {
    if (r === "rare") return "#f08a24";
    if (r === "epic") return "#b05cff";
    if (r === "legendary") return "#f2c14e";
    if (r === "champion") return "#f0abfc";
    return "#b7c0cc";
  };

  const TOPIC_OF = {
    knight: "Percents", archers: "Decimals", goblins: "Decimals", "spear-goblins": "Decimals",
    skeletons: "Fractions", musketeer: "Reading", "mini-pekka": "Measurement", valkyrie: "Percents",
    "hog-rider": "Percents", barbarians: "Percents", minions: "Decimals", "minion-horde": "Number Sense",
    balloon: "Arithmetic", witch: "Fractions", "skeleton-army": "Number Sense", bomber: "Percents",
    "baby-dragon": "Fractions", prince: "Ratios", wizard: "Reading", giant: "Arithmetic",
    "giant-skeleton": "Big Division", pekka: "Arithmetic", golem: "Big Multiply", "ice-wizard": "Decimals",
    "royal-giant": "Arithmetic", guards: "Fractions", princess: "Reading", "dark-prince": "Arithmetic",
    "three-musketeers": "Big Multiply", "lava-hound": "Number Sense", "ice-spirit": "Fractions", "fire-spirit": "Fractions",
    "electro-spirit": "Decimals", "heal-spirit": "Number Sense", berserker: "Percents", "wall-breakers": "Arithmetic", firecracker: "Percents", "flying-machine": "Measurement", hunter: "Ratios", zappies: "Decimals", executioner: "Big Division", bandit: "Reading", "battle-ram": "Percents", "royal-ghost": "Reading", "night-witch": "Fractions", "inferno-dragon": "Big Division", "magic-archer": "Ratios", "electro-dragon": "Decimals", "skeleton-dragons": "Fractions", "goblin-giant": "Arithmetic", "royal-hogs": "Percents", "mother-witch": "Fractions", fisherman: "Reading", "ram-rider": "Ratios", "cannon-cart": "Measurement", "elixir-golem": "Number Sense", "skeleton-barrel": "Fractions", "battle-healer": "Number Sense", "royal-recruits": "Percents", "electro-giant": "Big Multiply", phoenix: "Reading", bush: "Fractions", "goblin-machine": "Decimals", demolisher: "Percents", "rune-giant": "Arithmetic", "spirit-empress": "Reading", "boss-bandit": "Percents", ronin: "Ratios", "archer-queen": "Reading", "golden-knight": "Percents", "mighty-miner": "Measurement", "skeleton-king": "Fractions", miner: "Reading",
    sparky: "Big Multiply", bowler: "Ratios", lumberjack: "Reading", "ice-golem": "Fractions",
    "mega-minion": "Measurement", "dart-goblin": "Decimals", "goblin-gang": "Number Sense", "electro-wizard": "Reading",
    "elite-barbarians": "Percents", bats: "Reading", "mega-knight": "Big Division",
    fireball: "Percents", rocket: "Big Multiply", void: "Reading", snowball: "Fractions",
    vines: "Ratios", zap: "Decimals", lightning: "Big Division",
    arrows: "Reading", poison: "Decimals", quake: "Measurement", log: "Arithmetic",
    "barb-barrel": "Percents", tornado: "Reading", freeze: "Number Sense", graveyard: "Fractions",
    delivery: "Arithmetic", curse: "Reading", rage: "Percents", clone: "Number Sense", mirror: "Arithmetic", "goblin-barrel": "Decimals",
    cannon: "Percents", tesla: "Decimals", mortar: "Ratios", "inferno-tower": "Big Division",
    "bomb-tower": "Arithmetic", tombstone: "Fractions", "goblin-hut": "Measurement", "elixir-collector": "Measurement",
    cage: "Decimals", "barb-hut": "Reading", drill: "Arithmetic", xbow: "Big Multiply"
  };
  SA.TOPIC_ORDER = ["Reading", "Percents", "Decimals", "Fractions", "Ratios", "Arithmetic", "Big Multiply", "Big Division", "Measurement", "Number Sense"];
  SA.TOPIC_COLOR = {
    Reading: "#38bdf8", Percents: "#f472b6", Decimals: "#2dd4bf", Fractions: "#fb923c",
    Ratios: "#a3e635", Arithmetic: "#f5c451", "Big Multiply": "#fb7185", "Big Division": "#818cf8",
    Measurement: "#fbbf24", "Number Sense": "#c084fc"
  };
  CARDS.forEach(function (c) { c.topic = TOPIC_OF[c.id] || "Arithmetic"; });
  function idsFor(topic) {
    return CARDS.filter(function (c) { return c.topic === topic; }).map(function (c) { return c.id; });
  }
  SA.PRESET_DECKS = [
    { name: "Balanced", blurb: "One card from each of eight topics.", cards: ["knight", "archers", "skeletons", "musketeer", "vines", "giant", "mini-pekka", "goblin-gang"] },
    { name: "Fractions", blurb: "Eight fraction cards.", cards: idsFor("Fractions").slice(0, 8) },
    { name: "Percents", blurb: "Eight percent cards.", cards: idsFor("Percents").slice(0, 8) },
    { name: "Decimals", blurb: "Eight decimal cards.", cards: idsFor("Decimals").slice(0, 8) },
    { name: "Reading", blurb: "Eight reading cards.", cards: idsFor("Reading").slice(0, 8) },
    { name: "Arithmetic + Number Sense", blurb: "Whole-number work and comparisons.", cards: idsFor("Arithmetic").concat(idsFor("Number Sense")).slice(0, 8) },
    { name: "Multiply & Division", blurb: "The big products and quotients.", cards: idsFor("Big Multiply").concat(idsFor("Big Division")).slice(0, 8) },
    { name: "Ratios & Measurement", blurb: "Scales, lengths, and rates.", cards: idsFor("Ratios").concat(idsFor("Measurement")).slice(0, 8) }
  ];
})(typeof globalThis !== "undefined" ? globalThis : this);
