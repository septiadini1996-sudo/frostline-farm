# frostline-farm

[![make.fun · best-farming-game-20261210-0800](https://make.fun/badge/best-farming-game-20261210-0800.svg)](https://make.fun/bounty/best-farming-game-20261210-0800?utm_source=github&utm_medium=readme&utm_campaign=best-farming-game-20261210-0800)
[![rank](https://make.fun/badge/best-farming-game-20261210-0800/septiadini1996-sudo/frostline-farm/rank.svg)](https://make.fun/bounty/best-farming-game-20261210-0800/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-farming-game-20261210-0800)
[![reward](https://make.fun/badge/best-farming-game-20261210-0800/septiadini1996-sudo/frostline-farm/reward.svg)](https://make.fun/bounty/best-farming-game-20261210-0800?utm_source=github&utm_medium=readme&utm_campaign=best-farming-game-20261210-0800)

# FROSTLINE — 80 crops x 6 stages = 480 drawings, 48 recipes, 92 upgrades, 123 medals, 65 ranks, 144 orders

**The frost takes one terrace every night. Plant high for the sun, harvest before the white line.**

A terraced alpine farming game for the browser. Six stone terraces climb a
mountain farm; every night the frost line descends one terrace from the top.
High terraces grow sun-sweet crops that sell for more — and freeze first.
Each evening the decision panel prices your choices from the real state of
your fields: pick the threatened row green, raise a stone wall to hold the
frost one night, or let the frost mulch the crop into +25% yield.

- Plough first: meadow plots must be ploughed into fresh furrows before
  seed goes in — plot cycle meadow, ploughed, sown, growing, ripe
- 80 crops in 10 families x 8 kinds, 6 growth stages each (480 growth drawings)
- 48 kitchen recipes on 6 shelves: dried, flours & spices, teas & wines, pickles & sauces, sweets, crafts
- 92 upgrades in 7 branches, 144 village orders, 123 medals, and 13 crafts x 5 ranks = 65 craft ranks
- Wide edge-to-edge terraces over a meltwater valley: frost mill wheel
  turning beside the frost gauge, snow geese, a dock, market cart, well
- 4 animals (goats, hens, ducks, snow geese), 10 neighbour farms on the board
- Day/season/year calendar, weather forecast, energy, seed pouch, harvest basket
- Season ledger with itemised sales and a village board; a full almanac

Play: serve `game/` with any static server (`node serve.ts`), open
`game/index.html`. Keys: arrows/WASD move, Space use tool, 1–5 tools,
Q change seed, Z/X/C answer the frost decision, N sleep, B sell at the
stall, Tab almanac, L ledger. Mouse clicks work on plots too.

Screenshots are deterministic renders of the game's own code
(`?shot=cover|storm|ledger|almanac`, captured by `tools/capture.mjs`).
Engine selftest: `node selftest.mjs`.

MIT licensed. Original art, names and fiction.
