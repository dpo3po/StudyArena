const fs = require("fs");
const vm = require("vm");
const sandbox = {};
vm.createContext(sandbox);
for (const f of ["js/cards.js", "js/stats.js", "js/questions.js", "js/engine.js"]) {
  vm.runInContext(fs.readFileSync(f, "utf8"), sandbox, { filename: f });
}
const SA = sandbox.StudyArena;
const assert = (c, m) => { if (!c) { console.error("FAIL", m); process.exit(1); } };

assert(SA.CARDS.length === 120, "card count " + SA.CARDS.length);
{
  const pocket = new SA.Match({ mode: "practice", deck: SA.DEFAULT_DECK });
  pocket.phase = "battle";
  const foeLeft = pocket.towers.filter(function (t) { return t.side === "enemy" && t.towerKind === "princess" && t.x < 9; })[0];
  assert(!pocket.validPlacement("player", "knight", 4, 11), "no pocket yet");
  foeLeft.dead = true;
  assert(pocket.validPlacement("player", "knight", 4, 11), "left pocket");
  assert(!pocket.validPlacement("player", "knight", 14, 11), "other lane stays closed");
  assert(!pocket.validPlacement("player", "knight", 4, 4), "not past the tower");
  assert(pocket.validPlacement("player", "zap", 4, 4), "spell anywhere");
  assert(!pocket.validPlacement("player", "knight", 9, 31), "nothing behind your king");
  assert(pocket.validPlacement("player", "knight", 2.2, 31), "back-left corner");
  assert(pocket.validPlacement("player", "knight", 15.8, 31), "back-right corner");
  assert(!pocket.validPlacement("enemy", "knight", 9, 1.2), "nothing behind their king");
  assert(pocket.validPlacement("enemy", "knight", 2.2, 1.2), "their back-left corner");
  const mine = pocket.towers.filter(function (t) { return t.side === "player" && t.towerKind === "princess" && t.x >= 9; })[0];
  mine.dead = true;
  assert(pocket.validPlacement("enemy", "knight", 14, 20), "ai pocket");
  assert(!pocket.validPlacement("enemy", "knight", 4, 20), "ai other lane");
}
const spellIds = SA.CARDS.filter(function (c) { return c.kind === "spell"; }).map(function (c) { return c.id; });
assert(spellIds.join() === "fireball,rocket,void,snowball,vines,zap,lightning,arrows,poison,quake,log,barb-barrel,tornado,freeze,graveyard,delivery,curse,rage,clone,mirror,goblin-barrel", "spells " + spellIds.join());
const ids = {};
SA.CARDS.forEach((c) => {
  assert(!ids[c.id], "dup " + c.id);
  ids[c.id] = 1;
  assert(c.name && !/pekka|musketeer|hog rider|clash/i.test(c.name), "name " + c.name);
  if (c.summons) c.summons.forEach((s) => assert(SA.UNITS[s.unit], "unit " + s.unit));
  if (c.kind !== "spell") assert(c.summons && c.summons.length, "summons " + c.id);
});
["arithmetic", "reading"].forEach((sub) => {
  SA.QUESTIONS[sub].forEach((q) => {
    assert(q.choices.length === 4, q.id);
    assert(q.answer >= 0 && q.answer < 4, q.id + " answer");
    assert(q.hint && q.explain, q.id + " text");
  });
});
assert(SA.QUESTIONS.arithmetic.length >= 40, "arith " + SA.QUESTIONS.arithmetic.length);
assert(SA.QUESTIONS.reading.length >= 16, "read " + SA.QUESTIONS.reading.length);
const topicCounts = {};
SA.CARDS.forEach(function (c) {
  assert(SA.TOPIC_ORDER.indexOf(c.topic) >= 0, "topic " + c.id + " " + c.topic);
  topicCounts[c.topic] = (topicCounts[c.topic] || 0) + 1;
});
SA.TOPIC_ORDER.forEach(function (t) { assert(topicCounts[t] >= 4, "thin topic " + t); });
SA.PRESET_DECKS.forEach(function (p) {
  assert(p.cards.length === 8, "preset " + p.name);
  const seen = {};
  p.cards.forEach(function (id) { assert(SA.CARD[id] && !seen[id], "preset card " + p.name + " " + id); seen[id] = 1; });
});
const qTopics = {};
SA.QUESTIONS.arithmetic.concat(SA.QUESTIONS.reading).forEach(function (q) {
  assert(q.topic, "q topic " + q.id);
  qTopics[q.topic] = (qTopics[q.topic] || 0) + 1;
});
SA.TOPIC_ORDER.forEach(function (t) { assert(qTopics[t] >= 3, "thin questions " + t + " " + (qTopics[t] || 0)); });
SA.QUESTIONS.arithmetic.concat(SA.QUESTIONS.reading).forEach(function (q) {
  assert(q.hint1 && q.hint2 && q.walk, "tutor " + q.id);
  assert(q.hint1.indexOf(q.choices[q.answer]) < 0, "tip leak " + q.id);
  assert(q.hint2.indexOf(q.choices[q.answer]) < 0, "step leak " + q.id);
  q.choices.forEach(function (choice, i) {
    if (i !== q.answer) assert(q.walk.indexOf(choice) >= 0, "walk miss " + q.id);
  });
  assert(q.walk.indexOf(q.choices[q.answer]) >= 0, "walk answer " + q.id);
});
SA.QUESTIONS.arithmetic.concat(SA.QUESTIONS.reading).forEach(function (q) {
  assert(q.explain && q.hint && q.choices[q.answer], q.id);
});

const m = new SA.Match({ mode: "practice", difficulty: "medium", deck: SA.DEFAULT_DECK });
assert(m.hands.player.length === 4, "hand");
assert(m.queues.player.length === 4, "queue");
m.phase = "battle";
m.countT = 0;
const before = m.queues.player.slice();
m.hands.player[0] = "musketeer";
const hand0 = "musketeer";
m.focus.player = 10;
const card = SA.CARD[hand0];
const res = m.deploy("player", hand0, 9, 22, 0);
assert(res.ok, "deploy " + JSON.stringify(res));
assert(m.focus.player === 10 - card.cost, "spent");
assert(m.queues.player[m.queues.player.length - 1] === hand0, "cycled to back");
assert(m.hands.player[0] === before[0], "next entered hand");
const troop = m.units.find((u) => u.side === "player" && !u.building);
assert(troop && troop.deploy > 0.5, "deploy time");
const y0 = troop.y;
for (let i = 0; i < 30; i++) m.update(1 / 60);
assert(Math.abs(troop.y - y0) < 0.05, "holds still while deploying");
for (let i = 0; i < 180; i++) m.update(1 / 60);
assert(troop.y < y0 - 0.4, "moved up the arena " + troop.y);

m.focus.player = 10;
const bad = m.deploy("player", "knight", 9, 6, m.hands.player.indexOf("knight"));
assert(!bad.ok, "no enemy-side knight");
const minerIdx = m.hands.player.indexOf("miner");
if (minerIdx < 0) {
  m.hands.player[0] = "miner";
}
m.focus.player = 10;
const dug = m.deploy("player", "miner", 9, 6, m.hands.player.indexOf("miner"));
assert(dug.ok, "miner anywhere");

const bridge = new SA.Match({ mode: "practice" });
bridge.phase = "battle";
const u = bridge.spawnUnit("player", "knight", 9, 24, false);
u.deploy = 0;
const tx = bridge.goalTower(u);
assert(tx, "goal");
for (let i = 0; i < 150; i++) bridge.update(1 / 60);
assert(Math.abs(u.x - 9) > 1.4, "routes toward a bridge, x=" + u.x.toFixed(2));
assert(!SA.inRiver(u.x, u.y), "not stuck in river");

const fight = new SA.Match({ mode: "practice" });
fight.phase = "battle";
fight.focus.player = 0;
fight.focus.enemy = 0;
const a = fight.spawnUnit("player", "knight", 9, 20, false);
const b = fight.spawnUnit("enemy", "knight", 9, 18.2, false);
a.deploy = 0; b.deploy = 0;
const hp0 = b.hp;
for (let i = 0; i < 60 * 8; i++) fight.update(1 / 60);
assert(b.hp < hp0 || b.dead, "knights trade damage");

const lock = new SA.Match({ mode: "practice" });
lock.phase = "battle";
lock.focus.player = 0;
lock.focus.enemy = 0;
const tower = lock.towerOf("enemy", "princess");
const hitter = lock.spawnUnit("player", "knight", tower.x, tower.y + 1.1, false);
hitter.deploy = 0;
hitter.cd = 0;
for (let i = 0; i < 40; i++) lock.update(1 / 60);
assert(hitter.locked && hitter.targetId === tower.id, "locked onto the tower");
const bait = lock.spawnUnit("enemy", "knight", hitter.x + 1.8, hitter.y, false);
bait.deploy = 0;
for (let i = 0; i < 90; i++) lock.update(1 / 60);
assert(hitter.targetId === tower.id, "stays on the tower while a troop walks up");
tower.hp = 0;
lock.kill(tower);
lock.update(1 / 60);
assert(hitter.targetId !== tower.id, "drops the tower when it falls");

const stun = new SA.Match({ mode: "practice" });
stun.phase = "battle";
stun.focus.player = 10;
stun.focus.enemy = 0;
const charger = stun.spawnUnit("enemy", "prince", 9, 20, false);
charger.deploy = 0;
charger.chargeDist = 5;
charger.ramp = 3;
charger.dmgRamp = 100;
charger.locked = true;
charger.cd = 0.01;
const foe = stun.spawnUnit("player", "knight", 9, 21, false);
foe.deploy = 0;
charger.targetId = foe.id;
stun.hands.player[0] = "zap";
stun.deploy("player", "zap", 9, 20, 0);
stun.update(1 / 60);
assert(charger.freeze > 0, "prince stunned");
assert(charger.chargeDist === 0, "charge cleared");
assert(charger.ramp === 0, "beam ramp cleared");
assert(!charger.locked && charger.targetId === 0, "stun forces a retarget");
assert(charger.cd >= charger.hit - 0.02, "fresh first-hit delay");

const sight = new SA.Match({ mode: "practice" });
sight.phase = "battle";
const walker = sight.spawnUnit("player", "knight", 3, 28, false);
walker.deploy = 0;
const lane = sight.acquire(walker);
assert(lane && lane.towerKind === "princess" && lane.x < 9, "marches up its own lane");
const close = sight.spawnUnit("enemy", "knight", 3, 24, false);
close.deploy = 0;
assert(sight.acquire(walker).id === close.id, "turns toward a troop inside sight");
close.y = 20;
assert(sight.acquire(walker).id === lane.id, "ignores a troop past sight");

const onlyBuildings = ["hog", "giant", "balloon", "golem", "golemite", "royal-giant", "lava-hound", "wall-breaker", "battle-ram", "ram-rider", "goblin-giant", "royal-hog", "elixir-golem", "elixir-blob", "elixir-mite", "skeleton-barrel", "electro-giant", "bush", "rune-giant", "goblin-monster"];
onlyBuildings.forEach(function (key) {
  assert(SA.UNITS[key] && SA.UNITS[key].targets === "buildings", key + " targets buildings");
});
const buildings = new SA.Match({ mode: "practice" });
buildings.phase = "battle";
const hog = buildings.spawnUnit("player", "hog", 4, 26, false);
hog.deploy = 0;
const meat = buildings.spawnUnit("enemy", "knight", 4, 24, false);
meat.deploy = 0;
const hogGoal = buildings.acquire(hog);
assert(hogGoal && hogGoal.id !== meat.id && (hogGoal.building || hogGoal.towerKind), "hog ignores the knight");
assert(SA.UNITS.goblin.targets !== "buildings", "barrel gremlins still fight troops");
const flyer = buildings.spawnUnit("enemy", "minion", 4, 27, false);
flyer.deploy = 0;
const sword = buildings.spawnUnit("player", "knight", 4, 28.2, false);
sword.deploy = 0;
assert(buildings.acquire(sword).id !== flyer.id, "ground melee ignores air");
const shot = buildings.spawnUnit("player", "musketeer", 6, 28.2, false);
shot.deploy = 0;
assert(buildings.acquire(shot).id === flyer.id, "ranged troop can target air");

const kite = new SA.Match({ mode: "practice" });
kite.phase = "battle";
kite.focus.player = 0;
kite.focus.enemy = 0;
const gun = kite.spawnUnit("enemy", "cannon", 9, 21.4, false);
gun.deploy = 0;
const pulled = kite.spawnUnit("player", "hog", 4, 23.2, false);
pulled.deploy = 0;
assert(kite.acquire(pulled).id === gun.id, "center gun pulls a hog in sight");
const laneX = pulled.x;
for (let i = 0; i < 90; i++) kite.update(1 / 60);
assert(pulled.x > laneX + 0.35, "hog walks off its lane toward the gun");
const far = kite.spawnUnit("player", "hog", 4, 30, false);
far.deploy = 0;
const farGoal = kite.acquire(far);
assert(farGoal.towerKind === "princess" && farGoal.x < 9, "a far hog stays in its lane");

const drag = new SA.Match({ mode: "practice" });
drag.phase = "battle";
const rusher = drag.spawnUnit("enemy", "knight", 14, 12, false);
rusher.deploy = 0;
assert(drag.acquire(rusher).towerKind === "princess", "knight heads for the lane tower");
const lure = drag.spawnUnit("player", "knight", 10, 13.2, false);
lure.deploy = 0;
assert(drag.acquire(rusher).id === lure.id, "a troop in front kites him across lanes");

const towers = new SA.Match({ mode: "practice" });
towers.phase = "battle";
towers.focus.player = 0;
towers.focus.enemy = 0;
const princess = towers.towers.filter(function (t) { return t.side === "player" && t.towerKind === "princess" && t.x < 9; })[0];
const kingAsleep = towers.towerOf("player", "king");
assert(!kingAsleep.active && kingAsleep.activateT === 0, "king starts asleep");
const first = towers.spawnUnit("enemy", "knight", princess.x, princess.y - 5, false);
first.deploy = 0;
for (let i = 0; i < 20; i++) towers.update(1 / 60);
assert(princess.targetId === first.id, "tower picks the troop in range");
const closer = towers.spawnUnit("enemy", "knight", princess.x, princess.y - 2, false);
closer.deploy = 0;
for (let i = 0; i < 30; i++) towers.update(1 / 60);
assert(princess.targetId === first.id, "tower keeps its lock");
first.y = princess.y - 20;
towers.update(1 / 60);
assert(princess.targetId === closer.id, "tower retargets when the lock leaves range");
const fallen = towers.towerOf("enemy", "princess");
fallen.hp = 0;
towers.kill(fallen);
const enemyKing = towers.towerOf("enemy", "king");
assert(enemyKing.activateT > 0 || enemyKing.active, "a fallen princess wakes the king");

const edges = new SA.Match({ mode: "practice" });
const left = edges.spawnUnit("player", "knight", 9, 10, false);
const right = edges.spawnUnit("enemy", "knight", 9, 11.9, false);
left.deploy = 0;
right.deploy = 0;
left.range = 1;
left.radius = 0.5;
right.radius = 0.5;
assert(edges.inAttackRange(left, right), "edges within range count");
right.y = 12.2;
assert(!edges.inAttackRange(left, right), "a gap past the range does not connect");

const zap = new SA.Match({ mode: "practice" });
zap.phase = "battle";
const victim = zap.spawnUnit("enemy", "knight", 9, 20, false);
victim.deploy = 0;
const hp1 = victim.hp;
zap.hands.enemy[0] = "zap";
zap.focus.player = 10;
zap.hands.player[0] = "zap";
const z = zap.deploy("player", "zap", 9, 20, 0);
assert(z.ok, "zap");
zap.update(1 / 60);
assert(victim.hp < hp1, "zap damage");
assert(victim.freeze > 0, "zap stun");

const king = new SA.Match({ mode: "practice" });
king.phase = "battle";
const kt = king.towerOf("enemy", "king");
const beforeK = kt.hp;
king.focus.player = 10;
king.hands.player[0] = "rocket";
king.deploy("player", "rocket", kt.x, kt.y, 0);
for (let i = 0; i < 240; i++) king.update(1 / 60);
const dealt = beforeK - kt.hp;
assert(dealt > 200 && dealt < 500, "crown tower rocket " + dealt);
assert(kt.activateT > 0 || kt.active, "king wakes when hit");

const pause = new SA.Match({ mode: "battle" });
pause.phase = "battle";
const px = pause.focus.player;
const pt = pause.timeLeft;
pause.paused = true;
pause.update(1);
assert(pause.focus.player === px && pause.timeLeft === pt, "pause freezes");

const ot = new SA.Match({ mode: "practice" });
ot.phase = "battle";
ot.timeLeft = 0.05;
ot.crowns.player = 0;
ot.crowns.enemy = 0;
ot.update(0.1);
assert(ot.phase === "overtime", "overtime " + ot.phase);
assert(ot.timeLeft > 100, "ot clock");

let stable = true;
const long = new SA.Match({ mode: "practice", difficulty: "medium" });
long.phase = "battle";
try {
  for (let i = 0; i < 60 * 40; i++) long.update(1 / 60);
} catch (e) {
  stable = false;
  console.error(e);
}
assert(stable, "40s sim");
assert(long.units.length < 100, "cap " + long.units.length);
console.log("ok", {
  cards: SA.CARDS.length,
  questions: SA.QUESTIONS.arithmetic.length + SA.QUESTIONS.reading.length,
  simUnits: long.units.length,
  crowns: long.crowns,
  phase: long.phase,
  time: long.timeLeft.toFixed(1),
});
