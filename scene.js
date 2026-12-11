function rng(seed) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function disc(x, cx, cy, r, col) {
  x.fillStyle = col;
  for (let j = -r; j <= r; j++) {
    const half = Math.floor(Math.sqrt(r * r - j * j) + 0.3);
    x.fillRect(Math.round(cx - half), Math.round(cy + j), half * 2 + 1, 1);
  }
}

function buildSky() {
  const [c, x] = newCanvas(1, LGROUND);
  const bands = ["#5f9bd6", "#71a8dd", "#86b6e3", "#9cc5ea", "#b5d5ef", "#cde3f4"];
  const bh = LGROUND / bands.length;
  for (let j = 0; j < LGROUND; j++) {
    const i = Math.min(bands.length - 1, Math.floor(j / bh));
    x.fillStyle = bands[i];
    x.fillRect(0, j, 1, 1);
  }
  const [wide, wx] = newCanvas(LW, LGROUND);
  wx.drawImage(c, 0, 0, LW, LGROUND);
  for (let i = 1; i < bands.length; i++) {
    const y = Math.floor(i * bh);
    wx.fillStyle = bands[i];
    for (let px = 0; px < LW; px += 2) wx.fillRect(px + ((y >> 0) % 2), y - 1, 1, 1);
    wx.fillStyle = bands[i - 1];
    for (let px = 1; px < LW; px += 2) wx.fillRect(px - ((y >> 0) % 2), y, 1, 1);
  }
  return wide;
}

function buildClouds() {
  const W = 640;
  const [c, x] = newCanvas(W, 60);
  const rand = rng(7);
  for (let n = 0; n < 6; n++) {
    const cx = 40 + n * 105 + rand() * 30;
    const cy = 18 + rand() * 18;
    const parts = 4 + Math.floor(rand() * 3);
    const blobs = [];
    for (let i = 0; i < parts; i++) blobs.push([cx + (i - parts / 2) * 7 + rand() * 4, cy - rand() * 5, 5 + Math.floor(rand() * 4)]);
    blobs.forEach(([bx, by, br]) => disc(x, bx, by + 2, br, "#d7e5f1"));
    blobs.forEach(([bx, by, br]) => disc(x, bx, by, br, "#ffffff"));
    x.fillStyle = "#d7e5f1";
    x.fillRect(Math.round(cx - parts * 4), Math.round(cy + 4), parts * 8, 2);
  }
  return c;
}

function buildMountains(seed, base, amp, col, top) {
  const W = 640;
  const [c, x] = newCanvas(W, LGROUND);
  const rand = rng(seed);
  const p1 = rand() * 6;
  const p2 = rand() * 6;
  for (let i = 0; i < W; i += 2) {
    const t = (i / W) * Math.PI * 2;
    const h = base + amp * (0.55 * Math.sin(t * 2 + p1) + 0.3 * Math.sin(t * 5 + p2) + 0.15 * Math.sin(t * 11));
    const y = Math.round(LGROUND - h);
    x.fillStyle = col;
    x.fillRect(i, y, 2, LGROUND - y);
    x.fillStyle = top;
    x.fillRect(i, y, 2, 1);
  }
  return c;
}

function tree(x, cx, by, r, cols) {
  x.fillStyle = "#5b3b25";
  x.fillRect(cx - 1, by - r, 3, r);
  disc(x, cx, by - r - 2, r, cols[0]);
  disc(x, cx - 2, by - r - 4, r - 2, cols[1]);
  disc(x, cx - 3, by - r - 5, Math.max(1, r - 5), cols[2]);
}

function buildSchool() {
  const W = 480;
  const [c, x] = newCanvas(W, LGROUND);
  const base = LGROUND - 10;
  const bx = 150;
  const bw = 170;
  const bh = 50;
  const top = base - bh;

  x.fillStyle = "#6b5a45";
  x.fillRect(bx - 1, top - 1, bw + 2, bh + 1);
  x.fillStyle = "#eee3c9";
  x.fillRect(bx, top, bw, bh);
  x.fillStyle = "#d8caa8";
  x.fillRect(bx, base - 4, bw, 4);
  x.fillStyle = "#7a8796";
  x.fillRect(bx - 3, top - 4, bw + 6, 4);
  x.fillStyle = "#5c6875";
  x.fillRect(bx - 3, top - 1, bw + 6, 1);

  const win = (wx, wy) => {
    x.fillStyle = "#5e7f99";
    x.fillRect(wx, wy, 8, 7);
    x.fillStyle = "#86b7da";
    x.fillRect(wx + 1, wy + 1, 6, 5);
    x.fillStyle = "#c2e2f5";
    x.fillRect(wx + 1, wy + 1, 2, 2);
    x.fillStyle = "#5e7f99";
    x.fillRect(wx + 4, wy + 1, 1, 5);
  };
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 14; col++) {
      const wx = bx + 6 + col * 12;
      if (wx > bx + 72 && wx < bx + 92) continue;
      win(wx, top + 5 + row * 11);
    }
  }

  const tx = bx + bw / 2 - 12;
  x.fillStyle = "#6b5a45";
  x.fillRect(tx - 1, top - 19, 26, 19);
  x.fillStyle = "#f3ead4";
  x.fillRect(tx, top - 18, 24, 18 + bh);
  x.fillStyle = "#7a8796";
  x.fillRect(tx - 2, top - 22, 28, 4);
  disc(x, tx + 12, top - 9, 5, "#6b5a45");
  disc(x, tx + 12, top - 9, 4, "#ffffff");
  x.fillStyle = "#1b1b1f";
  x.fillRect(tx + 12, top - 12, 1, 4);
  x.fillRect(tx + 12, top - 9, 3, 1);
  win(tx + 3, top + 5);
  win(tx + 13, top + 5);
  win(tx + 3, top + 16);
  win(tx + 13, top + 16);
  x.fillStyle = "#4a3b2c";
  x.fillRect(tx + 6, base - 14, 12, 14);
  x.fillStyle = "#86b7da";
  x.fillRect(tx + 7, base - 13, 4, 12);
  x.fillRect(tx + 13, base - 13, 4, 12);

  x.fillStyle = "#1b1b1f";
  x.fillRect(tx + 30, top - 44, 1, 26);
  x.fillStyle = "#f4c64e";
  x.fillRect(tx + 30, top - 45, 1, 1);
  x.drawImage(
    makeSprite(
      [
        "wwwwwwwwwwwwwww",
        "wkwwwwwwwwwwwkw",
        "wwkwwwrrrwwwkww",
        "wwwwwrrrrrwwwww",
        "wwwwrrrrbbwwwww",
        "wwwwrrbbbbwwwww",
        "wwwwwbbbbbwwwww",
        "wwkwwwbbbwwwkww",
        "wkwwwwwwwwwwwkw",
        "wwwwwwwwwwwwwww"
      ],
      { r: "#cd2e3a", b: "#0047a0" }
    ),
    tx + 31,
    top - 44
  );

  const pink = ["#e98fb0", "#f6b8cc", "#fde1ea"];
  const green = ["#2f6f3d", "#3f8f4f", "#6cbf63"];
  tree(x, 30, base, 11, pink);
  tree(x, 70, base, 9, green);
  tree(x, 108, base, 12, pink);
  tree(x, 136, base, 8, green);
  tree(x, 338, base, 9, green);
  tree(x, 370, base, 12, pink);
  tree(x, 410, base, 9, green);
  tree(x, 448, base, 11, pink);
  return c;
}

function buildBushes() {
  const W = 320;
  const [c, x] = newCanvas(W, LGROUND);
  const rand = rng(21);
  const y0 = LGROUND - 7;
  for (let i = -6; i < W + 6; i += 9) {
    const r = 5 + Math.floor(rand() * 3);
    disc(x, i, y0, r, "#2f6f3d");
  }
  for (let i = -6; i < W + 6; i += 9) disc(x, i + 2, y0 - 2, 3, "#3f8f4f");
  for (let i = -6; i < W + 6; i += 18) disc(x, i + 1, y0 - 3, 1, "#6cbf63");
  x.fillStyle = "#2f6f3d";
  x.fillRect(0, y0, W, LGROUND - y0);
  return c;
}

function buildWall() {
  const W = 96;
  const [c, x] = newCanvas(W, LGROUND);
  const y0 = LGROUND - 5;
  x.fillStyle = "#3b3f46";
  x.fillRect(0, y0 - 11, W, 1);
  for (let i = 1; i < W; i += 3) x.fillRect(i, y0 - 11, 1, 11);
  x.fillStyle = "#b8b0a0";
  x.fillRect(0, y0, W, 5);
  x.fillStyle = "#d9d2c2";
  x.fillRect(0, y0, W, 1);
  [8, 56].forEach((px) => {
    x.fillStyle = "#6b6356";
    x.fillRect(px - 1, y0 - 16, 9, 21);
    x.fillStyle = "#ddd5c4";
    x.fillRect(px, y0 - 15, 7, 20);
    x.fillStyle = "#c2b9a6";
    x.fillRect(px + 5, y0 - 15, 2, 20);
    x.fillStyle = "#6b6356";
    x.fillRect(px - 2, y0 - 18, 11, 3);
  });
  x.fillStyle = "#2b2e33";
  x.fillRect(34, y0 - 40, 2, 40);
  x.fillRect(31, y0 - 42, 8, 3);
  x.fillStyle = "#fff3c4";
  x.fillRect(32, y0 - 47, 6, 5);
  x.fillStyle = "#2b2e33";
  x.fillRect(31, y0 - 48, 8, 1);
  return c;
}

function buildGround() {
  const W = 32;
  const [c, x] = newCanvas(W, LH - LGROUND);
  const h = LH - LGROUND;
  x.fillStyle = "#b9b5ad";
  x.fillRect(0, 0, W, h);
  x.fillStyle = "#e3ded4";
  x.fillRect(0, 0, W, 2);
  x.fillStyle = "#7a756d";
  x.fillRect(0, 2, W, 1);
  x.fillStyle = "#9c978e";
  x.fillRect(0, 10, W, 1);
  x.fillRect(15, 3, 1, 7);
  x.fillRect(7, 11, 1, h - 11);
  x.fillRect(23, 11, 1, h - 11);
  x.fillStyle = "#cdc9c1";
  x.fillRect(1, 4, 3, 1);
  x.fillRect(17, 12, 3, 1);
  return c;
}

function buildHouses() {
  const W = 480;
  const [c, x] = newCanvas(W, LGROUND);
  const rand = rng(31);
  const base = LGROUND - 8;
  const walls = ["#e8d9c0", "#d9c3a5", "#c9d6df", "#e6cfc4", "#d6dcc4"];
  const roofs = [["#b5473a", "#8f342a"], ["#4a6c8f", "#36516d"], ["#6f8a4a", "#52683a"], ["#8a5a3a", "#6a432a"]];
  let px = 4;
  while (px < W - 40) {
    const villa = rand() < 0.3;
    const w = villa ? 58 + Math.floor(rand() * 10) : 40 + Math.floor(rand() * 18);
    const h = villa ? 52 + Math.floor(rand() * 8) : 26 + Math.floor(rand() * 10);
    const top = base - h;
    const wall = walls[Math.floor(rand() * walls.length)];
    x.fillStyle = "#5e4b3a";
    x.fillRect(px - 1, top - 1, w + 2, h + 1);
    x.fillStyle = wall;
    x.fillRect(px, top, w, h);
    x.fillStyle = "rgba(0,0,0,0.08)";
    x.fillRect(px + w - 4, top, 4, h);
    if (villa) {
      x.fillStyle = "#7a8796";
      x.fillRect(px - 2, top - 3, w + 4, 3);
      for (let fl = 0; fl < 4; fl++) {
        const wy = top + 4 + fl * 12;
        for (let i = 0; i < 3; i++) {
          const wx = px + 5 + i * Math.floor((w - 10) / 3);
          x.fillStyle = "#5e7f99";
          x.fillRect(wx, wy, 10, 7);
          x.fillStyle = "#9cc8e6";
          x.fillRect(wx + 1, wy + 1, 8, 5);
          x.fillStyle = "#3b3f46";
          x.fillRect(wx - 1, wy + 7, 12, 1);
          for (let b = 0; b < 12; b += 2) x.fillRect(wx - 1 + b, wy + 4, 1, 3);
        }
      }
    } else {
      const [rc, rd] = roofs[Math.floor(rand() * roofs.length)];
      const rh = 9;
      for (let j = 0; j < rh; j++) {
        const inset = (rh - j) * 2;
        x.fillStyle = j % 3 === 2 ? rd : rc;
        x.fillRect(px - 3 + inset, top - rh + j, w + 6 - inset * 2, 1);
      }
      x.fillStyle = rd;
      x.fillRect(px - 3, top - 1, w + 6, 1);
      const winX = px + 5;
      x.fillStyle = "#5e7f99";
      x.fillRect(winX, top + 6, 12, 9);
      x.fillStyle = "#9cc8e6";
      x.fillRect(winX + 1, top + 7, 10, 7);
      x.fillStyle = "#5e7f99";
      x.fillRect(winX + 6, top + 7, 1, 7);
      x.fillStyle = "#6b4a33";
      x.fillRect(px + w - 16, base - 16, 9, 16);
      x.fillStyle = "#c9a64a";
      x.fillRect(px + w - 9, base - 9, 1, 1);
      x.fillStyle = "#b9bec4";
      x.fillRect(px + 20, top + 8, 7, 5);
      x.fillStyle = "#8a8f98";
      x.fillRect(px + 21, top + 9, 5, 1);
      x.fillRect(px + 21, top + 11, 5, 1);
    }
    px += w + 6 + Math.floor(rand() * 8);
  }
  return c;
}

function buildAlleyNear() {
  const W = 128;
  const [c, x] = newCanvas(W, LGROUND);
  const y0 = LGROUND - 12;
  for (let i = 0; i < W; i++) {
    const t = i / W;
    const sag = Math.round(Math.sin(t * Math.PI) * 8);
    x.fillStyle = "#2b2e33";
    x.fillRect((i + 20) % W, LGROUND - 66 + sag, 1, 1);
    x.fillRect((i + 20) % W, LGROUND - 61 + sag, 1, 1);
  }
  x.fillStyle = "#b0573d";
  x.fillRect(0, y0, W, 12);
  x.fillStyle = "#8d4430";
  for (let row = 0; row < 4; row++) {
    x.fillRect(0, y0 + 3 * row + 2, W, 1);
    for (let i = (row % 2) * 4; i < W; i += 8) x.fillRect(i, y0 + 3 * row, 1, 2);
  }
  x.fillStyle = "#cfc8b8";
  x.fillRect(0, y0 - 2, W, 2);
  x.fillStyle = "#6b5a45";
  x.fillRect(19, LGROUND - 72, 3, 72);
  x.fillStyle = "#4e4134";
  x.fillRect(21, LGROUND - 72, 1, 72);
  x.fillStyle = "#3b3f46";
  x.fillRect(13, LGROUND - 68, 15, 2);
  x.fillStyle = "#8a8f98";
  x.fillRect(24, LGROUND - 56, 5, 6);
  x.fillStyle = "#3f8f4f";
  disc(x, 80, y0 - 4, 4, "#2f6f3d");
  disc(x, 79, y0 - 5, 2, "#5cbf4f");
  x.fillStyle = "#c06a3a";
  x.fillRect(76, y0 - 2, 8, 4);
  return c;
}

function buildShops() {
  const W = 480;
  const [c, x] = newCanvas(W, LGROUND);
  const rand = rng(47);
  const base = LGROUND - 8;
  const walls = ["#d8d2c8", "#c4b59f", "#b9c4cc", "#e2d5bf", "#cfc0d6"];
  const awnings = [["#d8343a", "#ffffff"], ["#2f7a33", "#ffffff"], ["#3f7fd0", "#ffffff"], ["#f4c64e", "#ffffff"], ["#e8833a", "#ffffff"]];
  const signs = ["#1f3a68", "#d8343a", "#2f7a33", "#1b1b1f", "#e8833a"];
  let px = 2;
  while (px < W - 50) {
    const w = 52 + Math.floor(rand() * 20);
    const floors = 2 + Math.floor(rand() * 2);
    const h = 22 + floors * 14;
    const top = base - h;
    x.fillStyle = "#5e4b3a";
    x.fillRect(px - 1, top - 1, w + 2, h + 1);
    x.fillStyle = walls[Math.floor(rand() * walls.length)];
    x.fillRect(px, top, w, h);
    x.fillStyle = "#7a8796";
    x.fillRect(px - 1, top - 3, w + 2, 3);
    for (let fl = 0; fl < floors; fl++) {
      const wy = top + 5 + fl * 14;
      for (let wx = px + 5; wx < px + w - 10; wx += 13) {
        x.fillStyle = "#5e7f99";
        x.fillRect(wx, wy, 9, 8);
        x.fillStyle = "#9cc8e6";
        x.fillRect(wx + 1, wy + 1, 7, 6);
        x.fillStyle = "#d7ecf8";
        x.fillRect(wx + 1, wy + 1, 2, 2);
      }
    }
    const sy = base - 22;
    x.fillStyle = signs[Math.floor(rand() * signs.length)];
    x.fillRect(px + 3, sy - 6, w - 6, 6);
    x.fillStyle = "rgba(255,255,255,0.75)";
    for (let i = px + 7; i < px + w - 10; i += 5) x.fillRect(i, sy - 4, 3, 2);
    const [a1, a2] = awnings[Math.floor(rand() * awnings.length)];
    for (let i = 0; i < w + 2; i++) {
      x.fillStyle = Math.floor(i / 4) % 2 ? a2 : a1;
      x.fillRect(px - 1 + i, sy, 1, 4);
    }
    x.fillStyle = a1;
    for (let i = 0; i < w + 2; i += 4) x.fillRect(px - 1 + i, sy + 4, 2, 1);
    x.fillStyle = "#3b3f46";
    x.fillRect(px + 3, base - 16, w - 6, 16);
    x.fillStyle = "#a9d4ee";
    x.fillRect(px + 4, base - 15, w - 20, 15);
    x.fillStyle = "#d7ecf8";
    x.fillRect(px + 6, base - 13, 3, 6);
    x.fillStyle = "#6b4a33";
    x.fillRect(px + w - 15, base - 15, 10, 15);
    x.fillStyle = "#a9d4ee";
    x.fillRect(px + w - 13, base - 13, 6, 6);
    px += w + 3;
  }
  return c;
}

function buildStreetNear() {
  const W = 160;
  const [c, x] = newCanvas(W, LGROUND);
  const y0 = LGROUND;
  x.fillStyle = "#5b3b25";
  x.fillRect(40, y0 - 22, 3, 22);
  disc(x, 41, y0 - 30, 10, "#2f6f3d");
  disc(x, 39, y0 - 32, 7, "#3f8f4f");
  disc(x, 37, y0 - 34, 3, "#6cbf63");
  x.fillStyle = "#8a8f98";
  x.fillRect(33, y0 - 3, 17, 3);
  x.fillStyle = "#2b2e33";
  x.fillRect(118, y0 - 44, 2, 44);
  x.fillRect(115, y0 - 46, 8, 3);
  x.fillStyle = "#fff3c4";
  x.fillRect(116, y0 - 51, 6, 5);
  x.fillStyle = "#2b2e33";
  x.fillRect(115, y0 - 52, 8, 1);
  x.fillStyle = "#3f7fd0";
  x.fillRect(86, y0 - 18, 2, 18);
  x.fillStyle = "#1f3a68";
  x.fillRect(82, y0 - 24, 10, 7);
  x.fillStyle = "#ffffff";
  x.fillRect(84, y0 - 22, 6, 1);
  x.fillRect(84, y0 - 20, 4, 1);
  return c;
}

function buildGate() {
  const [c, x] = newCanvas(96, 70);
  const b = 70;
  const pillar = (px) => {
    x.fillStyle = "#6b6356";
    x.fillRect(px - 1, b - 58, 18, 58);
    x.fillStyle = "#ddd5c4";
    x.fillRect(px, b - 57, 16, 57);
    x.fillStyle = "#c2b9a6";
    x.fillRect(px + 12, b - 57, 4, 57);
    for (let j = b - 50; j < b; j += 8) {
      x.fillStyle = "#cbc2af";
      x.fillRect(px, j, 12, 1);
    }
    x.fillStyle = "#6b6356";
    x.fillRect(px - 3, b - 62, 22, 5);
    x.fillStyle = "#8a8174";
    x.fillRect(px - 3, b - 62, 22, 1);
  };
  pillar(4);
  pillar(76);
  x.fillStyle = "#3b3f46";
  x.fillRect(6, b - 44, 12, 22);
  x.fillStyle = "#c9a64a";
  x.fillRect(7, b - 43, 10, 20);
  x.fillStyle = "#3b3f46";
  for (let j = b - 40; j < b - 25; j += 4) x.fillRect(9, j, 6, 1);
  x.fillStyle = "#2b2e33";
  [[22, 30], [64, 72]].forEach(([a, z]) => {
    x.fillRect(a, b - 34, z - a, 2);
    x.fillRect(a, b - 2, z - a, 2);
    for (let i = a; i < z; i += 2) x.fillRect(i, b - 34, 1, 34);
  });
  x.fillStyle = "#fff3c4";
  x.fillRect(9, b - 69, 6, 6);
  x.fillRect(81, b - 69, 6, 6);
  x.fillStyle = "#2b2e33";
  x.fillRect(8, b - 70, 8, 1);
  x.fillRect(80, b - 70, 8, 1);
  return c;
}

let SCENE = null;
function scene() {
  if (SCENE) return SCENE;
  SCENE = {
    sky: buildSky(),
    clouds: buildClouds(),
    shared: [
      { c: buildMountains(3, 44, 12, "#93abc4", "#b3c7da"), speed: 0.1 },
      { c: buildMountains(11, 30, 10, "#6f9488", "#8db0a3"), speed: 0.16 }
    ],
    stages: [
      [{ c: buildHouses(), speed: 0.3 }, { c: buildAlleyNear(), speed: 0.8 }],
      [{ c: buildShops(), speed: 0.3 }, { c: buildStreetNear(), speed: 0.8 }],
      [{ c: buildSchool(), speed: 0.3 }, { c: buildBushes(), speed: 0.5 }, { c: buildWall(), speed: 0.8 }]
    ],
    ground: buildGround(),
    gate: buildGate()
  };
  return SCENE;
}

function tileLayer(x, L, scroll, y) {
  const w = L.c.width;
  const off = ((Math.floor((scroll * L.speed) / PX) % w) + w) % w;
  for (let px = -off; px < LW; px += w) x.drawImage(L.c, px, y);
}

function drawScene(x, scroll, stage, opts) {
  const s = scene();
  const o = opts || {};
  const y = o.oy || 0;
  x.drawImage(s.sky, 0, y);
  tileLayer(x, { c: s.clouds, speed: 0.06 }, scroll + (o.drift || 0), y);
  s.shared.forEach((L) => tileLayer(x, L, scroll, y));
  const fade = o.fadeFrom !== undefined && o.fadeT < 1;
  if (fade) {
    x.globalAlpha = 1 - o.fadeT;
    s.stages[o.fadeFrom].forEach((L) => tileLayer(x, L, scroll, y));
    x.globalAlpha = o.fadeT;
  }
  s.stages[stage].forEach((L) => tileLayer(x, L, scroll, y));
  x.globalAlpha = 1;
  tileLayer(x, { c: s.ground, speed: 1 }, scroll, y + LGROUND);
}
