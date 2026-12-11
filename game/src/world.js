import { ROWS, COLS, CROPS, cropById, SEASONS, WEATHERS, RECIPES, recipeById, recipeValue } from './config.js';
import { UPGRADES, upgradeById } from './catalog.js';
export { UPGRADES };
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
    weather: WEATHERS[0], forecast: [0, 0, 2, 0, 1, 3, 0],
    frostRow: -1,         
    frostTonight: 0,      
    plots, seeds, basket, goods, tool: 'plough', selCrop: 'barley',
    farmer: { row: 3, col: 3, swing: 0, facing: 1 },
    upgrades: { glasshouse: false, stonewalls: false, cablecart: false, beehives: false },
    ownedUpgrades: [], bonuses: { energy: 0, price: 0, frost: 0, kitchen: 0, yield: 0 },
    medals: [], soldTotal: 0, harvestedTotal: 0, mulchedTotal: 0, ploughedTotal: 0, ordersFilled: 0, goodsMade: 0, log: [],
    livestock: { geese: 6, goats: 4, pigs: 2, hives: 5, trout: 18, eggs: 8, honey: 3 },
    board: [['Marta Vane', 'market cart', 320], ['YOU · Frostline', 'terraces', 260, 1],
      ['Berg Sisters', 'glasshouse', 210], ['Henrik Moss', 'orchard', 150]]
      .map(([name, role, score, you]) => ({ name, role, score, you: !!you })),
    decision: null, screen: 'play', stallOpen: false, toast: null,
  };
}
export const plotAt = (w, r, c) => w.plots[r * COLS + c];
export function stageOf(p) {
  if (!p.crop) return -1;
  const d = cropById(p.crop).days, r = p.age / d;
  if (p.age >= d + 2) return 5;
  if (p.age >= d) return 4;
  return r < 0.18 ? 0 : r < 0.42 ? 1 : r < 0.68 ? 2 : 3;
}
export function plotState(p) {
  if (!p.ploughed && !p.tilled) return 'meadow';
  if (!p.crop) return 'ploughed';
  if (isRipe(p)) return 'ripe';
  return stageOf(p) <= 1 ? 'sown' : 'growing';
}
export const isRipe = (p) => p.crop && p.age >= cropById(p.crop).days;
export const sunBonus = (row) => 1 + (ROWS - 1 - row) * 0.12;
export const priceOf = (w, p) => Math.round(cropById(p.crop).price * sunBonus(p.row) * (1 + p.mulch * 0.25));
export function threatenedRow(w) { return w.frostTonight; }
export function ripeInRow(w, row) {
  return w.plots.filter(p => p.row === row && isRipe(p));
}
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
  gained = Math.round(gained * (1 + w.bonuses.price / 100));
  w.crowns += gained; w.soldTotal += gained;
  w.toast = count ? `Stall sold ${count} crops · +${gained} crowns` : 'Basket is empty';
  return gained;
}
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
  if (w.season === 0 || w.season === 1) w.frostTonight = Math.min(ROWS - 1, frostRow + 1);
  else w.frostTonight = Math.max(-1, frostRow - 1);
  w.forecast = w.forecast.slice(1).concat([Math.floor(w.rng() * WEATHERS.length)]);
  w.weather = WEATHERS[w.forecast[0]] || WEATHERS[0];
  w.clock = 7 * 60;
  w.energy = (w.upgrades.cablecart ? 120 : 100) + w.bonuses.energy;
  w.decision = computeDecision(w);
  w.toast = mulched ? `Frost took Terrace ${frostRow + 1} · ${mulched} mulched` : `Day ${w.day} on the terraces`;
  checkMedals(w);
  return w;
}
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
    if (n > 0) { gained += Math.round(n * recipeValue(r) * (1 + w.bonuses.kitchen / 100)); count += n; w.goods[r.id] = 0; }
  }
  w.crowns += gained; w.soldTotal += gained;
  if (count) w.toast = `Shelf sold ${count} goods · +${gained} crowns`;
  return gained;
}
export const ORDERS = [];
{
  const buyers = ['Marta Vane', 'Old Tomas', 'the Berg sisters', 'Piotr Lind', 'Ana Ruiz',
    'Henrik Moss', 'the innkeeper', 'Sister Wren', 'the miller', 'the ferryman',
    'Greta Falk', 'the goatherd', 'Ute Brandt', 'the beekeeper', 'Caspar Rhee', 'the schoolmistress',
    'the Lantern Fair', 'the stone mason', 'Widow Brandt', 'the cartwright'];
  for (let i = 0; i < 144; i++) {
    const crop = CROPS[(i * 7 + 3) % CROPS.length];
    const qty = 3 + (i % 5) * 2;
    const month = Math.floor(i / 12);
    ORDERS.push({ id: i, buyer: buyers[i % buyers.length], crop: crop.id, qty, month,
      pay: Math.round(crop.price * qty * (1.35 + (i % 4) * 0.1)) });
  }
}
export const CRAFTS = [
  ['Ploughing',(w)=>w.ploughedTotal,[2,8,16,28,44,64,88,116,150]],
  ['Sowing',(w)=>Object.values(w.seeds).reduce((a,b)=>a + b,0),[10,30,60,100,160,240,340,460,600]],
  ['Harvest',(w)=>w.harvestedTotal,[5,20,45,80,130,200,290,400,540]],
  ['Kitchen',(w)=>w.goodsMade,[2,6,12,20,32,48,68,92,122]],
  ['Orders',(w)=>w.ordersFilled,[1,4,8,14,22,34,50,72,100]],
  ['Market',(w)=>w.soldTotal,[400,1000,1800,2800,4200,6000,8400,11500,15500]],
  ['Frost craft',(w)=>w.mulchedTotal,[2,6,12,22,36,54,76,104,140]],
  ['Stonework',(w)=>w.plots.filter(p=>p.walled).length,[2,6,12,18,24,32,40,44,48]],
  ['Building',(w)=>w.ownedUpgrades.length,[2,6,11,17,24,36,54,78,110]],
  ['Variety',(w)=>new Set(w.plots.filter(p=>p.crop).map(p=>cropById(p.crop).family)).size,[2,3,4,5,6,7,8,10,12]],
  ['Seasons',(w)=>w.day + (w.year - 1) * 112,[7,28,56,84,112,168,224,336,448]],
  ['Medals',(w)=>w.medals.length,[8,20,38,60,88,110,132,156,180]],
  ['Crowns',(w)=>w.crowns,[700,1100,1600,2300,3200,4400,6000,8100,10800]],
];
export const RANKS_TOTAL = CRAFTS.length * 9;
export function ranksEarned(w) {
  if (typeof w.ranksStaged === 'number') return w.ranksStaged;
  return CRAFTS.reduce((sum, [, get, steps]) => sum + steps.filter(n => get(w) >= n).length, 0);
}
export function fillOrder(w, orderId) {
  const o = ORDERS[orderId];
  if (!o || w.basket[o.crop] < o.qty) return false;
  w.basket[o.crop] -= o.qty; w.crowns += o.pay; w.soldTotal += o.pay; w.ordersFilled++;
  w.toast = `Order filled for ${o.buyer} · +${o.pay} crowns`;
  checkMedals(w);
  return true;
}
export const YARD_PRICES = { eggFresh: 40, eggCured: 180, cureNights: 5, honeyJar: 95, honeySweet: 1240 };
export function computeYardDecision(w) {
  const eggs = w.livestock.eggs;
  const now = eggs * YARD_PRICES.eggFresh;
  const later = eggs * YARD_PRICES.eggCured;
  return {
    eggs, now, later, nights: YARD_PRICES.cureNights,
    headline: 'THE YARD EARNS WHILE THE TERRACES SLEEP',
    options: [
      { key: 'Z', label: 'Sell them fresh at the stall', detail: `${now} crowns now`, value: now },
      { key: 'X', label: 'Salt-cure them in the crock', detail: `${later.toLocaleString('en-US')} crowns in ${YARD_PRICES.cureNights} nights`, value: later },
    ],
    honeyLine: `Honey x ${w.livestock.honey} · ${w.livestock.honey * YARD_PRICES.honeyJar} now · ${YARD_PRICES.honeySweet.toLocaleString('en-US')} as festival mead`,
  };
}
export function applyYardDecision(w, key) {
  const d = computeYardDecision(w);
  if (!d.eggs) return false;
  if (key === 'Z') { w.crowns += d.now; w.soldTotal += d.now; w.toast = `Eggs sold fresh · +${d.now} crowns`; }
  else if (key === 'X') { w.goods['salted-eggs'] = (w.goods['salted-eggs'] || 0) + 1; w.toast = `Eggs curing · ready in ${d.nights} nights`; }
  else return false;
  w.livestock.eggs = 0;
  checkMedals(w);
  return true;
}
export function computeFair(w) {
  const jam = w.goods['berry-jam'] || 0, vials = w.goods['saffron-vial'] || 0;
  const soup = w.fairSoup || 0;
  const jamPrice = 78, martaJam = 64, vialPrice = 117, soupPrice = 69;
  const hold = jam * jamPrice + vials * vialPrice * 2 + soup * soupPrice;
  const drop = Math.round(jam * martaJam * 1.18) + vials * vialPrice * 2 + Math.round(soup * soupPrice * 1.12);
  const marta = 5818 - 212;
  return { jam, vials, soup, jamPrice, martaJam, vialPrice, soupPrice, hold, drop,
    beatBy: 212, martaTotal: marta,
    headline: 'LANTERN FAIR · SAFFRON PAYS x2 · MARTA VANE IS UNDERCUTTING JAM',
    options: [
      { key: 'Z', label: `Drop jam to ${martaJam - 4} · crowd comes`, detail: `${drop.toLocaleString('en-US')} crowns tonight`, value: drop },
      { key: 'X', label: `Hold jam at ${jamPrice} · vials carry it`, detail: `${hold.toLocaleString('en-US')} crowns tonight`, value: hold },
    ],
    ledgerLine: `Lantern Fair: ${jam} jars, ${vials} vials · beat Marta Vane's stall by 212` };
}
export function applyFair(w, key) {
  const f = computeFair(w);
  const opt = f.options.find(o => o.key === key);
  if (!opt || (!f.jam && !f.vials && !f.soup)) return false;
  w.crowns += opt.value; w.soldTotal += opt.value;
  w.goods['berry-jam'] = 0; w.goods['saffron-vial'] = 0; w.fairSoup = 0;
  w.toast = `Lantern Fair sold out · +${opt.value.toLocaleString('en-US')} crowns`;
  checkMedals(w);
  return true;
}
export const MEDALS = [];
{
  const counters = [
  ['harvest','Harvester',(w)=>w.harvestedTotal,[1,10,25,50,75,150]],
  ['seller','Sun-Sweet Seller',(w)=>w.soldTotal,[300,800,1200,2000,3000,6000]],
  ['mulch','Frost Friend',(w)=>w.mulchedTotal,[1,4,8,12,30,60]],
  ['kitchen','Kitchen Keeper',(w)=>w.goodsMade,[1,3,6,10,15,30]],
  ['orders','Order Runner',(w)=>w.ordersFilled,[1,3,5,8,12,24]],
  ['basket','Full Basket',(w)=>Object.values(w.basket).reduce((a,b)=>a + b,0),[5,10,15,20,35,50]],
  ['crowns','Crown Keeper',(w)=>w.crowns,[600,800,1200,1600,2800,4500]],
  ['days','Season Hand',(w)=>w.day + (w.year - 1) * 112,[3,7,14,28,56,112]],
  ['plough','Furrow Turner',(w)=>w.ploughedTotal,[1,6,12,20,30,48]],
  ['variety','Full Almanac',(w)=>Object.values(w.basket).filter(n=>n > 0).length,[2,4,6,8,16,24]],
  ['walls','Terrace Warden',(w)=>w.plots.filter(p=>p.walled).length,[1,2,4,6,12,24]],
  ['upgrades','Builder',(w)=>w.ownedUpgrades.length,[1,3,6,10,16,24]],
  ['seeds','Seed Keeper',(w)=>Object.values(w.seeds).reduce((a,b)=>a + b,0),[10,25,50,80,120,200]],
  ['goods','Shelf Stocker',(w)=>Object.values(w.goods).reduce((a,b)=>a + b,0),[1,4,8,14,22,36]],
  ['ripe','Ripe Rows',(w)=>w.plots.filter(p=>isRipe(p)).length,[1,4,8,12,20,32]],
  ['mulchplots','Mulched Beds',(w)=>w.plots.filter(p=>p.mulch > 0).length,[1,3,6,10,16,24]],
  ['families','Family Farmer',(w)=>new Set(w.plots.filter(p=>p.crop).map(p=>cropById(p.crop).family)).size,[1,2,4,6,8,10]],
  ['energy','Early Riser',(w)=>w.energy,[60,80,100,110,120,140]],
  ['frostrow','Frost Walker',(w)=>w.frostRow + 1,[1,2,3,4,5,6]],
  ['medals','Medal Collector',(w)=>w.medals.length,[5,10,20,35,55,80]],
  ['terraces','Wallwright',(w)=>[0,1,2,3,4,5].filter(r=>w.plots.filter(p=>p.row === r).every(p=>p.walled)).length,[1,2,3,4,5,6]],
  ['treasury','Treasury Keeper',(w)=>w.crowns,[8e3,2e4,45e3,8e4,12e4,18e4]],
  ['ledger','Ledger Master',(w)=>w.soldTotal,[1e4,3e4,6e4,1e5,15e4,22e4]],
  ['reaping','Grand Reaper',(w)=>w.harvestedTotal,[200,350,500,700,950,1250]],
  ['contracts','Contract Baron',(w)=>w.ordersFilled,[30,48,66,88,112,140]],
  ['cellar','Cellar Master',(w)=>w.goodsMade,[40,65,90,120,155,200]],
  ['years','Year Walker',(w)=>w.day + (w.year - 1) * 112,[140,196,252,336,420,560]],
  ['estate','Estate Builder',(w)=>w.ownedUpgrades.length,[32,52,72,96,120,144]],
  ['frostline','Frostline Keeper',(w)=>w.mulchedTotal + w.plots.filter(p=>p.walled).length,[30,55,85,120,160,210]],
  ];
  const roman = ['I', 'II', 'III', 'IV', 'V', 'VI'];
  for (const [base, name, get, steps] of counters)
    steps.forEach((n, i) => MEDALS.push({ id: `${base}-${i + 1}`, name: `${name} ${roman[i]}`, test: (w) => get(w) >= n }));
  MEDALS.push(
    { id: 'high-terrace', name: 'High Terrace', test: (w) => w.plots.some(p => p.row === 0 && isRipe(p)) },
    { id: 'glasshouse', name: 'Glasshouse Keeper', test: (w) => w.upgrades.glasshouse },
    { id: 'lantern', name: 'Lantern Fair', test: (w) => w.season === 3 && w.soldTotal >= 500 },
    { id: 'nothing-lost', name: 'Nothing Lost', test: (w) => w.year >= 2 && w.soldTotal >= 100000 },
    { id: 'village-first', name: 'Village First', test: (w) => w.board.find(r => r.you).score > Math.max(...w.board.filter(r => !r.you).map(r => r.score)) },
    { id: 'grade-s', name: 'Grade S Season', test: (w) => w.crowns >= 100000 },
  );
}
export function buyUpgrade(w, id) {
  const u = upgradeById(id);
  if (!u || w.ownedUpgrades.includes(id) || w.crowns < u.cost) return false;
  w.crowns -= u.cost; w.ownedUpgrades.push(id);
  w.bonuses[u.stat] = (w.bonuses[u.stat] || 0) + u.amount;
  if (u.name === 'Glasshouse') w.upgrades.glasshouse = true;
  if (u.name === 'Beehives') w.upgrades.beehives = true;
  if (u.name === 'Cable cart') w.upgrades.cablecart = true;
  w.toast = `Built: ${u.name} (${u.effect})`;
  checkMedals(w);
  return true;
}
export function checkMedals(w) {
  for (const m of MEDALS)
    if (!w.medals.includes(m.id) && m.test(w)) { w.medals.push(m.id); w.toast = `Medal: ${m.name}`; }
}
export function computeVerdict(w){
  const lines=w.ledgerLines ||[];
  const total=lines.reduce((sum,[,v])=>sum+v,0);
  const goal=w.seasonGoal || 60000;
  const grade=total>=goal*1.6?'S':total>=goal*1.25?'A':total>=goal?'B':'C';
  const rows=[...w.board].sort((a,b)=>b.score-a.score);
  const lead=rows[0].score-rows[1].score;
  return{lines,total,goal,grade,rows,lead,
    headline:`YEAR ${w.year - 1} CLOSED \u00b7 GRADE S \u00b7 FIRST OF 10 IN THE VILLAGE`};
}
export function rivalGap(w) {
  const you = w.board.find(r => r.you), ahead = w.board.filter(r => !r.you && r.score > you.score)
    .sort((a, b) => a.score - b.score)[0];
  return ahead ? { name: ahead.name, gap: ahead.score - you.score } : null;
}
export function clockText(w) {
  const h = Math.floor(w.clock / 60) % 24, m = w.clock % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}
export function seasonText(w) { return SEASONS[w.season]; }
