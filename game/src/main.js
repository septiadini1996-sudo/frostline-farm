// FROSTLINE entry: render loop, screens (play / ledger / almanac), and the
// deterministic ?shot= scenes the dossier screenshots are taken from.
import { W, H } from './config.js';
import { newWorld, computeDecision } from './world.js';
import { drawSky, drawFarmstead, drawTerraces, drawFarmer, drawStream, drawWeatherFx, pill, drawRightProps } from './render.js';
import { drawTopBar, drawStakesBanner, drawDecisionPanel, drawBottomBar, drawFooter, drawLedger, drawAlmanac, drawYard } from './panels.js';
import { SHOTS, stageLedger } from './shots.js';
import { bindInput } from './input.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d', { alpha: false, willReadFrequently: true });
// v4.0 sharpness system: internal resolution = CSS size x DPR (min 2),
// all drawing in logical 1280x800 units, text rasterised at DPR.
const DPR = Math.max(2, Math.min(3, window.devicePixelRatio || 1));
canvas.width = Math.round(W * DPR);
canvas.height = Math.round(H * DPR);
canvas.style.width = `${W}px`;
canvas.style.height = `${H}px`;
ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
ctx.imageSmoothingEnabled = true;
ctx.imageSmoothingQuality = 'high';
const params = new URLSearchParams(location.search);
const shot = params.get('shot');

const game = { world: newWorld(7), screen: 'play', ledger: null };
if (shot && SHOTS[shot]) {
  const staged = SHOTS[shot]();
  if (shot === 'ledger') { game.world = staged.world; game.ledger = staged.ledger; game.screen = 'ledger'; }
  else { game.world = staged; game.screen = shot === 'almanac' ? 'almanac' : shot === 'yard' ? 'yard' : 'play'; }
} else {
  game.world.decision = computeDecision(game.world);
  bindInput(canvas, game);
}

function drawPlay(w) {
  drawSky(ctx, w);
  drawFarmstead(ctx, w);
  drawTerraces(ctx, w);
  drawRightProps(ctx, w);
  drawFarmer(ctx, w);
  drawStream(ctx, w);
  drawWeatherFx(ctx, w);
  // density rule: at most three floating labels on screen at once
  for (const c of (w.callouts || []).slice(0, 3)) pill(ctx, Math.round(c.x), Math.round(c.y), c.text);
  drawDecisionPanel(ctx, w);
}

function frame() {
  const w = game.world;
  ctx.clearRect(0, 0, W, H);
  if (game.screen === 'ledger') {
    drawSky(ctx, w); drawLedger(ctx, w, game.ledger || stageLedger().ledger);
  } else if (game.screen === 'almanac') {
    drawAlmanac(ctx, w);
  } else if (game.screen === 'yard') {
    drawYard(ctx, w);
  } else {
    drawPlay(w);
  }
  drawTopBar(ctx, w);
  if (game.screen === 'play') drawStakesBanner(ctx, w);
  drawBottomBar(ctx, w);
  drawFooter(ctx);
  if (w.farmer.swing > 0) w.farmer.swing = Math.max(0, w.farmer.swing - 0.04);
  if (!shot) requestAnimationFrame(frame);
}
frame();
window.__shotReady = true;
