// FROSTLINE scene renderer: flat-vector storybook terraces, warm light,
// firm silhouettes. Draws sky, mountains, farmstead, terraces with crops at
// five growth stages, farmer, animals, stream foreground and weather.
import { W, H, TOP_H, BANNER_H, BOT_Y, ROWS, COLS, TERRACE, PAL, cropById } from './config.js';
import { plotAt, stageOf, isRipe } from './world.js';

export const SCENE_Y = TOP_H + BANNER_H; // 86
const plotW = TERRACE.w / COLS;
export const plotRect = (row, col) => ({
  x: TERRACE.x + col * plotW, y: TERRACE.y + row * (TERRACE.rowH + TERRACE.gap),
  w: plotW, h: TERRACE.rowH,
});

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function circ(ctx, x, y, r, fill) { ctx.fillStyle = fill; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
function tri(ctx, x1, y1, x2, y2, x3, y3, fill) {
  ctx.fillStyle = fill; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.closePath(); ctx.fill();
}

export function drawSky(ctx, w) {
  const storm = w.weather.id === 'storm' || w.weather.id === 'rain';
  ctx.fillStyle = storm ? PAL.skyStorm : PAL.skyCream;
  ctx.fillRect(0, SCENE_Y, W, BOT_Y - SCENE_Y);
  // sun / storm clouds
  if (!storm) { circ(ctx, 1150, 150, 34, '#f6c453'); circ(ctx, 1150, 150, 46, 'rgba(246,196,83,.25)'); }
  ctx.fillStyle = storm ? '#8f8a7c' : '#fff6e0';
  for (const [cx, cy, s] of [[220, 140, 1], [520, 122, .8], [860, 146, 1.1], [1080, 118, .7]]) {
    ctx.beginPath();
    ctx.ellipse(cx, cy, 62 * s, 20 * s, 0, 0, 7); ctx.ellipse(cx + 40 * s, cy + 6, 44 * s, 16 * s, 0, 0, 7);
    ctx.ellipse(cx - 44 * s, cy + 8, 40 * s, 14 * s, 0, 0, 7); ctx.fill();
  }
  // far mountains with snow caps
  const peaks = [[-40, 300, 210, 150], [150, 300, 330, 118], [380, 300, 520, 158], [620, 300, 760, 126], [880, 300, 1010, 160], [1080, 300, 1240, 132], [1180, 300, 1340, 168]];
  for (const [x1, yb, x2, yt] of peaks) {
    const mx = (x1 + x2) / 2;
    tri(ctx, x1, yb, mx, yt, x2, yb, storm ? '#7d8b8a' : '#8fae9d');
    tri(ctx, mx - 26, yt + 34, mx, yt, mx + 26, yt + 34, '#f4f8f7');
  }
  // pine silhouettes on the ridge
  for (let i = 0; i < 26; i++) {
    const x = 18 + i * 50 + ((i * 37) % 23), y = 296 - ((i * 53) % 26);
    drawPine(ctx, x, y, 0.8 + (i % 3) * 0.22, storm ? '#4a6b52' : '#527a4e');
  }
}

export function drawPine(ctx, x, y, s, color = '#527a4e') {
  ctx.fillStyle = '#6b4426'; ctx.fillRect(x - 2 * s, y - 8 * s, 4 * s, 10 * s);
  tri(ctx, x - 13 * s, y - 6 * s, x, y - 34 * s, x + 13 * s, y - 6 * s, color);
  tri(ctx, x - 10 * s, y - 20 * s, x, y - 44 * s, x + 10 * s, y - 20 * s, color);
}

function drawHouse(ctx, x, y, s, wall, roof) {
  ctx.fillStyle = wall; ctx.fillRect(x, y - 44 * s, 74 * s, 44 * s);
  tri(ctx, x - 8 * s, y - 44 * s, x + 37 * s, y - 78 * s, x + 82 * s, y - 44 * s, roof);
  ctx.fillStyle = '#5b3a1f'; ctx.fillRect(x + 30 * s, y - 30 * s, 15 * s, 30 * s);
  ctx.fillStyle = '#ffd98a';
  ctx.fillRect(x + 9 * s, y - 36 * s, 12 * s, 12 * s); ctx.fillRect(x + 54 * s, y - 36 * s, 12 * s, 12 * s);
  ctx.strokeStyle = '#5b3a1f'; ctx.lineWidth = 2;
  ctx.strokeRect(x + 9 * s, y - 36 * s, 12 * s, 12 * s); ctx.strokeRect(x + 54 * s, y - 36 * s, 12 * s, 12 * s);
  // red lanterns
  circ(ctx, x - 2 * s, y - 38 * s, 5 * s, PAL.red); circ(ctx, x + 76 * s, y - 38 * s, 5 * s, PAL.red);
}

export function drawFarmstead(ctx, w) {
  const gy = TERRACE.y + 2;
  // grass bank behind terraces
  ctx.fillStyle = PAL.grass; ctx.fillRect(0, gy - 58, W, 60);
  ctx.fillStyle = PAL.grassDark; ctx.fillRect(0, gy - 58, W, 8);
  drawHouse(ctx, 130, gy - 52, 1.05, '#f0dcb4', '#8a4a2a');
  drawHouse(ctx, 330, gy - 52, 0.8, '#e8d2a8', '#7a3f24');
  // glasshouse
  ctx.fillStyle = 'rgba(190,228,232,.85)';
  ctx.fillRect(500, gy - 96, 120, 44);
  tri(ctx, 494, gy - 96, 560, gy - 126, 626, gy - 96, 'rgba(160,210,218,.9)');
  ctx.strokeStyle = '#5b7a72'; ctx.lineWidth = 3; ctx.strokeRect(500, gy - 96, 120, 44);
  ctx.beginPath(); ctx.moveTo(540, gy - 96); ctx.lineTo(540, gy - 52); ctx.moveTo(580, gy - 96); ctx.lineTo(580, gy - 52); ctx.stroke();
  ctx.fillStyle = '#6aa84f';
  for (let i = 0; i < 5; i++) circ(ctx, 518 + i * 22, gy - 62, 9, i % 2 ? '#7fae4c' : '#5d9247');
  // barn + silo
  drawHouse(ctx, 690, gy - 52, 0.95, '#b5533c', '#6e3a22');
  ctx.fillStyle = '#cbb894';
  ctx.fillRect(790, gy - 118, 34, 66);
  ctx.beginPath(); ctx.arc(807, gy - 118, 17, Math.PI, 0); ctx.fillStyle = '#8a4a2a'; ctx.fill();
  // pennant string between poles
  ctx.strokeStyle = '#5b3a1f'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(96, gy - 128); ctx.quadraticCurveTo(480, gy - 96, 880, gy - 128); ctx.stroke();
  const cols = ['#c63a2e', '#e8a81c', '#4d9a94', '#f7ecd2', '#7fae4c'];
  for (let i = 0; i < 22; i++) {
    const t = i / 21, x = 96 + t * 784, y = gy - 128 + Math.sin(t * Math.PI) * 26;
    tri(ctx, x, y, x + 16, y + 2, x + 8, y + 18, cols[i % 5]);
  }
  drawPine(ctx, 60, gy - 50, 1.5); drawPine(ctx, 920, gy - 50, 1.3); drawPine(ctx, 968, gy - 50, 1.6);
  drawGoat(ctx, 872, gy - 56, 1); drawGoat(ctx, 916, gy - 54, 0.8);
  for (let i = 0; i < 4; i++) drawHen(ctx, 452 + i * 26, gy - 54);
}

export function drawRightProps(ctx, w) {
  const gy = TERRACE.y + 2;
  // haystack, beehives, fence, market cart on the right bank
  ctx.fillStyle = '#e8c766'; ctx.beginPath(); ctx.ellipse(1052, gy + 210, 52, 40, 0, Math.PI, 0); ctx.fill();
  ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 3;
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(1052, gy + 210, 44 - i * 10, Math.PI, 0); ctx.stroke(); }
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = i % 2 ? '#f2d8a8' : '#e8c766';
    rr(ctx, 968 + i * 40, gy + 238, 32, 40, 6); ctx.fill();
    ctx.fillStyle = '#8a5a33'; ctx.fillRect(968 + i * 40, gy + 252, 32, 4); ctx.fillRect(968 + i * 40, gy + 264, 32, 4);
  }
  ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 5;
  for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.moveTo(916 + i * 52, gy + 318); ctx.lineTo(916 + i * 52, gy + 348); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(908, gy + 328); ctx.lineTo(1240, gy + 328); ctx.stroke();
  drawPine(ctx, 1216, gy + 210, 1.7); drawPine(ctx, 946, gy + 150, 1.2);
  // goats + hens on the bank
}
function drawGoat(ctx, x, y, s) {
  ctx.fillStyle = '#f2ead8';
  ctx.beginPath(); ctx.ellipse(x, y - 14 * s, 20 * s, 12 * s, 0, 0, 7); ctx.fill();
  circ(ctx, x + 22 * s, y - 24 * s, 8 * s, '#f2ead8');
  ctx.strokeStyle = '#8a7a5e'; ctx.lineWidth = 2.4 * s;
  ctx.beginPath(); ctx.moveTo(x + 18 * s, y - 30 * s); ctx.quadraticCurveTo(x + 12 * s, y - 40 * s, x + 20 * s, y - 42 * s); ctx.stroke();
  ctx.fillStyle = '#e2d4b8';
  for (const dx of [-13, -5, 8, 15]) ctx.fillRect(x + dx * s, y - 10 * s, 4 * s, 11 * s);
  circ(ctx, x + 25 * s, y - 25 * s, 1.8 * s, '#333');
}
function drawHen(ctx, x, y) {
  ctx.fillStyle = '#fff6e6'; ctx.beginPath(); ctx.ellipse(x, y - 7, 9, 7, 0, 0, 7); ctx.fill();
  circ(ctx, x + 8, y - 13, 4.5, '#fff6e6'); circ(ctx, x + 8, y - 18, 2.6, PAL.red);
  tri(ctx, x + 12, y - 13, x + 17, y - 11, x + 12, y - 10, PAL.gold);
}

// One crop drawing per kind and stage (5 stages × 12 crops = 60 drawings).
export function drawCrop(ctx, crop, stage, x, y, s = 1) {
  const leaf = crop.leaf, fruit = crop.fruit;
  if (stage === 0) { // sprout
    ctx.strokeStyle = leaf; ctx.lineWidth = 3 * s;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x - 6 * s, y - 10 * s, x - 10 * s, y - 12 * s);
    ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 6 * s, y - 10 * s, x + 10 * s, y - 13 * s); ctx.stroke();
    return;
  }
  const hgt = [0, 16, 26, 34, 40][stage] * s;
  ctx.strokeStyle = leaf; ctx.lineWidth = 3.4 * s;
  for (const dx of [-9, -3, 3, 9]) {
    ctx.beginPath(); ctx.moveTo(x + dx * s * 0.5, y);
    ctx.quadraticCurveTo(x + dx * s, y - hgt * 0.6, x + dx * s * 1.25, y - hgt); ctx.stroke();
  }
  // leaf blobs
  circ(ctx, x - 10 * s, y - hgt * 0.55, 7 * s, leaf);
  circ(ctx, x + 10 * s, y - hgt * 0.6, 7 * s, leaf);
  circ(ctx, x, y - hgt * 0.8, 8 * s, leaf);
  if (stage < 3) return;
  const fr = stage === 4 ? 1 : 0.62;
  if (crop.kind === 'grain') {
    for (const dx of [-11, 0, 11]) {
      ctx.fillStyle = fruit;
      ctx.beginPath(); ctx.ellipse(x + dx * s, y - hgt - 6 * s, 4.5 * s * fr + 2, 11 * s * fr + 3, dx * 0.02, 0, 7); ctx.fill();
    }
  } else if (crop.kind === 'head') {
    circ(ctx, x, y - 12 * s, 15 * s * fr + 4, fruit);
    ctx.strokeStyle = leaf; ctx.lineWidth = 2.4 * s;
    ctx.beginPath(); ctx.arc(x, y - 12 * s, 10 * s * fr + 3, 0.4, 2.6); ctx.stroke();
  } else if (crop.kind === 'flower') {
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * Math.PI * 2;
      circ(ctx, x + Math.cos(a) * 10 * s * fr, y - hgt - 8 * s + Math.sin(a) * 10 * s * fr, 6 * s * fr + 2, fruit);
    }
    circ(ctx, x, y - hgt - 8 * s, 6.5 * s * fr + 2, '#6b4426');
  } else if (crop.kind === 'berry' || crop.kind === 'herb') {
    for (const [dx, dy] of [[-11, -14], [0, -22], [11, -15], [-6, -28], [7, -29]])
      circ(ctx, x + dx * s, y + dy * s * fr - 4, 4.6 * s * fr + 1.6, fruit);
  } else if (crop.kind === 'root') {
    ctx.fillStyle = fruit;
    ctx.beginPath(); ctx.ellipse(x, y - 4 * s, 9 * s * fr + 3, 7 * s * fr + 2, 0, 0, 7); ctx.fill();
    if (stage === 4) circ(ctx, x + 13 * s, y - 3 * s, 5.5 * s, fruit);
  } else { // leafy
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * Math.PI * 2;
      ctx.fillStyle = i % 2 ? fruit : leaf;
      ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * 9 * s, y - 14 * s + Math.sin(a) * 6 * s, 8 * s * fr + 2, 5 * s * fr + 2, a, 0, 7); ctx.fill();
    }
  }
}

export function drawTerraces(ctx, w) {
  // side grass banks
  ctx.fillStyle = PAL.grassDark;
  ctx.fillRect(0, TERRACE.y - 6, TERRACE.x - 8, BOT_Y - TERRACE.y - 64);
  ctx.fillRect(TERRACE.x + TERRACE.w + 8, TERRACE.y - 6, W - TERRACE.x - TERRACE.w - 8, BOT_Y - TERRACE.y - 64);
  for (let r = 0; r < ROWS; r++) {
    const y = TERRACE.y + r * (TERRACE.rowH + TERRACE.gap);
    const frozen = r <= w.frostRow;
    const threatened = r === w.frostTonight;
    // stone retaining wall
    ctx.fillStyle = PAL.stone; ctx.fillRect(TERRACE.x - 6, y + TERRACE.rowH - 4, TERRACE.w + 12, 10);
    ctx.fillStyle = PAL.stoneDark;
    for (let i = 0; i < 26; i++) ctx.fillRect(TERRACE.x + i * 31 + (r % 2) * 14, y + TERRACE.rowH - 3, 24, 3);
    for (let c = 0; c < COLS; c++) {
      const p = plotAt(w, r, c), rect = plotRect(r, c);
      // soil bed
      ctx.fillStyle = p.tilled ? (frozen ? '#8a7a6a' : PAL.soil) : (frozen ? '#a8b8a0' : '#8fbf6a');
      rr(ctx, rect.x + 3, rect.y + 4, rect.w - 6, rect.h - 8, 7); ctx.fill();
      if (p.tilled) {
        ctx.strokeStyle = frozen ? '#77685c' : PAL.soilDark; ctx.lineWidth = 3;
        for (let i = 0; i < 3; i++) {
          ctx.beginPath(); ctx.moveTo(rect.x + 10, rect.y + 15 + i * 13);
          ctx.lineTo(rect.x + rect.w - 10, rect.y + 15 + i * 13); ctx.stroke();
        }
        if (p.mulch > 0) { ctx.fillStyle = '#c9a45c'; for (let i = 0; i < 7; i++) circ(ctx, rect.x + 16 + i * 14, rect.y + 12 + (i % 3) * 13, 2.6, '#c9a45c'); }
      } else {
        ctx.strokeStyle = PAL.grassDark; ctx.lineWidth = 2;
        for (let i = 0; i < 6; i++) {
          const gx = rect.x + 14 + i * 17;
          ctx.beginPath(); ctx.moveTo(gx, rect.y + 40); ctx.lineTo(gx - 3, rect.y + 30);
          ctx.moveTo(gx + 5, rect.y + 40); ctx.lineTo(gx + 8, rect.y + 31); ctx.stroke();
        }
      }
      if (p.crop) drawCrop(ctx, cropById(p.crop), stageOf(p), rect.x + rect.w / 2, rect.y + rect.h - 9, 0.92);
      if (p.watered && p.crop) { ctx.fillStyle = 'rgba(90,170,220,.5)'; rr(ctx, rect.x + 5, rect.y + rect.h - 15, rect.w - 10, 7, 3); ctx.fill(); }
      if (frozen) { ctx.fillStyle = 'rgba(220,238,250,.55)'; rr(ctx, rect.x + 3, rect.y + 4, rect.w - 6, rect.h - 8, 7); ctx.fill(); }
    }
    if (threatened) {
      ctx.strokeStyle = '#eaf4fb'; ctx.lineWidth = 3; ctx.setLineDash([10, 7]);
      rr(ctx, TERRACE.x - 4, y + 1, TERRACE.w + 8, TERRACE.rowH + 2, 9); ctx.stroke(); ctx.setLineDash([]);
    }
    // terrace number stone
    ctx.fillStyle = PAL.cream; circ(ctx, TERRACE.x - 26, y + 26, 13, PAL.cream);
    ctx.fillStyle = PAL.inkBrown; ctx.font = 'bold 15px Georgia,serif'; ctx.textAlign = 'center';
    ctx.fillText(String(r + 1), TERRACE.x - 26, y + 31);
  }
}

export function drawFarmer(ctx, w) {
  ctx.save();
  const rect0 = plotRect(w.farmer.row, w.farmer.col);
  ctx.translate(rect0.x + rect0.w / 2 + 26, rect0.y + rect0.h - 6); ctx.scale(1.28, 1.28); ctx.translate(-(rect0.x + rect0.w / 2 + 26), -(rect0.y + rect0.h - 6));
  const rect = rect0;
  const x = rect.x + rect.w / 2 + 26, y = rect.y + rect.h - 6;
  const swing = w.farmer.swing > 0 ? Math.sin(w.farmer.swing * Math.PI) : 0;
  // legs + boots
  ctx.fillStyle = '#4a5a7a'; ctx.fillRect(x - 9, y - 26, 7, 24); ctx.fillRect(x + 3, y - 26, 7, 24);
  ctx.fillStyle = '#3a2818'; ctx.fillRect(x - 11, y - 4, 11, 5); ctx.fillRect(x + 2, y - 4, 11, 5);
  // coat
  ctx.fillStyle = '#b5533c'; rr(ctx, x - 13, y - 58, 27, 36, 7); ctx.fill();
  ctx.fillStyle = '#f7ecd2'; ctx.fillRect(x - 13, y - 34, 27, 5);
  // head + wide hat
  circ(ctx, x + 1, y - 68, 10, '#e8b48a');
  ctx.fillStyle = '#e8c766'; ctx.beginPath(); ctx.ellipse(x + 1, y - 74, 21, 6, 0, 0, 7); ctx.fill();
  ctx.fillRect(x - 9, y - 86, 20, 12);
  ctx.fillStyle = PAL.red; ctx.fillRect(x - 9, y - 78, 20, 4);
  // arm + hoe, mid-swing toward the plot
  const hx = x - 34 - swing * 10, hy = y - 16 + swing * 8;
  ctx.strokeStyle = '#b5533c'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 8, y - 50); ctx.lineTo(hx + 16, hy - 14); ctx.stroke();
  ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(hx + 22, hy - 26); ctx.lineTo(hx, hy + 6); ctx.stroke();
  ctx.strokeStyle = '#9aa4ae'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(hx, hy + 6); ctx.lineTo(hx - 13, hy + 2); ctx.stroke();
  ctx.lineCap = 'butt';
  ctx.restore();
}

export function drawStream(ctx, w) {
  const y = BOT_Y - 50;
  ctx.fillStyle = PAL.teal; ctx.fillRect(0, y, W, 50);
  ctx.fillStyle = PAL.tealDeep; ctx.fillRect(0, y, W, 7);
  // ripples + lily pads
  ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = 2;
  for (let i = 0; i < 16; i++) {
    const x = 60 + i * 78 + (i % 3) * 17, ry = y + 22 + (i % 3) * 13;
    ctx.beginPath(); ctx.ellipse(x, ry, 17, 4.5, 0, 0.15, Math.PI - 0.15); ctx.stroke();
  }
  for (const [x, ry] of [[210, y + 40], [560, y + 30], [1010, y + 44]]) {
    ctx.fillStyle = '#5d9247'; ctx.beginPath(); ctx.ellipse(x, ry, 15, 6, 0, 0, 7); ctx.fill();
    circ(ctx, x + 4, ry - 4, 4.5, '#f2a7c3');
  }
  // ducks
  for (const [x, ry] of [[330, y + 34], [392, y + 42], [760, y + 36]]) {
    ctx.fillStyle = '#fff6e6'; ctx.beginPath(); ctx.ellipse(x, ry, 13, 8, 0, 0, 7); ctx.fill();
    circ(ctx, x + 12, ry - 8, 6, '#fff6e6'); tri(ctx, x + 17, ry - 8, x + 25, ry - 6, x + 17, ry - 4, PAL.gold);
  }
  // wooden footbridge + lantern posts
  ctx.fillStyle = '#8a5a33';
  ctx.beginPath(); ctx.moveTo(920, y + 4); ctx.quadraticCurveTo(1010, y - 26, 1100, y + 4);
  ctx.lineTo(1100, y + 16); ctx.quadraticCurveTo(1010, y - 12, 920, y + 16); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#6b4426'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(924, y - 12); ctx.quadraticCurveTo(1010, y - 40, 1096, y - 12); ctx.stroke();
  for (const x of [128, 1160]) {
    ctx.fillStyle = '#5b3a1f'; ctx.fillRect(x, y - 52, 6, 56);
    circ(ctx, x + 3, y - 58, 9, PAL.red); circ(ctx, x + 3, y - 58, 14, 'rgba(198,58,46,.22)');
  }
  // frost gauge, left
  const gx = 34, gy = y - 118;
  ctx.fillStyle = PAL.cream; rr(ctx, gx - 13, gy - 14, 26, 128, 12); ctx.fill();
  ctx.strokeStyle = PAL.inkBrown; ctx.lineWidth = 2; rr(ctx, gx - 13, gy - 14, 26, 128, 12); ctx.stroke();
  const frac = (w.frostRow + 1) / ROWS;
  ctx.fillStyle = PAL.frostBlue; rr(ctx, gx - 7, gy + 100 - frac * 100, 14, frac * 100 + 6, 6); ctx.fill();
  circ(ctx, gx, gy + 104, 10, PAL.frostBlue);
  ctx.fillStyle = PAL.inkBrown; ctx.font = 'bold 11px Georgia,serif'; ctx.textAlign = 'center';
  ctx.fillText('FROST', gx, gy - 20);
}

export function drawWeatherFx(ctx, w) {
  if (w.weather.id === 'rain' || w.weather.id === 'storm') {
    ctx.strokeStyle = 'rgba(220,235,250,.65)'; ctx.lineWidth = 2;
    for (let i = 0; i < 130; i++) {
      const x = (i * 97) % W, y = SCENE_Y + ((i * 61) % (BOT_Y - SCENE_Y - 40));
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 7, y + 17); ctx.stroke();
    }
  }
  if (w.weather.id === 'snow') {
    for (let i = 0; i < 110; i++) circ(ctx, (i * 83) % W, SCENE_Y + ((i * 47) % (BOT_Y - SCENE_Y)), 2.6, 'rgba(255,255,255,.85)');
  }
  // drifting frost mist over taken terraces
  if (w.frostRow >= 0) {
    ctx.fillStyle = 'rgba(234,244,251,.28)';
    const y = TERRACE.y + (w.frostRow + 1) * (TERRACE.rowH + TERRACE.gap) - 16;
    ctx.beginPath(); ctx.ellipse(TERRACE.x + TERRACE.w / 2, y, TERRACE.w / 2, 17, 0, 0, 7); ctx.fill();
  }
}

export function pill(ctx, x, y, text, fill = PAL.cream, ink = PAL.inkBrown) {
  ctx.font = 'bold 16px "Trebuchet MS",Verdana,sans-serif';
  const tw = ctx.measureText(text).width + 24;
  ctx.fillStyle = fill; rr(ctx, x - tw / 2, y - 15, tw, 30, 15); ctx.fill();
  ctx.strokeStyle = 'rgba(74,44,23,.35)'; ctx.lineWidth = 1.6; rr(ctx, x - tw / 2, y - 15, tw, 30, 15); ctx.stroke();
  ctx.fillStyle = ink; ctx.textAlign = 'center'; ctx.fillText(text, x, y + 6); ctx.textAlign = 'left';
  return tw;
}
