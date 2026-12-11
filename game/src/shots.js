import { newWorld, plotAt, computeDecision, priceOf, isRipe, UPGRADES } from './world.js';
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
function progress(w, walled, upgrades, orders, medals) {
  for (let r = 0; r < walled; r++) for (let c = 0; c < 8; c++) plotAt(w, r, c).walled = true;
  w.ownedUpgrades = UPGRADES.slice(0, upgrades).map(u => u.id);
  w.ordersFilled = orders;
  w.medals = Array.from({ length: medals }, (_, i) => `medal-${i}`);
}
export function stageCover() {
  const w = newWorld(11);
  w.day = 9; w.season = 0; w.clock = 15 * 60 + 40; w.crowns = 766; w.energy = 59;
  w.ranksStaged = 41; progress(w, 1, 52, 9, 18);
  w.board[0].score = 2140; w.board[1].score = 1877; w.board[2].score = 1642; w.board[3].score = 1205;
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
  ploughStrip(w, 5, [0, 1, 2]);
  plotAt(w, 5, 3).tilled = false; plotAt(w, 5, 3).ploughed = false;
  w.farmer = { row: 5, col: 3, swing: 0.6, facing: 1 };
  w.tool = 'plough'; w.selCrop = 'berry';
  Object.assign(w.seeds, { barley: 4, carrot: 6, cabbage: 6, potato: 8, kale: 5, wheat: 3 });
  Object.assign(w.basket, { barley: 8, wheat: 4, carrot: 3, cabbage: 1, potato: 1 });
  Object.assign(w.goods, { 'berry-jam': 2, 'wheat-loaf': 1 });
  w.decision = computeDecision(w);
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
export function stageYard() {
  const w = stageCover();
  w.day = 15; w.clock = 15 * 60 + 40; w.crowns = 4795; w.energy = 98;
  progress(w, 3, 68, 17, 31); w.ranksStaged = 58;
  w.weather = { id: 'sun', name: 'Sun' };
  w.decision = null; w.callouts = [];
  w.livestock = { geese: 6, goats: 4, pigs: 2, hives: 5, trout: 18, eggs: 8, honey: 3 };
  w.tool = 'basket'; w.selCrop = 'berry';
  return w;
}
export function stageFair() {
  const w = stageCover();
  w.noHand = true; w.year = 2; w.day = 21; w.clock = 18 * 60 + 40; w.crowns = 124418; w.energy = 72;
  progress(w, 6, 126, 78, 121); w.ranksStaged = 102; w.upgrades.glasshouse = true; w.upgrades.stonewalls = true;
  w.weather = { id: 'sun', name: 'Sun' };
  w.decision = null; w.callouts = [];
  w.board[0].score = 109640; w.board[1].score = 124418; w.board[2].score = 96420; w.board[3].score = 81260;
  Object.assign(w.goods, { 'berry-jam': 14, 'saffron-vial': 9 });
  w.fairSoup = 18; w.goodsMade = 41;
  w.tool = 'basket'; w.selCrop = 'saffron';
  return w;
}
export function stageLoss() {
  const w = stageCover();
  const ripe = w.plots.filter(p => p.row === 1 && isRipe(p));
  w.loss = { row: 1, beds: ripe.length, value: ripe.reduce((sum, p) => sum + priceOf(w, p), 0), wall: 48 };
  w.day = 10; w.clock = 7 * 60 + 20; w.crowns = 912; w.frostRow = 1; w.frostTonight = 2;
  progress(w, 2, 58, 12, 22); w.ranksStaged = 45;
  w.decision = null; w.callouts = [];
  return w;
}
export function stageVerdict(){
  const w=stageCover();
  w.noHand=true;w.year=2;w.day=1;w.season=0;w.clock=6*60;
  w.crowns=112640;w.energy=128;w.cropsGrown=92;
  progress(w,5,110,63,102);w.ranksStaged=94;
  w.upgrades.glasshouse=true;w.upgrades.stonewalls=true;
  w.weather={id:'sun',name:'Sun'};w.decision=null;w.callouts=[];
  w.seasonGoal=62000;const ripe=w.plots.filter(p=>p.row===1&&isRipe(p));w.loss={night:9,beds:ripe.length,value:ripe.reduce((a,p)=>a+priceOf(w,p),0),wall:48};
  w.ledgerLines=[['Terrace sales',68420],['Saffron and jam',14980],['Lantern Fair',4554],
['Salt-cured eggs and honey',9860],['Village orders',14826]];
  w.soldTotal=w.ledgerLines.reduce((sum,[,v])=>sum+v,0);
  w.board=[['YOU \u00b7 Frostline','terraces',112640,1],['Marta Vane','market cart',98710],['Berg Sisters','glasshouse',88420],['Henrik Moss','orchard',76980],['Old Bram','mill wheel',71340],['Sister Wren','bee yard',66890],['Tomas Field','barley rows',61240],['Ana Quill','seed shop',55780],['Piotr Vale','goat pens',50360],['Young Nils','new terraces',44920]].map(([name,role,score,you])=>({name,role,score,you:!!you}));
  w.tool='basket';w.selCrop='saffron';
  return w;
}
export const SHOTS={cover:stageCover,frost:stageCover,yard:stageYard,fair:stageFair,loss:stageLoss,verdict:stageVerdict};