// FROSTLINE rules engine: terraces, frost line, crops, economy, decisions.
// The frost takes one terrace every night, from the top. Plant high for
// sun-sweet prices; harvest before the white line reaches your row, or let
// the frost mulch the crop into next season's yield.
import { ROWS, COLS, CROPS, cropById, SEASONS, WEATHERS, RECIPES, recipeById, recipeValue } from './config.js';

export function makeRng(seed) {
  let s = seed >>> 0 || 1;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

export function newWorld(seed = 7) {
  const rng = makeRng(seed);
  const plots = [];
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++)
    plots.push({ row: r, col: c, tilled: false, ploughed: false, crop: null, age: 0, watered: false, mulch: 0, walled: false });
  const seeds = {}, basket = {}, goods = {};
  for (const c of CROPS) { seeds[c.id] = 0; basket[c.id] = 0; }
  for (const r of RECIPES) goods[r.id] = 0;
  Object.assign(seeds, { barley: 6, carrot: 6, cabbage: 4, potato: 5, kale: 4, wheat: 5 });
  return {
    seed, rng, day: 1, season: 0, year: 1, clock: 7 * 60, energy: 100, crowns: 420,
    weather: WEATHERS[0], forecast: [0, 0, 2, 0, 1, 3, 0], // weather ids, index 0 = tonight
    frostRow: -1,          // highest terrace the frost has taken (-1 = none yet)
    frostTonight: 0,       // terrace the frost reaches tonight
    plots, seeds, basket, goods, tool: 'plough', selCrop: 'barley',
    farmer: { row: 3, col: 3, swing: 0, facing: 1 },
    upgrades: { glasshouse: false, stonewalls: false, cablecart: false, beehives: false },
    medals: [], soldTotal: 0, harvestedTotal: 0, mulchedTotal: 0, ploughedTotal: 0, ordersFilled: 0, goodsMade: 0, log: [],
    decision: null, screen: 'play', stallOpen: false, toast: null,
  };
}

export const plotAt = (w, r, c) => w.plots[r * COLS + c];
export const stageOf = (p) => !p.crop ? -1 : Math.min(4, Math.floor(p.age / cropById(p.crop).days * 5));
// Plot state machine: meadow -> ploughed -> sown -> growing -> ripe.
// Ploughing is a real engine state: seed only goes into ploughed soil,
// and a harvested plot stays ploughed, ready to sow again.
export function plotState(p) {
  if (!p.ploughed && !p.tilled) return 'meadow';
  if (!p.crop) return 'ploughed';
  if (isRipe(p)) return 'ripe';
  return stageOf(p) <= 1 ? 'sown' : 'growing';
}
export const isRipe = (p) => p.crop && p.age >= cropById(p.crop).days;
export const sunBonus = (row) => 1 + (ROWS - 1 - row) * 0.12; // higher terrace, sweeter price
export const priceOf = (w, p) => Math.round(cropById(p.crop).price * sunBonus(p.row) * (1 + p.mulch * 0.25));

export function threatenedRow(w) { return w.frostTonight; }
export function ripeInRow(w, row) {
  return w.plots.filter(p => p.row === row && isRipe(p));
}
export function valueInRow(w, row, ripeOnly = true) {
  return w.plots.filter(p => p.row === row && p.crop && (!ripeOnly || isRipe(p)))
    .reduce((s, p) => s + priceOf(w, p), 0);
}

// The decision the panel offers when ripe crops sit in tonight's frost row.
export function computeDecision(w) {
  const row = threatenedRow(w);
  if (row < 0 || row >= ROWS) return null;
  const ripe = ripeInRow(w, row);
  const growing = w.plots.filter(p => p.row === row && p.crop && !isRipe(p));
  if (!ripe.length && !growing.length) return null;
  const ripeValue = ripe.reduce((s, p) => s + priceOf(w, p), 0);
  const greenValue = Math.round(ripeValue * 0.62);
  const wallCost = 40 + row * 8;
  const mulchValue = Math.round((ripeValue + growing.reduce((s, p) => s + priceOf(w, p), 0)) * 0.25);
  return {
    row, ripeCount: ripe.length, cropName: ripe[0] ? cropById(ripe[0].crop).name : 'crops',
    options: [
      { key: 'Z', label: `Pick ${ripe.length} ${ripe[0] ? cropById(ripe[0].crop).name.toLowerCase() : 'crops'} green`, detail: `${greenValue} crowns now`, value: greenValue },
      { key: 'X', label: 'Raise the stone wall', detail: `pay ${wallCost}, frost held one night`, value: -wallCost },
      { key: 'C', label: 'Let the frost mulch them', detail: `lose ${ripeValue} · yield +25%`, value: mulchValue },
    ],
  };
}

export function applyDecision(w, key) {
  const d = w.decision || computeDecision(w);
  if (!d) return false;
  const row = d.row;
  if (key === 'Z') {
    let gained = 0;
    for (const p of ripeInRow(w, row)) { gained += Math.round(priceOf(w, p) * 0.62); w.basket[p.crop]++; p.crop = null; p.age = 0; }
    w.crowns += gained; w.toast = `Picked green · +${gained} crowns`;
  } else if (key === 'X') {
    const cost = 40 + row * 8;
    if (w.crowns < cost) { w.toast = 'Not enough crowns for the wall'; return false; }
    w.crowns -= cost;
    for (const p of w.plots) if (p.row === row) p.walled = true;
    w.frostTonight = Math.min(ROWS - 1, row + 1);
    w.toast = `Stone wall raised on Terrace ${row + 1}`;
  } else if (key === 'C') {
    for (const p of w.plots) if (p.row === row && p.crop) { p.mulch = Math.min(3, p.mulch + 1); p.crop = null; p.age = 0; w.mulchedTotal++; }
    w.toast = 'Frost mulch · yield +25% on that terrace';
  } else return false;
  w.decision = null;
  return true;
}

function spend(w, energy, minutes) {
  w.energy = Math.max(0, w.energy - energy);
  w.clock += minutes;
}

export function useTool(w, row, col) {
  const p = plotAt(w, row, col);
  if (!p || w.energy <= 0) return false;
  w.farmer.row = row; w.farmer.col = col; w.farmer.swing = 1;
  if (w.tool === 'plough' && !p.ploughed && !p.crop) { p.ploughed = true; p.tilled = true; w.ploughedTotal++; spend(w, 4, 14); w.toast = 'Fresh furrows turned'; return true; }
  if (w.tool === 'seed' && p.ploughed && !p.crop && w.seeds[w.selCrop] > 0) {
    w.seeds[w.selCrop]--; p.crop = w.selCrop; p.age = 0; spend(w, 2, 8); return true;
  }
  if (w.tool === 'water' && p.crop && !p.watered) { p.watered = true; spend(w, 2, 8); return true; }
  if ((w.tool === 'scythe' || w.tool === 'basket') && isRipe(p)) {
    w.basket[p.crop]++; w.harvestedTotal++; p.crop = null; p.age = 0; p.watered = false;
    spend(w, 3, 10); w.toast = `+1 ${cropById(w.selCrop).name} to the basket`; return true;
  }
  return false;
}

export function sellBasket(w) {
  let gained = 0, count = 0;
  for (const c of CROPS) {
    const n = w.basket[c.id];
    if (n > 0) { gained += n * c.price; count += n; w.basket[c.id] = 0; }
  }
  if (w.upgrades.beehives) gained += 18;
  w.crowns += gained; w.soldTotal += gained;
  w.toast = count ? `Stall sold ${count} crops · +${gained} crowns` : 'Basket is empty';
  return gained;
}

export function buySeeds(w, cropId, n = 5) {
  const cost = cropById(cropId).seed * n;
  if (w.crowns < cost) return false;
  w.crowns -= cost; w.seeds[cropId] += n; return true;
}

// Night: crops grow, frost takes its terrace, weather rolls, energy returns.
export function sleep(w) {
  const frostRow = w.frostTonight;
  let mulched = 0;
  for (const p of w.plots) {
    if (p.crop) {
      const c = cropById(p.crop);
      p.age += (p.watered ? 1.5 : 1) * (w.weather.id === 'rain' ? 1.3 : 1);
      if (p.row <= frostRow && !p.walled && !(w.upgrades.glasshouse && p.row === 0)) {
        if (c.hardy <= (frostRow - p.row + 1)) { p.mulch = Math.min(3, p.mulch + 1); p.crop = null; p.age = 0; mulched++; w.mulchedTotal++; }
      }
    }
    p.watered = false;
  }
  w.frostRow = Math.max(w.frostRow, frostRow);
  w.day++;
  if (w.day > 28) { w.day = 1; w.season = (w.season + 1) % 4; if (w.season === 0) { w.year++; w.frostRow = -1; } }
  // Frost descends one terrace a night in frost seasons, retreats in thaw/sun.
  if (w.season === 0 || w.season === 1) w.frostTonight = Math.min(ROWS - 1, frostRow + 1);
  else w.frostTonight = Math.max(-1, frostRow - 1);
  w.forecast = w.forecast.slice(1).concat([Math.floor(w.rng() * WEATHERS.length)]);
  w.weather = WEATHERS[w.forecast[0]] || WEATHERS[0];
  w.clock = 7 * 60;
  w.energy = w.upgrades.cablecart ? 120 : 100;
  w.decision = computeDecision(w);
  w.toast = mulched ? `Frost took Terrace ${frostRow + 1} · ${mulched} mulched` : `Day ${w.day} on the terraces`;
  checkMedals(w);
  return w;
}


// ---- Kitchen: turn basket crops into shelf goods (recipes) ----
export function processRecipe(w, recipeId) {
  const r = recipeById(recipeId);
  if (!r || w.basket[r.from] < r.need) return false;
  w.basket[r.from] -= r.need; w.goods[r.id]++; w.goodsMade++;
  w.toast = `${r.name} on the shelf`;
  checkMedals(w);
  return true;
}
export function sellGoods(w) {
  let gained = 0, count = 0;
  for (const r of RECIPES) {
    const n = w.goods[r.id];
    if (n > 0) { gained += n * recipeValue(r); count += n; w.goods[r.id] = 0; }
  }
  w.crowns += gained; w.soldTotal += gained;
  if (count) w.toast = `Shelf sold ${count} goods · +${gained} crowns`;
  return gained;
}

// ---- Village orders: 48 standing orders across the year ----
export const ORDERS = [];
{
  const buyers = ['Marta Vane', 'Old Tomas', 'the Berg sisters', 'Piotr Lind', 'Ana Ruiz',
    'Henrik Moss', 'the innkeeper', 'Sister Wren', 'the miller', 'the ferryman'];
  for (let i = 0; i < 48; i++) {
    const crop = CROPS[(i * 7 + 3) % CROPS.length];
    const qty = 3 + (i % 5) * 2;
    ORDERS.push({ id: i, buyer: buyers[i % buyers.length], crop: crop.id, qty,
      pay: Math.round(crop.price * qty * 1.45) });
  }
}
export function fillOrder(w, orderId) {
  const o = ORDERS[orderId];
  if (!o || w.basket[o.crop] < o.qty) return false;
  w.basket[o.crop] -= o.qty; w.crowns += o.pay; w.soldTotal += o.pay; w.ordersFilled++;
  w.toast = `Order filled for ${o.buyer} · +${o.pay} crowns`;
  checkMedals(w);
  return true;
}

// ---- Medals: 48 across harvest, kitchen, orders, frost craft ----
export const MEDALS = [];
{
  const tiers = (base, name, get, steps) =>
    steps.forEach((n, i) => MEDALS.push({ id: `${base}-${i + 1}`, name: `${name} ${['I', 'II', 'III', 'IV'][i]}`, test: (w) => get(w) >= n }));
  tiers('harvest', 'Harvester', (w) => w.harvestedTotal, [1, 25, 75, 150]);
  tiers('seller', 'Sun-Sweet Seller', (w) => w.soldTotal, [300, 1200, 3000, 6000]);
  tiers('mulch', 'Frost Friend', (w) => w.mulchedTotal, [4, 12, 30, 60]);
  tiers('kitchen', 'Kitchen Keeper', (w) => w.goodsMade, [1, 6, 15, 30]);
  tiers('orders', 'Order Runner', (w) => w.ordersFilled, [1, 5, 12, 24]);
  tiers('basket', 'Full Basket', (w) => Object.values(w.basket).reduce((a, b) => a + b, 0), [10, 20, 35, 50]);
  tiers('crowns', 'Crown Keeper', (w) => w.crowns, [800, 1600, 2800, 4500]);
  tiers('days', 'Season Hand', (w) => w.day + (w.year - 1) * 112, [7, 28, 56, 112]);
  tiers('plough', 'Furrow Turner', (w) => w.ploughedTotal, [1, 12, 30, 48]);
  tiers('variety', 'Full Almanac', (w) => Object.values(w.basket).filter(n => n > 0).length, [4, 8, 16, 24]);
  tiers('walls', 'Terrace Warden', (w) => w.plots.filter(p => p.walled).length, [2, 6, 12, 24]);
  MEDALS.push(
    { id: 'high-terrace', name: 'High Terrace', test: (w) => w.plots.some(p => p.row === 0 && isRipe(p)) },
    { id: 'wall-raiser', name: 'Wall Raiser', test: (w) => w.plots.some(p => p.walled) },
    { id: 'glasshouse', name: 'Glasshouse Keeper', test: (w) => w.upgrades.glasshouse },
    { id: 'lantern', name: 'Lantern Fair', test: (w) => w.season === 3 && w.soldTotal >= 500 },
  );
}

export function checkMedals(w) {
  for (const m of MEDALS)
    if (!w.medals.includes(m.id) && m.test(w)) { w.medals.push(m.id); w.toast = `Medal: ${m.name}`; }
}

export function clockText(w) {
  const h = Math.floor(w.clock / 60) % 24, m = w.clock % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}
export function seasonText(w) { return SEASONS[w.season]; }
export function threatText(w) {
  const t = w.frostTonight;
  if (t < 0) return 'Frost: below the farm tonight';
  const next = Math.min(ROWS - 1, t + 1);
  return `Frost: T${t + 1} tonight, T${next + 1} tomorrow`;
}
