// GREYMAW v4a "THE WORLD IS THE FIRE" — render.js (part 1)
// The painting. The world is painted FIRST — gradient dusk sky, textured
// ground, a fire with a radial glow, a lake with a reflection, a ruined
// cabin, a stone circle with runes — and only then do the labels go on,
// in ONE skin, on objects with a changing state. Creatures are readable
// by SHAPE, not text: eight different silhouettes, glowing eyes, outlined.
//
// One font for everything: Georgia, serif. One skin for every label:
// a dark rounded box, a thin gold border, a small drawn icon.
//
// Text discipline: every text element drawn on a shot is registered in
// `texts` with a name. The cover must hold 8–12 elements — the capture
// reads window.__textCount and the checks assert it. If the count is over
// 12, labels are deleted, never added.

import { GAME, SAVE, WOLVES, RECIPES, COMPANION, CHOICE, RADAR, PACK_ROSTER } from './config.js';
import { buildPines, buildGround, LANDMARKS, STRUCTURES, NODES, SHOT_WOLVES, wolfById } from './world.js';
import { mulberry32 } from './random.js';
import { runSim } from './sim.js';

export const W = 1280;
export const H = 800;
const FONT = 'Georgia, serif';
const GOLD = '#c9a227';
const PARCH = '#e8d9a8';
const PARCH_DIM = '#b8a878';

// --- text registry: every text element on the shot, counted ---
export let texts = [];
export function resetTexts() { texts = []; }
export function regText(name, text) { texts.push({ name, text }); return text; }

// --- the one UI skin ---
// A dark rounded box, a thin gold border, a small drawn icon, one font.
// `lines` is [{t, size, bold, color}]. Returns the box height.
export function labelBox(ctx, cx, topY, lines, icon) {
  const padX = 12, padY = 8, gap = 4;
  ctx.save();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  let w = 0;
  for (const ln of lines) {
    ctx.font = `${ln.bold ? 'bold ' : ''}${ln.size}px ${FONT}`;
    w = Math.max(w, ctx.measureText(ln.t).width);
  }
  const iconW = icon ? 26 : 0;
  const bw = Math.ceil(w + padX * 2 + iconW);
  const bh = lines.reduce((s, ln) => s + ln.size + gap, -gap) + padY * 2;
  const bx = Math.round(cx - bw / 2);
  const by = Math.round(topY);
  // The box.
  ctx.fillStyle = 'rgba(16, 12, 28, 0.88)';
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 1.5;
  roundRect(ctx, bx, by, bw, bh, 8);
  ctx.fill();
  ctx.stroke();
  // The icon, drawn (never an emoji).
  if (icon) drawIcon(ctx, icon, bx + padX + 9, by + bh / 2);
  // The lines.
  let y = by + padY;
  for (const ln of lines) {
    ctx.font = `${ln.bold ? 'bold ' : ''}${ln.size}px ${FONT}`;
    ctx.fillStyle = ln.color || PARCH;
    y += ln.size;
    ctx.fillText(ln.t, bx + padX + iconW, y);
    y += gap;
  }
  ctx.restore();
  return bh;
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// Small drawn icons: flame, paw, tower, horn, eye.
export function drawIcon(ctx, kind, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = GOLD;
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 1.5;
  if (kind === 'flame') {
    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.quadraticCurveTo(6, -2, 5, 3);
    ctx.quadraticCurveTo(4, 8, 0, 8);
    ctx.quadraticCurveTo(-4, 8, -5, 3);
    ctx.quadraticCurveTo(-6, -2, 0, -8);
    ctx.fill();
    ctx.fillStyle = '#ffdf6b';
    ctx.beginPath();
    ctx.moveTo(0, -2);
    ctx.quadraticCurveTo(3, 2, 2, 5);
    ctx.quadraticCurveTo(1, 7, 0, 7);
    ctx.quadraticCurveTo(-1, 7, -2, 5);
    ctx.quadraticCurveTo(-3, 2, 0, -2);
    ctx.fill();
  } else if (kind === 'paw') {
    ctx.beginPath(); ctx.arc(0, 4, 3.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(-5, -3, 2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -5, 2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(5, -3, 2, 0, Math.PI * 2); ctx.fill();
  } else if (kind === 'tower') {
    ctx.beginPath();
    ctx.moveTo(-4, 8); ctx.lineTo(-3, -6); ctx.lineTo(3, -6); ctx.lineTo(4, 8); ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffdf6b';
    ctx.beginPath(); ctx.arc(0, -8, 2.6, 0, Math.PI * 2); ctx.fill();
  } else if (kind === 'horn') {
    ctx.beginPath();
    ctx.moveTo(-7, 2); ctx.quadraticCurveTo(0, -8, 8, -2); ctx.quadraticCurveTo(2, 2, -7, 2);
    ctx.fill();
  } else if (kind === 'eye') {
    ctx.beginPath(); ctx.ellipse(0, 0, 7, 4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#14101f';
    ctx.beginPath(); ctx.arc(0, 0, 2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

// Plain text in the world's font, registered + counted.
export function drawText(ctx, name, text, x, y, size, color, bold, align) {
  regText(name, text);
  ctx.save();
  ctx.font = `${bold ? 'bold ' : ''}${size}px ${FONT}`;
  ctx.fillStyle = color || PARCH;
  ctx.textAlign = align || 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(text, x, y);
  ctx.restore();
}

// Big display text with a dark outline so it reads over the painting.
export function drawDisplay(ctx, name, text, x, y, size, color) {
  regText(name, text);
  ctx.save();
  ctx.font = `bold ${size}px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = 'rgba(10, 6, 20, 0.9)';
  ctx.lineWidth = Math.max(3, size / 9);
  ctx.strokeText(text, x, y);
  ctx.fillStyle = color || '#e8c96a';
  ctx.fillText(text, x, y);
  ctx.restore();
}

// --- world <-> screen ---
// A camera centred on the camp: `scale` px per metre, horizon at `hy`.
export function makeCam(scale, cxM, cyM, hy) {
  const cx = W / 2, cy = H * 0.62;
  return {
    scale,
    x: (mx) => cx + (mx - cxM) * scale,
    y: (my) => cy + (my - cyM) * scale * 0.82,
    hy,
    // ground-plane y for a world point (the oblique squash lives here)
    gy: (my) => cy + (my - cyM) * scale * 0.82,
  };
}

// --- the sky: gradient dusk, stars, a low moon, a storm band ---
export function paintSky(ctx, dawn) {
  const g = ctx.createLinearGradient(0, 0, 0, 260);
  if (dawn) {
    g.addColorStop(0, '#7d8fc4');
    g.addColorStop(0.55, '#d9a06a');
    g.addColorStop(1, '#f2d49a');
  } else {
    g.addColorStop(0, '#1c1238');
    g.addColorStop(0.45, '#4a2560');
    g.addColorStop(0.8, '#a34a2e');
    g.addColorStop(1, '#d97b3f');
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, 260);
  // Stars (dusk only), seeded so they freeze.
  if (!dawn) {
    const rng = mulberry32(77);
    for (let i = 0; i < 90; i++) {
      const x = rng() * W, y = rng() * 150, r = 0.5 + rng() * 1.3;
      ctx.fillStyle = `rgba(232, 220, 180, ${0.25 + rng() * 0.6})`;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }
    // The moon, low and pale.
    ctx.fillStyle = '#e9e2c8';
    ctx.beginPath(); ctx.arc(1050, 78, 30, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(210, 198, 160, 0.7)';
    ctx.beginPath(); ctx.arc(1040, 70, 7, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(1062, 88, 5, 0, Math.PI * 2); ctx.fill();
    // Storm band: a dark cloud bank at the top, one faint bolt.
    ctx.fillStyle = 'rgba(24, 16, 44, 0.55)';
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(W, 0); ctx.lineTo(W, 42);
    ctx.quadraticCurveTo(W * 0.7, 62, W * 0.45, 40);
    ctx.quadraticCurveTo(W * 0.2, 58, 0, 36);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255, 230, 150, 0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(300, 40); ctx.lineTo(312, 66); ctx.lineTo(304, 66); ctx.lineTo(318, 96);
    ctx.stroke();
  } else {
    // Dawn sun, low and warm.
    const sg = ctx.createRadialGradient(640, 210, 6, 640, 210, 120);
    sg.addColorStop(0, 'rgba(255, 226, 150, 0.95)');
    sg.addColorStop(0.4, 'rgba(255, 196, 110, 0.55)');
    sg.addColorStop(1, 'rgba(255, 196, 110, 0)');
    ctx.fillStyle = sg;
    ctx.fillRect(480, 60, 320, 300);
    ctx.fillStyle = '#ffdf8a';
    ctx.beginPath(); ctx.arc(640, 205, 34, 0, Math.PI * 2); ctx.fill();
  }
  // The far treeline ridge — a dark pine silhouette against the sky.
  ctx.fillStyle = dawn ? 'rgba(58, 64, 78, 0.9)' : 'rgba(22, 14, 40, 0.95)';
  ctx.beginPath();
  ctx.moveTo(0, 260);
  const rng2 = mulberry32(991);
  let px = 0;
  while (px < W) {
    const w = 14 + rng2() * 30, h = 14 + rng2() * 34;
    ctx.lineTo(px, 260 - h);
    ctx.lineTo(px + w / 2, 260 - h - 12);
    ctx.lineTo(px + w, 260 - h);
    px += w;
  }
  ctx.lineTo(W, 260);
  ctx.closePath();
  ctx.fill();
}

// --- the ground: textured earth, moss, needles, vignette ---
export function paintGround(ctx, cam, groundDots, dawn) {
  const g = ctx.createLinearGradient(0, 240, 0, H);
  if (dawn) {
    g.addColorStop(0, '#5d5a3c');
    g.addColorStop(0.5, '#4a4630');
    g.addColorStop(1, '#33301f');
  } else {
    g.addColorStop(0, '#2c2f22');
    g.addColorStop(0.5, '#232620');
    g.addColorStop(1, '#171a14');
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 240, W, H - 240);
  // Moss patches — soft ellipses, seeded.
  const rng = mulberry32(515);
  for (let i = 0; i < 26; i++) {
    const x = rng() * W, y = 260 + rng() * (H - 280);
    const rx = 40 + rng() * 120, ry = 14 + rng() * 30;
    ctx.fillStyle = dawn ? 'rgba(96, 110, 58, 0.16)' : 'rgba(74, 96, 52, 0.20)';
    ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
  }
  // Speckles: grass, needles, stones.
  const tones = ['rgba(140, 150, 90, 0.5)', 'rgba(90, 100, 60, 0.5)', 'rgba(180, 150, 90, 0.45)', 'rgba(120, 120, 110, 0.4)'];
  for (const d of groundDots) {
    const sx = cam.x(d.x), sy = cam.gy(d.y);
    if (sy < 250 || sy > H || sx < 0 || sx > W) continue;
    ctx.fillStyle = tones[d.tone];
    ctx.beginPath(); ctx.arc(sx, sy, d.r * cam.scale * 0.09, 0, Math.PI * 2); ctx.fill();
  }
  // Grass ticks near the fire, catching the light.
  const rng2 = mulberry32(31);
  for (let i = 0; i < 160; i++) {
    const mx = 30 + rng2() * 30, my = 20 + rng2() * 24;
    const sx = cam.x(mx), sy = cam.gy(my);
    if (sy < 250) continue;
    ctx.strokeStyle = 'rgba(150, 140, 80, 0.35)';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + (rng2() - 0.5) * 4, sy - 5 - rng2() * 5); ctx.stroke();
  }
  // Vignette: the edges fall dark so the fire holds the eye.
  const v = ctx.createRadialGradient(W / 2, H * 0.62, H * 0.32, W / 2, H * 0.62, H * 0.85);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(8, 5, 16, 0.5)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 240, W, H - 240);
}

// --- pines: far silhouettes + near layered trees with a fire-side rim ---
export function paintPines(ctx, cam, pines, fireX, fireY, dawn) {
  // Far pines first (behind the clearing), then near ones.
  const sorted = [...pines].sort((a, b) => a.y - b.y);
  for (const p of sorted) {
    const sx = cam.x(p.x), sy = cam.gy(p.y);
    const h = p.h * cam.scale * 0.55, w = p.w * cam.scale * 0.55;
    if (sx < -40 || sx > W + 40 || sy < 240) continue;
    const far = p.y < 24;
    const body = far ? (dawn ? '#3a4050' : '#1d1533') : (dawn ? '#2f3d2a' : '#1e2b1c');
    const rim = dawn ? 'rgba(255, 200, 120, 0.55)' : 'rgba(255, 150, 70, 0.5)';
    // Trunk.
    ctx.fillStyle = far ? body : '#241a12';
    ctx.fillRect(sx - 1.5, sy - h * 0.25, 3, h * 0.25);
    // Tiered crown.
    ctx.fillStyle = body;
    for (let t = 0; t < p.tier; t++) {
      const ty = sy - (h * 0.22) - (t * h * 0.18);
      const tw = w * (1 - (t / p.tier) * 0.72);
      ctx.beginPath();
      ctx.moveTo(sx + p.lean * 10, ty - h * 0.22);
      ctx.lineTo(sx - tw / 2, ty);
      ctx.lineTo(sx + tw / 2, ty);
      ctx.closePath();
      ctx.fill();
    }
    // Rim light on the fire side.
    if (!far) {
      const side = fireX <= sx ? -1 : 1;
      ctx.strokeStyle = rim;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(sx + side * w * 0.18, sy - h * 0.95);
      ctx.lineTo(sx + side * w * 0.42, sy - h * 0.3);
      ctx.stroke();
    }
  }
}

// --- the lake: dark water, sky reflection, moon path, reeds ---
export function paintLake(ctx, cam, dawn) {
  const L = LANDMARKS.lake;
  const cx = cam.x(L.x), cy = cam.gy(L.y);
  const rx = L.rx * cam.scale, ry = L.ry * cam.scale * 0.82;
  const g = ctx.createLinearGradient(cx, cy - ry, cx, cy + ry);
  if (dawn) {
    g.addColorStop(0, '#7d8aa8');
    g.addColorStop(0.5, '#5d6c8c');
    g.addColorStop(1, '#3c4a66');
  } else {
    g.addColorStop(0, '#2c2a55');
    g.addColorStop(0.5, '#1e2044');
    g.addColorStop(1, '#141a30');
  }
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = dawn ? 'rgba(200, 190, 150, 0.5)' : 'rgba(180, 140, 90, 0.45)';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Reflection streaks: the dusk sky, laid flat on the water.
  const rng = mulberry32(404);
  for (let i = 0; i < 14; i++) {
    const yy = cy - ry * 0.7 + rng() * ry * 1.4;
    const ww = rx * (0.2 + rng() * 0.5);
    const xx = cx + (rng() - 0.5) * rx * 0.9;
    ctx.fillStyle = dawn ? `rgba(255, 214, 140, ${0.10 + rng() * 0.16})` : `rgba(217, 123, 63, ${0.10 + rng() * 0.18})`;
    ctx.fillRect(xx - ww / 2, yy, ww, 2 + rng() * 2);
  }
  // Moon path (dusk) — a pale shimmer down the water, broken so it reads
  // as reflection, not a bar.
  if (!dawn) {
    const mrng = mulberry32(606);
    for (let i = 0; i < 8; i++) {
      const yy = cy - ry * 0.8 + i * (ry * 1.6 / 8);
      ctx.fillStyle = `rgba(233, 226, 200, ${0.05 + mrng() * 0.08})`;
      ctx.fillRect(cx - 8 + (mrng() - 0.5) * 8, yy, 16 + mrng() * 14, 4 + mrng() * 5);
    }
  }
  // Shoreline stones + reeds.
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const sx = cx + Math.cos(a) * rx * 0.98, sy = cy + Math.sin(a) * ry * 0.98;
    ctx.fillStyle = '#4a463c';
    ctx.beginPath(); ctx.arc(sx, sy, 3 + (i % 3), 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = dawn ? '#5a6a44' : '#2f3d28';
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    const bx = cx - rx + 18 + i * 12;
    ctx.beginPath(); ctx.moveTo(bx, cy + ry * 0.7); ctx.lineTo(bx + 3, cy + ry * 0.7 - 22 - (i % 3) * 6); ctx.stroke();
  }
}

// --- the ruined cabin: timber, a broken roof, one warm window ---
export function paintCabin(ctx, cam, dawn) {
  const C = LANDMARKS.cabin;
  const x = cam.x(C.x), y = cam.gy(C.y);
  const w = C.w * cam.scale, h = C.h * cam.scale * 0.82;
  ctx.save();
  ctx.translate(x, y);
  // Walls: dark timber planks.
  ctx.fillStyle = dawn ? '#4a3626' : '#2e2118';
  ctx.fillRect(-w / 2, -h, w, h);
  ctx.strokeStyle = 'rgba(0,0,0,0.5)';
  ctx.lineWidth = 1;
  for (let i = 1; i < 5; i++) {
    ctx.beginPath(); ctx.moveTo(-w / 2, -h + (h / 5) * i); ctx.lineTo(w / 2, -h + (h / 5) * i); ctx.stroke();
  }
  // Broken roof: one side standing, one side collapsed.
  ctx.fillStyle = dawn ? '#5d4630' : '#3a2c1e';
  ctx.beginPath();
  ctx.moveTo(-w / 2 - 8, -h);
  ctx.lineTo(0, -h - 34);
  ctx.lineTo(w / 2 + 8, -h - 6);
  ctx.lineTo(w / 2 + 8, -h);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#1c1410';
  ctx.lineWidth = 2;
  ctx.stroke();
  // A fallen beam.
  ctx.strokeStyle = '#241a12';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(w / 2 - 6, -h + 4); ctx.lineTo(w / 2 + 26, 2); ctx.stroke();
  // The one warm window.
  ctx.fillStyle = dawn ? 'rgba(255, 214, 130, 0.85)' : 'rgba(255, 170, 80, 0.9)';
  ctx.fillRect(-w / 4 - 7, -h + 14, 14, 16);
  ctx.strokeStyle = '#1c1410';
  ctx.lineWidth = 2;
  ctx.strokeRect(-w / 4 - 7, -h + 14, 14, 16);
  ctx.beginPath(); ctx.moveTo(-w / 4, -h + 14); ctx.lineTo(-w / 4, -h + 30); ctx.stroke();
  // Door ajar: a dark opening.
  ctx.fillStyle = '#120d08';
  ctx.fillRect(w / 4 - 6, -h + 22, 12, h - 22);
  // Chimney + smoke curls.
  ctx.fillStyle = '#3a332c';
  ctx.fillRect(w / 2 - 16, -h - 44, 10, 22);
  ctx.strokeStyle = 'rgba(200, 200, 210, 0.35)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(w / 2 - 11, -h - 46);
  ctx.quadraticCurveTo(w / 2 - 2, -h - 62, w / 2 - 12, -h - 78);
  ctx.stroke();
  ctx.restore();
}

// --- the stone circle: standing stones with glowing runes ---
export function paintStones(ctx, cam, dawn) {
  const S = LANDMARKS.stones;
  const cx = cam.x(S.x), cy = cam.gy(S.y);
  const r = S.r * cam.scale;
  const rng = mulberry32(808);
  // A faint gold ring on the ground.
  ctx.strokeStyle = dawn ? 'rgba(201, 162, 39, 0.35)' : 'rgba(201, 162, 39, 0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(cx, cy, r, r * 0.82, 0, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.3;
    const sx = cx + Math.cos(a) * r * 0.92;
    const sy = cy + Math.sin(a) * r * 0.82 * 0.9;
    const h = 22 + rng() * 16, w = 12 + rng() * 8;
    ctx.fillStyle = dawn ? '#5d5a50' : '#3d3a36';
    ctx.strokeStyle = '#17151a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(sx - w / 2, sy);
    ctx.lineTo(sx - w / 2 + 2, sy - h);
    ctx.lineTo(sx + w / 4, sy - h - 5);
    ctx.lineTo(sx + w / 2, sy - h + 4);
    ctx.lineTo(sx + w / 2, sy);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // The carved rune: a small glowing glyph.
    ctx.strokeStyle = dawn ? 'rgba(255, 220, 120, 0.7)' : 'rgba(255, 200, 90, 0.85)';
    ctx.lineWidth = 1.5;
    const gy = sy - h * 0.55;
    ctx.beginPath();
    ctx.moveTo(sx - 3, gy - 4); ctx.lineTo(sx + 3, gy + 4);
    ctx.moveTo(sx + 3, gy - 4); ctx.lineTo(sx - 3, gy + 4);
    ctx.stroke();
  }
}

// --- the fire: radial glow, ring, flames, embers, smoke, stones ---
export function paintFire(ctx, cam, firelightM, dawn) {
  const fx = cam.x(GAME.campX), fy = cam.gy(GAME.campY);
  const ringR = firelightM * cam.scale;
  // The radial glow spreads onto the ground.
  const glowR = ringR * 1.9;
  const g = ctx.createRadialGradient(fx, fy, 8, fx, fy, glowR);
  if (dawn) {
    g.addColorStop(0, 'rgba(255, 170, 80, 0.28)');
    g.addColorStop(0.5, 'rgba(200, 110, 50, 0.12)');
    g.addColorStop(1, 'rgba(200, 110, 50, 0)');
  } else {
    g.addColorStop(0, 'rgba(255, 170, 70, 0.55)');
    g.addColorStop(0.45, 'rgba(230, 110, 40, 0.28)');
    g.addColorStop(1, 'rgba(230, 110, 40, 0)');
  }
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(fx, fy, glowR, 0, Math.PI * 2); ctx.fill();
  // The firelight ring: the safe zone, drawn on the ground.
  ctx.fillStyle = dawn ? 'rgba(255, 190, 90, 0.05)' : 'rgba(255, 190, 90, 0.10)';
  ctx.beginPath(); ctx.ellipse(fx, fy, ringR, ringR * 0.82, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = dawn ? 'rgba(255, 200, 110, 0.5)' : 'rgba(255, 200, 110, 0.85)';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(fx, fy, ringR, ringR * 0.82, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 220, 140, 0.35)';
  ctx.lineWidth = 8;
  ctx.beginPath(); ctx.ellipse(fx, fy, ringR, ringR * 0.82, 0, 0, Math.PI * 2); ctx.stroke();
  // Stone ring around the fire.
  const rng = mulberry32(222);
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * Math.PI * 2 + 0.2;
    const sx = fx + Math.cos(a) * 26, sy = fy + Math.sin(a) * 21;
    ctx.fillStyle = '#4a463c';
    ctx.strokeStyle = '#17151a';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(sx, sy, 4 + rng() * 3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  // Crossed logs.
  ctx.strokeStyle = '#2e1f14';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(fx - 16, fy + 4); ctx.lineTo(fx + 16, fy - 4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(fx - 16, fy - 4); ctx.lineTo(fx + 16, fy + 4); ctx.stroke();
  // Flames: three layered teardrops, seeded so they freeze.
  const fl = (h, w, color) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(fx, fy - h);
    ctx.quadraticCurveTo(fx + w, fy - h * 0.35, fx + w * 0.55, fy + 2);
    ctx.quadraticCurveTo(fx, fy + 8, fx - w * 0.55, fy + 2);
    ctx.quadraticCurveTo(fx - w, fy - h * 0.35, fx, fy - h);
    ctx.fill();
  };
  fl(52, 26, '#c33d12');
  fl(40, 19, '#e8762a');
  fl(28, 12, '#ffd23e');
  fl(16, 6, '#fff3b0');
  // Embers rising.
  const erng = mulberry32(909);
  for (let i = 0; i < 22; i++) {
    const ex = fx + (erng() - 0.5) * 70;
    const ey = fy - 30 - erng() * 90;
    ctx.fillStyle = `rgba(255, ${160 + Math.floor(erng() * 60)}, 60, ${0.5 + erng() * 0.4})`;
    ctx.beginPath(); ctx.arc(ex, ey, 1 + erng() * 2, 0, Math.PI * 2); ctx.fill();
  }
  // Smoke curls.
  ctx.strokeStyle = 'rgba(190, 190, 205, 0.30)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(fx + 4, fy - 52);
  ctx.quadraticCurveTo(fx + 18, fy - 90, fx + 2, fy - 128);
  ctx.stroke();
  return { fx, fy, ringR };
}

// --- the structures: drawn, unlabelled (only fire + beacon carry labels) ---
export function paintStructures(ctx, cam, dawn) {
  for (const s of STRUCTURES) {
    if (s.id === 'campfire' || s.id === 'palisade' || s.id === 'sign' || s.id === 'runecircle') continue;
    const x = cam.x(s.x), y = cam.gy(s.y);
    const r = s.r * cam.scale;
    ctx.save();
    ctx.translate(x, y);
    if (s.id === 'shelter') {
      // Lean-to: slanted roof + posts.
      ctx.fillStyle = dawn ? '#5d4630' : '#3a2c1e';
      ctx.beginPath();
      ctx.moveTo(-r, 0); ctx.lineTo(-r + 6, -r * 1.6); ctx.lineTo(r, -r * 1.1); ctx.lineTo(r, 0);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#171310'; ctx.lineWidth = 2; ctx.stroke();
      ctx.strokeStyle = '#241a12'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-r + 4, 0); ctx.lineTo(-r + 6, -r * 1.5); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(r - 4, 0); ctx.lineTo(r - 2, -r * 1.1); ctx.stroke();
    } else if (s.id === 'beacon') {
      // A tall mast with a brazier: 3 of 5 lights lit. Thick, so it reads.
      ctx.fillStyle = dawn ? '#4a3626' : '#2e2118';
      ctx.fillRect(-5, -r * 3.2, 10, r * 3.2);
      ctx.strokeStyle = '#171310';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(-5, -r * 3.2, 10, r * 3.2);
      // Cross-braces.
      ctx.strokeStyle = '#2e2118';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-r * 0.9, -r * 1.1); ctx.lineTo(r * 0.9, -r * 1.1); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-r * 0.7, -r * 2.1); ctx.lineTo(r * 0.7, -r * 2.1); ctx.stroke();
      ctx.fillStyle = '#3a2c1e';
      ctx.beginPath(); ctx.ellipse(0, -r * 3.2, r * 1.15, r * 0.45, 0, 0, Math.PI * 2); ctx.fill();
      // A small flame in the brazier.
      ctx.fillStyle = dawn ? 'rgba(255, 190, 90, 0.8)' : '#ffbe5a';
      ctx.beginPath();
      ctx.moveTo(0, -r * 3.2 - 16);
      ctx.quadraticCurveTo(7, -r * 3.2 - 6, 4, -r * 3.2);
      ctx.quadraticCurveTo(0, -r * 3.2 + 3, -4, -r * 3.2);
      ctx.quadraticCurveTo(-7, -r * 3.2 - 6, 0, -r * 3.2 - 16);
      ctx.fill();
      for (let i = 0; i < 5; i++) {
        const lit = i < 3;
        ctx.fillStyle = lit ? '#ffd23e' : 'rgba(120, 110, 90, 0.5)';
        ctx.beginPath(); ctx.arc(-r * 0.8 + i * r * 0.4, -r * 3.2 - 4, 3.6, 0, Math.PI * 2); ctx.fill();
      }
      if (!dawn) {
        const bg = ctx.createRadialGradient(0, -r * 3.2, 2, 0, -r * 3.2, r * 2.4);
        bg.addColorStop(0, 'rgba(255, 210, 62, 0.5)');
        bg.addColorStop(1, 'rgba(255, 210, 62, 0)');
        ctx.fillStyle = bg;
        ctx.beginPath(); ctx.arc(0, -r * 3.2, r * 2.4, 0, Math.PI * 2); ctx.fill();
      }
    } else if (s.id === 'spiketrap') {
      ctx.strokeStyle = '#8a7a5a';
      ctx.lineWidth = 2;
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath(); ctx.moveTo(i * 6, 0); ctx.lineTo(i * 6 + 3, -r * 0.9); ctx.stroke();
      }
      ctx.fillStyle = '#3a2c1e';
      ctx.fillRect(-r, -2, r * 2, 4);
    } else if (s.id === 'watchtower') {
      ctx.strokeStyle = '#2e2118'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(-r * 0.6, 0); ctx.lineTo(-r * 0.3, -r * 2.2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(r * 0.6, 0); ctx.lineTo(r * 0.3, -r * 2.2); ctx.stroke();
      ctx.fillStyle = '#3a2c1e';
      ctx.fillRect(-r * 0.55, -r * 2.6, r * 1.1, r * 0.5);
    } else if (s.id.startsWith('lamppost')) {
      ctx.strokeStyle = '#241a12'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -r * 2.4); ctx.stroke();
      ctx.fillStyle = dawn ? 'rgba(255, 210, 110, 0.7)' : '#ffbe5a';
      ctx.beginPath(); ctx.arc(0, -r * 2.6, 4, 0, Math.PI * 2); ctx.fill();
    } else {
      // Woodpile, drying rack, workbench, smokehouse: small timber shapes.
      ctx.fillStyle = dawn ? '#4a3626' : '#2e2118';
      ctx.strokeStyle = '#171310'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = dawn ? '#5d4630' : '#3a2c1e';
      ctx.fillRect(-r * 0.7, -r * 0.8, r * 1.4, r * 0.5);
    }
    ctx.restore();
  }
  // The palisade: a ring of stakes around the camp.
  const pal = STRUCTURES.find((s) => s.id === 'palisade');
  const px = cam.x(pal.x), py = cam.gy(pal.y);
  const pr = pal.r * cam.scale;
  ctx.strokeStyle = '#2e2118';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.ellipse(px, py, pr, pr * 0.82, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#4a3626';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(px, py, pr, pr * 0.82, 0, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2;
    const sx = px + Math.cos(a) * pr, sy = py + Math.sin(a) * pr * 0.82;
    ctx.strokeStyle = '#241a12';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx, sy - 10); ctx.stroke();
  }
}

// --- Ash: a red-cloaked figure with a spear and a torch ---
export function paintAsh(ctx, cam, dawn) {
  const x = cam.x(GAME.campX - 6), y = cam.gy(GAME.campY + 3);
  ctx.save();
  ctx.translate(x, y);
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath(); ctx.ellipse(0, 2, 12, 4, 0, 0, Math.PI * 2); ctx.fill();
  // Cloak: a red shape, hooded.
  ctx.fillStyle = '#8c2f26';
  ctx.strokeStyle = '#2a0f0c';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -30);
  ctx.quadraticCurveTo(10, -28, 11, -14);
  ctx.quadraticCurveTo(12, 0, 8, 2);
  ctx.lineTo(-8, 2);
  ctx.quadraticCurveTo(-12, 0, -11, -14);
  ctx.quadraticCurveTo(-10, -28, 0, -30);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  // Hood + face shadow.
  ctx.fillStyle = '#6e231c';
  ctx.beginPath(); ctx.arc(0, -28, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1c1210';
  ctx.beginPath(); ctx.arc(0, -26, 5, 0, Math.PI * 2); ctx.fill();
  // Spear, raised.
  ctx.strokeStyle = '#5d4630';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(12, 2); ctx.lineTo(20, -38); ctx.stroke();
  ctx.fillStyle = '#b8b0a0';
  ctx.beginPath(); ctx.moveTo(20, -44); ctx.lineTo(24, -34); ctx.lineTo(16, -34); ctx.closePath(); ctx.fill();
  // Torch in the other hand, lit.
  ctx.strokeStyle = '#3a2c1e';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-12, 0); ctx.lineTo(-18, -22); ctx.stroke();
  ctx.fillStyle = '#ffbe5a';
  ctx.beginPath(); ctx.arc(-18, -26, 5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffd23e';
  ctx.beginPath(); ctx.arc(-18, -27, 2.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// --- BISCUIT, the camp dog ---
export function paintBiscuit(ctx, cam) {
  const x = cam.x(GAME.campX + 6), y = cam.gy(GAME.campY + 5);
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath(); ctx.ellipse(0, 2, 10, 3, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#b98a4e';
  ctx.strokeStyle = '#2a1a0c';
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.ellipse(0, -6, 11, 6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(11, -10, 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(8, -14); ctx.lineTo(10, -20); ctx.lineTo(12, -14); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-10, -6); ctx.quadraticCurveTo(-18, -12, -16, -2); ctx.quadraticCurveTo(-12, 0, -10, -4); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffdf6b';
  ctx.beginPath(); ctx.arc(12, -11, 1.4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// --- THE WOLVES: eight different silhouettes ---
// Every wolf is drawn from its shape in config: body, tail, ears, pose,
// size, coat, eye colour. The silhouette is the read — the label is only
// a name on two of them.
export function paintWolf(ctx, cam, place, dawn) {
  const w = wolfById(place.id);
  const x = cam.x(place.x), y = cam.gy(place.y);
  const s = cam.scale * 0.22 * w.size; // a wolf is ~2m long in the world; GREYMAW 1.8x is ~3.4m — big on the sheet, readable by shape
  const face = place.face || 1;
  const retreating = !!place.retreat;
  ctx.save();
  ctx.translate(x, y);
  if (retreating) ctx.scale(-face, 1); else ctx.scale(face, 1);
  // Ground shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.beginPath(); ctx.ellipse(0, 3 * s * 0.28, 16 * s * 0.28, 4 * s * 0.28, 0, 0, Math.PI * 2); ctx.fill();
  // The body, by shape.
  const body = w.body, pose = place.lunge ? 'lunging' : w.pose;
  ctx.fillStyle = w.colour;
  ctx.strokeStyle = '#14101a';
  ctx.lineWidth = 2;
  const L = 16 * s * 0.28; // half-length
  const Hh = 9 * s * 0.28; // body height
  ctx.beginPath();
  if (pose === 'lunging') {
    // Stretched: long low body, chest forward, hindquarters back.
    ctx.moveTo(-L * 1.25, -Hh * 0.3);
    ctx.quadraticCurveTo(-L * 0.4, -Hh * 1.15, L * 0.5, -Hh * 0.85);
    ctx.quadraticCurveTo(L * 1.25, -Hh * 0.6, L * 1.35, -Hh * 0.1);
    ctx.quadraticCurveTo(L * 1.1, Hh * 0.45, L * 0.4, Hh * 0.5);
    ctx.quadraticCurveTo(-L * 0.5, Hh * 0.55, -L * 1.1, Hh * 0.35);
    ctx.closePath();
  } else if (pose === 'howling') {
    // Arched: chest up, neck rising to a raised muzzle.
    ctx.moveTo(-L, -Hh * 0.2);
    ctx.quadraticCurveTo(-L * 0.5, -Hh * 1.1, L * 0.1, -Hh * 1.5);
    ctx.quadraticCurveTo(L * 0.7, -Hh * 1.7, L * 1.1, -Hh * 1.1);
    ctx.quadraticCurveTo(L * 1.2, -Hh * 0.2, L * 0.7, Hh * 0.5);
    ctx.quadraticCurveTo(-L * 0.4, Hh * 0.6, -L, Hh * 0.3);
    ctx.closePath();
  } else if (body === 'spiky') {
    // Bristling: hackles as spikes along the spine.
    ctx.moveTo(-L, -Hh * 0.2);
    for (let i = 0; i < 6; i++) {
      const bx = -L + (i / 5) * L * 1.9;
      ctx.lineTo(bx + L * 0.12, -Hh * (1.25 + (i % 2) * 0.25));
      ctx.lineTo(bx + L * 0.24, -Hh * 0.75);
    }
    ctx.quadraticCurveTo(L * 1.05, Hh * 0.4, L * 0.4, Hh * 0.5);
    ctx.quadraticCurveTo(-L * 0.5, Hh * 0.55, -L, Hh * 0.3);
    ctx.closePath();
  } else if (body === 'low') {
    // Slinking: flattened, belly near the ground.
    ctx.moveTo(-L * 1.1, -Hh * 0.1);
    ctx.quadraticCurveTo(-L * 0.3, -Hh * 0.8, L * 0.5, -Hh * 0.6);
    ctx.quadraticCurveTo(L * 1.2, -Hh * 0.35, L * 1.15, Hh * 0.1);
    ctx.quadraticCurveTo(L * 0.4, Hh * 0.35, -L * 0.5, Hh * 0.35);
    ctx.quadraticCurveTo(-L * 1.05, Hh * 0.3, -L * 1.1, -Hh * 0.1);
    ctx.closePath();
  } else if (body === 'massive') {
    // GREYMAW: deep chest, huge shoulders, heavy.
    ctx.moveTo(-L, -Hh * 0.3);
    ctx.quadraticCurveTo(-L * 0.6, -Hh * 1.35, L * 0.35, -Hh * 1.25);
    ctx.quadraticCurveTo(L * 1.15, -Hh * 1.05, L * 1.2, -Hh * 0.2);
    ctx.quadraticCurveTo(L * 1.05, Hh * 0.6, L * 0.3, Hh * 0.6);
    ctx.quadraticCurveTo(-L * 0.5, Hh * 0.65, -L, Hh * 0.35);
    ctx.closePath();
  } else {
    // Standard: broad / slim / sleek / arched body.
    const arch = body === 'arched' ? 1.15 : 1.0;
    ctx.moveTo(-L, -Hh * 0.2);
    ctx.quadraticCurveTo(-L * 0.4, -Hh * arch, L * 0.4, -Hh * arch * 0.9);
    ctx.quadraticCurveTo(L * 1.15, -Hh * 0.6, L * 1.05, Hh * 0.1);
    ctx.quadraticCurveTo(L * 0.7, Hh * 0.5, L * 0.2, Hh * 0.55);
    ctx.quadraticCurveTo(-L * 0.5, Hh * 0.6, -L, Hh * 0.3);
    ctx.closePath();
  }
  ctx.fill();
  ctx.stroke();
  // Belly patch.
  ctx.fillStyle = w.belly;
  ctx.beginPath();
  ctx.ellipse(L * 0.05, Hh * 0.28, L * 0.55, Hh * 0.22, 0, 0, Math.PI * 2);
  ctx.fill();
  // The scar (GREYMAW only): a dark diagonal across the shoulder.
  if (w.mark.startsWith('scar')) {
    ctx.strokeStyle = 'rgba(60, 40, 40, 0.85)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(L * 0.45, -Hh * 1.05);
    ctx.lineTo(L * 0.15, -Hh * 0.3);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(L * 0.65, -Hh * 0.95);
    ctx.lineTo(L * 0.4, -Hh * 0.35);
    ctx.stroke();
  }
  // Tail, by shape.
  ctx.fillStyle = w.colour;
  ctx.strokeStyle = '#14101a';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  const tx = -L * 0.95, ty = -Hh * 0.4;
  if (w.tail === 'bushy') {
    ctx.moveTo(tx, ty);
    ctx.quadraticCurveTo(tx - L * 0.9, ty - Hh * 0.4, tx - L * 1.1, ty + Hh * 0.5);
    ctx.quadraticCurveTo(tx - L * 0.5, ty + Hh * 0.7, tx - L * 0.2, ty + Hh * 0.2);
    ctx.closePath();
  } else if (w.tail === 'long') {
    ctx.moveTo(tx, ty);
    ctx.quadraticCurveTo(tx - L * 1.4, ty + Hh * 0.2, tx - L * 1.7, ty + Hh * 0.9);
    ctx.quadraticCurveTo(tx - L * 1.1, ty + Hh * 0.7, tx - L * 0.4, ty + Hh * 0.1);
    ctx.closePath();
  } else if (w.tail === 'raised') {
    ctx.moveTo(tx, ty);
    ctx.quadraticCurveTo(tx - L * 0.7, ty - Hh * 1.1, tx - L * 0.35, ty - Hh * 1.3);
    ctx.quadraticCurveTo(tx - L * 0.1, ty - Hh * 0.7, tx, ty - Hh * 0.1);
    ctx.closePath();
  } else if (w.tail === 'bristled') {
    ctx.moveTo(tx, ty);
    ctx.lineTo(tx - L * 0.7, ty - Hh * 0.5);
    ctx.lineTo(tx - L * 0.9, ty - Hh * 0.1);
    ctx.lineTo(tx - L * 0.6, ty + Hh * 0.3);
    ctx.lineTo(tx - L * 0.2, ty + Hh * 0.2);
    ctx.closePath();
  } else {
    // down / tucked / thin
    ctx.moveTo(tx, ty);
    ctx.quadraticCurveTo(tx - L * 0.6, ty + Hh * 0.6, tx - L * 0.35, ty + Hh * 1.0);
    ctx.quadraticCurveTo(tx - L * 0.1, ty + Hh * 0.6, tx, ty + Hh * 0.1);
    ctx.closePath();
  }
  ctx.fill();
  ctx.stroke();
  // Head + ears + snout.
  const hx = L * 1.05, hy = pose === 'lunging' ? -Hh * 0.55 : (pose === 'howling' ? -Hh * 1.6 : -Hh * 0.85);
  ctx.fillStyle = w.colour;
  ctx.strokeStyle = '#14101a';
  ctx.lineWidth = 1.5;
  // Ears.
  const earH = 7 * s * 0.28;
  if (w.ears === 'torn') {
    // One ear notched — the torn ear.
    ctx.beginPath(); ctx.moveTo(hx - 6, hy - 2); ctx.lineTo(hx - 3, hy - earH); ctx.lineTo(hx + 1, hy - earH + 4); ctx.lineTo(hx + 2, hy - earH + 1); ctx.lineTo(hx + 3, hy - 2); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(hx + 6, hy - 2); ctx.lineTo(hx + 9, hy - earH); ctx.lineTo(hx + 13, hy - 2); ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (w.ears === 'back' || w.ears === 'flat' || w.ears === 'swept' || w.ears === 'folded') {
    ctx.beginPath(); ctx.moveTo(hx - 4, hy - 1); ctx.lineTo(hx - 2, hy - earH * 0.4); ctx.lineTo(hx + 4, hy - 1); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(hx + 5, hy - 1); ctx.lineTo(hx + 8, hy - earH * 0.4); ctx.lineTo(hx + 12, hy - 1); ctx.closePath(); ctx.fill(); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.moveTo(hx - 5, hy - 1); ctx.lineTo(hx - 2, hy - earH); ctx.lineTo(hx + 3, hy - 1); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(hx + 5, hy - 1); ctx.lineTo(hx + 8, hy - earH); ctx.lineTo(hx + 12, hy - 1); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  // Head wedge + snout.
  ctx.beginPath();
  if (pose === 'howling') {
    ctx.moveTo(hx - 8, hy + 2);
    ctx.quadraticCurveTo(hx - 4, hy - 12, hx + 6, hy - 16);
    ctx.quadraticCurveTo(hx + 14, hy - 14, hx + 12, hy - 4);
    ctx.quadraticCurveTo(hx + 6, hy + 4, hx - 8, hy + 2);
  } else {
    ctx.moveTo(hx - 8, hy + 2);
    ctx.quadraticCurveTo(hx - 2, hy - 9, hx + 10, hy - 7);
    ctx.quadraticCurveTo(hx + 20, hy - 4, hx + 21, hy + 1);
    ctx.quadraticCurveTo(hx + 12, hy + 6, hx - 8, hy + 2);
  }
  ctx.closePath(); ctx.fill(); ctx.stroke();
  // Snout tip + nose.
  ctx.fillStyle = '#14101a';
  ctx.beginPath(); ctx.arc(hx + (pose === 'howling' ? 11 : 20), hy + (pose === 'howling' ? -13 : -2), 1.8, 0, Math.PI * 2); ctx.fill();
  // Glowing eyes — two dots, the wolf's own colour, with a soft halo.
  const ex = hx + 6, ey = hy - 3;
  ctx.fillStyle = w.eye;
  ctx.globalAlpha = 0.35;
  ctx.beginPath(); ctx.arc(ex, ey, 4.5, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = 1;
  ctx.beginPath(); ctx.arc(ex, ey, 1.8, 0, Math.PI * 2); ctx.fill();
  // Legs: front pair extended when lunging, otherwise standing.
  ctx.strokeStyle = w.colour;
  ctx.lineWidth = 3.5;
  ctx.lineCap = 'round';
  const ly = Hh * 0.5;
  if (pose === 'lunging') {
    ctx.beginPath(); ctx.moveTo(L * 0.8, ly - 2); ctx.lineTo(L * 1.5, ly + 8); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(L * 0.6, ly - 2); ctx.lineTo(L * 1.25, ly + 10); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-L * 0.8, ly - 2); ctx.lineTo(-L * 1.5, ly + 9); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-L * 0.6, ly - 2); ctx.lineTo(-L * 1.2, ly + 11); ctx.stroke();
  } else {
    for (const lx of [L * 0.6, L * 0.3, -L * 0.4, -L * 0.7]) {
      ctx.beginPath(); ctx.moveTo(lx, ly - 3); ctx.lineTo(lx + (pose === 'howling' ? 1 : 0), ly + 9); ctx.stroke();
    }
  }
  ctx.restore();
  return { x, y, s };
}

// --- the red dashed path + LUNGE! telegraph ---
export function paintLunge(ctx, cam, fromPlace, toX, toY) {
  const fx = cam.x(fromPlace.x), fy = cam.gy(fromPlace.y);
  const tx = cam.x(toX), ty = cam.gy(toY);
  // The lunge cone: a wide translucent red wedge from the wolf to the ring.
  ctx.fillStyle = 'rgba(200, 40, 30, 0.20)';
  ctx.beginPath();
  ctx.moveTo(fx, fy);
  ctx.lineTo(tx - 30, ty - 44);
  ctx.lineTo(tx - 30, ty + 44);
  ctx.closePath();
  ctx.fill();
  // The dashed path with chevrons — thick, so it reads at 256px.
  ctx.strokeStyle = '#e03a2a';
  ctx.lineWidth = 4.5;
  ctx.setLineDash([14, 10]);
  ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(tx, ty); ctx.stroke();
  ctx.setLineDash([]);
  const steps = 4;
  for (let i = 1; i <= steps; i++) {
    const t = i / (steps + 1);
    const px = fx + (tx - fx) * t, py = fy + (ty - fy) * t;
    const ang = Math.atan2(ty - fy, tx - fx);
    ctx.fillStyle = '#e03a2a';
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(ang);
    ctx.beginPath(); ctx.moveTo(13, 0); ctx.lineTo(-7, -10); ctx.lineTo(-7, 10); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  return { fx, fy, tx, ty };
}

// --- the four shots ---
// Cover text budget (11 elements — counted by the registry):
//   1 headline · 2 countdown · 3 GREYMAW label · 4 SABLE label · 5 LUNGE!
//   6 −12 · 7 pack count · 8 fire label · 9 beacon label · 10 choice
//   11 BISCUIT line. Never more than 12.

function paintWorldBase(ctx, cam, shot, dawn) {
  paintSky(ctx, dawn);
  const ground = buildGround(GAME.seed);
  paintGround(ctx, cam, ground, dawn);
  const pines = buildPines(GAME.seed);
  const fireX = cam.x(GAME.campX), fireY = cam.gy(GAME.campY);
  paintPines(ctx, cam, pines, fireX, fireY, dawn);
  paintLake(ctx, cam, dawn);
  paintCabin(ctx, cam, dawn);
  paintStones(ctx, cam, dawn);
  paintStructures(ctx, cam, dawn);
  return { ground, pines, fireX, fireY };
}

function paintPackCount(ctx, cx, topY) {
  labelBox(ctx, cx, topY, [
    { t: 'THE PACK', size: 15, bold: true, color: PARCH },
    { t: '7 NEAR · CLOSEST 11M', size: 13, color: PARCH_DIM },
  ], 'paw');
  regText('pack-count', 'THE PACK · 7 NEAR · CLOSEST 11M');
}

function paintFireLabel(ctx, cam, firelightM) {
  const fx = cam.x(GAME.campX), fy = cam.gy(GAME.campY);
  labelBox(ctx, fx, fy + 44, [
    { t: 'FIRE · SAFE RADIUS 6m', size: 15, bold: true, color: PARCH },
    { t: '2 MIN FUEL', size: 13, color: PARCH_DIM },
  ], 'flame');
  regText('fire-label', 'FIRE · SAFE RADIUS 6m · 2 MIN FUEL');
  // Leader line from the label to the fire.
  ctx.strokeStyle = 'rgba(201, 162, 39, 0.55)';
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(fx, fy + 44); ctx.lineTo(fx, fy + 18); ctx.stroke();
}

function paintBeaconLabel(ctx, cam) {
  const b = STRUCTURES.find((s) => s.id === 'beacon');
  const x = cam.x(b.x), y = cam.gy(b.y);
  labelBox(ctx, x, y - 108, [
    { t: 'BEACON 3/5', size: 14, bold: true, color: PARCH },
  ], 'tower');
  regText('beacon-label', 'BEACON 3/5');
}

function paintWolfLabel(ctx, cam, place, wolf, text) {
  const x = cam.x(place.x), y = cam.gy(place.y);
  const s = cam.scale * 0.22 * wolf.size; // same factor as paintWolf — the label sits above the (big) wolf, never on it
  const topY = y - 46 * s * 0.28 - 26;
  labelBox(ctx, x, topY, [
    { t: text, size: 14, bold: true, color: PARCH },
  ], 'paw');
  regText('wolf-label-' + wolf.id, text);
  ctx.strokeStyle = 'rgba(201, 162, 39, 0.55)';
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(x, topY + 30); ctx.lineTo(x, y - 34 * s * 0.28); ctx.stroke();
}

function paintChoice(ctx, cx, topY) {
  labelBox(ctx, cx, topY, [
    { t: CHOICE.text, size: 16, bold: true, color: PARCH },
    { t: CHOICE.keys, size: 13, color: PARCH_DIM },
  ], 'horn');
  regText('choice', CHOICE.text + ' ' + CHOICE.keys);
}

function paintCompanion(ctx, cx, topY) {
  labelBox(ctx, cx, topY, [
    { t: 'BISCUIT: ' + COMPANION.line, size: 14, bold: false, color: PARCH },
  ], 'eye');
  regText('companion', 'BISCUIT: ' + COMPANION.line);
}

function paintVitals(ctx, cx, topY, vitals) {
  labelBox(ctx, cx, topY, [
    { t: `HEALTH ${vitals.health} · HUNGER ${vitals.hunger} · WARMTH ${vitals.warmth}`, size: 14, bold: true, color: PARCH },
  ], null);
  regText('vitals', `HEALTH ${vitals.health} · HUNGER ${vitals.hunger} · WARMTH ${vitals.warmth}`);
}

function paintCountdown(ctx, cx, topY, firelightM, dawnIn) {
  labelBox(ctx, cx, topY, [
    { t: `FIRELIGHT ${firelightM}m · WOLVES AT 11m · DAWN IN ${dawnIn}`, size: 16, bold: true, color: PARCH },
  ], 'flame');
  regText('countdown', `FIRELIGHT ${firelightM}m · WOLVES AT 11m · DAWN IN ${dawnIn}`);
}

// --- COVER: night, DAY 7 20:00, SABLE lunging at the ring's edge ---
export function renderCover(ctx) {
  resetTexts();
  const cam = makeCam(26, GAME.campX, GAME.campY, 240);
  paintWorldBase(ctx, cam, 'cover', false);
  const { fx, fy, ringR } = paintFire(ctx, cam, SAVE.cover.firelight, false);
  paintAsh(ctx, cam, false);
  paintBiscuit(ctx, cam);
  // The pack, closing in.
  for (const p of SHOT_WOLVES.cover) paintWolf(ctx, cam, p, false);
  // The telegraph: one red dashed path + one LUNGE! + one cone.
  const sable = SHOT_WOLVES.cover.find((p) => p.id === 'sable');
  paintLunge(ctx, cam, sable, GAME.campX + 3, GAME.campY + 2);
  const sl = paintWolf(ctx, cam, sable, false); // redraw SABLE on top of the path
  // LUNGE! + the spear hit sit to the SIDE of the wolf, never above it —
  // the wolf's label lives above it.
  drawDisplay(ctx, 'lunge', 'LUNGE!', cam.x(sable.x) + 78, cam.gy(sable.y) - 18, 30, '#ff5a3c');
  drawDisplay(ctx, 'hit', '−12', cam.x(sable.x) + 52, cam.gy(sable.y) - 58, 26, '#ffd23e');
  // The headline: the named mechanic, the biggest text on the cover.
  drawDisplay(ctx, 'headline', GAME.quote, W / 2, 66, 44, '#e8c96a');
  // The countdown, under the headline.
  paintCountdown(ctx, W / 2, 84, SAVE.cover.firelight, SAVE.cover.dawnIn);
  // The two creature labels: GREYMAW + SABLE. The rest is a count.
  const grey = SHOT_WOLVES.cover.find((p) => p.id === 'greymaw');
  paintWolfLabel(ctx, cam, grey, wolfById('greymaw'), 'GREYMAW · CIRCLING 11m');
  paintWolfLabel(ctx, cam, sable, wolfById('sable'), 'SABLE · LUNGING! 9.5m');
  paintPackCount(ctx, W - 150, 300);
  // Labels only on objects with a changing state: fire + beacon.
  paintFireLabel(ctx, cam, SAVE.cover.firelight);
  paintBeaconLabel(ctx, cam);
  // The choice + the companion's one line, low on the frame, never overlapping.
  paintChoice(ctx, W / 2, 684);
  paintCompanion(ctx, W / 2, 744);
  return { texts: [...texts] };
}

// --- NIGHT: wider, GREYMAW lunging now, the storm overhead ---
export function renderNight(ctx) {
  resetTexts();
  const cam = makeCam(21, GAME.campX, GAME.campY, 240);
  paintWorldBase(ctx, cam, 'night', false);
  const { fx, fy } = paintFire(ctx, cam, SAVE.night.firelight, false);
  paintAsh(ctx, cam, false);
  paintBiscuit(ctx, cam);
  for (const p of SHOT_WOLVES.night) paintWolf(ctx, cam, p, false);
  const grey = SHOT_WOLVES.night.find((p) => p.id === 'greymaw');
  paintLunge(ctx, cam, grey, GAME.campX - 2, GAME.campY + 2);
  paintWolf(ctx, cam, grey, false);
  drawDisplay(ctx, 'lunge', 'LUNGE!', cam.x(grey.x) - 84, cam.gy(grey.y) - 18, 30, '#ff5a3c');
  drawDisplay(ctx, 'hit', '−12', cam.x(grey.x) - 58, cam.gy(grey.y) - 58, 26, '#ffd23e');
  drawDisplay(ctx, 'headline', 'THE PACK CLOSES IN', W / 2, 64, 38, '#e8c96a');
  paintCountdown(ctx, W / 2, 82, SAVE.night.firelight, SAVE.night.dawnIn);
  paintWolfLabel(ctx, cam, grey, wolfById('greymaw'), 'GREYMAW · LUNGING! 9.5m');
  const sable = SHOT_WOLVES.night.find((p) => p.id === 'sable');
  paintWolfLabel(ctx, cam, sable, wolfById('sable'), 'SABLE · CIRCLING 12m');
  paintPackCount(ctx, W - 150, 300);
  paintFireLabel(ctx, cam, SAVE.night.firelight);
  paintBeaconLabel(ctx, cam);
  paintVitals(ctx, W / 2, 700, SAVE.vitals);
  paintChoice(ctx, W / 2, 742);
  return { texts: [...texts] };
}

// --- LEDGER: the proof screen — big numbers, 42 recipes, the roster ---
export function renderLedger(ctx) {
  resetTexts();
  // Carved dark wood, in the world's art — not a parchment panel.
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#241c14');
  g.addColorStop(0.5, '#2e241a');
  g.addColorStop(1, '#1c150f');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  // Plank lines.
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.lineWidth = 2;
  for (let x = 160; x < W; x += 160) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
  }
  // Gold frame.
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 3;
  ctx.strokeRect(18, 18, W - 36, H - 36);
  ctx.strokeStyle = 'rgba(201, 162, 39, 0.4)';
  ctx.lineWidth = 1;
  ctx.strokeRect(26, 26, W - 52, H - 52);
  // Masthead.
  drawDisplay(ctx, 'ledger-title', 'GREYMAW', W / 2, 78, 46, '#e8c96a');
  drawText(ctx, 'ledger-sub', 'SEVEN NIGHTS, ONE CAMP — THE FIRELIGHT HOLDS THE PACK BACK', W / 2, 108, 16, PARCH_DIM, false);
  // The big-number banner.
  const t = SAVE.totals;
  const banner = [
    { n: String(SAVE.day), c: 'NIGHTS' },
    { n: String(t.wood), c: 'WOOD' },
    { n: String(RECIPES.length), c: 'RECIPES' },
    { n: String(WOLVES.length), c: 'WOLVES' },
    { n: String(t.wolvesRepelled), c: 'REPELLED' },
    { n: String(t.nightsSurvived), c: 'SURVIVED' },
    { n: `${t.beacon}/${t.beaconMax}`, c: 'BEACON' },
  ];
  const bw = (W - 120) / banner.length;
  banner.forEach((b, i) => {
    const cx = 60 + bw * (i + 0.5);
    drawDisplay(ctx, 'banner-' + b.c, b.n, cx, 190, 52, '#ffd23e');
    drawText(ctx, 'banner-cap-' + b.c, b.c, cx, 216, 13, PARCH_DIM, true);
  });
  ctx.strokeStyle = 'rgba(201, 162, 39, 0.5)';
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(60, 236); ctx.lineTo(W - 60, 236); ctx.stroke();
  // The 42 recipes, three columns: name left, cost right. Three columns
  // keep the roster, the totals line and the quote inside the frame.
  drawText(ctx, 'recipes-head', '42 RECIPES — EVERY ONE CRAFTED FROM THIS ISLAND', W / 2, 268, 15, PARCH, true);
  const colX = [70, 470, 870];
  const colW = 380;
  const rowH = 22;
  let idx = 0;
  for (const r of RECIPES) {
    const col = Math.floor(idx / 14);
    const row = idx % 14;
    const y = 292 + row * rowH;
    idx++;
    ctx.save();
    ctx.font = `bold 12px ${FONT}`;
    ctx.fillStyle = PARCH;
    ctx.textAlign = 'left';
    ctx.fillText(r.name, colX[col], y);
    ctx.font = `11px ${FONT}`;
    ctx.fillStyle = PARCH_DIM;
    ctx.textAlign = 'right';
    ctx.fillText(r.cost, colX[col] + colW, y);
    ctx.restore();
    regText('recipe-' + r.id, r.name + ' — ' + r.cost);
  }
  // The pack roster.
  const rosterY = 292 + 14 * rowH + 16;
  drawText(ctx, 'roster-head', 'THE PACK — EIGHT NAMED WOLVES', W / 2, rosterY, 15, PARCH, true);
  PACK_ROSTER.forEach((p, i) => {
    const cx = 60 + ((W - 120) / 8) * (i + 0.5);
    drawText(ctx, 'roster-' + p.name, p.name, cx, rosterY + 26, 13, PARCH, true);
    drawText(ctx, 'roster-state-' + p.name, p.state, cx, rosterY + 44, 11, PARCH_DIM, false);
  });
  // Totals line — the sim's REAL counts, not a pasted number.
  const simRec = runSim(GAME.seed).record;
  const ty = rosterY + 74;
  ctx.strokeStyle = 'rgba(201, 162, 39, 0.5)';
  ctx.beginPath(); ctx.moveTo(60, ty - 14); ctx.lineTo(W - 60, ty - 14); ctx.stroke();
  drawText(ctx, 'totals', `STEPS ${simRec.steps} · EVENTS ${simRec.events} · TRAPS SPRUNG ${t.trapsSprung} · BOSS HITS ${t.bossHits} · HEALTH ${SAVE.vitals.health} · HUNGER ${SAVE.vitals.hunger} · WARMTH ${SAVE.vitals.warmth}`, W / 2, ty + 8, 14, PARCH, false);
  drawText(ctx, 'ledger-quote', '“' + GAME.quote + '” — ASH', W / 2, ty + 34, 15, '#e8c96a', true);
  return { texts: [...texts] };
}

// --- DAWN: DAY 8 06:00, the fire banked, the pack retreating ---
export function renderDawn(ctx) {
  resetTexts();
  const cam = makeCam(24, GAME.campX, GAME.campY, 240);
  paintWorldBase(ctx, cam, 'dawn', true);
  paintFire(ctx, cam, SAVE.dawn.firelight, true);
  paintAsh(ctx, cam, true);
  paintBiscuit(ctx, cam);
  for (const p of SHOT_WOLVES.dawn) paintWolf(ctx, cam, p, true);
  // The title card, in the one skin.
  drawDisplay(ctx, 'dawn-title', 'GREYMAW — DAY 8 DAWNS', W / 2, 76, 42, '#e8c96a');
  labelBox(ctx, W / 2, 90, [
    { t: '7 NIGHTS SURVIVED · THE PACK RETREATS', size: 15, bold: true, color: PARCH },
  ], null);
  regText('dawn-sub', '7 NIGHTS SURVIVED · THE PACK RETREATS');
  paintPackCount(ctx, W - 150, 300);
  paintBeaconLabel(ctx, cam);
  paintVitals(ctx, W / 2, 700, SAVE.dawnVitals);
  drawText(ctx, 'dawn-quote', '“' + GAME.quote + '” — ASH', W / 2, 748, 16, '#e8c96a', true);
  return { texts: [...texts] };
}

// --- the live game: top-down, the same painted palette ---
export function renderLive(ctx, live) {
  resetTexts();
  const cam = makeCam(24, live.ash.x, live.ash.y, 240);
  paintSky(ctx, false);
  const ground = buildGround(GAME.seed);
  paintGround(ctx, cam, ground, false);
  const pines = buildPines(GAME.seed);
  paintPines(ctx, cam, pines, cam.x(GAME.campX), cam.gy(GAME.campY), false);
  paintLake(ctx, cam, false);
  paintCabin(ctx, cam, false);
  paintStones(ctx, cam, false);
  paintStructures(ctx, cam, false);
  paintFire(ctx, cam, live.firelight, false);
  // The pack, at their live distances.
  for (const p of SHOT_WOLVES.cover) paintWolf(ctx, cam, p, false);
  paintAsh(ctx, cam, false);
  paintBiscuit(ctx, cam);
  // HUD: vitals + pack + choice, in the one skin, top corners.
  paintVitals(ctx, 210, 18, { health: live.health, hunger: live.hunger, warmth: live.warmth });
  labelBox(ctx, W - 150, 18, [
    { t: `WOOD ${live.wood} · STONE ${live.stone}`, size: 14, bold: true, color: PARCH },
    { t: `FIRELIGHT ${live.firelight}m · WOLVES ${live.wolvesAt}m`, size: 13, color: PARCH_DIM },
  ], 'flame');
  regText('live-pack', `WOOD ${live.wood} · FIRELIGHT ${live.firelight}m`);
  paintChoice(ctx, W / 2, 706);
  // The log, canvas-drawn, bottom-left.
  ctx.save();
  ctx.font = `13px ${FONT}`;
  ctx.fillStyle = PARCH;
  ctx.textAlign = 'left';
  live.log.slice(-4).forEach((line, i) => {
    ctx.fillText(line, 16, 716 + i * 18);
    regText('live-log-' + i, line);
  });
  ctx.restore();
  return { texts: [...texts] };
}

// --- dispatch ---
export function renderShot(ctx, shot) {
  if (shot === 'cover') return renderCover(ctx);
  if (shot === 'night') return renderNight(ctx);
  if (shot === 'ledger') return renderLedger(ctx);
  if (shot === 'dawn') return renderDawn(ctx);
  throw new Error('unknown shot: ' + shot);
}
