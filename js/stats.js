/* Level 11 numbers from the public unit table at crtool.app (tournament standard).
   StudyArena names stay original; these are the combat figures for each analog. */
(function (root) {
  "use strict";
  const SA = root.StudyArena;
  const U = SA.UNITS;
  const SLOW = 0.9, MED = 1.2, FAST = 1.8, VFAST = 2.4;
  const SHORT = 0.8, MEDR = 1.2, LONG = 1.6;

  function put(id, o) {
    const u = U[id];
    if (!u) return;
    Object.assign(u, o);
    if (o.range) u.sight = Math.max(5.5, o.range);
  }

  put("knight", { hp: 1766, dmg: 202, hit: 1.2, spd: MED, range: MEDR, radius: 0.6, mass: 6 });
  put("archer", { hp: 304, dmg: 112, hit: 0.9, spd: MED, range: 5, radius: 0.45, mass: 3 });
  put("goblin", { hp: 202, dmg: 125, hit: 1.1, spd: VFAST, range: SHORT, radius: 0.4, mass: 2 });
  put("spear-goblin", { hp: 133, dmg: 81, hit: 1.6, spd: VFAST, range: 5, radius: 0.4, mass: 2 });
  put("skeleton", { hp: 81, dmg: 81, hit: 1.1, spd: FAST, range: SHORT, radius: 0.35, mass: 1 });
  put("musketeer", { hp: 721, dmg: 217, hit: 1.0, spd: MED, range: 6, radius: 0.5, mass: 5 });
  U.trio = Object.assign({}, U.musketeer, { hp: 906, dmg: 204, hit: 1.3, range: 6, sight: 6 });
  put("mini-pekka", { hp: 1390, dmg: 755, hit: 1.6, spd: FAST, range: SHORT, radius: 0.55, mass: 8 });
  put("valkyrie", { hp: 1907, dmg: 266, hit: 1.5, spd: MED, range: MEDR, splash: 2.0, radius: 0.6, mass: 6 });
  put("hog", { hp: 1697, dmg: 317, hit: 1.6, spd: VFAST, range: SHORT, targets: "buildings", radius: 0.65, mass: 6 });
  put("barbarian", { hp: 716, dmg: 192, hit: 1.4, spd: MED, range: SHORT, radius: 0.5, mass: 4 });
  put("minion", { hp: 230, dmg: 107, hit: 1.2, spd: FAST, range: 2.5, projectile: "dart", radius: 0.4, mass: 2 });
  put("balloon", { hp: 1676, dmg: 640, hit: 2.0, spd: MED, range: SHORT, targets: "buildings", radius: 0.7, mass: 6, onDeath: { bomb: { dmg: 240, radius: 2.0 } } });
  put("witch", { hp: 839, dmg: 135, hit: 1.1, spd: MED, range: 5.5, splash: 1.2, spawnEvery: 7, radius: 0.5, mass: 4 });
  put("bomber", { hp: 304, dmg: 212, hit: 1.8, spd: MED, range: 4.5, splash: 1.5, radius: 0.45, mass: 3 });
  put("baby-dragon", { hp: 1152, dmg: 168, hit: 1.5, spd: FAST, range: 3.5, splash: 1.5, radius: 0.55, mass: 4 });
  put("prince", { hp: 1920, dmg: 391, hit: 1.4, spd: MED, range: LONG, charge: true, radius: 0.7, mass: 7 });
  put("wizard", { hp: 755, dmg: 304, hit: 1.4, spd: MED, range: 5.5, splash: 1.5, radius: 0.5, mass: 5 });
  put("giant", { hp: 3968, dmg: 253, hit: 1.5, spd: SLOW, range: MEDR, targets: "buildings", radius: 0.9, mass: 12 });
  put("giant-skeleton", { hp: 3361, dmg: 276, hit: 1.3, spd: MED, range: SHORT, radius: 0.85, mass: 10, onDeath: { bomb: { dmg: 688, radius: 3, fuse: 1 } } });
  put("pekka", { hp: 3760, dmg: 842, hit: 1.8, spd: SLOW, range: MEDR, radius: 0.85, mass: 14 });
  put("golem", { hp: 5120, dmg: 312, hit: 2.5, spd: SLOW, range: SHORT, targets: "buildings", radius: 1.05, mass: 18, deployTime: 3, onDeath: { bomb: { dmg: 225, radius: 2 }, spawn: [{ unit: "golemite", n: 2 }] } });
  put("golemite", { hp: 1039, dmg: 84, hit: 2.5, spd: SLOW, range: SHORT, targets: "buildings", radius: 0.6, mass: 8, onDeath: { bomb: { dmg: 99, radius: 1.5 } } });
  put("ice-wizard", { hp: 688, dmg: 89, hit: 1.7, spd: MED, range: 5.5, splash: 1.5, slow: 2.5, radius: 0.5, mass: 5, deploySplash: { dmg: 84, radius: 1.5 } });
  put("royal-giant", { hp: 3164, dmg: 307, hit: 1.8, spd: SLOW, range: 5, targets: "buildings", radius: 0.85, mass: 10 });
  put("guard", { hp: 81, shield: 256, dmg: 117, hit: 1.0, spd: FAST, range: LONG, radius: 0.4, mass: 3 });
  put("princess", { hp: 261, dmg: 168, hit: 3.0, spd: MED, range: 9, splash: 2, radius: 0.4, mass: 2, deployTime: 1.2 });
  put("dark-prince", { hp: 1200, shield: 240, dmg: 266, hit: 1.4, spd: MED, range: MEDR, splash: 1.5, charge: true, radius: 0.7, mass: 7 });
  put("lava-hound", { hp: 3581, dmg: 71, hit: 1.5, spd: SLOW, range: 3.5, targets: "buildings", projectile: "fire", radius: 0.9, mass: 12, onDeath: { spawn: [{ unit: "lava-pup", n: 6 }] } });
  put("lava-pup", { hp: 215, dmg: 81, hit: 1.7, spd: MED, range: LONG, radius: 0.35, mass: 1 });
  put("ice-spirit", { hp: 215, dmg: 110, hit: 0.5, spd: VFAST, range: 2.5, targets: "both", radius: 0.35, mass: 1, kamikaze: { dmg: 110, radius: 2.5, freeze: 1.1 } });
  put("miner", { hp: 1210, dmg: 194, crownDmg: 39, hit: 1.3, spd: FAST, range: MEDR, radius: 0.5, mass: 5 });
  put("sparky", { hp: 1451, dmg: 1331, hit: 4.0, spd: SLOW, range: 5, splash: 1.8, radius: 0.7, mass: 8 });
  put("bowler", { hp: 2081, dmg: 289, hit: 2.5, spd: SLOW, range: 4, splash: 1.2, knock: 2.2, radius: 0.65, mass: 8 });
  put("lumberjack", { hp: 1282, dmg: 256, hit: 0.8, spd: VFAST, range: SHORT, radius: 0.5, mass: 5, onDeath: { rage: { radius: 3, duration: 4.5 } } });
  put("ice-golem", { hp: 1228, dmg: 84, hit: 2.5, spd: SLOW, range: SHORT, targets: "buildings", radius: 0.65, mass: 8, onDeath: { slow: { dmg: 84, radius: 2.5, duration: 2.5 } } });
  put("mega-minion", { hp: 837, dmg: 312, hit: 1.5, spd: MED, range: LONG, radius: 0.5, mass: 4 });
  put("dart-goblin", { hp: 261, dmg: 143, hit: 0.8, spd: VFAST, range: 6.5, radius: 0.4, mass: 2 });
  put("electro-wizard", { hp: 714, dmg: 117, hit: 1.8, spd: FAST, range: 5, stun: 0.5, dual: true, radius: 0.5, mass: 5, deploySplash: { dmg: 192, radius: 2.5, stun: 0.5 } });
  put("elite-barbarian", { hp: 1341, dmg: 384, hit: 1.4, spd: FAST, range: MEDR, radius: 0.55, mass: 6 });
  put("bat", { hp: 81, dmg: 81, hit: 1.2, spd: VFAST, range: MEDR, radius: 0.3, mass: 1 });
  put("mega-knight", { hp: 3993, dmg: 268, hit: 1.7, spd: MED, range: MEDR, splash: 1.8, splashSelf: true, radius: 0.95, mass: 12, deploySplash: { dmg: 430, radius: 2.2 }, jumpDmg: 537, jumpMin: 3.5, jumpMax: 5 });
  put("cannon", { hp: 824, dmg: 202, hit: 1.0, range: 5.5, lifetime: 30, radius: 0.75 });
  put("tesla", { hp: 1182, dmg: 220, hit: 1.1, range: 5.5, lifetime: 25, radius: 0.7 });
  put("mortar", { hp: 1369, dmg: 266, hit: 4.7, range: 11.5, minRange: 4.5, lifetime: 30, splash: 1.8, deployTime: 3.5, radius: 0.8 });
  put("inferno", { hp: 1748, dmg: 43, dmgRamp: 847, rampTime: 4, hit: 0.4, range: 6, lifetime: 30, radius: 0.75 });
  put("bomb-tower", { hp: 1356, dmg: 222, hit: 1.8, range: 6, splash: 1.5, lifetime: 30, radius: 0.8, onDeath: { bomb: { dmg: 222, radius: 1.8 } } });
  put("tombstone", { hp: 529, lifetime: 30, spawnEvery: 4, radius: 0.6, onDeath: { spawn: [{ unit: "skeleton", n: 4 }] } });
  put("goblin-hut", { hp: 1180, lifetime: 30, spawnEvery: 2.2, radius: 0.8, onDeath: { spawn: [{ unit: "spear-goblin", n: 1 }] } });
  put("collector", { hp: 1070, lifetime: 110, elixirEvery: 15, radius: 0.75 });

  const C = SA.CARD;
  C.goblins.summons[0].n = 4;
  C["skeleton-army"].summons[0].n = 15;
  C["goblin-gang"].summons = [{ unit: "goblin", n: 3 }, { unit: "spear-goblin", n: 3 }];
  C["three-musketeers"].summons = [{ unit: "trio", n: 3 }];

  function sp(id, o) { Object.assign(C[id].spell, o); }
  sp("zap", { dmg: 192, crown: 48, radius: 2.5, stun: 0.5 });
  sp("arrows", { dmg: 366, crown: 75, radius: 3.5, delay: 0.3 });
  sp("fireball", { dmg: 688, crown: 159, radius: 2.5, speed: 16 });
  sp("rocket", { dmg: 1484, crown: 342, radius: 2, speed: 9 });
  sp("the-log", { dmg: 268, crown: 35, width: 3.9, length: 10.1, knock: 2.4, speed: 11 });
  sp("freeze", { dmg: 148, crown: 38, radius: 3, duration: 3.5 });
  sp("poison", { dps: 92, crown: 21, radius: 3.5, duration: 8 });
  sp("lightning", { dmg: 1057, crown: 265, radius: 3.5, stun: 0.5, hits: 3 });
  sp("rage", { dmg: 179, crown: 46, radius: 3, duration: 4.5 });
  sp("goblin-barrel", { radius: 1.5, speed: 14 });
  sp("graveyard", { radius: 4, duration: 9, every: 0.75 });
  sp("tornado", { dmg: 84, crown: 25, radius: 5.5, duration: 1, pull: 5 });
})(typeof globalThis !== "undefined" ? globalThis : this);
