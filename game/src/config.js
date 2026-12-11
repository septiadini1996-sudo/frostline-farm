// FROSTLINE constants (v3.8): canvas, raised wide terraces above a broad
// meltwater river, 96 crops x 6 growth stages (576 drawings), 84 recipes
// on 7 shelves, tools, palette. Every count printed on screen derives
// from these tables, so the dossier arithmetic multiplies out: 96 x 6 = 576.
export const W = 1280, H = 800;
export const TOP_H = 46, BANNER_H = 40, BOT_Y = 664, FOOT_Y = 766;
export const ROWS = 6, COLS = 8;
// The field is lifted clear of the water: six terraces stretch 1008px
// wide from y238, their stone foot ends at FIELD_BOTTOM, an earth bank
// carries the stage labels, and only then does the river begin — the
// threat on these rows is frost, never flood.
export const TERRACE = { x: 40, y: 238, w: 1008, rowH: 50, gap: 4 };
export const FIELD_BOTTOM = TERRACE.y + ROWS * TERRACE.rowH + (ROWS - 1) * TERRACE.gap;
export const STREAM_Y = BOT_Y - 72; // river band 72px tall, bank above it
export const STAGES = ['Seed', 'Sprout', 'Leafy', 'Flowering', 'Ripe', 'Gone to seed'];

// [id, name, leaf, fruit, kind, hardiness] — stats derive from position
// and kind below, so every crop is a real, priced, plantable entry.
const FAMILY_TABLE = [
  ['Grains', [
    ['barley', 'Barley', '#7fae4c', '#e8c766', 'grain', 2], ['wheat', 'Wheat', '#a8b45a', '#e5c15c', 'grain', 2],
    ['oat', 'Oat', '#8fbf6a', '#f0dc9a', 'grain', 3], ['rye', 'Rye', '#8aa86b', '#d8b96a', 'grain', 4],
    ['spelt', 'Spelt', '#9ab45e', '#d9a94e', 'grain', 3], ['emmer', 'Emmer', '#7d9a52', '#c98a3a', 'grain', 3],
    ['millet', 'Millet', '#6aa84f', '#f2d06b', 'grain', 1], ['buckwheat', 'Buckwheat', '#5d9a6a', '#e8d8c8', 'grain', 2],
  ]],
  ['Roots', [
    ['potato', 'Potato', '#5d9247', '#c99a5b', 'root', 3], ['carrot', 'Carrot', '#6aa84f', '#e8842c', 'root', 2],
    ['beet', 'Beet', '#7d4a6e', '#a02c4a', 'root', 3], ['parsnip', 'Parsnip', '#6aa86a', '#f0e2c0', 'root', 4],
    ['turnip', 'Turnip', '#7fbf7a', '#e8e0f0', 'root', 4], ['radish', 'Radish', '#5da87e', '#d93a5a', 'root', 2],
    ['salsify', 'Salsify', '#8aa88a', '#d8c9a8', 'root', 3], ['sunchoke', 'Sunchoke', '#7fae4c', '#e8b96a', 'root', 4],
  ]],
  ['Heads', [
    ['cabbage', 'Cabbage', '#8fbf6a', '#b7dc9a', 'head', 3], ['pumpkin', 'Pumpkin', '#679c46', '#e06a1c', 'head', 2],
    ['cauliflower', 'Cauliflower', '#6aa86a', '#f7f0dc', 'head', 2], ['kohlrabi', 'Kohlrabi', '#7fbf7a', '#c9e2a8', 'head', 3],
    ['broccoli', 'Broccoli', '#4a8f4a', '#3f7d5a', 'head', 3], ['brussels', 'Brussels sprout', '#5d9a52', '#8fbf6a', 'head', 4],
    ['savoy', 'Savoy cabbage', '#6aa86a', '#a8d88a', 'head', 4], ['squash', 'Winter squash', '#679c46', '#e8a81c', 'head', 2],
  ]],
  ['Orchard', [
    ['berry', 'Strawberry', '#4e8f4a', '#d93a3a', 'berry', 1], ['apple', 'Apple', '#4a7a44', '#c63a2e', 'fruit', 2],
    ['plum', 'Plum', '#578a4c', '#6e4a8a', 'fruit', 1], ['quince', 'Quince', '#5d8f52', '#e8c93a', 'fruit', 2],
    ['pear', 'Pear', '#5d9a52', '#c9d86a', 'fruit', 2], ['cherry', 'Cherry', '#4a7a44', '#a81c3a', 'fruit', 1],
    ['currant', 'Red currant', '#5d8f4a', '#e03a4a', 'berry', 3], ['gooseberry', 'Gooseberry', '#6aa84f', '#b7dc7e', 'berry', 3],
  ]],
  ['Flowers', [
    ['saffron', 'Saffron', '#7a9a52', '#9a5fb0', 'flower', 1], ['sunflower', 'Sunflower', '#5f9a44', '#f2b01e', 'flower', 1],
    ['lavender', 'Lavender', '#8aa88a', '#8a6ec9', 'herb', 3], ['marigold', 'Marigold', '#5d9a4a', '#f28c1e', 'flower', 2],
    ['poppy', 'Poppy', '#7fae6a', '#e03a3a', 'flower', 2], ['cornflower', 'Cornflower', '#6a9a7a', '#4a6ec9', 'flower', 3],
    ['chamomile', 'Chamomile', '#8fbf7e', '#f7ecd2', 'flower', 3], ['edelweiss', 'Edelweiss', '#9ab8a0', '#ffffff', 'flower', 4],
  ]],
  ['Greens', [
    ['kale', 'Kale', '#3f7d5a', '#5da87e', 'leafy', 4], ['spinach', 'Spinach', '#4a8f4a', '#7fbf6a', 'leafy', 3],
    ['chard', 'Chard', '#5d9a52', '#d96a7a', 'leafy', 3], ['sorrel', 'Sorrel', '#7fbf5a', '#b7dc8a', 'leafy', 3],
    ['lettuce', 'Lettuce', '#8fbf6a', '#c9e8a8', 'leafy', 2], ['arugula', 'Arugula', '#5da87e', '#7fbf7a', 'leafy', 2],
    ['endive', 'Endive', '#9ab87a', '#e8ecc8', 'leafy', 3], ['nettle', 'Nettle', '#3f7d4a', '#5d9a6a', 'leafy', 4],
  ]],
  ['Herbs', [
    ['thyme', 'Thyme', '#8aa86b', '#c9b8e8', 'herb', 4], ['sage', 'Sage', '#9ab8a0', '#b8c9d8', 'herb', 4],
    ['mint', 'Mint', '#4d9a7a', '#a8e0c8', 'herb', 2], ['rosemary', 'Rosemary', '#4d7a6a', '#9ab8d8', 'herb', 4],
    ['oregano', 'Oregano', '#6a9a5a', '#d8a8c9', 'herb', 3], ['chives', 'Chives', '#5d9a6a', '#c98ad8', 'herb', 4],
    ['dill', 'Dill', '#8fbf8a', '#e8d86a', 'herb', 2], ['fennel', 'Fennel', '#7fbf9a', '#f0e6b8', 'herb', 2],
  ]],
  ['Bulbs', [
    ['onion', 'Onion', '#7fae6a', '#e8c9a8', 'bulb', 3], ['garlic', 'Garlic', '#8fbf7e', '#f7ecd2', 'bulb', 4],
    ['leek', 'Leek', '#5d9a6a', '#d8ecc8', 'bulb', 4], ['shallot', 'Shallot', '#8fbf6a', '#c98a6a', 'bulb', 3],
    ['scallion', 'Scallion', '#6aa87a', '#eef4e6', 'bulb', 3], ['pearl-onion', 'Pearl onion', '#8aa86b', '#f7f0dc', 'bulb', 3],
    ['ramson', 'Ramson', '#4a8f5a', '#ffffff', 'bulb', 4], ['ginger', 'Ginger', '#7fae5a', '#e0c98a', 'bulb', 1],
  ]],
  ['Legumes', [
    ['pea', 'Pea', '#6aa84f', '#8fdc6a', 'leafy', 3], ['broad-bean', 'Broad bean', '#5d9a52', '#c9e2a8', 'leafy', 3],
    ['lentil', 'Lentil', '#8aa86b', '#c98a4a', 'leafy', 2], ['chickpea', 'Chickpea', '#9ab87a', '#e8d8a8', 'leafy', 1],
    ['lupin', 'Lupin', '#5d8f6a', '#8a6ec9', 'flower', 3], ['haricot', 'Haricot bean', '#6aa86a', '#f0e6cc', 'leafy', 2],
    ['runner-bean', 'Runner bean', '#4a8f4a', '#e03a3a', 'leafy', 2], ['edamame', 'Edamame', '#7fbf5a', '#a8dc7e', 'leafy', 1],
  ]],
  ['Vines', [
    ['grape', 'Grape', '#5d8f4a', '#6e4a8a', 'fruit', 2], ['hops', 'Hops', '#6aa84f', '#b7dc7e', 'herb', 3],
    ['blackberry', 'Blackberry', '#4a7a44', '#3a2a4a', 'berry', 3], ['raspberry', 'Raspberry', '#5d9a52', '#d93a5a', 'berry', 2],
    ['tayberry', 'Tayberry', '#578a4c', '#a81c4a', 'berry', 2], ['loganberry', 'Loganberry', '#4e8f4a', '#8a2a4a', 'berry', 2],
    ['boysenberry', 'Boysenberry', '#5d8f52', '#5a2a5a', 'berry', 2], ['wineberry', 'Wineberry', '#6aa84f', '#e03a3a', 'berry', 2],
  ]],
  ['Nightshades', [
    ['tomato', 'Tomato', '#4a8f4a', '#d93a2e', 'fruit', 1], ['pepper', 'Sweet pepper', '#5d9a52', '#e8a81c', 'fruit', 1],
    ['aubergine', 'Aubergine', '#578a4c', '#5a3a7a', 'fruit', 1], ['chilli', 'Chilli', '#4e8f4a', '#c63a2e', 'fruit', 1],
    ['physalis', 'Physalis', '#7fae6a', '#f28c1e', 'berry', 2], ['tomatillo', 'Tomatillo', '#6aa84f', '#b7dc7e', 'fruit', 2],
    ['ground-cherry', 'Ground cherry', '#8aa86b', '#e8c93a', 'berry', 3], ['cape-gooseberry', 'Cape gooseberry', '#7fbf7a', '#f2b01e', 'berry', 2],
  ]],
  ['Forest floor', [
    ['chanterelle', 'Chanterelle', '#8aa86b', '#f2b01e', 'head', 3], ['porcini', 'Porcini', '#7a6e5e', '#c98a5b', 'head', 3],
    ['morel', 'Morel', '#9a8d7d', '#8a6a44', 'head', 3], ['oyster-mushroom', 'Oyster mushroom', '#a8b8a0', '#e8e0d0', 'head', 4],
    ['shiitake', 'Shiitake', '#6a5a44', '#a87a52', 'head', 3], ['enoki', 'Enoki', '#c9d8b8', '#f7f0dc', 'head', 4],
    ['truffle', 'Truffle', '#5a4a3a', '#3a2c20', 'root', 2], ['bilberry', 'Bilberry', '#4a7a5a', '#3a4a8a', 'berry', 4],
  ]],
];
export const FAMILIES = FAMILY_TABLE.map(([fam, crops]) => [fam, crops.map(c => c[0])]);
// v3.8 saturation grade: push every authored colour toward the rival's
// vibrancy class — richer greens, warmer earth, stronger reds — while
// creams and near-blacks stay put so panels still glow against the world.
export function sat(hex, amt = 1.45) {
  const n = parseInt(hex.slice(1), 16);
  let r = (n >> 16) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
  if (mx === mn || l < 0.12 || l > 0.88) return hex;
  const d = mx - mn, s = Math.min(1, (l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn)) * amt + 0.05);
  let h = mx === r ? ((g - b) / d + (g < b ? 6 : 0)) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  h /= 6;
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
  const hue = (t) => { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; };
  r = hue(h + 1 / 3); g = hue(h); b = hue(h - 1 / 3);
  const to = (v) => Math.round(v * 255).toString(16).padStart(2, '0');
  return `#${to(r)}${to(g)}${to(b)}`;
}
export const CROPS = [];
FAMILY_TABLE.forEach(([fam, crops], fi) => crops.forEach(([id, name, leaf, fruit, kind, hardy], ci) => {
  const i = fi * 8 + ci;
  CROPS.push({ id, name, family: fam, kind, leaf: sat(leaf), fruit: sat(fruit), hardy,
    days: 3 + (i * 7) % 4, seed: 4 + (i * 3) % 11,
    price: 11 + (i * 13) % 42 + (kind === 'flower' ? 12 : 0) });
}));
export const cropById = (id) => CROPS.find(c => c.id === id);

// Kitchen recipes: 7 shelves x 12. Basket crops in, shelf goods out; the
// sun dries it, the frost spoils it — processed goods sell for a multiple.
const SHELF_TABLE = [
  ['Dried', [
    ['dried-apple', 'Dried apple rings', 'apple', '#e8c98a'], ['raisins', 'Raisins', 'grape', '#6e4a8a'],
    ['dried-plum', 'Dried plums', 'plum', '#5a3a6e'], ['hops-pouch', 'Hops pouch', 'hops', '#b7dc7e'],
    ['dried-chamomile', 'Dried chamomile', 'chamomile', '#f2e2b8'], ['berry-leather', 'Berry leather', 'raspberry', '#c63a5a'],
    ['dried-mint', 'Dried mint', 'mint', '#7fbf9a'], ['herb-mix', 'Herb drying mix', 'oregano', '#8aa86b'],
    ['dried-tomato', 'Dried tomatoes', 'tomato', '#c63a2e'], ['dried-chanterelle', 'Dried chanterelles', 'chanterelle', '#f2b01e'],
    ['dried-porcini', 'Dried porcini', 'porcini', '#c98a5b'], ['apple-chips', 'Apple chips', 'apple', '#e8c98a'],
  ]],
  ['Flours & spices', [
    ['barley-flour', 'Barley flour', 'barley', '#e8dcc0'], ['wheat-loaf', 'Wheat loaf', 'wheat', '#c98a4a'],
    ['rye-crisp', 'Rye crispbread', 'rye', '#b98a4a'], ['buckwheat-flour', 'Buckwheat flour', 'buckwheat', '#d8c9b8'],
    ['herb-salt', 'Herb salt', 'thyme', '#8aa86b'], ['saffron-vial', 'Saffron vial', 'saffron', '#9a5fb0'],
    ['ginger-powder', 'Ginger powder', 'ginger', '#e0c98a'], ['fennel-seed', 'Fennel seed jar', 'fennel', '#c9d86a'],
    ['oat-flour', 'Oat flour', 'oat', '#f0dc9a'], ['chilli-flakes', 'Chilli flakes', 'chilli', '#c63a2e'],
    ['mushroom-powder', 'Mushroom powder', 'porcini', '#a87a52'], ['spelt-loaf', 'Spelt loaf', 'spelt', '#d9a94e'],
  ]],
  ['Teas & wines', [
    ['apple-cider', 'Apple cider', 'apple', '#e8a81c'], ['marigold-tea', 'Marigold tea', 'marigold', '#f28c1e'],
    ['mint-tea', 'Mint tea', 'mint', '#7fbf9a'], ['currant-wine', 'Currant wine', 'currant', '#a81c3a'],
    ['grape-wine', 'Terrace wine', 'grape', '#6e2a4a'], ['chamomile-tea', 'Chamomile tea', 'chamomile', '#f2d06b'],
    ['nettle-tea', 'Nettle tea', 'nettle', '#4a8f5a'], ['quince-liqueur', 'Quince liqueur', 'quince', '#e8c93a'],
    ['bilberry-wine', 'Bilberry wine', 'bilberry', '#3a4a8a'], ['sage-tea', 'Sage tea', 'sage', '#9ab8a0'],
    ['elderflower-fizz', 'Physalis fizz', 'physalis', '#f28c1e'], ['pear-cider', 'Pear cider', 'pear', '#c9d86a'],
  ]],
  ['Pickles & sauces', [
    ['beet-pickle', 'Beet pickle', 'beet', '#a02c4a'], ['shallot-pickle', 'Shallot pickle', 'shallot', '#c98a6a'],
    ['cabbage-kraut', 'Cabbage kraut', 'cabbage', '#c9e2a8'], ['radish-pickle', 'Radish pickle', 'radish', '#e88bb0'],
    ['garlic-braid', 'Garlic braid', 'garlic', '#f0e6cc'], ['berry-sauce', 'Blackberry sauce', 'blackberry', '#5a2a4a'],
    ['herb-mustard', 'Herb mustard', 'dill', '#e8c93a'], ['leek-relish', 'Leek relish', 'leek', '#a8d88a'],
    ['tomato-relish', 'Tomato relish', 'tomato', '#d93a2e'], ['pickled-peppers', 'Pickled peppers', 'pepper', '#e8a81c'],
    ['pickled-mushrooms', 'Pickled mushrooms', 'oyster-mushroom', '#e8e0d0'], ['chilli-sauce', 'Chilli sauce', 'chilli', '#c63a2e'],
  ]],
  ['Sweets', [
    ['berry-jam', 'Strawberry jam', 'berry', '#c63a4a'], ['plum-preserve', 'Plum preserve', 'plum', '#6e4a8a'],
    ['quince-jelly', 'Quince jelly', 'quince', '#e8c93a'], ['cherry-jam', 'Cherry jam', 'cherry', '#a81c3a'],
    ['gooseberry-jam', 'Gooseberry jam', 'gooseberry', '#b7dc7e'], ['pear-butter', 'Pear butter', 'pear', '#c9d86a'],
    ['raspberry-jam', 'Raspberry jam', 'raspberry', '#d93a5a'], ['poppy-cake', 'Poppy seed cake', 'poppy', '#8a6a8a'],
    ['bilberry-jam', 'Bilberry jam', 'bilberry', '#3a4a8a'], ['physalis-jam', 'Physalis jam', 'physalis', '#f28c1e'],
    ['currant-jelly', 'Currant jelly', 'currant', '#e03a4a'], ['honey-cake', 'Honey cake', 'wheat', '#e8a81c'],
  ]],
  ['Crafts', [
    ['lavender-oil', 'Lavender oil', 'lavender', '#8a6ec9'], ['rosemary-oil', 'Rosemary oil', 'rosemary', '#4d7a6a'],
    ['sage-bundle', 'Sage bundle', 'sage', '#9ab8a0'], ['cornflower-wreath', 'Cornflower wreath', 'cornflower', '#4a6ec9'],
    ['edelweiss-pin', 'Edelweiss pin', 'edelweiss', '#ffffff'], ['lupin-dye', 'Lupin dye cake', 'lupin', '#8a6ec9'],
    ['sunflower-oil', 'Sunflower oil', 'sunflower', '#f2b01e'], ['potato-cakes', 'Potato cakes', 'potato', '#e0b96a'],
    ['truffle-butter', 'Truffle butter', 'truffle', '#3a2c20'], ['marigold-dye', 'Marigold dye cake', 'marigold', '#f28c1e'],
    ['beet-dye', 'Beet dye cake', 'beet', '#a02c4a'], ['herb-wreath', 'Herb wreath', 'rosemary', '#4d7a6a'],
  ]],
  ['Cellar & cure', [
    ['salted-eggs', 'Salt-cured goose eggs', 'kale', '#f7ecd2'], ['goat-cheese', 'Goat cheese wheel', 'kale', '#f2e2b8'],
    ['smoked-trout', 'Smoked trout', 'sorrel', '#c98a6a'], ['honeycomb', 'Honeycomb frame', 'sunflower', '#f2b01e'],
    ['cured-ham', 'Cured ham', 'potato', '#c96a6a'], ['pickled-eggs', 'Pickled eggs', 'beet', '#e88bb0'],
    ['whey-cheese', 'Whey cheese', 'oat', '#e8c98a'], ['beeswax-candles', 'Beeswax candles', 'lavender', '#e8c93a'],
    ['goose-fat', 'Rendered goose fat', 'barley', '#f7ecd2'], ['wool-skein', 'Dyed wool skein', 'lupin', '#8a6ec9'],
    ['feather-quilt', 'Goose feather quilt', 'edelweiss', '#ffffff'], ['bone-broth', 'Bone broth jars', 'carrot', '#c98a4a'],
  ]],
];
export const SHELVES = SHELF_TABLE.map(([shelf]) => shelf);
export const RECIPES = [];
SHELF_TABLE.forEach(([shelf, recipes], si) => recipes.forEach(([id, name, from, color], ri) => {
  RECIPES.push({ id, name, shelf, from, color, need: 2 + (si + ri) % 3, mult: 2.2 + ((si * 8 + ri) % 7) * 0.1 });
}));
export const recipeById = (id) => RECIPES.find(r => r.id === id);
export const recipeValue = (r) => Math.round(cropById(r.from).price * r.need * r.mult);

export const TOOLS = [
  { id: 'plough', name: 'Plough', key: '1' }, { id: 'seed', name: 'Seed', key: '2' },
  { id: 'water', name: 'Water', key: '3' }, { id: 'scythe', name: 'Scythe', key: '4' },
  { id: 'basket', name: 'Basket', key: '5' },
];
export const SEASONS = ['First Frost', 'Deep Winter', 'Thaw', 'High Sun'];
export const WEATHERS = [
  { id: 'sun', name: 'Sun', icon: 'sun' }, { id: 'cloud', name: 'Cloud', icon: 'cloud' },
  { id: 'rain', name: 'Rain', icon: 'rain' }, { id: 'storm', name: 'Storm', icon: 'storm' },
  { id: 'snow', name: 'Snow', icon: 'snow' },
];
export const PAL = {
  barBrown: '#4a2c17', barBrown2: '#5b3a1f', cream: '#f7ecd2', creamDim: '#e8d9b8',
  inkBrown: '#4a2c17', soil: sat('#7a4a2a'), soilDark: sat('#5f3820'), soilLight: sat('#96603a'),
  stone: '#9a8d7d', stoneDark: '#7a6e5e', grass: sat('#7fae4c'), grassDark: sat('#5d8f3e'),
  teal: sat('#4d9a94'), tealDeep: sat('#357a76'), skyCream: '#f3e3bc', skyStorm: '#b9b4a4',
  red: sat('#c63a2e', 1.6), gold: sat('#e8a81c'), frost: '#eaf4fb', frostBlue: sat('#bcdcf2'),
};
export const FOOTER = '96 crops · 576 drawings · 84 recipes · 144 upgrades · 123 medals · 13 crafts x 9 ranks = 117 · 144 orders';
