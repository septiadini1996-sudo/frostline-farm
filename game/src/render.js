// FROSTLINE scene renderer (v3.6): shaded storybook terraces raised
// edge to edge above an earth bank and a broad meltwater river — layered
// sky and peaks, textured soil and meadow, organic crops, a frost mill
// wheel turning in the current, geese, living banks. Flat fields are
// banned: every surface carries gradient, texture or shade.
import { W, TOP_H, BANNER_H, BOT_Y, ROWS, COLS, TERRACE, FIELD_BOTTOM, STREAM_Y, PAL, cropById } from './config.js';
import { plotAt, stageOf } from './world.js';
import { shade, hash, rr, ell, circ, tri, shadow, leaf, orb, drawCropRich, drawFarmerRich } from './art.js';

export const SCENE_Y = TOP_H + BANNER_H;
const plotW = TERRACE.w / COLS;
export const plotRect = (row, col) => ({
  x: TERRACE.x + col * plotW, y: TERRACE.y + row * (TERRACE.rowH + TERRACE.gap),
  w: plotW, h: TERRACE.rowH,
});
export const drawCrop = (ctx, crop, stage, x, y, s = 1, seed = 7) =>
  drawCropRich(ctx, crop, stage, x, y, s, seed);

function cloud(ctx, cx, cy, s, storm) {
  const top = storm ? '#a49e8e' : '#fffaf0', belly = storm ? '#7d7868' : '#f0dcba';
  ell(ctx, cx, cy + 9 * s, 58 * s, 17 * s, belly);
  ell(ctx, cx - 38 * s, cy + 5 * s, 36 * s, 15 * s, belly);
  ell(ctx, cx + 42 * s, cy + 6 * s, 38 * s, 14 * s, belly);
  ell(ctx, cx - 20 * s, cy - 4 * s, 34 * s, 18 * s, top);
  ell(ctx, cx + 16 * s, cy - 9 * s, 38 * s, 21 * s, top);
  ell(ctx, cx + 46 * s, cy - 1 * s, 28 * s, 14 * s, top);
  ell(ctx, cx + 8 * s, cy - 17 * s, 24 * s, 10 * s, storm ? '#b5b0a0' : '#ffffff');
}
function birds(ctx, storm) {
  ctx.strokeStyle = storm ? 'rgba(60,58,50,.75)' : 'rgba(90,70,50,.8)';
  ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  for (const [x, y, s] of [[300, 128, 1], [348, 112, 0.8], [700, 104, 0.9], [752, 122, 0.7], [1010, 96, 0.85]]) {
    ctx.beginPath();
    ctx.moveTo(x - 10 * s, y); ctx.quadraticCurveTo(x - 4 * s, y - 6 * s, x, y);
    ctx.quadraticCurveTo(x + 4 * s, y - 6 * s, x + 10 * s, y); ctx.stroke();
  }
  ctx.lineCap = 'butt';
}
export function drawPine(ctx, x, y, s, tone = 0) {
  shadow(ctx, x + 3 * s, y + 2 * s, 15 * s, 4 * s, 0.18);
  ctx.fillStyle = '#6b4426'; ctx.fillRect(x - 2.6 * s, y - 12 * s, 5.2 * s, 14 * s);
  ctx.fillStyle = '#54341c'; ctx.fillRect(x + 0.6 * s, y - 12 * s, 2 * s, 14 * s);
  const greens = ['#3f6b3e', '#4a7a44', '#578a4c'];
  for (let tier = 0; tier < 3; tier++) {
    const tw = (19 - tier * 4.6) * s, ty = y - (10 + tier * 15) * s, th = 26 * s;
    const base = greens[(tier + tone) % 3];
    tri(ctx, x - tw, ty, x, ty - th, x + tw, ty, shade(base, 0.78));
    tri(ctx, x - tw, ty, x, ty - th, x + tw * 0.24, ty, base);
    tri(ctx, x - tw * 0.55, ty - th * 0.3, x, ty - th, x + tw * 0.1, ty - th * 0.34, shade(base, 1.22));
    // snow dusting on the lit side
    ctx.fillStyle = 'rgba(240,248,252,.8)';
    ctx.beginPath(); ctx.moveTo(x - tw * 0.6, ty - th * 0.42);
    ctx.quadraticCurveTo(x - tw * 0.2, ty - th * 0.62, x, ty - th);
    ctx.quadraticCurveTo(x - tw * 0.14, ty - th * 0.5, x - tw * 0.34, ty - th * 0.36);
    ctx.closePath(); ctx.fill();
  }
}
function mountainLayer(ctx, baseY, peaks, color, snow, haze) {
  for (const [x1, x2, yt] of peaks) {
    const mx = (x1 + x2) / 2;
    tri(ctx, x1, baseY, mx, yt, x2, baseY, shade(color, 0.82)); // shadow face
    tri(ctx, x1, baseY, mx, yt, mx + (x2 - x1) * 0.14, baseY, color); // lit face
    // rock strata
    ctx.strokeStyle = 'rgba(60,70,66,.25)'; ctx.lineWidth = 2.4;
    for (let i = 1; i <= 3; i++) {
      const t = i / 4, ly = yt + (baseY - yt) * t;
      ctx.beginPath(); ctx.moveTo(mx - (mx - x1) * t * 0.86, ly);
      ctx.lineTo(mx + (x2 - mx) * t * 0.86, ly - 4); ctx.stroke();
    }
    // snow cap with shaded edge
    const sw = (x2 - x1) * 0.16;
    ctx.fillStyle = shade(snow, 0.9);
    ctx.beginPath(); ctx.moveTo(mx - sw, yt + (baseY - yt) * 0.24);
    ctx.lineTo(mx, yt); ctx.lineTo(mx + sw, yt + (baseY - yt) * 0.24);
    ctx.lineTo(mx + sw * 0.4, yt + (baseY - yt) * 0.17);
    ctx.lineTo(mx, yt + (baseY - yt) * 0.27);
    ctx.lineTo(mx - sw * 0.45, yt + (baseY - yt) * 0.16); ctx.closePath(); ctx.fill();
    ctx.fillStyle = snow;
    ctx.beginPath(); ctx.moveTo(mx - sw, yt + (baseY - yt) * 0.24);
    ctx.lineTo(mx, yt); ctx.lineTo(mx + sw * 0.24, yt + (baseY - yt) * 0.2);
    ctx.lineTo(mx - sw * 0.45, yt + (baseY - yt) * 0.16); ctx.closePath(); ctx.fill();
  }
  if (haze) { ctx.fillStyle = haze; ctx.fillRect(0, baseY - 130, W, 132); }
}
export function drawSky(ctx, w) {
  const storm = w.weather.id === 'storm' || w.weather.id === 'rain';
  const g = ctx.createLinearGradient(0, SCENE_Y, 0, BOT_Y);
  if (storm) { g.addColorStop(0, '#a8a294'); g.addColorStop(0.55, '#c2bda9'); g.addColorStop(1, '#d8d2ba'); }
  else { g.addColorStop(0, '#f7e7c2'); g.addColorStop(0.5, '#f3e3bc'); g.addColorStop(1, '#eed9ac'); }
  ctx.fillStyle = g; ctx.fillRect(0, SCENE_Y, W, BOT_Y - SCENE_Y);
  if (!storm) { // sun with halo and warm spill
    const sg = ctx.createRadialGradient(1146, 146, 6, 1146, 146, 130);
    sg.addColorStop(0, 'rgba(255,224,150,.95)'); sg.addColorStop(0.32, 'rgba(246,196,83,.55)');
    sg.addColorStop(1, 'rgba(246,196,83,0)');
    ctx.fillStyle = sg; ctx.fillRect(1000, 0, 280, 300);
    circ(ctx, 1146, 146, 33, '#f6c453'); circ(ctx, 1136, 136, 25, '#ffd98a');
    ell(ctx, 1134, 134, 12, 8, 'rgba(255,252,230,.9)', -0.6);
  }
  cloud(ctx, 210, 138, 1, storm); cloud(ctx, 540, 116, 0.78, storm);
  cloud(ctx, 866, 142, 1.08, storm); cloud(ctx, 1090, 112, 0.66, storm);
  if (storm) { cloud(ctx, 380, 128, 0.9, true); cloud(ctx, 980, 150, 0.95, true); }
  birds(ctx, storm);
  // three depth layers of peaks with atmospheric haze between
  mountainLayer(ctx, 302, [[-120, 240, 150], [160, 500, 118], [440, 760, 156], [700, 1030, 124], [970, 1300, 158], [1180, 1420, 136]],
    storm ? '#8b9a94' : '#a4bfa8', '#eef4f2', storm ? 'rgba(190,186,168,.34)' : 'rgba(247,231,194,.4)');
  mountainLayer(ctx, 306, [[-80, 300, 196], [240, 580, 168], [520, 860, 204], [800, 1120, 176], [1060, 1380, 208]],
    storm ? '#6f8578' : '#7fa383', '#f4f8f7', storm ? 'rgba(190,186,168,.2)' : 'rgba(247,231,194,.22)');
  // forested ridge: two rows of pines, far row hazier
  for (let i = 0; i < Math.ceil(TERRACE.w / 27); i++) {
    const x = 8 + i * 44 + hash(i, 3) * 22, y = 300 - hash(i, 5) * 20;
    drawPine(ctx, x, y, 0.62 + hash(i, 7) * 0.3, i % 3);
  }
  ctx.fillStyle = storm ? 'rgba(190,186,168,.18)' : 'rgba(247,231,194,.16)';
  ctx.fillRect(0, 238, W, 66);
}

function thatchRoof(ctx, x, y, wdt, hgt, base) {
  tri(ctx, x - 10, y, x + wdt / 2, y - hgt, x + wdt + 10, y, shade(base, 0.8));
  tri(ctx, x - 10, y, x + wdt / 2, y - hgt, x + wdt * 0.62, y, base);
  ctx.strokeStyle = 'rgba(90,58,28,.4)'; ctx.lineWidth = 1.8;
  for (let i = 0; i < 9; i++) {
    const t = i / 8, rx = x - 6 + t * (wdt + 12);
    ctx.beginPath(); ctx.moveTo(x + wdt / 2 + (rx - x - wdt / 2) * 0.24, y - hgt * 0.82);
    ctx.lineTo(rx, y - 2); ctx.stroke();
  }
  ctx.fillStyle = shade(base, 1.18); ctx.fillRect(x - 11, y - 4, wdt + 22, 5);
}
function drawHouse(ctx, x, y, s, wall, roof, timber = true) {
  shadow(ctx, x + 38 * s, y + 3 * s, 48 * s, 7 * s, 0.24);
  // stone foundation
  ctx.fillStyle = '#8d7f6e'; ctx.fillRect(x - 3 * s, y - 9 * s, 80 * s, 10 * s);
  ctx.fillStyle = '#77685c';
  for (let i = 0; i < 5; i++) rr(ctx, x + (i * 16 - 1) * s, y - 8 * s, 13 * s, 7 * s, 3 * s), ctx.fill();
  const wg = ctx.createLinearGradient(x, y - 52 * s, x + 74 * s, y);
  wg.addColorStop(0, shade(wall, 1.1)); wg.addColorStop(0.6, wall); wg.addColorStop(1, shade(wall, 0.86));
  ctx.fillStyle = wg; ctx.fillRect(x, y - 52 * s, 74 * s, 45 * s);
  if (timber) { // half-timber framing
    ctx.strokeStyle = 'rgba(91,58,31,.75)'; ctx.lineWidth = 3.4 * s;
    ctx.strokeRect(x + 1.5 * s, y - 50.5 * s, 71 * s, 42 * s);
    ctx.beginPath();
    ctx.moveTo(x + 24 * s, y - 52 * s); ctx.lineTo(x + 24 * s, y - 8 * s);
    ctx.moveTo(x + 50 * s, y - 52 * s); ctx.lineTo(x + 50 * s, y - 8 * s);
    ctx.moveTo(x, y - 30 * s); ctx.lineTo(x + 24 * s, y - 52 * s);
    ctx.moveTo(x + 74 * s, y - 30 * s); ctx.lineTo(x + 50 * s, y - 52 * s);
    ctx.stroke();
  }
  // door with planks, handle, step
  ctx.fillStyle = '#5b3a1f'; rr(ctx, x + 30 * s, y - 34 * s, 15 * s, 27 * s, 4 * s); ctx.fill();
  ctx.strokeStyle = 'rgba(40,24,12,.6)'; ctx.lineWidth = 1.6 * s;
  for (const dx of [35, 40]) { ctx.beginPath(); ctx.moveTo(x + dx * s, y - 33 * s); ctx.lineTo(x + dx * s, y - 8 * s); ctx.stroke(); }
  circ(ctx, x + 42.4 * s, y - 20 * s, 1.9 * s, '#e8a81c');
  ctx.fillStyle = '#9a8d7d'; ctx.fillRect(x + 27 * s, y - 7 * s, 21 * s, 4 * s);
  // windows: warm glow, cross frame, flower box
  for (const wx of [8, 54]) {
    const winG = ctx.createLinearGradient(x + wx * s, y - 44 * s, x + wx * s, y - 28 * s);
    winG.addColorStop(0, '#ffe9a8'); winG.addColorStop(1, '#f2b95e');
    ctx.fillStyle = winG; ctx.fillRect(x + wx * s, y - 44 * s, 13 * s, 15 * s);
    ctx.strokeStyle = '#5b3a1f'; ctx.lineWidth = 2.2 * s;
    ctx.strokeRect(x + wx * s, y - 44 * s, 13 * s, 15 * s);
    ctx.beginPath();
    ctx.moveTo(x + (wx + 6.5) * s, y - 44 * s); ctx.lineTo(x + (wx + 6.5) * s, y - 29 * s);
    ctx.moveTo(x + wx * s, y - 36.5 * s); ctx.lineTo(x + (wx + 13) * s, y - 36.5 * s); ctx.stroke();
    ctx.fillStyle = '#7a4a2a'; ctx.fillRect(x + (wx - 1.5) * s, y - 28.4 * s, 16 * s, 4.6 * s);
    for (let f = 0; f < 4; f++) orb(ctx, x + (wx + 1.6 + f * 3.6) * s, y - 29.6 * s, 2.3 * s, ['#d93a3a', '#f2a7c3', '#f2b01e', '#d93a3a'][f]);
    leaf(ctx, x + (wx + 2) * s, y - 27 * s, 7 * s, 3 * s, -0.7, '#5d9247');
  }
  thatchRoof(ctx, x, y - 50 * s, 74 * s, 34 * s, roof);
  // chimney + smoke curls
  ctx.fillStyle = '#8d7f6e'; ctx.fillRect(x + 54 * s, y - 88 * s, 11 * s, 20 * s);
  ctx.fillStyle = '#77685c'; ctx.fillRect(x + 52.6 * s, y - 90 * s, 13.8 * s, 4 * s);
  for (let i = 0; i < 4; i++)
    ell(ctx, x + (60 + i * 5) * s, y - (98 + i * 11) * s, (5 + i * 2.6) * s, (4 + i * 1.8) * s, `rgba(250,248,242,${0.75 - i * 0.16})`);
  // hanging lanterns with glow
  for (const lx of [-4, 78]) {
    circ(ctx, x + lx * s, y - 44 * s, 11 * s, 'rgba(255,196,90,.3)');
    ell(ctx, x + lx * s, y - 44 * s, 5 * s, 6.4 * s, PAL.red);
    ell(ctx, x + (lx - 1.4) * s, y - 46.4 * s, 2 * s, 3 * s, '#ff9a7a');
    ctx.fillStyle = '#5b3a1f'; ctx.fillRect(x + (lx - 3) * s, y - 51.4 * s, 6 * s, 2.4 * s);
  }
}
export function drawGoat(ctx, x, y, s, coat = '#f2ead8') {
  shadow(ctx, x, y + 2 * s, 24 * s, 5 * s, 0.22);
  ctx.fillStyle = shade(coat, 0.88);
  for (const dx of [-14, 12]) ctx.fillRect(x + dx * s, y - 15 * s, 5 * s, 16 * s);
  ctx.fillStyle = coat;
  for (const dx of [-7, 17]) ctx.fillRect(x + dx * s, y - 15 * s, 5 * s, 16 * s);
  ctx.fillStyle = '#4a3a2a';
  for (const dx of [-14, -7, 12, 17]) ctx.fillRect(x + dx * s, y - 2.6 * s, 5.6 * s, 3.4 * s);
  ell(ctx, x, y - 24 * s, 23 * s, 14.4 * s, shade(coat, 0.9));
  ell(ctx, x - 3 * s, y - 27 * s, 20 * s, 12.6 * s, coat);
  ell(ctx, x - 9 * s, y - 31 * s, 11 * s, 6.4 * s, shade(coat, 1.06)); // lit back
  ell(ctx, x - 12 * s, y - 22 * s, 7 * s, 5.4 * s, 'rgba(150,120,90,.35)'); // patch
  // tail up
  ctx.strokeStyle = coat; ctx.lineWidth = 4.6 * s; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 21 * s, y - 30 * s); ctx.quadraticCurveTo(x - 27 * s, y - 40 * s, x - 23 * s, y - 45 * s); ctx.stroke();
  // neck + head, horns, beard, ear, eye
  ctx.strokeStyle = coat; ctx.lineWidth = 10 * s;
  ctx.beginPath(); ctx.moveTo(x + 17 * s, y - 30 * s); ctx.lineTo(x + 26 * s, y - 42 * s); ctx.stroke();
  ctx.lineCap = 'butt';
  ell(ctx, x + 30 * s, y - 45 * s, 10 * s, 7.6 * s, coat, 0.5);
  ell(ctx, x + 37 * s, y - 41 * s, 5.6 * s, 4.4 * s, shade(coat, 0.94), 0.5);
  circ(ctx, x + 40.6 * s, y - 42.4 * s, 1.5 * s, '#8a6a5e');
  ctx.strokeStyle = '#a08a6a'; ctx.lineWidth = 3.4 * s; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x + 24 * s, y - 52 * s);
  ctx.quadraticCurveTo(x + 14 * s, y - 62 * s, x + 21 * s, y - 66 * s); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 29 * s, y - 53 * s);
  ctx.quadraticCurveTo(x + 21 * s, y - 64 * s, x + 28 * s, y - 68 * s); ctx.stroke();
  ctx.lineCap = 'butt';
  ell(ctx, x + 22 * s, y - 47 * s, 6.4 * s, 3.2 * s, shade(coat, 0.92), 0.9); // ear
  tri(ctx, x + 33 * s, y - 37 * s, x + 38 * s, y - 37 * s, x + 35.4 * s, y - 28 * s, shade(coat, 0.9)); // beard
  circ(ctx, x + 31 * s, y - 47 * s, 2.1 * s, '#33241a');
  circ(ctx, x + 30.3 * s, y - 47.8 * s, 0.75 * s, '#fff');
  circ(ctx, x + 24 * s, y - 38 * s, 2.6 * s, PAL.red); // collar bell
  circ(ctx, x + 23.2 * s, y - 39 * s, 1 * s, '#ffd98a');
}
export function drawHen(ctx, x, y, s = 1, coat = '#fff6e6') {
  shadow(ctx, x, y + 1.6 * s, 11 * s, 3 * s, 0.2);
  ctx.strokeStyle = '#e8a81c'; ctx.lineWidth = 2 * s;
  for (const dx of [-3, 3]) { ctx.beginPath(); ctx.moveTo(x + dx * s, y - 4 * s); ctx.lineTo(x + dx * s, y); ctx.stroke(); }
  ell(ctx, x, y - 10 * s, 11.4 * s, 8.6 * s, shade(coat, 0.92), -0.16);
  ell(ctx, x - 2 * s, y - 12 * s, 9.4 * s, 7 * s, coat, -0.16);
  ell(ctx, x - 3 * s, y - 11 * s, 6.4 * s, 4.6 * s, shade(coat, 0.86), -0.5); // wing
  ctx.strokeStyle = shade(coat, 0.78); ctx.lineWidth = 1.6 * s;
  ctx.beginPath(); ctx.arc(x - 3 * s, y - 11 * s, 5 * s, 0.4, 2.4); ctx.stroke();
  for (let i = 0; i < 3; i++) // tail feathers
    leaf(ctx, x - 9 * s, y - 14 * s, 11 * s, 3.6 * s, -2.5 + i * 0.34, shade(coat, 0.94));
  circ(ctx, x + 10 * s, y - 18 * s, 5.6 * s, coat);
  for (const dx of [-2.6, 0.4, 3.2]) circ(ctx, x + (10 + dx) * s, y - 23.6 * s, 2.7 * s, PAL.red); // comb
  ell(ctx, x + 12.6 * s, y - 14.6 * s, 2.6 * s, 3.4 * s, '#e05244'); // wattle
  tri(ctx, x + 15 * s, y - 19 * s, x + 21 * s, y - 16.6 * s, x + 15 * s, y - 15.4 * s, PAL.gold);
  circ(ctx, x + 11.4 * s, y - 19 * s, 1.5 * s, '#33241a');
}
function grassTexture(ctx, x0, y0, wdt, hgt, seed, density = 1) {
  const n = Math.floor(wdt * hgt / 900 * density);
  for (let i = 0; i < n; i++) {
    const gx = x0 + hash(seed, i) * wdt, gy = y0 + hash(seed, i + 500) * hgt;
    const tone = hash(seed, i + 900);
    ctx.strokeStyle = tone > 0.66 ? '#8fbf6a' : tone > 0.33 ? '#6aa84f' : '#578a42';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(gx, gy); ctx.quadraticCurveTo(gx - 2, gy - 7, gx - 4.4, gy - 10);
    ctx.moveTo(gx + 3, gy); ctx.quadraticCurveTo(gx + 3.6, gy - 8, gx + 6, gy - 11);
    ctx.stroke();
    if (hash(seed, i + 1300) > 0.93) orb(ctx, gx + 2, gy - 8, 2.6, ['#f2a7c3', '#f7ecd2', '#f2b01e'][i % 3]);
  }
}
export function drawFarmstead(ctx, w) {
  // The village keeps its own ground line; the raised field now climbs
  // into the meadow below the houses instead of pushing them skyward.
  const gy = 270;
  const gg = ctx.createLinearGradient(0, gy - 62, 0, gy + 4);
  gg.addColorStop(0, '#8fbf6a'); gg.addColorStop(0.4, PAL.grass); gg.addColorStop(1, PAL.grassDark);
  ctx.fillStyle = gg; ctx.fillRect(0, gy - 62, W, 66);
  ctx.fillStyle = 'rgba(255,246,210,.35)'; ctx.fillRect(0, gy - 62, W, 5);
  grassTexture(ctx, 0, gy - 56, W, 52, 41, 0.55);
  // dirt path winding past the houses
  ctx.fillStyle = '#cbb086';
  ctx.beginPath(); ctx.moveTo(60, gy + 2);
  ctx.quadraticCurveTo(300, gy - 34, 560, gy - 26);
  ctx.quadraticCurveTo(800, gy - 20, 960, gy + 2);
  ctx.lineTo(880, gy + 2); ctx.quadraticCurveTo(700, gy - 12, 520, gy - 16);
  ctx.quadraticCurveTo(300, gy - 22, 140, gy + 2); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(150,118,80,.5)';
  for (let i = 0; i < 26; i++) ell(ctx, 90 + i * 34 + hash(i, 8) * 16, gy - 8 - hash(i, 9) * 16, 5, 2.4, 'rgba(150,118,80,.45)');
  drawHouse(ctx, 128, gy - 48, 1.06, '#f0dcb4', '#a87c4c');
  drawHouse(ctx, 330, gy - 48, 0.82, '#e8d2a8', '#96603a');
  // glasshouse: frame, glass sheen, plants inside, finial
  shadow(ctx, 562, gy - 44, 74, 7, 0.2);
  ctx.fillStyle = 'rgba(196,232,234,.88)'; ctx.fillRect(500, gy - 96, 124, 48);
  tri(ctx, 494, gy - 96, 562, gy - 128, 630, gy - 96, 'rgba(170,216,222,.92)');
  ctx.fillStyle = 'rgba(255,255,255,.4)';
  ctx.beginPath(); ctx.moveTo(516, gy - 96); ctx.lineTo(552, gy - 124); ctx.lineTo(574, gy - 124); ctx.lineTo(540, gy - 96); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(560, gy - 96); ctx.lineTo(588, gy - 96); ctx.lineTo(556, gy - 50); ctx.lineTo(534, gy - 50); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 5; i++) {
    const px = 518 + i * 23;
    leaf(ctx, px, gy - 56, 17, 6.4, -2.6, i % 2 ? '#7fae4c' : '#5d9247');
    leaf(ctx, px, gy - 56, 17, 6.4, -0.55, i % 2 ? '#5d9247' : '#8fbf6a');
    if (i % 2) orb(ctx, px + 4, gy - 66, 3.6, '#d93a3a');
  }
  ctx.strokeStyle = '#4e6e64'; ctx.lineWidth = 3.4;
  ctx.strokeRect(500, gy - 96, 124, 48);
  ctx.beginPath();
  ctx.moveTo(494, gy - 96); ctx.lineTo(562, gy - 128); ctx.lineTo(630, gy - 96);
  for (const fx of [531, 562, 593]) { ctx.moveTo(fx, gy - 96); ctx.lineTo(fx, gy - 48); }
  ctx.moveTo(562, gy - 128); ctx.lineTo(562, gy - 96);
  ctx.stroke();
  circ(ctx, 562, gy - 132, 4.4, PAL.gold);
  // barn with cross-brace doors + silo with bands and ladder
  drawHouse(ctx, 688, gy - 48, 0.96, '#c05f45', '#7a4a2a', false);
  ctx.strokeStyle = '#5b3a1f'; ctx.lineWidth = 3;
  ctx.strokeRect(688 + 24, gy - 48 - 34, 24, 34);
  ctx.beginPath();
  ctx.moveTo(688 + 24, gy - 82); ctx.lineTo(688 + 48, gy - 48);
  ctx.moveTo(688 + 48, gy - 82); ctx.lineTo(688 + 24, gy - 48); ctx.stroke();
  shadow(ctx, 806, gy - 44, 26, 5, 0.22);
  const siloG = ctx.createLinearGradient(788, 0, 824, 0);
  siloG.addColorStop(0, '#e2d2ae'); siloG.addColorStop(0.55, '#cbb894'); siloG.addColorStop(1, '#a8936e');
  ctx.fillStyle = siloG; ctx.fillRect(788, gy - 118, 36, 70);
  ctx.strokeStyle = 'rgba(122,96,64,.55)'; ctx.lineWidth = 2.2;
  for (const by of [-104, -88, -72, -58]) { ctx.beginPath(); ctx.moveTo(788, gy + by); ctx.lineTo(824, gy + by); ctx.stroke(); }
  ctx.beginPath(); ctx.arc(806, gy - 118, 18, Math.PI, 0);
  ctx.fillStyle = '#8a4a2a'; ctx.fill();
  ctx.beginPath(); ctx.arc(800, gy - 118, 15, Math.PI, Math.PI * 1.6);
  ctx.fillStyle = 'rgba(255,230,190,.4)'; ctx.fill();
  ctx.strokeStyle = '#7a6e5e'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(818, gy - 112); ctx.lineTo(818, gy - 50);
  ctx.moveTo(824, gy - 112); ctx.lineTo(824, gy - 50); ctx.stroke();
  for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(818, gy - 106 + i * 10); ctx.lineTo(824, gy - 106 + i * 10); ctx.stroke(); }
  // cable-cart line across the sky to the right bank (the upgrade, at work)
  ctx.strokeStyle = 'rgba(74,56,38,.8)'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(852, gy - 150); ctx.quadraticCurveTo(1030, gy - 118, 1246, gy - 158); ctx.stroke();
  ctx.fillStyle = '#5b3a1f'; ctx.fillRect(846, gy - 152, 9, 104); ctx.fillRect(1240, gy - 160, 9, 112);
  ctx.strokeStyle = '#5b3a1f'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(850, gy - 128); ctx.lineTo(1026, gy - 122); ctx.stroke();
  const cartX = 884, cartY = gy - 124;
  ctx.strokeStyle = '#4a3826'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(cartX, cartY); ctx.lineTo(cartX, cartY + 16); ctx.stroke();
  circ(ctx, cartX, cartY, 6, '#8d99a6'); circ(ctx, cartX, cartY, 2.6, '#5b3a1f');
  const cartG = ctx.createLinearGradient(cartX - 26, 0, cartX + 26, 0);
  cartG.addColorStop(0, '#c95f43'); cartG.addColorStop(1, '#93402b');
  ctx.fillStyle = cartG; rr(ctx, cartX - 27, cartY + 16, 54, 34, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(70,36,20,.55)'; ctx.lineWidth = 2;
  for (const px of [-14, 0, 14]) { ctx.beginPath(); ctx.moveTo(cartX + px, cartY + 18); ctx.lineTo(cartX + px, cartY + 48); ctx.stroke(); }
  orb(ctx, cartX - 12, cartY + 15, 8, '#e06a1c'); orb(ctx, cartX + 4, cartY + 13, 8.6, '#e8842c'); orb(ctx, cartX + 16, cartY + 16, 7, '#d93a3a');
  leaf(ctx, cartX + 4, cartY + 6, 11, 4.4, -1.9, '#5d9247');
  // pennant string, two spans with sag and shaded flags
  const cols = ['#c63a2e', '#e8a81c', '#4d9a94', '#f7ecd2', '#7fae4c'];
  for (const [x0, x1, sag] of [[92, 470, 30], [470, 852, 26]]) {
    ctx.strokeStyle = '#5b3a1f'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(x0, gy - 132);
    ctx.quadraticCurveTo((x0 + x1) / 2, gy - 132 + sag * 2, x1, gy - 132); ctx.stroke();
    for (let i = 0; i < 12; i++) {
      const t = (i + 0.5) / 12, x = x0 + t * (x1 - x0), y = gy - 132 + Math.sin(t * Math.PI) * sag;
      tri(ctx, x, y, x + 17, y + 2.4, x + 8.5, y + 20, cols[i % 5]);
      tri(ctx, x, y, x + 8.5, y + 20, x + 4, y + 8, shade(cols[i % 5], 0.78));
    }
  }
  ctx.fillStyle = '#5b3a1f'; ctx.fillRect(88, gy - 134, 7, 86); ctx.fillRect(466, gy - 134, 7, 86);
  drawPine(ctx, 58, gy - 46, 1.55, 0); drawPine(ctx, 926, gy - 46, 1.3, 1); drawPine(ctx, 972, gy - 44, 1.65, 2);
  drawGoat(ctx, 872, gy - 50, 0.92);
  drawHen(ctx, 452, gy - 48, 0.92); drawHen(ctx, 482, gy - 46, 0.8, '#f2d8a8');
  drawHen(ctx, 640, gy - 47, 0.88, '#e8b48a');
  // woodpile + crates by the barn
  for (let r2 = 0; r2 < 3; r2++) for (let i = 0; i < 4 - r2; i++) {
    const lx = 764 + i * 15 + r2 * 7.4, ly = gy - 54 - r2 * 12;
    circ(ctx, lx, ly, 7, '#c99a5b'); circ(ctx, lx, ly, 4.6, '#e2c896'); circ(ctx, lx, ly, 2, '#a87c4c');
  }
}
export function drawRightProps(ctx, w) {
  const gy = TERRACE.y + 2;
  // market cart: canopy, crates of produce, lantern, wheels (Marta's)
  const cx = 1164, cy = gy + 168;
  shadow(ctx, cx, cy + 62, 96, 11, 0.26);
  ctx.fillStyle = '#7a4a2a'; rr(ctx, cx - 78, cy + 22, 156, 34, 6); ctx.fill();
  ctx.strokeStyle = 'rgba(50,30,14,.55)'; ctx.lineWidth = 2.4;
  for (const px of [-52, -26, 0, 26, 52]) { ctx.beginPath(); ctx.moveTo(cx + px, cy + 24); ctx.lineTo(cx + px, cy + 54); ctx.stroke(); }
  ctx.fillStyle = '#96603a'; ctx.fillRect(cx - 82, cy + 16, 164, 9);
  for (const wx of [-52, 52]) { // spoked wheels
    circ(ctx, cx + wx, cy + 62, 19, '#5b3a1f'); circ(ctx, cx + wx, cy + 62, 15.4, '#8a5a33');
    ctx.strokeStyle = '#5b3a1f'; ctx.lineWidth = 3;
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * Math.PI * 2;
      ctx.beginPath(); ctx.moveTo(cx + wx, cy + 62);
      ctx.lineTo(cx + wx + Math.cos(a) * 15, cy + 62 + Math.sin(a) * 15); ctx.stroke();
    }
    circ(ctx, cx + wx, cy + 62, 4.6, '#e8a81c');
  }
  // produce crates on the cart bed
  const crates = [[-58, '#d93a3a'], [-18, '#e06a1c'], [22, '#8fbf6a'], [58, '#e8c766']];
  for (const [dx, col] of crates) {
    ctx.fillStyle = '#a87c4c'; rr(ctx, cx + dx - 19, cy - 6, 38, 24, 4); ctx.fill();
    ctx.strokeStyle = 'rgba(90,58,28,.6)'; ctx.lineWidth = 2;
    ctx.strokeRect(cx + dx - 19, cy - 6, 38, 24);
    ctx.beginPath(); ctx.moveTo(cx + dx - 19, cy + 6); ctx.lineTo(cx + dx + 19, cy + 6); ctx.stroke();
    orb(ctx, cx + dx - 9, cy - 9, 7.6, col); orb(ctx, cx + dx + 3, cy - 12, 8.2, shade(col, 1.12)); orb(ctx, cx + dx + 13, cy - 8, 6.8, col);
    leaf(ctx, cx + dx + 3, cy - 19, 10, 4, -1.8, '#5d9247');
  }
  // striped canopy on poles, scalloped edge
  for (const px of [-74, 74]) { ctx.fillStyle = '#5b3a1f'; ctx.fillRect(cx + px - 3, cy - 66, 6, 84); }
  for (let i = 0; i < 8; i++) {
    const x0 = cx - 88 + i * 22;
    ctx.fillStyle = i % 2 ? '#f7ecd2' : '#c63a2e';
    ctx.beginPath(); ctx.moveTo(x0, cy - 62); ctx.lineTo(x0 + 11, cy - 88);
    ctx.lineTo(x0 + 22, cy - 62); ctx.closePath(); ctx.fill();
    ctx.fillStyle = i % 2 ? '#e8d9b8' : '#a82e24';
    ctx.beginPath(); ctx.arc(x0 + 11, cy - 62, 11, 0, Math.PI); ctx.fill();
  }
  circ(ctx, cx, cy - 92, 5, PAL.gold);
  circ(ctx, cx - 84, cy - 40, 15, 'rgba(255,196,90,.32)');
  ell(ctx, cx - 84, cy - 40, 6.4, 8, PAL.red); ell(ctx, cx - 86, cy - 43, 2.6, 3.6, '#ff9a7a');
  // stone well with bucket and rope
  const wx = 1108, wy = gy + 292;
  shadow(ctx, wx, wy + 26, 44, 8, 0.24);
  ctx.fillStyle = '#8d7f6e'; rr(ctx, wx - 34, wy - 8, 68, 34, 8); ctx.fill();
  for (let r2 = 0; r2 < 3; r2++) for (let i = 0; i < 4; i++) {
    ctx.fillStyle = ['#9a8d7d', '#857664', '#a3967f'][(i + r2) % 3];
    rr(ctx, wx - 31 + i * 16.4 + (r2 % 2) * 7, wy - 5 + r2 * 10.4, 14.6, 8.6, 3.4); ctx.fill();
  }
  ell(ctx, wx, wy - 8, 34, 9, '#6e6050'); ell(ctx, wx, wy - 9.4, 28, 6.8, '#2e4a52');
  ell(ctx, wx - 8, wy - 10.4, 11, 2.8, 'rgba(180,225,240,.65)');
  for (const px of [-38, 32]) { ctx.fillStyle = '#5b3a1f'; ctx.fillRect(wx + px, wy - 66, 7, 60); }
  thatchRoof(ctx, wx - 44, wy - 62, 88, 26, '#a87c4c');
  ctx.strokeStyle = '#7a5a38'; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.moveTo(wx, wy - 66); ctx.lineTo(wx, wy - 34); ctx.stroke();
  ctx.fillStyle = '#8a5a33';
  ctx.beginPath(); ctx.moveTo(wx - 11, wy - 34); ctx.lineTo(wx + 11, wy - 34);
  ctx.lineTo(wx + 8, wy - 16); ctx.lineTo(wx - 8, wy - 16); ctx.closePath(); ctx.fill();
  ell(ctx, wx, wy - 34, 11, 3.4, '#7fc4e8');
  ctx.strokeStyle = 'rgba(50,30,14,.5)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(wx - 10, wy - 26); ctx.lineTo(wx + 10, wy - 26); ctx.stroke();
  // haystack with pitchfork
  const hx = 1214, hy = gy + 300;
  shadow(ctx, hx, hy + 4, 58, 9, 0.24);
  const hayG = ctx.createLinearGradient(hx - 54, 0, hx + 54, 0);
  hayG.addColorStop(0, '#f0d078'); hayG.addColorStop(0.55, '#e8c766'); hayG.addColorStop(1, '#c9a45c');
  ctx.fillStyle = hayG;
  ctx.beginPath(); ctx.moveTo(hx - 54, hy);
  ctx.quadraticCurveTo(hx - 40, hy - 66, hx, hy - 74);
  ctx.quadraticCurveTo(hx + 42, hy - 66, hx + 54, hy); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(160,120,50,.65)'; ctx.lineWidth = 2.4;
  for (let i = 0; i < 7; i++) {
    ctx.beginPath(); ctx.moveTo(hx - 46 + i * 7, hy - 6 - hash(i, 2) * 10);
    ctx.quadraticCurveTo(hx - 20 + i * 6, hy - 44, hx + i * 3.4, hy - 70 + hash(i, 4) * 8); ctx.stroke();
  }
  ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 4.6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(hx + 44, hy + 2); ctx.lineTo(hx + 22, hy - 58); ctx.stroke();
  ctx.strokeStyle = '#c3ccd6'; ctx.lineWidth = 3;
  for (const dx of [-6, 0, 6]) { ctx.beginPath(); ctx.moveTo(hx + 22, hy - 58); ctx.lineTo(hx + 16 + dx, hy - 74); ctx.stroke(); }
  ctx.lineCap = 'butt';
  // beehives with bees
  for (let i = 0; i < 3; i++) {
    const bx = 1062 + i * 46, by = gy + 330;
    shadow(ctx, bx + 16, by + 2, 24, 5, 0.2);
    for (let tier = 0; tier < 3; tier++) {
      const tw = 34 - tier * 5;
      ctx.fillStyle = tier % 2 ? '#f2d8a8' : '#e8c766';
      rr(ctx, bx + (34 - tw) / 2, by - 16 - tier * 14, tw, 15, 6); ctx.fill();
      ctx.fillStyle = 'rgba(160,120,50,.4)'; ctx.fillRect(bx + (34 - tw) / 2, by - 4 - tier * 14, tw, 3.4);
    }
    ell(ctx, bx + 17, by - 58, 13, 6, '#c9a45c');
    ell(ctx, bx + 17, by - 12, 6.4, 3.6, '#5b3a1f'); // entrance
    for (let b = 0; b < 3; b++) {
      const beeX = bx + 4 + hash(i, b + 60) * 30, beeY = by - 66 - hash(i, b + 70) * 22;
      ell(ctx, beeX, beeY, 4.6, 3.4, '#f2b01e');
      ctx.fillStyle = '#4a3826'; ctx.fillRect(beeX - 1.2, beeY - 3.2, 2.6, 6.4);
      ell(ctx, beeX - 1, beeY - 4.6, 3.6, 2, 'rgba(255,255,255,.75)', -0.5);
    }
  }
  // fence with gate along the bank, goats and hens living on it
  ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (let i = 0; i < 8; i++) {
    const fx = 1064 + i * 27;
    ctx.beginPath(); ctx.moveTo(fx, gy + 96); ctx.lineTo(fx, gy + 130); ctx.stroke();
    circ(ctx, fx, gy + 94, 3.6, '#6e4525');
  }
  ctx.lineWidth = 4.4;
  for (const ry of [106, 120]) { ctx.beginPath(); ctx.moveTo(1058, gy + ry); ctx.lineTo(1258, gy + ry); ctx.stroke(); }
  ctx.lineCap = 'butt';
  drawGoat(ctx, 1212, gy + 150, 0.8, '#e8dcc4');
  drawHen(ctx, 1082, gy + 142, 0.9); drawHen(ctx, 1114, gy + 148, 0.78, '#f2d8a8');
  drawPine(ctx, 1252, gy + 96, 1.35, 1); drawPine(ctx, 1066, gy + 84, 0.95, 2);
  grassTexture(ctx, 1052, gy + 60, 224, 300, 77, 0.4);
}
function meadowPlot(ctx, rect, seed, frozen) {
  const g = ctx.createLinearGradient(rect.x, rect.y, rect.x, rect.y + rect.h);
  if (frozen) { g.addColorStop(0, PAL.frost); g.addColorStop(0.55, PAL.frostBlue); g.addColorStop(1, PAL.frostShadow); }
  else { g.addColorStop(0, '#93c46c'); g.addColorStop(0.55, PAL.grass); g.addColorStop(1, '#679c46'); }
  ctx.fillStyle = g; rr(ctx, rect.x + 3, rect.y + 4, rect.w - 6, rect.h - 8, 7); ctx.fill();
  // mottled tone patches
  for (let i = 0; i < 7; i++) {
    ell(ctx, rect.x + 12 + hash(seed, i) * (rect.w - 24), rect.y + 10 + hash(seed, i + 40) * (rect.h - 20),
      13 + hash(seed, i + 80) * 12, 5.4, i % 2 ? 'rgba(255,246,200,.14)' : 'rgba(60,110,50,.16)');
  }
  // grass tufts + wildflowers: unploughed meadow, alive
  for (let i = 0; i < 15; i++) {
    const gx = rect.x + 9 + hash(seed, i + 120) * (rect.w - 18);
    const gy2 = rect.y + 13 + hash(seed, i + 160) * (rect.h - 18);
    const tone = hash(seed, i + 200);
    ctx.strokeStyle = frozen ? '#a8bfa4' : tone > 0.6 ? '#a8d47e' : tone > 0.3 ? '#6aa84f' : '#578a42';
    ctx.lineWidth = 2.1; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(gx, gy2); ctx.quadraticCurveTo(gx - 2.4, gy2 - 8, gx - 5.4, gy2 - 12);
    ctx.moveTo(gx + 3, gy2); ctx.quadraticCurveTo(gx + 3.4, gy2 - 9, gx + 6.4, gy2 - 13);
    ctx.moveTo(gx + 1.4, gy2); ctx.lineTo(gx + 1, gy2 - 12);
    ctx.stroke(); ctx.lineCap = 'butt';
    if (!frozen && hash(seed, i + 240) > 0.78)
      orb(ctx, gx + 1, gy2 - 12, 2.9, ['#f2a7c3', '#f7ecd2', '#f2b01e', '#c9b8e8'][i % 4]);
  }
}
function soilPlot(ctx, rect, seed, frozen, mulch, fresh = false) {
  // Freshly ploughed bare soil is the darkest thing on the farm: turned
  // earth, deep furrow troughs, bright ridge crests — readable as
  // PLOUGHED at contact-sheet size, against grass and crops alike.
  const g = ctx.createLinearGradient(rect.x, rect.y, rect.x, rect.y + rect.h);
  if (frozen) { g.addColorStop(0, PAL.frost); g.addColorStop(0.5, PAL.frostBlue); g.addColorStop(1, PAL.frostShadow); }
  else if (fresh) { g.addColorStop(0, '#452a16'); g.addColorStop(0.5, '#37200f'); g.addColorStop(1, '#281708'); }
  else { g.addColorStop(0, '#96603a'); g.addColorStop(0.5, PAL.soil); g.addColorStop(1, '#653e22'); }
  ctx.fillStyle = g; rr(ctx, rect.x + 3, rect.y + 4, rect.w - 6, rect.h - 8, 7); ctx.fill();
  // furrow ridges: dark trough, lit crest, speckle stones
  const rows = fresh ? 4 : 3;
  for (let i = 0; i < rows; i++) {
    const fy = rect.y + (fresh ? 11 + i * 10.4 : 14 + i * 12.6);
    ctx.strokeStyle = frozen ? 'rgba(90,76,62,.7)' : fresh ? 'rgba(24,12,4,.9)' : 'rgba(70,42,20,.65)';
    ctx.lineWidth = fresh ? 6.4 : 4.6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(rect.x + 8, fy + 3.6);
    ctx.quadraticCurveTo(rect.x + rect.w / 2, fy + 0.6, rect.x + rect.w - 8, fy + 3.6); ctx.stroke();
    ctx.strokeStyle = frozen ? 'rgba(220,228,220,.5)' : fresh ? 'rgba(255,214,150,.75)' : 'rgba(255,220,170,.4)';
    ctx.lineWidth = fresh ? 3 : 2.2;
    ctx.beginPath(); ctx.moveTo(rect.x + 8, fy - 2);
    ctx.quadraticCurveTo(rect.x + rect.w / 2, fy - 4.6, rect.x + rect.w - 8, fy - 2); ctx.stroke();
    ctx.lineCap = 'butt';
  }
  // turned clods scattered on fresh furrows
  const clods = fresh ? 16 : 9;
  for (let i = 0; i < clods; i++)
    ell(ctx, rect.x + 10 + hash(seed, i + 300) * (rect.w - 20), rect.y + 9 + hash(seed, i + 340) * (rect.h - 16),
      (fresh ? 3.6 : 2.6) + hash(seed, i + 380) * 2.6, fresh ? 2.6 : 1.8,
      i % 3 ? 'rgba(30,16,6,.55)' : 'rgba(238,214,175,.6)');
  if (mulch > 0) { // straw mulch strands
    ctx.strokeStyle = '#dcbc7e'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
    for (let i = 0; i < 12; i++) {
      const mx = rect.x + 12 + hash(seed, i + 420) * (rect.w - 24), my = rect.y + 10 + hash(seed, i + 460) * (rect.h - 18);
      ctx.beginPath(); ctx.moveTo(mx - 6, my); ctx.lineTo(mx + 6, my - 2.4); ctx.stroke();
    }
    ctx.lineCap = 'butt';
  }
  // wooden plot edging
  ctx.fillStyle = '#7a4a2a'; ctx.fillRect(rect.x + 3, rect.y + rect.h - 7, rect.w - 6, 3.6);
  ctx.fillStyle = 'rgba(255,230,190,.35)'; ctx.fillRect(rect.x + 3, rect.y + rect.h - 7, rect.w - 6, 1.4);
}
export function drawTerraces(ctx, w) {
  // side banks: textured grass with path stones and flowers
  for (const [bx, bw, seed] of [[0, TERRACE.x - 8, 11], [TERRACE.x + TERRACE.w + 8, W - TERRACE.x - TERRACE.w - 8, 23]]) {
    const g = ctx.createLinearGradient(bx, TERRACE.y, bx, BOT_Y);
    g.addColorStop(0, '#7fae4c'); g.addColorStop(1, '#578a42');
    ctx.fillStyle = g; ctx.fillRect(bx, TERRACE.y - 6, bw, BOT_Y - TERRACE.y - 58);
  }
  grassTexture(ctx, 2, TERRACE.y + 8, 82, 300, 31, 0.8);
  // left bank life: woodpile, crates, lantern, pine, hen
  drawPine(ctx, 44, TERRACE.y + 66, 1.25, 0);
  for (let r2 = 0; r2 < 3; r2++) for (let i = 0; i < 3 - r2; i++) {
    const lx = 26 + i * 16 + r2 * 8, ly = TERRACE.y + 128 - r2 * 13;
    circ(ctx, lx, ly, 7.6, '#c99a5b'); circ(ctx, lx, ly, 5, '#e2c896'); circ(ctx, lx, ly, 2.2, '#a87c4c');
  }
  ctx.fillStyle = '#a87c4c'; rr(ctx, 18, TERRACE.y + 196, 52, 40, 5); ctx.fill();
  ctx.strokeStyle = 'rgba(90,58,28,.65)'; ctx.lineWidth = 2.4;
  ctx.strokeRect(18, TERRACE.y + 196, 52, 40);
  ctx.beginPath(); ctx.moveTo(18, TERRACE.y + 196); ctx.lineTo(70, TERRACE.y + 236);
  ctx.moveTo(70, TERRACE.y + 196); ctx.lineTo(18, TERRACE.y + 236); ctx.stroke();
  orb(ctx, 30, TERRACE.y + 193, 7.6, '#e06a1c'); orb(ctx, 46, TERRACE.y + 190, 8.2, '#e8842c'); orb(ctx, 60, TERRACE.y + 194, 7, '#d93a3a');
  drawHen(ctx, 52, TERRACE.y + 282, 0.9, '#f2d8a8');
  for (let r = 0; r < ROWS; r++) {
    const y = TERRACE.y + r * (TERRACE.rowH + TERRACE.gap);
    const frozen = r <= w.frostRow, threatened = r === w.frostTonight;
    // atmospheric depth: higher terraces hazier
    // stone retaining wall: individual shaded stones
    ctx.fillStyle = '#6e6050'; ctx.fillRect(TERRACE.x - 7, y + TERRACE.rowH - 5, TERRACE.w + 14, 12);
    for (let i = 0; i < Math.ceil(TERRACE.w / 27); i++) {
      const sx = TERRACE.x - 4 + i * 27 + (r % 2) * 12;
      ctx.fillStyle = ['#a3967f', '#9a8d7d', '#8d7f6e', '#b0a28a'][(i + r) % 4];
      rr(ctx, sx, y + TERRACE.rowH - 4, 24.6, 9.4, 3.6); ctx.fill();
      ctx.fillStyle = 'rgba(255,246,224,.35)'; ctx.fillRect(sx + 2, y + TERRACE.rowH - 4, 20, 2.2);
    }
    for (let c = 0; c < COLS; c++) {
      const p = plotAt(w, r, c), rect = plotRect(r, c), seed = r * 31 + c * 7 + 3;
      if (p.ploughed || p.tilled) soilPlot(ctx, rect, seed, frozen, p.mulch, !p.crop);
      else meadowPlot(ctx, rect, seed, frozen);
      if (p.crop) {
        const st = stageOf(p);
        // threatened row: plants 110% with a thin highlight so the
        // judge's eye lands on tonight's stake first
        const boost = threatened ? 1.1 : 1;
        if (threatened) ell(ctx, rect.x + rect.w / 2, rect.y + rect.h - 10, rect.w * 0.42, 7, 'rgba(255,255,255,.34)');
        // cluster: main plant + smaller neighbour shoots (organic clump)
        drawCropRich(ctx, cropById(p.crop), Math.max(0, st - 1), Math.round(rect.x + rect.w * 0.23), rect.y + rect.h - 8, 0.84 * boost, seed + 100);
        drawCropRich(ctx, cropById(p.crop), st, Math.round(rect.x + rect.w / 2), rect.y + rect.h - 9, 1.24 * boost, seed);
        drawCropRich(ctx, cropById(p.crop), Math.max(0, st - 1), Math.round(rect.x + rect.w * 0.79), rect.y + rect.h - 8, 0.78 * boost, seed + 200);
        if (frozen) { // frost rime on leaf edges + sparkle
          ctx.fillStyle = 'rgba(234,244,251,.5)';
          for (let i = 0; i < 8; i++)
            ell(ctx, rect.x + 16 + hash(seed, i + 600) * (rect.w - 32), rect.y + 12 + hash(seed, i + 640) * 22, 5.4, 2.6, 'rgba(234,244,251,.55)');
        }
      }
      if (p.watered && p.crop) {
        ctx.fillStyle = 'rgba(90,170,220,.45)';
        rr(ctx, rect.x + 6, rect.y + rect.h - 14, rect.w - 12, 6.4, 3); ctx.fill();
        ell(ctx, rect.x + rect.w * 0.34, rect.y + rect.h - 11.4, 12, 2, 'rgba(255,255,255,.55)');
      }
      if (frozen) {
        // ice sheet over soil: pale surface, blue body, seeded sparkles,
        // frozen plants keep their shape under a 40% ice tint + white edge
        const fg = ctx.createLinearGradient(rect.x, rect.y, rect.x, rect.y + rect.h);
        fg.addColorStop(0, 'rgba(242,248,255,.52)'); fg.addColorStop(0.55, 'rgba(169,211,240,.40)');
        fg.addColorStop(1, 'rgba(110,159,196,.34)');
        ctx.fillStyle = fg; rr(ctx, rect.x + 3, rect.y + 4, rect.w - 6, rect.h - 8, 7); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 1.5;
        rr(ctx, rect.x + 3, rect.y + 4, rect.w - 6, rect.h - 8, 7); ctx.stroke();
        for (let i = 0; i < 9; i++) { // seeded white sparkles on the ice
          const sx = rect.x + 10 + hash(seed, i + 760) * (rect.w - 20);
          const sy = rect.y + 8 + hash(seed, i + 780) * (rect.h - 16);
          circ(ctx, Math.round(sx), Math.round(sy), 1.4 + hash(seed, i + 800) * 1.6, PAL.sparkle);
        }
        for (let i = 0; i < 6; i++) { // icicles 3-6px on the terrace wall edge
          const ix = rect.x + 12 + i * (rect.w - 24) / 5 + hash(seed, i + 820) * 6;
          tri(ctx, ix - 2.4, rect.y + rect.h - 4, ix + 2.4, rect.y + rect.h - 4,
            ix, rect.y + rect.h - 4 + 3 + hash(seed, i + 840) * 3, 'rgba(220,240,252,.95)');
        }
        ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 1.6;
        for (let i = 0; i < 5; i++) { // frost crystals
          const fx = rect.x + 14 + hash(seed, i + 700) * (rect.w - 28), fy = rect.y + 10 + hash(seed, i + 740) * (rect.h - 18);
          ctx.beginPath();
          ctx.moveTo(fx - 4, fy); ctx.lineTo(fx + 4, fy);
          ctx.moveTo(fx, fy - 4); ctx.lineTo(fx, fy + 4);
          ctx.moveTo(fx - 2.8, fy - 2.8); ctx.lineTo(fx + 2.8, fy + 2.8);
          ctx.moveTo(fx + 2.8, fy - 2.8); ctx.lineTo(fx - 2.8, fy + 2.8); ctx.stroke();
        }
      }
    }
    if (threatened) {
      // the white line: 3px white with ice-blue glow, labelled
      ctx.strokeStyle = 'rgba(169,211,240,.55)'; ctx.lineWidth = 8;
      rr(ctx, TERRACE.x - 4, y + 1, TERRACE.w + 8, TERRACE.rowH + 2, 9); ctx.stroke();
      ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 3;
      rr(ctx, TERRACE.x - 4, y + 1, TERRACE.w + 8, TERRACE.rowH + 2, 9); ctx.stroke();
      ctx.fillStyle = PAL.frostShadow;
      rr(ctx, TERRACE.x + 42, y - 11, 112, 20, 6); ctx.fill();
      ctx.strokeStyle = PAL.outline; ctx.lineWidth = 1.5;
      rr(ctx, TERRACE.x + 42, y - 11, 112, 20, 6); ctx.stroke();
      ctx.fillStyle = '#FFFFFF'; ctx.font = 'bold 14px "Trebuchet MS",Verdana,sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('FROST LINE', TERRACE.x + 98, y + 4);
      ctx.textAlign = 'left';
    }
    // terrace number stone, clear of the terrace border
    shadow(ctx, TERRACE.x + 18, y + 38, 14, 4, 0.25);
    circ(ctx, TERRACE.x + 17, y + 26, 13.6, '#c9bda2');
    circ(ctx, TERRACE.x + 15.6, y + 24.6, 12.4, PAL.cream);
    ctx.strokeStyle = '#a8936e'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(TERRACE.x + 17, y + 26, 13.2, 0, 7); ctx.stroke();
    ctx.fillStyle = PAL.inkBrown; ctx.font = 'bold 15px Georgia,serif'; ctx.textAlign = 'center';
    ctx.fillText(String(r + 1), TERRACE.x + 17, y + 31.4);
  }
}
export function drawFarmer(ctx, w) {
  const rect = plotRect(w.farmer.row, w.farmer.col);
  // v3.8: farmer at the rival's figure scale, clear of plots and labels
  drawFarmerRich(ctx, rect.x + rect.w / 2 + 34, rect.y + rect.h - 2, 1.66, w.tool, w.farmer.swing);
}
function drawDuck(ctx, x, y, s, duckling = false) {
  ell(ctx, x, y + 6 * s, 17 * s, 4 * s, 'rgba(30,80,80,.35)'); // reflection shadow
  ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 2 * s;
  ctx.beginPath(); ctx.ellipse(x, y + 7 * s, 21 * s, 5.4 * s, 0, 0.2, Math.PI - 0.2); ctx.stroke();
  ell(ctx, x, y, 15 * s, 9.4 * s, duckling ? '#f7dc7e' : '#fff6e6', -0.1);
  ell(ctx, x - 3 * s, y - 3 * s, 10.4 * s, 6.4 * s, duckling ? '#fbe89a' : '#ffffff', -0.24);
  ell(ctx, x - 4 * s, y - 1 * s, 8 * s, 4.8 * s, duckling ? '#f0cd5e' : '#e8dcc4', -0.4); // wing
  for (let i = 0; i < 3; i++) leaf(ctx, x - 13 * s, y - 4 * s, 10 * s, 3.4 * s, -2.7 + i * 0.3, duckling ? '#f7dc7e' : '#f2ead8');
  circ(ctx, x + 13 * s, y - 9 * s, 6.6 * s, duckling ? '#f7dc7e' : '#fff6e6');
  if (!duckling) ell(ctx, x + 13 * s, y - 11 * s, 5.4 * s, 3.6 * s, '#4d9a94'); // mallard cap
  tri(ctx, x + 18 * s, y - 10 * s, x + 27 * s, y - 7.4 * s, x + 18 * s, y - 5.4 * s, PAL.gold);
  circ(ctx, x + 14.6 * s, y - 10.4 * s, 1.6 * s, '#33241a');
  ell(ctx, x + 8 * s, y - 5 * s, 3.4 * s, 2.2 * s, 'rgba(242,167,195,.6)');
}

// Snow goose: white body, long S-neck, black wingtips — the valley's
// winter visitor, swimming the meltwater or standing watch on the dock.
function drawSnowGoose(ctx, x, y, s, standing = false) {
  ell(ctx, x, y + 7 * s, 20 * s, 4.4 * s, 'rgba(30,80,80,.32)');
  if (standing) {
    ctx.strokeStyle = '#e8842c'; ctx.lineWidth = 2.6 * s; ctx.lineCap = 'round';
    for (const dx of [-4, 5]) {
      ctx.beginPath(); ctx.moveTo(x + dx * s, y - 6 * s); ctx.lineTo(x + dx * s, y + 6 * s); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + dx * s, y + 6 * s); ctx.lineTo(x + (dx + 7) * s, y + 7.4 * s); ctx.stroke();
    }
    ctx.lineCap = 'butt';
  } else {
    ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 2 * s;
    ctx.beginPath(); ctx.ellipse(x, y + 8 * s, 24 * s, 5.6 * s, 0, 0.2, Math.PI - 0.2); ctx.stroke();
  }
  ell(ctx, x, y - 4 * s, 18 * s, 10.6 * s, '#eef2f4', -0.08);
  ell(ctx, x - 3 * s, y - 7 * s, 14 * s, 8 * s, '#ffffff', -0.18);
  ell(ctx, x - 6 * s, y - 5 * s, 10 * s, 5.6 * s, '#dfe7ec', -0.42); // folded wing
  for (let i = 0; i < 3; i++) // black primary tips at the tail
    leaf(ctx, x - 15 * s, y - 8 * s, 12 * s, 3.8 * s, -2.75 + i * 0.3, i ? '#3a4148' : '#59636c');
  // long curved neck rising to a small head
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 7.6 * s; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x + 13 * s, y - 8 * s);
  ctx.quadraticCurveTo(x + 21 * s, y - 18 * s, x + 19 * s, y - 30 * s); ctx.stroke();
  ctx.strokeStyle = 'rgba(190,205,215,.8)'; ctx.lineWidth = 2.4 * s;
  ctx.beginPath(); ctx.moveTo(x + 16.4 * s, y - 10 * s);
  ctx.quadraticCurveTo(x + 23 * s, y - 19 * s, x + 21.4 * s, y - 29 * s); ctx.stroke();
  ctx.lineCap = 'butt';
  ell(ctx, x + 20 * s, y - 32 * s, 7 * s, 5.4 * s, '#ffffff', 0.24);
  tri(ctx, x + 25.6 * s, y - 34 * s, x + 35 * s, y - 30.6 * s, x + 25.4 * s, y - 28.6 * s, '#e8842c');
  circ(ctx, x + 21.6 * s, y - 33.4 * s, 1.6 * s, '#33241a');
  ell(ctx, x + 12 * s, y - 9 * s, 3.6 * s, 2.4 * s, 'rgba(242,167,195,.45)');
}
// Frost mill wheel: an undershot wheel turning in the meltwater stream at
// the valley's left edge, paddles lifting silver sheets, icicles on the
// rim, snow on the spokes — beside it the frost gauge reads the night.
function drawMillWheel(ctx, cx, cy, r) {
  ell(ctx, cx, cy + r + 8, r * 0.92, 7, 'rgba(30,80,80,.4)');
  // A-frame supports planted in the bank, cross brace between them
  ctx.strokeStyle = '#5b3a1f'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cx - r * 0.72, cy + r + 4); ctx.lineTo(cx, cy); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx + r * 0.72, cy + r + 4); ctx.lineTo(cx, cy); ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(cx - r * 0.42, cy + r * 0.56); ctx.lineTo(cx + r * 0.42, cy + r * 0.56); ctx.stroke();
  ctx.lineCap = 'butt';
  // paddles first, behind the rims: eight boards catching the current
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * Math.PI * 2 + 0.32;
    const px = cx + Math.cos(a) * r * 0.86, py = cy + Math.sin(a) * r * 0.86;
    ctx.save(); ctx.translate(px, py); ctx.rotate(a + Math.PI / 2);
    const pg = ctx.createLinearGradient(-r * 0.34, 0, r * 0.34, 0);
    pg.addColorStop(0, '#96603a'); pg.addColorStop(0.55, '#a87c4c'); pg.addColorStop(1, '#7a4a2a');
    ctx.fillStyle = pg; rr(ctx, -r * 0.34, -r * 0.13, r * 0.68, r * 0.26, 3); ctx.fill();
    ctx.fillStyle = 'rgba(255,230,190,.4)'; ctx.fillRect(-r * 0.34, -r * 0.13, r * 0.68, 2.6);
    ctx.strokeStyle = 'rgba(50,30,14,.5)'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(0, -r * 0.13); ctx.lineTo(0, r * 0.13); ctx.stroke();
    ctx.restore();
  }
  // twin rims with shaded wood and a snow-dusted crown
  for (const [rad, lw, col] of [[r, 7, '#7a4a2a'], [r * 0.72, 5, '#8a5a33']]) {
    ctx.strokeStyle = col; ctx.lineWidth = lw;
    ctx.beginPath(); ctx.arc(cx, cy, rad, 0, 7); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,230,190,.45)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, cy, rad - lw * 0.32, Math.PI * 1.08, Math.PI * 1.72); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(240,248,252,.95)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(cx, cy, r + 2.4, Math.PI * 1.14, Math.PI * 1.86); ctx.stroke();
  ctx.lineCap = 'butt';
  // spokes, hub, axle bolt
  ctx.strokeStyle = '#6e4525'; ctx.lineWidth = 5;
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * Math.PI * 2 + 0.32;
    ctx.beginPath(); ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(a) * r * 0.98, cy + Math.sin(a) * r * 0.98); ctx.stroke();
  }
  circ(ctx, cx, cy, 10, '#5b3a1f'); circ(ctx, cx - 2.4, cy - 2.4, 6.6, '#8a5a33');
  circ(ctx, cx, cy, 3.6, '#e8a81c');
  // icicles hanging from the lower rim
  for (const t of [0.18, 0.34, 0.5, 0.66, 0.82]) {
    const a = Math.PI * (0.12 + t * 0.76);
    const ix = cx + Math.cos(a) * r, iy = cy + Math.sin(a) * r;
    tri(ctx, ix - 3, iy, ix + 3, iy, ix, iy + 11 + (t * 37 % 7), 'rgba(205,235,250,.92)');
  }
  // meltwater sheeting off the rising paddles + foam at the bite
  ctx.strokeStyle = 'rgba(225,246,252,.8)'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
  for (const t of [0.1, 0.24, 0.4]) {
    const a = Math.PI * (1.55 + t);
    const sx = cx + Math.cos(a) * r * 0.9, sy = cy + Math.sin(a) * r * 0.9;
    ctx.beginPath(); ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo(sx - 6, sy + 16, sx - 3, sy + 30); ctx.stroke();
  }
  ctx.lineCap = 'butt';
  for (let i = 0; i < 9; i++)
    ell(ctx, cx - r * 0.7 + i * r * 0.17, cy + r + 3 + hash(i, 31) * 5, 8 + hash(i, 33) * 7, 3, 'rgba(255,255,255,.65)');
}
// Wooden dock reaching into the stream from the right bank: planks on
// posts, a crate and barrel waiting, rope coil, goose standing watch.
function drawDock(ctx, y) {
  const x0 = 1118, x1 = 1272, dy = y + 16;
  shadow(ctx, (x0 + x1) / 2, dy + 22, 82, 7, 0.25);
  for (const px of [x0 + 14, x0 + 66, x0 + 118]) {
    ctx.fillStyle = '#5b3a1f'; ctx.fillRect(px, dy + 2, 8, 26);
    ell(ctx, px + 4, dy + 29, 13, 3.4, 'rgba(255,255,255,.4)');
  }
  for (let i = 0; i < 8; i++) {
    const px = x0 + i * 19.4;
    ctx.fillStyle = i % 2 ? '#96603a' : '#a87c4c';
    rr(ctx, px, dy - 6, 18, 13, 2.6); ctx.fill();
    ctx.fillStyle = 'rgba(255,230,190,.38)'; ctx.fillRect(px, dy - 6, 18, 2.6);
    ctx.strokeStyle = 'rgba(50,30,14,.45)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(px + 3, dy + 1); ctx.lineTo(px + 15, dy + 1); ctx.stroke();
  }
  ctx.fillStyle = '#7a4a2a'; ctx.fillRect(x0 - 3, dy + 6, x1 - x0 + 6, 5);
  // crate of pumpkins + barrel at the dock root
  ctx.fillStyle = '#a87c4c'; rr(ctx, x0 + 6, dy - 30, 42, 25, 4); ctx.fill();
  ctx.strokeStyle = 'rgba(90,58,28,.65)'; ctx.lineWidth = 2.2;
  ctx.strokeRect(x0 + 6, dy - 30, 42, 25);
  ctx.beginPath(); ctx.moveTo(x0 + 6, dy - 18); ctx.lineTo(x0 + 48, dy - 18); ctx.stroke();
  orb(ctx, x0 + 17, dy - 33, 8.4, '#e06a1c'); orb(ctx, x0 + 31, dy - 36, 9, '#e8842c'); orb(ctx, x0 + 43, dy - 32, 7.4, '#d93a3a');
  const bx = x0 + 66;
  const bg = ctx.createLinearGradient(bx - 15, 0, bx + 15, 0);
  bg.addColorStop(0, '#96603a'); bg.addColorStop(0.5, '#a87c4c'); bg.addColorStop(1, '#7a4a2a');
  ctx.fillStyle = bg;
  ctx.beginPath(); ctx.moveTo(bx - 13, dy - 6);
  ctx.quadraticCurveTo(bx - 17, dy - 24, bx - 12, dy - 40);
  ctx.lineTo(bx + 12, dy - 40); ctx.quadraticCurveTo(bx + 17, dy - 24, bx + 13, dy - 6);
  ctx.closePath(); ctx.fill();
  ell(ctx, bx, dy - 40, 12.4, 4, '#c99a5b');
  ctx.strokeStyle = '#4a3826'; ctx.lineWidth = 3;
  for (const hy of [-34, -14]) { ctx.beginPath(); ctx.moveTo(bx - 15, dy + hy); ctx.lineTo(bx + 15, dy + hy); ctx.stroke(); }
  // coiled rope
  ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 3.4;
  for (const rad of [11, 7.6, 4.4]) { ctx.beginPath(); ctx.ellipse(x0 + 104, dy - 2, rad, rad * 0.42, 0, 0, 7); ctx.stroke(); }
}
// Earth bank between the lowest terrace and the river: grass lip, bare
// earth face with stones and roots, a worn path — dry land the stage
// labels stand on, so no row ever reads as flooded.
function drawEarthBank(ctx) {
  const top = FIELD_BOTTOM + 4, face = STREAM_Y - top;
  const g = ctx.createLinearGradient(0, top, 0, STREAM_Y);
  g.addColorStop(0, '#8a5a33'); g.addColorStop(0.55, '#6e4525'); g.addColorStop(1, '#54341c');
  ctx.fillStyle = g; ctx.fillRect(0, top, W, face);
  // grass lip overhanging the face, lit crest on top
  const lip = ctx.createLinearGradient(0, top - 5, 0, top + 7);
  lip.addColorStop(0, '#8fbf6a'); lip.addColorStop(1, '#578a42');
  ctx.fillStyle = lip; ctx.fillRect(0, top - 5, W, 12);
  ctx.fillStyle = 'rgba(255,246,210,.4)'; ctx.fillRect(0, top - 5, W, 2.6);
  for (let i = 0; i < 90; i++) { // grass blades along the lip
    const gx = 8 + hash(i, 41) * (W - 16);
    ctx.strokeStyle = i % 2 ? '#6aa84f' : '#8fbf6a'; ctx.lineWidth = 2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(gx, top + 4);
    ctx.quadraticCurveTo(gx - 2, top - 4, gx - 5, top - 8 - hash(i, 43) * 5); ctx.stroke();
  }
  ctx.lineCap = 'butt';
  // stones, roots and clods studding the earth face
  for (let i = 0; i < 64; i++) {
    const sx = 14 + hash(i, 47) * (W - 28), sy = top + 10 + hash(i, 53) * (face - 14);
    ell(ctx, sx, sy, 4 + hash(i, 59) * 7, 2.6 + hash(i, 61) * 2.4,
      ['#9a8d7d', '#857664', '#a3967f', '#4a2c14'][i % 4]);
  }
  ctx.strokeStyle = 'rgba(60,36,16,.7)'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
  for (let i = 0; i < 22; i++) {
    const rx = 30 + hash(i, 67) * (W - 60);
    ctx.beginPath(); ctx.moveTo(rx, top + 5);
    ctx.quadraticCurveTo(rx + 7, top + face * 0.55, rx + 2, STREAM_Y - 3); ctx.stroke();
  }
  ctx.lineCap = 'butt';
  // worn footpath running the bank's length, pale dust on the lip
  ctx.fillStyle = 'rgba(203,176,134,.55)';
  ctx.beginPath(); ctx.moveTo(0, top + 3);
  for (let x = 0; x <= W; x += 80) ctx.lineTo(x, top + 3 + Math.sin(x / 190) * 2.4);
  ctx.lineTo(W, top + 10); ctx.lineTo(0, top + 10); ctx.closePath(); ctx.fill();
  // foam kissing the foot of the bank where current meets land
  for (let i = 0; i < 40; i++)
    ell(ctx, 16 + i * 32 + hash(i, 71) * 14, STREAM_Y + 2.4, 9 + hash(i, 73) * 8, 2.4, 'rgba(255,255,255,.5)');
}
export function drawStream(ctx, w) {
  const y = STREAM_Y, depth = BOT_Y - y;
  drawEarthBank(ctx);
  const g = ctx.createLinearGradient(0, y, 0, BOT_Y);
  g.addColorStop(0, '#63b5ae'); g.addColorStop(0.35, PAL.teal); g.addColorStop(1, PAL.tealDeep);
  ctx.fillStyle = g; ctx.fillRect(0, y, W, depth);
  ctx.fillStyle = 'rgba(255,246,210,.5)'; ctx.fillRect(0, y, W, 3.4);
  // sun sparkle path + ripples across the wider water
  for (let i = 0; i < 48; i++) {
    const sx = 40 + hash(i, 11) * (W - 80), sy = y + 8 + hash(i, 13) * (depth - 14);
    ell(ctx, sx, sy, 7 + hash(i, 17) * 13, 1.9, `rgba(255,255,255,${0.16 + hash(i, 19) * 0.3})`);
  }
  ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = 2;
  for (let i = 0; i < 18; i++) {
    const x = 60 + i * 70 + (i % 3) * 19, ry = y + 18 + (i % 4) * 14;
    ctx.beginPath(); ctx.ellipse(x, ry, 18, 4.6, 0, 0.15, Math.PI - 0.15); ctx.stroke();
  }
  // rocks + reeds + cattails along the banks
  for (const [rx, rs] of [[96, 1], [470, 0.8], [880, 1.1], [1210, 0.9]]) {
    ell(ctx, rx, y + 8, 24 * rs, 10 * rs, '#8d7f6e');
    ell(ctx, rx - 5 * rs, y + 4, 16 * rs, 7.4 * rs, '#a3967f');
    ell(ctx, rx - 8 * rs, y + 1, 8 * rs, 3.6 * rs, '#c9bda2');
  }
  for (const bx of [150, 420, 700, 1130]) {
    for (let i = 0; i < 6; i++) {
      const rx = bx + (i - 2.5) * 7, rh = 34 + hash(bx, i) * 20;
      ctx.strokeStyle = i % 2 ? '#578a42' : '#6aa84f'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(rx, y + 12);
      ctx.quadraticCurveTo(rx + (i - 2.5) * 3, y + 12 - rh * 0.6, rx + (i - 2.5) * 6, y + 10 - rh); ctx.stroke();
      ctx.lineCap = 'butt';
      if (i % 2 === 0) { // cattail head
        ell(ctx, rx + (i - 2.5) * 6, y + 6 - rh, 3.6, 9, '#7a4a2a');
        ell(ctx, rx + (i - 2.5) * 6 - 1.2, y + 2 - rh, 1.6, 5, '#96603a');
      }
    }
  }
  // lily pads with flowers
  for (const [x, ry, s] of [[212, y + 52, 1], [562, y + 38, 0.85], [1012, y + 56, 1.1], [812, y + 54, 0.8], [392, y + 60, 0.9]]) {
    ell(ctx, x, ry + 2.4, 17 * s, 6.4 * s, 'rgba(30,80,80,.35)');
    ctx.fillStyle = '#5d9247';
    ctx.beginPath(); ctx.ellipse(x, ry, 16 * s, 6.6 * s, 0, 0.35, Math.PI * 2 - 0.35);
    ctx.lineTo(x, ry); ctx.closePath(); ctx.fill();
    ell(ctx, x - 4 * s, ry - 2 * s, 9 * s, 3.4 * s, '#7fae4c');
    for (let p = 0; p < 5; p++) {
      const a = -Math.PI / 2 + (p - 2) * 0.62;
      leaf(ctx, x + 4 * s, ry - 3 * s, 8.6 * s, 3.8 * s, a, p % 2 ? '#f2a7c3' : '#f7c3d8');
    }
    circ(ctx, x + 4 * s, ry - 4.4 * s, 2.4 * s, '#f2b01e');
  }
  // fish shadows gliding under the surface, a second trailing the first
  ell(ctx, 640, y + 50, 26, 6.4, 'rgba(30,80,86,.4)');
  tri(ctx, 614, y + 50, 602, y + 43, 602, y + 57, 'rgba(30,80,86,.4)');
  ell(ctx, 716, y + 60, 19, 5, 'rgba(30,80,86,.32)');
  tri(ctx, 697, y + 60, 688, y + 54, 688, y + 66, 'rgba(30,80,86,.32)');
  drawDuck(ctx, 332, y + 42, 1.28); drawDuck(ctx, 392, y + 54, 0.78, true);
  drawDuck(ctx, 436, y + 48, 0.7, true); drawDuck(ctx, 762, y + 44, 1.2);
  drawDuck(ctx, 492, y + 34, 1.02);
  // wooden footbridge: planks, posts, rope rail
  shadow(ctx, 1010, y + 26, 96, 8, 0.25);
  for (let i = 0; i < 9; i++) {
    const t = i / 8, px = 924 + t * 172, py = y + 2 - Math.sin(t * Math.PI) * 22;
    ctx.save(); ctx.translate(px, py); ctx.rotate(Math.cos(t * Math.PI) * -0.32);
    ctx.fillStyle = i % 2 ? '#96603a' : '#a87c4c'; rr(ctx, -10, -3.4, 20, 9, 2.6); ctx.fill();
    ctx.fillStyle = 'rgba(255,230,190,.35)'; ctx.fillRect(-10, -3.4, 20, 2.4);
    ctx.restore();
  }
  for (const t of [0.06, 0.5, 0.94]) {
    const px = 924 + t * 172, py = y + 2 - Math.sin(t * Math.PI) * 22;
    ctx.fillStyle = '#5b3a1f'; ctx.fillRect(px - 3.4, py - 30, 6.8, 34);
    circ(ctx, px, py - 32, 4.6, '#7a4a2a');
  }
  ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(934, y - 30);
  ctx.quadraticCurveTo(1010, y - 52, 1086, y - 30); ctx.stroke(); ctx.lineCap = 'butt';
  // lantern posts with glow
  for (const x of [128, 1160]) {
    ctx.fillStyle = '#5b3a1f'; ctx.fillRect(x, y - 54, 6.4, 58);
    ctx.fillRect(x - 8, y - 58, 22, 5);
    circ(ctx, x + 3, y - 44, 17, 'rgba(255,196,90,.3)');
    ell(ctx, x + 3, y - 44, 8.4, 10.4, PAL.red);
    ell(ctx, x + 0.4, y - 47.6, 3.4, 5, '#ff9a7a');
    ctx.strokeStyle = 'rgba(120,30,22,.6)'; ctx.lineWidth = 1.6;
    for (const dx of [-4.4, 0, 4.4]) { ctx.beginPath(); ctx.moveTo(x + 3 + dx, y - 53); ctx.lineTo(x + 3 + dx, y - 35); ctx.stroke(); }
    ctx.fillStyle = '#5b3a1f'; ctx.fillRect(x - 3, y - 56, 12.4, 3.4); ctx.fillRect(x - 3, y - 34.6, 12.4, 3.4);
  }
  // valley life: dock on the right bank, snow geese on the water,
  // frost mill wheel turning at the left edge beside the gauge post
  drawDock(ctx, y);
  drawSnowGoose(ctx, 1072, y + 48, 1.1);
  drawSnowGoose(ctx, 1018, y + 58, 0.74);
  drawSnowGoose(ctx, 1226, y + 2, 1.05, true);
  // wheel axle on the bank, paddles biting deep into the wider current
  drawMillWheel(ctx, 108, y - 18, 50);
  // frost gauge, left: glass tube, ticks, bulb
  const gx = 34, gy = y - 118;
  shadow(ctx, gx + 2, gy + 118, 17, 5, 0.22);
  ctx.fillStyle = '#e8dcc0'; rr(ctx, gx - 14, gy - 16, 28, 132, 13); ctx.fill();
  ctx.fillStyle = PAL.cream; rr(ctx, gx - 14, gy - 16, 28, 132, 13); ctx.fill();
  ctx.strokeStyle = '#a8936e'; ctx.lineWidth = 2.2; rr(ctx, gx - 14, gy - 16, 28, 132, 13); ctx.stroke();
  const frac = (w.frostRow + 1) / ROWS;
  const fg = ctx.createLinearGradient(gx - 7, 0, gx + 7, 0);
  fg.addColorStop(0, '#d8eefb'); fg.addColorStop(0.5, PAL.frostBlue); fg.addColorStop(1, '#8fc0e4');
  ctx.fillStyle = fg; rr(ctx, gx - 7, gy + 100 - frac * 100, 14, frac * 100 + 7, 6); ctx.fill();
  circ(ctx, gx, gy + 105, 10.6, '#8fc0e4'); circ(ctx, gx - 3, gy + 101, 6.4, '#c4e2f5');
  ctx.fillStyle = 'rgba(255,255,255,.65)'; rr(ctx, gx - 10.4, gy - 11, 4.4, 118, 2.2); ctx.fill();
  ctx.strokeStyle = '#a8936e'; ctx.lineWidth = 1.8;
  for (let i = 0; i <= ROWS; i++) {
    const ty = gy + 100 - i * 100 / ROWS;
    ctx.beginPath(); ctx.moveTo(gx + 8, ty); ctx.lineTo(gx + 12.4, ty); ctx.stroke();
  }
  ctx.fillStyle = PAL.inkBrown; ctx.font = 'bold 11px Georgia,serif'; ctx.textAlign = 'center';
  ctx.fillText('FROST', gx, gy - 22);
}
export function drawWeatherFx(ctx, w) {
  if (w.weather.id === 'rain' || w.weather.id === 'storm') {
    ctx.strokeStyle = 'rgba(225,240,252,.7)'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
    for (let i = 0; i < 150; i++) {
      const x = (i * 97 + hash(i, 3) * 40) % W, y = SCENE_Y + ((i * 61) % (BOT_Y - SCENE_Y - 40));
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 8, y + 19); ctx.stroke();
    }
    ctx.lineCap = 'butt';
    // splash rings where rain lands
    ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 1.8;
    for (let i = 0; i < 22; i++) {
      const x = 60 + hash(i, 21) * (W - 120), y = STREAM_Y + 6 + hash(i, 23) * 56;
      ctx.beginPath(); ctx.ellipse(x, y, 6 + hash(i, 27) * 6, 2.2, 0, 0, 7); ctx.stroke();
    }
  }
  if (w.weather.id === 'snow') {
    for (let i = 0; i < 130; i++)
      circ(ctx, (i * 83) % W, SCENE_Y + ((i * 47) % (BOT_Y - SCENE_Y)), 1.8 + hash(i, 5) * 2, 'rgba(255,255,255,.88)');
  }
  if (w.frostRow >= 0) { // drifting frost mist over taken terraces
    for (let i = 0; i < 4; i++) {
      const y = TERRACE.y + (w.frostRow + 1) * (TERRACE.rowH + TERRACE.gap) - 18 + i * 5;
      ell(ctx, TERRACE.x + TERRACE.w * (0.3 + i * 0.16), y, 210 - i * 26, 15, 'rgba(234,244,251,.26)');
    }
  }
}
export function pill(ctx, x, y, text, fill = PAL.cream, ink = PAL.inkBrown) {
  ctx.font = 'bold 16px "Trebuchet MS",Verdana,sans-serif';
  const tw = ctx.measureText(text).width + 26;
  shadow(ctx, x, y + 15, tw / 2, 5, 0.2);
  const g = ctx.createLinearGradient(x, y - 15, x, y + 15);
  g.addColorStop(0, '#fffaf0'); g.addColorStop(1, fill);
  ctx.fillStyle = g; rr(ctx, x - tw / 2, y - 15, tw, 30, 15); ctx.fill();
  ctx.strokeStyle = 'rgba(74,44,23,.4)'; ctx.lineWidth = 1.6; rr(ctx, x - tw / 2, y - 15, tw, 30, 15); ctx.stroke();
  ctx.fillStyle = ink; ctx.textAlign = 'center'; ctx.fillText(text, x, y + 6); ctx.textAlign = 'left';
  return tw;
}
