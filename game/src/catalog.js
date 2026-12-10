// FROSTLINE upgrade catalogue (v3.7): 144 buyable upgrades in 7 branches.
// Each has a real crown cost and a real stat effect the engine applies:
// energy (daily stamina), price (stall bonus %), frost (hardiness shield),
// kitchen (goods value %), orders (order pay %), yield (harvest bonus %).
const BRANCHES = [
  ['Stonework', 'frost', 24, ['Low wall', 'High wall', 'Double wall', 'Wall lanterns', 'Buttress', 'Coping stones', 'Frost gate', 'Wall walk', 'Stone store', 'Terrace stairs', 'Retaining arch', 'Wall braziers', 'Ice shed', 'Summit wall', 'Wall chapel', 'Frost crown', 'Wind baffles', 'Snow fences', 'Terrace parapet', 'Gate towers', 'Heated coping', 'Avalanche posts', 'Ridge beacon', 'Crown of stone']],
  ['Glass & heat', 'frost', 24, ['Cold frame', 'Glasshouse', 'Stove pipe', 'Hot beds', 'Glass roof', 'Heat stones', 'Lantern row', 'Steam bench', 'Solar wall', 'Frost cloth', 'Ember store', 'Glass annex', 'Heat pipes', 'Winter garden', 'Glass tower', 'Sun trap', 'Seed nursery', 'Mist bench', 'Thermal curtains', 'Coal store', 'Glass cloches', 'Heated gutters', 'Orangery', 'Sun court']],
  ['Water', 'yield', 20, ['Rain barrel', 'Ditch', 'Cistern', 'Drip lines', 'Stream gate', 'Water wheel', 'Mist pipes', 'Spring tap', 'Ice pond', 'Channel stones', 'Mill race', 'Fountain court', 'Snowmelt tank', 'Sluice boards', 'Fish ladder', 'Pond aerator', 'Well house', 'Irrigation arches', 'Reservoir', 'Mill pond']],
  ['Tools', 'energy', 24, ['Sharp share', 'Iron plough', 'Wide hoe', 'Seed drill', 'Cable cart', 'Hand cart', 'Scythe rack', 'Watering rig', 'Tool shed', 'Forge bench', 'Sled', 'Crane arm', 'Pulley line', 'Workshop', 'Steam winch', 'Summit lift', 'Broadfork', 'Wheel hoe', 'Seed trays', 'Harvest crates', 'Pruning tower', 'Soil auger', 'Cart rails', 'Grand workshop']],
  ['Kitchen', 'kitchen', 20, ['Drying racks', 'Jam copper', 'Smoke house', 'Oil press', 'Flour mill', 'Pickle cellar', 'Tea loft', 'Wine press', 'Sweet kitchen', 'Craft bench', 'Still room', 'Grand pantry', 'Cheese cave', 'Curing room', 'Honey extractor', 'Egg store', 'Root cellar', 'Bakery oven', 'Fermenting crocks', 'Festival kitchen']],
  ['Animals', 'yield', 12, ['Beehives', 'Hen coop', 'Goat pen', 'Duck pond', 'Mule stable', 'Sheep fold', 'Pigeon loft', 'Alpaca paddock', 'Goose yard', 'Pig sty', 'Trout pond', 'Winter barn']],
  ['Market', 'price', 20, ['Market stall', 'Painted sign', 'Cart awning', 'Price board', 'Village board', 'Order book', 'Festival booth', 'Delivery sled', 'Merchant bell', 'Guild seal', 'Fair pavilion', 'Crown charter', 'Night market', 'Ledger office', 'Sample counter', 'Auction bell', 'Caravan pitch', 'Guild hall', 'Royal warrant', 'Crown market']],
];
export const UPGRADES = [];
for (const [branch, stat, count, names] of BRANCHES)
  for (let i = 0; i < count; i++)
    UPGRADES.push({
      id: `${branch.toLowerCase().replace(/[^a-z]+/g, '-')}-${i + 1}`,
      name: names[i], branch, stat, tier: i + 1,
      cost: 60 + i * 55 + (i * i) * 6,
      amount: stat === 'energy' ? 4 : 2,
      effect: stat === 'energy' ? '+4 daily energy' : `+2% ${stat}`,
    });
export const upgradeById = (id) => UPGRADES.find(u => u.id === id);
