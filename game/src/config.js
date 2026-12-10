// FROSTLINE constants: canvas, terraces, crops, tools, palette.
export const W = 1280, H = 800;
export const TOP_H = 46, BANNER_H = 40, BOT_Y = 664, FOOT_Y = 766;
export const ROWS = 6, COLS = 8;
// Terrace geometry: row 0 is the highest (frost reaches it first).
export const TERRACE = { x: 96, y: 286, w: 792, rowH: 47, gap: 7 };
export const CROPS = [
  { id:'barley',    name:'Barley',    days:3, seed:4,  price:11, hardy:2, leaf:'#7fae4c', fruit:'#e8c766', kind:'grain' },
  { id:'potato',    name:'Potato',    days:4, seed:5,  price:15, hardy:3, leaf:'#5d9247', fruit:'#c99a5b', kind:'root' },
  { id:'cabbage',   name:'Cabbage',   days:4, seed:6,  price:18, hardy:3, leaf:'#8fbf6a', fruit:'#b7dc9a', kind:'head' },
  { id:'carrot',    name:'Carrot',    days:3, seed:4,  price:13, hardy:2, leaf:'#6aa84f', fruit:'#e8842c', kind:'root' },
  { id:'berry',     name:'Strawberry',days:5, seed:9,  price:30, hardy:1, leaf:'#4e8f4a', fruit:'#d93a3a', kind:'berry' },
  { id:'saffron',   name:'Saffron',   days:6, seed:14, price:52, hardy:1, leaf:'#7a9a52', fruit:'#9a5fb0', kind:'flower' },
  { id:'sunflower', name:'Sunflower', days:5, seed:8,  price:27, hardy:1, leaf:'#5f9a44', fruit:'#f2b01e', kind:'flower' },
  { id:'pumpkin',   name:'Pumpkin',   days:6, seed:10, price:36, hardy:2, leaf:'#679c46', fruit:'#e06a1c', kind:'head' },
  { id:'kale',      name:'Kale',      days:3, seed:5,  price:16, hardy:4, leaf:'#3f7d5a', fruit:'#5da87e', kind:'leafy' },
  { id:'beet',      name:'Beet',      days:4, seed:6,  price:19, hardy:3, leaf:'#7d4a6e', fruit:'#a02c4a', kind:'root' },
  { id:'thyme',     name:'Thyme',     days:4, seed:7,  price:24, hardy:4, leaf:'#8aa86b', fruit:'#c9b8e8', kind:'herb' },
  { id:'wheat',     name:'Wheat',     days:4, seed:5,  price:16, hardy:2, leaf:'#a8b45a', fruit:'#e5c15c', kind:'grain' },
];
export const cropById = (id) => CROPS.find(c => c.id === id);
export const TOOLS = [
  { id:'hoe',    name:'Hoe',    key:'1' },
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
export const FOOTER = '12 crops · 60 growth drawings · 3 animals · 8 upgrades · 9 medals · 6 neighbour farms';
