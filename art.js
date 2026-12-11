const PX = 3;
const LW = 320;
const LH = 132;
const LGROUND = 112;

const PAL = {
  k: "#1b1b1f", w: "#ffffff", l: "#c9ccd3", g: "#8a8f98", G: "#555a63",
  r: "#d8343a", R: "#8f1d22", p: "#ff7aa8", P: "#c4416f",
  b: "#3f7fd0", B: "#1f3a68", c: "#8fd0f2", C: "#5aa7d6", y: "#f4c64e", Y: "#b8892a",
  n: "#9a6236", N: "#5e3a1c", e: "#5cbf4f", E: "#2f7a33"
};

const POLAR_PALETTES = [
  { x: "#ffffff", X: "#c9ccd3" },
  { x: "#3a3d44", X: "#24262b" },
  { x: "#9ca1aa", X: "#6e737c" }
];

const ITEM_ART = {
  shirt: [
    "................",
    "................",
    "...kkkkkkkkkk...",
    "..kwwwkBBkwwwk..",
    ".kwwwwkBBkwwwwk.",
    "kwwwwwwkBwwwwwwk",
    "kwwkwwwkBwwwkwwk",
    ".kkkwwwBBwwwkkk.",
    "...kwwwkBwwwk...",
    "...kwwwwkwwwk...",
    "...kwwwwwwwwk...",
    "...kwwwwwwwwk...",
    "...klllllllllk..",
    "...kkkkkkkkkk...",
    "................",
    "................"
  ],
  polar: [
    "................",
    "......kkkk......",
    "......kxxk......",
    "...kkkkxxkkkk...",
    "..kxxxxxxxxxxk..",
    ".kxxxxxxxxxxxxk.",
    ".kxxkxxxxxxkxxk.",
    ".kxxkxxxxxxkxxk.",
    ".kxxkxxxxxxkxxk.",
    ".kxxkxxxxxxkxxk.",
    ".kXXkxxxxxxkXXk.",
    ".kkkkxxxxxxkkkk.",
    "....kxxxxxxk....",
    "....kXXXXXXk....",
    "....kkkkkkkk....",
    "................"
  ],
  jacket: [
    "................",
    "................",
    "...kkkk..kkkk...",
    "..kBBBBkkBBBBk..",
    ".kBBBBBBkBBBBBk.",
    ".kwBBkBBkBBkBwk.",
    ".kwBBkBBkBBkBwk.",
    ".kwBBkBBkBBkBwk.",
    ".kwBBkBBkBBkBwk.",
    ".kwBBkBBkBBkBwk.",
    ".kBBBkBBkBBkBBk.",
    ".kkkkkBBkBBkkkk.",
    "....kBBBkBBk....",
    "....kwwwkwwk....",
    "....kkkkkkkk....",
    "................"
  ],
  summer: [
    "................",
    "................",
    "...kkkkkkkkkk...",
    "..kcccwkkwccck..",
    ".kccccckkccccck.",
    "kcccccccwcccccck",
    "kcckcccckccckcck",
    ".kkkcccccccckkk.",
    "...kcccccccck...",
    "...kcccccccck...",
    "...kcccccccck...",
    "...kcccccccck...",
    "...kCCCCCCCCk...",
    "...kkkkkkkkkk...",
    "................",
    "................"
  ],
  crop: [
    "................",
    "................",
    "...kkkkkkkkkk...",
    "..kwwwkBBkwwwk..",
    ".kwwwwkBBkwwwwk.",
    "kwwwwwwkBwwwwwwk",
    "kwwkwwwkBwwwkwwk",
    ".kkkwwwBBwwwkkk.",
    "...kwkwkwkwkk...",
    "...k.k.k.k.k....",
    "................",
    "..r.r.r.r.r.r...",
    "................",
    "................",
    "................",
    "................"
  ],
  pants: [
    "................",
    "...kkkkkkkkkk...",
    "...kBBBBBBBBk...",
    "...kBBBBBBBBk...",
    "...kBBBkkBBBk...",
    "...kBBBkkBBBk...",
    "...kBBBkkBBBk...",
    "...kBBBkkBBBk...",
    "...kBBBkkBBBk...",
    "...kBBBkkBBBk...",
    "...kBBBkkBBBk...",
    "...kBBBkkBBBk...",
    "...kBBBkkBBBk...",
    "...kkkkkkkkkk...",
    "................",
    "................"
  ],
  shorts: [
    "................",
    "................",
    "................",
    "....kkkkkkkk....",
    "....kBBBBBBk....",
    "....kBBkkBBk....",
    "....kBkk.kBk....",
    "....kkk..kkk....",
    "................",
    "..r.r.r.r.r.r...",
    "................",
    "................",
    "................",
    "................",
    "................",
    "................"
  ],
  sneakers: [
    "................",
    "................",
    "................",
    "................",
    ".....kkkk.......",
    "....kbbbbk......",
    "....kbwbbk......",
    "....kbbwbkkk....",
    "...kbbbbwbbbkk..",
    "...kbbbbbbbbbbk.",
    "..kbbbbbbbbbbbbk",
    "..kwwwwwwwwwwwwk",
    "..kllllllllllllk",
    "...kkkkkkkkkkkk.",
    "................",
    "................"
  ],
  crocs: [
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
    "....kkk.........",
    "...kEk.kkkkk....",
    "...kEkkeeeeekk..",
    "...kkeeeEeeEeek.",
    "..keeeeeeeeeeeek",
    "..keEeeEeeEeeeek",
    "..keeeeeeeeeeeek",
    "..kwwwwwwwwwwwwk",
    "...kkkkkkkkkkkk.",
    "................"
  ],
  cap: [
    "................",
    "................",
    "................",
    "................",
    ".....kkkkkk.....",
    "....krrrrrrk....",
    "...krrrwwrrrk...",
    "...krrrrrrrrk...",
    "..krrrrrrrrrrk..",
    "..kRRRRRRRRRRkk.",
    "..kkkkkkkkkkRRRk",
    "............kkkk",
    "................",
    "................",
    "................",
    "................"
  ],
  slipper: [
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
    ".......kk.......",
    "......kbbk......",
    ".....kb..bk.....",
    "....kb....bkkk..",
    "..kkkkkkkkkkkkkk",
    "..kcccccccccccck",
    "..kbbbbbbbbbbbbk",
    "...kkkkkkkkkkkk.",
    "................"
  ],
  heel: [
    "................",
    "................",
    "................",
    "................",
    "..........kk....",
    ".........kppk...",
    "........kpppk...",
    "..kk...kppppk...",
    ".kppkkkpppppk...",
    ".kpppppppppPk...",
    ".kPPPPPPPPkPk...",
    "..kkkkkkkk.kPk..",
    "...........kPk..",
    "...........kkk..",
    "................",
    "................"
  ],
  boot: [
    ".....kkkkk......",
    ".....knnnk......",
    ".....knnnk......",
    ".....knnnk......",
    ".....knnnk......",
    ".....knnnk......",
    ".....knnnk......",
    ".....knnnk......",
    ".....knnnk......",
    ".....knnnkkk....",
    ".....knnnnnnkk..",
    ".....knnnnnnnnk.",
    ".....kNNNNNNNNk.",
    ".....kkkkkkkkkk.",
    "................",
    "................"
  ],
  sandal: [
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
    ".......kk.kk....",
    "......kyk.kyk...",
    ".....kyyk.kyyk..",
    "..kkkyykkkkyykk.",
    "..kyyyyyyyyyyyyk",
    "..kYYYYYYYYYYYYk",
    "...kkkkkkkkkkkk.",
    "................",
    "................"
  ]
};

const HEART_ART = [
  ".kk.kk.",
  "kwrkrrk",
  "krrrrrk",
  ".krrrk.",
  "..krk..",
  "...k..."
];

const DIGIT_ART = {
  "0": ["111", "101", "101", "101", "111"],
  "1": ["010", "110", "010", "010", "111"],
  "2": ["111", "001", "111", "100", "111"],
  "3": ["111", "001", "111", "001", "111"],
  "4": ["101", "101", "111", "001", "001"],
  "5": ["111", "100", "111", "001", "111"],
  "6": ["111", "100", "111", "101", "111"],
  "7": ["111", "001", "001", "001", "001"],
  "8": ["111", "101", "111", "101", "111"],
  "9": ["111", "101", "111", "001", "111"],
  "+": ["000", "010", "111", "010", "000"],
  "-": ["000", "000", "111", "000", "000"]
};

function newCanvas(w, h) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const x = c.getContext("2d");
  x.imageSmoothingEnabled = false;
  return [c, x];
}

function makeSprite(rows, over) {
  const pal = Object.assign({}, PAL, over || {});
  const w = Math.max(...rows.map((r) => r.length));
  const [c, x] = newCanvas(w, rows.length);
  rows.forEach((row, j) => {
    [...row].forEach((ch, i) => {
      if (!pal[ch]) return;
      x.fillStyle = pal[ch];
      x.fillRect(i, j, 1, 1);
    });
  });
  return c;
}

const spriteCache = new Map();
function cached(key, make) {
  if (!spriteCache.has(key)) spriteCache.set(key, make());
  return spriteCache.get(key);
}

function itemSprite(art, variant) {
  const over = art === "polar" ? POLAR_PALETTES[variant || 0] : null;
  return cached(`item-${art}-${over ? variant : 0}`, () => makeSprite(ITEM_ART[art], over));
}

function silhouette(src) {
  const [c, x] = newCanvas(src.width, src.height);
  x.drawImage(src, 0, 0);
  x.globalCompositeOperation = "source-in";
  x.fillStyle = "#555a63";
  x.fillRect(0, 0, c.width, c.height);
  return c;
}

function heartSprite(full) {
  return cached(full ? "heart" : "heart-empty", () => makeSprite(HEART_ART, full ? null : { r: "#8a8f98", w: "#c9ccd3" }));
}

function drawDigits(x, text, px, py, color, outline) {
  const glyphs = [...text].filter((ch) => DIGIT_ART[ch]);
  const width = glyphs.length * 4 - 1;
  let cx = Math.round(px - width / 2);
  const cy = Math.round(py);
  const pts = [];
  glyphs.forEach((ch) => {
    DIGIT_ART[ch].forEach((row, j) => [...row].forEach((v, i) => v === "1" && pts.push([cx + i, cy + j])));
    cx += 4;
  });
  x.fillStyle = outline;
  pts.forEach(([a, b]) => x.fillRect(a - 1, b - 1, 3, 3));
  x.fillStyle = color;
  pts.forEach(([a, b]) => x.fillRect(a, b, 1, 1));
}

function stickFrame(w, h, swing, state, o, outfit) {
  const [c, x] = newCanvas(w, h);
  const f = o.facing || 1;
  const cx = Math.floor(w / 2);
  const r = 4;
  const headY = r + 1;
  const neckY = headY + r + 1;
  const hipY = Math.round(h * 0.6);
  const L = h - 1 - hipY;
  const A = Math.round(h * 0.3);
  const shoulderY = neckY + 2;
  const color = o.color || PAL.k;

  const plot = (px, py, col, size) => {
    x.fillStyle = col || color;
    const s = size || 1;
    x.fillRect(Math.round(px - (s - 1) / 2), Math.round(py - (s - 1) / 2), s, s);
  };
  const line = (x0, y0, x1, y1, col, size) => {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) plot(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n, col, size);
  };
  const limbPts = (x0, y0, a, bend, len) => {
    const kx = x0 + Math.sin(a) * (len / 2) * f;
    const ky = y0 + Math.cos(a) * (len / 2);
    const ex = kx + Math.sin(a - bend) * (len / 2) * f;
    const ey = ky + Math.cos(a - bend) * (len / 2);
    return { x0, y0, kx, ky, ex, ey, mx: (x0 + kx) / 2, my: (y0 + ky) / 2 };
  };

  let legs;
  let arms;
  if (state === "jump") {
    legs = [limbPts(cx, hipY, 0.9, 1.6, L), limbPts(cx, hipY, -0.3, 0.9, L)];
    arms = [limbPts(cx, shoulderY, 2.5, 0.3, A), limbPts(cx, shoulderY, -2.4, -0.3, A)];
  } else if (state === "stand") {
    legs = [limbPts(cx, hipY, 0.18, 0, L), limbPts(cx, hipY, -0.18, 0, L)];
    arms = [limbPts(cx, shoulderY, 0.38, 0, A), limbPts(cx, shoulderY, -0.38, 0, A)];
  } else {
    const s = state === "hit" ? 0.9 : swing;
    legs = [limbPts(cx, hipY, s, s < 0 ? 1.0 : 0.2, L), limbPts(cx, hipY, -s, -s < 0 ? 1.0 : 0.2, L)];
    arms = [limbPts(cx, shoulderY, -s * 0.9, -0.7, A), limbPts(cx, shoulderY, s * 0.9, -0.7, A)];
  }
  const drawLimb = (p, col, size, upto) => {
    const t = upto === undefined ? 1 : upto;
    if (t <= 0.5) {
      const k = t / 0.5;
      line(p.x0, p.y0, p.x0 + (p.kx - p.x0) * k, p.y0 + (p.ky - p.y0) * k, col, size);
    } else {
      line(p.x0, p.y0, p.kx, p.ky, col, size);
      const k = (t - 0.5) / 0.5;
      line(p.kx, p.ky, p.kx + (p.ex - p.kx) * k, p.ky + (p.ey - p.ky) * k, col, size);
    }
  };

  for (let j = -r - 1; j <= r + 1; j++) {
    for (let i = -r - 1; i <= r + 1; i++) {
      const d = Math.hypot(i, j);
      if (d <= r + 0.5) plot(cx + i, headY + j, d > r - 0.6 ? color : o.face || PAL.w);
    }
  }
  line(cx, neckY, cx, hipY);
  legs.forEach((p) => drawLimb(p));
  arms.forEach((p) => drawLimb(p));

  if (outfit) drawOutfit(x, { cx, headY, r, neckY, shoulderY, hipY, legs, arms, h }, outfit, drawLimb, line);

  if (o.armband) {
    x.fillStyle = PAL.r;
    x.fillRect(Math.round(arms[1].mx) - 1, Math.round(arms[1].my) - 1, 3, 2);
  }
  return c;
}

const OUTFIT_LOOK = {
  shirt: { body: "#ffffff", sleeve: 0.7, tie: "#1f3a68" },
  polar: { sleeve: 0.95, neck: true },
  jacket: { body: "#1f3a68", sleeve: 0.95, stripe: "#ffffff" },
  summer: { body: "#8fd0f2", sleeve: 0.45 },
  crop: { body: "#ffffff", sleeve: 0.7, tie: "#1f3a68", crop: true },
  pants: { body: "#1f3a68", reach: 0.92 },
  shorts: { body: "#1f3a68", reach: 0.3 },
  sneakers: { body: "#3f7fd0", sole: "#ffffff" },
  crocs: { body: "#5cbf4f", sole: "#2f7a33" },
  slipper: { body: "#8fd0f2", sole: "#3f7fd0", flat: true },
  heel: { body: "#ff7aa8", sole: "#c4416f", heel: true },
  boot: { body: "#9a6236", sole: "#5e3a1c", tall: true },
  sandal: { body: "#f4c64e", sole: "#b8892a", flat: true },
  cap: { body: "#d8343a" }
};

function drawOutfit(x, g, outfit, drawLimb, line) {
  const k = PAL.k;
  const top = outfit.top && OUTFIT_LOOK[outfit.top.art];
  const bottom = outfit.bottom && OUTFIT_LOOK[outfit.bottom.art];
  const shoes = outfit.shoes && OUTFIT_LOOK[outfit.shoes.art];
  const hat = outfit.hat && OUTFIT_LOOK[outfit.hat.art];

  if (bottom) {
    g.legs.forEach((p) => drawLimb(p, k, 3, bottom.reach));
    g.legs.forEach((p) => drawLimb(p, bottom.body, 1, bottom.reach));
    x.fillStyle = k;
    x.fillRect(g.cx - 3, g.hipY - 1, 7, 3);
    x.fillStyle = bottom.body;
    x.fillRect(g.cx - 2, g.hipY, 5, 1);
  }

  if (shoes) {
    g.legs.forEach((p) => {
      const fx = Math.round(p.ex);
      const fy = Math.round(p.ey);
      if (shoes.tall) {
        x.fillStyle = k;
        x.fillRect(fx - 2, fy - 6, 4, 7);
        x.fillStyle = shoes.body;
        x.fillRect(fx - 1, fy - 5, 2, 5);
        return;
      }
      x.fillStyle = k;
      x.fillRect(fx - 2, fy - 2, 5, 3);
      x.fillStyle = shoes.flat ? shoes.sole : shoes.body;
      x.fillRect(fx - 1, fy - 1, 3, 1);
      if (!shoes.flat) {
        x.fillStyle = shoes.sole;
        x.fillRect(fx - 1, fy, 3, 1);
      }
      if (shoes.heel) {
        x.fillStyle = k;
        x.fillRect(fx - 2, fy + 1, 1, 1);
      }
    });
  }

  if (top) {
    const body = top.body || (outfit.top.variant !== undefined ? POLAR_PALETTES[outfit.top.variant].x : "#ffffff");
    const bottomY = top.crop ? g.hipY - 4 : g.hipY;
    g.arms.forEach((p) => drawLimb(p, k, 3, top.sleeve));
    x.fillStyle = k;
    x.fillRect(g.cx - 3, g.shoulderY - 2, 7, bottomY - g.shoulderY + 3);
    x.fillStyle = body;
    x.fillRect(g.cx - 2, g.shoulderY - 1, 5, bottomY - g.shoulderY + 1);
    g.arms.forEach((p) => drawLimb(p, body, 1, top.sleeve));
    if (top.tie) {
      x.fillStyle = top.tie;
      x.fillRect(g.cx, g.shoulderY - 1, 1, 4);
    }
    if (top.stripe) {
      x.fillStyle = top.stripe;
      x.fillRect(g.cx, g.shoulderY - 1, 1, bottomY - g.shoulderY + 1);
    }
    if (top.neck) {
      x.fillStyle = k;
      x.fillRect(g.cx - 2, g.neckY - 1, 5, 3);
      x.fillStyle = body;
      x.fillRect(g.cx - 1, g.neckY - 1, 3, 2);
    }
    if (top.crop) {
      x.fillStyle = PAL.r;
      for (let i = -3; i <= 3; i += 2) x.fillRect(g.cx + i, bottomY + 2, 1, 1);
    }
  }

  if (hat) {
    const hy = g.headY - g.r;
    x.fillStyle = k;
    x.fillRect(g.cx - 4, hy - 2, 9, 4);
    x.fillRect(g.cx + 3, hy + 1, 5, 2);
    x.fillStyle = hat.body;
    x.fillRect(g.cx - 3, hy - 1, 7, 2);
    x.fillRect(g.cx + 4, hy + 1, 3, 1);
  }
}

const RUN_FRAMES = 6;
function stickSprite(key, w, h, t, state, o, outfit) {
  let id = state;
  let swing = 0;
  if (state === "run") {
    const i = Math.floor(t * 13) % RUN_FRAMES;
    id = `run${i}`;
    swing = Math.sin((i / RUN_FRAMES) * Math.PI * 2) * 0.7;
  }
  const oid = outfit ? ["hat", "top", "bottom", "shoes"].map((s) => (outfit[s] ? `${outfit[s].art}${outfit[s].variant ?? ""}` : "-")).join(",") : "";
  return cached(`stick-${key}-${w}x${h}-${id}-${oid}`, () => stickFrame(w, h, swing, state, o, outfit));
}
