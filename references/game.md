# A whole game: Spires of Night

`game/` is a small browser action RPG made only from these libraries, and a worked example of taking the art into a game.

- `game/build/layout.js` holds the maps: props, ground, solid boxes, NPCs, enemies, chests, spikes and exits.
- `node game/build/build.js` writes `game/build/game.px.js`, runs pxl once (about 50 s), and copies to `game/assets/`: each map's ground and floor decals as a PNG strip, one `char_<name>.png` per character (4 columns x 20 rows of 32x44: walk, idle, attack, cast, hurt, each down/up/left/right), an `atlas.png` of solid props, monsters, items and effects, and `data.js` with frame rects, solids and blocked cells.
- `game/game.js` is the plain canvas game: four heroes, seven enemy types, a necromancer boss, keys, chests, spikes, potions, WebAudio sound and music, saving, keyboard and touch.
- Open `game/index.html` through any static server. Add `#debug` to the URL to get `window.__spires` for scripted tests.
