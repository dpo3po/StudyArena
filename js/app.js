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
  sfx.setVolume((state.volume == null ? 70 : state.volume) / 100);
  let deckTopic = "all";
  let deckSort = false;
  let deckQuery = "";
  let deckCost = "all";
  let raf = 0;
  let last = 0;
  let pending = null;
  let question = null;
  let drag = null;
  let selected = null;
  let penDown = false;

  function load() {
    let raw = {};
    try { raw = JSON.parse(localStorage.getItem(STORE) || "{}"); } catch (e) { raw = {}; }
    const pack = normalizeDecks(raw);
    return {
      wins: raw.wins || 0,
      losses: raw.losses || 0,
      draws: raw.draws || 0,
      crowns: raw.crowns || 0,
      correct: raw.correct || 0,
      wrong: raw.wrong || 0,
      streak: raw.streak || 0,
      best: raw.best || 0,
      difficulty: raw.difficulty || "medium",
      sound: raw.sound !== false,
      volume: typeof raw.volume === "number" ? raw.volume : 70,
      decks: pack.decks,
      deckNames: pack.names,
      activeDeck: pack.active,
      deck: pack.decks[pack.active].slice(),
    };
  }
  function normalizeDecks(raw) {
    const decks = [];
    const names = [];
    const saved = raw && Array.isArray(raw.decks) ? raw.decks : [];
    const savedNames = raw && Array.isArray(raw.deckNames) ? raw.deckNames : [];
    for (let i = 0; i < 10; i++) {
      let cards = cardList(saved[i]) ? saved[i].slice() : null;
      if (!cards && i === 0 && raw && validDeck(raw.deck)) cards = raw.deck.slice();
      if (!cards) cards = SA.DEFAULT_DECK.slice();
      decks.push(cards);
      const name = savedNames[i];
      names.push(typeof name === "string" && name.trim() ? name.trim().slice(0, 18) : "Deck " + (i + 1));
    }
    let active = raw && Number.isFinite(Number(raw.activeDeck)) ? Number(raw.activeDeck) : 0;
    if (active < 0 || active > 9) active = 0;
    return { decks: decks, names: names, active: active };
  }
  function save() {
    localStorage.setItem(STORE, JSON.stringify(state));
  }
  function cardList(list) {
    return Array.isArray(list) && list.length > 0 && list.length <= 8 && list.every(function (id) { return SA.CARD[id]; });
  }
  function validDeck(list) {
    if (!cardList(list) || list.length !== 8) return false;
    let champs = 0;
    list.forEach(function (id) { if (SA.CARD[id] && SA.CARD[id].champion) champs += 1; });
    return champs <= 1;
  }

  function show(id) {
    ["menu", "deck", "match"].forEach(function (name) {
      const el = $(name);
      const on = name === id;
      el.hidden = !on;
      el.style.display = on ? "flex" : "none";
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
    $("sound-btn").textContent = state.sound ? "Sound on" : "Muted";
    $("vol").value = String(state.volume == null ? 70 : state.volume);
    $("deck-avg").textContent = avg(state.deck).toFixed(1);
    $("deck-label").textContent = state.deckNames[state.activeDeck] || "Deck 1";
  }
  function avg(ids) {
    let s = 0;
    ids.forEach(function (id) { s += SA.CARD[id].cost; });
    return s / ids.length;
  }

  function topicTag(card) {
    const em = document.createElement("em");
    em.className = "topic";
    em.textContent = card.topic;
    em.style.color = SA.TOPIC_COLOR[card.topic] || "#fff";
    return em;
  }

  function commitDeck() {
    state.decks[state.activeDeck] = state.deck.slice();
    save();
  }

  function selectSlot(index) {
    if (index === state.activeDeck) return;
    state.decks[state.activeDeck] = state.deck.slice();
    state.activeDeck = index;
    state.deck = state.decks[index].slice();
    save();
    renderDeck();
    paintMenu();
  }

  function renderSlotBar() {
    const box = $("deck-slots");
    box.innerHTML = "";
    for (let i = 0; i < 10; i++) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "deck-tab" + (i === state.activeDeck ? " on" : "");
      b.textContent = String(i + 1);
      b.title = state.deckNames[i];
      b.setAttribute("aria-label", state.deckNames[i]);
      b.addEventListener("click", function () { selectSlot(i); });
      box.appendChild(b);
    }
    const name = $("deck-name");
    if (document.activeElement !== name) name.value = state.deckNames[state.activeDeck];
  }

  function renderDeck() {
    const slots = $("slots");
    slots.innerHTML = "";
    const counts = {};
    for (let i = 0; i < 8; i++) {
      const id = state.deck[i];
      const el = document.createElement("button");
      el.className = "slot" + (id && SA.CARD[id].champion ? " champ" : "");
      el.type = "button";
      if (id) {
        const card = SA.CARD[id];
        counts[card.topic] = (counts[card.topic] || 0) + 1;
        try { el.appendChild(thumb(id)); } catch (err) { el.textContent = card.name; }
        const n = document.createElement("span");
        n.textContent = card.name;
        el.appendChild(n);
        el.appendChild(topicTag(card));
        el.addEventListener("click", function () {
          state.deck.splice(i, 1);
          renderDeck();
        });
      } else el.textContent = "Empty";
      slots.appendChild(el);
    }
    $("deck-count").textContent = state.deck.length + "/8";
    $("deck-elixir").textContent = state.deck.length ? avg(state.deck).toFixed(1) : "0";
    const names = Object.keys(counts);
    $("topic-summary").textContent = names.length
      ? "This deck: " + names.map(function (t) { return t + " " + counts[t]; }).join(" · ")
      : "This deck has no cards yet.";
    const filter = document.querySelector("[data-kind].on");
    const kind = filter ? filter.getAttribute("data-kind") : "all";
    const grid = $("card-grid");
    grid.innerHTML = "";
    const cards = SA.CARDS.slice().filter(function (card) {
      if (kind !== "all" && card.kind !== kind) return false;
      if (deckTopic !== "all" && card.topic !== deckTopic) return false;
      if (deckCost !== "all") {
        const n = Number(deckCost);
        if (n >= 9) { if (card.cost < 9) return false; }
        else if (card.cost !== n) return false;
      }
      const q = deckQuery.trim().toLowerCase();
      if (q) {
        const hay = (card.name + " " + card.topic + " " + card.blurb).toLowerCase();
        if (hay.indexOf(q) < 0) return false;
      }
      return true;
    });
    if (deckSort) cards.sort(function (a, b) { return a.topic.localeCompare(b.topic) || a.name.localeCompare(b.name); });
    if (!cards.length) {
      const empty = document.createElement("p");
      empty.className = "summary";
      empty.textContent = "No cards match that search.";
      grid.appendChild(empty);
    }
    cards.forEach(function (card) {
      const b = document.createElement("button");
      b.type = "button";
      const inDeck = state.deck.indexOf(card.id) >= 0;
      b.className = "mini" + (inDeck ? " in" : "") + (card.champion ? " champ" : "");
      b.style.borderColor = SA.rarityColor(card.rarity);
      try { b.appendChild(thumb(card.id)); } catch (err) { /* keep the name if a portrait fails */ }
      const cost = document.createElement("b");
      cost.textContent = card.cost;
      b.appendChild(cost);
      if (inDeck) {
        const badge = document.createElement("i");
        badge.className = "badge";
        badge.textContent = "IN DECK";
        b.appendChild(badge);
      }
      const name = document.createElement("span");
      name.textContent = card.name;
      b.appendChild(name);
      b.appendChild(topicTag(card));
      b.addEventListener("click", function () {
        const at = state.deck.indexOf(card.id);
        if (at >= 0) state.deck.splice(at, 1);
        else if (card.champion && state.deck.some(function (id) { return SA.CARD[id] && SA.CARD[id].champion; })) {
          $("card-blurb").textContent = card.name + " is a champion. A deck can hold only one.";
        } else if (state.deck.length < 8) state.deck.push(card.id);
        $("card-blurb").textContent = card.name + " · " + card.topic + " · " + card.blurb;
        renderDeck();
      });
      grid.appendChild(b);
    });
    renderPresets();
    renderSlotBar();
    commitDeck();
  }

  function renderPresets() {
    const box = $("presets");
    box.innerHTML = "";
    const label = document.createElement("p");
    label.className = "preset-label";
    label.textContent = "Preset study decks — the test has ten topics, and a deck holds eight.";
    box.appendChild(label);
    SA.PRESET_DECKS.forEach(function (preset) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "preset";
      const strong = document.createElement("strong");
      strong.textContent = preset.name;
      const span = document.createElement("span");
      span.textContent = preset.blurb;
      b.appendChild(strong);
      b.appendChild(span);
      b.addEventListener("click", function () {
        state.deck = preset.cards.slice();
        state.decks[state.activeDeck] = state.deck.slice();
        save();
        renderDeck();
      });
      box.appendChild(b);
    });
  }

  function renderTopicFilters() {
    const box = $("topic-filters");
    box.innerHTML = "";
    ["all"].concat(SA.TOPIC_ORDER).forEach(function (topic) {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = topic === "all" ? "All topics" : topic;
      b.className = deckTopic === topic ? "on" : "";
      if (topic !== "all") b.style.color = deckTopic === topic ? "" : SA.TOPIC_COLOR[topic];
      b.addEventListener("click", function () {
        deckTopic = topic;
        renderTopicFilters();
        renderDeck();
      });
      box.appendChild(b);
    });
  }

  function portraitPalette(card) {
    if (card.champion) return ["#fde68a", "#b45309", "#3b0764"];
    if (card.kind === "spell") return ["#f5d0fe", "#7c3aed", "#1e1b4b"];
    if (card.kind === "building") return ["#fde68a", "#b45309", "#1c1917"];
    const topic = card.topic || "";
    if (topic === "Reading") return ["#bae6fd", "#2563eb", "#1e3a8a"];
    if (topic === "Percents") return ["#fbcfe8", "#db2777", "#831843"];
    if (topic === "Decimals") return ["#99f6e4", "#0f766e", "#134e4a"];
    if (topic === "Fractions") return ["#fed7aa", "#ea580c", "#7c2d12"];
    if (topic === "Ratios") return ["#d9f99d", "#65a30d", "#365314"];
    if (topic === "Big Multiply") return ["#fecdd3", "#e11d48", "#881337"];
    if (topic === "Big Division") return ["#c7d2fe", "#4f46e5", "#312e81"];
    if (topic === "Measurement") return ["#fde68a", "#d97706", "#78350f"];
    if (topic === "Number Sense") return ["#e9d5ff", "#9333ea", "#581c87"];
    return ["#fde68a", "#ca8a04", "#422006"];
  }

  function thumb(id) {
    const c = document.createElement("canvas");
    c.width = 200;
    c.height = 250;
    const ctx = c.getContext("2d");
    const card = SA.CARD[id];
    const pal = portraitPalette(card);
    const sky = ctx.createLinearGradient(0, 0, 40, 250);
    sky.addColorStop(0, pal[0]);
    sky.addColorStop(0.48, pal[1]);
    sky.addColorStop(1, pal[2]);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 200, 250);
    const glow = ctx.createRadialGradient(78, 70, 8, 100, 120, 130);
    glow.addColorStop(0, "rgba(255,255,255,.55)");
    glow.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 200, 250);
    if (card.kind === "spell") {
      ctx.save();
      ctx.translate(100, 128);
      ctx.scale(5.4, 5.4);
      SA.drawSpellGlyph(ctx, card.spell.type);
      ctx.restore();
    } else {
      const visual = SA.UNITS[card.summons[0].unit].visual;
      ctx.save();
      ctx.translate(100, 292);
      ctx.scale(5.15, 5.15);
      SA.drawActor(ctx, visual, "neutral", { gait: 0.4, moving: false, swing: 0, front: true, yaw: 0.42 });
      ctx.restore();
    }
    const vignette = ctx.createRadialGradient(100, 100, 50, 100, 130, 160);
    vignette.addColorStop(0, "rgba(0,0,0,0)");
    vignette.addColorStop(1, "rgba(15,10,30,.42)");
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, 200, 250);
    ctx.strokeStyle = card.champion ? "#fde68a" : "rgba(255,255,255,.55)";
    ctx.lineWidth = card.champion ? 8 : 4;
    ctx.strokeRect(3, 3, 194, 244);
    return c;
  }

  function start(mode) {
    state.deck = (state.decks[state.activeDeck] || SA.DEFAULT_DECK).slice();
    if (!validDeck(state.deck)) state.deck = SA.DEFAULT_DECK.slice();
    state.decks[state.activeDeck] = state.deck.slice();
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
      if (ev.type === "spell") sfx.play(ev.data && ev.data.spell ? ev.data.spell : "fireball");
      else if (ev.type === "shot") sfx.play("arrow");
      else if (ev.type === "hit" || ev.type === "deploy" || ev.type === "towerhit" || ev.type === "crown") sfx.play(ev.type);
    }
    const preview = drag && drag.moved ? ghostPreview(drag) : (selected ? { showZone: true } : null);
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
    const champ = match.championUnit("player");
    const ability = $("ability");
    if (!champ || !champ.ability) ability.hidden = true;
    else {
      ability.hidden = false;
      const ab = champ.ability;
      const ready = champ.abilityUses > 0 && champ.abilityCd <= 0 && match.focus.player + 0.001 >= ab.cost && match.phase !== "countdown" && !match.over;
      ability.disabled = !ready;
      ability.textContent = champ.abilityUses <= 0 ? "Used" : (champ.abilityCd > 0 ? ab.cost + " · " + champ.abilityCd.toFixed(1) + "s" : "Ability " + ab.cost);
    }
    document.querySelectorAll(".hand-card").forEach(function (el, i) {
      const id = match.hands.player[i];
      if (!id) return;
      const card = SA.CARD[id];
      el.classList.toggle("dim", activeCost(card) > match.focus.player + 0.001 || match.phase === "countdown" || match.over);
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

  function activeCost(card) {
    if (card.alt && match && match.useAlt && match.useAlt.player) return card.alt.cost;
    return card.cost;
  }

  function buildHand() {
    const hand = $("hand");
    hand.innerHTML = "";
    const next = document.createElement("div");
    next.className = "next-card";
    const nid = match.nextCard("player");
    if (nid) next.appendChild(thumb(nid));
    const lab = document.createElement("small");
    lab.textContent = "Next";
    next.appendChild(lab);
    hand.appendChild(next);
    for (let i = 0; i < 4; i++) {
      const id = match.hands.player[i];
      const card = id && SA.CARD[id];
      const el = document.createElement("button");
      if (!card) {
        el.type = "button";
        el.className = "hand-card";
        el.disabled = true;
        el.textContent = "Away";
        hand.appendChild(el);
        continue;
      }
      el.type = "button";
      el.className = "hand-card" + (card.champion ? " champ" : "");
      el.style.borderColor = card.champion ? "#f0c14b" : SA.rarityColor(card.rarity);
      const cost = document.createElement("b");
      cost.textContent = activeCost(card);
      el.appendChild(cost);
      el.appendChild(thumb(id));
      const name = document.createElement("span");
      name.textContent = card.name;
      el.appendChild(name);
      el.appendChild(topicTag(card));
      bindCard(el, i);
      hand.appendChild(el);
    }
  }

  function bindCard(el, index) {
    el.addEventListener("pointerdown", function (e) {
      if (match.over || match.phase === "countdown" || pending) return;
      const id = match.hands.player[index];
      const card = SA.CARD[id];
      if (card.alt && e.target.tagName === "B") {
        match.useAlt = match.useAlt || {};
        match.useAlt.player = !match.useAlt.player;
        buildHand();
        return;
      }
      if (activeCost(card) > match.focus.player + 0.001) {
        el.classList.add("shake");
        setTimeout(function () { el.classList.remove("shake"); }, 280);
        return;
      }
      sfx.ensure();
      try { el.setPointerCapture(e.pointerId); } catch (err) { /* still track on document */ }
      drag = { index: index, id: id, el: el, pointer: e.pointerId, x: e.clientX, y: e.clientY, moved: false, tx: 9, ty: 24, valid: false, radius: 0.8 };
      el.classList.add("dim");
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
    if (d.el) d.el.classList.remove("dim");
    if (!d.moved) return;
    if (e && overHand(e)) return;
    tryPlay(d.index, d.tx, d.ty);
  }

  function overHand(e) {
    const dock = document.querySelector(".dock");
    if (!dock) return false;
    return e.clientY >= dock.getBoundingClientRect().top;
  }

  function ghostPreview(d) {
    const card = SA.CARD[d.id];
    const spell = card.kind === "spell";
    const ghosts = [];
    if (!spell && card.summons) {
      const parts = [];
      card.summons.forEach(function (s) {
        for (let i = 0; i < s.n; i++) parts.push(s.unit);
      });
      const off = SA.formation(parts.length);
      parts.forEach(function (unit, i) {
        const src = SA.UNITS[unit];
        if (!src) return;
        ghosts.push({
          visual: src.visual,
          x: d.tx + off[i][0],
          y: d.ty + off[i][1],
          radius: src.radius || 0.5,
          flying: !!src.flying,
        });
      });
    }
    return {
      showZone: true,
      spell: spell,
      x: d.tx,
      y: d.ty,
      valid: d.valid,
      radius: d.radius,
      name: card.name,
      visual: ghosts[0] ? ghosts[0].visual : "knight",
      ghosts: ghosts,
    };
  }

  function pointToTile(e) {
    const canvas = $("arena");
    const r = canvas.getBoundingClientRect();
    let x = ((e.clientX - r.left) / r.width) * 18;
    let y = ((e.clientY - r.top) / r.height) * 32;
    x = Math.max(0.5, Math.min(17.5, Math.round(x * 2) / 2));
    y = Math.max(0.5, Math.min(31.5, Math.round(y * 2) / 2));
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

  function pickQuestion(topic) {
    const all = SA.QUESTIONS.arithmetic.concat(SA.QUESTIONS.reading);
    let bank = all.filter(function (q) { return q.topic === topic; });
    if (!bank.length) bank = topic === "Reading" ? SA.QUESTIONS.reading : SA.QUESTIONS.arithmetic;
    let q = bank[Math.floor(Math.random() * bank.length)];
    for (let n = 0; n < 8 && state._recent && state._recent.indexOf(q.id) >= 0 && bank.length > 1; n++) {
      q = bank[Math.floor(Math.random() * bank.length)];
    }
    state._recent = state._recent || [];
    state._recent.push(q.id);
    if (state._recent.length > 12) state._recent.shift();
    return q;
  }

  function cardLead(card) {
    if (!card) return "";
    const land = card.kind === "spell"
      ? "Answer it right and it launches from your tower."
      : card.kind === "building"
        ? "Answer it right and it drops on your side of the river."
        : "Answer it right and it deploys on your side.";
    return card.name + " — " + card.blurb + " " + land + " A miss spends no Focus.";
  }

  function paintQuestion(keepPad) {
    const card = pending ? SA.CARD[pending.id] : null;
    question = pickQuestion(card ? card.topic : "Arithmetic");
    question.hintsUsed = 0;
    question.revealed = false;
    question.picked = null;
    $("q-subject").textContent = (card ? card.name + " · " : "") + question.topic;
    $("q-card").textContent = cardLead(card);
    $("q-passage").hidden = !question.passage;
    $("q-passage").textContent = question.passage || "";
    $("q-prompt").textContent = question.prompt;
    $("q-miss").hidden = true;
    $("q-groky").hidden = true;
    $("q-toast").hidden = true;
    $("q-tips").innerHTML = "";
    $("q-hint-btn").disabled = false;
    $("q-hint-btn").textContent = "Hint (0/2 used)";
    const box = $("q-choices");
    box.innerHTML = "";
    question.choices.forEach(function (text, i) {
      const b = document.createElement("button");
      b.type = "button";
      const label = document.createElement("span");
      label.textContent = text;
      b.appendChild(label);
      b.addEventListener("click", function () { answer(i, b); });
      box.appendChild(b);
    });
    if (!keepPad) clearPad();
    else requestAnimationFrame(fitPad);
    $("question").hidden = false;
  }

  function openQuestion() { paintQuestion(false); }

  function showTip(text) {
    const p = document.createElement("p");
    p.className = "tip";
    p.textContent = text;
    $("q-tips").appendChild(p);
  }

  function useHint() {
    if (!question || question.hintsUsed >= 2) return;
    question.hintsUsed += 1;
    showTip(question.hintsUsed === 1 ? question.hint1 : question.hint2);
    $("q-hint-btn").textContent = "Hint (" + question.hintsUsed + "/2 used)";
    if (question.hintsUsed >= 2) $("q-hint-btn").disabled = true;
  }

  function revealWrong(picked) {
    question.revealed = true;
    question.picked = picked;
    const buttons = $("q-choices").querySelectorAll("button");
    buttons.forEach(function (b, i) {
      b.disabled = true;
      const label = b.querySelector("span");
      if (i === question.answer) {
        b.classList.add("good");
        label.textContent = "✓ " + question.choices[i];
        const badge = document.createElement("em");
        badge.className = "ok-badge";
        badge.textContent = "✓ CORRECT ANSWER";
        b.appendChild(badge);
      } else if (i === picked) {
        b.classList.add("bad");
        label.textContent = "✕ " + question.choices[i];
      }
    });
    $("q-explain").textContent = question.explain;
    $("q-again").textContent = "New " + question.topic + " question — same card";
    $("q-miss").hidden = false;
    if (!$("q-tips").childElementCount) showTip(question.hint1);
  }

  function answer(i, btn) {
    if (!question || !pending || question.revealed) return;
    if (i === question.answer) {
      btn.classList.add("good");
      const label = btn.querySelector("span");
      if (label) label.textContent = "✓ " + question.choices[i];
      sfx.play("correct");
      state.correct += 1;
      state.streak += 1;
      state.best = Math.max(state.best, state.streak);
      const p = pending;
      match.paused = false;
      match.deploy("player", p.id, p.x, p.y, p.index);
      pending = null;
      selected = null;
      save();
      buildHand();
      setTimeout(function () { $("question").hidden = true; }, 280);
    } else {
      state.wrong += 1;
      state.streak = 0;
      save();
      sfx.play("wrong");
      revealWrong(i);
    }
  }

  function showGroky() {
    if (!question) return;
    $("q-walk").textContent = question.walk;
    $("q-groky").hidden = false;
    $("q-groky").scrollIntoView({ block: "nearest" });
  }

  function shareText() {
    const card = pending ? SA.CARD[pending.id] : null;
    const lines = [
      "StudyArena question for Groky",
      "Topic: " + question.topic,
      card ? "Card: " + card.name : "",
      question.passage ? "Passage:\n" + question.passage : "",
      "Question: " + question.prompt,
      "Choices:",
      question.choices.map(function (c, i) { return (i + 1) + ". " + c; }).join("\n"),
      question.picked == null ? "I have not chosen yet." : "I chose: " + question.choices[question.picked],
      "Please walk me through it without just handing me the letter."
    ];
    return lines.filter(Boolean).join("\n\n");
  }

  function toast(text) {
    $("q-toast").hidden = false;
    $("q-toast").textContent = text;
  }

  function padBlob() {
    return new Promise(function (resolve) {
      compositePad();
      pad.toBlob(function (blob) { resolve(blob); }, "image/png");
    });
  }

  function sendToGroky() {
    if (!question) return;
    const text = shareText();
    padBlob().then(function (blob) {
      const file = blob ? new File([blob], "scratchpad.png", { type: "image/png" }) : null;
      const payload = { title: "StudyArena question", text: text };
      if (file && navigator.canShare && navigator.canShare({ files: [file] })) payload.files = [file];
      if (navigator.share) {
        navigator.share(payload).catch(function (err) {
          if (err && err.name === "AbortError") return;
          copyShare(text);
        });
        return;
      }
      copyShare(text);
    });
  }

  function copyShare(text) {
    const done = function () { toast("Copied, paste it to Groky"); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(function () { fallbackCopy(text, done); });
    } else fallbackCopy(text, done);
  }

  function fallbackCopy(text, done) {
    const area = document.createElement("textarea");
    area.value = text;
    document.body.appendChild(area);
    area.select();
    try { document.execCommand("copy"); } catch (e) { /* still show the toast so the text is selected */ }
    document.body.removeChild(area);
    done();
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
    sfx.play(match.winner === "player" ? "win" : match.winner === "enemy" ? "lose" : "wrong");
    $("result-title").textContent = title;
    $("result-sub").textContent = you + " crowns to " + foe + (match.winReason === "sudden" ? " · sudden death" : "");
    $("result").hidden = false;
    paintMenu();
  }

  const pad = $("pad");
  const pctx = pad.getContext("2d");
  const ink = document.createElement("canvas");
  const ictx = ink.getContext("2d");
  let drawing = false;
  let lastPt = null;
  let padTool = "pen";
  let strokeErase = false;
  const undoStack = [];

  function stylusErase(e) {
    if (!e || e.pointerType !== "pen") return false;
    const button = e.button || 0;
    const buttons = e.buttons || 0;
    return button === 5 || button === 2 || (buttons & 32) !== 0 || (buttons & 4) !== 0;
  }
  function setPadTool(next) {
    padTool = next;
    $("pad-pen").classList.toggle("on", next === "pen");
    $("pad-erase").classList.toggle("on", next === "erase");
    $("pad-pen").setAttribute("aria-pressed", next === "pen" ? "true" : "false");
    $("pad-erase").setAttribute("aria-pressed", next === "erase" ? "true" : "false");
  }
  function fitPad() {
    const r = pad.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.max(2, Math.round(r.width * dpr));
    const h = Math.max(2, Math.round(r.height * dpr));
    const snap = ink.width ? ink.toDataURL() : "";
    if (pad.width !== w || pad.height !== h) {
      pad.width = w;
      pad.height = h;
      ink.width = w;
      ink.height = h;
      if (snap) {
        const img = new Image();
        img.onload = function () { ictx.drawImage(img, 0, 0, w, h); compositePad(); };
        img.src = snap;
      }
    }
    pctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ictx.setTransform(dpr, 0, 0, dpr, 0, 0);
    compositePad();
  }
  function paper() {
    const w = pad.getBoundingClientRect().width;
    const h = pad.getBoundingClientRect().height;
    pctx.setTransform(1, 0, 0, 1, 0, 0);
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    pctx.setTransform(dpr, 0, 0, dpr, 0, 0);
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
    pctx.drawImage(ink, 0, 0, w, h);
  }
  function compositePad() { paper(); }
  function clearPad() {
    if (pad.getBoundingClientRect().width < 2) {
      requestAnimationFrame(clearPad);
      return;
    }
    fitPad();
    undoStack.length = 0;
    ictx.setTransform(1, 0, 0, 1, 0, 0);
    ictx.clearRect(0, 0, ink.width, ink.height);
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    ictx.setTransform(dpr, 0, 0, dpr, 0, 0);
    compositePad();
  }
  function rememberStroke() {
    if (!ink.width) return;
    undoStack.push(ictx.getImageData(0, 0, ink.width, ink.height));
    if (undoStack.length > 30) undoStack.shift();
  }
  function undoPad() {
    const snap = undoStack.pop();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    ictx.setTransform(1, 0, 0, 1, 0, 0);
    ictx.clearRect(0, 0, ink.width, ink.height);
    if (snap) ictx.putImageData(snap, 0, 0);
    ictx.setTransform(dpr, 0, 0, dpr, 0, 0);
    compositePad();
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
    rememberStroke();
    strokeErase = padTool === "erase" || stylusErase(e);
    lastPt = pos(e);
    e.preventDefault();
  });
  pad.addEventListener("pointermove", function (e) {
    if (!drawing) return;
    const erase = strokeErase || stylusErase(e);
    const pts = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
    pts.forEach(function (ev) {
      const p = pos(ev);
      ictx.lineCap = "round";
      ictx.lineJoin = "round";
      if (erase) {
        ictx.globalCompositeOperation = "destination-out";
        ictx.strokeStyle = "rgba(0,0,0,1)";
        ictx.lineWidth = 12 + p.p * 10;
      } else {
        ictx.globalCompositeOperation = "source-over";
        ictx.strokeStyle = "#1e3a8a";
        ictx.lineWidth = 1.2 + p.p * 2.4;
      }
      ictx.beginPath();
      ictx.moveTo(lastPt.x, lastPt.y);
      ictx.lineTo(p.x, p.y);
      ictx.stroke();
      lastPt = p;
    });
    ictx.globalCompositeOperation = "source-over";
    compositePad();
  });
  function stopDraw(e) {
    if (e.pointerType === "pen") penDown = false;
    drawing = false;
    strokeErase = false;
  }
  pad.addEventListener("pointerup", stopDraw);
  pad.addEventListener("pointercancel", stopDraw);
  $("pad-pen").addEventListener("click", function () { setPadTool("pen"); });
  $("pad-erase").addEventListener("click", function () { setPadTool("erase"); });
  $("pad-undo").addEventListener("click", undoPad);
  $("q-hint-btn").addEventListener("click", useHint);
  $("q-again").addEventListener("click", function () { paintQuestion(true); });
  $("q-ask").addEventListener("click", showGroky);
  $("q-send").addEventListener("click", sendToGroky);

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
  SA.debugTargets = false;
  $("debug-targets").addEventListener("click", function () {
    SA.debugTargets = !SA.debugTargets;
    this.classList.toggle("on", SA.debugTargets);
    this.textContent = SA.debugTargets ? "Targets on" : "Targets";
  });
  $("ability").addEventListener("click", function () {
    if (!match || match.over) return;
    if (match.tryAbility("player")) {
      sfx.ensure();
      sfx.play("ui");
      paintHud();
    }
  });
  $("open-deck").addEventListener("click", function () { show("deck"); renderDeck(); });
  $("deck-back").addEventListener("click", function () { commitDeck(); paintMenu(); show("menu"); });
  $("deck-name").addEventListener("input", function () {
    state.deckNames[state.activeDeck] = $("deck-name").value.slice(0, 18);
    save();
    paintMenu();
  });
  document.querySelectorAll("[data-kind]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      document.querySelectorAll("[data-kind]").forEach(function (b) { b.classList.remove("on"); });
      btn.classList.add("on");
      renderDeck();
    });
  });
  document.querySelectorAll("[data-cost]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      document.querySelectorAll("[data-cost]").forEach(function (b) { b.classList.remove("on"); });
      btn.classList.add("on");
      deckCost = btn.getAttribute("data-cost");
      renderDeck();
    });
  });
  $("card-search").addEventListener("input", function () {
    deckQuery = $("card-search").value;
    renderDeck();
  });
  $("sound-btn").addEventListener("click", function () {
    state.sound = !state.sound;
    sfx.on = state.sound;
    sfx.setVolume(state.volume / 100);
    save();
    paintMenu();
    if (state.sound) sfx.play("ui");
  });
  $("vol").addEventListener("input", function () {
    state.volume = Number($("vol").value);
    sfx.setVolume(state.volume / 100);
    if (state.volume === 0) state.sound = false;
    else state.sound = true;
    sfx.on = state.sound;
    save();
    paintMenu();
  });
  $("sort-topic").addEventListener("click", function () {
    deckSort = !deckSort;
    $("sort-topic").classList.toggle("on", deckSort);
    renderDeck();
  });
  renderTopicFilters();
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
    var hadController = !!navigator.serviceWorker.controller, reloaded = false;
    navigator.serviceWorker.addEventListener("controllerchange", function () {
      if (hadController && !reloaded) { reloaded = true; location.reload(); }
    });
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
  const params = new URLSearchParams(location.search);
  const scene = params.get("scene");
  if (scene === "spell") {
    start("practice");
    match.phase = "battle";
    match.countT = 0;
    match.aiCd = 9999;
    match.focus.player = 10;
    ["knight", "archer", "minion"].forEach(function (key, i) {
      const u = match.spawnUnit("enemy", key, 8.2 + i * 0.9, 13.2, false);
      if (u) { u.deploy = 0; u.freeze = 30; }
    });
    const id = params.get("id") || "fireball";
    match.hands.player[0] = id;
    match.deploy("player", id, 9, 13.4, 0);
    const frames = { fireball: 36, rocket: 70, snowball: 32, void: 68, vines: 78, zap: 4, lightning: 30 };
    for (let i = 0; i < (frames[id] || 20); i++) match.update(1 / 60);
    match.paused = true;
    buildHand();
  } else if (scene === "ghost") {
    start("practice");
    match.phase = "battle";
    match.countT = 0;
    match.aiCd = 9999;
    match.paused = true;
    const id = params.get("id") || "goblins";
    match.hands.player[0] = id;
    buildHand();
    const card = SA.CARD[id];
    drag = {
      index: 0,
      id: id,
      moved: true,
      tx: Number(params.get("x") || 8),
      ty: Number(params.get("y") || 22),
      valid: true,
      radius: card.spell ? card.spell.radius : (SA.UNITS[card.summons[0].unit].radius || 0.5),
    };
    drag.valid = params.get("bad") === "1" ? false : match.validPlacement("player", id, drag.tx, drag.ty);
    const handCard = document.querySelector(".hand-card");
    if (handCard) handCard.classList.add("dim");
  } else if (scene === "start") {
    start("practice");
    match.phase = "battle";
    match.countT = 0;
    match.aiCd = 9999;
    buildHand();
    fit();
  } else if (scene === "deck") {
    if (params.get("topic")) deckTopic = params.get("topic");
    if (params.get("sort") === "topic") {
      deckSort = true;
      $("sort-topic").classList.add("on");
    }
    renderTopicFilters();
    show("deck");
    renderDeck();
  } else if (scene === "fight" || scene === "question") {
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
      match.spawnUnit("enemy", "giant", 13.2, 12, false).deploy = 0;
      const hold = Number(params.get("frames") || 0);
      for (let n = 0; n < hold; n++) match.update(1 / 60);
      if (hold) match.paused = true;
      buildHand();
    } else {
      match.hands.player[0] = "knight";
      tryPlay(0, 8, 22);
      const reveal = params.get("reveal");
      if (reveal === "wrong" && question) {
        const wrong = question.answer === 0 ? 1 : 0;
        const buttons = $("q-choices").querySelectorAll("button");
        answer(wrong, buttons[wrong]);
      }
      const hintCount = Number(params.get("hints") || 0);
      for (let n = 0; n < hintCount; n++) useHint();
      if (params.get("ask") === "1") {
        showGroky();
        $("question").scrollTop = Math.max(0, $("q-groky").offsetTop - 12);
      }
    }
  }
})();
