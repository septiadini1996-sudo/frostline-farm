import { W, H, TOP_H, BANNER_H, BOT_Y, FOOT_Y, PAL, CROPS, TOOLS, FOOTER, cropById } from './config.js';
import { UPGRADES } from './catalog.js';
import { clockText, seasonText, computeDecision, computeYardDecision, computeFair, computeVerdict, rivalGap, ORDERS, MEDALS, RANKS_TOTAL, ranksEarned } from './world.js';
import { drawCrop, drawSky, drawFarmstead, drawTerraces, drawStream, pill } from './render.js';
import { shade, rr, ell, circ, leaf, drawToolIconRich, drawMedal, drawWeatherRich, drawCoin, grad } from './art.js';
function woodBar(ctx, x, y, w, h) {
  const g = grad(ctx, x, y, x, y + h, [[0,'#5f3d20'],[0.5,PAL.barBrown],[1,'#3c2513']]);
  ctx.fillStyle = g; ctx.fillRect(x, y, w, h); ctx.fillStyle = 'rgba(255,230,190,.16)'; ctx.fillRect(x, y, w, 2.4);
}
function paper(ctx, x, y, w, h, r = 16) {
  ctx.fillStyle = 'rgba(43,26,16,.26)'; rr(ctx, x + 5, y + 7, w, h, r); ctx.fill();
  const g = grad(ctx, x, y, x + w * 0.4, y + h, [[0,'#fffaf0'],[0.55,PAL.cream],[1,'#efe0c0']]);
  ctx.fillStyle = g; rr(ctx, x, y, w, h, r); ctx.fill();
  ctx.strokeStyle = PAL.panelEdge; ctx.lineWidth = 2.4; rr(ctx, x, y, w, h, r); ctx.stroke();
  ctx.strokeStyle = 'rgba(201,164,92,.45)'; ctx.lineWidth = 1.4; rr(ctx, x + 5, y + 5, w - 10, h - 10, r - 4); ctx.stroke();
}
const SERIF = 'Georgia,"Times New Roman",serif'; const SANS = '"Trebuchet MS",Verdana,sans-serif';
const num = (n) => n.toLocaleString('en-US'); function fit(ctx, text, maxW, px, font = SERIF) {
  ctx.font = `bold ${px}px ${font}`;
  while (px > 15 && ctx.measureText(text).width > maxW) ctx.font = `bold ${--px}px ${font}`;
  return px;
}
function giantBanner(ctx, line1, line2, note, x, y, wdt) {
  const bh = 154;
  ctx.fillStyle = 'rgba(20,12,8,.38)'; rr(ctx, x + 5, y + 7, wdt, bh, 14); ctx.fill();
  ctx.fillStyle = 'rgba(23,53,46,.92)'; rr(ctx, x, y, wdt, bh, 14); ctx.fill();
  ctx.strokeStyle = PAL.gold; ctx.lineWidth = 3; rr(ctx, x, y, wdt, bh, 14); ctx.stroke();
  ctx.textAlign = 'center'; ctx.fillStyle = '#ffd968';
  fit(ctx, line1, wdt - 28, 58, SANS); ctx.fillText(line1, x + wdt / 2, y + 58);
  fit(ctx, line2, wdt - 28, 50, SANS); ctx.fillText(line2, x + wdt / 2, y + 112);
  ctx.fillStyle = PAL.cream; fit(ctx, note, wdt - 24, 18, SANS); ctx.fillText(note, x + wdt / 2, y + 140); ctx.textAlign = 'left';
}
function walledTerraces(w) {
  let n = 0;
  for (let r = 0; r < 6; r++) if (w.plots.filter(p => p.row === r).every(p => p.walled)) n++;
  return n;
}
function rivalBoard(ctx, w, x, y) {
  const bw = 272, bh = 168;
  ctx.fillStyle = 'rgba(20,12,8,.30)'; rr(ctx, x + 4, y + 6, bw, bh, 12); ctx.fill();
  const g = grad(ctx, x, y, x, y + bh, [[0,'#274d43'],[1,'#17352e']]);
  ctx.fillStyle = g; rr(ctx, x, y, bw, bh, 12); ctx.fill();
  ctx.strokeStyle = PAL.gold; ctx.lineWidth = 2.4; rr(ctx, x, y, bw, bh, 12); ctx.stroke();
  const fairIn = 21 - w.day; ctx.fillStyle = '#ffd968';
  const title = fairIn > 0 ? `LANTERN FAIR IN ${fairIn} DAYS` : 'LANTERN FAIR TONIGHT';
  fit(ctx, title, bw - 24, 16, SANS); ctx.fillText(title, x + 14, y + 24);
  const rows = [...w.board].sort((a, b) => b.score - a.score); rows.forEach((r, i) => {
    const ry = y + 48 + i * 23;
    if (r.you) { ctx.fillStyle = 'rgba(255,217,104,.22)'; rr(ctx, x + 8, ry - 17, bw - 16, 22, 6); ctx.fill(); }
    ctx.fillStyle = r.you ? '#ffd968' : PAL.cream; ctx.font = `bold 16.5px ${SANS}`;
    ctx.fillText(`${i + 1}  ${r.name}`, x + 14, ry);
    ctx.textAlign = 'right'; ctx.fillText(num(r.score), x + bw - 14, ry); ctx.textAlign = 'left';
  }); const gap = rivalGap(w);
  ctx.fillStyle = '#ffb59d'; ctx.font = `bold 15.5px ${SANS}`;
  ctx.fillText(gap ? `${num(gap.gap)} behind ${gap.name.split(' ')[0]}` : `you lead by ${num(w.board.find(r => r.you).score - Math.max(...w.board.filter(r => !r.you).map(r => r.score)))}`, x + 14, y + 142);
  for (let i = 0; i < 7; i++) {
    const cx = x + 164 + i * 14.6, day = w.day + i;
    ctx.fillStyle = day === 21 ? PAL.gold : i === 0 ? '#a9d3f0' : 'rgba(244,233,211,.28)';
    rr(ctx, cx, y + 128, 13, 18, 3); ctx.fill();
    ctx.fillStyle = PAL.inkBrown; ctx.font = `bold 9.5px ${SANS}`; ctx.textAlign = 'center';
    ctx.fillText(day === 21 ? '★' : String(day % 28 || 28), cx + 6.5, y + 141); ctx.textAlign = 'left';
  }
  ctx.fillStyle = 'rgba(244,233,211,.75)'; ctx.font = `bold 11px ${SANS}`;
  ctx.fillText(`DAY ${w.day} OF 28 · FROST T${Math.min(6, w.frostTonight + 1)} TONIGHT`, x + 14, y + 160);
}
function heart(ctx, x, y, s, fill) {
  ctx.fillStyle = fill; ctx.beginPath(); ctx.moveTo(x, y + 8 * s);
  ctx.bezierCurveTo(x - 13 * s, y - 4 * s, x - 7 * s, y - 13 * s, x, y - 5 * s);
  ctx.bezierCurveTo(x + 7 * s, y - 13 * s, x + 13 * s, y - 4 * s, x, y + 8 * s);
  ctx.fill();
}
export const weatherIcon = (ctx, id, x, y, s = 2 / 3) =>
  drawWeatherRich(ctx, id, Math.round(x), Math.round(y), s); function countBadge(ctx, text, x, y) {
  ctx.font = `bold 14px ${SANS}`; ctx.textAlign = 'right';
  ctx.strokeStyle = PAL.outline; ctx.lineWidth = 3; ctx.lineJoin = 'round';
  ctx.strokeText(text, Math.round(x), Math.round(y));
  ctx.fillStyle = '#FFFFFF'; ctx.fillText(text, Math.round(x), Math.round(y));
  ctx.textAlign = 'left';
}
export function drawTopBar(ctx, w) {
  woodBar(ctx, 0, 0, W, TOP_H); heart(ctx, 26, 24, 1.15, '#e88bb0');
  ctx.fillStyle = PAL.cream; ctx.font = `bold 27px ${SERIF}`; ctx.textAlign = 'left';
  ctx.fillText('FROSTLINE', 46, 33); const chip = `Day ${w.day} · ${seasonText(w)} · Year ${w.year}`;
  ctx.font = `bold 17px ${SANS}`; const cw = ctx.measureText(chip).width + 26;
  ctx.fillStyle = PAL.barBrown; rr(ctx, 216, 8, cw, 30, 8); ctx.fill();
  ctx.strokeStyle = '#8a6a44'; ctx.lineWidth = 1.6; rr(ctx, 216, 8, cw, 30, 8); ctx.stroke();
  ctx.fillStyle = PAL.cream; ctx.fillText(chip, 229, 29); let x = 216 + cw + 22;
  ctx.font = `bold 20px ${SANS}`; ctx.fillText(clockText(w), x, 31); x += 74;
  leaf(ctx, x - 4, 30, 15, 6.4, -2.2, '#7fae4c'); ctx.fillStyle = '#3a2412'; rr(ctx, x, 15, 74, 15, 7); ctx.fill();
  const eg = grad(ctx, x, 17, x, 28, [[0,w.energy > 30 ? '#b7dc7e' : '#f2a65e'],[1,w.energy > 30 ? '#6aa84f' : '#d96f1e']]);
  ctx.fillStyle = eg; rr(ctx, x + 2, 17, Math.max(8, 70 * w.energy / 120), 11, 5); ctx.fill();
  ctx.fillStyle = PAL.cream; ctx.fillText(String(w.energy), x + 84, 31); x += 128;
  weatherIcon(ctx, w.weather.id, x + 12, 20); ctx.fillStyle = PAL.cream; ctx.fillText(w.weather.name, x + 34, 31);
  ctx.textAlign = 'right'; ctx.fillStyle = '#ffd968'; ctx.font = `bold 34px ${SANS}`;
  ctx.fillText(`${num(w.crowns)} crowns`, W - 18, 36); ctx.fillStyle = PAL.cream; ctx.font = `bold 17px ${SANS}`;
  ctx.fillText(`TERRACES WALLED ${walledTerraces(w)} of 6 · UPGRADES ${w.ownedUpgrades.length} of ${UPGRADES.length} · ORDERS ${w.ordersFilled} of 144 · MEDALS ${w.medals.length} of ${MEDALS.length}`, W - 18, 62);
  ctx.textAlign = 'left'; ctx.fillStyle = '#f2d8a8'; ctx.font = `bold 15px ${SANS}`;
  ctx.fillText(`Ranks ${ranksEarned(w)} of ${RANKS_TOTAL}`, 46, 62);
}
export function drawStakesBanner(ctx, w) {
  const bg = grad(ctx, 0, TOP_H, 0, TOP_H + BANNER_H, [[0,'#f7e7c2'],[1,'#f3e3bc']]);
  ctx.fillStyle = bg; ctx.fillRect(0, TOP_H, W, BANNER_H);
  const d = w.decision || computeDecision(w);
  if (w.loss) giantBanner(ctx, `FROST TOOK TERRACE ${w.loss.row + 1}`,
    `${w.loss.beds} RIPE BEDS LOST · ${num(w.loss.value)}`,
    `A stone wall would have cost ${w.loss.wall} · wall the high rows first`, 292, 84, 696);
  else if (d) {
    const [pick, wall, mulch] = d.options; giantBanner(ctx, `FROST TAKES TERRACE ${d.row + 1} TONIGHT`,
      `WALL IT FOR ${-wall.value} OR PICK GREEN FOR ${pick.value}`,
      `Z pick green · X stone wall · C ${mulch.detail}`, 292, 84, 696);
  }
  rivalBoard(ctx, w, 14, 84);
}
export function drawDecisionPanel(ctx, w) {
  if (w.loss) return;
  const d = w.decision || computeDecision(w); if (!d) return;
  const x = 1024, y = 296, pw = 244, ph = 204; paper(ctx, x, y, pw, ph, 12);
  ctx.textAlign = 'left'; ctx.fillStyle = PAL.red; ctx.font = `bold 16px ${SERIF}`;
  ctx.fillText(`Terrace ${d.row + 1} freezes tonight`, x + 14, y + 26);
  const names = ['sun', 'cloud', 'rain', 'storm', 'snow']; for (let i = 0; i < 7; i++) {
    const fx = x + 24 + i * 30; weatherIcon(ctx, names[w.forecast[i] % 5], fx, y + 46);
    const fg2 = grad(ctx, fx, y + 62, fx, y + 82, [[0,i === 0 ? '#d8eefb' : '#e4ecdd'],[1,i === 0 ? '#a8cfe8' : '#c4d6bc']]);
    ctx.fillStyle = fg2; rr(ctx, fx - 12, y + 62, 24, 20, 4); ctx.fill();
    ctx.fillStyle = i === 0 ? '#ffffff' : '#eef4e6'; rr(ctx, fx - 12, y + 62, 24, 6 + i * 1.8, 4); ctx.fill();
    if (i === 0) { ctx.fillStyle = PAL.red; rr(ctx, fx - 12, y + 77, 24, 5, 3); ctx.fill(); }
  }
  let oy = y + 108; for (const opt of d.options) {
    const kg = grad(ctx, x + 13, oy - 16, x + 13, oy + 6, [[0,'#6b4426'],[1,'#3c2513']]);
    ctx.fillStyle = kg; rr(ctx, x + 13, oy - 16, 22, 22, 6); ctx.fill();
    ctx.strokeStyle = 'rgba(255,230,190,.4)'; ctx.lineWidth = 1.2; rr(ctx, x + 13, oy - 16, 22, 22, 6); ctx.stroke();
    ctx.fillStyle = PAL.cream; ctx.font = `bold 14px ${SANS}`; ctx.textAlign = 'center';
    ctx.fillText(opt.key, x + 24, oy);
    ctx.textAlign = 'left'; ctx.fillStyle = PAL.inkBrown; fit(ctx, opt.label, pw - 52, 14, SANS);
    ctx.fillText(opt.label, x + 44, oy - 1);
    ctx.fillStyle = opt.key === 'C' ? PAL.red : PAL.profit; fit(ctx, opt.detail, pw - 52, 12.5, SANS);
    ctx.fillText(opt.detail, x + 44, oy + 14); oy += 36;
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
const drawToolIcon = (ctx, id, x, y) => drawToolIconRich(ctx, id, Math.round(x), Math.round(y), 0.8);
export function drawBottomBar(ctx, w) {
  woodBar(ctx, 0, BOT_Y, W, FOOT_Y - BOT_Y); const y = BOT_Y + 32, s = 60;
  ctx.fillStyle = PAL.creamDim; ctx.font = `bold 15px ${SANS}`; ctx.fillText('Tools', 22, BOT_Y + 24);
  TOOLS.forEach((t, i) => {
    const x = 20 + i * (s + 8); slot(ctx, x, y, s, w.tool === t.id);
    drawToolIcon(ctx, t.id, x + s / 2, y + s / 2 + 2); ctx.fillStyle = w.tool === t.id ? PAL.inkBrown : PAL.cream;
    ctx.font = `bold 14px ${SANS}`; ctx.fillText(t.key, x + 7, y + 17);
  });
  const seedList = [...CROPS].sort((a, b) => w.seeds[b.id] - w.seeds[a.id]).slice(0, 6);
  ctx.fillStyle = PAL.creamDim; ctx.font = `bold 15px ${SANS}`;
  ctx.fillText(`Seed pouch · ${cropById(w.selCrop).name}`, 372, BOT_Y + 24);
  seedList.forEach((c, i) => {
    const x = 370 + i * (s + 8); slot(ctx, x, y, s, w.selCrop === c.id);
    drawCrop(ctx, c, 4, Math.round(x + s / 2), y + s - 6, 1); countBadge(ctx, String(w.seeds[c.id]), x + s - 6, y + s - 6);
  });
  const basketList = [...CROPS].sort((a, b) => w.basket[b.id] - w.basket[a.id]).slice(0, 5);
  ctx.fillStyle = PAL.creamDim; ctx.font = `bold 15px ${SANS}`; ctx.fillText('Harvest basket', 762, BOT_Y + 24);
  basketList.forEach((c, i) => {
    const x = 760 + i * (s + 8); slot(ctx, x, y, s, false);
    if (w.basket[c.id] > 0) {
      drawCrop(ctx, c, 4, Math.round(x + s / 2), y + s - 6, 1); countBadge(ctx, String(w.basket[c.id]), x + s - 6, y + s - 6);
    }
  }); const hints = [['N', 'Sleep'], ['B', 'Stall'], ['Tab', 'Almanac']];
  hints.forEach(([k, label], i) => {
    const x = 1096, hy = BOT_Y + 16 + i * 30;
    ctx.fillStyle = '#5b3a1f'; rr(ctx, x, hy, k.length > 1 ? 44 : 30, 24, 6); ctx.fill();
    ctx.strokeStyle = '#8a6a44'; ctx.lineWidth = 1.6; rr(ctx, x, hy, k.length > 1 ? 44 : 30, 24, 6); ctx.stroke();
    ctx.fillStyle = PAL.cream; ctx.font = `bold 14px ${SANS}`; ctx.textAlign = 'center';
    ctx.fillText(k, x + (k.length > 1 ? 22 : 15), hy + 17); ctx.textAlign = 'left';
    ctx.font = `bold 16px ${SANS}`; ctx.fillText(label, x + (k.length > 1 ? 52 : 38), hy + 17);
  });
  const verbs = { plough: 'turns the next furrow', seed: `sows ${cropById(w.selCrop).name}`, water: 'waters the row', scythe: 'cuts ripe rows', basket: 'gathers the harvest' };
  const tool = TOOLS.find(t => t.id === w.tool); if (w.toast) pill(ctx, W / 2, BOT_Y - 26, w.toast);
  else if (!w.noHand) pill(ctx, W / 2, BOT_Y - 24, `IN HAND: ${tool.name.toUpperCase()} · ${verbs[w.tool]}`, '#274d43', '#ffd968');
}
export function drawFooter(ctx) {
  woodBar(ctx, 0, FOOT_Y, W, H - FOOT_Y);
  ctx.fillStyle = PAL.creamDim; ctx.font = `bold 17px ${SANS}`; ctx.textAlign = 'center';
  ctx.fillText(FOOTER, W / 2, FOOT_Y + 23); ctx.textAlign = 'left';
}
function headlineBanner(ctx, text, seal) {
  const y = TOP_H;
  const g = grad(ctx, 0, y, 0, y + BANNER_H, [[0,'#d94a38'],[1,'#b53324']]);
  ctx.fillStyle = g; ctx.fillRect(0, y, W, BANNER_H); ctx.fillStyle = 'rgba(255,230,190,.35)'; ctx.fillRect(0, y, W, 2);
  ctx.fillStyle = '#fff6e0'; ctx.textAlign = 'center'; fit(ctx, text, W - 120, 36);
  ctx.fillText(text, W / 2, y + 31); ctx.textAlign = 'left'; if (seal) {
    circ(ctx, W - 44, y + 20, 17, '#fdf3e3'); ctx.strokeStyle = '#fff6e0'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(W - 44, y + 20, 17, 0, 7); ctx.stroke();
    ctx.fillStyle = PAL.red; ctx.font = `bold 22px ${SERIF}`; ctx.textAlign = 'center';
    ctx.fillText(seal, W - 44, y + 28); ctx.textAlign = 'left';
  }
}
function yardGoose(ctx, x, y, s, flip = 1) {
  ell(ctx, x, y, 34 * s, 20 * s, '#fdfaf2'); ell(ctx, x - 6 * s * flip, y - 6 * s, 22 * s, 12 * s, '#efe6d4');
  ctx.strokeStyle = '#fdfaf2'; ctx.lineWidth = 11 * s; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x + 24 * s * flip, y - 8 * s);
  ctx.quadraticCurveTo(x + 40 * s * flip, y - 34 * s, x + 34 * s * flip, y - 52 * s); ctx.stroke();
  circ(ctx, x + 36 * s * flip, y - 54 * s, 10 * s, '#fdfaf2'); ctx.fillStyle = '#e8842c'; ctx.beginPath();
  ctx.moveTo(x + 44 * s * flip, y - 56 * s); ctx.lineTo(x + 60 * s * flip, y - 50 * s);
  ctx.lineTo(x + 44 * s * flip, y - 46 * s); ctx.closePath(); ctx.fill();
  circ(ctx, x + 38 * s * flip, y - 57 * s, 2.2 * s, '#3a2c20'); ctx.strokeStyle = '#e8842c'; ctx.lineWidth = 3.4 * s;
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
  ell(ctx, x + 48 * s, y - 22 * s, 17 * s, 13 * s, coat, -0.4); ctx.strokeStyle = '#8a6a44'; ctx.lineWidth = 4.4 * s;
  ctx.beginPath(); ctx.arc(x + 40 * s, y - 38 * s, 13 * s, 2.6, 5.4); ctx.stroke();
  ctx.beginPath(); ctx.arc(x + 52 * s, y - 40 * s, 11 * s, 2.8, 5.6); ctx.stroke();
  circ(ctx, x + 54 * s, y - 26 * s, 2.4 * s, '#3a2c20'); ctx.fillStyle = shade(coat, -14); ctx.beginPath();
  ctx.moveTo(x + 52 * s, y - 12 * s); ctx.lineTo(x + 58 * s, y + 6 * s); ctx.lineTo(x + 44 * s, y - 10 * s);
  ctx.closePath(); ctx.fill(); ctx.strokeStyle = coat; ctx.lineWidth = 6 * s;
  ctx.beginPath(); ctx.moveTo(x - 38 * s, y - 10 * s); ctx.lineTo(x - 50 * s, y - 28 * s); ctx.stroke();
}
function yardPig(ctx, x, y, s) {
  ell(ctx, x, y, 46 * s, 28 * s, '#e8a8a8'); ell(ctx, x - 10 * s, y - 10 * s, 30 * s, 17 * s, '#f2bcbc');
  circ(ctx, x + 44 * s, y - 6 * s, 19 * s, '#eeb0b0'); ell(ctx, x + 60 * s, y - 2 * s, 9 * s, 12 * s, '#d98a9a');
  circ(ctx, x + 57 * s, y - 5 * s, 2 * s, '#a85a6e'); circ(ctx, x + 63 * s, y - 5 * s, 2 * s, '#a85a6e');
  circ(ctx, x + 48 * s, y - 14 * s, 2.6 * s, '#3a2c20'); ctx.fillStyle = '#d98a9a'; ctx.beginPath();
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
    const wdt = (44 - i * 5) * s; ctx.fillStyle = i % 2 ? '#e8b96a' : '#f2cd8a';
    rr(ctx, x - wdt / 2, y - i * 15 * s, wdt, 15 * s, 6 * s); ctx.fill();
    ctx.strokeStyle = 'rgba(138,90,40,.5)'; ctx.lineWidth = 1.6; rr(ctx, x - wdt / 2, y - i * 15 * s, wdt, 15 * s, 6 * s); ctx.stroke();
  }
  ell(ctx, x, y + 16 * s, 7 * s, 4.4 * s, '#5a3a20'); for (let i = 0; i < 5; i++) {
    const bx = x + Math.sin(i * 2.4) * 34 * s, by = y - 30 * s - (i % 3) * 13 * s;
    ell(ctx, bx, by, 5.4 * s, 4 * s, '#f2b01e');
    ell(ctx, bx - 2 * s, by - 4 * s, 4.4 * s, 2.4 * s, 'rgba(255,255,255,.8)', -0.6);
  }
}
function yardBarn(ctx, x, y, wdt, hgt, roof, wall) {
  ctx.fillStyle = wall; ctx.fillRect(x, y, wdt, hgt); ctx.strokeStyle = 'rgba(90,58,32,.4)'; ctx.lineWidth = 2;
  for (let i = 1; i < 5; i++) { ctx.beginPath(); ctx.moveTo(x, y + i * hgt / 5); ctx.lineTo(x + wdt, y + i * hgt / 5); ctx.stroke(); }
  const peak = Math.min(52, hgt * 0.42); ctx.fillStyle = roof; ctx.beginPath();
  ctx.moveTo(x - 14, y + 4); ctx.lineTo(x + wdt / 2, y - peak); ctx.lineTo(x + wdt + 14, y + 4);
  ctx.closePath(); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.beginPath();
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
  const d = computeYardDecision(w); const L = w.livestock;
  const sky = grad(ctx, 0, TOP_H, 0, 400, [[0,'#f7e8c4'],[1,'#f2dcb0']]);
  ctx.fillStyle = sky; ctx.fillRect(0, TOP_H, W, BOT_Y - TOP_H);
  ctx.fillStyle = '#8fbf6a'; ctx.beginPath(); ctx.moveTo(0, 330);
  for (let x = 0; x <= W; x += 80) ctx.quadraticCurveTo(x + 40, 296 + (x / 80 % 2) * 18, x + 80, 330);
  ctx.lineTo(W, 380); ctx.lineTo(0, 380); ctx.closePath(); ctx.fill();
  const earth = grad(ctx, 0, 360, 0, BOT_Y, [[0,'#dcb98a'],[1,'#c9a26e']]);
  ctx.fillStyle = earth; ctx.fillRect(0, 360, W, BOT_Y - 360);
  for (const [px, ps] of [[330, 1], [560, 0.8], [820, 0.92], [1050, 0.72]]) {
    ctx.fillStyle = '#6a4a2c'; ctx.fillRect(px - 4, 300, 8, 34); for (let t = 0; t < 3; t++) {
      ctx.fillStyle = t % 2 ? '#4a7a44' : '#578a4c'; ctx.beginPath(); ctx.moveTo(px - (34 - t * 8) * ps, 306 - t * 26 * ps);
      ctx.lineTo(px, 252 - t * 30 * ps); ctx.lineTo(px + (34 - t * 8) * ps, 306 - t * 26 * ps);
      ctx.closePath(); ctx.fill();
    }
  }
  yardBarn(ctx, 24, 196, 128, 300, '#c9a45c', '#dcb98a');
  ctx.strokeStyle = '#8a6a44'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(196, 496); ctx.lineTo(152, 250); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(228, 496); ctx.lineTo(184, 250); ctx.stroke();
  ctx.lineWidth = 4.4; for (let i = 0; i < 7; i++) {
    const ly = 470 - i * 34;
    ctx.beginPath(); ctx.moveTo(200 - i * 6, ly); ctx.lineTo(232 - i * 6, ly); ctx.stroke();
  }
  for (const cx of [52, 104]) {
    ell(ctx, cx, 566, 24, 28, '#6a4a3a'); ell(ctx, cx, 540, 13, 8, '#4a3226');
    ell(ctx, cx - 8, 556, 6, 12, 'rgba(255,230,200,.35)', -0.4);
  }
  yardBarn(ctx, 252, 392, 150, 104, '#d9a94e', '#e8c98e'); ctx.fillStyle = '#5a3a20'; rr(ctx, 302, 436, 48, 60, 8); ctx.fill();
  yardFence(ctx, 244, 516, 210); yardGoose(ctx, 298, 562, 1.18); yardGoose(ctx, 394, 588, 1.3);
  yardGoose(ctx, 456, 552, 1.1, -1); yardGoose(ctx, 338, 620, 1.02); ell(ctx, 238, 624, 34, 16, '#a87a52');
  ctx.strokeStyle = '#8a6a44'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(238, 618, 30, 3.4, 6.1); ctx.stroke();
  for (let i = 0; i < 5; i++) ell(ctx, 218 + i * 11, 612 - (i % 2) * 7, 7.4, 9.4, '#fdfaf2');
  ctx.save(); ctx.translate(520, 642); ctx.scale(1.3, 1.3); ctx.translate(-520, -642);
  circ(ctx, 520, 520, 17, '#f2c9a0');
  circ(ctx, 514, 518, 2.4, '#3a2c20'); circ(ctx, 527, 518, 2.4, '#3a2c20');
  ell(ctx, 520, 504, 36, 10, '#e8c766'); ell(ctx, 520, 496, 19, 11, '#d9a94e');
  ctx.fillStyle = '#c95a7a'; rr(ctx, 500, 536, 40, 62, 12); ctx.fill();
  ctx.fillStyle = '#4a4a7a'; ctx.fillRect(504, 596, 13, 46); ctx.fillRect(524, 596, 13, 46);
  ell(ctx, 556, 584, 20, 13, '#a87a52');
  for (let i = 0; i < 3; i++) ell(ctx, 546 + i * 10, 574, 6, 7.6, '#fdfaf2');
  ctx.restore(); yardBarn(ctx, 596, 442, 190, 84, '#d9a94e', '#e0bc84');
  yardFence(ctx, 588, 540, 220); yardPig(ctx, 656, 584, 1.24); yardPig(ctx, 756, 602, 1.06);
  ell(ctx, 706, 640, 66, 12, 'rgba(140,100,60,.45)'); yardBarn(ctx, 842, 452, 170, 76, '#c9a45c', '#dcb98a');
  yardFence(ctx, 834, 542, 210);
  yardGoat(ctx, 904, 582, 1.22, '#cbb89a'); yardGoat(ctx, 998, 604, 1.02, '#9a8a76');
  ctx.fillStyle = '#8a6a44'; ctx.fillRect(618, 428, 180, 9);
  yardHive(ctx, 700, 414, 0.92); yardHive(ctx, 762, 420, 0.8); yardHive(ctx, 646, 422, 0.72);
  const pond = grad(ctx, 1040, 540, 1280, BOT_Y, [[0,'#5db8b0'],[1,'#357a76']]);
  ctx.fillStyle = pond; ctx.beginPath(); ctx.moveTo(1052, BOT_Y); ctx.quadraticCurveTo(1040, 576, 1130, 556);
  ctx.lineTo(W, 556); ctx.lineTo(W, BOT_Y); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 2.6; for (let i = 0; i < 6; i++) {
    ctx.beginPath(); ctx.arc(1100 + i * 32, 600 + (i % 3) * 18, 13, 0.3, 2.8); ctx.stroke();
  }
  ctx.fillStyle = '#a87a52'; ctx.fillRect(1024, 576, 96, 12);
  for (const dx of [1036, 1096]) ctx.fillStyle = '#8a6a44', ctx.fillRect(dx, 588, 9, 34);
  ell(ctx, 1164, 590, 22, 8, '#c9d8dc', -0.5); ctx.fillStyle = '#9ab8bc'; ctx.beginPath();
  ctx.moveTo(1144, 596); ctx.lineTo(1128, 584); ctx.lineTo(1132, 602); ctx.closePath(); ctx.fill();
  circ(ctx, 1178, 586, 2.6, '#3a4a4a'); pill(ctx, 438, 372, `Geese · ${L.eggs} eggs in the basket`);
  pill(ctx, 386, 404, 'Marta · goose keeper'); pill(ctx, 700, 372, 'Bees · honey on sunny days');
  pill(ctx, 700, 528, 'Pigs · clear spoiled rows · sold at the fair');
  pill(ctx, 920, 500, `Goats · browse the steep bank · milk daily`); pill(ctx, 1136, 528, `Trout · ${L.trout} fattening in the pond`);
  paper(ctx, 1024, 300, 244, 140, 12);
  ctx.fillStyle = PAL.red; ctx.font = `bold 16px ${SERIF}`; ctx.textAlign = 'left';
  ctx.fillText(`${d.eggs} eggs in the larder`, 1038, 326); let oy = 354;
  for (const opt of d.options) {
    ctx.fillStyle = '#4a2c17'; rr(ctx, 1038, oy - 16, 22, 22, 6); ctx.fill();
    ctx.fillStyle = PAL.cream; ctx.font = `bold 14px ${SANS}`; ctx.textAlign = 'center';
    ctx.fillText(opt.key, 1049, oy); ctx.textAlign = 'left'; ctx.fillStyle = PAL.inkBrown;
    fit(ctx, opt.label, 192, 14, SANS); ctx.fillText(opt.label, 1068, oy - 1);
    ctx.fillStyle = '#4a7a3a'; fit(ctx, opt.detail, 192, 12.5, SANS);
    ctx.fillText(opt.detail, 1068, oy + 14); oy += 38;
  }
  paper(ctx, 14, 262, 272, 104, 12); ctx.fillStyle = PAL.inkBrown; ctx.font = `bold 17px ${SERIF}`;
  ctx.fillText('Yard inventory', 30, 288); ctx.font = `bold 15.5px ${SANS}`;
  ctx.fillText(`Geese ${L.geese} · Goats ${L.goats} · Pigs ${L.pigs}`, 30, 314);
  ctx.fillText(`Hives ${L.hives} · Trout ${L.trout} · Eggs ${L.eggs}`, 30, 338);
  ctx.fillStyle = PAL.profit; ctx.fillText(`Honey ${L.honey} jars · milk daily`, 30, 362);
  giantBanner(ctx, `${d.eggs} GOOSE EGGS ${num(d.now)} NOW`,
    `OR SALTED ${num(d.later)} IN ${d.nights} NIGHTS`,
    `Z sell fresh · X salt-cure · ${d.honeyLine}`, 292, 84, 696); rivalBoard(ctx, w, 14, 84);
}
function fairFigure(ctx, x, y, s, coat, hat) {
  ell(ctx, x, y + 2, 30 * s, 7 * s, 'rgba(20,12,30,.35)');
  ctx.fillStyle = coat; rr(ctx, x - 17 * s, y - 74 * s, 34 * s, 76 * s, 13 * s); ctx.fill();
  ctx.strokeStyle = PAL.outline; ctx.lineWidth = 1.5; rr(ctx, x - 17 * s, y - 74 * s, 34 * s, 76 * s, 13 * s); ctx.stroke();
  circ(ctx, x, y - 92 * s, 16 * s, '#f7c489'); ell(ctx, x + 7 * s, y - 86 * s, 7 * s, 5 * s, 'rgba(255,150,70,.45)');
  ell(ctx, x, y - 104 * s, 25 * s, 7 * s, hat); ell(ctx, x, y - 110 * s, 13 * s, 8 * s, hat);
  circ(ctx, x - 5 * s, y - 92 * s, 2 * s, PAL.outline); circ(ctx, x + 6 * s, y - 92 * s, 2 * s, PAL.outline);
}
function fairStall(ctx, x, wdt, awning, sign) {
  const top = 300, counter = 512;
  ctx.fillStyle = 'rgba(20,12,30,.30)'; ell(ctx, x + wdt / 2, counter + 96, wdt / 2, 16, 'rgba(20,12,30,.30)');
  for (const px of [x + 12, x + wdt - 20]) { ctx.fillStyle = '#5a3a20'; ctx.fillRect(px, top + 34, 9, counter - top + 62); }
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = i % 2 ? '#f4e9d3' : awning; ctx.beginPath(); const ax = x + i * wdt / 8;
    ctx.moveTo(ax, top + 38); ctx.lineTo(ax + 7, top); ctx.lineTo(ax + wdt / 8 - 7, top); ctx.lineTo(ax + wdt / 8, top + 38);
    ctx.arc(ax + wdt / 16, top + 38, wdt / 16, 0, Math.PI); ctx.closePath(); ctx.fill();
  }
  ctx.strokeStyle = PAL.outline; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(x, top + 38); ctx.lineTo(x + wdt / 2, top); ctx.lineTo(x + wdt, top + 38); ctx.stroke();
  for (const sy of [386, 438]) { ctx.fillStyle = '#7a4e2d'; ctx.fillRect(x + 16, sy, wdt - 32, 9); }
  ctx.fillStyle = '#8a5a34'; ctx.fillRect(x + 4, counter, wdt - 8, 66);
  ctx.fillStyle = '#6e4525'; for (let i = 0; i < 5; i++) ctx.fillRect(x + 4, counter + 8 + i * 13, wdt - 8, 3);
  ctx.strokeStyle = PAL.outline; ctx.strokeRect(x + 4, counter, wdt - 8, 66);
  ctx.fillStyle = '#f4e9d3'; rr(ctx, x + wdt / 2 - 92, top - 42, 184, 30, 8); ctx.fill();
  ctx.strokeStyle = PAL.panelEdge; ctx.lineWidth = 2; rr(ctx, x + wdt / 2 - 92, top - 42, 184, 30, 8); ctx.stroke();
  ctx.fillStyle = PAL.inkBrown; ctx.font = `bold 17px ${SANS}`; ctx.textAlign = 'center';
  ctx.fillText(sign, x + wdt / 2, top - 21); ctx.textAlign = 'left';
}
function fairJar(ctx, x, y, fill, lid) {
  ctx.fillStyle = fill; rr(ctx, x - 11, y - 30, 22, 30, 6); ctx.fill();
  ctx.strokeStyle = PAL.outline; ctx.lineWidth = 1.5; rr(ctx, x - 11, y - 30, 22, 30, 6); ctx.stroke();
  ctx.fillStyle = lid; ctx.fillRect(x - 12, y - 37, 24, 8); ell(ctx, x - 5, y - 18, 3.4, 8, 'rgba(255,255,255,.45)', -0.3);
}
function fairPrice(ctx, x, y, text, hot) {
  ctx.font = `bold 16px ${SANS}`; const wdt = ctx.measureText(text).width + 20;
  ctx.fillStyle = hot ? PAL.gold : '#f4e9d3'; rr(ctx, x - wdt / 2, y - 15, wdt, 26, 7); ctx.fill();
  ctx.strokeStyle = PAL.outline; ctx.lineWidth = 1.5; rr(ctx, x - wdt / 2, y - 15, wdt, 26, 7); ctx.stroke();
  ctx.fillStyle = PAL.inkBrown; ctx.textAlign = 'center'; ctx.fillText(text, x, y + 4); ctx.textAlign = 'left';
}
export function drawFair(ctx, w) {
  const f = computeFair(w);
  const sky = grad(ctx, 0, TOP_H, 0, 470, [[0,'#0d1738'],[0.5,'#1d2c58'],[0.82,'#4a3560'],[1,'#8a5548']]);
  ctx.fillStyle = sky; ctx.fillRect(0, TOP_H, W, BOT_Y - TOP_H);
  for (let i = 0; i < 90; i++) {
    const sx = (i * 137 + 41) % W, sy = TOP_H + 8 + (i * 53) % 190;
    circ(ctx, sx, sy, i % 5 ? 1.3 : 2.1, i % 3 ? 'rgba(255,246,220,.75)' : 'rgba(190,215,255,.9)');
  }
  circ(ctx, 1172, 132, 26, '#f7ecd2'); circ(ctx, 1160, 124, 22, '#3a3464');
  ctx.fillStyle = '#33264a';
  for (const [hx, hw, hh] of [[-20, 210, 120], [180, 170, 92], [880, 190, 104], [1050, 260, 132]]) {
    ctx.fillRect(hx, 330 - hh, hw, hh + 60);
    ctx.beginPath(); ctx.moveTo(hx - 8, 330 - hh); ctx.lineTo(hx + hw / 2, 268 - hh); ctx.lineTo(hx + hw + 8, 330 - hh); ctx.closePath(); ctx.fill();
    for (let i = 0; i < 6; i++) { ctx.fillStyle = '#f2b01e'; ctx.fillRect(hx + 18 + (i % 3) * (hw / 3.2), 348 - hh + Math.floor(i / 3) * 42, 15, 19); ctx.fillStyle = '#33264a'; }
  }
  const gnd = grad(ctx, 0, 470, 0, BOT_Y, [[0,'#7a5a6e'],[1,'#4a3550']]);
  ctx.fillStyle = gnd; ctx.fillRect(0, 470, W, BOT_Y - 470); if (w.upgrades.glasshouse) {
    ctx.fillStyle = 'rgba(190,225,235,.75)'; rr(ctx, 318, 262, 132, 66, 8); ctx.fill();
    ctx.strokeStyle = '#f4e9d3'; ctx.lineWidth = 3; rr(ctx, 318, 262, 132, 66, 8); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(318, 262); ctx.lineTo(384, 228); ctx.lineTo(450, 262); ctx.closePath();
    ctx.fillStyle = 'rgba(210,240,245,.8)'; ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,190,90,.85)';
    for (let i = 0; i < 4; i++) ctx.fillRect(332 + i * 30, 282, 18, 24);
  }
  for (let i = 0; i < 18; i++) { ctx.fillStyle = ['#a3967f', '#9a8d7d', '#b0a28a'][i % 3]; rr(ctx, 820 + i * 25, 632 - (i % 2) * 12, 23, 13, 3); ctx.fill(); }
  fairStall(ctx, 36, 272, '#c95a7a', 'MARTA VANE');
  for (let i = 0; i < 6; i++) fairJar(ctx, 76 + i * 40, 386, i % 2 ? '#d93a3a' : '#e8a81c', '#8a6a44');
  for (let i = 0; i < 5; i++) fairJar(ctx, 92 + i * 44, 438, '#c63a4a', '#5a3a20');
  fairPrice(ctx, 172, 478, `Jam ${f.martaJam} · undercut!`, false); fairFigure(ctx, 64, 512, 0.92, '#c95a7a', '#e8c766');
  fairStall(ctx, 856, 240, '#4a7a44', 'BERG SISTERS');
  for (let i = 0; i < 6; i++) drawCrop(ctx, cropById(['cabbage', 'kale', 'cauliflower'][i % 3]), 4, 892 + i * 36, 380, 0.62, i * 7);
  for (let i = 0; i < 5; i++) fairJar(ctx, 896 + i * 42, 438, '#7fb24a', '#3f7a35');
  fairPrice(ctx, 976, 478, 'Glasshouse greens 42', false); fairFigure(ctx, 876, 512, 0.9, '#4a7a44', '#f4e9d3');
  fairStall(ctx, 1108, 158, '#e08a4e', 'HENRIK MOSS');
  for (let i = 0; i < 4; i++) fairJar(ctx, 1136 + i * 36, 386, '#c63a2e', '#6a4a2c');
  for (let i = 0; i < 4; i++) circ(ctx, 1136 + i * 36, 424, 13, i % 2 ? '#e8a81c' : '#c63a2e');
  fairPrice(ctx, 1187, 478, 'Orchard fruit 38', false); fairStall(ctx, 348, 472, PAL.red, 'FROSTLINE · OURS');
  for (let i = 0; i < 9; i++) fairJar(ctx, 402 + i * 46, 386, '#c63a4a', '#e0a93a');
  for (let i = 0; i < 7; i++) {
    const vx = 452 + i * 44;
    ctx.fillStyle = '#9a5fb0'; rr(ctx, vx - 8, 408, 16, 30, 5); ctx.fill();
    ctx.strokeStyle = PAL.outline; ctx.lineWidth = 1.5; rr(ctx, vx - 8, 408, 16, 30, 5); ctx.stroke();
    ctx.fillStyle = '#e0a93a'; ctx.fillRect(vx - 9, 401, 18, 8); ell(ctx, vx, 424, 4.4, 7, '#f2b01e');
  }
  for (let i = 0; i < 5; i++) {
    const bx = 470 + i * 58;
    ell(ctx, bx, 500, 24, 11, '#e06a1c'); ell(ctx, bx, 494, 20, 8, '#f28c3a');
    ctx.strokeStyle = PAL.outline; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(bx, 498, 23, 0.15, Math.PI - 0.15); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,246,220,.75)'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(bx - 6, 484); ctx.quadraticCurveTo(bx - 11, 472, bx - 5, 462); ctx.stroke();
  }
  fairFigure(ctx, 792, 512, 1.06, '#3a5a8a', '#e8c766');
  fairPrice(ctx, 448, 478, `Strawberry jam x${f.jam} · ${f.jamPrice}`, false);
  fairPrice(ctx, 722, 478, `Saffron x${f.vials} · ${f.vialPrice} x2`, true);
  fairPrice(ctx, 584, 478, `Soup x${f.soup} · ${f.soupPrice}`, false);
  for (const [y0, sag, n] of [[252, 34, 13], [288, 28, 11]]) {
    ctx.strokeStyle = 'rgba(20,12,30,.65)'; ctx.lineWidth = 2.4; ctx.beginPath();
    for (let i = 0; i <= 40; i++) { const px = i * W / 40, py = y0 + Math.sin(i / 40 * Math.PI) * sag; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
    ctx.stroke(); for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n, lx = t * W, ly = y0 + Math.sin(t * Math.PI) * sag;
      const glow = ctx.createRadialGradient(lx, ly + 18, 2, lx, ly + 18, 34);
      glow.addColorStop(0, 'rgba(255,190,90,.55)'); glow.addColorStop(1, 'rgba(255,190,90,0)');
      ctx.fillStyle = glow; circ(ctx, lx, ly + 18, 34, glow); ell(ctx, lx, ly + 18, 11, 14, i % 3 ? '#f2b01e' : '#e06a4e');
      ctx.strokeStyle = PAL.outline; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.ellipse(lx, ly + 18, 11, 14, 0, 0, 7); ctx.stroke();
      ctx.fillStyle = '#5a3a20'; ctx.fillRect(lx - 5, ly + 1, 10, 5);
    }
  }
  const crowd = [[430, 648, 1.12, '#6a4a7a'], [512, 660, 1.24, '#3f7a35'], [600, 652, 1.16, '#c8432b'],
    [688, 662, 1.28, '#3a5a8a'], [768, 648, 1.1, '#e08a4e'], [196, 646, 1.08, '#7a5a38'], [272, 656, 1.14, '#4d9a94']];
  for (const [bx, by, bs, coat] of crowd) fairFigure(ctx, bx, by, bs, coat, '#3b2a1e');
  for (const [cx, sign] of [[172, 'MARTA VANE'], [584, 'FROSTLINE · OURS'], [976, 'BERG SISTERS'], [1187, 'HENRIK MOSS']]) {
    ctx.fillStyle = '#f4e9d3'; rr(ctx, cx - 92, 258, 184, 30, 8); ctx.fill();
    ctx.strokeStyle = PAL.panelEdge; ctx.lineWidth = 2; rr(ctx, cx - 92, 258, 184, 30, 8); ctx.stroke();
    ctx.fillStyle = PAL.inkBrown; ctx.font = `bold 17px ${SANS}`; ctx.textAlign = 'center';
    ctx.fillText(sign, cx, 279); ctx.textAlign = 'left';
  }
  for (const [gx, gy, gr] of [[172, 430, 190], [584, 420, 320], [976, 430, 180], [1187, 430, 130], [584, 620, 300]]) {
    const warm = ctx.createRadialGradient(gx, gy, 8, gx, gy, gr);
    warm.addColorStop(0, 'rgba(255,166,66,.30)'); warm.addColorStop(1, 'rgba(255,166,66,0)');
    ctx.fillStyle = warm; circ(ctx, gx, gy, gr, warm);
  }
  pill(ctx, 584, 612, 'The crowd is at our stall');
  paper(ctx, 14, 84, 196, 124, 12);
  ctx.fillStyle = PAL.red; fit(ctx, 'Tonight only · price is yours', 172, 15, SERIF);
  ctx.fillText('Tonight only · price is yours', 26, 110);
  let oy = 138; for (const opt of f.options) {
    ctx.fillStyle = '#4a2c17'; rr(ctx, 26, oy - 16, 22, 22, 6); ctx.fill();
    ctx.fillStyle = PAL.cream; ctx.font = `bold 14px ${SANS}`; ctx.textAlign = 'center';
    ctx.fillText(opt.key, 37, oy); ctx.textAlign = 'left';
    ctx.fillStyle = PAL.inkBrown; fit(ctx, opt.label.split(' · ')[0], 140, 13.5, SANS);
    ctx.fillText(opt.label.split(' · ')[0], 56, oy - 1);
    ctx.fillStyle = PAL.profit; fit(ctx, opt.detail, 140, 12.5, SANS); ctx.fillText(opt.detail, 56, oy + 14);
    oy += 38;
  }
  giantBanner(ctx, `MARTA CUTS JAM TO ${f.martaJam}`,
    `MATCH HER AT ${f.martaJam - 4} OR HOLD ${f.jamPrice}?`,
    `Z match: ${num(f.drop)} tonight · X hold: ${num(f.hold)} · saffron x${f.vials} pays double`, 292, 84, 696);
  rivalBoard(ctx, w, 994, 84);
}
export function drawVerdict(ctx,w){const v=computeVerdict(w);const bg=grad(ctx,0,TOP_H,0,BOT_Y,[[0,'#f7e7c2'],[1,'#e9d9ae']]);ctx.fillStyle=bg;ctx.fillRect(0,TOP_H,W,BOT_Y-TOP_H);headlineBanner(ctx,v.headline,v.grade);paper(ctx,24,132,600,500,16);ctx.fillStyle=PAL.inkBrown;fit(ctx,`${num(v.total)} crowns`,552,76);ctx.fillText(`${num(v.total)} crowns`,48,212);ctx.fillStyle='#274d43';rr(ctx,48,232,552,16,8);ctx.fill();ctx.fillStyle=PAL.gold;rr(ctx,48,232,Math.min(552,552*v.total/(v.goal*1.6)),16,8);ctx.fill();ctx.fillStyle=PAL.inkBrown;ctx.font=`bold 19px ${SANS}`;ctx.fillText(`Season goal ${num(v.goal)} crowns · Grade ${v.grade} · ${num(v.lead)} ahead of Marta`,48,278);let ly=322;for(const[label,value]of v.lines){ctx.fillStyle=PAL.inkBrown;ctx.font=`bold 20px ${SANS}`;ctx.fillText(label,48,ly);ctx.fillStyle=PAL.profit;ctx.textAlign='right';ctx.fillText(num(value),600,ly);ctx.textAlign='left';ly+=34;}ctx.strokeStyle='#c9a45c';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(48,ly-18);ctx.lineTo(600,ly-18);ctx.stroke();ctx.fillStyle='#f7e3e0';rr(ctx,48,ly-8,552,54,10);ctx.fill();ctx.strokeStyle=PAL.red;ctx.lineWidth=2;rr(ctx,48,ly-8,552,54,10);ctx.stroke();ctx.fillStyle=PAL.red;ctx.font=`bold 18px ${SERIF}`;ctx.fillText(`The frost took Terrace 2 on night ${w.loss.night}: ${w.loss.beds} ripe beds, ${w.loss.value} crowns.`,64,ly+16);ctx.fillText(`A stone wall would have cost ${w.loss.wall}.`,64,ly+38);ctx.fillStyle=PAL.inkBrown;ctx.font=`bold 20px ${SANS}`;ctx.fillText(`Crops ${w.cropsGrown} of 96 · Medals ${w.medals.length} of ${MEDALS.length} · Orders ${w.ordersFilled} of 144`,48,ly+72);for(let i=0;i<24;i++)drawMedal(ctx,62+i*23,ly+104,i<Math.round(w.medals.length/MEDALS.length*24),0.72);paper(ctx,648,132,608,302,16);ctx.fillStyle=PAL.inkBrown;ctx.font=`bold 24px ${SERIF}`;ctx.fillText('Village board · Frostline is 1st of 10',672,168);v.rows.forEach((r,i)=>{const ry=198+i*23;if(r.you){ctx.fillStyle='rgba(255,217,104,.45)';rr(ctx,664,ry-18,576,23,6);ctx.fill();}ctx.fillStyle=r.you?PAL.red:PAL.inkBrown;ctx.font=`bold 18px ${SANS}`;ctx.fillText(`${i + 1}`,676,ry);ctx.fillText(r.name,712,ry);ctx.fillStyle='rgba(74,44,23,.75)';ctx.font=`bold 16px ${SANS}`;ctx.fillText(r.role,930,ry);ctx.fillStyle=r.you?PAL.red:PAL.inkBrown;ctx.font=`bold 18px ${SANS}`;ctx.textAlign='right';ctx.fillText(num(r.score),1232,ry);ctx.textAlign='left';});paper(ctx,648,450,608,182,16);const cols=['#7fb24a','#c63a4a','#e8a81c','#5a9a4a','#d96f1e','#8a5fb0','#3f7a35','#e05244'];for(let r=0;r<6;r++){const ty=470+r*22;ctx.fillStyle=r===0?'#dceefb':'#8a6a44';rr(ctx,672+r*18,ty,560-r*18,15,4);ctx.fill();for(let c=0;c<13;c++)circ(ctx,692+r*18+c*36,ty+7,5,cols[(r+c)%8]);}ctx.fillStyle=PAL.inkBrown;ctx.font=`bold 17px ${SANS}`;ctx.textAlign='center';ctx.fillText('The six terraces as Year 1 closed · Enter: Year 2',952,622);}