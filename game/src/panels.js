// FROSTLINE chrome: brown status bar, cream stakes banner, decision panel,
// bottom tool/seed/basket bar, footer proof strip, ledger and almanac pages.
import { W, H, TOP_H, BANNER_H, BOT_Y, FOOT_Y, PAL, CROPS, TOOLS, FOOTER, FAMILIES, RECIPES, cropById } from './config.js';
import { clockText, seasonText, threatText, computeDecision, ORDERS, MEDALS } from './world.js';
import { drawCrop, drawSky, drawFarmstead, drawTerraces, drawStream, pill } from './render.js';
import { shade, hash, ell, circ, leaf, drawToolIconRich, drawMedal, drawWeatherRich, drawCoin } from './art.js';

// wood grain + paper fibre: texture so no chrome surface reads flat
function woodBar(ctx, x, y, w, h) {
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, '#5f3d20'); g.addColorStop(0.5, PAL.barBrown); g.addColorStop(1, '#3c2513');
  ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(30,18,8,.35)'; ctx.lineWidth = 1.6;
  for (let i = 0; i < 7; i++) {
    const gy = y + 6 + i * (h - 12) / 6;
    ctx.beginPath(); ctx.moveTo(x, gy);
    for (let px = 0; px <= w; px += 90) ctx.lineTo(x + px, gy + Math.sin(px / 130 + i * 2.2) * 2.2);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,230,190,.16)'; ctx.fillRect(x, y, w, 2.4);
}
function paper(ctx, x, y, w, h, r = 16) {
  ctx.fillStyle = 'rgba(43,26,16,.26)'; rr(ctx, x + 5, y + 7, w, h, r); ctx.fill();
  const g = ctx.createLinearGradient(x, y, x + w * 0.4, y + h);
  g.addColorStop(0, '#fffaf0'); g.addColorStop(0.55, PAL.cream); g.addColorStop(1, '#efe0c0');
  ctx.fillStyle = g; rr(ctx, x, y, w, h, r); ctx.fill();
  ctx.save(); rr(ctx, x, y, w, h, r); ctx.clip();
  for (let i = 0; i < w * h / 2600; i++)
    ell(ctx, x + hash(i, x) * w, y + hash(i, y + 9) * h, 7 + hash(i, 4) * 9, 2.2, i % 2 ? 'rgba(201,164,92,.10)' : 'rgba(255,255,255,.16)');
  ctx.restore();
  ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 2.4; rr(ctx, x, y, w, h, r); ctx.stroke();
  ctx.strokeStyle = 'rgba(201,164,92,.45)'; ctx.lineWidth = 1.4; rr(ctx, x + 5, y + 5, w - 10, h - 10, r - 4); ctx.stroke();
}

const SERIF = 'Georgia,"Times New Roman",serif';
const SANS = '"Trebuchet MS",Verdana,sans-serif';
function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function heart(ctx, x, y, s, fill) {
  ctx.fillStyle = fill; ctx.beginPath();
  ctx.moveTo(x, y + 8 * s);
  ctx.bezierCurveTo(x - 13 * s, y - 4 * s, x - 7 * s, y - 13 * s, x, y - 5 * s);
  ctx.bezierCurveTo(x + 7 * s, y - 13 * s, x + 13 * s, y - 4 * s, x, y + 8 * s);
  ctx.fill();
}
export const weatherIcon = (ctx, id, x, y, s = 1) => drawWeatherRich(ctx, id, x, y, s);

export function drawTopBar(ctx, w) {
  woodBar(ctx, 0, 0, W, TOP_H);
  heart(ctx, 26, 24, 1.15, '#e88bb0');
  ctx.fillStyle = PAL.cream; ctx.font = `bold 27px ${SERIF}`; ctx.textAlign = 'left';
  ctx.fillText('FROSTLINE', 46, 33);
  // day chip
  const chip = `Day ${w.day} · ${seasonText(w)} · Year ${w.year}`;
  ctx.font = `bold 17px ${SANS}`;
  const cw = ctx.measureText(chip).width + 26;
  ctx.fillStyle = PAL.barBrown2; rr(ctx, 216, 8, cw, 30, 8); ctx.fill();
  ctx.strokeStyle = '#8a6a44'; ctx.lineWidth = 1.6; rr(ctx, 216, 8, cw, 30, 8); ctx.stroke();
  ctx.fillStyle = PAL.cream; ctx.fillText(chip, 229, 29);
  let x = 216 + cw + 22;
  ctx.font = `bold 20px ${SANS}`; ctx.fillText(clockText(w), x, 31); x += 74;
  // coin
  drawCoin(ctx, x + 10, 23, 11);
  ctx.textAlign = 'left'; ctx.fillStyle = PAL.cream; ctx.font = `bold 20px ${SANS}`;
  ctx.fillText(`${w.crowns.toLocaleString('en-US')} crowns`, x + 28, 31);
  x += 28 + ctx.measureText(`${w.crowns.toLocaleString('en-US')} crowns`).width + 20;
  // energy bar
  leaf(ctx, x - 4, 30, 15, 6.4, -2.2, '#7fae4c');
  ctx.fillStyle = '#3a2412'; rr(ctx, x, 15, 74, 15, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(255,230,190,.35)'; ctx.lineWidth = 1.4; rr(ctx, x, 15, 74, 15, 7); ctx.stroke();
  const eg = ctx.createLinearGradient(x, 17, x, 28);
  eg.addColorStop(0, w.energy > 30 ? '#b7dc7e' : '#f2a65e'); eg.addColorStop(1, w.energy > 30 ? '#6aa84f' : '#d96f1e');
  ctx.fillStyle = eg;
  rr(ctx, x + 2, 17, Math.max(8, 70 * w.energy / 120), 11, 5); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.45)';
  rr(ctx, x + 3, 18.4, Math.max(6, 68 * w.energy / 120), 3.6, 2); ctx.fill();
  ctx.fillStyle = PAL.cream; ctx.fillText(String(w.energy), x + 84, 31); x += 128;
  weatherIcon(ctx, w.weather.id, x + 12, 20, 0.95);
  ctx.fillStyle = PAL.cream; ctx.fillText(w.weather.name, x + 34, 31);
  // threat forecast, right aligned
  ctx.font = `bold 18px ${SANS}`; ctx.textAlign = 'right';
  ctx.fillStyle = '#f2d8a8'; ctx.fillText(threatText(w), W - 18, 30);
  ctx.textAlign = 'left';
}

export function drawStakesBanner(ctx, w) {
  const y = TOP_H;
  const bg = ctx.createLinearGradient(0, y, 0, y + BANNER_H);
  bg.addColorStop(0, '#fffaf0'); bg.addColorStop(1, '#f2e2c0');
  ctx.fillStyle = bg; ctx.fillRect(0, y, W, BANNER_H);
  ctx.fillStyle = 'rgba(201,164,92,.5)'; ctx.fillRect(0, y + BANNER_H - 2.4, W, 2.4);
  ctx.fillStyle = PAL.inkBrown; ctx.font = `italic bold 24px ${SERIF}`; ctx.textAlign = 'center';
  const text = 'The frost takes one terrace every night. Plant high for the sun, harvest before the white line.';
  ctx.fillText(text, W / 2, y + 29);
  // decorative squiggles
  ctx.strokeStyle = PAL.red; ctx.lineWidth = 2.6;
  for (const sx of [70, W - 130]) {
    ctx.beginPath();
    for (let i = 0; i <= 24; i++) {
      const px = sx + i * 2.6, py = y + 20 + Math.sin(i / 3.4) * 5;
      i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
    }
    ctx.stroke();
  }
  ctx.textAlign = 'left';
}

export function drawDecisionPanel(ctx, w) {
  const d = w.decision || computeDecision(w);
  if (!d) return;
  const x = 916, y = 100, pw = 348, ph = 268;
  paper(ctx, x, y, pw, ph, 14);
  ctx.textAlign = 'left'; ctx.fillStyle = PAL.red; ctx.font = `bold 22px ${SERIF}`;
  ctx.fillText(`Terrace ${d.row + 1} freezes tonight`, x + 20, y + 34);
  // 7-night forecast icons
  const names = ['sun', 'cloud', 'rain', 'storm', 'snow'];
  for (let i = 0; i < 7; i++) {
    const fx = x + 34 + i * 44;
    weatherIcon(ctx, names[w.forecast[i] % 5], fx, y + 60, 0.92);
    const fg2 = ctx.createLinearGradient(fx, y + 82, fx, y + 108);
    fg2.addColorStop(0, i === 0 ? '#d8eefb' : '#e4ecdd'); fg2.addColorStop(1, i === 0 ? '#a8cfe8' : '#c4d6bc');
    ctx.fillStyle = fg2; rr(ctx, fx - 17, y + 82, 34, 26, 4); ctx.fill();
    ctx.fillStyle = i === 0 ? '#ffffff' : '#eef4e6';
    rr(ctx, fx - 17, y + 82, 34, 7 + i * 2.4, 4); ctx.fill();
    if (i === 0) { ctx.fillStyle = PAL.red; rr(ctx, fx - 17, y + 102, 34, 6, 3); ctx.fill(); }
  }
  let oy = y + 140;
  for (const opt of d.options) {
    const kg = ctx.createLinearGradient(x + 18, oy - 22, x + 18, oy + 8);
    kg.addColorStop(0, '#6b4426'); kg.addColorStop(1, '#3c2513');
    ctx.fillStyle = kg; rr(ctx, x + 18, oy - 22, 30, 30, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(255,230,190,.4)'; ctx.lineWidth = 1.4; rr(ctx, x + 18, oy - 22, 30, 30, 7); ctx.stroke();
    ctx.fillStyle = PAL.cream; ctx.font = `bold 18px ${SANS}`; ctx.textAlign = 'center';
    ctx.fillText(opt.key, x + 33, oy);
    ctx.textAlign = 'left'; ctx.fillStyle = PAL.inkBrown; ctx.font = `bold 19px ${SANS}`;
    ctx.fillText(opt.label, x + 60, oy - 2);
    ctx.fillStyle = opt.key === 'C' ? PAL.red : '#4a7a3a'; ctx.font = `bold 16px ${SANS}`;
    ctx.fillText(opt.detail, x + 60, oy + 19);
    oy += 48;
  }
}

function slot(ctx, x, y, s, selected) {
  const g = ctx.createLinearGradient(x, y, x, y + s);
  if (selected) { g.addColorStop(0, '#fbeec8'); g.addColorStop(1, '#e8c98e'); }
  else { g.addColorStop(0, '#6e4a2c'); g.addColorStop(1, '#4a2e18'); }
  ctx.fillStyle = g; rr(ctx, x, y, s, s, 9); ctx.fill();
  ctx.strokeStyle = selected ? 'rgba(160,110,40,.35)' : 'rgba(30,18,8,.4)'; ctx.lineWidth = 1.4;
  for (let i = 1; i <= 3; i++) {
    ctx.beginPath(); ctx.moveTo(x + 5, y + i * s / 4);
    ctx.quadraticCurveTo(x + s / 2, y + i * s / 4 + 2.4, x + s - 5, y + i * s / 4); ctx.stroke();
  }
  ctx.strokeStyle = selected ? PAL.gold : '#8a6a44'; ctx.lineWidth = selected ? 3.2 : 1.8;
  rr(ctx, x, y, s, s, 9); ctx.stroke();
  ctx.strokeStyle = selected ? 'rgba(255,255,255,.65)' : 'rgba(255,230,190,.28)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(x + 8, y + 2.2); ctx.lineTo(x + s - 8, y + 2.2); ctx.stroke();
}
const drawToolIcon = (ctx, id, x, y) => drawToolIconRich(ctx, id, x, y, 1.12);

export function drawBottomBar(ctx, w) {
  woodBar(ctx, 0, BOT_Y, W, FOOT_Y - BOT_Y);
  const y = BOT_Y + 34, s = 56;
  ctx.fillStyle = PAL.creamDim; ctx.font = `bold 15px ${SANS}`;
  ctx.fillText('Tools', 22, BOT_Y + 24);
  TOOLS.forEach((t, i) => {
    const x = 20 + i * (s + 8);
    slot(ctx, x, y, s, w.tool === t.id);
    drawToolIcon(ctx, t.id, x + s / 2, y + s / 2 + 2);
    ctx.fillStyle = w.tool === t.id ? PAL.inkBrown : PAL.cream;
    ctx.font = `bold 14px ${SANS}`; ctx.fillText(t.key, x + 7, y + 17);
  });
  // seed pouch: top 6 by stock
  const seedList = [...CROPS].sort((a, b) => w.seeds[b.id] - w.seeds[a.id]).slice(0, 6);
  ctx.fillStyle = PAL.creamDim; ctx.font = `bold 15px ${SANS}`;
  ctx.fillText(`Seed pouch · ${cropById(w.selCrop).name}`, 372, BOT_Y + 24);
  seedList.forEach((c, i) => {
    const x = 370 + i * (s + 8);
    slot(ctx, x, y, s, w.selCrop === c.id);
    drawCrop(ctx, c, 4, x + s / 2, y + s - 8, 0.62);
    ctx.fillStyle = PAL.cream; ctx.font = `bold 15px ${SANS}`;
    ctx.fillText(String(w.seeds[c.id]), x + s - 16, y + s - 7);
  });
  const basketList = [...CROPS].sort((a, b) => w.basket[b.id] - w.basket[a.id]).slice(0, 5);
  ctx.fillStyle = PAL.creamDim; ctx.font = `bold 15px ${SANS}`;
  ctx.fillText('Harvest basket', 762, BOT_Y + 24);
  basketList.forEach((c, i) => {
    const x = 760 + i * (s + 8);
    slot(ctx, x, y, s, false);
    if (w.basket[c.id] > 0) {
      drawCrop(ctx, c, 4, x + s / 2, y + s - 8, 0.62);
      ctx.fillStyle = PAL.cream; ctx.font = `bold 15px ${SANS}`;
      ctx.fillText(String(w.basket[c.id]), x + s - 16, y + s - 7);
    }
  });
  // key hints
  const hints = [['N', 'Sleep'], ['B', 'Stall'], ['Tab', 'Almanac']];
  hints.forEach(([k, label], i) => {
    const x = 1096, hy = BOT_Y + 16 + i * 30;
    ctx.fillStyle = '#5b3a1f'; rr(ctx, x, hy, k.length > 1 ? 44 : 30, 24, 6); ctx.fill();
    ctx.strokeStyle = '#8a6a44'; ctx.lineWidth = 1.6; rr(ctx, x, hy, k.length > 1 ? 44 : 30, 24, 6); ctx.stroke();
    ctx.fillStyle = PAL.cream; ctx.font = `bold 14px ${SANS}`; ctx.textAlign = 'center';
    ctx.fillText(k, x + (k.length > 1 ? 22 : 15), hy + 17); ctx.textAlign = 'left';
    ctx.font = `bold 16px ${SANS}`; ctx.fillText(label, x + (k.length > 1 ? 52 : 38), hy + 17);
  });
  if (w.toast) pill(ctx, W / 2, BOT_Y - 26, w.toast);
}

export function drawFooter(ctx) {
  woodBar(ctx, 0, FOOT_Y, W, H - FOOT_Y);
  ctx.fillStyle = PAL.creamDim; ctx.font = `bold 17px ${SANS}`; ctx.textAlign = 'center';
  ctx.fillText(FOOTER, W / 2, FOOT_Y + 23);
  ctx.textAlign = 'left';
}

// ---------- Frame 3: season ledger ----------
export function drawLedger(ctx, w, ledger) {
  const pg = ctx.createLinearGradient(0, TOP_H + BANNER_H, 0, BOT_Y);
  pg.addColorStop(0, '#f4e8cc'); pg.addColorStop(1, '#e9d9b4');
  ctx.fillStyle = pg; ctx.fillRect(0, TOP_H + BANNER_H, W, BOT_Y - TOP_H - BANNER_H);
  for (let i = 0; i < 90; i++)
    ell(ctx, hash(i, 31) * W, TOP_H + BANNER_H + hash(i, 37) * (BOT_Y - TOP_H - BANNER_H), 16 + hash(i, 41) * 22, 4, i % 2 ? 'rgba(201,164,92,.08)' : 'rgba(255,255,255,.12)');
  ctx.fillStyle = PAL.inkBrown; ctx.font = `bold 34px ${SERIF}`; ctx.textAlign = 'left';
  ctx.fillText(`${seasonText(w)} ledger · Year ${w.year}`, 44, 140);
  // left panel
  paper(ctx, 44, 162, 640, 470, 16);
  ctx.fillStyle = PAL.inkBrown; ctx.font = `bold 84px ${SERIF}`;
  ctx.fillText(ledger.total.toLocaleString('en-US'), 76, 252);
  ctx.font = `italic 21px ${SERIF}`; ctx.fillStyle = '#7a5a38';
  ctx.fillText('crowns earned this season', 80, 282);
  // grade seal + season goal bar (goal and grade from ledger state)
  circ(ctx, 618, 218, 33, '#fdf3e3');
  ctx.strokeStyle = PAL.red; ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.arc(618, 218, 33, 0, 7); ctx.stroke();
  ctx.beginPath(); ctx.arc(618, 218, 27, 0, 7); ctx.lineWidth = 1.6; ctx.stroke();
  ctx.fillStyle = PAL.red; ctx.font = `bold 40px ${SERIF}`; ctx.textAlign = 'center';
  ctx.fillText(ledger.grade || 'A', 618, 233); ctx.textAlign = 'left';
  const goal = ledger.goal || 3200, frac = Math.min(1, ledger.total / goal);
  ctx.fillStyle = '#e2d2ae'; rr(ctx, 80, 294, 480, 13, 6); ctx.fill();
  const gg2 = ctx.createLinearGradient(80, 0, 560, 0);
  gg2.addColorStop(0, '#7fae4c'); gg2.addColorStop(1, '#4a7a3a');
  ctx.fillStyle = gg2; rr(ctx, 80, 294, Math.max(14, 480 * frac), 13, 6); ctx.fill();
  ctx.fillStyle = '#7a5a38'; ctx.font = `bold 15px ${SANS}`;
  ctx.fillText(`Season goal ${goal.toLocaleString('en-US')} · ${ledger.goalNote || ''}`, 80, 326);
  let y = 352;
  ctx.font = `19px ${SANS}`;
  for (const line of ledger.lines) {
    ctx.fillStyle = PAL.inkBrown; ctx.fillText(line.label, 80, y);
    ctx.fillStyle = '#4a7a3a'; ctx.font = `bold 19px ${SANS}`; ctx.textAlign = 'right';
    ctx.fillText(`+${line.amount.toLocaleString('en-US')}`, 648, y); ctx.textAlign = 'left';
    ctx.font = `19px ${SANS}`; y += 24;
  }
  // loss box
  ctx.fillStyle = '#fdf3e3'; rr(ctx, 76, y + 2, 576, 56, 10); ctx.fill();
  ctx.strokeStyle = PAL.red; ctx.lineWidth = 2.2; rr(ctx, 76, y + 2, 576, 56, 10); ctx.stroke();
  ctx.fillStyle = PAL.red; ctx.font = `bold 18px ${SANS}`;
  ctx.fillText(ledger.loss[0], 94, y + 27);
  ctx.fillStyle = PAL.inkBrown; ctx.font = `17px ${SANS}`;
  ctx.fillText(ledger.loss[1], 94, y + 49);
  // medals
  const my = 572;
  ctx.fillStyle = PAL.inkBrown; ctx.font = `bold 19px ${SANS}`;
  ctx.fillText(`Medals ${w.medals.length} OF ${MEDALS.length} · Orders ${w.ordersFilled} OF ${ORDERS.length}`, 80, my);
  for (let i = 0; i < MEDALS.length; i++)
    drawMedal(ctx, 92 + (i % 24) * 24, my + 20 + Math.floor(i / 24) * 26, i < w.medals.length, 0.56);

  // right: village board
  paper(ctx, 712, 162, 524, 342, 16);
  ctx.fillStyle = PAL.inkBrown; ctx.font = `bold 23px ${SERIF}`;
  ctx.fillText('VILLAGE BOARD', 740, 198);
  ctx.font = `italic 18px ${SERIF}`; ctx.fillStyle = '#7a5a38';
  ctx.fillText(`You are ${ledger.rank}${ledger.rank === 1 ? 'st' : ledger.rank === 2 ? 'nd' : ledger.rank === 3 ? 'rd' : 'th'} of ${ledger.board.length} farms`, 740, 224);
  let by = 250;
  ledger.board.forEach((row, i) => {
    if (row.you) { ctx.fillStyle = '#f2d8a8'; rr(ctx, 728, by - 21, 492, 30, 8); ctx.fill(); }
    ctx.fillStyle = PAL.inkBrown; ctx.font = `bold 17px ${SANS}`;
    ctx.fillText(`${i + 1}. ${row.name}`, 740, by);
    ctx.font = `15px ${SANS}`; ctx.fillStyle = '#7a5a38';
    ctx.fillText(row.role, 952, by);
    ctx.font = `bold 17px ${SANS}`; ctx.fillStyle = PAL.inkBrown; ctx.textAlign = 'right';
    ctx.fillText(row.score.toLocaleString('en-US'), 1204, by); ctx.textAlign = 'left';
    by += 25.4;
  });
  // farm thumbnail: mini scene
  ctx.save();
  rr(ctx, 712, 516, 524, 116, 14); ctx.clip();
  ctx.translate(712, 516 - 150); ctx.scale(524 / W, 0.34);
  drawSky(ctx, w); drawFarmstead(ctx, w); drawTerraces(ctx, w); drawStream(ctx, w);
  ctx.restore();
  ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 2.4; rr(ctx, 712, 516, 524, 116, 14); ctx.stroke();
  pill(ctx, 974, 646, 'The farm as the season closed · Enter: next season');
}

// ---------- Frame 4: almanac ----------
export function drawAlmanac(ctx, w) {
  const pg = ctx.createLinearGradient(0, TOP_H + BANNER_H, 0, BOT_Y);
  pg.addColorStop(0, '#f4e8cc'); pg.addColorStop(1, '#e9d9b4');
  ctx.fillStyle = pg; ctx.fillRect(0, TOP_H + BANNER_H, W, BOT_Y - TOP_H - BANNER_H);
  for (let i = 0; i < 90; i++)
    ell(ctx, hash(i, 31) * W, TOP_H + BANNER_H + hash(i, 37) * (BOT_Y - TOP_H - BANNER_H), 16 + hash(i, 41) * 22, 4, i % 2 ? 'rgba(201,164,92,.08)' : 'rgba(255,255,255,.12)');
  ctx.fillStyle = PAL.inkBrown; ctx.font = `bold 34px ${SERIF}`;
  ctx.fillText('The Frostline Almanac', 44, 138);
  const stats = [[CROPS.length, 'crops'], [CROPS.length * 5, 'growth drawings'], [RECIPES.length, 'recipes'], [ORDERS.length, 'orders'], [10, 'neighbour farms'], [MEDALS.length, 'medals']];
  stats.forEach(([n, label], i) => {
    const x = 44 + i * 202;
    paper(ctx, x, 156, 188, 96, 14);
    ctx.fillStyle = i === 0 ? PAL.red : PAL.inkBrown; ctx.font = `bold 52px ${SERIF}`; ctx.textAlign = 'center';
    ctx.fillText(String(n), x + 94, 212);
    ctx.fillStyle = '#7a5a38'; ctx.font = `bold 16px ${SANS}`;
    ctx.fillText(label, x + 94, 238); ctx.textAlign = 'left';
  });
  // crop catalogue
  paper(ctx, 44, 270, 700, 262, 16);
  ctx.fillStyle = PAL.inkBrown; ctx.font = `bold 21px ${SERIF}`;
  ctx.fillText('The crop catalogue · 8 families x 4 kinds · 5 stages each', 68, 302);
  FAMILIES.forEach(([fam, ids], fi) => {
    const fx = 68 + (fi % 4) * 172, fy = 322 + Math.floor(fi / 4) * 104;
    ctx.fillStyle = '#7a5a38'; ctx.font = `bold 15px ${SANS}`;
    ctx.fillText(fam.toUpperCase(), fx, fy);
    ids.forEach((id, i) => {
      const c = cropById(id), cx = fx + 20 + i * 42;
      drawCrop(ctx, c, 4, cx, fy + 60, 0.72, fi * 13 + i * 7);
      ctx.fillStyle = PAL.inkBrown; ctx.font = `bold 9px ${SANS}`; ctx.textAlign = 'center';
      ctx.fillText(c.name.replace('Cauliflower','Caulif.').replace('Strawberry','Strawb.').replace('Sunflower','Sunfl.').replace('Lavender','Lavend.').replace('Marigold','Marig.').replace('Rosemary','Rosem.').replace('Kohlrabi','Kohlr.').replace('Parsnip','Parsn.'), cx, fy + 82); ctx.textAlign = 'left';
    });
  });
  // year chart: frost depth by season
  paper(ctx, 768, 270, 468, 262, 16);
  ctx.fillStyle = PAL.inkBrown; ctx.font = `bold 21px ${SERIF}`;
  ctx.fillText('The frost year', 792, 302);
  const depth = [2, 5, 3, 0, 1, 4, 6, 3, 1, 0, 2, 4]; // terraces frozen, by month
  const cx0 = 800, cy0 = 478, cw = 404, ch = 128;
  ctx.strokeStyle = '#c9b896'; ctx.lineWidth = 1.6;
  for (let i = 0; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(cx0, cy0 - i * ch / 3); ctx.lineTo(cx0 + cw, cy0 - i * ch / 3); ctx.stroke(); }
  ctx.fillStyle = 'rgba(120,180,225,.45)';
  ctx.beginPath(); ctx.moveTo(cx0, cy0);
  depth.forEach((d, i) => ctx.lineTo(cx0 + i * cw / 11, cy0 - d / 6 * ch));
  ctx.lineTo(cx0 + cw, cy0); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#4a86b8'; ctx.lineWidth = 3.4; ctx.beginPath();
  depth.forEach((d, i) => { const x = cx0 + i * cw / 11, y = cy0 - d / 6 * ch; i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); });
  ctx.stroke();
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  ctx.fillStyle = '#7a5a38'; ctx.font = `bold 12.5px ${SANS}`; ctx.textAlign = 'center';
  months.forEach((m, i) => ctx.fillText(m, cx0 + i * cw / 11, cy0 + 20));
  ctx.textAlign = 'left';
  // festival flags
  for (const [i, label] of [[1, 'Lantern Fair'], [6, 'High Sun Feast'], [10, 'First Frost Market']]) {
    const x = cx0 + i * cw / 11, y = cy0 - depth[i] / 6 * ch;
    ctx.strokeStyle = PAL.inkBrown; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 30); ctx.stroke();
    ctx.fillStyle = PAL.red; ctx.beginPath();
    ctx.moveTo(x, y - 30); ctx.lineTo(x + 20, y - 24); ctx.lineTo(x, y - 18); ctx.closePath(); ctx.fill();
    ctx.fillStyle = PAL.inkBrown; ctx.font = `bold 12.5px ${SANS}`;
    ctx.fillText(label, x - 6, y - 36);
  }
  ctx.fillStyle = '#7a5a38'; ctx.font = `italic 15px ${SERIF}`;
  ctx.fillText('Terraces under frost, month by month. Plant against the line.', 792, 522);
  // recipes strip + threats and counters
  paper(ctx, 44, 548, 764, 100, 16);
  ctx.fillStyle = PAL.inkBrown; ctx.font = `bold 19px ${SERIF}`;
  ctx.fillText('Recipes · the sun dries it, the frost spoils it', 68, 578);
  RECIPES.forEach((r, i) => {
    const x = 78 + i * 41, y = 624;
    circ(ctx, x, y - 12, 17, 'rgba(201,164,92,.25)');
    drawCrop(ctx, cropById(r.from), 4, x, y + 2, 0.44, i * 11 + 5);
    ell(ctx, x + 13, y - 24, 8.4, 6.4, r.color);
    ell(ctx, x + 10.4, y - 26.4, 3.4, 2.4, 'rgba(255,255,255,.65)', -0.5);
  });
  ctx.save(); rr(ctx, 824, 548, 412, 100, 16); ctx.clip(); woodBar(ctx, 824, 548, 412, 100); ctx.restore();
  ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 2.2; rr(ctx, 824, 548, 412, 100, 16); ctx.stroke();
  ctx.fillStyle = PAL.cream; ctx.font = `bold 19px ${SERIF}`;
  ctx.fillText('Threats and counters', 848, 578);
  const rows = [
    ['Frost line', 'stone wall · glasshouse · hardy kale'],
    ['Storm night', 'pick green · cable cart · lanterns'],
    ['Thin soil', 'frost mulch · thyme rotation · beehives'],
  ];
  rows.forEach(([threat, counter], i) => {
    const y = 604 + i * 17;
    ctx.fillStyle = '#f2b8a0'; ctx.font = `bold 14.5px ${SANS}`; ctx.fillText(threat, 848, y);
    ctx.fillStyle = PAL.cream; ctx.font = `14px ${SANS}`; ctx.fillText(`→ ${counter}`, 946, y);
  });
}
