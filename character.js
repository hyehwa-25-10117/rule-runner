const SPRITES = {
  player: {
    width: 57,
    height: 96,
    run: [],
    jump: "",
    hit: "",
    stand: "",
    outfit: {},
    stick: { color: "#1b1b1f", facing: 1 }
  },
  sundo: {
    width: 60,
    height: 99,
    run: [],
    jump: "",
    hit: "",
    stand: "",
    outfit: {},
    stick: { color: "#1f3a68", facing: -1, armband: true }
  }
};

function loadSprites() {
  const load = (src) => {
    if (!src) return null;
    const img = new Image();
    img.src = src;
    return img;
  };
  Object.values(SPRITES).forEach((s) => {
    s.img = {
      run: s.run.map(load),
      jump: load(s.jump),
      hit: load(s.hit),
      stand: load(s.stand),
      outfit: Object.fromEntries(Object.entries(s.outfit).map(([k, v]) => [k, load(v)]))
    };
  });
}

function spriteReady(img) {
  return img && img.complete && img.naturalWidth > 0;
}

function customFrame(s, t, state) {
  const runFrames = s.img.run.filter(spriteReady);
  if (state === "jump" && spriteReady(s.img.jump)) return s.img.jump;
  if (state === "hit" && spriteReady(s.img.hit)) return s.img.hit;
  if (state === "stand" && spriteReady(s.img.stand)) return s.img.stand;
  if (runFrames.length) return runFrames[Math.floor(t * 10) % runFrames.length];
  return null;
}

function drawSprite(x, key, gx, gy, t, state, outfit, scale) {
  const s = SPRITES[key];
  const k = scale || 1;
  const w = Math.round(s.width / PX);
  const h = Math.round(s.height / PX);
  const lx = Math.round(gx / PX);
  const ly = Math.round(gy / PX);
  const custom = customFrame(s, t, state);
  if (!custom) {
    x.drawImage(stickSprite(key, w, h, t, state, s.stick, outfit), lx, ly, w * k, h * k);
    return;
  }
  x.drawImage(custom, lx, ly, w * k, h * k);
  if (!outfit) return;
  ["bottom", "shoes", "top", "hat"].forEach((slot) => {
    const it = outfit[slot];
    const img = it && s.img.outfit[it.id];
    if (spriteReady(img)) x.drawImage(img, lx, ly, w * k, h * k);
  });
}
