import { TOOLS, CROPS, ROWS, COLS } from './config.js';
import { useTool, sleep, sellBasket, applyDecision, computeDecision, applyYardDecision, applyFair } from './world.js';
import { plotRect } from './render.js';
export function bindInput(canvas, game) {
  const w = () => game.world;
  canvas.addEventListener('click', (ev) => {
    const r = canvas.getBoundingClientRect();
    const x = (ev.clientX - r.left) * (canvas.width / r.width);
    const y = (ev.clientY - r.top) * (canvas.height / r.height);
    for (let row = 0; row < ROWS; row++) for (let col = 0; col < COLS; col++) {
      const p = plotRect(row, col);
      if (x >= p.x && x <= p.x + p.w && y >= p.y && y <= p.y + p.h) { useTool(w(), row, col); return; }
    }
  });
  window.addEventListener('keydown', (ev) => {
    const world = w();
    const k = ev.key.toLowerCase();
    const tool = TOOLS.find(t => t.key === k);
    if (tool) { world.tool = tool.id; return; }
    if (k === 'arrowup' || k === 'w') world.farmer.row = Math.max(0, world.farmer.row - 1);
    else if (k === 'arrowdown' || k === 's') world.farmer.row = Math.min(ROWS - 1, world.farmer.row + 1);
    else if (k === 'arrowleft' || k === 'a') world.farmer.col = Math.max(0, world.farmer.col - 1);
    else if (k === 'arrowright' || k === 'd') world.farmer.col = Math.min(COLS - 1, world.farmer.col + 1);
    else if (k === ' ' || k === 'enter') { ev.preventDefault(); useTool(world, world.farmer.row, world.farmer.col); }
    else if (k === 'q') { const i = CROPS.findIndex(c => c.id === world.selCrop); world.selCrop = CROPS[(i + 1) % CROPS.length].id; }
    else if (k === 'n') { sleep(world); world.decision = computeDecision(world); }
    else if (k === 'b') sellBasket(world);
    else if (k === 'z' || k === 'x' || k === 'c') {
      if (game.screen === 'yard' && k !== 'c') applyYardDecision(world, k.toUpperCase());
      else if (game.screen === 'fair' && k !== 'c') applyFair(world, k.toUpperCase());
      else applyDecision(world, k.toUpperCase());
    }
    else if (k === 'f') game.screen = game.screen === 'fair' ? 'play' : 'fair';
    else if (k === 'y') game.screen = game.screen === 'yard' ? 'play' : 'yard';
    else if (k === 'tab') { ev.preventDefault(); game.screen = game.screen === 'fair' ? 'play' : 'fair'; }
    else if (k === 'l') game.screen = game.screen === 'ledger' ? 'play' : 'ledger';
  });
}
