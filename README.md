# FROSTLINE

**The frost takes one terrace every night. Plant high for the sun, harvest before the white line.**

A terraced alpine farming game for the browser. Six stone terraces climb a
mountain farm; every night the frost line descends one terrace from the top.
High terraces grow sun-sweet crops that sell for more — and freeze first.
Each evening the decision panel prices your choices from the real state of
your fields: pick the threatened row green, raise a stone wall to hold the
frost one night, or let the frost mulch the crop into +25% yield.

- 12 crops in 6 families, 5 growth stages each (60 growth drawings)
- 3 animals (goats, hens, ducks), 8 upgrades, 9 medals, 6 neighbour farms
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
