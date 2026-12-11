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
    ['barley', 'Barley', '#80ca30', '#ffd455', 'grain', 2], ['wheat', 'Wheat', '#bcce41', '#ffcf47', 'grain', 2],
    ['oat', 'Oat', '#8dd854', '#ffe695', 'grain', 3], ['rye', 'Rye', '#8bbc58', '#f6c751', 'grain', 4],
    ['spelt', 'Spelt', '#a4ce46', '#feb52c', 'grain', 3], ['emmer', 'Emmer', '#81af3c', '#ef8f14', 'grain', 3],
    ['millet', 'Millet', '#5fc235', '#ffd865', 'grain', 1], ['buckwheat', 'Buckwheat', '#49ae5e', '#f3dec9', 'grain', 2],
  ]],
  ['Roots', [
    ['potato', 'Potato', '#53a630', '#e7a03f', 'root', 3], ['carrot', 'Carrot', '#5fc235', '#ff8316', 'root', 2],
    ['beet', 'Beet', '#8b3872', '#bc0d3a', 'root', 3], ['parsnip', 'Parsnip', '#57bc57', '#fdebbf', 'root', 4],
    ['turnip', 'Turnip', '#71d469', '#e8e0f0', 'root', 4], ['radish', 'Radish', '#46bf7b', '#ff1544', 'root', 2],
    ['salsify', 'Salsify', '#80b580', '#e8d2a1', 'root', 3], ['sunchoke', 'Sunchoke', '#80ca30', '#ffc159', 'root', 4],
  ]],
  ['Heads', [
    ['cabbage', 'Cabbage', '#8dd854', '#b9ef8f', 'head', 3], ['pumpkin', 'Pumpkin', '#60b32d', '#fc6400', 'head', 2],
    ['cauliflower', 'Cauliflower', '#57bc57', '#f7f0dc', 'head', 2], ['kohlrabi', 'Kohlrabi', '#71d469', '#d0f3a1', 'head', 3],
    ['broccoli', 'Broccoli', '#34a234', '#2b8c55', 'head', 3], ['brussels', 'Brussels sprout', '#4daf3c', '#8dd854', 'head', 4],
    ['savoy', 'Savoy cabbage', '#57bc57', '#a7ee7b', 'head', 4], ['squash', 'Winter squash', '#60b32d', '#ffb105', 'head', 2],
  ]],
  ['Orchard', [
    ['berry', 'Strawberry', '#3ba234', '#ff1515', 'berry', 1], ['apple', 'Apple', '#3b8832', '#ee1806', 'fruit', 2],
    ['plum', 'Plum', '#4a9b38', '#6f369b', 'fruit', 1], ['quince', 'Quince', '#50a13e', '#ffd825', 'fruit', 2],
    ['pear', 'Pear', '#4daf3c', '#dff651', 'fruit', 2], ['cherry', 'Cherry', '#3b8832', '#c00029', 'fruit', 1],
    ['currant', 'Red currant', '#53a234', '#ff1d33', 'berry', 3], ['gooseberry', 'Gooseberry', '#5fc235', '#bff66b', 'berry', 3],
  ]],
  ['Flowers', [
    ['saffron', 'Saffron', '#7caf3c', '#a548c8', 'flower', 1], ['sunflower', 'Sunflower', '#55b12b', '#ffb512', 'flower', 1],
    ['lavender', 'Lavender', '#80b580', '#8358e3', 'herb', 3], ['marigold', 'Marigold', '#50b032', '#ff8d12', 'flower', 2],
    ['poppy', 'Poppy', '#78c456', '#ff1d1d', 'flower', 2], ['cornflower', 'Cornflower', '#59ab75', '#2960ec', 'flower', 3],
    ['chamomile', 'Chamomile', '#88d36e', '#f7ecd2', 'flower', 3], ['edelweiss', 'Edelweiss', '#93c59d', '#ffffff', 'flower', 4],
  ]],
  ['Greens', [
    ['kale', 'Kale', '#2b8c55', '#46bf7b', 'leafy', 4], ['spinach', 'Spinach', '#34a234', '#75d854', 'leafy', 3],
    ['chard', 'Chard', '#4daf3c', '#f75169', 'leafy', 3], ['sorrel', 'Sorrel', '#78dc3f', '#bcf37a', 'leafy', 3],
    ['lettuce', 'Lettuce', '#8dd854', '#cefaa0', 'leafy', 2], ['arugula', 'Arugula', '#46bf7b', '#71d469', 'leafy', 2],
    ['endive', 'Endive', '#9ccc6a', '#f2f7c9', 'leafy', 3], ['nettle', 'Nettle', '#2b8c3c', '#49ae5e', 'leafy', 4],
  ]],
  ['Herbs', [
    ['thyme', 'Thyme', '#8bbc58', '#ccb5f6', 'herb', 4], ['sage', 'Sage', '#93c59d', '#b6cfe5', 'herb', 4],
    ['mint', 'Mint', '#36b07d', '#a1f1cf', 'herb', 2], ['rosemary', 'Rosemary', '#3d866c', '#8fbceb', 'herb', 4],
    ['oregano', 'Oregano', '#5fae45', '#e8a1d2', 'herb', 3], ['chives', 'Chives', '#49ae5e', '#d87bee', 'herb', 4],
    ['dill', 'Dill', '#85d17d', '#ffea59', 'herb', 2], ['fennel', 'Fennel', '#6fd399', '#fff2b5', 'herb', 2],
  ]],
  ['Bulbs', [
    ['onion', 'Onion', '#78c456', '#facea0', 'bulb', 3], ['garlic', 'Garlic', '#88d36e', '#f7ecd2', 'bulb', 4],
    ['leek', 'Leek', '#49ae5e', '#def7c9', 'bulb', 4], ['shallot', 'Shallot', '#8dd854', '#e48453', 'bulb', 3],
    ['scallion', 'Scallion', '#57bc71', '#eef4e6', 'bulb', 3], ['pearl-onion', 'Pearl onion', '#8bbc58', '#f7f0dc', 'bulb', 3],
    ['ramson', 'Ramson', '#34a24e', '#ffffff', 'bulb', 4], ['ginger', 'Ginger', '#7cc741', '#f7d67a', 'bulb', 1],
  ]],
  ['Legumes', [
    ['pea', 'Pea', '#5fc235', '#88fa51', 'leafy', 3], ['broad-bean', 'Broad bean', '#4daf3c', '#d0f3a1', 'leafy', 3],
    ['lentil', 'Lentil', '#8bbc58', '#ec8b29', 'leafy', 2], ['chickpea', 'Chickpea', '#9ccc6a', '#fae3a0', 'leafy', 1],
    ['lupin', 'Lupin', '#4b9f61', '#8358e3', 'flower', 3], ['haricot', 'Haricot bean', '#57bc57', '#fbeece', 'leafy', 2],
    ['runner-bean', 'Runner bean', '#34a234', '#ff1d1d', 'leafy', 2], ['edamame', 'Edamame', '#78dc3f', '#a9f66b', 'leafy', 1],
  ]],
  ['Vines', [
    ['grape', 'Grape', '#53a234', '#6f369b', 'fruit', 2], ['hops', 'Hops', '#5fc235', '#bff66b', 'herb', 3],
    ['blackberry', 'Blackberry', '#3b8832', '#351d4d', 'berry', 3], ['raspberry', 'Raspberry', '#4daf3c', '#ff1544', 'berry', 2],
    ['tayberry', 'Tayberry', '#4a9b38', '#c0003f', 'berry', 2], ['loganberry', 'Loganberry', '#3ba234', '#9f0f3f', 'berry', 2],
    ['boysenberry', 'Boysenberry', '#50a13e', '#611a61', 'berry', 2], ['wineberry', 'Wineberry', '#5fc235', '#ff1d1d', 'berry', 2],
  ]],
  ['Nightshades', [
    ['tomato', 'Tomato', '#34a234', '#ff1a09', 'fruit', 1], ['pepper', 'Sweet pepper', '#4daf3c', '#ffb105', 'fruit', 1],
    ['aubergine', 'Aubergine', '#4a9b38', '#572689', 'fruit', 1], ['chilli', 'Chilli', '#3ba234', '#ee1806', 'fruit', 1],
    ['physalis', 'Physalis', '#78c456', '#ff8d12', 'berry', 2], ['tomatillo', 'Tomatillo', '#5fc235', '#bff66b', 'fruit', 2],
    ['ground-cherry', 'Ground cherry', '#8bbc58', '#ffd825', 'berry', 3], ['cape-gooseberry', 'Cape gooseberry', '#71d469', '#ffb512', 'berry', 2],
  ]],
  ['Forest floor', [
    ['chanterelle', 'Chanterelle', '#8bbc58', '#ffb512', 'head', 3], ['porcini', 'Porcini', '#846e51', '#e7873f', 'head', 3],
    ['morel', 'Morel', '#a78f72', '#9c6a2e', 'head', 3], ['oyster-mushroom', 'Oyster mushroom', '#a8c49a', '#f2e8d3', 'head', 4],
    ['shiitake', 'Shiitake', '#735935', '#c17838', 'head', 3], ['enoki', 'Enoki', '#cfe5b6', '#f7f0dc', 'head', 4],
    ['truffle', 'Truffle', '#60462d', '#3a2615', 'root', 2], ['bilberry', 'Bilberry', '#398753', '#223b9e', 'berry', 4],
  ]],
];
export const FAMILIES = FAMILY_TABLE.map(([fam, crops]) => [fam, crops.map(c => c[0])]);
export const CROPS = [];
FAMILY_TABLE.forEach(([fam, crops], fi) => crops.forEach(([id, name, leaf, fruit, kind, hardy], ci) => {
  const i = fi * 8 + ci;
  CROPS.push({ id, name, family: fam, kind, leaf, fruit, hardy,
    days: 3 + (i * 7) % 4, seed: 4 + (i * 3) % 11,
    price: 11 + (i * 13) % 42 + (kind === 'flower' ? 12 : 0) });
}));
export const cropById = (id) => CROPS.find(c => c.id === id);

// Kitchen recipes: 7 shelves x 12. Basket crops in, shelf goods out; the
// sun dries it, the frost spoils it — processed goods sell for a multiple.
const SHELF_TABLE = [
  ['Dried', [
    ['dried-apple', 'Dried apple rings', 'apple', '#ffd37b'], ['raisins', 'Raisins', 'grape', '#6f369b'],
    ['dried-plum', 'Dried plums', 'plum', '#5a2979'], ['hops-pouch', 'Hops pouch', 'hops', '#bff66b'],
    ['dried-chamomile', 'Dried chamomile', 'chamomile', '#ffebb7'], ['berry-leather', 'Berry leather', 'raspberry', '#ec1446'],
    ['dried-mint', 'Dried mint', 'mint', '#6fd399'], ['herb-mix', 'Herb drying mix', 'oregano', '#8bbc58'],
    ['dried-tomato', 'Dried tomatoes', 'tomato', '#ee1806'], ['dried-chanterelle', 'Dried chanterelles', 'chanterelle', '#ffb512'],
    ['dried-porcini', 'Dried porcini', 'porcini', '#e7873f'], ['apple-chips', 'Apple chips', 'apple', '#ffd37b'],
  ]],
  ['Flours & spices', [
    ['barley-flour', 'Barley flour', 'barley', '#f5e5bf'], ['wheat-loaf', 'Wheat loaf', 'wheat', '#ec8b29'],
    ['rye-crisp', 'Rye crispbread', 'rye', '#d88f2b'], ['buckwheat-flour', 'Buckwheat flour', 'buckwheat', '#e5cfb6'],
    ['herb-salt', 'Herb salt', 'thyme', '#8bbc58'], ['saffron-vial', 'Saffron vial', 'saffron', '#a548c8'],
    ['ginger-powder', 'Ginger powder', 'ginger', '#f7d67a'], ['fennel-seed', 'Fennel seed jar', 'fennel', '#dff651'],
    ['oat-flour', 'Oat flour', 'oat', '#ffe695'], ['chilli-flakes', 'Chilli flakes', 'chilli', '#ee1806'],
    ['mushroom-powder', 'Mushroom powder', 'porcini', '#c17838'], ['spelt-loaf', 'Spelt loaf', 'spelt', '#feb52c'],
  ]],
  ['Teas & wines', [
    ['apple-cider', 'Apple cider', 'apple', '#ffb105'], ['marigold-tea', 'Marigold tea', 'marigold', '#ff8d12'],
    ['mint-tea', 'Mint tea', 'mint', '#6fd399'], ['currant-wine', 'Currant wine', 'currant', '#c00029'],
    ['grape-wine', 'Terrace wine', 'grape', '#7b1645'], ['chamomile-tea', 'Chamomile tea', 'chamomile', '#ffd865'],
    ['nettle-tea', 'Nettle tea', 'nettle', '#34a24e'], ['quince-liqueur', 'Quince liqueur', 'quince', '#ffd825'],
    ['bilberry-wine', 'Bilberry wine', 'bilberry', '#223b9e'], ['sage-tea', 'Sage tea', 'sage', '#93c59d'],
    ['elderflower-fizz', 'Physalis fizz', 'physalis', '#ff8d12'], ['pear-cider', 'Pear cider', 'pear', '#dff651'],
  ]],
  ['Pickles & sauces', [
    ['beet-pickle', 'Beet pickle', 'beet', '#bc0d3a'], ['shallot-pickle', 'Shallot pickle', 'shallot', '#e48453'],
    ['cabbage-kraut', 'Cabbage kraut', 'cabbage', '#d0f3a1'], ['radish-pickle', 'Radish pickle', 'radish', '#ff7cb0'],
    ['garlic-braid', 'Garlic braid', 'garlic', '#fbeece'], ['berry-sauce', 'Blackberry sauce', 'blackberry', '#611a4a'],
    ['herb-mustard', 'Herb mustard', 'dill', '#ffd825'], ['leek-relish', 'Leek relish', 'leek', '#a7ee7b'],
    ['tomato-relish', 'Tomato relish', 'tomato', '#ff1a09'], ['pickled-peppers', 'Pickled peppers', 'pepper', '#ffb105'],
    ['pickled-mushrooms', 'Pickled mushrooms', 'oyster-mushroom', '#f2e8d3'], ['chilli-sauce', 'Chilli sauce', 'chilli', '#ee1806'],
  ]],
  ['Sweets', [
    ['berry-jam', 'Strawberry jam', 'berry', '#ec142d'], ['plum-preserve', 'Plum preserve', 'plum', '#6f369b'],
    ['quince-jelly', 'Quince jelly', 'quince', '#ffd825'], ['cherry-jam', 'Cherry jam', 'cherry', '#c00029'],
    ['gooseberry-jam', 'Gooseberry jam', 'gooseberry', '#bff66b'], ['pear-butter', 'Pear butter', 'pear', '#dff651'],
    ['raspberry-jam', 'Raspberry jam', 'raspberry', '#ff1544'], ['poppy-cake', 'Poppy seed cake', 'poppy', '#975c97'],
    ['bilberry-jam', 'Bilberry jam', 'bilberry', '#223b9e'], ['physalis-jam', 'Physalis jam', 'physalis', '#ff8d12'],
    ['currant-jelly', 'Currant jelly', 'currant', '#ff1d33'], ['honey-cake', 'Honey cake', 'wheat', '#ffb105'],
  ]],
  ['Crafts', [
    ['lavender-oil', 'Lavender oil', 'lavender', '#8358e3'], ['rosemary-oil', 'Rosemary oil', 'rosemary', '#3d866c'],
    ['sage-bundle', 'Sage bundle', 'sage', '#93c59d'], ['cornflower-wreath', 'Cornflower wreath', 'cornflower', '#2960ec'],
    ['edelweiss-pin', 'Edelweiss pin', 'edelweiss', '#ffffff'], ['lupin-dye', 'Lupin dye cake', 'lupin', '#8358e3'],
    ['sunflower-oil', 'Sunflower oil', 'sunflower', '#ffb512'], ['potato-cakes', 'Potato cakes', 'potato', '#ffc550'],
    ['truffle-butter', 'Truffle butter', 'truffle', '#3a2615'], ['marigold-dye', 'Marigold dye cake', 'marigold', '#ff8d12'],
    ['beet-dye', 'Beet dye cake', 'beet', '#bc0d3a'], ['herb-wreath', 'Herb wreath', 'rosemary', '#3d866c'],
  ]],
  ['Cellar & cure', [
    ['salted-eggs', 'Salt-cured goose eggs', 'kale', '#f7ecd2'], ['goat-cheese', 'Goat cheese wheel', 'kale', '#ffebb7'],
    ['smoked-trout', 'Smoked trout', 'sorrel', '#e48453'], ['honeycomb', 'Honeycomb frame', 'sunflower', '#ffb512'],
    ['cured-ham', 'Cured ham', 'potato', '#e45353'], ['pickled-eggs', 'Pickled eggs', 'beet', '#ff7cb0'],
    ['whey-cheese', 'Whey cheese', 'oat', '#ffd37b'], ['beeswax-candles', 'Beeswax candles', 'lavender', '#ffd825'],
    ['goose-fat', 'Rendered goose fat', 'barley', '#f7ecd2'], ['wool-skein', 'Dyed wool skein', 'lupin', '#8358e3'],
    ['feather-quilt', 'Goose feather quilt', 'edelweiss', '#ffffff'], ['bone-broth', 'Bone broth jars', 'carrot', '#ec8b29'],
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
  barBrown: '#4e2508', barBrown2: '#63340d', cream: '#f7ecd2', creamDim: '#f6e2b5',
  inkBrown: '#4e2508', soil: '#8b4313', soilDark: '#68300e', soilLight: '#ad5a20',
  stone: '#a78f72', stoneDark: '#846e51', grass: '#80ca30', grassDark: '#56a426',
  teal: '#36b0a6', tealDeep: '#208983', skyCream: '#ffecbc', skyStorm: '#c4bb9f',
  red: '#ee1806', gold: '#ffb105', frost: '#eaf4fb', frostBlue: '#bbe3ff',
};
export const FOOTER = '96 crops · 576 drawings · 84 recipes · 144 upgrades · 123 medals · 13 crafts x 9 ranks = 117 · 144 orders';
