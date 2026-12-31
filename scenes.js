// "MİU ✦ Bir Yalan, İki Melek" — Custom Pixel-Art Story & Sculpted Daisy Zoom Engine
// Tone: Samimi, eğlenceli, arkadaşça (non-flirty buddy comedy!)
// Characters:
//  - Boy: Voluminous curly black hair, black-framed glasses, black hoodie & dark jeans (+ Angel form)
//  - Girl (MİU): Sleek long espresso-black hair, fair skin, winged dark lashes, rose-berry lips, silver hoop earring (+ Angel form)

const PIXEL_FONT = {
  M: [
    '10001',
    '11011',
    '10101',
    '10001',
    '10001',
    '10001',
    '10001',
  ],
  'İ': [
    '00100',
    '00000',
    '01110',
    '00100',
    '00100',
    '00100',
    '01110',
  ],
  U: [
    '10001',
    '10001',
    '10001',
    '10001',
    '10001',
    '10001',
    '01110',
  ],
};

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function smoothstep(e0, e1, x) {
  const t = clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
}

function hash(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

function px(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

// ── Sculpted Daisy Bouquet Data & 5x Hi-DPI Offscreen Sprite Baker ─────────
// Zero-lag 60 FPS GPU drawImage rendering with lush white petals, golden sunlit
// disc hearts, fresh emerald leaves, AND stylish "MİU" calligraphy + pixel heart!
function createDaisyData() {
  const daisies = [
    // Outer ring (ring 2)
    { x: -102, y: -72,  s: 0.64, rot: -0.35, petals: 14, ring: 2 },
    { x:  102, y: -72,  s: 0.64, rot:  0.35, petals: 14, ring: 2 },
    { x:  -72, y: -128, s: 0.68, rot: -0.18, petals: 15, ring: 2 },
    { x:   72, y: -128, s: 0.68, rot:  0.18, petals: 15, ring: 2 },
    { x:    0, y: -146, s: 0.72, rot:  0.04, petals: 16, ring: 2 },
    // Mid ring (ring 1)
    { x:  -68, y: -32,  s: 0.76, rot: -0.22, petals: 16, ring: 1 },
    { x:   68, y: -32,  s: 0.76, rot:  0.22, petals: 16, ring: 1 },
    { x:  -48, y: -92,  s: 0.74, rot: -0.12, petals: 16, ring: 1 },
    { x:   48, y: -92,  s: 0.74, rot:  0.12, petals: 16, ring: 1 },
    // HERO CENTER DAISY (ring 0) right at (0, -64)
    { x:    0, y: -64,  s: 1.48, rot:  0.0,  petals: 20, ring: 0, hero: true },
  ];

  // Swirling golden pollen & snow-white stardust sparkles (lightweight 64 particles for 60fps!)
  const sparkles = [];
  const cols = ['#fffef5', '#ffe470', '#ffcf4d', '#a8f5d0', '#ffffff'];
  for (let i = 0; i < 64; i++) {
    sparkles.push({
      ang: hash(i * 19.3) * Math.PI * 2,
      rad: 40 + hash(i * 47.1) * 210,
      y0: (hash(i * 71.7) - 0.5) * 320,
      tx: (hash(i * 31.3) - 0.5) * 210,
      ty: -150 + hash(i * 89.1) * 220,
      col: cols[i % cols.length],
      size: 2.2 + hash(i * 53.9) * 3.4,
      delay: hash(i * 13.1) * 0.65,
      dir: i % 2 === 0 ? 1 : -1,
      phase: hash(i * 97.3) * 6.28,
    });
  }

  // Glowing pixel "MİU" centered directly inside the Hero Daisy golden heart (0, -64)!
  const miuPixels = [];
  const word = 'MİU';
  const charW = 5;
  const gap = 1.6;
  const totalCols = word.length * charW + (word.length - 1) * gap;
  const step = 1.65;
  const ox = -(totalCols * step) / 2;
  const oy = -64 - (7 * step) / 2;

  for (let ci = 0; ci < word.length; ci++) {
    const grid = PIXEL_FONT[word[ci]];
    for (let r = 0; r < grid.length; r++) {
      for (let c = 0; c < grid[r].length; c++) {
        if (grid[r][c] === '1') {
          miuPixels.push({
            x: ox + (ci * (charW + gap) + c) * step,
            y: oy + r * step,
            phase: hash(ci * 113 + r * 17 + c * 9) * 6.28,
          });
        }
      }
    }
  }

  return { daisies, sparkles, miuPixels };
}

function drawSculptedDaisy(octx, x, y, s, rot, petalCount, isHero) {
  octx.save();
  octx.translate(x, y);
  octx.rotate(rot);
  octx.scale(s, s);

  // Soft outer glow behind hero daisy
  if (isHero) {
    const g = octx.createRadialGradient(0, 0, 12, 0, 0, 62);
    g.addColorStop(0, 'rgba(255, 240, 150, 0.36)');
    g.addColorStop(1, 'rgba(255, 240, 150, 0)');
    octx.fillStyle = g;
    octx.beginPath();
    octx.arc(0, 0, 62, 0, Math.PI * 2);
    octx.fill();
  }

  // Back petal layer (slightly creamier & offset for rich 3D fullness)
  for (let i = 0; i < petalCount; i++) {
    const a = ((i + 0.5) / petalCount) * Math.PI * 2;
    octx.save();
    octx.rotate(a);
    const pg = octx.createLinearGradient(0, -10, 0, -48);
    pg.addColorStop(0, '#e3e8dc');
    pg.addColorStop(0.4, '#f8f9f4');
    pg.addColorStop(1, '#ffffff');
    octx.fillStyle = pg;
    octx.beginPath();
    octx.moveTo(0, -10);
    octx.bezierCurveTo(-7.2, -24, -6.4, -44, 0, -48);
    octx.bezierCurveTo(6.4, -44, 7.2, -24, 0, -10);
    octx.fill();
    octx.restore();
  }

  // Front crisp snow-white petal layer with silky center crease + stylish "MİU" text
  for (let i = 0; i < petalCount; i++) {
    const a = (i / petalCount) * Math.PI * 2;
    octx.save();
    octx.rotate(a);
    const pg = octx.createLinearGradient(0, -12, 0, -50);
    pg.addColorStop(0, '#f2eee0');
    pg.addColorStop(0.35, '#ffffff');
    pg.addColorStop(1, '#fffef9');
    octx.fillStyle = pg;
    octx.beginPath();
    octx.moveTo(0, -11);
    octx.bezierCurveTo(-8.2, -25, -6.8, -46, 0, -50);
    octx.bezierCurveTo(6.8, -46, 8.2, -25, 0, -11);
    octx.fill();

    // Subtle ivory petal edge & delicate center vein
    octx.strokeStyle = 'rgba(210, 200, 172, 0.45)';
    octx.lineWidth = 0.65;
    octx.stroke();

    octx.strokeStyle = 'rgba(235, 224, 185, 0.55)';
    octx.lineWidth = 0.45;
    octx.beginPath();
    octx.moveTo(0, -14);
    octx.lineTo(0, -42);
    octx.stroke();

    // Stylish "MİU" luxury serif calligraphy gracefully printed along the petals!
    if ((isHero && i % 2 === 0) || (!isHero && i % 4 === 0)) {
      octx.save();
      octx.translate(0, -31.5);
      octx.font = isHero
        ? 'italic 700 5.5px "Playfair Display", Georgia, serif'
        : 'italic 700 4.6px "Playfair Display", Georgia, serif';
      octx.textAlign = 'center';
      octx.textBaseline = 'middle';
      octx.fillStyle = 'rgba(255, 250, 224, 0.9)';
      octx.fillText('MİU', 0.25, 0.3);
      octx.fillStyle = isHero ? '#9e6208' : '#a86f14';
      octx.fillText('MİU', 0, 0);
      octx.restore();
    }

    octx.restore();
  }

  // Lush Golden-Sunburst Daisy Center Disc!
  const discR = isHero ? 17.5 : 15.5;
  const cg = octx.createRadialGradient(-3, -3, 2, 0, 0, discR);
  cg.addColorStop(0, '#fff4a3');
  cg.addColorStop(0.45, '#ffcf38');
  cg.addColorStop(0.82, '#e39612');
  cg.addColorStop(1, '#9e5c06');
  octx.fillStyle = cg;
  octx.beginPath();
  octx.arc(0, 0, discR, 0, Math.PI * 2);
  octx.fill();

  // Golden pollen stipple texture dots inside the disc
  const dotCount = isHero ? 42 : 24;
  for (let i = 0; i < dotCount; i++) {
    const rad = Math.sqrt((i + 0.5) / dotCount) * (discR - 2.2);
    const theta = i * 2.39996;
    const dx = Math.cos(theta) * rad;
    const dy = Math.sin(theta) * rad;
    octx.fillStyle = i % 2 === 0 ? 'rgba(255, 252, 210, 0.65)' : 'rgba(165, 95, 6, 0.45)';
    octx.beginPath();
    octx.arc(dx, dy, isHero ? 1.15 : 1.0, 0, Math.PI * 2);
    octx.fill();
  }

  // For surrounding daisies, put crisp "MİU" in Cinzel display font right on the golden heart
  if (!isHero) {
    octx.fillStyle = '#5c3102';
    octx.font = '700 6.8px "Cinzel", "Playfair Display", Georgia, serif';
    octx.textAlign = 'center';
    octx.textBaseline = 'middle';
    octx.fillText('MİU', 0, 0.5);
  }

  octx.restore();
}

function bakeDaisySprites(data) {
  const S = 2.2; // Lean crisp resolution for outer bouquet layers (3.3x faster GPU upload!)
  const W = 400;
  const H = 420;
  const OX = 200;
  const OY = 240;

  function makeLayer() {
    const c = document.createElement('canvas');
    c.width = Math.round(W * S);
    c.height = Math.round(H * S);
    const octx = c.getContext('2d');
    octx.setTransform(S, 0, 0, S, OX * S, OY * S);
    return { canvas: c, ctx: octx };
  }

  // Layer 0: Fresh emerald stems & botanical daisy leaves + golden ribbon wrap
  const foliage = makeLayer();
  const fctx = foliage.ctx;

  // Stems converging gracefully downward
  for (const d of data.daisies) {
    fctx.strokeStyle = '#266b41';
    fctx.lineWidth = d.hero ? 5.2 : 3.4;
    fctx.lineCap = 'round';
    fctx.beginPath();
    fctx.moveTo(d.x, d.y + 8);
    fctx.quadraticCurveTo(d.x * 0.45, 25, d.x * 0.12, 138);
    fctx.stroke();

    fctx.strokeStyle = '#4db874';
    fctx.lineWidth = d.hero ? 2.0 : 1.3;
    fctx.stroke();
  }

  // Botanical emerald leaves fanning around the daisy dome
  const leaves = [
    { x: -92, y: -12, ang: -1.1, len: 52 },
    { x:  92, y: -12, ang:  1.1, len: 52 },
    { x: -116, y: -96, ang: -0.75, len: 46 },
    { x:  116, y: -96, ang:  0.75, len: 46 },
    { x:  -52, y:  34, ang: -1.4, len: 44 },
    { x:   52, y:  34, ang:  1.4, len: 44 },
    { x:  -36, y: -146, ang: -0.35, len: 42 },
    { x:   36, y: -146, ang:  0.35, len: 42 },
  ];
  for (const lf of leaves) {
    fctx.save();
    fctx.translate(lf.x, lf.y);
    fctx.rotate(lf.ang);
    const lg = fctx.createLinearGradient(0, 0, 0, -lf.len);
    lg.addColorStop(0, '#174f2f');
    lg.addColorStop(0.55, '#309658');
    lg.addColorStop(1, '#79e09b');
    fctx.fillStyle = lg;
    fctx.beginPath();
    fctx.moveTo(0, 0);
    fctx.bezierCurveTo(-14, -lf.len * 0.35, -12, -lf.len * 0.8, 0, -lf.len);
    fctx.bezierCurveTo(12, -lf.len * 0.8, 14, -lf.len * 0.35, 0, 0);
    fctx.fill();
    fctx.strokeStyle = 'rgba(210, 255, 222, 0.45)';
    fctx.lineWidth = 0.9;
    fctx.beginPath();
    fctx.moveTo(0, -3);
    fctx.lineTo(0, -lf.len * 0.85);
    fctx.stroke();
    fctx.restore();
  }

  // Soft golden satin ribbon tied cleanly around the green stems!
  const rg = fctx.createLinearGradient(-26, 72, 26, 86);
  rg.addColorStop(0, '#d9981e');
  rg.addColorStop(0.5, '#ffe680');
  rg.addColorStop(1, '#c78312');
  fctx.fillStyle = rg;
  fctx.beginPath();
  fctx.roundRect(-24, 68, 48, 15, 7);
  fctx.fill();
  // Ribbon bow loops & tails
  for (const side of [-1, 1]) {
    fctx.save();
    fctx.translate(0, 76);
    fctx.fillStyle = '#ffd966';
    fctx.beginPath();
    fctx.moveTo(0, 0);
    fctx.bezierCurveTo(side * 24, -18, side * 42, -4, side * 34, 12);
    fctx.bezierCurveTo(side * 24, 22, side * 8, 8, 0, 4);
    fctx.fill();
    fctx.strokeStyle = '#fff5c0';
    fctx.lineWidth = 0.9;
    fctx.stroke();

    // Hanging tail
    fctx.fillStyle = '#f0ba3c';
    fctx.beginPath();
    fctx.moveTo(side * 4, 4);
    fctx.lineTo(side * 22, 54);
    fctx.lineTo(side * 10, 48);
    fctx.lineTo(side * 1, 8);
    fctx.closePath();
    fctx.fill();
    fctx.restore();
  }
  // Ribbon center knot with "MİU" tag
  fctx.fillStyle = '#fff3b8';
  fctx.beginPath();
  fctx.arc(0, 76, 8.8, 0, Math.PI * 2);
  fctx.fill();
  fctx.fillStyle = '#6b3d04';
  fctx.font = '700 5.8px "Cinzel", "Playfair Display", Georgia, serif';
  fctx.textAlign = 'center';
  fctx.textBaseline = 'middle';
  fctx.fillText('MİU', 0, 76.6);

  // Ring 2 & Ring 1 (outer daisies)
  const ring2 = makeLayer();
  const ring1 = makeLayer();

  // Tightly cropped high-detail canvas JUST for the Hero Center Daisy (10x less overdraw on zoom!)
  const HS = 3.0;
  const HW = 190;
  const HH = 190;
  const heroCanvas = document.createElement('canvas');
  heroCanvas.width = HW * HS;
  heroCanvas.height = HH * HS;
  const hctx = heroCanvas.getContext('2d');
  hctx.setTransform(HS, 0, 0, HS, (HW / 2) * HS, (HH / 2) * HS);

  for (const d of data.daisies) {
    if (d.hero) {
      drawSculptedDaisy(hctx, 0, 0, d.s, d.rot, d.petals, true);
    } else {
      const target = d.ring === 2 ? ring2.ctx : ring1.ctx;
      drawSculptedDaisy(target, d.x, d.y, d.s, d.rot, d.petals, false);
    }
  }

  return {
    W, H, OX, OY,
    HW, HH,
    foliage: foliage.canvas,
    ring2: ring2.canvas,
    ring1: ring1.canvas,
    ring0: heroCanvas,
  };
}

// ── Shared Pixel Angel Wings & Golden Halo ─────────────────────────────────
function drawAngelWings(ctx, x, y, p, t, dir = 1, tint = '#ffffff') {
  const flap = Math.sin(t * 7.5) * 0.24;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);

  // Back wing (attached flush to shoulder!)
  ctx.save();
  ctx.translate(-p * 2.0, -p * 15.8);
  ctx.rotate(-0.32 + flap);
  px(ctx, -p * 7.6, -p * 3.8, p * 7.2, p * 2.2, '#e8eefc');
  px(ctx, -p * 9.2, -p * 2.0, p * 8.4, p * 2.1, tint);
  px(ctx, -p * 7.8,  p * 0.0, p * 6.8, p * 1.9, '#f2f6ff');
  px(ctx, -p * 5.6,  p * 1.8, p * 4.6, p * 1.5, '#dbe6ff');
  ctx.restore();

  // Secondary slight peek wing on other side
  ctx.save();
  ctx.translate(p * 1.4, -p * 15.4);
  ctx.rotate(0.28 - flap);
  px(ctx, p * 0.4, -p * 3.2, p * 5.2, p * 1.9, '#eef3ff');
  px(ctx, p * 0.6, -p * 1.4, p * 6.4, p * 1.8, tint);
  px(ctx, p * 0.4,  p * 0.4, p * 4.6, p * 1.5, '#dce7ff');
  ctx.restore();

  ctx.restore();
}

function drawHalo(ctx, cx, cy, p, t) {
  const hover = Math.sin(t * 4.2) * p * 0.7;
  ctx.save();
  ctx.translate(cx, cy + hover);
  const g = ctx.createRadialGradient(0, 0, p * 0.4, 0, 0, p * 5.5);
  g.addColorStop(0, 'rgba(255, 232, 130, 0.55)');
  g.addColorStop(1, 'rgba(255, 210, 90, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, p * 5.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#ffdf73';
  ctx.lineWidth = Math.max(2, p * 0.85);
  ctx.beginPath();
  ctx.ellipse(0, 0, p * 3.1, p * 1.0, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = '#fff9d6';
  ctx.lineWidth = Math.max(1, p * 0.35);
  ctx.beginPath();
  ctx.ellipse(0, -p * 0.12, p * 2.7, p * 0.75, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

// ── Boy Sprite (Curly Black Hair + Glasses + Black Outfit / Angel Form) ────
function drawCurlyHair(ctx, cx, cy, p) {
  const puffs = [
    [-4.2, -3.2, 2.5, '#0b0c12'],
    [-2.4, -4.6, 2.8, '#0b0c12'],
    [0.0,  -5.0, 3.0, '#0e1018'],
    [2.4,  -4.5, 2.7, '#0b0c12'],
    [4.0,  -3.0, 2.3, '#0b0c12'],
    [-4.6, -1.0, 2.3, '#10121c'],
    [-3.4, -2.5, 2.2, '#141724'],
    [-1.2, -3.6, 2.4, '#181c2b'],
    [1.4,  -3.5, 2.4, '#141724'],
    [3.4,  -1.8, 2.0, '#10121c'],
    [-4.0,  0.8, 2.0, '#0d0f17'],
    [-3.0,  1.8, 1.7, '#0b0c12'],
  ];
  for (const [ox, oy, r, col] of puffs) {
    px(ctx, cx + (ox - r * 0.5) * p, cy + (oy - r * 0.5) * p, r * p, r * p, col);
  }
  const curls = [
    [-2.8, -4.2], [-0.8, -4.7], [1.5, -4.3], [-3.8, -2.0],
    [-1.8, -2.8], [0.6, -3.1], [2.6, -2.4], [-3.6, -0.2],
  ];
  for (const [ox, oy] of curls) {
    px(ctx, cx + ox * p, cy + oy * p, p * 0.85, p * 0.65, '#2d334a');
  }
}

function drawBoy(ctx, x, y, scale, t, opts = {}) {
  const {
    facing = 1,
    walking = false,
    running = false,
    happy = false,
    shocked = false,
    angry = false,
    holdingKnife = false,
    pointing = false,
    waving = false,
    dizzy = false,
    angel = false,
    floatY = 0,
    alpha = 1,
  } = opts;

  ctx.save();
  ctx.translate(x, y + floatY);
  ctx.globalAlpha *= alpha;
  const p = 2.75 * scale;
  const dir = facing;

  const speed = running ? 14.0 : 6.8;
  const bob = angel
    ? Math.sin(t * 2.8) * -p * 1.4
    : (walking || running)
      ? Math.abs(Math.sin(t * speed)) * -p * 1.3
      : happy
        ? Math.sin(t * 3.8) * -p * 0.8
        : Math.sin(t * 2.0) * p * 0.25;
  const stride = (walking || running) ? Math.sin(t * speed) * p * (running ? 3.8 : 2.6) : 0;

  if (!dizzy) {
    ctx.fillStyle = angel ? 'rgba(255, 226, 140, 0.22)' : 'rgba(0,0,0,0.36)';
    ctx.beginPath();
    ctx.ellipse(0, -floatY, p * (angel ? 4.8 : 5.8), p * 1.4, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.save();
  ctx.translate(0, bob);
  if (dizzy) {
    ctx.translate(0, -p * 4);
    ctx.rotate(-dir * Math.PI * 0.45);
  }

  if (angel) {
    drawAngelWings(ctx, 0, 0, p, t, dir, '#ffffff');
  }

  ctx.scale(dir, 1);

  if (angel) {
    px(ctx, -p * 3.8, -p * 20.0, p * 7.6, p * 15.8, '#f5f8ff');
    px(ctx, -p * 3.2, -p * 19.6, p * 6.4, p * 15.0, '#ffffff');
    px(ctx, -p * 3.8, -p * 5.2, p * 7.6, p * 1.1, '#ffd478');
    px(ctx, -p * 3.4, -p * 12.6, p * 6.8, p * 1.2, '#ffd478');
    px(ctx, -p * 1.8, -p * 20.2, p * 3.6, p * 1.1, '#ffe599');
    px(ctx, -p * 2.0, -p * 4.0, p * 1.5, p * 2.2, '#f2cbb4');
    px(ctx,  p * 0.6, -p * 4.0, p * 1.5, p * 2.2, '#e6bda6');
  } else {
    px(ctx, -p * 2.2 + stride * 0.55, -p * 9.5, p * 2.0, p * 8.4, '#141724');
    px(ctx,  p * 0.4 - stride * 0.55, -p * 9.5, p * 2.0, p * 8.4, '#1c2030');
    px(ctx, -p * 2.3 + stride * 0.55, -p * 1.5, p * 2.7, p * 1.1, '#12141c');
    px(ctx, -p * 2.3 + stride * 0.55, -p * 0.5, p * 2.7, p * 0.5, '#d7deed');
    px(ctx,  p * 0.3 - stride * 0.55, -p * 1.5, p * 2.7, p * 1.1, '#181b26');
    px(ctx,  p * 0.3 - stride * 0.55, -p * 0.5, p * 2.7, p * 0.5, '#d7deed');

    px(ctx, -p * 3.5, -p * 20.0, p * 7.0, p * 11.0, '#12141c');
    px(ctx, -p * 3.0, -p * 19.6, p * 5.8, p * 10.2, '#1a1d28');
    px(ctx, -p * 1.6, -p * 20.2, p * 3.2, p * 1.0, '#2a2f42');
    px(ctx,  p * 2.4, -p * 19.4, p * 1.0, p * 9.0, '#242838');
  }

  const sleeveCol = angel ? '#f5f8ff' : '#1f2332';
  if (holdingKnife) {
    px(ctx, p * 1.6, -p * 18.2, p * 4.8, p * 1.9, sleeveCol);
    px(ctx, p * 6.0, -p * 18.3, p * 1.5, p * 1.7, '#f2cbb4');
    px(ctx, p * 6.4, -p * 19.8, p * 1.1, p * 3.4, '#6e452b');
    px(ctx, p * 5.6, -p * 19.0, p * 2.6, p * 0.8, '#ffd478');
    px(ctx, p * 7.4, -p * 19.2, p * 4.6, p * 1.4, '#d9e7ff');
    px(ctx, p * 11.6, -p * 19.0, p * 1.5, p * 0.9, '#ffffff');
    px(ctx, p * 8.2, -p * 19.1, p * 3.0, p * 0.45, '#ffffff');
  } else if (pointing) {
    px(ctx, p * 1.8, -p * 18.4, p * 5.6, p * 1.9, sleeveCol);
    px(ctx, p * 7.2, -p * 18.5, p * 2.0, p * 1.5, '#f2cbb4');
  } else if (waving) {
    const wave = Math.sin(t * 9.5) * p * 1.2;
    px(ctx, p * 2.2, -p * 21.8 + wave * 0.4, p * 1.8, p * 5.2, sleeveCol);
    px(ctx, p * 2.3 + wave * 0.2, -p * 23.2 + wave * 0.4, p * 1.6, p * 1.6, '#f2cbb4');
  } else if (running || shocked) {
    const flail = Math.sin(t * 16) * p * 1.8;
    px(ctx, -p * 4.8, -p * 20.4 + flail * 0.5, p * 2.0, p * 5.2, sleeveCol);
    px(ctx,  p * 2.8, -p * 20.4 - flail * 0.5, p * 2.0, p * 5.2, sleeveCol);
    px(ctx, -p * 4.8, -p * 21.6 + flail * 0.5, p * 1.5, p * 1.5, '#f2cbb4');
    px(ctx,  p * 3.1, -p * 21.6 - flail * 0.5, p * 1.5, p * 1.5, '#f2cbb4');
  } else if (happy || angel) {
    px(ctx, -p * 4.4, -p * 18.8, p * 1.6, p * 6.4, sleeveCol);
    px(ctx,  p * 2.9, -p * 18.8, p * 1.6, p * 6.4, sleeveCol);
    px(ctx,  p * 3.0, -p * 12.8, p * 1.4, p * 1.4, '#f2cbb4');
  } else {
    px(ctx, -p * 1.4 - stride * 0.35, -p * 18.4, p * 1.9, p * 7.4, sleeveCol);
    px(ctx, -p * 1.3 - stride * 0.35, -p * 11.4, p * 1.5, p * 1.3, '#f2cbb4');
  }

  px(ctx, -p * 1.0, -p * 21.5, p * 2.1, p * 1.8, '#e6bda6');
  const headY = -p * 26.8;
  px(ctx, -p * 2.5, headY, p * 5.4, p * 5.6, '#f3ceb8');
  px(ctx, -p * 2.9, headY + p * 2.2, p * 0.9, p * 1.5, '#e8beaa');
  px(ctx, -p * 2.3, headY + p * 4.5, p * 4.8, p * 1.0, '#e3b8a2');

  drawCurlyHair(ctx, p * 0.1, headY + p * 1.2, p);

  const gx = p * 0.2;
  const gy = headY + p * 2.0;
  px(ctx, gx - p * 0.2, gy, p * 2.8, p * 1.7, '#12141c');
  if (shocked || angry) {
    px(ctx, gx + p * 0.15, gy + p * 0.3, p * 2.1, p * 1.1, '#ffffff');
    px(ctx, gx + p * 0.4, gy + p * 0.4, p * 0.7, p * 0.9, '#b8e8ff');
  } else if (dizzy) {
    px(ctx, gx + p * 0.2, gy + p * 0.35, p * 2.0, p * 1.0, '#d8e4ff');
    px(ctx, gx + p * 0.9, gy + p * 0.55, p * 0.7, p * 0.7, '#131520');
  } else {
    px(ctx, gx + p * 0.2, gy + p * 0.35, p * 2.0, p * 1.0, 'rgba(175, 215, 255, 0.38)');
    px(ctx, gx + p * 1.1, gy + p * 0.5, p * 0.75, p * 0.75, '#131520');
  }
  px(ctx, -p * 2.4, gy + p * 0.4, p * 2.5, p * 0.45, '#12141c');

  if (angry) {
    px(ctx, gx, gy - p * 0.5, p * 2.4, p * 0.55, '#0b0c12');
  }

  if (shocked) {
    px(ctx, p * 1.0, headY + p * 3.9, p * 1.2, p * 1.2, '#4a1822');
  } else if (angry) {
    px(ctx, p * 0.8, headY + p * 4.0, p * 1.6, p * 0.8, '#5a1622');
  } else if (happy || angel) {
    px(ctx, p * 0.9, headY + p * 4.0, p * 1.5, p * 0.65, '#c96f7b');
  } else {
    px(ctx, p * 1.0, headY + p * 4.1, p * 1.1, p * 0.45, '#b88378');
  }

  ctx.restore();

  if (angel) {
    drawHalo(ctx, 0, -p * 33.4 + bob, p, t);
  }

  if (dizzy) {
    for (let i = 0; i < 3; i++) {
      const a = t * 5.2 + i * (Math.PI * 2 / 3);
      const sx = -dir * p * 18 + Math.cos(a) * p * 5.0;
      const sy = -p * 12 + Math.sin(a) * p * 2.0;
      ctx.fillStyle = '#ffe173';
      ctx.font = `bold ${Math.round(p * 4.5)}px "JetBrains Mono", monospace`;
      ctx.textAlign = 'center';
      ctx.fillText('★', sx, sy);
    }
  }

  ctx.restore();
}

// ── Girl Sprite (MİU — Photo-Accurate Sleek Dark Hair, Fair Skin, Winged Lashes, Rose-Berry Lips, Silver Hoop Earring) ──
function drawGirl(ctx, x, y, scale, t, opts = {}) {
  const {
    facing = 1,
    walking = false,
    happy = false,
    laughing = false,
    nervous = false,
    dizzyStand = false,
    fainted = false,
    angel = false,
    angryAngel = false,
    reaching = false,
    floatY = 0,
    alpha = 1,
  } = opts;

  ctx.save();
  ctx.translate(x, y + floatY);
  ctx.globalAlpha *= alpha;
  const p = 2.65 * scale;
  const dir = facing;

  const bob = angel
    ? Math.sin(t * 3.0 + 0.9) * -p * 1.5
    : walking
      ? Math.abs(Math.sin(t * 6.4)) * -p * 1.1
      : laughing
        ? Math.abs(Math.sin(t * 10.5)) * -p * 1.2
        : dizzyStand
          ? Math.sin(t * 9.0) * p * 0.45
          : happy
            ? Math.sin(t * 3.4 + 0.6) * -p * 0.75
            : Math.sin(t * 1.9 + 0.8) * p * 0.25;
  const stride = walking ? Math.sin(t * 6.4) * p * 2.5 : 0;
  const headDrop = nervous ? p * 1.0 : 0;
  const hairSway = Math.sin(t * 2.8) * p * 0.95;

  if (!fainted) {
    ctx.fillStyle = angel ? 'rgba(255, 226, 150, 0.25)' : 'rgba(0,0,0,0.36)';
    ctx.beginPath();
    ctx.ellipse(0, -floatY, p * (angel ? 4.8 : 5.6), p * 1.4, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.save();
  ctx.translate(0, bob);
  if (fainted) {
    ctx.translate(0, -p * 3.5);
    ctx.rotate(-dir * Math.PI * 0.46);
  }

  if (angel) {
    drawAngelWings(ctx, 0, 0, p, t, dir, '#ffffff');
  }

  ctx.scale(dir, 1);

  px(ctx, -p * 4.5 - hairSway * 0.45, -p * 24.8 + headDrop, p * 3.9, p * 14.4, '#171114');
  px(ctx, -p * 5.2 - hairSway * 0.75, -p * 19.6 + headDrop, p * 2.3, p * 10.4, '#21181c');
  px(ctx, -p * 3.7 - hairSway * 0.5, -p * 22.8 + headDrop, p * 0.95, p * 10.2, '#3a2b31');

  if (angel) {
    px(ctx, -p * 3.2, -p * 19.2, p * 6.4, p * 7.2, '#f7f9ff');
    px(ctx, -p * 4.5, -p * 12.6, p * 9.0, p * 8.4, '#ffffff');
    px(ctx, -p * 3.3, -p * 13.0, p * 6.6, p * 1.1, '#ffd478');
    px(ctx, -p * 4.5, -p * 5.0, p * 9.0, p * 1.0, '#ffe499');
    px(ctx, -p * 1.5, -p * 18.6, p * 3.0, p * 5.2, '#ffffff');
    px(ctx, -p * 1.8, -p * 4.0, p * 1.4, p * 2.0, '#fae0d2');
    px(ctx,  p * 0.5, -p * 4.0, p * 1.4, p * 2.0, '#edd0c0');
  } else {
    px(ctx, -p * 1.9 + stride * 0.5, -p * 8.4, p * 1.6, p * 7.6, '#f6d8c8');
    px(ctx,  p * 0.5 - stride * 0.5, -p * 8.4, p * 1.6, p * 7.6, '#e9c8b7');
    px(ctx, -p * 2.0 + stride * 0.5, -p * 1.5, p * 2.3, p * 1.5, '#19141d');
    px(ctx,  p * 0.4 - stride * 0.5, -p * 1.5, p * 2.3, p * 1.5, '#211926');

    px(ctx, -p * 3.0, -p * 19.0, p * 6.0, p * 6.8, '#17151f');
    px(ctx, -p * 3.9, -p * 12.6, p * 7.8, p * 5.2, '#1f1a29');
    px(ctx, -p * 3.0, -p * 13.0, p * 6.0, p * 0.85, '#c94366');
    px(ctx, -p * 1.2, -p * 18.4, p * 2.6, p * 5.4, '#262033');
  }

  const sleeveCol = angel ? '#f4f7ff' : '#231e30';
  if (angryAngel) {
    px(ctx, p * 1.8, -p * 18.6, p * 4.6, p * 1.6, sleeveCol);
    px(ctx, p * 6.0, -p * 18.6, p * 1.4, p * 1.4, '#fce0d2');
    px(ctx, p * 6.4, -p * 23.8, p * 0.9, p * 7.0, '#ffd478');
    px(ctx, p * 5.4, -p * 25.4, p * 2.9, p * 2.5, '#fff6b8');
    px(ctx, p * 6.1, -p * 24.8, p * 1.5, p * 1.3, '#ff7bb0');
  } else if (reaching) {
    px(ctx, p * 1.8, -p * 17.8, p * 5.2, p * 1.6, sleeveCol);
    px(ctx, p * 6.6, -p * 17.9, p * 1.5, p * 1.5, '#fce0d2');
  } else if (nervous) {
    px(ctx, p * 0.8, -p * 17.6, p * 2.4, p * 4.2, sleeveCol);
    px(ctx, p * 2.4, -p * 14.6, p * 1.6, p * 1.5, '#fce0d2');
  } else if (happy || laughing || angel) {
    const raise = laughing ? -p * 1.4 : 0;
    px(ctx, -p * 3.8, -p * 18.0 + raise, p * 1.5, p * 5.6, sleeveCol);
    px(ctx,  p * 2.4, -p * 18.0 + raise, p * 1.6, p * 5.6, sleeveCol);
    px(ctx,  p * 2.5, -p * 12.6 + raise, p * 1.3, p * 1.3, '#fce0d2');
  } else {
    px(ctx, -p * 1.0 - stride * 0.3, -p * 17.8, p * 1.6, p * 6.6, sleeveCol);
    px(ctx, -p * 0.9 - stride * 0.3, -p * 11.5, p * 1.3, p * 1.2, '#fce0d2');
  }

  px(ctx, -p * 0.9, -p * 20.6 + headDrop * 0.5, p * 1.8, p * 1.8, '#efd0c0');
  const headY = -p * 25.8 + headDrop;
  px(ctx, -p * 2.4, headY, p * 5.0, p * 5.5, '#fce1d4');
  px(ctx, -p * 2.2, headY + p * 4.4, p * 4.6, p * 1.0, '#efd0c0');
  px(ctx, p * 0.4, headY + p * 3.1, p * 1.4, p * 0.8, 'rgba(255, 118, 152, 0.35)');

  px(ctx, -p * 3.3, headY - p * 1.5, p * 6.4, p * 2.3, '#171114');
  px(ctx, -p * 1.8, headY - p * 1.2, p * 3.4, p * 0.9, '#312328');
  px(ctx, -p * 2.7, headY + p * 0.4, p * 1.5, p * 6.0, '#1c1518');
  px(ctx, -p * 2.2, headY + p * 0.9, p * 0.65, p * 5.0, '#36272d');

  // Silver hoop earring
  px(ctx, -p * 1.6, headY + p * 3.4, p * 0.9, p * 0.9, '#dce6f8');
  px(ctx, -p * 1.4, headY + p * 3.6, p * 0.5, p * 0.5, '#1c1518');

  // Thin arched eyebrow
  px(ctx, p * 0.4, headY + p * 1.3, p * 1.5, p * 0.35, '#2b1c1f');

  if (fainted || dizzyStand) {
    ctx.strokeStyle = '#1a1118';
    ctx.lineWidth = Math.max(1.5, p * 0.45);
    ctx.beginPath();
    ctx.moveTo(p * 0.6, headY + p * 2.0);
    ctx.lineTo(p * 1.8, headY + p * 3.1);
    ctx.moveTo(p * 1.8, headY + p * 2.0);
    ctx.lineTo(p * 0.6, headY + p * 3.1);
    ctx.stroke();
  } else if (laughing) {
    px(ctx, p * 0.5, headY + p * 2.2, p * 1.5, p * 0.45, '#171016');
    px(ctx, p * 0.8, headY + p * 1.9, p * 0.9, p * 0.4, '#171016');
  } else {
    px(ctx, p * 0.3, headY + p * 1.95, p * 1.75, p * 0.5, '#120c12');
    px(ctx, p * 0.75, headY + p * 2.3, p * 0.95, p * 0.9, '#231618');
    px(ctx, p * 1.1, headY + p * 2.4, p * 0.35, p * 0.35, '#ffffff');
    if (angryAngel) {
      px(ctx, p * 0.8, headY + p * 2.3, p * 0.85, p * 0.85, '#ffe066');
    }
  }

  // Rose-berry lipstick
  if (laughing) {
    px(ctx, p * 0.7, headY + p * 3.85, p * 1.55, p * 1.1, '#c43a5a');
    px(ctx, p * 0.95, headY + p * 4.1, p * 1.0, p * 0.55, '#fff5f7');
  } else if (nervous || dizzyStand) {
    px(ctx, p * 0.85, headY + p * 4.05, p * 1.25, p * 0.65, '#b83956');
  } else {
    px(ctx, p * 0.7, headY + p * 3.9, p * 1.55, p * 0.8, '#c83e5e');
    px(ctx, p * 0.95, headY + p * 4.0, p * 0.95, p * 0.3, '#e87892');
  }

  if (nervous) {
    const dropY = (t * 2.4) % 1;
    px(ctx, -p * 2.9, headY + p * 0.5 + dropY * p * 2.4, p * 0.9, p * 1.5, '#8ee8ff');
    px(ctx, -p * 2.7, headY + p * 0.7 + dropY * p * 2.4, p * 0.35, p * 0.55, '#ffffff');
  }

  ctx.restore();

  if (angel) {
    drawHalo(ctx, 0, -p * 32.0 + bob, p, t);
  }

  // Cartoon dizzy stars orbiting over Miu's head after comic scuffle!
  if (dizzyStand) {
    for (let i = 0; i < 3; i++) {
      const a = t * 5.8 + i * (Math.PI * 2 / 3);
      const sx = Math.cos(a) * p * 4.6;
      const sy = -p * 31.0 + Math.sin(a) * p * 1.5;
      ctx.fillStyle = '#ffe173';
      ctx.font = `bold ${Math.round(p * 4.2)}px "JetBrains Mono", monospace`;
      ctx.textAlign = 'center';
      ctx.fillText('★', sx, sy);
    }
  }

  ctx.restore();
}

// ── Clamped Speech Bubble ──────────────────────────────────────────────────
function drawSpeechBubble(ctx, anchorX, anchorY, text, w, opts = {}) {
  const {
    bg = 'rgba(14, 18, 34, 0.92)',
    border = 'rgba(255, 224, 102, 0.65)',
    color = '#fffdf5',
    alpha = 1,
    fontSize = 12,
    tag = null,
  } = opts;
  if (alpha <= 0.02) return;

  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.font = `600 ${fontSize}px "Plus Jakarta Sans", system-ui, sans-serif`;

  const maxW = Math.min(w - 28, 250);
  const words = text.split(' ');
  const lines = [];
  let cur = '';
  for (const word of words) {
    const test = cur ? cur + ' ' + word : word;
    if (ctx.measureText(test).width > maxW - 24 && cur) {
      lines.push(cur);
      cur = word;
    } else {
      cur = test;
    }
  }
  if (cur) lines.push(cur);

  const lineH = fontSize + 6;
  const textW = Math.max(...lines.map((l) => ctx.measureText(l).width), 40);
  const bw = textW + 24;
  const bh = lines.length * lineH + 16 + (tag ? 14 : 0);

  const bx = clamp(anchorX - bw / 2, 12, w - bw - 12);
  const by = Math.max(138, anchorY - bh);

  ctx.fillStyle = bg;
  ctx.strokeStyle = border;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, bh, 12);
  ctx.fill();
  ctx.stroke();

  const tipX = clamp(anchorX, bx + 16, bx + bw - 16);
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.moveTo(tipX - 6, by + bh - 1);
  ctx.lineTo(tipX + 6, by + bh - 1);
  ctx.lineTo(tipX, by + bh + 8);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = border;
  ctx.beginPath();
  ctx.moveTo(tipX - 6, by + bh);
  ctx.lineTo(tipX, by + bh + 8);
  ctx.lineTo(tipX + 6, by + bh);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  let ty = by + 10 + lineH * 0.5;
  if (tag) {
    ctx.fillStyle = '#ffe066';
    ctx.font = `600 9.5px "Plus Jakarta Sans", system-ui, sans-serif`;
    ctx.fillText(tag, bx + bw / 2, by + 12);
    ty += 14;
    ctx.font = `600 ${fontSize}px "Plus Jakarta Sans", system-ui, sans-serif`;
  }
  ctx.fillStyle = color;
  for (const line of lines) {
    ctx.fillText(line, bx + bw / 2, ty);
    ty += lineH;
  }

  ctx.restore();
}

function drawStars(ctx, stars, w, h, t, maxYFrac = 0.65, tint = '#ffffff') {
  for (const s of stars) {
    const sy = s.y * h * maxYFrac;
    const tw = 0.35 + 0.65 * Math.abs(Math.sin(t * 2.1 + s.phase));
    ctx.fillStyle = tint;
    ctx.globalAlpha = tw * s.alpha;
    ctx.fillRect(Math.round(s.x * w), Math.round(sy), s.size, s.size);
  }
  ctx.globalAlpha = 1;
}

function drawPixelCloud(ctx, cx, cy, s, tint = '#fffdf8', rim = '#eae4f8') {
  ctx.save();
  ctx.translate(cx, cy);
  px(ctx, -46 * s, -6 * s, 92 * s, 22 * s, rim);
  px(ctx, -38 * s, -18 * s, 76 * s, 24 * s, tint);
  px(ctx, -22 * s, -28 * s, 44 * s, 20 * s, '#ffffff');
  px(ctx, -54 * s, 0, 108 * s, 14 * s, tint);
  ctx.restore();
}

function drawComicBurst(ctx, x, y, radius, spikes, color1, color2, label, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.sin(t * 14) * 0.08);
  ctx.beginPath();
  for (let i = 0; i < spikes * 2; i++) {
    const r = i % 2 === 0 ? radius : radius * 0.54;
    const a = (i / (spikes * 2)) * Math.PI * 2;
    const px0 = Math.cos(a) * r;
    const py0 = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px0, py0);
    else ctx.lineTo(px0, py0);
  }
  ctx.closePath();
  ctx.fillStyle = color1;
  ctx.fill();
  ctx.strokeStyle = color2;
  ctx.lineWidth = 3;
  ctx.stroke();

  if (label) {
    ctx.fillStyle = '#1b0b18';
    ctx.font = `700 ${Math.round(radius * 0.34)}px "JetBrains Mono", monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 0, 2);
  }
  ctx.restore();
}

// ── Main Story Renderer ────────────────────────────────────────────────────
class StoryRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.w = window.innerWidth;
    this.h = window.innerHeight;
    this.dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    this.particles = [];
    this.daisyData = createDaisyData();
    this.daisySprites = bakeDaisySprites(this.daisyData);
    this.daisyBgGrad = null;
    this.stars = Array.from({ length: 75 }, (_, i) => ({
      x: hash(i * 19.1),
      y: hash(i * 37.7),
      size: i % 4 === 0 ? 3 : 2,
      alpha: 0.4 + hash(i * 53.3) * 0.6,
      phase: hash(i * 89.7) * 6.28,
    }));
    this.feathers = Array.from({ length: 30 }, (_, i) => ({
      x: hash(i * 13.7),
      y: hash(i * 29.3),
      speed: 0.04 + hash(i * 47.1) * 0.055,
      sway: hash(i * 71.9) * 6.28,
      size: 6 + hash(i * 97.3) * 6,
      isDaisy: i % 3 === 0,
    }));
    this.leaves = Array.from({ length: 18 }, (_, i) => ({
      x: hash(i * 17.3),
      y: hash(i * 41.9),
      speed: 0.08 + hash(i * 67.1) * 0.09,
      phase: hash(i * 83.1) * 6.28,
      color: i % 2 === 0 ? '#e88b5a' : '#d9647a',
    }));
    this.resize();
  }

  rebakeDaisies() {
    this.daisySprites = bakeDaisySprites(this.daisyData);
  }

  resize() {
    this.w = window.innerWidth;
    this.h = window.innerHeight;
    this.dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    this.canvas.width = Math.round(this.w * this.dpr);
    this.canvas.height = Math.round(this.h * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

    // Cache Daisy studio background gradient once per resize (zero per-frame alloc!)
    const bg = this.ctx.createRadialGradient(
      this.w * 0.5, this.h * 0.45, 20,
      this.w * 0.5, this.h * 0.48, Math.max(this.w, this.h) * 0.8
    );
    bg.addColorStop(0, '#1e342d');
    bg.addColorStop(0.5, '#101b24');
    bg.addColorStop(1, '#070a12');
    this.daisyBgGrad = bg;
  }

  spawnDaisyBurst(cx, cy, count = 24) {
    const glyphs = ['🌼', '✦', '★', '✨', '❀'];
    const colors = ['#ffe470', '#ffffff', '#7ef0c0', '#ffeeb3', '#8ce8ff'];
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const spd = 65 + Math.random() * 175;
      this.particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 65,
        life: 1.0,
        decay: 0.45 + Math.random() * 0.38,
        glyph: glyphs[i % glyphs.length],
        color: colors[i % colors.length],
        size: 13 + Math.random() * 11,
      });
    }
  }

  updateParticles(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 95 * dt;
      pt.vx *= 0.985;
      pt.life -= pt.decay * dt;
      if (pt.life <= 0) this.particles.splice(i, 1);
    }
  }

  drawParticles() {
    const ctx = this.ctx;
    for (const pt of this.particles) {
      ctx.save();
      ctx.globalAlpha = clamp(pt.life, 0, 1);
      ctx.fillStyle = pt.color;
      ctx.font = `600 ${Math.round(pt.size)}px "JetBrains Mono", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(pt.glyph, pt.x, pt.y);
      ctx.restore();
    }
  }

  render(state, dt) {
    this.updateParticles(dt);
    const ctx = this.ctx;
    const w = this.w;
    const h = this.h;
    const t = state.sceneTime;
    const isMobile = w < 600;
    const charScale = isMobile ? clamp(w / 375, 0.92, 1.15) : clamp(Math.min(w, h) / 620, 1.08, 1.38);
    const groundY = isMobile ? h * 0.77 : h * 0.78;

    ctx.save();
    if (state.shake > 0.01) {
      const sx = (Math.random() - 0.5) * 16 * state.shake;
      const sy = (Math.random() - 0.5) * 14 * state.shake;
      ctx.translate(sx, sy);
    }

    switch (state.sceneId) {
      case 'meet':
        this.drawMeetScene(ctx, w, h, groundY, charScale, t, isMobile);
        break;
      case 'chat':
        this.drawChatScene(ctx, w, h, groundY, charScale, t, isMobile);
        break;
      case 'confess':
        this.drawConfessScene(ctx, w, h, groundY, charScale, t, isMobile);
        break;
      case 'betrayal':
        this.drawBetrayalScene(ctx, w, h, groundY, charScale, t, isMobile);
        break;
      case 'revenge':
        this.drawRevengeScene(ctx, w, h, groundY, charScale, t, isMobile);
        break;
      case 'heaven':
        this.drawHeavenScene(ctx, w, h, groundY, charScale, t, isMobile);
        break;
      case 'daisy':
        this.drawDaisyScene(ctx, w, h, t, state.zoom, isMobile);
        break;
      case 'accepted':
        this.drawAcceptedScene(ctx, w, h, groundY, charScale, t, isMobile);
        break;
      case 'forced':
        this.drawForcedScene(ctx, w, h, groundY, charScale, t, isMobile);
        break;
    }

    this.drawParticles();
    ctx.restore();
  }

  // ── SCENE 1: Samimi İlk Tanışma & Yaş Yalanı ─────────────────────────────
  drawMeetScene(ctx, w, h, groundY, s, t, isMobile) {
    const sky = ctx.createLinearGradient(0, 0, 0, groundY);
    sky.addColorStop(0, '#0f162e');
    sky.addColorStop(0.55, '#1d284d');
    sky.addColorStop(1, '#31436e');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    drawStars(ctx, this.stars, w, h, t, 0.52, '#fff5d6');

    ctx.fillStyle = '#fff2c2';
    ctx.beginPath();
    ctx.arc(w * 0.82, h * 0.25, isMobile ? 22 : 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#141e3b';
    ctx.beginPath();
    ctx.arc(w * 0.82 + 9, h * 0.25 - 5, isMobile ? 19 : 26, 0, Math.PI * 2);
    ctx.fill();

    // City street silhouette
    ctx.fillStyle = '#12182d';
    const bCount = isMobile ? 7 : 12;
    for (let i = 0; i < bCount; i++) {
      const bw = w / bCount + 4;
      const bh = 65 + hash(i * 17.3) * 95;
      const bx = i * (w / bCount) - 2;
      ctx.fillRect(bx, groundY - bh, bw, bh);
      ctx.fillStyle = 'rgba(255, 224, 130, 0.35)';
      for (let wy = groundY - bh + 12; wy < groundY - 22; wy += 18) {
        for (let wx = bx + 10; wx < bx + bw - 14; wx += 14) {
          if (hash(wx * 3 + wy * 7) > 0.45) ctx.fillRect(wx, wy, 6, 8);
        }
      }
      ctx.fillStyle = '#12182d';
    }

    // Warm street string lights
    const lightY = groundY - (isMobile ? 155 : 190);
    ctx.strokeStyle = 'rgba(255, 232, 165, 0.3)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, lightY - 12);
    ctx.quadraticCurveTo(w * 0.5, lightY + 26, w, lightY - 12);
    ctx.stroke();

    const bulbs = isMobile ? 9 : 15;
    for (let i = 1; i < bulbs; i++) {
      const u = i / bulbs;
      const lx = u * w;
      const ly = (1 - u) * (1 - u) * (lightY - 12) + 2 * (1 - u) * u * (lightY + 26) + u * u * (lightY - 12);
      const glow = 0.65 + 0.35 * Math.sin(t * 3 + i);
      ctx.fillStyle = `rgba(255, 226, 130, ${glow * 0.24})`;
      ctx.beginPath();
      ctx.arc(lx, ly, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = i % 2 === 0 ? '#ffe073' : '#7ef0c0';
      ctx.fillRect(lx - 2.5, ly - 2.5, 5, 5);
    }

    const gGrad = ctx.createLinearGradient(0, groundY, 0, h);
    gGrad.addColorStop(0, '#1d2238');
    gGrad.addColorStop(1, '#0c0f1c');
    ctx.fillStyle = gGrad;
    ctx.fillRect(0, groundY, w, h - groundY);
    px(ctx, 0, groundY, w, 3, 'rgba(255, 224, 130, 0.25)');

    const walkP = smoothstep(0, 1.8, t);
    const gap = isMobile ? Math.min(w * 0.21, 76) : Math.min(w * 0.16, 130);
    const boyX = lerp(w * 0.12, w * 0.5 - gap, walkP);
    const girlX = lerp(w * 0.88, w * 0.5 + gap, walkP);
    const walking = walkP < 0.98;

    drawBoy(ctx, boyX, groundY, s, t, { facing: 1, walking, waving: !walking && t < 4.4, happy: !walking });
    drawGirl(ctx, girlX, groundY, s, t, { facing: -1, walking, happy: !walking });

    const bubbleY = groundY - 96 * s;
    const fSize = isMobile ? 11 : 12.5;
    if (t >= 1.7 && t < 4.4) {
      drawSpeechBubble(ctx, boyX, bubbleY, 'Selam Miu! Naber, tanıştığımıza memnun oldum :)', w, {
        alpha: smoothstep(1.7, 2.0, t),
        fontSize: fSize,
      });
    } else if (t >= 4.4 && t < 8.4) {
      drawSpeechBubble(ctx, girlX, bubbleY, 'Selam! Yaşım mı? Büyüğüm tabii ki ya 😇', w, {
        alpha: smoothstep(4.4, 4.7, t),
        border: 'rgba(126, 240, 192, 0.82)',
        fontSize: fSize,
        tag: '(fena yalan atıyor 🤭)',
      });
    } else if (t >= 8.4) {
      drawSpeechBubble(ctx, girlX, bubbleY - 4, 'Kesin yedi haha 😌', w, {
        alpha: smoothstep(8.4, 8.8, t) * 0.92,
        border: 'rgba(126, 240, 192, 0.6)',
        fontSize: fSize - 1,
      });
      drawSpeechBubble(ctx, boyX, bubbleY - (isMobile ? 48 : 0), 'İyiymiş valla, gel otur iki muhabbet edelim ☕', w, {
        alpha: smoothstep(8.5, 8.9, t),
        fontSize: fSize,
      });
    }
  }

  // ── SCENE 2: Sabaha Kadar Samimi Muhabbet & Kahkahalar ───────────────────
  drawChatScene(ctx, w, h, groundY, s, t, isMobile) {
    const sky = ctx.createLinearGradient(0, 0, 0, groundY);
    sky.addColorStop(0, '#0a1026');
    sky.addColorStop(0.5, '#192347');
    sky.addColorStop(1, '#2d3963');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    drawStars(ctx, this.stars, w, h, t, 0.62, '#fff0c2');

    const hourProg = clamp(t / 10, 0, 1);
    const moonX = lerp(w * 0.18, w * 0.82, hourProg);
    const moonY = h * 0.32 - Math.sin(hourProg * Math.PI) * (isMobile ? 35 : 55);
    ctx.fillStyle = 'rgba(255, 232, 165, 0.18)';
    ctx.beginPath();
    ctx.arc(moonX, moonY, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff1c2';
    ctx.beginPath();
    ctx.arc(moonX, moonY, 18, 0, Math.PI * 2);
    ctx.fill();

    const times = ['22:15', '23:40', '01:20', '03:05', '04:45'];
    const timeIdx = Math.min(times.length - 1, Math.floor(t / 2.2));
    ctx.save();
    ctx.fillStyle = 'rgba(10, 14, 28, 0.76)';
    ctx.strokeStyle = 'rgba(255, 224, 102, 0.48)';
    ctx.lineWidth = 1.2;
    const tx = w * 0.5;
    const ty = groundY - (isMobile ? 166 : 196);
    ctx.beginPath();
    ctx.roundRect(tx - 64, ty - 14, 128, 28, 14);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffe073';
    ctx.font = '600 11px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`🕒 saat · ${times[timeIdx]}`, tx, ty);
    ctx.restore();

    ctx.fillStyle = '#181c30';
    ctx.fillRect(0, groundY, w, h - groundY);
    px(ctx, 0, groundY, w, 3, 'rgba(126, 240, 192, 0.28)');

    const tableX = w * 0.5;
    px(ctx, tableX - 24 * s, groundY - 26 * s, 48 * s, 4 * s, '#6b4232');
    px(ctx, tableX - 3 * s, groundY - 22 * s, 6 * s, 22 * s, '#4a2c22');
    px(ctx, tableX - 14 * s, groundY - 3 * s, 28 * s, 3 * s, '#3b221a');
    px(ctx, tableX - 16 * s, groundY - 33 * s, 8 * s, 7 * s, '#ffe066');
    px(ctx, tableX + 8 * s,  groundY - 33 * s, 8 * s, 7 * s, '#7ef0c0');
    for (let i = 0; i < 3; i++) {
      const sy = ((t * 1.4 + i * 0.33) % 1) * 14 * s;
      const sa = 1 - sy / (14 * s);
      ctx.fillStyle = `rgba(255, 255, 255, ${sa * 0.55})`;
      ctx.fillRect(tableX - 13 * s + Math.sin(t * 4 + i) * 2, groundY - 35 * s - sy, 3, 3);
      ctx.fillRect(tableX + 11 * s + Math.cos(t * 4 + i) * 2, groundY - 35 * s - sy, 3, 3);
    }

    const gap = isMobile ? Math.min(w * 0.25, 88) : Math.min(w * 0.17, 136);
    const boyX = w * 0.5 - gap;
    const girlX = w * 0.5 + gap;

    drawBoy(ctx, boyX, groundY, s, t, { facing: 1, happy: true });
    drawGirl(ctx, girlX, groundY, s, t, { facing: -1, laughing: true });

    // Pure friendly laugh & chat emotes (no flirty hearts!)
    const emotes = ['😂', '💬', 'haha', '☕', '✨', '🤣'];
    for (let i = 0; i < 7; i++) {
      const cycle = (t * 0.42 + i * 0.19) % 1;
      const ex = w * 0.5 + Math.sin(t * 2.2 + i * 1.9) * (gap * 0.65);
      const ey = groundY - 45 * s - cycle * (isMobile ? 95 : 120);
      ctx.save();
      ctx.globalAlpha = Math.sin(cycle * Math.PI) * 0.9;
      ctx.fillStyle = i % 2 === 0 ? '#ffe073' : '#7ef0c0';
      ctx.font = `600 ${isMobile ? 12 : 14}px "JetBrains Mono", sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText(emotes[i % emotes.length], ex, ey);
      ctx.restore();
    }

    const bubbleY = groundY - 96 * s;
    const fSize = isMobile ? 11 : 12.5;
    const phase = Math.floor(t / 3.2) % 3;
    if (phase === 0) {
      drawSpeechBubble(ctx, girlX, bubbleY, 'HAHAHA cidden mi?! Çok iyiymiş 😂', w, {
        border: 'rgba(126, 240, 192, 0.85)',
        fontSize: fSize,
      });
    } else if (phase === 1) {
      drawSpeechBubble(ctx, boyX, bubbleY, 'Saat 4 olmuş ya muhabbet acayip sardı! ☕', w, {
        fontSize: fSize,
      });
    } else {
      drawSpeechBubble(ctx, girlX, bubbleY, 'Kafa dengisin valla hiç sıkılmadım 😂', w, {
        border: 'rgba(126, 240, 192, 0.85)',
        fontSize: fSize,
      });
    }
  }

  // ── SCENE 3: Ertesi Gün — İtiraf ─────────────────────────────────────────
  drawConfessScene(ctx, w, h, groundY, s, t, isMobile) {
    const sky = ctx.createLinearGradient(0, 0, 0, groundY);
    sky.addColorStop(0, '#1d1b36');
    sky.addColorStop(0.55, '#463052');
    sky.addColorStop(1, '#7a4b56');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    drawPixelCloud(ctx, w * 0.22 + Math.sin(t * 0.4) * 14, h * 0.28, isMobile ? 0.65 : 0.85, '#66496b', '#4d3654');
    drawPixelCloud(ctx, w * 0.78 - Math.sin(t * 0.35) * 14, h * 0.24, isMobile ? 0.7 : 0.9, '#734f6e', '#573a56');

    for (const lf of this.leaves) {
      const lx = ((lf.x - t * lf.speed) % 1 + 1) % 1 * w;
      const ly = lf.y * groundY + Math.sin(t * 3 + lf.phase) * 14;
      px(ctx, lx, ly, 6, 3, lf.color);
    }

    ctx.fillStyle = '#22192b';
    ctx.fillRect(0, groundY, w, h - groundY);
    px(ctx, 0, groundY, w, 3, 'rgba(255, 190, 140, 0.3)');

    const gap = isMobile ? Math.min(w * 0.22, 80) : Math.min(w * 0.16, 130);
    const boyX = w * 0.5 - gap;
    const girlX = w * 0.5 + gap;
    const boyShocked = t >= 5.2;

    drawBoy(ctx, boyX, groundY, s, t, { facing: 1, shocked: boyShocked });
    drawGirl(ctx, girlX, groundY, s, t, { facing: -1, nervous: true });

    if (boyShocked) {
      const pop = smoothstep(5.2, 5.45, t);
      ctx.save();
      ctx.translate(boyX, groundY - 94 * s);
      ctx.scale(pop, pop);
      drawComicBurst(ctx, 0, -10, isMobile ? 22 : 26, 8, '#ff4d6d', '#ffe173', '?!', t);
      ctx.restore();
    }

    const bubbleY = groundY - 98 * s;
    const fSize = isMobile ? 11 : 12.5;
    if (t < 2.6) {
      drawSpeechBubble(ctx, girlX, bubbleY, 'Şey... dün sana bir konuda yalan attım...', w, {
        alpha: smoothstep(0.2, 0.5, t),
        border: 'rgba(255, 200, 120, 0.8)',
        fontSize: fSize,
      });
    } else if (t < 5.2) {
      drawSpeechBubble(ctx, girlX, bubbleY, 'Yaşımı salladım, özür dilerim ya 😅', w, {
        border: 'rgba(255, 200, 120, 0.85)',
        fontSize: fSize,
      });
    } else {
      drawSpeechBubble(ctx, boyX, bubbleY - 26, 'NE?! Sabaha kadar inandım resmen... 😤', w, {
        alpha: smoothstep(5.25, 5.5, t),
        border: 'rgba(255, 85, 110, 0.9)',
        fontSize: fSize,
      });
    }
  }

  // ── SCENE 4: Bıçaklama & Kızın Melek Olması ──────────────────────────────
  drawBetrayalScene(ctx, w, h, groundY, s, t, isMobile) {
    const ascendP = smoothstep(3.0, 5.4, t);
    const sky = ctx.createLinearGradient(0, 0, 0, groundY);
    sky.addColorStop(0, ascendP > 0.3 ? '#1a1e3d' : '#260814');
    sky.addColorStop(0.55, ascendP > 0.3 ? '#2f3463' : '#4f0f24');
    sky.addColorStop(1, ascendP > 0.3 ? '#56598a' : '#2b0915');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    if (t < 3.4) {
      const lineAlpha = (1 - smoothstep(2.6, 3.4, t)) * 0.32;
      ctx.save();
      ctx.translate(w * 0.5, groundY - 45 * s);
      ctx.strokeStyle = `rgba(255, 120, 135, ${lineAlpha})`;
      ctx.lineWidth = 2;
      for (let i = 0; i < 28; i++) {
        const a = (i / 28) * Math.PI * 2 + t * 0.9;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 90, Math.sin(a) * 90);
        ctx.lineTo(Math.cos(a) * Math.max(w, h), Math.sin(a) * Math.max(w, h));
        ctx.stroke();
      }
      ctx.restore();
    }

    ctx.fillStyle = '#1b0f21';
    ctx.fillRect(0, groundY, w, h - groundY);
    px(ctx, 0, groundY, w, 3, 'rgba(255, 130, 145, 0.35)');

    const gap = isMobile ? Math.min(w * 0.24, 84) : Math.min(w * 0.18, 140);
    const girlX = w * 0.5 + gap * 0.85;
    let boyX = w * 0.5 - gap;
    if (t >= 1.2 && t < 2.2) {
      boyX = lerp(w * 0.5 - gap, girlX - 38 * s, smoothstep(1.2, 1.75, t));
    } else if (t >= 2.2) {
      boyX = lerp(girlX - 38 * s, w * 0.5 - gap, smoothstep(2.2, 3.1, t));
    }

    if (t >= 2.8) {
      const beamAlpha = smoothstep(2.8, 3.5, t) * (1 - smoothstep(5.8, 7.2, t) * 0.45);
      const beamGrad = ctx.createLinearGradient(girlX, 0, girlX, groundY);
      beamGrad.addColorStop(0, `rgba(255, 240, 165, ${beamAlpha * 0.65})`);
      beamGrad.addColorStop(1, `rgba(255, 220, 140, ${beamAlpha * 0.08})`);
      ctx.fillStyle = beamGrad;
      ctx.fillRect(girlX - 44 * s, 0, 88 * s, groundY);

      for (let i = 0; i < 16; i++) {
        const cyc = (t * 0.7 + i * 0.13) % 1;
        const sx = girlX + (hash(i * 19.7) - 0.5) * 68 * s;
        const sy = groundY - cyc * (groundY * 0.78);
        ctx.fillStyle = `rgba(255, 248, 200, ${(1 - cyc) * beamAlpha})`;
        ctx.fillRect(sx, sy, 4, 4);
      }
    }

    const girlFainted = t >= 1.7 && t < 3.4;
    const girlIsAngel = t >= 3.4;
    const girlFloatY = girlIsAngel ? -lerp(0, isMobile ? 62 : 76, smoothstep(3.4, 5.2, t)) : 0;

    drawBoy(ctx, boyX, groundY, s, t, {
      facing: 1,
      angry: t < 3.4,
      holdingKnife: t < 3.2,
      shocked: t >= 4.4,
    });
    drawGirl(ctx, girlX, groundY, s, t, {
      facing: -1,
      nervous: t < 1.7,
      fainted: girlFainted,
      angel: girlIsAngel,
      angryAngel: girlIsAngel,
      floatY: girlFloatY,
    });

    if (t >= 1.65 && t < 2.75) {
      ctx.save();
      ctx.globalAlpha = 1 - smoothstep(2.2, 2.75, t);
      drawComicBurst(ctx, girlX - 10, groundY - 36 * s, isMobile ? 38 : 48, 11, '#ffdf6b', '#ff3d68', '-9999!', t);
      ctx.restore();
    }

    const fSize = isMobile ? 11 : 12.5;
    if (t < 1.65) {
      drawSpeechBubble(ctx, boyX, groundY - 98 * s, 'YALAN HA?! AL BAKALIM! 😈', w, {
        border: 'rgba(255, 80, 105, 0.9)',
        fontSize: fSize,
      });
    } else if (t >= 3.8 && t < 6.4) {
      drawSpeechBubble(ctx, girlX, groundY + girlFloatY - 98 * s, 'Beni bıçakladın ha... BEKLE SEN! 😇⚡', w, {
        alpha: smoothstep(3.8, 4.1, t),
        border: 'rgba(255, 224, 120, 0.95)',
        fontSize: fSize,
      });
    } else if (t >= 6.4) {
      drawSpeechBubble(ctx, girlX, groundY + girlFloatY - 98 * s, 'Görürsün şimdi! ⚡', w, {
        border: 'rgba(255, 224, 120, 0.95)',
        fontSize: fSize,
      });
      drawSpeechBubble(ctx, boyX, groundY - 98 * s, 'Eyvah... melek oldu ya 😅', w, {
        alpha: smoothstep(6.4, 6.8, t),
        fontSize: fSize,
      });
    }
  }

  // ── SCENE 5: Meleğin İntikamı ────────────────────────────────────────────
  drawRevengeScene(ctx, w, h, groundY, s, t, isMobile) {
    const ascendP = smoothstep(4.2, 6.4, t);
    const sky = ctx.createLinearGradient(0, 0, 0, groundY);
    sky.addColorStop(0, ascendP > 0.4 ? '#1e2c5c' : '#111630');
    sky.addColorStop(0.55, ascendP > 0.4 ? '#3d538a' : '#262b5c');
    sky.addColorStop(1, ascendP > 0.4 ? '#6d82b0' : '#403c75');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    drawStars(ctx, this.stars, w, h, t, 0.6, '#fff4cc');
    drawPixelCloud(ctx, w * 0.2, h * 0.26, isMobile ? 0.65 : 0.85, '#e8efff', '#c4d5f5');
    drawPixelCloud(ctx, w * 0.8, h * 0.24, isMobile ? 0.7 : 0.9, '#eef5ff', '#ccdcf7');

    ctx.fillStyle = '#191d36';
    ctx.fillRect(0, groundY, w, h - groundY);
    px(ctx, 0, groundY, w, 3, 'rgba(255, 224, 130, 0.35)');

    const gap = isMobile ? Math.min(w * 0.22, 80) : Math.min(w * 0.16, 130);
    const girlX = w * 0.5 + gap * 0.75;
    const girlFloatY = -(isMobile ? 96 : 118) + Math.sin(t * 3.0) * 8;

    let boyX = w * 0.5 - gap * 0.8;
    let boyFacing = 1;
    if (t < 2.35) {
      const panic = Math.sin(t * 5.2);
      boyX = w * 0.5 - gap * 0.6 + panic * (isMobile ? 42 : 70);
      boyFacing = Math.cos(t * 5.2) >= 0 ? 1 : -1;
    }

    const boyDizzy = t >= 2.45 && t < 4.3;
    const boyAngel = t >= 4.3;
    const boyFloatY = boyAngel ? -lerp(0, isMobile ? 86 : 104, smoothstep(4.3, 6.2, t)) : 0;

    drawGirl(ctx, girlX, groundY, s, t, {
      facing: -1,
      angel: true,
      angryAngel: t < 4.6,
      happy: t >= 4.6,
      floatY: girlFloatY,
    });

    if (t >= 2.15 && t < 3.05) {
      ctx.save();
      ctx.globalAlpha = 1 - smoothstep(2.75, 3.05, t);
      const sx = girlX - 18 * s;
      const sy = groundY + girlFloatY - 58 * s;
      const ex = boyX;
      const ey = groundY - 30 * s;

      ctx.strokeStyle = '#7ef0c0';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      for (let i = 1; i <= 5; i++) {
        const u = i / 6;
        const jx = (i % 2 === 0 ? 1 : -1) * 18;
        ctx.lineTo(lerp(sx, ex, u) + jx, lerp(sy, ey, u));
      }
      ctx.lineTo(ex, ey);
      ctx.stroke();

      ctx.strokeStyle = '#fff9c4';
      ctx.lineWidth = 4;
      ctx.stroke();

      drawComicBurst(ctx, ex, ey, isMobile ? 36 : 44, 10, '#fff394', '#5cd6a6', 'ZAP! ⚡', t);
      ctx.restore();
    }

    if (t >= 3.9) {
      const bAlpha = smoothstep(3.9, 4.5, t) * (1 - smoothstep(6.2, 7.6, t) * 0.5);
      const bGrad = ctx.createLinearGradient(boyX, 0, boyX, groundY);
      bGrad.addColorStop(0, `rgba(255, 238, 160, ${bAlpha * 0.65})`);
      bGrad.addColorStop(1, `rgba(255, 220, 140, ${bAlpha * 0.08})`);
      ctx.fillStyle = bGrad;
      ctx.fillRect(boyX - 42 * s, 0, 84 * s, groundY);
    }

    drawBoy(ctx, boyX, groundY, s, t, {
      facing: boyFacing,
      running: t < 2.35,
      dizzy: boyDizzy,
      angel: boyAngel,
      happy: boyAngel,
      floatY: boyFloatY,
    });

    const fSize = isMobile ? 11 : 12.5;
    if (t < 2.2) {
      drawSpeechBubble(ctx, boyX, groundY - 96 * s, 'Aaa bekle şaka yaptım!! 😱', w, { fontSize: fSize });
      drawSpeechBubble(ctx, girlX, groundY + girlFloatY - 96 * s, 'Ödeştik! Şimdi sıra sende! 😇⚡', w, {
        border: 'rgba(255, 220, 120, 0.9)',
        fontSize: fSize,
      });
    } else if (t >= 5.0) {
      drawSpeechBubble(ctx, boyX, groundY + boyFloatY - 96 * s, 'Vay be... kanatlar yakıştı ama 😅', w, {
        alpha: smoothstep(5.0, 5.4, t),
        fontSize: fSize,
      });
      if (t >= 6.4) {
        drawSpeechBubble(ctx, girlX, groundY + girlFloatY - 96 * s, 'Hadi gel bulutlara çıkıyoruz 😂', w, {
          alpha: smoothstep(6.4, 6.8, t),
          border: 'rgba(126, 240, 192, 0.9)',
          fontSize: fSize,
        });
      }
    }
  }

  // ── SCENE 6: Bulutlarda Samimi İki Melek (Friendly, NOT Flirty!) ─────────
  drawHeavenScene(ctx, w, h, groundY, s, t, isMobile) {
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#233b7a');
    sky.addColorStop(0.42, '#4f82c4');
    sky.addColorStop(0.78, '#9fd4eb');
    sky.addColorStop(1, '#fff3cf');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // Golden sunbeams
    ctx.save();
    ctx.translate(w * 0.5, h * 0.14);
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI + 0.12 + Math.sin(t * 0.4 + i) * 0.04;
      const rayG = ctx.createLinearGradient(0, 0, Math.cos(a) * h, Math.sin(a) * h);
      rayG.addColorStop(0, 'rgba(255, 250, 200, 0.24)');
      rayG.addColorStop(1, 'rgba(255, 250, 200, 0)');
      ctx.fillStyle = rayG;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a - 0.07) * h * 1.2, Math.sin(a - 0.07) * h * 1.2);
      ctx.lineTo(Math.cos(a + 0.07) * h * 1.2, Math.sin(a + 0.07) * h * 1.2);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    drawStars(ctx, this.stars, w, h, t, 0.55, '#fffde0');

    drawPixelCloud(ctx, ((w * 0.15 + t * 8) % (w + 140)) - 70, h * 0.34, isMobile ? 0.65 : 0.9, '#ffffff', '#dceeff');
    drawPixelCloud(ctx, ((w * 0.78 - t * 6) % (w + 140) + w + 140) % (w + 140) - 70, h * 0.28, isMobile ? 0.72 : 1.0, '#ffffff', '#e4f2ff');

    const cloudY = groundY - (isMobile ? 22 : 28);
    const cloudBob = Math.sin(t * 2.1) * 5;
    drawPixelCloud(ctx, w * 0.5, cloudY + cloudBob + 22, isMobile ? 1.75 : 2.35, '#ffffff', '#ffe8a8');
    drawPixelCloud(ctx, w * 0.16, h * 0.88, isMobile ? 1.2 : 1.6, '#f8fbff', '#dcedff');
    drawPixelCloud(ctx, w * 0.84, h * 0.90, isMobile ? 1.3 : 1.7, '#f8fbff', '#dcedff');

    // Friendly side-by-side spacing (chilling on the cloud like best buddies!)
    const buddyGap = isMobile ? 36 * s : 44 * s;
    const boyX = w * 0.5 - buddyGap;
    const girlX = w * 0.5 + buddyGap;

    drawBoy(ctx, boyX, cloudY + cloudBob, s * 1.06, t, { facing: 1, angel: true, happy: true, floatY: -6 });
    drawGirl(ctx, girlX, cloudY + cloudBob, s * 1.06, t, { facing: -1, angel: true, laughing: true, floatY: -6 });

    // Friendly floating golden sparkle star between them
    ctx.save();
    ctx.translate(w * 0.5, cloudY + cloudBob - 62 * s);
    ctx.fillStyle = '#ffe270';
    ctx.font = `700 ${isMobile ? 22 : 26}px "JetBrains Mono", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('✦', 0, Math.sin(t * 3.5) * 4);
    ctx.restore();

    // Drifting white feathers & mini daisies
    for (const f of this.feathers) {
      const fx = f.x * w + Math.sin(t * 1.6 + f.sway) * 26;
      const fy = ((f.y + t * f.speed) % 1) * h;
      ctx.save();
      ctx.globalAlpha = 0.78;
      if (f.isDaisy) {
        ctx.font = `600 ${Math.round(f.size + 4)}px sans-serif`;
        ctx.fillText('🌼', fx, fy);
      } else {
        ctx.translate(fx, fy);
        ctx.rotate(Math.sin(t * 2 + f.sway) * 0.6);
        px(ctx, -f.size * 0.5, -2, f.size, 4, '#ffffff');
      }
      ctx.restore();
    }

    const bubbleY = cloudY + cloudBob - 108 * s;
    const fSize = isMobile ? 11 : 12.5;
    const beat = Math.floor(t / 3.4) % 3;
    if (beat === 0) {
      drawSpeechBubble(ctx, girlX, bubbleY, 'Artık yaş yalanı yok, söz kanka 😂', w, {
        bg: 'rgba(18, 28, 52, 0.88)',
        border: 'rgba(255, 224, 112, 0.9)',
        fontSize: fSize,
      });
    } else if (beat === 1) {
      drawSpeechBubble(ctx, boyX, bubbleY, 'Bıçak da yok, ödeştik zaten 😅', w, {
        bg: 'rgba(18, 28, 52, 0.88)',
        border: 'rgba(126, 240, 192, 0.9)',
        fontSize: fSize,
      });
    } else {
      drawSpeechBubble(ctx, w * 0.5, bubbleY - 4, 'Bulutlarda kafa dengi iki melek ☁️✨', w, {
        bg: 'rgba(18, 28, 52, 0.9)',
        border: 'rgba(255, 224, 112, 0.95)',
        fontSize: fSize,
      });
    }
  }

  // ── SCENE 7: Ultra-Smooth 60FPS Efektli Papatya Açılışı & "MİU" Zoom Portalı ──
  drawDaisyScene(ctx, w, h, t, zoom, isMobile) {
    // Cached studio gradient (0 allocations per frame!)
    ctx.fillStyle = this.daisyBgGrad || '#0e1920';
    ctx.fillRect(0, 0, w, h);

    if (zoom < 0.72) {
      drawStars(ctx, this.stars, w, h, t, 0.95, '#fff5c4');
    }

    const cx = w * 0.5;
    const cy = isMobile ? h * 0.46 : h * 0.49;

    const baseFit = isMobile ? Math.min(w / 370, h / 630) : Math.min(w / 530, h / 640);
    const zoomScale = Math.pow(13.5, zoom);
    const totalScale = baseFit * zoomScale;
    const camShiftY = lerp(24, 64, smoothstep(0.05, 0.62, zoom));

    // 1) Swirling 3D Stardust / Golden Pollen Entrance (only drawn while visible, 0 cost after t > 2.5!)
    if (t < 2.6 && zoom < 0.55) {
      const spFade = 1 - smoothstep(1.3, 2.55, t);
      ctx.save();
      ctx.translate(cx, cy);
      for (const sp of this.daisyData.sparkles) {
        const localP = smoothstep(sp.delay, sp.delay + 1.0, t);
        const orbitA = sp.ang + sp.dir * (1 - localP) * 4.6 + t * 0.35;
        const sx = lerp(Math.cos(orbitA) * sp.rad, sp.tx, localP) * baseFit;
        const sy = lerp(sp.y0, sp.ty, localP) * baseFit;
        ctx.globalAlpha = spFade * 0.85;
        ctx.fillStyle = sp.col;
        ctx.fillRect(sx - sp.size * 0.5, sy - sp.size * 0.5, sp.size, sp.size);
      }
      ctx.restore();
      ctx.globalAlpha = 1;
    }

    // 2) Lightweight pre-baked daisy layers — outer rings fade out cleanly during deep zoom (zero lag!)
    const sp = this.daisySprites;
    const sway = Math.sin(t * 1.45) * 0.022 * (1 - zoom * 0.9);
    const outerFade = 1 - smoothstep(0.28, 0.56, zoom);

    if (outerFade > 0.02) {
      const drawOuter = (img, pScale, ang) => {
        if (pScale <= 0.01) return;
        ctx.save();
        ctx.globalAlpha = outerFade;
        ctx.translate(cx, cy);
        ctx.rotate(ang);
        ctx.scale(totalScale * pScale, totalScale * pScale);
        ctx.translate(0, camShiftY);
        ctx.drawImage(img, -sp.OX, -sp.OY, sp.W, sp.H);
        ctx.restore();
      };
      drawOuter(sp.foliage, smoothstep(0.25, 1.05, t), sway);
      drawOuter(sp.ring2, smoothstep(0.55, 1.35, t), sway * 1.08);
      drawOuter(sp.ring1, smoothstep(0.85, 1.65, t), sway * 1.15);
    }

    // Tightly cropped Hero Center Daisy (fades cleanly into golden heart vector at deepest zoom)
    const pRing0 = smoothstep(1.05, 1.85, t);
    const heroEase = pRing0 < 1 ? pRing0 * (1 + Math.sin(pRing0 * Math.PI) * 0.13) : 1;
    const heroFade = 1 - smoothstep(0.68, 0.92, zoom);
    if (heroEase > 0.01 && heroFade > 0.02) {
      ctx.save();
      ctx.globalAlpha = heroFade;
      ctx.translate(cx, cy);
      ctx.rotate(sway * 0.8);
      ctx.scale(totalScale * heroEase, totalScale * heroEase);
      ctx.translate(0, camShiftY - 64);
      ctx.drawImage(sp.ring0, -sp.HW * 0.5, -sp.HH * 0.5, sp.HW, sp.HH);
      ctx.restore();
    }

    // Deep-zoom warm golden pollen heart backdrop (pure fast fill — butter-smooth at 13x zoom!)
    if (zoom > 0.42) {
      const heartA = smoothstep(0.42, 0.72, zoom);
      ctx.save();
      ctx.globalAlpha = heartA;
      ctx.fillStyle = '#d68a10';
      ctx.fillRect(0, 0, w, h);
      const rg = ctx.createRadialGradient(cx, cy, 12, cx, cy, Math.max(w, h) * 0.6);
      rg.addColorStop(0, '#ffe87a');
      rg.addColorStop(0.55, '#e89d18');
      rg.addColorStop(1, '#8c4e04');
      ctx.fillStyle = rg;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }

    // 3) Glowing Pixel-Gem "MİU" + Luxurious Playfair/Cinzel Emblem inside the Hero Daisy Heart!
    const miuAlpha = smoothstep(1.45, 2.05, t) * (0.55 + 0.45 * smoothstep(0.1, 0.52, zoom));
    if (miuAlpha > 0.02) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(totalScale, totalScale);
      ctx.translate(0, camShiftY);

      for (const pxPt of this.daisyData.miuPixels) {
        const tw = 0.86 + 0.14 * Math.sin(t * 4.2 + pxPt.phase);
        ctx.globalAlpha = miuAlpha * tw;
        // Rich dark-amber pixel shadow + luminous diamond-ivory gem pixel!
        ctx.fillStyle = '#5c2c00';
        ctx.fillRect(pxPt.x + 0.22, pxPt.y + 0.24, 1.38, 1.38);
        ctx.fillStyle = '#fffef2';
        ctx.fillRect(pxPt.x, pxPt.y, 1.32, 1.32);
        ctx.fillStyle = '#ffe58a';
        ctx.fillRect(pxPt.x + 0.15, pxPt.y + 0.9, 1.0, 0.35);
      }

      // Elegant Playfair Display + Cinzel editorial signature underneath pixel "MİU"
      if (zoom > 0.3) {
        const subA = smoothstep(0.3, 0.55, zoom) * (1 - smoothstep(0.84, 0.96, zoom));
        ctx.globalAlpha = subA;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        ctx.fillStyle = '#633000';
        ctx.font = 'italic 700 3.3px "Playfair Display", Georgia, serif';
        ctx.fillText('✦ MİU ✦', 0.14, -53.6);
        ctx.fillStyle = '#fffdf0';
        ctx.fillText('✦ MİU ✦', 0, -53.75);

        ctx.fillStyle = '#fff5cc';
        ctx.font = '600 1.85px "Plus Jakarta Sans", system-ui, sans-serif';
        ctx.fillText('resmî sözleşme zarfı açılıyor…', 0, -50.1);
      }
      ctx.restore();
      ctx.globalAlpha = 1;
    }

    // 4) Soft golden portal flash right before envelope unlocks (zoom > 0.8)
    if (zoom > 0.8) {
      const pA = smoothstep(0.8, 1.0, zoom);
      ctx.fillStyle = `rgba(255, 245, 198, ${pA * 0.85})`;
      ctx.fillRect(0, 0, w, h);
    }

    // Gentle floating daisy petals (lightweight 10 petals)
    if (t > 1.2 && zoom < 0.55) {
      for (let i = 0; i < 10; i++) {
        const fx = ((hash(i * 23.1) + t * 0.025) % 1) * w;
        const fy = ((hash(i * 41.7) + t * (0.04 + hash(i * 7) * 0.04)) % 1) * h;
        ctx.save();
        ctx.globalAlpha = 0.5 * (1 - zoom * 1.4);
        ctx.translate(fx, fy);
        ctx.rotate(t * 1.1 + i);
        ctx.fillStyle = i % 3 === 0 ? '#ffe066' : '#ffffff';
        ctx.beginPath();
        ctx.ellipse(0, 0, 5, 2.2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
  }

  // ── ENDING A: Sözleşmeyi Kabul Etti! ─────────────────────────────────────
  drawAcceptedScene(ctx, w, h, groundY, s, t, isMobile) {
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#1c3b6b');
    sky.addColorStop(0.48, '#4e8bc4');
    sky.addColorStop(1, '#fff1bd');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    drawStars(ctx, this.stars, w, h, t, 0.48, '#fffde6');

    // Radiant sky badge (zero shadowBlur for 60fps!)
    ctx.save();
    ctx.font = `700 ${isMobile ? 20 : 28}px "Cinzel", "Playfair Display", Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(15, 26, 52, 0.55)';
    ctx.fillText('✦ MİU 🌼 SÖZLEŞME ONAYLANDI ✦', w * 0.5 + 1.5, (isMobile ? h * 0.31 : h * 0.33) + 1.5);
    ctx.fillStyle = '#fff8d1';
    ctx.fillText('✦ MİU 🌼 SÖZLEŞME ONAYLANDI ✦', w * 0.5, isMobile ? h * 0.31 : h * 0.33);
    ctx.restore();

    const cloudY = groundY - (isMobile ? 48 : 54);
    const bob = Math.sin(t * 2.2) * 5;
    drawPixelCloud(ctx, w * 0.5, cloudY + bob + 22, isMobile ? 1.8 : 2.4, '#ffffff', '#ffe9a6');

    const gap = isMobile ? 36 * s : 46 * s;
    drawBoy(ctx, w * 0.5 - gap, cloudY + bob, s * 1.05, t, { facing: 1, angel: true, happy: true, waving: true, floatY: -4 });
    drawGirl(ctx, w * 0.5 + gap, cloudY + bob, s * 1.05, t, { facing: -1, angel: true, laughing: true, floatY: -4 });

    for (const f of this.feathers) {
      const fx = f.x * w + Math.sin(t * 1.6 + f.sway) * 24;
      const fy = ((f.y + t * f.speed) % 1) * h;
      ctx.font = `${Math.round(f.size + 6)}px sans-serif`;
      ctx.fillText(f.isDaisy ? '🌼' : '✨', fx, fy);
    }

    const fSize = isMobile ? 11 : 12.5;
    const bubbleY = cloudY + bob - 104 * s;
    if (Math.floor(t / 3.4) % 2 === 0) {
      drawSpeechBubble(ctx, w * 0.5 - gap, bubbleY, 'Aferin akıllı kız, yalan yok artık 😂🌼', w, { fontSize: fSize });
    } else {
      drawSpeechBubble(ctx, w * 0.5 + gap, bubbleY, 'Tamam söz kanka, hep samimi devam 😇✨', w, {
        border: 'rgba(126, 240, 192, 0.9)',
        fontSize: fSize,
      });
    }
  }

  // ── ENDING B: 10 Kere Reddetti -> Çizgi Film Stili Dövüp Zorla Tıklatma! ─
  drawForcedScene(ctx, w, h, groundY, s, t, isMobile) {
    const isStamped = t >= 5.2;
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, isStamped ? '#1f3d6e' : '#26142e');
    sky.addColorStop(0.55, isStamped ? '#4f88c2' : '#4a2145');
    sky.addColorStop(1, isStamped ? '#ffefb8' : '#261329');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // Stage floor
    const stageY = groundY - (isMobile ? 42 : 46);
    ctx.fillStyle = isStamped ? '#253952' : '#1b1124';
    ctx.fillRect(0, stageY, w, h - stageY);
    px(ctx, 0, stageY, w, 3, isStamped ? 'rgba(255, 226, 112, 0.5)' : 'rgba(255, 110, 130, 0.4)');

    const fSize = isMobile ? 11 : 12.5;
    const centerX = w * 0.5;

    if (t < 1.15) {
      // Phase 1: Boy sprints angrily toward stubborn Miu!
      const p = smoothstep(0, 1.15, t);
      const boyX = lerp(w * 0.16, centerX - 24 * s, p);
      const girlX = lerp(w * 0.78, centerX + 24 * s, p * 0.5);
      drawBoy(ctx, boyX, stageY, s, t, { facing: 1, running: true, angry: true });
      drawGirl(ctx, girlX, stageY, s, t, { facing: -1, nervous: true });

      drawSpeechBubble(ctx, boyX, stageY - 96 * s, 'TAMAM SEN İSTEDİN MİU!! 😤', w, {
        border: 'rgba(255, 90, 110, 0.9)',
        fontSize: fSize,
      });
      drawSpeechBubble(ctx, girlX, stageY - 96 * s, 'İmzalamıyom işteee!! 😂', w, {
        fontSize: fSize,
      });
    } else if (t < 3.15) {
      // Phase 2: Hilarious Looney-Tunes spinning cartoon dust-cloud scuffle! (POW! BONK! PAT!)
      const cx = centerX + Math.sin(t * 18) * 14;
      const cy = stageY - 38 * s + Math.cos(t * 15) * 8;

      // Swirling fluffy comic dust puffs
      for (let i = 0; i < 10; i++) {
        const a = t * 7.5 + (i / 10) * Math.PI * 2;
        const r = (24 + (i % 3) * 14) * s;
        const px0 = cx + Math.cos(a) * r;
        const py0 = cy + Math.sin(a) * r * 0.72;
        ctx.fillStyle = i % 2 === 0 ? '#f4f0e8' : '#ded6c8';
        ctx.beginPath();
        ctx.arc(px0, py0, (16 + (i % 3) * 5) * s, 0, Math.PI * 2);
        ctx.fill();
      }

      // Bouncing comic impact bursts!
      const words = ['BONK!', 'POW!', 'PAT!', 'BAS ŞUNA!'];
      const wIdx = Math.floor(t * 3.8) % words.length;
      drawComicBurst(
        ctx,
        cx + Math.cos(t * 9) * 28,
        cy - 22 * s + Math.sin(t * 11) * 12,
        isMobile ? 34 : 42,
        10,
        '#ffe066',
        '#ff4769',
        words[wIdx],
        t
      );

      // Flying cartoon stars
      for (let i = 0; i < 6; i++) {
        const a = t * 5 + i * 1.05;
        ctx.fillStyle = i % 2 === 0 ? '#ffe066' : '#8ce8ff';
        ctx.font = `700 18px "JetBrains Mono", monospace`;
        ctx.fillText('★', cx + Math.cos(a) * 68 * s, cy + Math.sin(a) * 46 * s);
      }

      drawSpeechBubble(ctx, centerX, stageY - 122 * s, 'KABUL ET DEDİM SANA!! 😤💥', w, {
        border: 'rgba(255, 90, 110, 0.95)',
        fontSize: fSize,
      });
    } else if (t < 5.2) {
      // Phase 3: Boy marches dizzy Miu right up to a giant pixel [ KABUL EDİYORUM ] button and makes her press it!
      const pressP = smoothstep(3.15, 4.75, t);
      const btnX = centerX + (isMobile ? 54 : 84);
      const btnY = stageY - 40 * s;

      // Giant glowing pixel contract button pedestal!
      const depressed = t >= 4.7;
      px(ctx, btnX - 42, stageY - 34 * s, 84, 34 * s, '#253047');
      ctx.fillStyle = depressed ? '#168755' : '#24c47d';
      ctx.strokeStyle = '#d4ffea';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(btnX - 52, btnY - (depressed ? 4 : 14), 104, 28, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('✓ KABUL ET', btnX, btnY - (depressed ? -10 : 0));

      const girlX = lerp(centerX - 18, btnX - 36 * s, pressP);
      const boyX = girlX - 36 * s;

      drawBoy(ctx, boyX, stageY, s, t, { facing: 1, walking: pressP < 0.95, angry: true, pointing: true });
      drawGirl(ctx, girlX, stageY, s, t, { facing: 1, dizzyStand: true, reaching: pressP > 0.65 });

      if (t < 4.4) {
        drawSpeechBubble(ctx, boyX, stageY - 98 * s, 'BAS ŞUNA MİU! 👉😤', w, {
          border: 'rgba(255, 95, 115, 0.9)',
          fontSize: fSize,
        });
      } else {
        drawSpeechBubble(ctx, girlX, stageY - 102 * s, 'Tamam tamam bastım!! 😵‍💫', w, {
          border: 'rgba(255, 224, 102, 0.9)',
          fontSize: fSize,
        });
      }

      if (depressed) {
        drawComicBurst(ctx, btnX, btnY - 10, 34, 10, '#ffe066', '#22b573', 'TIK! ✓', t);
      }
    } else {
      // Phase 4: STAMPED! Both laughing together as angels/buddies with daisies raining down!
      ctx.save();
      ctx.font = `700 ${isMobile ? 20 : 27}px "Cinzel", "Playfair Display", Georgia, serif`;
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(15, 26, 52, 0.55)';
      ctx.fillText('✓ ZORLA İMZALATILDI · MİU 🌼', w * 0.5 + 1.5, (isMobile ? h * 0.31 : h * 0.33) + 1.5);
      ctx.fillStyle = '#ffe270';
      ctx.fillText('✓ ZORLA İMZALATILDI · MİU 🌼', w * 0.5, isMobile ? h * 0.31 : h * 0.33);
      ctx.restore();

      const gap = isMobile ? 36 * s : 46 * s;
      drawBoy(ctx, centerX - gap, stageY, s * 1.04, t, { facing: 1, angel: true, happy: true, waving: true });
      drawGirl(ctx, centerX + gap, stageY, s * 1.04, t, { facing: -1, angel: true, laughing: true });

      for (const f of this.feathers) {
        const fx = f.x * w + Math.sin(t * 1.6 + f.sway) * 24;
        const fy = ((f.y + t * f.speed) % 1) * h;
        ctx.font = `${Math.round(f.size + 6)}px sans-serif`;
        ctx.fillText(f.isDaisy ? '🌼' : '✨', fx, fy);
      }

      const bubbleY = stageY - 104 * s;
      if (Math.floor((t - 5.2) / 3.4) % 2 === 0) {
        drawSpeechBubble(ctx, centerX - gap, bubbleY, 'Baştan bassaydın ya inatçı 😂🌼', w, { fontSize: fSize });
      } else {
        drawSpeechBubble(ctx, centerX + gap, bubbleY, 'Tamam tamam yalan yok söz 😂✨', w, {
          border: 'rgba(126, 240, 192, 0.9)',
          fontSize: fSize,
        });
      }
    }
  }
}
