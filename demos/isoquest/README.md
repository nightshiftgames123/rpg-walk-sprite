# Iso Quest

A small browser game made only with this skill's libraries: Eldrin walks through **Brightwater Village**
(isometric buildings from `rpgisotown`, ground from `rpgisoground`, villagers made with `rpgChar` presets) and,
through the glowing gate on the east road, into **Gravenspire** (the evil iso set in `rpgisodark`), fighting
slimes, bats, skeletons, ghosts and cultists up to the necromancer.

- Play: serve this folder with any static server and open `index.html`. Arrows or WASD to move, Space or J to attack;
  on a phone, drag on the left half to move and tap the right half to attack. Add `#debug` for `window.__quest`.
- Buildings are drawn at 5x with full detail (`ISO_CFG`), so a door is taller than a character; trees at 3x, props at 2x.
  The maps are 56 x 56 tiles and the game draws only the ground tiles on screen.
- Maps, buildings, villagers and monsters are in `layout.js`. `node build.js` rebuilds `assets/` (about 2 minutes);
  `REUSE=1 node build.js` only rewrites the data.
- `game.js` is plain canvas code: iso depth sorting against building footprints, collision with buildings, water and
  lava, poison that burns, enemy chase and attack, the boss raising skeletons, drops, respawn and the win banner.
