// FROSTLINE chrome: brown status bar, cream stakes banner, decision panel,
// bottom tool/seed/basket bar, footer proof strip, ledger and almanac pages.
import { W, H, TOP_H, BANNER_H, BOT_Y, FOOT_Y, PAL, CROPS, TOOLS, FOOTER, FAMILIES, RECIPES, SHELVES, STAGES, cropById } from './config.js';
import { UPGRADES } from './catalog.js';
import { clockText, seasonText, threatText, computeDecision, computeYardDecision, ORDERS, MEDALS, RANKS_TOTAL, ranksEarned } from './world.js';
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
  g.addColorStop(0, '#fffaf0'); g.addColorStop(0.55, PAL.cream); g.addColorStop(1, '#efe0c0'); // paper #F4E9D3
  ctx.fillStyle = g; rr(ctx, x, y, w, h, r); ctx.fill();
  ctx.save(); rr(ctx, x, y, w, h, r); ctx.clip();
  for (let i = 0; i < w * h / 2600; i++)
    ell(ctx, x + hash(i, x) * w, y + hash(i, y + 9) * h, 7 + hash(i, 4) * 9, 2.2, i % 2 ? 'rgba(201,164,92,.10)' : 'rgba(255,255,255,.16)');
  ctx.restore();
  ctx.strokeStyle = PAL.panelEdge; ctx.lineWidth = 2.4; rr(ctx, x, y, w, h, r); ctx.stroke();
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
// icon grid (v4.0): 24px HUD, 32px tools/toolbar, 48px almanac/seed pouch
export const ICON = { hud: 24, tool: 32, big: 48 };
export const weatherIcon = (ctx, id, x, y, s = ICON.hud / 36) =>
  drawWeatherRich(ctx, id, Math.round(x), Math.round(y), s);
// count badge: white numerals, dark outline, never under 14px
function countBadge(ctx, text, x, y) {
  ctx.font = `bold 14px ${SANS}`; ctx.textAlign = 'right';
  ctx.strokeStyle = PAL.outline; ctx.lineWidth = 3; ctx.lineJoin = 'round';
  ctx.strokeText(text, Math.round(x), Math.round(y));
  ctx.fillStyle = '#FFFFFF'; ctx.fillText(text, Math.round(x), Math.round(y));
  ctx.textAlign = 'left';
}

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
  weatherIcon(ctx, w.weather.id, x + 12, 20); // 24px HUD grid
  ctx.fillStyle = PAL.cream; ctx.fillText(w.weather.name, x + 34, 31);
  // upgrades + craft ranks, right aligned (the rival's anatomy class)
  ctx.font = `bold 18px ${SANS}`; ctx.textAlign = 'right';
  ctx.fillStyle = '#f2d8a8';
  ctx.fillText(`Upgrades ${w.ownedUpgrades.length} OF ${UPGRADES.length} · Ranks ${ranksEarned(w)} OF ${RANKS_TOTAL}`, W - 18, 30);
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
    weatherIcon(ctx, names[w.forecast[i] % 5], fx, y + 60); // 24px grid, threat box below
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
    ctx.fillStyle = opt.key === 'C' ? PAL.red : PAL.profit; ctx.font = `bold 16px ${SANS}`;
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
  ctx.strokeStyle = selected ? PAL.gold : '#8a6a44'; ctx.lineWidth = selected ? 2 : 1.5;
  rr(ctx, x, y, s, s, 9); ctx.stroke();
  ctx.strokeStyle = selected ? 'rgba(255,255,255,.65)' : 'rgba(255,230,190,.28)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(x + 8, y + 2.2); ctx.lineTo(x + s - 8, y + 2.2); ctx.stroke();
}
// toolbar icons on the 32px grid, centred in their slot
const drawToolIcon = (ctx, id, x, y) => drawToolIconRich(ctx, id, Math.round(x), Math.round(y), ICON.tool / 40);

export function drawBottomBar(ctx, w) {
  woodBar(ctx, 0, BOT_Y, W, FOOT_Y - BOT_Y);
  const y = BOT_Y + 32, s = 60;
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
    drawCrop(ctx, c, 4, Math.round(x + s / 2), y + s - 6, ICON.big / 48); // 48px grid
    countBadge(ctx, String(w.seeds[c.id]), x + s - 6, y + s - 6);
  });
  const basketList = [...CROPS].sort((a, b) => w.basket[b.id] - w.basket[a.id]).slice(0, 5);
  ctx.fillStyle = PAL.creamDim; ctx.font = `bold 15px ${SANS}`;
  ctx.fillText('Harvest basket', 762, BOT_Y + 24);
  basketList.forEach((c, i) => {
    const x = 760 + i * (s + 8);
    slot(ctx, x, y, s, false);
    if (w.basket[c.id] > 0) {
      drawCrop(ctx, c, 4, Math.round(x + s / 2), y + s - 6, ICON.big / 48);
      countBadge(ctx, String(w.basket[c.id]), x + s - 6, y + s - 6);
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
// ---------- shared page chrome (v3.3) ----------
// Red headline banner in the rival's anatomy class, our words: the page
// title carries the arithmetic, a grade seal rides the right end.
function headlineBanner(ctx, text, seal) {
  const y = TOP_H;
  const g = ctx.createLinearGradient(0, y, 0, y + BANNER_H);
  g.addColorStop(0, '#d94a38'); g.addColorStop(1, '#b53324');
  ctx.fillStyle = g; ctx.fillRect(0, y, W, BANNER_H);
  ctx.fillStyle = 'rgba(255,230,190,.35)'; ctx.fillRect(0, y, W, 2);
  ctx.fillStyle = '#fff6e0'; ctx.font = `bold 30px ${SERIF}`; ctx.textAlign = 'center';
  ctx.fillText(text, W / 2, y + 30); ctx.textAlign = 'left';
  if (seal) {
    circ(ctx, W - 44, y + 20, 17, '#fdf3e3');
    ctx.strokeStyle = '#fff6e0'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(W - 44, y + 20, 17, 0, 7); ctx.stroke();
    ctx.fillStyle = PAL.red; ctx.font = `bold 22px ${SERIF}`; ctx.textAlign = 'center';
    ctx.fillText(seal, W - 44, y + 28); ctx.textAlign = 'left';
  }
}
function pageBg(ctx) {
  const pg = ctx.createLinearGradient(0, TOP_H + BANNER_H, 0, BOT_Y);
  pg.addColorStop(0, '#f4e8cc'); pg.addColorStop(1, '#e9d9b4');
  ctx.fillStyle = pg; ctx.fillRect(0, TOP_H + BANNER_H, W, BOT_Y - TOP_H - BANNER_H);
  for (let i = 0; i < 70; i++)
    ell(ctx, hash(i, 31) * W, TOP_H + BANNER_H + hash(i, 37) * (BOT_Y - TOP_H - BANNER_H), 16 + hash(i, 41) * 22, 4, i % 2 ? 'rgba(201,164,92,.08)' : 'rgba(255,255,255,.12)');
}
// Clip helper: no icon ever crosses its panel border (Cio defect 02:06).
function clipped(ctx, x, y, w, h, r, fn) {
  ctx.save(); rr(ctx, x + 3, y + 3, w - 6, h - 6, Math.max(4, r - 3)); ctx.clip();
  fn(); ctx.restore();
}

// ---------- Frame 3: season ledger ----------
export function drawLedger(ctx, w, ledger) {
  pageBg(ctx);
  headlineBanner(ctx, `${seasonText(w)} ledger, Year ${w.year} · the frost took ${ledger.lossAmount || 270} crowns`, ledger.grade || 'A');
  // left panel: giant total, goal bar, income lines, loss, medals
  paper(ctx, 44, 100, 640, 552, 16);
  clipped(ctx, 44, 100, 640, 552, 16, () => {
    ctx.fillStyle = PAL.inkBrown; ctx.font = `bold 84px ${SERIF}`; ctx.textAlign = 'left';
    ctx.fillText(`${ledger.total.toLocaleString('en-US')} cr`, 72, 190);
    const goal = ledger.goal || 6400, frac = Math.min(1, ledger.total / goal);
    ctx.fillStyle = '#e2d2ae'; rr(ctx, 76, 206, 520, 14, 7); ctx.fill();
    const gg = ctx.createLinearGradient(76, 0, 596, 0);
    gg.addColorStop(0, '#7fae4c'); gg.addColorStop(1, '#4a7a3a');
    ctx.fillStyle = gg; rr(ctx, 76, 206, Math.max(16, 520 * frac), 14, 7); ctx.fill();
    ctx.fillStyle = '#7a5a38'; ctx.font = `bold 17px ${SANS}`;
    ctx.fillText(`Season goal ${goal.toLocaleString('en-US')} · ${ledger.goalNote || ''}`, 76, 242);
    let y = 276; ctx.font = `20px ${SANS}`;
    for (const line of ledger.lines) {
      ctx.fillStyle = PAL.inkBrown; ctx.fillText(line.label, 76, y);
      ctx.fillStyle = '#4a7a3a'; ctx.font = `bold 20px ${SANS}`; ctx.textAlign = 'right';
      ctx.fillText(`+${line.amount.toLocaleString('en-US')}`, 648, y); ctx.textAlign = 'left';
      ctx.font = `20px ${SANS}`; y += 28;
    }
    ctx.fillStyle = '#fdf3e3'; rr(ctx, 72, y + 4, 584, 62, 10); ctx.fill();
    ctx.strokeStyle = PAL.red; ctx.lineWidth = 2.2; rr(ctx, 72, y + 4, 584, 62, 10); ctx.stroke();
    ctx.fillStyle = PAL.red; ctx.font = `bold 17px ${SANS}`;
    ctx.fillText(ledger.loss[0], 90, y + 31);
    ctx.fillStyle = PAL.inkBrown; ctx.font = `17px ${SANS}`;
    ctx.fillText(ledger.loss[1], 90, y + 55);
    const my = y + 96;
    ctx.fillStyle = PAL.inkBrown; ctx.font = `bold 21px ${SANS}`;
    ctx.fillText(`Ranks ${ranksEarned(w)} OF ${RANKS_TOTAL} · Medals ${w.medals.length} OF ${MEDALS.length} · Orders ${w.ordersFilled} OF ${ORDERS.length}`, 76, my);
    for (let i = 0; i < MEDALS.length; i++)
      drawMedal(ctx, 88 + (i % 28) * 20.5, my + 24 + Math.floor(i / 28) * 21, i < w.medals.length, 0.58);
  });
  // right: village board with roles
  paper(ctx, 712, 100, 524, 336, 16);
  clipped(ctx, 712, 100, 524, 336, 16, () => {
    ctx.fillStyle = PAL.inkBrown; ctx.font = `bold 24px ${SERIF}`;
    ctx.fillText(`Village board · you are ${ledger.rank}${ledger.rank === 2 ? 'nd' : 'th'} of ${ledger.board.length}`, 740, 138);
    let by = 172;
    ledger.board.forEach((row, i) => {
      if (row.you) { ctx.fillStyle = '#f2d8a8'; rr(ctx, 728, by - 21, 492, 30, 8); ctx.fill(); }
      ctx.fillStyle = PAL.inkBrown; ctx.font = `bold 18px ${SANS}`;
      ctx.fillText(`${i + 1}. ${row.name}`, 740, by);
      ctx.font = `16px ${SANS}`; ctx.fillStyle = '#7a5a38';
      ctx.fillText(row.role, 952, by);
      ctx.font = `bold 18px ${SANS}`; ctx.fillStyle = row.you ? PAL.red : PAL.inkBrown; ctx.textAlign = 'right';
      ctx.fillText(row.score.toLocaleString('en-US'), 1204, by); ctx.textAlign = 'left';
      by += 26.4;
    });
  });
  // season-closed farm thumbnail + next season, inside its own paper
  paper(ctx, 712, 448, 524, 204, 16);
  ctx.save();
  rr(ctx, 728, 464, 340, 140, 12); ctx.clip();
  ctx.translate(728, 464); ctx.scale(340 / W, 140 / BOT_Y);
  drawSky(ctx, w); drawFarmstead(ctx, w); drawTerraces(ctx, w); drawStream(ctx, w);
  ctx.restore();
  ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 2.2; rr(ctx, 728, 464, 340, 140, 12); ctx.stroke();
  ctx.fillStyle = PAL.inkBrown; ctx.font = `italic 19px ${SERIF}`;
  ctx.fillText('The farm as the', 1084, 500);
  ctx.fillText('season closed', 1084, 526);
  ctx.font = `bold 18px ${SANS}`;
  ctx.fillText('Enter:', 1084, 592);
  ctx.fillText('next season', 1084, 616);
}

// ---------- Frame 4: almanac ----------
export function drawAlmanac(ctx, w) {
  pageBg(ctx);
  headlineBanner(ctx, `${CROPS.length} crops x ${STAGES.length} stages = ${CROPS.length * STAGES.length} growth drawings`);
  const stats = [[CROPS.length, 'crops'], [CROPS.length * STAGES.length, 'growth drawings'], [RECIPES.length, 'recipes'],
    [UPGRADES.length, 'upgrades'], [MEDALS.length, 'medals'], [ORDERS.length, 'orders']];
  stats.forEach(([n, label], i) => {
    const x = 44 + i * 202;
    paper(ctx, x, 96, 188, 82, 14);
    ctx.fillStyle = i === 0 ? PAL.red : PAL.inkBrown; ctx.font = `bold 50px ${SERIF}`; ctx.textAlign = 'center';
    ctx.fillText(String(n), x + 94, 148);
    ctx.fillStyle = '#7a5a38'; ctx.font = `bold 16px ${SANS}`;
    ctx.fillText(label, x + 94, 170); ctx.textAlign = 'left';
  });
  // crop catalogue: 10 families x 8 kinds, icons clipped inside the paper
  paper(ctx, 44, 190, 700, 302, 16);
  clipped(ctx, 44, 190, 700, 302, 16, () => {
    ctx.fillStyle = PAL.inkBrown; ctx.font = `bold 22px ${SERIF}`;
    ctx.fillText(`${CROPS.length} crops = ${FAMILIES.length} families x 8 kinds`, 68, 222);
    FAMILIES.forEach(([fam, ids], fi) => {
      const fx = 68 + (fi % 2) * 348, fy = 244 + Math.floor(fi / 2) * 42;
      ctx.fillStyle = '#5f3d20'; ctx.font = `bold 15.5px ${SANS}`;
      ctx.fillText(fam, fx, fy);
      ids.forEach((id, i) => {
        drawCrop(ctx, cropById(id), 4, fx + 102 + i * 30, fy + 7, 0.54, fi * 13 + i * 7);
      });
    });
  });
  // frost year chart with festival flags
  paper(ctx, 768, 190, 468, 168, 16);
  clipped(ctx, 768, 190, 468, 168, 16, () => {
    ctx.fillStyle = PAL.inkBrown; ctx.font = `bold 22px ${SERIF}`;
    ctx.fillText('The frost year', 792, 222);
    ctx.fillStyle = '#7a5a38'; ctx.font = `15px ${SANS}`;
    ctx.fillText('Festival flags · white: terraces under frost', 792, 244);
    const depth = [2, 5, 3, 0, 1, 4, 6, 3, 1, 0, 2, 4];
    const cx0 = 812, cy0 = 330, cw = 392, ch = 62;
    ctx.strokeStyle = '#c9b896'; ctx.lineWidth = 1.4;
    for (let i = 0; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(cx0, cy0 - i * ch / 3); ctx.lineTo(cx0 + cw, cy0 - i * ch / 3); ctx.stroke(); }
    ctx.fillStyle = '#7a5a38'; ctx.font = `bold 14px ${SANS}`; ctx.textAlign = 'right';
    for (const [d, lab] of [[5, 'Row 5'], [3, 'Row 3'], [1, 'Row 1']]) ctx.fillText(lab, cx0 - 6, cy0 - d / 6 * ch + 4);
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(74,134,184,.5)';
    ctx.beginPath(); ctx.moveTo(cx0, cy0);
    depth.forEach((d, i) => ctx.lineTo(cx0 + i * cw / 11, cy0 - d / 6 * ch));
    ctx.lineTo(cx0 + cw, cy0); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#4a86b8'; ctx.lineWidth = 3; ctx.beginPath();
    depth.forEach((d, i) => { const x = cx0 + i * cw / 11, y = cy0 - d / 6 * ch; i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); });
    ctx.stroke();
    for (const i of [1, 4, 6, 9, 10]) {
      const x = cx0 + i * cw / 11, y = cy0 - depth[i] / 6 * ch;
      ctx.strokeStyle = PAL.inkBrown; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 24); ctx.stroke();
      ctx.fillStyle = PAL.red; ctx.beginPath();
      ctx.moveTo(x, y - 24); ctx.lineTo(x + 16, y - 19); ctx.lineTo(x, y - 14); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = PAL.inkBrown; ctx.font = `bold 15px ${SANS}`; ctx.textAlign = 'center';
    for (const [i, lab] of [[1, 'Deep Winter'], [4, 'Thaw'], [7, 'High Sun'], [10, 'First Frost']])
      ctx.fillText(lab, cx0 + i * cw / 11, cy0 + 20);
    ctx.textAlign = 'left';
  });
  // six stages strip: one crop through every stage
  paper(ctx, 768, 370, 468, 122, 16);
  clipped(ctx, 768, 370, 468, 122, 16, () => {
    ctx.fillStyle = PAL.inkBrown; ctx.font = `bold 22px ${SERIF}`;
    ctx.fillText('Six stages', 792, 402);
    const pumpkin = cropById('pumpkin');
    STAGES.forEach((label, i) => {
      const x = 812 + i * 72;
      drawCrop(ctx, pumpkin, i, x, 462, 0.78, 17);
      ctx.fillStyle = i === 5 ? PAL.red : PAL.inkBrown; ctx.font = `bold 15px ${SANS}`; ctx.textAlign = 'center';
      ctx.fillText(label, x, 484); ctx.textAlign = 'left';
    });
  });
  // recipes: 7 shelves x 12, shelf columns clipped inside the paper
  paper(ctx, 44, 504, 764, 148, 16);
  clipped(ctx, 44, 504, 764, 148, 16, () => {
    ctx.fillStyle = PAL.inkBrown; ctx.font = `bold 21px ${SERIF}`;
    ctx.fillText(`${RECIPES.length} recipes = ${SHELVES.length} shelves x 12`, 68, 532);
    SHELVES.forEach((shelf, si) => {
      const gx = 62 + si * 106;
      RECIPES.filter(r => r.shelf === shelf).forEach((r, i) => {
        const x = gx + 14 + (i % 4) * 26, y = 556 + Math.floor(i / 4) * 31;
        circ(ctx, x, y - 8, 12.5, 'rgba(201,164,92,.28)');
        drawCrop(ctx, cropById(r.from), 4, x, y + 3, 0.36, si * 12 + i * 11 + 5);
        ell(ctx, x + 9, y - 17, 6.4, 4.8, r.color);
        ell(ctx, x + 7, y - 19, 2.6, 1.8, 'rgba(255,255,255,.65)', -0.5);
      });
      ctx.fillStyle = '#6b4a2a'; ctx.font = `bold 14px ${SANS}`; ctx.textAlign = 'center';
      ctx.fillText(shelf, gx + 50, 644); ctx.textAlign = 'left';
    });
  });
  // threats and counters: icon -> counter icon rows, clipped
  ctx.save(); rr(ctx, 824, 504, 412, 148, 16); ctx.clip(); woodBar(ctx, 824, 504, 412, 148); ctx.restore();
  ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 2.2; rr(ctx, 824, 504, 412, 148, 16); ctx.stroke();
  clipped(ctx, 824, 504, 412, 148, 16, () => {
    ctx.fillStyle = PAL.cream; ctx.font = `bold 21px ${SERIF}`;
    ctx.fillText('Threats and counters', 848, 534);
    const rows = [
      ['snow', 'Frost line', 'plough', 'stone wall · glasshouse'],
      ['storm', 'Storm night', 'basket', 'pick green · cable cart'],
      ['sun', 'Thin soil', 'seed', 'frost mulch · beehives'],
      ['cloud', 'Pests', 'water', 'nettle spray · hens'],
    ];
    rows.forEach(([icon, threat, tool, counter], i) => {
      const y = 562 + i * 24;
      weatherIcon(ctx, icon, 862, y - 6); // 24px grid
      ctx.fillStyle = '#f2b8a0'; ctx.font = `bold 16.5px ${SANS}`;
      ctx.fillText(threat, 886, y);
      ctx.fillStyle = PAL.cream; ctx.font = `bold 16px ${SANS}`;
      ctx.fillText('→', 982, y);
      drawToolIconRich(ctx, tool, 1018, y - 5, ICON.tool / 40); // 32px grid
      ctx.font = `bold 16px ${SANS}`;
      ctx.fillText(counter, 1042, y);
    });
  });
}

// ---------- Frame 2: livestock yard + sell-or-cure decision ----------
// The yard earns while terraces sleep: geese lay, goats browse the steep
// bank, pigs clear spoiled rows, hives sweeten sunny days, trout fatten
// in the meltwater pond. Every label carries function and numbers, and
// the banner prices the decision from computeYardDecision state.
function yardGoose(ctx, x, y, s, flip = 1) {
  ell(ctx, x, y, 34 * s, 20 * s, '#fdfaf2');
  ell(ctx, x - 6 * s * flip, y - 6 * s, 22 * s, 12 * s, '#efe6d4');
  ctx.strokeStyle = '#fdfaf2'; ctx.lineWidth = 11 * s; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x + 24 * s * flip, y - 8 * s);
  ctx.quadraticCurveTo(x + 40 * s * flip, y - 34 * s, x + 34 * s * flip, y - 52 * s); ctx.stroke();
  circ(ctx, x + 36 * s * flip, y - 54 * s, 10 * s, '#fdfaf2');
  ctx.fillStyle = '#e8842c'; ctx.beginPath();
  ctx.moveTo(x + 44 * s * flip, y - 56 * s); ctx.lineTo(x + 60 * s * flip, y - 50 * s);
  ctx.lineTo(x + 44 * s * flip, y - 46 * s); ctx.closePath(); ctx.fill();
  circ(ctx, x + 38 * s * flip, y - 57 * s, 2.2 * s, '#3a2c20');
  ctx.strokeStyle = '#e8842c'; ctx.lineWidth = 3.4 * s;
  for (const dx of [-10, 10]) {
    ctx.beginPath(); ctx.moveTo(x + dx * s, y + 16 * s); ctx.lineTo(x + dx * s, y + 30 * s); ctx.stroke();
  }
}
function yardGoat(ctx, x, y, s, coat) {
  ell(ctx, x, y, 40 * s, 24 * s, coat);
  ell(ctx, x - 8 * s, y - 8 * s, 26 * s, 15 * s, 'rgba(255,250,238,.38)');
  ctx.strokeStyle = coat; ctx.lineWidth = 9 * s; ctx.lineCap = 'round';
  for (const dx of [-26, -12, 18, 30]) {
    ctx.beginPath(); ctx.moveTo(x + dx * s, y + 16 * s); ctx.lineTo(x + dx * s, y + 44 * s); ctx.stroke();
  }
  ell(ctx, x + 48 * s, y - 22 * s, 17 * s, 13 * s, coat, -0.4);
  ctx.strokeStyle = '#8a6a44'; ctx.lineWidth = 4.4 * s;
  ctx.beginPath(); ctx.arc(x + 40 * s, y - 38 * s, 13 * s, 2.6, 5.4); ctx.stroke();
  ctx.beginPath(); ctx.arc(x + 52 * s, y - 40 * s, 11 * s, 2.8, 5.6); ctx.stroke();
  circ(ctx, x + 54 * s, y - 26 * s, 2.4 * s, '#3a2c20');
  ctx.fillStyle = shade(coat, -14); ctx.beginPath();
  ctx.moveTo(x + 52 * s, y - 12 * s); ctx.lineTo(x + 58 * s, y + 6 * s); ctx.lineTo(x + 44 * s, y - 10 * s);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = coat; ctx.lineWidth = 6 * s;
  ctx.beginPath(); ctx.moveTo(x - 38 * s, y - 10 * s); ctx.lineTo(x - 50 * s, y - 28 * s); ctx.stroke();
}
function yardPig(ctx, x, y, s) {
  ell(ctx, x, y, 46 * s, 28 * s, '#e8a8a8');
  ell(ctx, x - 10 * s, y - 10 * s, 30 * s, 17 * s, '#f2bcbc');
  circ(ctx, x + 44 * s, y - 6 * s, 19 * s, '#eeb0b0');
  ell(ctx, x + 60 * s, y - 2 * s, 9 * s, 12 * s, '#d98a9a');
  circ(ctx, x + 57 * s, y - 5 * s, 2 * s, '#a85a6e'); circ(ctx, x + 63 * s, y - 5 * s, 2 * s, '#a85a6e');
  circ(ctx, x + 48 * s, y - 14 * s, 2.6 * s, '#3a2c20');
  ctx.fillStyle = '#d98a9a'; ctx.beginPath();
  ctx.moveTo(x + 30 * s, y - 24 * s); ctx.lineTo(x + 40 * s, y - 38 * s); ctx.lineTo(x + 44 * s, y - 20 * s);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#d98a9a'; ctx.lineWidth = 8 * s; ctx.lineCap = 'round';
  for (const dx of [-28, 24]) {
    ctx.beginPath(); ctx.moveTo(x + dx * s, y + 20 * s); ctx.lineTo(x + dx * s, y + 42 * s); ctx.stroke();
  }
  ctx.strokeStyle = '#d98a9a'; ctx.lineWidth = 3.6 * s;
  ctx.beginPath(); ctx.arc(x - 52 * s, y - 14 * s, 8 * s, 0, 5.2); ctx.stroke();
}
function yardHive(ctx, x, y, s) {
  for (let i = 0; i < 4; i++) {
    const wdt = (44 - i * 5) * s;
    ctx.fillStyle = i % 2 ? '#e8b96a' : '#f2cd8a';
    rr(ctx, x - wdt / 2, y - i * 15 * s, wdt, 15 * s, 6 * s); ctx.fill();
    ctx.strokeStyle = 'rgba(138,90,40,.5)'; ctx.lineWidth = 1.6; rr(ctx, x - wdt / 2, y - i * 15 * s, wdt, 15 * s, 6 * s); ctx.stroke();
  }
  ell(ctx, x, y + 16 * s, 7 * s, 4.4 * s, '#5a3a20');
  for (let i = 0; i < 5; i++) {
    const bx = x + Math.sin(i * 2.4) * 34 * s, by = y - 30 * s - (i % 3) * 13 * s;
    ell(ctx, bx, by, 5.4 * s, 4 * s, '#f2b01e');
    ell(ctx, bx - 2 * s, by - 4 * s, 4.4 * s, 2.4 * s, 'rgba(255,255,255,.8)', -0.6);
  }
}
function yardBarn(ctx, x, y, wdt, hgt, roof, wall) {
  ctx.fillStyle = wall; ctx.fillRect(x, y, wdt, hgt);
  ctx.strokeStyle = 'rgba(90,58,32,.4)'; ctx.lineWidth = 2;
  for (let i = 1; i < 5; i++) { ctx.beginPath(); ctx.moveTo(x, y + i * hgt / 5); ctx.lineTo(x + wdt, y + i * hgt / 5); ctx.stroke(); }
  const peak = Math.min(52, hgt * 0.42);
  ctx.fillStyle = roof; ctx.beginPath();
  ctx.moveTo(x - 14, y + 4); ctx.lineTo(x + wdt / 2, y - peak); ctx.lineTo(x + wdt + 14, y + 4);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.beginPath();
  ctx.moveTo(x + wdt / 2 - 26, y - peak + 16); ctx.lineTo(x + wdt / 2, y - peak);
  ctx.lineTo(x + wdt / 2 + 26, y - peak + 16); ctx.closePath(); ctx.fill();
}
function yardFence(ctx, x, y, wdt) {
  ctx.strokeStyle = '#8a6a44'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (const dy of [0, 22]) { ctx.beginPath(); ctx.moveTo(x, y + dy); ctx.lineTo(x + wdt, y + dy); ctx.stroke(); }
  for (let i = 0; i <= 6; i++) {
    ctx.fillStyle = '#7a5a38'; ctx.fillRect(x + i * wdt / 6 - 4, y - 12, 8, 48);
  }
}
export function drawYard(ctx, w) {
  const d = computeYardDecision(w);
  const L = w.livestock;
  // cream sky, green hill band, warm yard earth
  const sky = ctx.createLinearGradient(0, TOP_H + BANNER_H, 0, 400);
  sky.addColorStop(0, '#f7e8c4'); sky.addColorStop(1, '#f2dcb0');
  ctx.fillStyle = sky; ctx.fillRect(0, TOP_H + BANNER_H, W, BOT_Y - TOP_H - BANNER_H);
  ctx.fillStyle = '#8fbf6a'; ctx.beginPath();
  ctx.moveTo(0, 330);
  for (let x = 0; x <= W; x += 80) ctx.quadraticCurveTo(x + 40, 296 + (x / 80 % 2) * 18, x + 80, 330);
  ctx.lineTo(W, 380); ctx.lineTo(0, 380); ctx.closePath(); ctx.fill();
  const earth = ctx.createLinearGradient(0, 360, 0, BOT_Y);
  earth.addColorStop(0, '#dcb98a'); earth.addColorStop(1, '#c9a26e');
  ctx.fillStyle = earth; ctx.fillRect(0, 360, W, BOT_Y - 360);
  for (let i = 0; i < 90; i++)
    ell(ctx, hash(i, 53) * W, 372 + hash(i, 59) * (BOT_Y - 384), 12 + hash(i, 61) * 18, 3.4, i % 2 ? 'rgba(160,120,70,.20)' : 'rgba(255,240,210,.22)');
  // pine sentinels on the hill
  for (const [px, ps] of [[330, 1], [560, 0.8], [820, 0.92], [1050, 0.72]]) {
    ctx.fillStyle = '#6a4a2c'; ctx.fillRect(px - 4, 300, 8, 34);
    for (let t = 0; t < 3; t++) {
      ctx.fillStyle = t % 2 ? '#4a7a44' : '#578a4c'; ctx.beginPath();
      ctx.moveTo(px - (34 - t * 8) * ps, 306 - t * 26 * ps);
      ctx.lineTo(px, 252 - t * 30 * ps); ctx.lineTo(px + (34 - t * 8) * ps, 306 - t * 26 * ps);
      ctx.closePath(); ctx.fill();
    }
  }
  // tall store barn left with ladder and crocks
  yardBarn(ctx, 24, 196, 128, 300, '#c9a45c', '#dcb98a');
  ctx.strokeStyle = '#8a6a44'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(196, 496); ctx.lineTo(152, 250); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(228, 496); ctx.lineTo(184, 250); ctx.stroke();
  ctx.lineWidth = 4.4;
  for (let i = 0; i < 7; i++) {
    const ly = 470 - i * 34;
    ctx.beginPath(); ctx.moveTo(200 - i * 6, ly); ctx.lineTo(232 - i * 6, ly); ctx.stroke();
  }
  for (const cx of [52, 104]) {
    ell(ctx, cx, 566, 24, 28, '#6a4a3a'); ell(ctx, cx, 540, 13, 8, '#4a3226');
    ell(ctx, cx - 8, 556, 6, 12, 'rgba(255,230,200,.35)', -0.4);
  }
  // goose coop + flock + egg basket
  yardBarn(ctx, 252, 392, 150, 104, '#d9a94e', '#e8c98e');
  ctx.fillStyle = '#5a3a20'; rr(ctx, 302, 436, 48, 60, 8); ctx.fill();
  yardFence(ctx, 244, 516, 210);
  yardGoose(ctx, 298, 562, 1.18); yardGoose(ctx, 394, 588, 1.3);
  yardGoose(ctx, 456, 552, 1.1, -1); yardGoose(ctx, 338, 620, 1.02);
  ell(ctx, 238, 624, 34, 16, '#a87a52');
  ctx.strokeStyle = '#8a6a44'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(238, 618, 30, 3.4, 6.1); ctx.stroke();
  for (let i = 0; i < 5; i++) ell(ctx, 218 + i * 11, 612 - (i % 2) * 7, 7.4, 9.4, '#fdfaf2');
  // keeper with basket, drawn at the rival's figure scale
  ctx.save(); ctx.translate(520, 642); ctx.scale(1.3, 1.3); ctx.translate(-520, -642);
  circ(ctx, 520, 520, 17, '#f2c9a0');
  circ(ctx, 514, 518, 2.4, '#3a2c20'); circ(ctx, 527, 518, 2.4, '#3a2c20');
  ell(ctx, 520, 504, 36, 10, '#e8c766'); ell(ctx, 520, 496, 19, 11, '#d9a94e');
  ctx.fillStyle = '#c95a7a'; rr(ctx, 500, 536, 40, 62, 12); ctx.fill();
  ctx.fillStyle = '#4a4a7a'; ctx.fillRect(504, 596, 13, 46); ctx.fillRect(524, 596, 13, 46);
  ell(ctx, 556, 584, 20, 13, '#a87a52');
  for (let i = 0; i < 3; i++) ell(ctx, 546 + i * 10, 574, 6, 7.6, '#fdfaf2');
  ctx.restore();
  // pig sty centre
  yardBarn(ctx, 596, 442, 190, 84, '#d9a94e', '#e0bc84');
  yardFence(ctx, 588, 540, 220);
  yardPig(ctx, 656, 584, 1.24); yardPig(ctx, 756, 602, 1.06);
  ell(ctx, 706, 640, 66, 12, 'rgba(140,100,60,.45)');
  // goat pen right-centre
  yardBarn(ctx, 842, 452, 170, 76, '#c9a45c', '#dcb98a');
  yardFence(ctx, 834, 542, 210);
  yardGoat(ctx, 904, 582, 1.22, '#cbb89a'); yardGoat(ctx, 998, 604, 1.02, '#9a8a76');
  // hives on a shelf above the pig sty roof, clear of the barn
  ctx.fillStyle = '#8a6a44'; ctx.fillRect(618, 428, 180, 9);
  yardHive(ctx, 700, 414, 0.92); yardHive(ctx, 762, 420, 0.8); yardHive(ctx, 646, 422, 0.72);
  // trout pond bottom-right with dock and leaping fish
  const pond = ctx.createLinearGradient(1040, 540, 1280, BOT_Y);
  pond.addColorStop(0, '#5db8b0'); pond.addColorStop(1, '#357a76');
  ctx.fillStyle = pond; ctx.beginPath();
  ctx.moveTo(1052, BOT_Y); ctx.quadraticCurveTo(1040, 576, 1130, 556);
  ctx.lineTo(W, 556); ctx.lineTo(W, BOT_Y); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 2.6;
  for (let i = 0; i < 6; i++) {
    ctx.beginPath(); ctx.arc(1100 + i * 32, 600 + (i % 3) * 18, 13, 0.3, 2.8); ctx.stroke();
  }
  ctx.fillStyle = '#a87a52'; ctx.fillRect(1024, 576, 96, 12);
  for (const dx of [1036, 1096]) ctx.fillStyle = '#8a6a44', ctx.fillRect(dx, 588, 9, 34);
  ell(ctx, 1164, 590, 22, 8, '#c9d8dc', -0.5);
  ctx.fillStyle = '#9ab8bc'; ctx.beginPath();
  ctx.moveTo(1144, 596); ctx.lineTo(1128, 584); ctx.lineTo(1132, 602); ctx.closePath(); ctx.fill();
  circ(ctx, 1178, 586, 2.6, '#3a4a4a');
  // function + number labels, our own words
  pill(ctx, 326, 372, `Geese · ${L.eggs} eggs in the basket`);
  pill(ctx, 326, 404, 'Marta · goose keeper');
  pill(ctx, 700, 372, 'Bees · honey on sunny days');
  pill(ctx, 700, 528, 'Pigs · clear spoiled rows · sold at the fair');
  pill(ctx, 934, 424, `Goats · browse the steep bank · milk daily`);
  pill(ctx, 1136, 528, `Trout · ${L.trout} fattening in the pond`);
  // decision panel: sell now vs cure later, priced from state
  paper(ctx, 916, 104, 348, 196, 14);
  ctx.fillStyle = PAL.red; ctx.font = `bold 21px ${SERIF}`; ctx.textAlign = 'left';
  ctx.fillText(`${d.eggs} eggs in the larder`, 936, 136);
  ctx.fillStyle = '#7a5a38'; ctx.font = `bold 15px ${SANS}`;
  ctx.fillText('Row 1 of 2 · Up and Down choose', 936, 160);
  let oy = 192;
  for (const opt of d.options) {
    ctx.fillStyle = '#4a2c17'; rr(ctx, 936, oy - 21, 30, 30, 7); ctx.fill();
    ctx.fillStyle = PAL.cream; ctx.font = `bold 17px ${SANS}`; ctx.textAlign = 'center';
    ctx.fillText(opt.key, 951, oy); ctx.textAlign = 'left';
    ctx.fillStyle = PAL.inkBrown; ctx.font = `bold 18px ${SANS}`;
    ctx.fillText(opt.label, 978, oy - 2);
    ctx.fillStyle = '#4a7a3a'; ctx.font = `bold 16px ${SANS}`;
    ctx.fillText(opt.detail, 978, oy + 19);
    oy += 50;
  }
  ctx.fillStyle = PAL.inkBrown; ctx.font = `bold 15.5px ${SANS}`;
  ctx.fillText(d.honeyLine, 936, 286);
  headlineBanner(ctx, d.headline);
}
