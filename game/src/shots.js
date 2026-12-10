// Deterministic screenshot scenes (?shot=cover|storm|ledger|almanac).
// Each stages a real world state through the rules engine's own fields, so
// every number on screen is engine state, then flags __shotReady.
import { newWorld, plotAt, computeDecision } from './world.js';
import { CROPS } from './config.js';

function plant(w, row, col, crop, age, opts = {}) {
  const p = plotAt(w, row, col);
  p.tilled = true; p.ploughed = true; p.crop = crop; p.age = age;
  if (opts.watered) p.watered = true;
  if (opts.mulch) p.mulch = opts.mulch;
  return p;
}
function tillRow(w, row, cols) { for (const c of cols) { plotAt(w, row, c).tilled = true; plotAt(w, row, c).ploughed = true; } }
function ploughStrip(w, row, cols) { tillRow(w, row, cols); w.ploughedTotal += cols.length; }

function fillFarm(w, plan) {
  for (const [row, items] of Object.entries(plan)) {
    items.forEach(([crop, age], col) => { if (crop) plant(w, +row, col, crop, age); else tillRow(w, +row, [col]); });
  }
}

export function stageCover() {
  const w = newWorld(11);
  w.day = 9; w.season = 0; w.clock = 15 * 60 + 40; w.crowns = 766; w.energy = 59;
  w.ordersFilled = 9; w.ranksStaged = 25;
  w.weather = { id: 'sun', name: 'Sun' };
  w.forecast = [0, 1, 2, 0, 0, 3, 0];
  w.frostRow = 0; w.frostTonight = 1;
  fillFarm(w, {
    0: [['kale', 3], [null], ['thyme', 4], [null], ['kale', 2], [null], ['thyme', 3], [null]],
    1: [['berry', 5], ['berry', 5], ['sunflower', 5], ['berry', 5], ['berry', 4], ['saffron', 6], ['berry', 5], ['sunflower', 4]],
    2: [['cabbage', 4], ['apple', 6], ['pumpkin', 5], ['beet', 3], ['cauliflower', 5], ['plum', 6], ['kale', 3], ['pumpkin', 3]],
    3: [['barley', 3], ['wheat', 2], ['potato', 4], ['oat', 3], [null], ['wheat', 4], ['onion', 4], ['carrot', 1]],
    4: [['wheat', 3], ['spinach', 3], [null], ['cabbage', 3], ['garlic', 5], ['barley', 3], [null], ['chard', 4]],
    5: [[null], [null], [null], [null], ['carrot', 1], ['cabbage', 3], ['pumpkin', 6], ['sunflower', 5]],
  });
  // Terrace 6 tells the whole cycle in one row: freshly ploughed bare
  // furrows, the plough turning the next strip, then sown, growing, ripe.
  ploughStrip(w, 5, [0, 1, 2]);
  plotAt(w, 5, 3).tilled = false; plotAt(w, 5, 3).ploughed = false; // meadow ahead of the share
  w.farmer = { row: 5, col: 3, swing: 0.6, facing: 1 };
  w.tool = 'plough'; w.selCrop = 'berry';
  Object.assign(w.seeds, { barley: 4, carrot: 6, cabbage: 6, potato: 8, kale: 5, wheat: 3 });
  Object.assign(w.basket, { barley: 8, wheat: 4, carrot: 3, cabbage: 1, potato: 1 });
  Object.assign(w.goods, { 'berry-jam': 2, 'wheat-loaf': 1 });
  w.decision = computeDecision(w);
  // Stage labels stand on the earth bank below Terrace 6 (y575), dry
  // land between field and river — never floating over the water.
  w.callouts = [
    { x: 352, y: 372, text: 'Ripe' },
    { x: 760, y: 372, text: 'Tonight the frost reaches Terrace 2' },
    { x: 142, y: 424, text: '+1 Strawberry' },
    { x: 310, y: 575, text: 'Freshly ploughed' },
    { x: 642, y: 575, text: 'Plough turns the next furrow' },
    { x: 922, y: 575, text: 'Sown · growing · ripe' },
  ];
  return w;
}

export function stageStorm() {
  const w = newWorld(23);
  w.day = 12; w.season = 0; w.clock = 17 * 60 + 18; w.crowns = 1860; w.energy = 99;
  w.weather = { id: 'storm', name: 'Storm' };
  w.forecast = [3, 2, 0, 1, 0, 0, 2];
  w.frostRow = 2; w.frostTonight = 3;
  fillFarm(w, {
    0: [[null], ['kale', 3], [null], ['thyme', 2], [null], ['kale', 1], [null], [null]],
    1: [['kale', 2], [null], ['thyme', 4], [null], ['kale', 3], [null], ['beet', 2], [null]],
    2: [[null], ['beet', 3], [null], ['kale', 2], [null], [null], ['thyme', 3], [null]],
    3: [['pumpkin', 6], ['cabbage', 4], ['sunflower', 5], ['pumpkin', 4], ['berry', 5], ['cabbage', 3], ['saffron', 5], ['pumpkin', 6]],
    4: [['barley', 3], ['wheat', 4], ['potato', 3], ['carrot', 3], ['barley', 2], ['wheat', 2], ['potato', 4], ['beet', 3]],
    5: [[null], [null], ['barley', 1], ['kale', 3], [null], ['wheat', 3], ['carrot', 1], ['thyme', 2]],
  });
  ploughStrip(w, 5, [0, 1]);
  w.farmer = { row: 3, col: 5, swing: 0.7, facing: 1 };
  w.tool = 'scythe'; w.selCrop = 'pumpkin';
  Object.assign(w.seeds, { barley: 4, carrot: 6, cabbage: 6, potato: 8, kale: 5, wheat: 3 });
  Object.assign(w.basket, { barley: 11, wheat: 8, carrot: 7, cabbage: 5, potato: 5, pumpkin: 3 });
  w.decision = null;
  w.callouts = [
    { x: 505, y: 426, text: 'Tonight the frost reaches Terrace 4' },
    { x: 505, y: 534, text: 'Saffron pays double at Lantern Fair' },
    { x: 1164, y: 502, text: 'Marta · market cart' },
  ];
  return w;
}

export function stageLedger() {
  const w = stageCover();
  w.day = 28; w.crowns = 2412; w.energy = 84; w.clock = 16 * 60 + 5;
  w.ordersFilled = 17; w.goodsMade = 23; w.ranksStaged = 25;
  w.medals = Array.from({ length: 51 }, (_, i) => `medal-${i}`);
  const lines = [
    { label: 'Orders filled · 17 of 144', amount: 1184 },
    { label: 'Strawberry jam · 14 jars', amount: 1092 },
    { label: 'Saffron vials · 9', amount: 1053 },
    { label: 'Pumpkin soup · 18 bowls', amount: 1244 },
    { label: 'Barley & wheat · 61 sheaves', amount: 732 },
    { label: 'Honey from the beehives', amount: 214 },
  ];
  const total = lines.reduce((s, l) => s + l.amount, 0);
  const board = [
    { name: 'Marta Vane', role: 'market cart', score: 5818 },
    { name: 'You · Frostline', role: 'terraces', score: total, you: true },
    { name: 'Old Tomas', role: 'stone walls', score: 4974 },
    { name: 'The Berg sisters', role: 'glasshouse', score: 4681 },
    { name: 'Piotr Lind', role: 'goats & cheese', score: 4402 },
    { name: 'Ana Ruiz', role: 'saffron beds', score: 4190 },
    { name: 'Henrik Moss', role: 'orchard', score: 3877 },
    { name: 'Sister Wren', role: 'herb garden', score: 3540 },
    { name: 'The miller', role: 'grain loft', score: 3218 },
    { name: 'The ferryman', role: 'river plots', score: 2906 },
  ];
  return {
    world: w,
    ledger: {
      lines, total, rank: 2, board, grade: 'A', goal: 6400, lossAmount: 270,
      goalNote: 'Grade A · 881 more for S',
      loss: ['The frost took 9 strawberry beds on Terrace 2 — 270 crowns lost.',
             'A stone wall would have cost 48. Next season, wall the high rows first.'],
    },
  };
}

export function stageAlmanac() {
  const w = stageCover();
  w.decision = null; w.callouts = [];
  return w;
}

export const SHOTS = { cover: stageCover, storm: stageStorm, ledger: stageLedger, almanac: stageAlmanac };
export { CROPS };
