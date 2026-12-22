# Isometric buildings, ground tiles and maps

A second camera: isometric 2:1 buildings for town maps and strategy or city-builder views. `rpgiso.px.js` is a small 3D-to-pixel engine and `rpgisotown.px.js` uses it for 24 buildings (sprites `iso_*`, sheet `iso_town`):
- cottage_blue, house_red, house_teal, shop_corner, watchtower, cottage_thatch
- townhouse_purple, chapel_dome, hall_blue, windmill, house_green, church
- guildhall, inn, tower_round, cottage_ivy, clockhall, farmhouse
- shop_teal, cabin, shop_purple, observatory, market, castle

Every building with a chimney or a flag also gets `<name>_live`, an 8-frame animation at 10 fps (13 of them) with smoke rising and drifting from each chimney and flags waving. It is 16 px taller at the top for the smoke; its anchor is in `ISO_ANCHOR`. `isoMap` uses the live versions unless you pass `live: false`.
`iso_windmill_turning` is the windmill as an animation: the sails turn a quarter turn over 8 frames at 10 fps and loop seamlessly. Any building can be animated the same way: give `isoBuilding` `frames` and `fps`, and its function gets the frame number as a second argument.

Colors are hex ramps (`ISO_R.blue`, `ISO_R.stone`...), so the file needs no palette keys and mixes with every other lib.

Make a new one with `isoBuilding(name, { X, Y, w, h }, (B) => { ... })` (footprint X x Y, canvas w x h). World axes: x to the lower right, y to the lower left, z up, 1 unit = 1 px. The +y wall is the lit left wall, the +x wall the shaded right wall. Parts are painted back to front in call order:
- `B.box(x, y, z, w, d, h, { L, R, T, Lops, Rops })`: walls. L and R are materials (`isoMat.plaster({ bay, floors })` timber frame, `isoMat.stone()`, `isoMat.brick()`, `isoMat.logs()`, `isoMat.planks()`, `isoIvy(mat)`). The ops lists put openings on them: `{ u, v, w, h, kind }` with kind win (options box, shutters), door, arch, shop, round, clock, banner, sign; u is measured from the wall's left edge on screen, v from the bottom.
- Roofs: `B.gable(x, y, z, w, d, rh, { axis: "x" | "y", roof, kind: "thatch", dormers: [u...], ops })` and `B.hip(...)`. Both return a cut function: pass it to a chimney or a tower so the part is hidden where it enters the roof.
- Round parts: `B.cyl`, `B.cone`, `B.dome` and `B.round(cx, cy, z0, z1, radius(z), paint)` for any turned shape (the windmill's tapered tower).
- Details: `B.chimney`, `B.crenels`, `B.ringCrenels`, `B.awning` / `B.awningR`, `B.lean` / `B.leanR` (porch roofs on posts), `B.stairs`, `B.sails`, `B.flag`, `B.finial` (ball or cross), `B.bush`, `B.pine`, `B.barrel`, `B.crate`, `B.produce`, `B.fence`, `B.post`.

Ground tiles (rpgisoground.px.js, include it after rpgiso or rpgisotown):
- 32x16 diamonds standing on a 6 px soil block that shows at the map's front edges.
- Corner-matched pair sets like the flat autotiles: `ig_grass_path`, `ig_grass_cobble`, `ig_grass_water`, `ig_grass_sand`, `ig_sand_water`, `ig_grass_field`, `ig_grass_plaza`, `ig_cobble_plaza`. Water sets are 4-frame anims at 5 fps.
- Tile i (0-15) is the corner mask: 1 top, 2 right, 4 bottom, 8 left corner of terrain b. 16-17 are plain a with flowers or pebbles, 18-19 plain b with details.
- Make another pair with `isoGroundSet(name, a, b)`. Terrains: grass, path, cobble, sand, water, field, plaza.
- Props: `iso_pine`, `iso_oak`, `iso_bush`, `iso_well`, `iso_lamp`, `iso_cart`, `iso_bench` (sheet `iso_props`).

`isoMap(name, { corners, key, buildings, props })` builds a whole map scene.
- `corners` is a grid of terrain letters, one per tile corner; a row is world y and a column is world x, so it shows rotated 45 degrees on screen.
- Buildings and props are `[sprite, wx, wy]` with 16 world units per tile. They stand on the ground and are drawn back to front.
- A tile whose corners mix three or four terrains (a path meeting the road at a grass verge) is made for the map on the fly.
- Example: examples/isotown.px.js (docs/iso_town_map.png: 14 buildings, roads, a plaza with a well, a lake shore and a crop field); tile sets: docs/iso_ground.png.

For game engines: `node tilesets/export_iso.js` writes tilesets/iso/ with a Tiled .tsx and a Godot 4 .tres per ground set, isometric with corner terrains and water animations, plus the building and prop sheets with buildings.json (anchors for standing them on cells). See tilesets/README.md.

Every building is a few lines in rpgisotown.px.js, so a new roof color, an extra floor or more windows is a small edit. Preview: docs/iso_town.png.

## Big buildings: scale

Buildings can be drawn bigger, so characters fit their doors. Set `globalThis.ISO_CFG = { scale: 5, treeScale: 3, propScale: 2 }` before including the iso libs (or give one building `scale` in its options). At scale 5 a door is about 45 px tall, a little taller than a 42 px character.
- Shapes grow with the scale. Bricks, stones, shingles, planks and plaster keep a fine pixel size, and window frames, beams and edges stay about 2 px thick, so a big building has more detail rather than bigger pixels.
- Props marked `prop: true` (well, lamp, bench, cart, bush, grave, brazier, skull pike) use `propScale`; trees (`prop: "tree"`) use `treeScale`.
- `ISO_ANCHOR[name]` gains `S`. The footprint in map units is `X * S` by `Y * S`, and `smoke` lists the chimney tops in px from the footprint corner, so a game can draw its own smoke. Scaled buildings get no `_live` versions.
- Big maps: `isoMap(name, { corners, key, tiles: true })` makes no scene. It fills `ISO_TILES[name]` with the tile name of every cell (row by row), and a game draws the tiles on screen itself.

## The evil town in isometric (rpgisodark.px.js)

Include after rpgisotown and rpgisoground.
- Terrains `ash` (dead ground with bone chips), `flag` (black flagstones), `lava` and `poison` (both 4-frame anims), with sets `ig_ash_flag`, `ig_ash_lava`, `ig_ash_poison`, `ig_flag_lava`; `isoMap` takes them like the others (`key: { a: "ash", s: "flag", l: "lava", x: "poison" }`).
- Buildings with glowing windows: `iso_dark_spire`, `iso_dark_cathedral`, `iso_dark_house` (green glow, chimney), `iso_dark_house_red`, `iso_dark_tower` (red flag), `iso_dark_crypt`; the house and tower get `_live` versions too. Props: `iso_dead_tree`, `iso_grave`, `iso_skullpike`, `iso_brazier` (purple fire, animated). Sheet `iso_dark`.
- `glowing(ramp, fn)` wraps a building function so its windows use a glow ramp (`ISO_R.glow_green`, `glow_red`, `glow_purple`); `ISO_R.obsidian` and `ISO_R.bone` are the dark stone and bone ramps.

## A playable iso game: demos/isoquest/

Iso Quest puts characters on these maps, with buildings at scale 5 so the hero can walk up to the doors: a village and the dark town, villagers who talk, monsters and cultists, a necromancer boss, and one hero to move and fight with. `demos/isoquest/layout.js` holds the maps, `build.js` turns them into tile and character sheets, one image per building, and data (`console.log("TILES" + ...)` and `console.log("ANCHORS" + ...)` in the generated .px.js hand the tile grid and the anchors to the build), and `game.js` shows how to draw characters among iso buildings: sort buildings by their front corner (wx + wy + X + Y) and draw each character after the last building it overlaps on screen and stands in front of (x >= wx + X or y >= wy + Y).

