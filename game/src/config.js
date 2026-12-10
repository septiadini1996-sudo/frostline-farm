// FROSTLINE constants (v3.2): canvas, terraces, 32 crops in 8 families,
// 18 kitchen recipes, tools, palette. Every count printed on screen is
// derived from these tables, so the dossier arithmetic always multiplies out.
export const W = 1280, H = 800;
export const TOP_H = 46, BANNER_H = 40, BOT_Y = 664, FOOT_Y = 766;
export const ROWS = 6, COLS = 8;
// Terrace geometry (v3: wider, taller plots than v2). Row 0 is highest.
export const TERRACE = { x: 72, y: 268, w: 896, rowH: 54, gap: 5 };

export const FAMILIES = [
  ['Grains', ['barley', 'wheat', 'oat', 'rye']],
  ['Roots', ['potato', 'carrot', 'beet', 'parsnip']],
  ['Heads', ['cabbage', 'pumpkin', 'cauliflower', 'kohlrabi']],
  ['Fruit', ['berry', 'apple', 'plum', 'quince']],
  ['Flowers', ['saffron', 'sunflower', 'lavender', 'marigold']],
  ['Greens', ['kale', 'spinach', 'chard', 'sorrel']],
  ['Herbs', ['thyme', 'sage', 'mint', 'rosemary']],
  ['Bulbs', ['onion', 'garlic', 'leek', 'shallot']],
];

export const CROPS = [
  { id:'barley',    name:'Barley',    days:3, seed:4,  price:11, hardy:2, leaf:'#7fae4c', fruit:'#e8c766', kind:'grain' },
  { id:'wheat',     name:'Wheat',     days:4, seed:5,  price:16, hardy:2, leaf:'#a8b45a', fruit:'#e5c15c', kind:'grain' },
  { id:'oat',       name:'Oat',       days:3, seed:4,  price:13, hardy:3, leaf:'#8fbf6a', fruit:'#f0dc9a', kind:'grain' },
  { id:'potato',    name:'Potato',    days:4, seed:5,  price:15, hardy:3, leaf:'#5d9247', fruit:'#c99a5b', kind:'root' },
  { id:'carrot',    name:'Carrot',    days:3, seed:4,  price:13, hardy:2, leaf:'#6aa84f', fruit:'#e8842c', kind:'root' },
  { id:'beet',      name:'Beet',      days:4, seed:6,  price:19, hardy:3, leaf:'#7d4a6e', fruit:'#a02c4a', kind:'root' },
  { id:'cabbage',   name:'Cabbage',   days:4, seed:6,  price:18, hardy:3, leaf:'#8fbf6a', fruit:'#b7dc9a', kind:'head' },
  { id:'pumpkin',   name:'Pumpkin',   days:6, seed:10, price:36, hardy:2, leaf:'#679c46', fruit:'#e06a1c', kind:'head' },
  { id:'cauliflower', name:'Cauliflower', days:5, seed:8, price:29, hardy:2, leaf:'#6aa86a', fruit:'#f7f0dc', kind:'head' },
  { id:'berry',     name:'Strawberry',days:5, seed:9,  price:30, hardy:1, leaf:'#4e8f4a', fruit:'#d93a3a', kind:'berry' },
  { id:'apple',     name:'Apple',     days:6, seed:11, price:38, hardy:2, leaf:'#4a7a44', fruit:'#c63a2e', kind:'fruit' },
  { id:'plum',      name:'Plum',      days:6, seed:11, price:41, hardy:1, leaf:'#578a4c', fruit:'#6e4a8a', kind:'fruit' },
  { id:'saffron',   name:'Saffron',   days:6, seed:14, price:52, hardy:1, leaf:'#7a9a52', fruit:'#9a5fb0', kind:'flower' },
  { id:'sunflower', name:'Sunflower', days:5, seed:8,  price:27, hardy:1, leaf:'#5f9a44', fruit:'#f2b01e', kind:'flower' },
  { id:'lavender',  name:'Lavender',  days:5, seed:9,  price:34, hardy:3, leaf:'#8aa88a', fruit:'#8a6ec9', kind:'herb' },
  { id:'kale',      name:'Kale',      days:3, seed:5,  price:16, hardy:4, leaf:'#3f7d5a', fruit:'#5da87e', kind:'leafy' },
  { id:'spinach',   name:'Spinach',   days:3, seed:5,  price:17, hardy:3, leaf:'#4a8f4a', fruit:'#7fbf6a', kind:'leafy' },
  { id:'chard',     name:'Chard',     days:4, seed:6,  price:21, hardy:3, leaf:'#5d9a52', fruit:'#d96a7a', kind:'leafy' },
  { id:'thyme',     name:'Thyme',     days:4, seed:7,  price:24, hardy:4, leaf:'#8aa86b', fruit:'#c9b8e8', kind:'herb' },
  { id:'sage',      name:'Sage',      days:4, seed:7,  price:25, hardy:4, leaf:'#9ab8a0', fruit:'#b8c9d8', kind:'herb' },
  { id:'mint',      name:'Mint',      days:3, seed:6,  price:22, hardy:2, leaf:'#4d9a7a', fruit:'#a8e0c8', kind:'herb' },
  { id:'onion',     name:'Onion',     days:4, seed:5,  price:18, hardy:3, leaf:'#7fae6a', fruit:'#e8c9a8', kind:'bulb' },
  { id:'garlic',    name:'Garlic',    days:5, seed:8,  price:31, hardy:4, leaf:'#8fbf7e', fruit:'#f7ecd2', kind:'bulb' },
  { id:'leek',      name:'Leek',      days:4, seed:6,  price:23, hardy:4, leaf:'#5d9a6a', fruit:'#d8ecc8', kind:'bulb' },
  { id:'rye',       name:'Rye',       days:4, seed:5,  price:17, hardy:4, leaf:'#8aa86b', fruit:'#d8b96a', kind:'grain' },
  { id:'parsnip',   name:'Parsnip',   days:5, seed:6,  price:24, hardy:4, leaf:'#6aa86a', fruit:'#f0e2c0', kind:'root' },
  { id:'kohlrabi',  name:'Kohlrabi',  days:4, seed:6,  price:20, hardy:3, leaf:'#7fbf7a', fruit:'#c9e2a8', kind:'head' },
  { id:'quince',    name:'Quince',    days:6, seed:10, price:39, hardy:2, leaf:'#5d8f52', fruit:'#e8c93a', kind:'fruit' },
  { id:'marigold',  name:'Marigold',  days:4, seed:6,  price:22, hardy:2, leaf:'#5d9a4a', fruit:'#f28c1e', kind:'flower' },
  { id:'sorrel',    name:'Sorrel',    days:3, seed:5,  price:18, hardy:3, leaf:'#7fbf5a', fruit:'#b7dc8a', kind:'leafy' },
  { id:'rosemary',  name:'Rosemary',  days:5, seed:8,  price:29, hardy:4, leaf:'#4d7a6a', fruit:'#9ab8d8', kind:'herb' },
  { id:'shallot',   name:'Shallot',   days:4, seed:6,  price:21, hardy:3, leaf:'#8fbf6a', fruit:'#c98a6a', kind:'bulb' },
];
export const cropById = (id) => CROPS.find(c => c.id === id);

// Kitchen recipes: basket crops in, shelf goods out. The sun dries it,
// the frost spoils it — processed goods sell for a multiple of the raw crop.
export const RECIPES = [
  { id:'berry-jam',     name:'Strawberry jam',   from:'berry',   need:3, mult:2.6, color:'#c63a4a' },
  { id:'apple-cider',   name:'Apple cider',      from:'apple',   need:3, mult:2.5, color:'#e8a81c' },
  { id:'plum-preserve', name:'Plum preserve',    from:'plum',    need:3, mult:2.6, color:'#6e4a8a' },
  { id:'barley-flour',  name:'Barley flour',     from:'barley',  need:4, mult:2.2, color:'#e8dcc0' },
  { id:'wheat-loaf',    name:'Wheat loaf',       from:'wheat',   need:3, mult:2.4, color:'#c98a4a' },
  { id:'potato-cakes',  name:'Potato cakes',     from:'potato',  need:3, mult:2.3, color:'#e0b96a' },
  { id:'pumpkin-soup',  name:'Pumpkin soup',     from:'pumpkin', need:2, mult:2.4, color:'#e06a1c' },
  { id:'beet-pickle',   name:'Beet pickle',      from:'beet',    need:3, mult:2.3, color:'#a02c4a' },
  { id:'saffron-vial',  name:'Saffron vial',     from:'saffron', need:2, mult:2.8, color:'#9a5fb0' },
  { id:'lavender-oil',  name:'Lavender oil',     from:'lavender',need:3, mult:2.7, color:'#8a6ec9' },
  { id:'garlic-braid',  name:'Garlic braid',     from:'garlic',  need:3, mult:2.4, color:'#f0e6cc' },
  { id:'herb-salt',     name:'Herb salt',        from:'thyme',   need:3, mult:2.5, color:'#8aa86b' },
  { id:'quince-jelly',  name:'Quince jelly',     from:'quince',  need:3, mult:2.6, color:'#e8c93a' },
  { id:'rye-crisp',     name:'Rye crispbread',   from:'rye',     need:4, mult:2.2, color:'#b98a4a' },
  { id:'parsnip-soup',  name:'Parsnip soup',     from:'parsnip', need:3, mult:2.3, color:'#f0e2c0' },
  { id:'marigold-tea',  name:'Marigold tea',     from:'marigold',need:3, mult:2.5, color:'#f28c1e' },
  { id:'rosemary-oil',  name:'Rosemary oil',     from:'rosemary',need:3, mult:2.7, color:'#4d7a6a' },
  { id:'shallot-pickle',name:'Shallot pickle',   from:'shallot', need:3, mult:2.4, color:'#c98a6a' },
];
export const recipeById = (id) => RECIPES.find(r => r.id === id);
export const recipeValue = (r) => Math.round(cropById(r.from).price * r.need * r.mult);

export const TOOLS = [
  { id:'plough', name:'Plough', key:'1' },
  { id:'seed',   name:'Seed',   key:'2' },
  { id:'water',  name:'Water',  key:'3' },
  { id:'scythe', name:'Scythe', key:'4' },
  { id:'basket', name:'Basket', key:'5' },
];
export const SEASONS = ['First Frost','Deep Winter','Thaw','High Sun'];
export const WEATHERS = [
  { id:'sun',   name:'Sun',   icon:'sun' },
  { id:'cloud', name:'Cloud', icon:'cloud' },
  { id:'rain',  name:'Rain',  icon:'rain' },
  { id:'storm', name:'Storm', icon:'storm' },
  { id:'snow',  name:'Snow',  icon:'snow' },
];
export const PAL = {
  barBrown:'#4a2c17', barBrown2:'#5b3a1f', cream:'#f7ecd2', creamDim:'#e8d9b8',
  inkBrown:'#4a2c17', soil:'#7a4a2a', soilDark:'#5f3820', soilLight:'#96603a',
  stone:'#9a8d7d', stoneDark:'#7a6e5e', grass:'#7fae4c', grassDark:'#5d8f3e',
  teal:'#4d9a94', tealDeep:'#357a76', skyCream:'#f3e3bc', skyStorm:'#b9b4a4',
  red:'#c63a2e', gold:'#e8a81c', frost:'#eaf4fb', frostBlue:'#bcdcf2',
};
export const FOOTER = '32 crops · 160 growth drawings · 18 recipes · 48 orders · 48 medals · 10 neighbour farms';
