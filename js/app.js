/* StudyArena shell: menu, deck, match, and the question scratchpad. */
(function () {
  "use strict";
  const SA = window.StudyArena;
  const STORE = "studyarena-v1";

  const $ = function (id) { return document.getElementById(id); };
  const state = load();
  let match = null;
  let renderer = null;
  let sfx = new SA.Sfx();
  sfx.on = state.sound !== false;
  let raf = 0;
  let last = 0;
  let pending = null;
  let question = null;
  let drag = null;
  let selected = null;
  let penDown = false;

  function load() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORE) || "{}");
      return {
        wins: raw.wins || 0,
        losses: raw.losses || 0,
        draws: raw.draws || 0,
        crowns: raw.crowns || 0,
        correct: raw.correct || 0,
        wrong: raw.wrong || 0,
        streak: raw.streak || 0,
        best: raw.best || 0,
        deck: validDeck(raw.deck) ? raw.deck : SA.DEFAULT_DECK.slice(),
        difficulty: raw.difficulty || "medium",
        sound: raw.sound !== false,
      };
    } catch (e) {
      return { wins: 0, losses: 0, draws: 0, crowns: 0, correct: 0, wrong: 0, streak: 0, best: 0, deck: SA.DEFAULT_DECK.slice(), difficulty: "medium", sound: true };
    }
  }
  function save() {
    localStorage.setItem(STORE, JSON.stringify(state));
  }
  function validDeck(list) {
    return Array.isArray(list) && list.length === 8 && list.every(function (id) { return SA.CARD[id]; });
  }

  function show(id) {
    ["menu", "deck", "match"].forEach(function (name) {
      $(name).hidden = name !== id;
    });
  }

  function paintMenu() {
    const played = state.correct + state.wrong;
    $("stat-wins").textContent = String(state.wins);
    $("stat-losses").textContent = String(state.losses);
    $("stat-crowns").textContent = String(state.crowns);
    $("stat-acc").textContent = played ? Math.round((state.correct / played) * 100) + "%" : "—";
    $("stat-streak").textContent = String(state.best);
    document.querySelectorAll("[data-diff]").forEach(function (btn) {
      btn.classList.toggle("on", btn.getAttribute("data-diff") === state.difficulty);
    });
    $("sound-btn").textContent = state.sound ? "Sound on" : "Sound off";
    $("deck-avg").textContent = avg(state.deck).toFixed(1);
  }
  function avg(ids) {
    let s = 0;
    ids.forEach(function (id) { s += SA.CARD[id].cost; });
    return s / ids.length;
  }

  function renderDeck() {
    const slots = $("slots");
    slots.innerHTML = "";
    for (let i = 0; i < 8; i++) {
      const id = state.deck[i];
      const el = document.createElement("button");
      el.className = "slot";
      el.type = "button";
      if (id) {
        el.appendChild(thumb(id));
        const n = document.createElement("span");
        n.textContent = SA.CARD[id].name;
        el.appendChild(n);
        el.addEventListener("click", function () {
          state.deck.splice(i, 1);
          renderDeck();
        });
      } else el.textContent = "Empty";
      slots.appendChild(el);
    }
    $("deck-count").textContent = state.deck.length + "/8";
    $("deck-elixir").textContent = state.deck.length ? avg(state.deck).toFixed(1) : "0";
    const filter = document.querySelector(".filters .on");
    const kind = filter ? filter.getAttribute("data-kind") : "all";
    const grid = $("card-grid");
    grid.innerHTML = "";
    SA.CARDS.forEach(function (card) {
      if (kind !== "all" && card.kind !== kind) return;
      const b = document.createElement("button");
      b.type = "button";
      b.className = "mini" + (state.deck.indexOf(card.id) >= 0 ? " in" : "");
      b.style.borderColor = SA.rarityColor(card.rarity);
      b.appendChild(thumb(card.id));
      const cost = document.createElement("b");
      cost.textContent = card.cost;
      b.appendChild(cost);
      const name = document.createElement("span");
      name.textContent = card.name;
      b.appendChild(name);
      b.addEventListener("click", function () {
        const at = state.deck.indexOf(card.id);
        if (at >= 0) state.deck.splice(at, 1);
        else if (state.deck.length < 8) state.deck.push(card.id);
        $("card-blurb").textContent = card.name + " · " + card.blurb;
        renderDeck();
      });
      grid.appendChild(b);
    });
  }

  function thumb(id) {
    const c = document.createElement("canvas");
    c.width = 72;
    c.height = 72;
    const ctx = c.getContext("2d");
    const card = SA.CARD[id];
    ctx.clearRect(0, 0, 72, 72);
    if (card.kind === "spell") {
      ctx.translate(36, 36);
      ctx.scale(1.7, 1.7);
      SA.drawSpellGlyph(ctx, card.spell.type);
    } else {
      const visual = SA.UNITS[card.summons[0].unit].visual;
      ctx.translate(36, 66);
      ctx.scale(0.78, 0.78);
      SA.drawActor(ctx, visual, "player", { gait: 0.2, moving: true, swing: 0 });
    }
    return c;
  }

  function start(mode) {
    if (state.deck.length !== 8) {
      state.deck = SA.DEFAULT_DECK.slice();
    }
    match = new SA.Match({ mode: mode, difficulty: state.difficulty, deck: state.deck });
    pending = null;
    question = null;
    selected = null;
    $("question").hidden = true;
    $("result").hidden = true;
    show("match");
    fit();
    buildHand();
    last = performance.now();
    if (!raf) raf = requestAnimationFrame(frame);
  }

  function fit() {
    const wrap = $("stage");
    const canvas = $("arena");
    const aw = wrap.clientWidth;
    const ah = wrap.clientHeight;
    const ratio = 18 / 32;
    let w = aw;
    let h = aw / ratio;
    if (h > ah) { h = ah; w = ah * ratio; }
    canvas.style.width = w + "px";
    canvas.style.height = h + "px";
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.max(2, Math.round(w * dpr));
    canvas.height = Math.max(2, Math.round(h * dpr));
    if (!renderer) renderer = new SA.Renderer(canvas);
  }

  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    if (!match) return;
    match.update(dt);
    while (match.events.length) {
      const ev = match.events.shift();
      if (ev.type === "deploy" || ev.type === "spell" || ev.type === "hit" || ev.type === "shot" || ev.type === "explode" || ev.type === "crown" || ev.type === "fight" || ev.type === "banner" || ev.type === "slam") {
        sfx.play(ev.type === "spell" || ev.type === "explode" || ev.type === "slam" ? "explode" : ev.type);
      }
    }
    const preview = drag ? {
      showZone: true,
      x: drag.tx,
      y: drag.ty,
      valid: drag.valid,
      radius: drag.radius,
    } : (selected ? { showZone: true } : null);
    renderer.draw(match, preview, now / 1000);
    paintHud();
    if (match.over && $("result").hidden && !pending) openResult();
  }

  function paintHud() {
    $("clock").textContent = clockText();
    $("clock").classList.toggle("hot", match.phase === "overtime" || match.phase === "tiebreak");
    paintCrowns("you-crowns", match.crowns.player);
    paintCrowns("foe-crowns", match.crowns.enemy);
    const f = match.focus.player;
    $("focus-fill").style.width = (f / 10) * 100 + "%";
    $("focus-num").textContent = String(Math.floor(f));
    const label = match.countLabel();
    const cd = $("countdown");
    if (label && match.phase === "countdown") {
      cd.hidden = false;
      cd.textContent = label;
    } else cd.hidden = true;
    const ban = $("banner");
    if (match.banner) {
      ban.hidden = false;
      ban.innerHTML = "<strong>" + match.banner.text + "</strong><em>" + match.banner.sub + "</em>";
    } else ban.hidden = true;
    document.querySelectorAll(".hand-card").forEach(function (el, i) {
      const id = match.hands.player[i];
      if (!id) return;
      const card = SA.CARD[id];
      el.classList.toggle("dim", card.cost > match.focus.player + 0.001 || match.phase === "countdown" || match.over);
      el.classList.toggle("sel", selected === i);
    });
  }
  function clockText() {
    if (match.phase === "tiebreak") return "TIE";
    const t = Math.max(0, Math.ceil(match.timeLeft));
    const m = Math.floor(t / 60);
    const s = t % 60;
    return m + ":" + (s < 10 ? "0" : "") + s;
  }
  function paintCrowns(id, n) {
    const host = $(id);
    host.innerHTML = "";
    for (let i = 0; i < 3; i++) {
      const s = document.createElement("i");
      s.className = i < n ? "crown on" : "crown";
      host.appendChild(s);
    }
  }

  function buildHand() {
    const hand = $("hand");
    hand.innerHTML = "";
    for (let i = 0; i < 4; i++) {
      const id = match.hands.player[i];
      const card = SA.CARD[id];
      const el = document.createElement("button");
      el.type = "button";
      el.className = "hand-card";
      el.style.borderColor = SA.rarityColor(card.rarity);
      const cost = document.createElement("b");
      cost.textContent = card.cost;
      el.appendChild(cost);
      el.appendChild(thumb(id));
      const name = document.createElement("span");
      name.textContent = card.name;
      el.appendChild(name);
      bindCard(el, i);
      hand.appendChild(el);
    }
    const next = document.createElement("div");
    next.className = "next-card";
    const nid = match.nextCard("player");
    if (nid) {
      next.appendChild(thumb(nid));
      const lab = document.createElement("small");
      lab.textContent = "Next";
      next.appendChild(lab);
    }
    hand.appendChild(next);
  }

  function bindCard(el, index) {
    el.addEventListener("pointerdown", function (e) {
      if (match.over || match.phase === "countdown" || pending) return;
      const id = match.hands.player[index];
      const card = SA.CARD[id];
      if (card.cost > match.focus.player + 0.001) {
        el.classList.add("shake");
        setTimeout(function () { el.classList.remove("shake"); }, 280);
        return;
      }
      sfx.ensure();
      try { el.setPointerCapture(e.pointerId); } catch (err) { /* still track on document */ }
      drag = { index: index, id: id, pointer: e.pointerId, x: e.clientX, y: e.clientY, moved: false, tx: 9, ty: 24, valid: false, radius: 0.8 };
      selected = index;
      document.addEventListener("pointermove", trackDrag);
      document.addEventListener("pointerup", finishDrag);
      document.addEventListener("pointercancel", finishDrag);
    });
  }

  function trackDrag(e) {
    if (!drag || drag.pointer !== e.pointerId) return;
    if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 6) drag.moved = true;
    pointToTile(e);
  }
  function finishDrag(e) {
    if (!drag || (e && drag.pointer !== e.pointerId)) return;
    document.removeEventListener("pointermove", trackDrag);
    document.removeEventListener("pointerup", finishDrag);
    document.removeEventListener("pointercancel", finishDrag);
    if (e) pointToTile(e);
    const d = drag;
    drag = null;
    if (!d.moved) return;
    tryPlay(d.index, d.tx, d.ty);
  }

  function pointToTile(e) {
    const canvas = $("arena");
    const r = canvas.getBoundingClientRect();
    const lift = e.pointerType === "pen" ? 28 : 72;
    const x = ((e.clientX - r.left) / r.width) * 18;
    const y = ((e.clientY - lift - r.top) / r.height) * 32;
    drag.tx = x;
    drag.ty = y;
    const card = SA.CARD[drag.id];
    drag.valid = match.validPlacement("player", drag.id, x, y);
    drag.radius = card.spell ? card.spell.radius || card.spell.width || 1.2 : 0.75;
  }

  $("arena").addEventListener("pointerdown", function (e) {
    if (!match || drag || match.over || pending || match.phase === "countdown") return;
    if (selected == null) return;
    const r = $("arena").getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 18;
    const y = ((e.clientY - r.top) / r.height) * 32;
    tryPlay(selected, x, y);
  });

  function tryPlay(index, x, y) {
    const id = match.hands.player[index];
    if (!match.validPlacement("player", id, x, y)) {
      sfx.play("wrong");
      return;
    }
    if (match.mode === "battle") {
      match.paused = true;
      pending = { index: index, id: id, x: x, y: y };
      openQuestion();
    } else if (match.deploy("player", id, x, y, index).ok) {
      selected = null;
      buildHand();
      sfx.play("deploy");
    }
  }

  function pickQuestion() {
    const subject = Math.random() < 0.5 ? "arithmetic" : "reading";
    const bank = SA.QUESTIONS[subject];
    let q = bank[Math.floor(Math.random() * bank.length)];
    for (let n = 0; n < 6 && state._recent && state._recent.indexOf(q.id) >= 0; n++) {
      q = bank[Math.floor(Math.random() * bank.length)];
    }
    state._recent = state._recent || [];
    state._recent.push(q.id);
    if (state._recent.length > 8) state._recent.shift();
    return q;
  }

  function openQuestion() {
    question = pickQuestion();
    question.misses = [];
    $("q-subject").textContent = question.subject === "reading" ? "Reading" : "Arithmetic";
    $("q-passage").hidden = !question.passage;
    $("q-passage").textContent = question.passage || "";
    $("q-prompt").textContent = question.prompt;
    $("q-feedback").hidden = true;
    const box = $("q-choices");
    box.innerHTML = "";
    question.choices.forEach(function (text, i) {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = text;
      b.addEventListener("click", function () { answer(i, b); });
      box.appendChild(b);
    });
    clearPad();
    $("question").hidden = false;
  }

  function answer(i, btn) {
    if (!question || !pending) return;
    if (i === question.answer) {
      btn.classList.add("good");
      sfx.play("correct");
      const first = question.misses.length === 0;
      state.correct += 1;
      if (first) {
        state.streak += 1;
        state.best = Math.max(state.best, state.streak);
      }
      const p = pending;
      match.paused = false;
      match.deploy("player", p.id, p.x, p.y, p.index);
      pending = null;
      selected = null;
      save();
      buildHand();
      setTimeout(function () { $("question").hidden = true; }, 280);
    } else {
      btn.classList.add("bad");
      btn.disabled = true;
      question.misses.push(i);
      state.wrong += 1;
      state.streak = 0;
      save();
      sfx.play("wrong");
      $("q-feedback").hidden = false;
      $("q-hint").textContent = "Hint: " + question.hint;
      $("q-explain").textContent = question.explain;
    }
  }

  function openResult() {
    const you = match.crowns.player;
    const foe = match.crowns.enemy;
    let title = "Draw";
    if (match.winner === "player") {
      title = "Victory";
      state.wins += 1;
    } else if (match.winner === "enemy") {
      title = "Defeat";
      state.losses += 1;
    } else state.draws += 1;
    state.crowns += you;
    save();
    $("result-title").textContent = title;
    $("result-sub").textContent = you + " crowns to " + foe + (match.winReason === "sudden" ? " · sudden death" : "");
    $("result").hidden = false;
    paintMenu();
  }

  const pad = $("pad");
  const pctx = pad.getContext("2d");
  let drawing = false;
  let lastPt = null;

  function fitPad() {
    const r = pad.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.max(2, Math.round(r.width * dpr));
    const h = Math.max(2, Math.round(r.height * dpr));
    if (pad.width !== w || pad.height !== h) {
      pad.width = w;
      pad.height = h;
    }
    pctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    paper();
  }
  function paper() {
    const w = pad.getBoundingClientRect().width;
    const h = pad.getBoundingClientRect().height;
    pctx.fillStyle = "#fffaf0";
    pctx.fillRect(0, 0, w, h);
    pctx.strokeStyle = "rgba(96,165,250,.35)";
    pctx.lineWidth = 1;
    for (let y = 18; y < h; y += 18) {
      pctx.beginPath();
      pctx.moveTo(0, y);
      pctx.lineTo(w, y);
      pctx.stroke();
    }
    pctx.strokeStyle = "rgba(248,113,113,.7)";
    pctx.beginPath();
    pctx.moveTo(28, 0);
    pctx.lineTo(28, h);
    pctx.stroke();
  }
  function clearPad() {
    if (pad.getBoundingClientRect().width < 2) {
      requestAnimationFrame(clearPad);
      return;
    }
    fitPad();
  }
  function pos(e) {
    const r = pad.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top, p: e.pressure && e.pressure > 0 ? e.pressure : 0.5 };
  }
  pad.addEventListener("pointerdown", function (e) {
    if (e.pointerType === "touch" && penDown) return;
    if (e.pointerType === "pen") penDown = true;
    pad.setPointerCapture(e.pointerId);
    drawing = true;
    lastPt = pos(e);
    e.preventDefault();
  });
  pad.addEventListener("pointermove", function (e) {
    if (!drawing) return;
    const pts = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
    pts.forEach(function (ev) {
      const p = pos(ev);
      pctx.strokeStyle = "#1e3a8a";
      pctx.lineWidth = 1.2 + p.p * 2.4;
      pctx.lineCap = "round";
      pctx.beginPath();
      pctx.moveTo(lastPt.x, lastPt.y);
      pctx.lineTo(p.x, p.y);
      pctx.stroke();
      lastPt = p;
    });
  });
  function stopDraw(e) {
    if (e.pointerType === "pen") penDown = false;
    drawing = false;
  }
  pad.addEventListener("pointerup", stopDraw);
  pad.addEventListener("pointercancel", stopDraw);

  document.querySelectorAll("[data-mode]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      sfx.ensure();
      sfx.play("ui");
      start(btn.getAttribute("data-mode"));
    });
  });
  document.querySelectorAll("[data-diff]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      state.difficulty = btn.getAttribute("data-diff");
      save();
      paintMenu();
    });
  });
  $("open-deck").addEventListener("click", function () { show("deck"); renderDeck(); });
  $("deck-back").addEventListener("click", function () { save(); paintMenu(); show("menu"); });
  document.querySelectorAll("[data-kind]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      document.querySelectorAll("[data-kind]").forEach(function (b) { b.classList.remove("on"); });
      btn.classList.add("on");
      renderDeck();
    });
  });
  $("sound-btn").addEventListener("click", function () {
    state.sound = !state.sound;
    sfx.on = state.sound;
    save();
    paintMenu();
    if (state.sound) sfx.play("ui");
  });
  $("q-cancel").addEventListener("click", function () {
    if (match) match.paused = false;
    pending = null;
    $("question").hidden = true;
  });
  $("pad-clear").addEventListener("click", clearPad);
  $("result-again").addEventListener("click", function () { start(match.mode); });
  $("result-menu").addEventListener("click", function () { match = null; show("menu"); paintMenu(); });
  window.addEventListener("resize", function () { if (match) fit(); fitPad(); });

  if ("serviceWorker" in navigator && location.protocol.indexOf("http") === 0) {
    var scopeUrl = new URL("./", location.href);
    navigator.serviceWorker.register(new URL("sw.js", scopeUrl).href, { scope: scopeUrl.href }).catch(function () {});
  }
  let installEvent = null;
  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault();
    installEvent = e;
    $("install-btn").hidden = false;
  });
  $("install-btn").addEventListener("click", function () {
    if (!installEvent) return;
    installEvent.prompt();
    installEvent = null;
    $("install-btn").hidden = true;
  });

  paintMenu();
  show("menu");
  const scene = new URLSearchParams(location.search).get("scene");
  if (scene === "fight" || scene === "question") {
    start(scene === "question" ? "battle" : "practice");
    match.phase = "battle";
    match.countT = 0;
    match.focus.player = 10;
    match.focus.enemy = 10;
    const hand = match.hands.player;
    if (scene === "fight") {
      match.deploy("player", "knight", 4.2, 22, hand.indexOf("knight") < 0 ? 0 : hand.indexOf("knight"));
      match.hands.player[0] = "musketeer";
      match.deploy("player", "musketeer", 4.2, 26, 0);
      match.spawnUnit("enemy", "knight", 4.2, 16, false).deploy = 0;
      match.spawnUnit("enemy", "archer", 6, 15.2, false).deploy = 0;
      buildHand();
    } else {
      match.hands.player[0] = "knight";
      tryPlay(0, 8, 22);
    }
  }
})();
