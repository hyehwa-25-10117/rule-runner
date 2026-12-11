const Cine = (() => {
  const CPS = 16;
  const cv = document.getElementById("cine");
  cv.width = LW * PX;
  cv.height = LH * PX;
  const HW = cv.width;
  const HH = cv.height;
  const hx = cv.getContext("2d");
  const [lb, lx] = newCanvas(LW, LH);
  let shots = null;
  let idx = 0;
  let t = 0;
  let done = null;
  let data = {};
  let parts = [];

  const UNIFORM = { top: { id: "shirt", art: "shirt" }, bottom: { id: "pants", art: "pants" }, shoes: { id: "sneakers", art: "sneakers" } };

  function sprite(x, lowX, lowBottom, tt, state, outfit, flip, scale) {
    const s = SPRITES.player;
    const k = scale || 1;
    const w = Math.round(s.width / PX) * k;
    const h = Math.round(s.height / PX) * k;
    x.save();
    if (flip) {
      x.translate(Math.round(lowX) * 2, 0);
      x.scale(-1, 1);
    }
    drawSprite(x, "player", Math.round(lowX - w / 2) * PX, (lowBottom - h) * PX, tt, state, outfit, k);
    x.restore();
  }

  function sundo(x, lowX, lowBottom, tt, state) {
    const s = SPRITES.sundo;
    const w = Math.round(s.width / PX);
    const h = Math.round(s.height / PX);
    drawSprite(x, "sundo", Math.round(lowX - w / 2) * PX, (lowBottom - h) * PX, tt, state);
  }

  function rect(x, c, a, b, w, h) {
    x.fillStyle = c;
    x.fillRect(a, b, w, h);
  }

  function bedroom(x, o) {
    rect(x, "#f2dcb8", 0, 0, LW, LH);
    for (let i = 0; i < LW; i += 12) rect(x, "#ead0a6", i, 0, 6, 98);
    rect(x, "#b07a4a", 0, 100, LW, 32);
    for (let i = 0; i < LW; i += 24) rect(x, "#8f5f36", i, 100, 1, 32);
    rect(x, "#7a4f2b", 0, 97, LW, 3);

    rect(x, "#7a4f2b", 24, 18, 52, 40);
    rect(x, "#9fd3f2", 26, 20, 48, 36);
    disc(x, 64, 29, 5, "#ffe28a");
    rect(x, "#ffffff", 32, 40, 14, 4);
    rect(x, "#ffffff", 36, 37, 7, 3);
    if (!o.windowOpen) {
      rect(x, "#7a4f2b", 49, 20, 2, 36);
      rect(x, "#7a4f2b", 26, 37, 48, 2);
      rect(x, "rgba(255,255,255,0.35)", 28, 22, 4, 10);
    }
    const sway = o.windowOpen ? Math.round(Math.sin(o.t * 14) * 3) : 0;
    rect(x, "#555a63", 14, 13, 72, 2);
    rect(x, "#e98fb0", 16 - sway, 15, 10, 48);
    rect(x, "#e98fb0", 74 - sway, 15, 10, 48);
    rect(x, "#c4416f", 16 - sway, 15, 2, 48);
    rect(x, "#c4416f", 82 - sway, 15, 2, 48);

    rect(x, "#8f5f36", 96, 62, 8, 38);
    rect(x, "#a86f3e", 96, 86, 110, 12);
    rect(x, "#7a4f2b", 100, 98, 4, 2);
    rect(x, "#7a4f2b", 198, 98, 4, 2);
    rect(x, "#ffffff", 104, 80, 100, 7);
    rect(x, "#c9ccd3", 104, 86, 100, 1);
    rect(x, "#c9ccd3", 105, 73, 24, 8);
    rect(x, "#ffffff", 106, 74, 22, 6);

    rect(x, "#a86f3e", 214, 80, 24, 20);
    rect(x, "#7a4f2b", 214, 89, 24, 1);
    rect(x, "#7a4f2b", 225, 84, 2, 2);
    const shake = o.ring ? (Math.floor(o.t * 30) % 2 ? 1 : -1) : 0;
    const cx = 226 + shake;
    disc(x, cx - 4, 69, 2, "#b8892a");
    disc(x, cx + 4, 69, 2, "#b8892a");
    disc(x, cx, 74, 5, "#d8343a");
    disc(x, cx, 74, 3, "#ffffff");
    rect(x, "#1b1b1f", cx, 72, 1, 3);
    rect(x, "#1b1b1f", cx, 74, 2, 1);
    rect(x, "#1b1b1f", cx - 3, 79, 1, 1);
    rect(x, "#1b1b1f", cx + 3, 79, 1, 1);

    rect(x, "#7a4f2b", 250, 28, 58, 72);
    rect(x, "#c48a55", 252, 30, 54, 68);
    rect(x, "#7a4f2b", 278, 30, 2, 68);
    if (o.closetOpen) {
      rect(x, "#4a3020", 280, 30, 26, 68);
      rect(x, "#8f5f36", 281, 36, 24, 1);
      rect(x, "#c48a55", 306, 28, 10, 72);
      rect(x, "#7a4f2b", 306, 28, 1, 72);
    } else {
      rect(x, "#7a4f2b", 284, 60, 2, 6);
    }
    rect(x, "#7a4f2b", 272, 60, 2, 6);
  }

  function sleeper(x, tt) {
    const [c, cx] = newCanvas(19, 32);
    drawSprite(cx, "player", 0, 0, 0, "stand");
    const breathe = Math.round(Math.sin(tt * 3) * 0.6);
    x.save();
    x.translate(128, 78 + breathe);
    x.rotate(-Math.PI / 2);
    x.drawImage(c, -10, -16);
    x.restore();
    rect(x, "#1f3a68", 130, 76 + breathe, 74, 12);
    rect(x, "#3f7fd0", 131, 77 + breathe, 72, 10);
    rect(x, "#8fd0f2", 131, 77 + breathe, 6, 10);
  }

  function street(x, scroll) {
    drawScene(x, scroll, 0, { drift: scroll * 0.02 });
  }

  function classroom(x, tt) {
    rect(x, "#e4dcc4", 0, 0, LW, 100);
    rect(x, "#cfc4a6", 0, 94, LW, 6);
    rect(x, "#c9a46f", 0, 100, LW, 32);
    for (let i = 0; i < LW; i += 20) rect(x, "#b08a55", i, 100, 1, 32);
    rect(x, "#8f5f36", 60, 10, 200, 56);
    rect(x, "#2f5d46", 63, 13, 194, 50);
    rect(x, "#3c7258", 63, 13, 194, 2);
    rect(x, "#8f5f36", 60, 66, 200, 3);
    rect(x, "#ffffff", 220, 66, 6, 2);
    rect(x, "#f4c64e", 230, 66, 5, 2);
    disc(x, 292, 24, 7, "#6b5a45");
    disc(x, 292, 24, 6, "#ffffff");
    rect(x, "#1b1b1f", 292, 20, 1, 5);
    rect(x, "#1b1b1f", 292, 24, 3, 1);
    rect(x, "#7a4f2b", 8, 16, 40, 44);
    rect(x, "#9fd3f2", 10, 18, 36, 40);
    rect(x, "#7a4f2b", 27, 18, 2, 40);
    disc(x, 38, 26, 3, "#ffe28a");

    const desks = [
      { x: 44, o: { top: { id: "polar", art: "polar", variant: 1 }, bottom: UNIFORM.bottom, shoes: UNIFORM.shoes } },
      { x: 118, me: true },
      { x: 192, o: { top: { id: "jacket", art: "jacket" }, bottom: UNIFORM.bottom, shoes: UNIFORM.shoes } },
      { x: 266, o: UNIFORM }
    ];
    desks.forEach((d) => {
      const hop = d.me && tt > 0.5 && tt < 1.1 ? Math.round(Math.abs(Math.sin((tt - 0.5) * Math.PI / 0.6)) * 6) : 0;
      const sway = d.me ? 0 : Math.round(Math.sin(tt * 2 + d.x) * 0.6);
      sprite(x, d.x + sway, 100 - hop, 0, "stand", d.me ? data.outfit || UNIFORM : d.o);
      rect(x, "#7a4f2b", d.x - 17, 88, 34, 3);
      rect(x, "#c48a55", d.x - 16, 87, 32, 2);
      rect(x, "#b07a4a", d.x - 14, 91, 28, 10);
      rect(x, "#7a4f2b", d.x - 14, 101, 2, 9);
      rect(x, "#7a4f2b", d.x + 12, 101, 2, 9);
    });
  }

  function confetti(n, y) {
    const cols = ["#ffe28a", "#9be37f", "#8fd0f2", "#ff7aa8", "#ffffff"];
    for (let i = 0; i < n; i++) {
      parts.push({ x: Math.random() * LW, y: (y || -10) - Math.random() * 40, vx: (Math.random() - 0.5) * 20, vy: 20 + Math.random() * 30, c: cols[i % cols.length], s: Math.random() < 0.5 ? 2 : 1, ph: Math.random() * 6 });
    }
  }

  function drawParts(x, dt) {
    parts.forEach((p) => {
      p.x += (p.vx + Math.sin(t * 4 + p.ph) * 10) * dt;
      p.y += p.vy * dt;
      rect(x, p.c, Math.round(p.x), Math.round(p.y), p.s, p.s);
    });
    parts = parts.filter((p) => p.y < LH + 4);
  }

  function hiText(text, cx, cy, size, fill, outline, align) {
    hx.font = `bold ${size}px Galmuri11`;
    hx.textAlign = align || "center";
    hx.textBaseline = "middle";
    if (outline) {
      hx.lineJoin = "round";
      hx.lineWidth = Math.max(4, size / 5);
      hx.strokeStyle = outline;
      hx.strokeText(text, cx, cy);
    }
    hx.fillStyle = fill;
    hx.fillText(text, cx, cy);
  }

  function bubble(text, cx, bottom, size) {
    const sz = size || 22;
    hx.font = `bold ${sz}px Galmuri11`;
    const w = Math.ceil(hx.measureText(text).width) + 30;
    const h = sz + 20;
    const left = Math.round(Math.min(HW - w - 6, Math.max(6, cx - w / 2)));
    const top = bottom - h - 12;
    hx.fillStyle = "#1b1b1f";
    hx.fillRect(left - 3, top - 3, w + 6, h + 6);
    hx.fillRect(cx - 9, top + h, 18, 6);
    hx.fillRect(cx - 3, top + h + 6, 6, 6);
    hx.fillStyle = "#ffffff";
    hx.fillRect(left, top, w, h);
    hx.fillRect(cx - 6, top + h, 12, 3);
    hiText(text, left + w / 2, top + h / 2 + 1, sz, "#1b1b1f");
  }

  function caption(s) {
    if (!s.caption) return;
    const shown = [...s.caption].slice(0, Math.floor(t * CPS)).join("");
    hx.fillStyle = "rgba(27,27,31,0.82)";
    hx.fillRect(0, HH - 72, HW, 72);
    hx.fillStyle = "#f4c64e";
    hx.fillRect(0, HH - 72, HW, 3);
    hiText(shown, HW / 2, HH - 35, 33, "#ffffff");
    if (shown.length >= [...s.caption].length && Math.floor(t * 3) % 2 === 0) {
      hx.fillStyle = "#f4c64e";
      hx.beginPath();
      hx.moveTo(HW - 42, HH - 30);
      hx.lineTo(HW - 24, HH - 30);
      hx.lineTo(HW - 33, HH - 20);
      hx.fill();
    }
  }

  const OPENING = [
    {
      dur: 3.6,
      caption: "등교 70초 전... 알람이 울린다!",
      sfx: { at: 0.9, name: "alarm" },
      draw(x, tt) {
        bedroom(x, { t: tt, ring: tt > 0.9 });
        sleeper(x, tt);
      },
      hi(tt) {
        if (tt < 0.9) {
          for (let i = 0; i < 3; i++) {
            const k = (tt * 0.8 + i / 3) % 1;
            hiText("Z", 390 + k * 60 + i * 6, 220 - k * 90, 20 + i * 6, "#ffffff", "#1f3a68");
          }
        } else {
          hiText("따르릉!", 678, 160 + Math.sin(tt * 30) * 3, 30, "#ff6b5b", "#1b1b1f");
        }
      }
    },
    {
      dur: 2.8,
      caption: "으악, 지각이다!!",
      sfx: { at: 0, name: "surprise" },
      shake: 0.35,
      draw(x, tt) {
        bedroom(x, { t: tt });
        rect(x, "#1f3a68", 140, 79, 64, 8);
        rect(x, "#3f7fd0", 141, 80, 62, 6);
        const hop = tt < 0.6 ? Math.round(Math.abs(Math.sin(tt * Math.PI / 0.6)) * 12) : 0;
        sprite(x, 160, 108 - hop, 0, tt < 0.6 ? "jump" : "hit");
      },
      hi(tt) {
        const s = tt < 0.25 ? 1 + (0.25 - tt) * 3 : 1;
        hiText("!", 480, 170, Math.round(54 * s), "#f4c64e", "#1b1b1f");
      }
    },
    {
      dur: 3.4,
      caption: "하필 오늘이 복장 점검 날이라니...",
      sfx: { at: 0.1, name: "notify" },
      draw(x, tt) {
        bedroom(x, { t: tt });
        rect(x, "rgba(27,27,31,0.6)", 0, 0, LW, LH);
        const buzz = tt < 0.6 ? (Math.floor(tt * 40) % 2 ? 1 : -1) : 0;
        rect(x, "#1b1b1f", 128 + buzz, 4, 64, 104);
        rect(x, "#555a63", 129 + buzz, 5, 62, 1);
        rect(x, "#e9f1f7", 132 + buzz, 12, 56, 88);
        rect(x, "#1b1b1f", 152 + buzz, 7, 16, 2);
        rect(x, "#3f7fd0", 132 + buzz, 12, 56, 12);
      },
      hi(tt) {
        const buzz = tt < 0.6 ? (Math.floor(tt * 40) % 2 ? 3 : -3) : 0;
        hiText("학교 알림", 480 + buzz, 54, 22, "#ffffff");
        if (tt > 0.3) {
          hx.fillStyle = "#ffffff";
          hx.fillRect(408 + buzz, 92, 144, 102);
          hx.fillStyle = "#c9ccd3";
          hx.fillRect(408 + buzz, 194, 144, 3);
          hiText("오늘 아침", 480 + buzz, 114, 22, "#1b1b1f");
          hiText("교문 복장", 480 + buzz, 143, 22, "#1b1b1f");
          hiText("집중 점검!", 480 + buzz, 172, 22, "#d8343a");
        }
      }
    },
    {
      dur: 3.6,
      caption: "앗! 옷이 전부 창밖으로 날아갔다!",
      sfx: { at: 0.2, name: "wind" },
      shake: 0.2,
      init() {
        this.flying = ["shirt", "pants", "sneakers", "polar", "jacket", "summer"].map((id, i) => ({ id, d: 0.3 + i * 0.22 }));
      },
      draw(x, tt) {
        bedroom(x, { t: tt, closetOpen: true, windowOpen: true });
        sprite(x, 176, 104, 0, tt > 0.4 ? "hit" : "stand", null, true);
        for (let i = 0; i < 6; i++) {
          const k = (tt * 1.6 + i / 6) % 1;
          rect(x, "rgba(255,255,255,0.7)", Math.round(300 - k * 260), 30 + i * 9, 10, 1);
        }
        this.flying.forEach((f) => {
          const k = (tt - f.d) / 1.1;
          if (k < 0 || k > 1) return;
          const it = ITEM_BY_ID[f.id];
          const px = 290 + (46 - 290) * k;
          const py = 56 + (36 - 56) * k - Math.sin(k * Math.PI) * 30;
          const spr = itemSprite(it.art, 0);
          x.save();
          x.translate(Math.round(px), Math.round(py));
          x.rotate(Math.round(k * 8) * (Math.PI / 4));
          x.globalAlpha = k > 0.85 ? (1 - k) / 0.15 : 1;
          x.drawImage(spr, -8, -8);
          x.restore();
        });
      }
    },
    {
      dur: 3.2,
      caption: "길에서 주워 입고 교문까지 달리자!",
      sfx: { at: 0.1, name: "go" },
      draw(x, tt) {
        street(x, tt * 340);
        sprite(x, PLAYER_X / PX + 10, LGROUND, tt, "run");
        ["shirt", "pants", "sneakers"].forEach((id, i) => {
          const gx = 560 + i * 150 - tt * 340;
          const bob = Math.round(Math.sin(tt * 5 + i));
          x.drawImage(itemSprite(ITEM_BY_ID[id].art, 0), Math.round(gx / PX), LGROUND - 16 - (i === 1 ? 20 : 0) + bob);
        });
      }
    }
  ];

  const ENDING = [
    {
      dur: 3.6,
      caption: "",
      say: { text: "단정하네! 통과~", pitch: 240, at: 0.3 },
      init() {
        confetti(60);
      },
      draw(x, tt) {
        drawScene(x, 0, 2, { drift: tt * 6 });
        x.drawImage(scene().gate, 77, LGROUND - 70);
        sundo(x, 137, LGROUND, 0, "stand");
        const hop = tt > 1.2 && tt < 1.8 ? Math.round(Math.abs(Math.sin((tt - 1.2) * Math.PI / 0.6)) * 10) : 0;
        sprite(x, 56, LGROUND - hop, 0, hop ? "jump" : "stand", data.outfit);
      },
      hi() {
        bubble("단정하네! 통과~", 411, 228);
      }
    },
    {
      dur: 3.4,
      caption: "딩동댕동~ 아슬아슬 세이프!",
      sfx: { at: 0.2, name: "bellGate" },
      draw(x, tt) {
        drawScene(x, 400 + tt * 40, 2, { drift: tt * 6 });
        sprite(x, 40 + tt * 70, LGROUND, tt * 0.7, "run", data.outfit);
      }
    },
    {
      dur: 3.6,
      caption: "오늘도 단정하게, 무사히 등교 완료!",
      sfx: { at: 0.5, name: "pass" },
      draw(x, tt) {
        classroom(x, tt);
      },
      hi() {
        hiText("오늘의 목표", 480, 80, 22, "#cfe8d6");
        hiText("단정한 교복 착용!", 480, 130, 33, "#f6efdc");
      }
    },
    {
      dur: 3.4,
      caption: "",
      sfx: { at: 0.1, name: "stage" },
      init() {
        confetti(40);
      },
      draw(x, tt) {
        drawScene(x, 0, 2, { drift: tt * 6 });
        rect(x, "rgba(27,27,31,0.55)", 0, 0, LW, LH);
        const bob = Math.round(Math.abs(Math.sin(tt * 3)) * 3);
        sprite(x, LW / 2, LGROUND - bob, 0, "stand", data.outfit, false, 2);
      },
      hi(tt) {
        const s = Math.min(1, tt / 0.3);
        hx.save();
        hx.translate(HW / 2, 62);
        hx.scale(s, s);
        hiText("등굣길 복장 점검", 0, 0, 55, "#9be37f", "#1d4d2b");
        hx.restore();
        if (tt > 0.5) hiText("등교 성공!", HW / 2, 128, 33, "#f4c64e", "#1b1b1f");
      }
    }
  ];

  function enter() {
    t = 0;
    parts = [];
    const s = shots[idx];
    s.fired = {};
    if (s.init) s.init();
    if (s.caption) setTimeout(() => shots && shots[idx] === s && Sound.say(s.caption, 420), 120);
  }

  function next() {
    idx++;
    if (idx >= shots.length) {
      const d = done;
      shots = null;
      if (d) d();
      return;
    }
    enter();
  }

  function render(dt) {
    const s = shots[idx];
    if (s.sfx && !s.fired.sfx && t >= s.sfx.at) {
      s.fired.sfx = true;
      Sound.play(s.sfx.name);
    }
    if (s.say && !s.fired.say && t >= s.say.at) {
      s.fired.say = true;
      Sound.say(s.say.text, s.say.pitch);
    }
    lx.imageSmoothingEnabled = false;
    lx.clearRect(0, 0, LW, LH);
    s.draw.call(s, lx, t);
    drawParts(lx, dt);
    let ox = 0;
    let oy = 0;
    if (s.shake && t < s.shake) {
      const k = 1 - t / s.shake;
      ox = Math.round((Math.random() * 2 - 1) * 4 * k) * PX;
      oy = Math.round((Math.random() * 2 - 1) * 3 * k) * PX;
    }
    hx.imageSmoothingEnabled = false;
    hx.fillStyle = "#1b1b1f";
    hx.fillRect(0, 0, HW, HH);
    hx.drawImage(lb, ox, oy, HW, HH);
    if (s.hi) s.hi.call(s, t);
    caption(s);
    if (t < 0.18) {
      hx.fillStyle = `rgba(27,27,31,${1 - t / 0.18})`;
      hx.fillRect(0, 0, HW, HH);
    }
  }

  return {
    get active() {
      return !!shots;
    },
    canvas: cv,
    OPENING,
    ENDING,
    start(list, d, onDone) {
      shots = list;
      idx = 0;
      data = d || {};
      done = onDone;
      enter();
      render(0);
    },
    update(dt) {
      if (!shots) return;
      t += dt;
      if (t >= shots[idx].dur) next();
      if (shots) render(dt);
    },
    tap() {
      if (!shots) return;
      const s = shots[idx];
      const typed = s.caption ? [...s.caption].length / CPS : 0;
      if (t < typed) t = typed;
      else next();
      if (shots) render(0);
    },
    skip() {
      if (!shots) return;
      const d = done;
      shots = null;
      if (d) d();
    }
  };
})();
