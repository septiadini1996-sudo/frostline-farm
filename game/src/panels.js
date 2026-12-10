// FROSTLINE chrome: brown status bar, cream stakes banner, decision panel,
// bottom tool/seed/basket bar, footer proof strip, ledger and almanac pages.
import { W, H, TOP_H, BANNER_H, BOT_Y, FOOT_Y, PAL, CROPS, TOOLS, FOOTER, cropById } from './config.js';
import { clockText, seasonText, threatText, computeDecision } from './world.js';
import { drawCrop, drawSky, drawFarmstead, drawTerraces, drawStream, pill } from './render.js';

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
export function weatherIcon(ctx, id, x, y, s = 1) {
  if (id === 'sun') {
    ctx.fillStyle = '#f6c453'; ctx.beginPath(); ctx.arc(x, y, 9 * s, 0, 7); ctx.fill();
    ctx.strokeStyle = '#e8a81c'; ctx.lineWidth = 2.6 * s;
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * Math.PI * 2;
      ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * 12 * s, y + Math.sin(a) * 12 * s);
      ctx.lineTo(x + Math.cos(a) * 16 * s, y + Math.sin(a) * 16 * s); ctx.stroke();
    }
  } else {
    ctx.fillStyle = id === 'storm' ? '#7d7a6e' : '#cfd8dc';
    ctx.beginPath(); ctx.ellipse(x, y, 15 * s, 9 * s, 0, 0, 7);
    ctx.ellipse(x + 10 * s, y + 3 * s, 11 * s, 7 * s, 0, 0, 7); ctx.fill();
    if (id === 'rain' || id === 'storm') {
      ctx.strokeStyle = '#5a9ac6'; ctx.lineWidth = 2.4 * s;
      for (const dx of [-8, 0, 8]) { ctx.beginPath(); ctx.moveTo(x + dx * s, y + 10 * s); ctx.lineTo(x + dx * s - 3 * s, y + 18 * s); ctx.stroke(); }
    }
    if (id === 'storm') { ctx.fillStyle = '#f2b01e'; ctx.beginPath(); ctx.moveTo(x + 2, y + 8); ctx.lineTo(x - 5, y + 20); ctx.lineTo(x + 3, y + 20); ctx.lineTo(x - 2, y + 30); ctx.lineTo(x + 9, y + 16); ctx.lineTo(x + 1, y + 16); ctx.closePath(); ctx.fill(); }
    if (id === 'snow') { ctx.fillStyle = '#fff'; for (const dx of [-8, 0, 8]) { ctx.beginPath(); ctx.arc(x + dx * s, y + 15 * s, 2.6 * s, 0, 7); ctx.fill(); } }
  }
}

export function drawTopBar(ctx, w) {
  ctx.fillStyle = PAL.barBrown; ctx.fillRect(0, 0, W, TOP_H);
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
  ctx.fillStyle = PAL.gold; ctx.beginPath(); ctx.arc(x + 9, 23, 10, 0, 7); ctx.fill();
  ctx.fillStyle = '#8a5a10'; ctx.font = `bold 13px ${SERIF}`; ctx.textAlign = 'center'; ctx.fillText('C', x + 9, 28);
  ctx.textAlign = 'left'; ctx.fillStyle = PAL.cream; ctx.font = `bold 20px ${SANS}`;
  ctx.fillText(`${w.crowns.toLocaleString('en-US')} crowns`, x + 26, 31);
  x += 26 + ctx.measureText(`${w.crowns.toLocaleString('en-US')} crowns`).width + 20;
  // energy bar
  ctx.fillStyle = '#3a2412'; rr(ctx, x, 15, 74, 15, 7); ctx.fill();
  ctx.fillStyle = w.energy > 30 ? '#8fbf4d' : '#e8842c';
  rr(ctx, x + 2, 17, Math.max(8, 70 * w.energy / 120), 11, 5); ctx.fill();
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
  ctx.fillStyle = PAL.cream; ctx.fillRect(0, y, W, BANNER_H);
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
  const x = 916, y = 104, pw = 348, ph = 238;
  ctx.fillStyle = 'rgba(43,26,16,.28)'; rr(ctx, x + 5, y + 7, pw, ph, 14); ctx.fill();
  ctx.fillStyle = PAL.cream; rr(ctx, x, y, pw, ph, 14); ctx.fill();
  ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 2.4; rr(ctx, x, y, pw, ph, 14); ctx.stroke();
  ctx.textAlign = 'left'; ctx.fillStyle = PAL.red; ctx.font = `bold 22px ${SERIF}`;
  ctx.fillText(`Terrace ${d.row + 1} freezes tonight`, x + 20, y + 34);
  // 7-night forecast icons
  const names = ['sun', 'cloud', 'rain', 'storm', 'snow'];
  for (let i = 0; i < 7; i++) {
    const fx = x + 34 + i * 44;
    weatherIcon(ctx, names[w.forecast[i] % 5], fx, y + 62, 0.9);
    ctx.fillStyle = i === 0 ? PAL.frostBlue : '#d8e4da';
    ctx.fillRect(fx - 17, y + 84, 34, 26);
    ctx.fillStyle = i === 0 ? '#fff' : '#b9cdb9';
    ctx.fillRect(fx - 17, y + 84, 34, 7 + i * 2.4);
    if (i === 0) { ctx.fillStyle = PAL.red; ctx.fillRect(fx - 17, y + 104, 34, 6); }
  }
  let oy = y + 146;
  for (const opt of d.options) {
    ctx.fillStyle = PAL.barBrown; rr(ctx, x + 18, oy - 22, 30, 30, 7); ctx.fill();
    ctx.fillStyle = PAL.cream; ctx.font = `bold 18px ${SANS}`; ctx.textAlign = 'center';
    ctx.fillText(opt.key, x + 33, oy);
    ctx.textAlign = 'left'; ctx.fillStyle = PAL.inkBrown; ctx.font = `bold 19px ${SANS}`;
    ctx.fillText(opt.label, x + 60, oy - 2);
    ctx.fillStyle = opt.key === 'C' ? PAL.red : '#4a7a3a'; ctx.font = `bold 16px ${SANS}`;
    ctx.fillText(opt.detail, x + 60, oy + 19);
    oy += 52;
  }
}

function slot(ctx, x, y, s, selected) {
  ctx.fillStyle = selected ? '#f2d8a8' : '#5b3a1f'; rr(ctx, x, y, s, s, 9); ctx.fill();
  ctx.strokeStyle = selected ? PAL.gold : '#8a6a44'; ctx.lineWidth = selected ? 3 : 1.8;
  rr(ctx, x, y, s, s, 9); ctx.stroke();
}
function drawToolIcon(ctx, id, x, y) {
  ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  if (id === 'hoe') {
    ctx.beginPath(); ctx.moveTo(x + 14, y - 16); ctx.lineTo(x - 8, y + 12); ctx.stroke();
    ctx.strokeStyle = '#c8ccd2'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(x - 8, y + 12); ctx.lineTo(x - 20, y + 6); ctx.stroke();
  } else if (id === 'seed') {
    ctx.fillStyle = '#c9a45c'; ctx.beginPath(); ctx.ellipse(x, y + 4, 15, 13, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#8a6a33'; ctx.fillRect(x - 9, y - 14, 18, 7);
    ctx.fillStyle = '#5d9247'; ctx.beginPath(); ctx.ellipse(x, y - 16, 8, 5, -0.5, 0, 7); ctx.fill();
  } else if (id === 'water') {
    ctx.fillStyle = '#4d9a94'; rr(ctx, x - 13, y - 8, 24, 20, 5); ctx.fill();
    ctx.strokeStyle = '#357a76'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(x + 10, y - 4); ctx.lineTo(x + 22, y - 14); ctx.stroke();
    ctx.fillStyle = '#7fc4e8';
    for (const dx of [18, 24]) { ctx.beginPath(); ctx.arc(x + dx, y - 4, 2.6, 0, 7); ctx.fill(); }
  } else if (id === 'scythe') {
    ctx.beginPath(); ctx.moveTo(x - 14, y + 16); ctx.lineTo(x + 8, y - 14); ctx.stroke();
    ctx.strokeStyle = '#c8ccd2'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(x + 2, y - 8, 17, -0.4, 1.9); ctx.stroke();
  } else {
    ctx.fillStyle = '#b5854a'; ctx.beginPath();
    ctx.moveTo(x - 17, y - 6); ctx.lineTo(x + 17, y - 6); ctx.lineTo(x + 12, y + 15); ctx.lineTo(x - 12, y + 15); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(x, y - 6, 13, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = '#d93a3a'; ctx.beginPath(); ctx.arc(x - 6, y - 9, 5, 0, 7); ctx.fill();
    ctx.fillStyle = '#e8c766'; ctx.beginPath(); ctx.arc(x + 6, y - 10, 5, 0, 7); ctx.fill();
  }
  ctx.lineCap = 'butt';
}

export function drawBottomBar(ctx, w) {
  ctx.fillStyle = PAL.barBrown; ctx.fillRect(0, BOT_Y, W, FOOT_Y - BOT_Y);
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
  ctx.fillStyle = '#3a2412'; ctx.fillRect(0, FOOT_Y, W, H - FOOT_Y);
  ctx.fillStyle = PAL.creamDim; ctx.font = `bold 17px ${SANS}`; ctx.textAlign = 'center';
  ctx.fillText(FOOTER, W / 2, FOOT_Y + 23);
  ctx.textAlign = 'left';
}

// ---------- Frame 3: season ledger ----------
export function drawLedger(ctx, w, ledger) {
  ctx.fillStyle = '#efe3c8'; ctx.fillRect(0, TOP_H + BANNER_H, W, BOT_Y - TOP_H - BANNER_H);
  ctx.fillStyle = PAL.inkBrown; ctx.font = `bold 34px ${SERIF}`; ctx.textAlign = 'left';
  ctx.fillText(`${seasonText(w)} ledger · Year ${w.year}`, 44, 140);
  // left panel
  ctx.fillStyle = PAL.cream; rr(ctx, 44, 162, 640, 470, 16); ctx.fill();
  ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 2.4; rr(ctx, 44, 162, 640, 470, 16); ctx.stroke();
  ctx.fillStyle = PAL.inkBrown; ctx.font = `bold 84px ${SERIF}`;
  ctx.fillText(ledger.total.toLocaleString('en-US'), 76, 262);
  ctx.font = `italic 21px ${SERIF}`; ctx.fillStyle = '#7a5a38';
  ctx.fillText('crowns earned this season', 80, 294);
  let y = 330;
  ctx.font = `19px ${SANS}`;
  for (const line of ledger.lines) {
    ctx.fillStyle = PAL.inkBrown; ctx.fillText(line.label, 80, y);
    ctx.fillStyle = '#4a7a3a'; ctx.font = `bold 19px ${SANS}`; ctx.textAlign = 'right';
    ctx.fillText(`+${line.amount.toLocaleString('en-US')}`, 648, y); ctx.textAlign = 'left';
    ctx.font = `19px ${SANS}`; y += 29;
  }
  // loss box
  ctx.fillStyle = '#fdf3e3'; rr(ctx, 76, y + 4, 576, 66, 10); ctx.fill();
  ctx.strokeStyle = PAL.red; ctx.lineWidth = 2.2; rr(ctx, 76, y + 4, 576, 66, 10); ctx.stroke();
  ctx.fillStyle = PAL.red; ctx.font = `bold 18px ${SANS}`;
  ctx.fillText(ledger.loss[0], 94, y + 32);
  ctx.fillStyle = PAL.inkBrown; ctx.font = `17px ${SANS}`;
  ctx.fillText(ledger.loss[1], 94, y + 56);
  // medals
  const my = 596;
  ctx.fillStyle = PAL.inkBrown; ctx.font = `bold 19px ${SANS}`;
  ctx.fillText(`Medals ${w.medals.length} OF 9`, 80, my);
  for (let i = 0; i < 9; i++) {
    const x = 252 + i * 42;
    ctx.fillStyle = i < w.medals.length ? PAL.gold : '#d8cdb2';
    ctx.beginPath(); ctx.arc(x, my - 7, 15, 0, 7); ctx.fill();
    ctx.strokeStyle = i < w.medals.length ? '#b57f10' : '#b8ab8c'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x, my - 7, 15, 0, 7); ctx.stroke();
    ctx.fillStyle = i < w.medals.length ? '#7a5205' : '#a99a7c';
    ctx.font = `bold 15px ${SERIF}`; ctx.textAlign = 'center'; ctx.fillText('★', x, my - 2); ctx.textAlign = 'left';
  }
  ctx.fillStyle = '#7a5a38'; ctx.font = `italic 17px ${SERIF}`;
  ctx.fillText('“Plant high, pick before the white line, mulch what you lose.”', 80, my + 28);
  // right: village board
  ctx.fillStyle = PAL.cream; rr(ctx, 712, 162, 524, 330, 16); ctx.fill();
  ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 2.4; rr(ctx, 712, 162, 524, 330, 16); ctx.stroke();
  ctx.fillStyle = PAL.inkBrown; ctx.font = `bold 23px ${SERIF}`;
  ctx.fillText('VILLAGE BOARD', 740, 198);
  ctx.font = `italic 18px ${SERIF}`; ctx.fillStyle = '#7a5a38';
  ctx.fillText(`You are ${ledger.rank}${ledger.rank === 1 ? 'st' : ledger.rank === 2 ? 'nd' : ledger.rank === 3 ? 'rd' : 'th'} of 7 farms`, 740, 224);
  let by = 252;
  ledger.board.forEach((row, i) => {
    if (row.you) { ctx.fillStyle = '#f2d8a8'; rr(ctx, 728, by - 21, 492, 30, 8); ctx.fill(); }
    ctx.fillStyle = PAL.inkBrown; ctx.font = `bold 17px ${SANS}`;
    ctx.fillText(`${i + 1}. ${row.name}`, 740, by);
    ctx.font = `15px ${SANS}`; ctx.fillStyle = '#7a5a38';
    ctx.fillText(row.role, 952, by);
    ctx.font = `bold 17px ${SANS}`; ctx.fillStyle = PAL.inkBrown; ctx.textAlign = 'right';
    ctx.fillText(row.score.toLocaleString('en-US'), 1204, by); ctx.textAlign = 'left';
    by += 32;
  });
  // farm thumbnail: mini scene
  ctx.save();
  rr(ctx, 712, 508, 524, 124, 14); ctx.clip();
  ctx.translate(712, 508 - 150); ctx.scale(524 / W, 0.34);
  drawSky(ctx, w); drawFarmstead(ctx, w); drawTerraces(ctx, w); drawStream(ctx, w);
  ctx.restore();
  ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 2.4; rr(ctx, 712, 508, 524, 124, 14); ctx.stroke();
  pill(ctx, 974, 646, 'The farm as the season closed · Enter: next season');
}

// ---------- Frame 4: almanac ----------
const FAMILIES = [
  ['Grains', ['barley', 'wheat']], ['Roots', ['potato', 'carrot', 'beet']],
  ['Heads', ['cabbage', 'pumpkin']], ['Fruit', ['berry']],
  ['Flowers', ['saffron', 'sunflower']], ['Greens', ['kale', 'thyme']],
];
export function drawAlmanac(ctx, w) {
  ctx.fillStyle = '#efe3c8'; ctx.fillRect(0, TOP_H + BANNER_H, W, BOT_Y - TOP_H - BANNER_H);
  ctx.fillStyle = PAL.inkBrown; ctx.font = `bold 34px ${SERIF}`;
  ctx.fillText('The Frostline Almanac', 44, 138);
  const stats = [[12, 'crops'], [60, 'growth drawings'], [3, 'animals'], [8, 'upgrades'], [6, 'neighbour farms'], [9, 'medals']];
  stats.forEach(([n, label], i) => {
    const x = 44 + i * 202;
    ctx.fillStyle = PAL.cream; rr(ctx, x, 156, 188, 96, 14); ctx.fill();
    ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 2.2; rr(ctx, x, 156, 188, 96, 14); ctx.stroke();
    ctx.fillStyle = i === 0 ? PAL.red : PAL.inkBrown; ctx.font = `bold 52px ${SERIF}`; ctx.textAlign = 'center';
    ctx.fillText(String(n), x + 94, 212);
    ctx.fillStyle = '#7a5a38'; ctx.font = `bold 16px ${SANS}`;
    ctx.fillText(label, x + 94, 238); ctx.textAlign = 'left';
  });
  // crop catalogue
  ctx.fillStyle = PAL.cream; rr(ctx, 44, 270, 700, 262, 16); ctx.fill();
  ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 2.4; rr(ctx, 44, 270, 700, 262, 16); ctx.stroke();
  ctx.fillStyle = PAL.inkBrown; ctx.font = `bold 21px ${SERIF}`;
  ctx.fillText('The crop catalogue · 6 families, 12 crops, 5 stages each', 68, 302);
  FAMILIES.forEach(([fam, ids], fi) => {
    const fx = 68 + (fi % 3) * 228, fy = 322 + Math.floor(fi / 3) * 104;
    ctx.fillStyle = '#7a5a38'; ctx.font = `bold 15px ${SANS}`;
    ctx.fillText(fam.toUpperCase(), fx, fy);
    ids.forEach((id, i) => {
      const c = cropById(id), cx = fx + 26 + i * 72;
      drawCrop(ctx, c, 4, cx, fy + 58, 0.8);
      ctx.fillStyle = PAL.inkBrown; ctx.font = `bold 13.5px ${SANS}`; ctx.textAlign = 'center';
      ctx.fillText(c.name, cx, fy + 78); ctx.textAlign = 'left';
    });
  });
  // year chart: frost depth by season
  ctx.fillStyle = PAL.cream; rr(ctx, 768, 270, 468, 262, 16); ctx.fill();
  ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 2.4; rr(ctx, 768, 270, 468, 262, 16); ctx.stroke();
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
  // threats and counters
  ctx.fillStyle = PAL.barBrown; rr(ctx, 44, 548, 1192, 100, 16); ctx.fill();
  ctx.fillStyle = PAL.cream; ctx.font = `bold 20px ${SERIF}`;
  ctx.fillText('Threats and their counters', 68, 580);
  const rows = [
    ['Frost line', 'stone wall · glasshouse · hardy kale'],
    ['Storm night', 'pick green · cable cart · lanterns'],
    ['Thin soil', 'frost mulch · thyme rotation · beehives'],
  ];
  rows.forEach(([threat, counter], i) => {
    const x = 68 + i * 398;
    ctx.fillStyle = '#f2b8a0'; ctx.font = `bold 17px ${SANS}`; ctx.fillText(threat, x, 612);
    ctx.fillStyle = PAL.cream; ctx.font = `16px ${SANS}`; ctx.fillText(`→ ${counter}`, x, 636);
  });
}
