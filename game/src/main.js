// FROSTLINE entry: render loop, screens (play / ledger / almanac), and the
// deterministic ?shot= scenes the dossier screenshots are taken from.
import { W, H, sat } from './config.js';
import { newWorld, computeDecision } from './world.js';
import { drawSky, drawFarmstead, drawTerraces, drawFarmer, drawStream, drawWeatherFx, pill, drawRightProps } from './render.js';
import { drawTopBar, drawStakesBanner, drawDecisionPanel, drawBottomBar, drawFooter, drawLedger, drawAlmanac, drawYard } from './panels.js';
import { SHOTS, stageLedger } from './shots.js';
import { bindInput } from './input.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
// v3.8 saturation grade at the paint boundary: every flat colour and
// gradient stop the scenes author is pushed to the rival's vibrancy
// class (richer greens, warmer earth, stronger banner red), creams
// untouched — deterministic, unlike a CSS/canvas filter pass.
for (const prop of ['fillStyle', 'strokeStyle']) {
  const native = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, prop);
  Object.defineProperty(ctx, prop, {
    get: () => native.get.call(ctx),
    set: (v) => native.set.call(ctx, typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v) ? sat(v) : v),
  });
}
const rawGradient = ctx.createLinearGradient.bind(ctx);
ctx.createLinearGradient = (...args) => {
  const grad = rawGradient(...args), rawStop = grad.addColorStop.bind(grad);
  grad.addColorStop = (at, colour) => rawStop(at, /^#[0-9a-f]{6}$/i.test(colour) ? sat(colour) : colour);
  return grad;
};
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
  for (const c of w.callouts || []) pill(ctx, c.x, c.y, c.text);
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
