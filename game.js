const W = LW * PX;
const H = LH * PX;
const GROUND = LGROUND * PX;
const GRAVITY = 2300;
const JUMP_V = 860;
const JUMP2_V = 760;
const ITEM = 48;
const PLAYER_X = 140;
const GATE_STOP_X = 230;
const Y_POS = { g: GROUND - ITEM, a: GROUND - 204, h: GROUND - 290, b: GROUND - 150 };
const TITLE = "등굣길 복장 점검";
const SHAKE_TIME = 0.45;
const FLASH_TIME = 0.4;
const SUNDO_LINES = ["거기 학생, 멈춰!", "잠깐! 복장 점검!", "교복 똑바로 입었어?", "이름이 뭐야?", "뛰지 말고 이리 와!"];
const STAGE_START = STAGES.map((_, i) => STAGES.slice(0, i).reduce((s, v) => s + v.len, 0));

const $ = (id) => document.getElementById(id);
const stageEl = $("stage");
const cv = $("cv");
cv.width = LW;
cv.height = LH;
const ctx = cv.getContext("2d");
ctx.imageSmoothingEnabled = false;

let mode = "idle";
let g = null;
let nickname = "";
let idle = { scroll: 0, t: 0 };
let last = performance.now();
let lastResult = null;
let bannerTimer = 0;

const rand = (a, b) => a + Math.random() * (b - a);
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const weighted = (pool) => {
  const entries = Object.entries(pool);
  let r = Math.random() * entries.reduce((s, [, w]) => s + w, 0);
  for (const [k, w] of entries) if ((r -= w) <= 0) return k;
  return entries[0][0];
};

function fit() {
  const w = Math.min(window.innerWidth, (window.innerHeight * LW) / LH);
  stageEl.style.width = `${w}px`;
  stageEl.style.height = `${(w * LH) / LW}px`;
  stageEl.style.setProperty("--u", `${w / LW}px`);
}
window.addEventListener("resize", fit);
fit();

function show(id) {
  document.querySelectorAll(".screen").forEach((s) => s.classList.toggle("active", s.id === id));
  document.body.dataset.screen = id;
}

function stageIndex(dist) {
  let i = 0;
  while (i < STAGES.length - 1 && dist >= STAGE_START[i + 1]) i++;
  return i;
}

function newGame() {
  return {
    phase: "count",
    countT: 0,
    lastCount: -1,
    t: 0,
    dist: 0,
    stage: 0,
    prevStage: 0,
    fadeT: 1,
    hearts: HEARTS,
    score: 0,
    counts: {},
    variant: {},
    order: [],
    ents: [],
    parts: [],
    pops: [],
    nextSpawn: 500,
    pool: "stage1",
    stop: 0,
    shake: 0,
    flash: 0,
    drift: 0,
    gate: null,
    gateT: 0,
    outfit: null,
    violations: [],
    dressed: {},
    revealed: 0,
    verdictShown: false,
    endT: 0,
    failReason: null,
    timeMs: 0,
    p: { x: PLAYER_X, y: GROUND - SPRITES.player.height, vy: 0, jumps: 0, inv: 0, dustT: 0 }
  };
}

function startGame() {
  g = newGame();
  mode = "play";
  $("stamp").className = "";
  show("s-play");
}

function banner(text, kind) {
  const el = $("banner");
  el.textContent = text;
  el.className = `outlined show ${kind}`;
  clearTimeout(bannerTimer);
  bannerTimer = setTimeout(() => (el.className = "outlined"), 1600);
}

function burst(x, y, col, n, speed) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const v = (speed || 260) * (0.5 + Math.random());
    g.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 180, t: 0, life: 0.4 + Math.random() * 0.3, col, size: Math.random() < 0.4 ? 2 : 1, grav: 900 });
  }
}

function popup(x, y, text, col) {
  g.pops.push({ x, y, text, col, t: 0 });
}

function jump() {
  if (mode !== "play" || g.phase !== "run" || g.stop > 0) return;
  const p = g.p;
  if (p.jumps === 0) {
    p.vy = -JUMP_V;
    p.jumps = 1;
    Sound.play("jump");
  } else if (p.jumps === 1) {
    p.vy = -JUMP2_V;
    p.jumps = 2;
    Sound.play("jump2");
    burst(p.x + 28, p.y + 90, "#f3e2b8", 8, 160);
  }
}

function spawnChunk() {
  const name = weighted(POOLS[g.pool]);
  const chunk = CHUNKS[name];
  chunk.e.forEach(([kind, ypos, dx]) => {
    const x = W + 40 + dx;
    if (kind === "S") {
      const s = SPRITES.sundo;
      g.ents.push({ k: "sundo", x, y: GROUND - s.height, w: s.width, h: s.height, walk: 60 + g.stage * 40, check: false });
      return;
    }
    const list = kind === "L" ? LEGAL_ITEMS : ILLEGAL_ITEMS;
    const slot = pick([...new Set(list.map((i) => i.slot))]);
    const item = pick(list.filter((i) => i.slot === slot));
    g.ents.push({ k: "item", item, variant: item.variants ? Math.floor(Math.random() * item.variants) : undefined, x, y: Y_POS[ypos], w: ITEM, h: ITEM, bob: Math.random() * 6 });
  });
  const gap = GAPS[g.pool];
  g.nextSpawn = g.dist + chunk.w + rand(gap[0], gap[1]);
}

function poolFor() {
  const st = STAGES[g.stage];
  const into = g.dist - STAGE_START[g.stage];
  const left = STAGE_START[g.stage] + st.len - g.dist;
  if (g.stage > 0 && into < CRACKDOWN_TIME * st.speed) return "crackdown";
  if (g.stage === 1 && left < BONUS_TIME * st.speed) return "bonus";
  return `stage${g.stage + 1}`;
}

function hits(a, b, pa, pb) {
  return a.x + pa < b.x + b.w - pb && a.x + a.w - pa > b.x + pb && a.y + pa < b.y + b.h - pb && a.y + a.h - pa > b.y + pb;
}

function collect(o) {
  const it = o.item;
  g.counts[it.id] = (g.counts[it.id] || 0) + 1;
  if (o.variant !== undefined) g.variant[it.id] = o.variant;
  g.order.push(it.id);
  const pts = it.legal ? SCORE.legal : SCORE.illegal;
  g.score += pts;
  popup(o.x + ITEM / 2, o.y, pts > 0 ? `+${pts}` : `${pts}`, it.legal ? "#9be37f" : "#ff6b5b");
  burst(o.x + ITEM / 2, o.y + ITEM / 2, it.legal ? "#ffe28a" : "#8a8f98", 10);
  Sound.play(it.legal ? "good" : "bad");
  if (it.legal) Dex.add(it.id);
}

function takeHit(o) {
  const p = g.p;
  g.hearts -= 1;
  g.stop = STOP_TIME;
  g.shake = SHAKE_TIME;
  g.flash = FLASH_TIME;
  o.check = true;
  o.line = pick(SUNDO_LINES);
  burst(p.x + 28, p.y + 40, "#ff6b5b", 14, 300);
  Sound.play("caught");
  const line = o.line;
  setTimeout(() => Sound.say(line, 240), 450);
  if (g.hearts <= 0) {
    setTimeout(() => Sound.play("heartsout"), 900);
    g.phase = "over";
    g.failReason = "hearts";
    g.endT = 1.4;
  }
}

function decideOutfit() {
  const outfit = {};
  const violations = [];
  SLOTS.forEach((slot) => {
    const cands = ITEMS.filter((i) => i.slot === slot.id && g.counts[i.id]);
    if (slot.id === "hat") {
      if (cands.length) {
        outfit.hat = { id: "cap", art: "cap" };
        violations.push({ slot, item: ITEM_BY_ID.cap });
      }
      return;
    }
    if (!cands.length) {
      violations.push({ slot, missing: true });
      return;
    }
    cands.sort((a, b) => g.counts[b.id] - g.counts[a.id] || Number(b.legal) - Number(a.legal) || g.order.indexOf(a.id) - g.order.indexOf(b.id));
    const it = cands[0];
    outfit[slot.id] = { id: it.id, art: it.art, variant: g.variant[it.id] };
    if (!it.legal) violations.push({ slot, item: it });
  });
  return { outfit, violations, pass: violations.length === 0 };
}

const REVEAL = ["hat", "top", "bottom", "shoes"];

function updateGate(dt) {
  g.gateT += dt;
  const p = g.p;
  while (g.revealed < REVEAL.length && g.gateT >= 0.6 + g.revealed * 0.5) {
    const slot = REVEAL[g.revealed];
    const it = g.outfit.outfit[slot];
    g.dressed[slot] = it;
    if (it) {
      const legal = ITEM_BY_ID[it.id].legal;
      burst(p.x + 28, p.y + (slot === "hat" ? 10 : slot === "top" ? 45 : slot === "bottom" ? 70 : 92), legal ? "#ffe28a" : "#ff6b5b", 10, 200);
      Sound.play(legal ? "dress" : "bad");
    }
    g.revealed++;
  }
  if (!g.verdictShown && g.gateT >= 2.8) {
    g.verdictShown = true;
    const pass = g.outfit.pass;
    if (pass) g.score += SCORE.pass;
    $("stamp").textContent = pass ? "통과!" : "적발!";
    $("stamp").className = `outlined show ${pass ? "pass" : "fail"}`;
    Sound.play(pass ? "party" : "busted");
    if (pass) {
      ["#ffe28a", "#9be37f", "#8fd0f2", "#ff7aa8"].forEach((c) => burst(W / 2, H * 0.4, c, 12, 420));
    }
  }
  if (g.gateT >= 4.4) {
    if (g.outfit.pass) playEnding();
    else finish("dress");
  }
}

function update(dt) {
  updateFx(dt);
  if (g.phase === "count") {
    g.countT += dt;
    const n = g.countT < 0.9 ? 0 : 1;
    if (n !== g.lastCount) {
      g.lastCount = n;
      Sound.play(n ? "go" : "count");
    }
    if (g.countT >= 1.5) g.phase = "run";
    return;
  }
  if (g.phase === "over") {
    g.endT -= dt;
    if (g.endT <= 0) finish(g.failReason);
    return;
  }
  if (g.phase === "gate") {
    updatePlayer(dt);
    updateGate(dt);
    return;
  }

  g.t += dt;
  if (g.t >= TIME_LIMIT) {
    g.t = TIME_LIMIT;
    g.phase = "over";
    g.failReason = "time";
    g.endT = 1.2;
    Sound.play("timeup");
    return;
  }

  const moving = g.stop <= 0;
  const sp = moving ? STAGES[g.stage].speed : 0;
  const dx = sp * dt;
  g.dist += dx;
  g.drift += 6 * dt;
  g.fadeT = Math.min(1, g.fadeT + dt);

  const si = stageIndex(g.dist);
  if (si !== g.stage) {
    g.prevStage = g.stage;
    g.stage = si;
    g.fadeT = 0;
    Sound.play("stage");
  }
  const pool = poolFor();
  if (pool !== g.pool) {
    if (pool === "crackdown") {
      banner("선도부 집중 단속!", "warn");
      setTimeout(() => Sound.play("crackdown"), 350);
    }
    if (pool === "bonus") {
      banner("보너스 구간!", "bonus");
      Sound.play("bonus");
    }
    g.pool = pool;
  }

  if (moving && !g.gate && g.dist >= g.nextSpawn && g.dist < TOTAL_DIST - 1300) spawnChunk();
  if (!g.gate && g.dist >= TOTAL_DIST - 900) g.gate = { x: W + 20 };

  updatePlayer(dt);

  const p = g.p;
  if (g.stop > 0) {
    g.stop -= dt;
    if (g.stop <= 0) {
      p.inv = 1.0;
      g.ents.forEach((o) => {
        if (o.check) {
          o.gone = true;
          burst(o.x + 30, o.y + 50, "#c9ccd3", 12, 220);
        }
      });
    }
  } else {
    p.inv = Math.max(0, p.inv - dt);
  }

  const pr = { x: p.x, y: p.y, w: SPRITES.player.width, h: SPRITES.player.height };
  for (const o of g.ents) {
    o.x -= dx + (moving && o.k === "sundo" && !o.check ? o.walk * dt : 0);
    if (o.gone || !moving) continue;
    if (o.k === "item") {
      if (hits(pr, o, 12, 9)) {
        o.gone = true;
        collect(o);
      }
    } else if (!o.check && p.inv <= 0 && hits(pr, o, 12, 12)) {
      takeHit(o);
      if (g.phase === "over") return;
    }
  }
  g.ents = g.ents.filter((o) => !o.gone && o.x + o.w > -80);

  if (g.gate) {
    g.gate.x -= dx;
    if (g.gate.x <= GATE_STOP_X) {
      g.gate.x = GATE_STOP_X;
      g.phase = "gate";
      Sound.play("bellGate");
      p.inv = 0;
      $("banner").className = "outlined";
      g.timeMs = Math.round(g.t * 1000);
      g.outfit = decideOutfit();
      g.ents = g.ents.filter((o) => o.x > W);
    }
  }

  if (moving && p.jumps === 0) {
    p.dustT -= dt;
    if (p.dustT <= 0) {
      p.dustT = 0.08;
      g.parts.push({ x: p.x + 14, y: GROUND - 6, vx: -120 - Math.random() * 80, vy: -40 - Math.random() * 40, t: 0, life: 0.35, col: "#d9d4cb", size: 2, grav: 0 });
    }
  }
}

function updatePlayer(dt) {
  const p = g.p;
  const floor = GROUND - SPRITES.player.height;
  if (p.jumps > 0 || p.y < floor) {
    p.vy += GRAVITY * dt;
    p.y += p.vy * dt;
    if (p.y >= floor) {
      p.y = floor;
      p.vy = 0;
      if (p.jumps > 0) burst(p.x + 28, GROUND - 4, "#cfd6dc", 5, 140);
      p.jumps = 0;
    }
  }
}

function updateFx(dt) {
  g.shake = Math.max(0, g.shake - dt);
  g.flash = Math.max(0, g.flash - dt);
  g.parts.forEach((q) => {
    q.t += dt;
    q.x += q.vx * dt;
    q.y += q.vy * dt;
    q.vy += q.grav * dt;
  });
  g.parts = g.parts.filter((q) => q.t < q.life);
  g.pops.forEach((q) => (q.t += dt));
  g.pops = g.pops.filter((q) => q.t < 0.8);
}

function drawHearts() {
  for (let i = 0; i < HEARTS; i++) ctx.drawImage(heartSprite(i < g.hearts), 5 + i * 9, 5);
}

function setText(id, v) {
  const el = $(id);
  if (el.textContent !== v) el.textContent = v;
}

function draw() {
  const k = g.shake / SHAKE_TIME;
  const u = stageEl.clientWidth / LW;
  const sx = g.shake > 0 ? Math.round((Math.random() * 2 - 1) * 6 * k * u) : 0;
  const sy = g.shake > 0 ? Math.round((Math.random() * 2 - 1) * 4 * k * u) : 0;
  stageEl.style.transform = g.shake > 0 ? `translate(${sx}px, ${sy}px)` : "";
  ctx.save();
  drawScene(ctx, g.dist, g.stage, { fadeFrom: g.prevStage, fadeT: g.fadeT, drift: g.drift });

  if (g.gate) ctx.drawImage(scene().gate, Math.round(g.gate.x / PX), LGROUND - 70);

  const now = g.t + g.countT;
  for (const o of g.ents) {
    if (o.k === "sundo") {
      drawSprite(ctx, "sundo", o.x, o.y, now + o.x * 0.001, o.check ? "stand" : "run");
    } else {
      const bob = Math.round(Math.sin(now * 5 + o.bob));
      ctx.drawImage(itemSprite(o.item.art, o.variant), Math.round(o.x / PX), Math.round(o.y / PX) + bob);
    }
  }

  if (g.phase === "gate" && g.gate) {
    drawSprite(ctx, "sundo", g.gate.x + 150, GROUND - SPRITES.sundo.height, 0, "stand");
  }

  const p = g.p;
  const blink = p.inv > 0 && g.stop <= 0 && g.phase === "run" && Math.floor(p.inv * 10) % 2 === 0;
  if (!blink) {
    let state = p.jumps > 0 ? "jump" : "run";
    if (g.stop > 0 || g.phase === "over") state = "hit";
    if (g.phase === "gate") state = "stand";
    const t = g.phase === "count" ? 0 : g.t;
    drawSprite(ctx, "player", p.x, p.y, t, state, g.phase === "gate" ? g.dressed : null);
  }

  g.parts.forEach((q) => {
    ctx.globalAlpha = Math.max(0, 1 - q.t / q.life);
    ctx.fillStyle = q.col;
    ctx.fillRect(Math.round(q.x / PX), Math.round(q.y / PX), q.size, q.size);
  });
  ctx.globalAlpha = 1;
  g.pops.forEach((q) => drawDigits(ctx, q.text, q.x / PX, q.y / PX - 6 - q.t * 14, q.col, "#1b1b1f"));
  ctx.restore();

  if (g.flash > 0) {
    const f = g.flash / FLASH_TIME;
    ctx.fillStyle = f > 0.85 ? "rgba(255,255,255,0.75)" : `rgba(216,52,58,${0.55 * f})`;
    ctx.fillRect(0, 0, LW, LH);
    ctx.fillStyle = `rgba(216,52,58,${0.7 * f})`;
    ctx.fillRect(0, 0, LW, 3);
    ctx.fillRect(0, LH - 3, LW, 3);
    ctx.fillRect(0, 0, 3, LH);
    ctx.fillRect(LW - 3, 0, 3, LH);
  }
  if (g.phase === "count") {
    ctx.fillStyle = "rgba(27,27,31,0.35)";
    ctx.fillRect(0, 0, LW, LH);
  }
  drawHearts();

  setText("hud-level", `${g.stage + 1}단계 · ${Math.max(0, Math.ceil(TIME_LIMIT - g.t))}초`);
  setText("hud-score", `${g.score.toLocaleString()}점`);
  setText("countdown", g.phase === "count" ? (g.countT < 0.9 ? "준비" : "시작!") : "");
  const talker = g.ents.find((o) => o.k === "sundo" && o.check && !o.gone);
  const bub = $("bubble");
  if (talker) {
    setText("bubble", talker.line);
    bub.style.left = `${((talker.x + talker.w / 2) / W) * 100}%`;
    bub.style.top = `${((talker.y - 6) / H) * 100}%`;
    bub.classList.add("show");
  } else {
    bub.classList.remove("show");
  }
}

function drawIdle(dt) {
  idle.scroll += 50 * dt;
  idle.t += dt;
  drawScene(ctx, idle.scroll, 2, { drift: idle.t * 6 });
}

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (mode === "play") {
    update(dt);
    if (mode === "play") draw();
  } else if (mode === "idle") {
    drawIdle(dt);
  } else if (mode === "cine") {
    Cine.update(dt);
  }
  requestAnimationFrame(frame);
}

const FAIL_TEXT = { hearts: "하트 소진", time: "시간 초과", dress: "복장 위반" };

function finish(reason) {
  mode = "end";
  stageEl.style.transform = "";
  $("bubble").classList.remove("show");
  draw();
  ctx.fillStyle = "rgba(27,27,31,0.5)";
  ctx.fillRect(0, 0, LW, LH);
  const pass = !reason;
  const timeMs = g.timeMs || Math.round(g.t * 1000);
  const result = { pass, reason, score: g.score, timeMs, rank: null, total: null, outfit: g.phase === "gate" ? g.outfit.outfit : null, violations: g.phase === "gate" ? g.outfit.violations : [] };
  lastResult = result;

  $("r-title").textContent = pass ? "통과" : "실패";
  $("r-title").className = pass ? "" : "fail";
  setText("r-reason", pass ? "" : FAIL_TEXT[reason]);
  setText("r-name", nickname);
  setText("r-score", `${g.score.toLocaleString()}점`);
  setText("r-time", `${(timeMs / 1000).toFixed(1)}초`);
  setText("r-rank", "순위 불러오는 중...");
  $("r-rank").classList.remove("err");

  const vl = $("r-viol");
  vl.innerHTML = "";
  lastResult.violations.forEach((v) => {
    const li = document.createElement("li");
    const head = document.createElement("b");
    head.textContent = `${v.slot.name}: ${v.missing ? "착용 안 함" : v.item.name}`;
    const rule = document.createElement("span");
    rule.textContent = v.missing ? MISSING_RULE[v.slot.id] : v.item.rule;
    li.append(head, rule);
    vl.append(li);
  });

  const mc = $("r-mascot");
  const mx = mc.getContext("2d");
  mx.imageSmoothingEnabled = false;
  mx.clearRect(0, 0, mc.width, mc.height);
  const sp = SPRITES.player;
  mx.save();
  mx.translate(Math.round((mc.width - Math.round(sp.width / PX) * 2) / 2), mc.height - Math.round(sp.height / PX) * 2 - 1);
  drawSprite(mx, "player", 0, 0, 0, lastResult.outfit ? "stand" : "hit", lastResult.outfit, 2);
  mx.restore();
  $("r-bubble").classList.remove("show");

  $("rank-list").innerHTML = "";
  $("stamp").className = "";
  show("s-result");

  Ranking.add(nickname, result.score, timeMs).then((r) => {
    if (lastResult !== result) return;
    if (!r.ok) {
      setText("r-rank", r.message);
      $("r-rank").classList.add("err");
      return;
    }
    result.rank = r.rank;
    result.total = r.total;
    setText("r-rank", `전체 ${r.total.toLocaleString()}명 중 ${r.rank.toLocaleString()}위`);
    renderRanking(r.top);
  });
}

function renderRanking(top) {
  const ol = $("rank-list");
  ol.innerHTML = "";
  top.forEach((e, i) => {
    const li = document.createElement("li");
    if (e.me) li.classList.add("me");
    const n = document.createElement("span");
    n.textContent = `${i + 1}. ${e.name}`;
    const s = document.createElement("span");
    s.textContent = `${e.score.toLocaleString()}점`;
    li.append(n, s);
    ol.append(li);
  });
}

function saveResultImage() {
  if (!lastResult) return;
  const S = 360;
  const [lo, lx] = newCanvas(S, S);
  const oy = S - LH;
  lx.fillStyle = "#5f9bd6";
  lx.fillRect(0, 0, S, S);
  for (let px = 0; px < S; px += LW) {
    lx.save();
    lx.translate(px, 0);
    drawScene(lx, px * PX, 2, { oy });
    lx.restore();
  }
  lx.drawImage(scene().gate, S - 120, oy + LGROUND - 70);
  const sp = SPRITES.player;
  const cw = Math.round(sp.width / PX) * 3;
  const ch = Math.round(sp.height / PX) * 3;
  lx.save();
  lx.translate(Math.round((S - cw) / 2) - 30, oy + LGROUND - ch);
  drawSprite(lx, "player", 0, 0, 0, lastResult.outfit ? "stand" : "hit", lastResult.outfit, 3);
  lx.restore();

  const F = 1080;
  const [out, x] = newCanvas(F, F);
  x.drawImage(lo, 0, 0, F, F);
  const panelY = 150;
  const panelH = 400;
  x.fillStyle = "#1b1b1f";
  x.fillRect(141, panelY - 9, F - 282, panelH + 18);
  x.fillStyle = "#f6efdc";
  x.fillRect(150, panelY, F - 300, panelH);
  const text = (t, y, size, fill, outline) => {
    x.font = `bold ${size}px Galmuri11`;
    x.textAlign = "center";
    x.textBaseline = "middle";
    if (outline) {
      x.lineWidth = size / 6;
      x.strokeStyle = outline;
      x.strokeText(t, F / 2, y);
    }
    x.fillStyle = fill;
    x.fillText(t, F / 2, y);
  };
  text(TITLE, 80, 72, "#9be37f", "#1d4d2b");
  text(lastResult.pass ? "통과" : `실패 · ${FAIL_TEXT[lastResult.reason]}`, panelY + 70, 60, lastResult.pass ? "#2f7a33" : "#d8343a");
  text(nickname, panelY + 155, 46, "#1b1b1f");
  text(`${lastResult.score.toLocaleString()}점`, panelY + 245, 80, "#1b1b1f");
  const rankText = lastResult.rank ? ` · 전체 ${lastResult.total.toLocaleString()}명 중 ${lastResult.rank.toLocaleString()}위` : "";
  text(`${(lastResult.timeMs / 1000).toFixed(1)}초${rankText}`, panelY + 340, 34, "#555a63");

  out.toBlob(
    (blob) => {
      if (!blob) return;
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `${TITLE.replace(/\s/g, "")}_결과.jpg`;
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    },
    "image/jpeg",
    0.92
  );
}

function buildDex() {
  const grid = $("dex-grid");
  grid.innerHTML = "";
  setText("dex-name", "");
  setText("dex-rule", "");
  LEGAL_ITEMS.forEach((it) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "dex-cell";
    const found = Dex.has(it.id);
    const c = document.createElement("canvas");
    c.width = 16;
    c.height = 16;
    const x = c.getContext("2d");
    const spr = itemSprite(it.art, 0);
    x.drawImage(found ? spr : silhouette(spr), 0, 0);
    const label = document.createElement("span");
    label.textContent = found ? it.name : "???";
    b.append(c, label);
    b.addEventListener("click", () => {
      grid.querySelectorAll(".dex-cell").forEach((el) => el.classList.toggle("sel", el === b));
      setText("dex-name", found ? it.name : "???");
      setText("dex-rule", found ? it.rule : "");
    });
    grid.append(b);
  });
}

function validNickname(v) {
  return v.length >= 2 && v.length <= 8 && v.trim().length > 0 && /^[가-힣ㄱ-ㅎㅏ-ㅣa-zA-Z0-9 ]+$/.test(v);
}

$("nick-note").hidden = !Ranking.shared;
$("btn-start").addEventListener("click", () => {
  $("nick").value = "";
  $("btn-go").disabled = true;
  show("s-name");
  $("nick").focus();
});
$("btn-dex").addEventListener("click", () => {
  buildDex();
  show("s-dex");
});
$("btn-dex-close").addEventListener("click", () => show("s-result"));
$("btn-settings").addEventListener("click", () => show("s-settings"));
$("btn-settings-close").addEventListener("click", () => show("s-start"));
$("btn-exit").addEventListener("click", () => {
  window.close();
  setTimeout(() => {
    if (history.length > 1) history.back();
  }, 150);
});
$("nick").addEventListener("input", () => {
  $("btn-go").disabled = !validNickname($("nick").value);
});
$("name-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const v = $("nick").value;
  if (!validNickname(v)) return;
  nickname = v.trim();
  $("nick").blur();
  if (openingSeen) {
    startGame();
    return;
  }
  openingSeen = true;
  mode = "cine";
  show("s-cine");
  Cine.start(Cine.OPENING, {}, startGame);
});

let openingSeen = false;

function playEnding() {
  mode = "cine";
  $("stamp").className = "";
  stageEl.style.transform = "";
  $("bubble").classList.remove("show");
  show("s-cine");
  Cine.start(Cine.ENDING, { outfit: g.outfit.outfit }, () => finish(null));
}

$("btn-skip").addEventListener("click", () => Cine.skip());

stageEl.addEventListener("pointerdown", (e) => {
  if (e.target.closest("button")) return;
  if (mode === "cine") {
    e.preventDefault();
    Cine.tap();
    return;
  }
  if (mode !== "play") return;
  e.preventDefault();
  jump();
});
window.addEventListener("keydown", (e) => {
  if (mode === "cine" && (e.code === "Space" || e.code === "Enter")) {
    e.preventDefault();
    Cine.tap();
    return;
  }
  if (mode !== "play") return;
  if (e.code === "Space" || e.code === "ArrowUp") {
    e.preventDefault();
    jump();
  }
});

function toggleSound() {
  const on = Sound.toggle();
  $("btn-sound").classList.toggle("on", on);
  $("btn-sound").setAttribute("aria-pressed", String(on));
  $("btn-sound-set").textContent = on ? "켜짐" : "꺼짐";
  $("btn-sound-set").setAttribute("aria-pressed", String(on));
  $("btn-sound-set").classList.toggle("sub", !on);
}
$("btn-sound").addEventListener("click", toggleSound);
$("btn-sound-set").addEventListener("click", toggleSound);
const MASCOT_LINES = {
  pass: ["오늘도 단정!", "교복 최고!", "통과했다~", "내일도 이렇게!"],
  fail: ["으앙 걸렸다...", "규정 다시 볼게요", "다음엔 꼭!", "히잉..."]
};
let mascotTimer = 0;
$("r-mascot").addEventListener("click", () => {
  if (!lastResult) return;
  const line = pick(MASCOT_LINES[lastResult.pass ? "pass" : "fail"]);
  const bub = $("r-bubble");
  const mc = $("r-mascot");
  bub.textContent = line;
  bub.classList.remove("show");
  mc.classList.remove("hop");
  void mc.offsetWidth;
  bub.classList.add("show");
  mc.classList.add("hop");
  Sound.play("boop");
  setTimeout(() => Sound.say(line, 520), 90);
  clearTimeout(mascotTimer);
  mascotTimer = setTimeout(() => bub.classList.remove("show"), 1800);
});
$("btn-save").addEventListener("click", saveResultImage);
$("btn-retry").addEventListener("click", startGame);
$("btn-home").addEventListener("click", () => {
  nickname = "";
  lastResult = null;
  mode = "idle";
  show("s-start");
});

const CURSOR_ARROW = [
  "k",
  "kk",
  "kwk",
  "kwwk",
  "kwywk",
  "kwyywk",
  "kwwwwwk",
  "kwwwwwwk",
  "kwwwwwwwk",
  "kwwwwwwwwk",
  "kwwwwwkkkkk",
  "kwwkwwk",
  "kwk.kwwk",
  "kk..kwwk",
  "k....kwwk",
  ".....kkk"
];
const CURSOR_HAND = [
  "......kk",
  ".....kwwk",
  ".....kwwk",
  ".....kwwk",
  ".....kwwkkk",
  ".....kwwkwwkkk",
  "..kk.kwwkwwkwwk",
  ".kwwkkwwwwwwwwk",
  ".kwwwwwwwwwwwwk",
  "..kwwwwwwwwwwwk",
  "..kwwwwwwwwwwwk",
  "...kwwwwwwwwwwk",
  "...kwwwwwwwwwk",
  "....kyyyyyyyyk",
  "....kyyyyyyyyk",
  "....kkkkkkkkkk"
];

function cursorUrl(rows, hx, hy) {
  const spr = makeSprite(rows, { w: "#f6efdc" });
  const [c, x] = newCanvas(spr.width * 2, spr.height * 2);
  x.imageSmoothingEnabled = false;
  x.drawImage(spr, 0, 0, c.width, c.height);
  return `url(${c.toDataURL()}) ${hx * 2} ${hy * 2}`;
}
document.documentElement.style.setProperty("--cur-arrow", `${cursorUrl(CURSOR_ARROW, 0, 0)}, default`);
document.documentElement.style.setProperty("--cur-hand", `${cursorUrl(CURSOR_HAND, 6, 0)}, pointer`);

document.addEventListener("visibilitychange", () => {
  if (document.hidden) Sound.suspend();
  else Sound.resume();
});

loadSprites();
document.fonts.load("12px Galmuri11").finally(() => requestAnimationFrame(frame));
