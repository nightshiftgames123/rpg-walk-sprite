# Places: flat 3/4-view tiles and props

All these sets use the 32 px grid, the 3/4 view and light from the top left, and mix with the characters in one scene. Timing rule for every animation: use 4, 5, 8, 10 or 20 fps.

## Tiles: rooms for the characters

`lib/rpgtiles.px.js` draws interior tiles and props in the same style (32 px grid, 3/4 view,
light from the top left, same outline and palette). Its color keys never clash with `rpgchar`,
so include both in one file. Example: `examples/tavern.px.js` (the party in a tavern).

```js
include("/home/you/.claude/skills/rpg-walk-sprite/lib/rpgchar.px.js")
include("/home/you/.claude/skills/rpg-walk-sprite/lib/rpgtiles.px.js")
rpgChar("lorian", { preset: "lorian", anims: ["idle"] })
scene("inn", { w: 320, h: 256, bg: "#14100d" },
  ...tavRoom(10, 8, ["shelf", "wall", "window", "wall", "wall", "door"]),   // walls, floor, edges
  stamp("tav_fireplace", 128, 0), stamp("tav_table", 200, 150), stamp("lorian_idle_down", 140, 90))
```

| Asset | Size | Notes |
|---|---|---|
| `tav_floor_0..2` | 32x32 | plank floor, three variants (tavRoom mixes them) |
| `tav_wall`, `tav_wall_window`, `tav_wall_shelf`, `tav_door` | 32x64 | back wall: timber frame, plaster, wainscot |
| `tav_fireplace` | 64x72 | animated fire with glow; stand it on the wall, the hearth reaches the floor |
| `tav_table` 48x30, `tav_stool` 14x14, `tav_bar` 32x40 (tile it), `tav_barrel` 18x24, `tav_crate` 20x20 | | furniture |
| `tav_rug` 72x40, `tav_mug`, `tav_plate`, `tav_candle` (animated) | | details |

Rules for scenes: stamp things in order of where they touch the floor (farther first), so people
stand in front of tables behind them; put a `shade: true` layer with flat ellipses under furniture
and feet for contact shadows. A character's feet are 42 px below the stamp's y.

To add a new set (forest, dungeon, market), follow the same pattern: a new key range in `pal`
that doesn't clash, tiles at 32 px, props with `outline: "0"`, and a `<set>Room`-style builder.

## Outdoor village (rpgvillage.px.js)

`lib/rpgvillage.px.js`: daytime village tiles and props, same grid, view and light. Shared keys have
the same colors as in `rpgtiles`; its own keys are symbols, so all three libs can go in one file.
Example: `examples/village.px.js`.

The ground is painted from a map, one char per 32 px cell: `.` grass, `p` dirt path, `c` cobblestone,
`w` water. Borders come out ragged and shaded (grass lip over paths, bank and foam on water), so no
edge or corner tiles are needed.

```js
include(".../lib/rpgvillage.px.js")
const MAP = ["........", "pppppppp", "..cccc.w", "..cccc.w"]
scene("square", { w: 256, h: 128, bg: "#4f8a3f" },
  ...vilWaterStamps(MAP),                    // animated water under every w cell (and its neighbours)
  vilGroundStamp("square_ground", MAP),      // the ground, painted once as its own sprite
  vilShadows([[100, 98, 20, 4]]),            // contact shadows: [cx, cy, rx, ry?]
  stamp("vil_well", 80, 50), stamp("lyra_idle_left", 120, 50))
```

| Asset | Size | Notes |
|---|---|---|
| `vil_grass_0..2`, `vil_path`, `vil_cobble`, `vil_water` (animated) | 32x32 | single tiles for tilemaps |
| `vil_house` 96x96, `vil_house_small` 64x96, `vil_house_stone` 96x96 | | roof seen from above, front wall; door at the bottom edge |
| `vil_smoke` 16x28 | | animated chimney smoke |
| `vil_tree` 56x72, `vil_pine` 36x64, `vil_bush`, `vil_flowers`, `vil_rock`, `vil_stump` | | nature |
| `vil_fence` 32x22 (tile it), `vil_fence_end`, `vil_well` 40x52, `vil_stall` 64x56, `vil_lamp`, `vil_sign`, `vil_hay`, `vil_woodpile` | | village props |

`vilHouse(c, W, { roof: [4 keys dark->light], wall: "plaster" | "stone", door: x, chimney })` draws a
house of any width for new variants. Use `vilGroundStamp`, not `vilGround` directly, in animated
scenes: function items repaint on every frame.

## Evil town (rpgdark.px.js)

`lib/rpgdark.px.js`: a sinister town at night, same grid, view and light (moonlight from the top
left). Its own keys are Greek letters (`α`..`ω`, `Ω`, `Θ`), so it never clashes with the other libs.
Example: `examples/darktown.px.js`.

Ground map chars: `.` ashen dead ground (cracks, dead tufts, bone shards), `c` black flagstones,
`x` poison pool, `l` lava. Pools get glowing rims and banks automatically.

```js
include(".../lib/rpgdark.px.js")
scene("dark", { w: 384, h: 320, bg: "#17120f" },
  ...drkPoolStamps(MAP),                      // animated drk_ooze / drk_lava under x and l cells
  drkGroundStamp("dark_ground", MAP),
  drkShadows([[192, 178, 74, 5]]),
  stamp("drk_cathedral", 120, 0), stamp("drk_runes", 156, 206))
```

| Asset | Size | Notes |
|---|---|---|
| `drk_ground_0..1`, `drk_flagstone`, `drk_ooze`, `drk_lava` (animated) | 32x32 | single tiles |
| `drk_spire` 48x160, `drk_cathedral` 144x176 | | gothic towers with crocketed spires, glowing lancet and rose windows |
| `drk_house` / `_purple` / `_red` | 64 or 56 x104 | crooked houses, jutting upper floor, windows glow green / purple / red |
| `drk_deadtree`, `drk_bush` (thorns) | | nature |
| `drk_grave`, `drk_grave_cross`, `drk_fence` (spiked iron, tile it), `drk_skullpike`, `drk_bones`, `drk_crow` | | graveyard |
| `drk_brazier` (purple fire), `drk_cauldron` (bubbling), `drk_banner` (waving), `drk_runes` 72x36, `drk_lantern` (witch-light) | | animated, glowing |
| `drk_crystal`, `drk_gargoyle` | | glowing shard, statue with red eyes |

Helpers for new pieces: `drkSpireRoof(c, cx, top, bot, half)`, `drkLancet(c, x, y, w, h, keys)`,
`drkStones(c, x, y, w, h)`, `drkPinnacle`, `drkHouse(c, W, { glow, lean })`.

## Dungeon (rpgdungeon.px.js)

`lib/rpgdungeon.px.js`: a dungeon interior in the tavern's layout (back wall two tiles tall, then
floor). Shared keys match rpgtiles and rpgdark; its own keys are Cyrillic. Example:
`examples/dungeon.px.js` (the party fights a necromancer's ritual; it also uses `drk_runes`).

```js
scene("crypt", { w: 384, h: 288, bg: "#0e0a14" },
  ...dunRoom(12, 9, ["torch", "wall", "cell", "door", "chains", "crack", ...]),
  stamp("dun_altar", 166, 72), stamp("dun_spikes", 96, 160))
```

| Asset | Size | Notes |
|---|---|---|
| `dun_floor_0..2` | 32x32 | worn slabs |
| `dun_wall`, `dun_wall_torch` (animated), `dun_wall_chains`, `dun_wall_cell`, `dun_wall_crack`, `dun_door` | 32x64 | back wall |
| `dun_stairs`, `dun_spikes` (animated trap) | 32x32 | floor pieces |
| `dun_pillar` 22x76, `dun_altar` 52x36, `dun_chest`, `dun_chest_open` (glowing gold), `dun_coins` | | furniture and treasure |
| `dun_skeleton`, `dun_cobweb` (flip for other corners), `dun_puddle`, `dun_blood` | | details |

## More dungeon and town pieces

- Dungeon (`rpgdungeon.px.js`): `dun_coffin`, `dun_sarcophagus`, `dun_portal` (animated rift), `dun_lever_off` / `dun_lever_on`, `dun_treasure`, `dun_statue`, `dun_brazier` (animated), `dun_pit`, `dun_bone_throne`.
- Town (`rpgvillage.px.js`): `vil_cart`, `vil_statue`, `vil_bench`, `vil_planter`, `vil_signpost`, `vil_city_wall` (tile it), `vil_gate` 96x96 (gatehouse with banners), and animals `vil_chicken`, `vil_cat` (animated).
- Scenes: `examples/gate_crypt.px.js` has `gate` (a town square inside the walls) and `crypt` (a lich at a portal).

## Cities

City pieces build larger scenes from the same sets:
- Bright city (`rpgvillage`): `vil_castle` 176x184 (keep, towers, banners, portcullis gate at x 88),
  `vil_tower` 40x112, `vil_fountain` 52x40 (animated), `vil_bridge` 80x44 (lay it across a
  vertical river, deck at y 6..18), `vil_house_blue`, `vil_banner` (animated). Helpers `vilBlocks`,
  `vilCrenels`, `vilConeRoof`. Example: `examples/capital.px.js` (640x384, guards and townsfolk made
  with plain rpgChar options).
- Dark city (`rpgdark`): `drk_wall` 32x56 (spiked battlement, tile it), `drk_bridge` 80x44 over lava.
  Example: `examples/darkcity.px.js` (the villains' citadel, a ritual square, the heroes sneaking in).

## Interiors (rpginterior.px.js)

Include `rpgtiles.px.js` first (it reuses the tavern's keys and floor), then `rpginterior.px.js`. Same 32 px grid, walls 32x64.

- Castle: `int_floor_marble_0/1`, `int_carpet` and `int_carpet_end` (red runner, tiles top to bottom), walls `int_wall_castle`, `_banner`, `_window` (stained glass), `_torch` (animated), `int_throne` 44x58, `int_pillar` 24x84, `int_armor`, `int_candelabra` (animated).
- Home: walls `int_wall_home`, `_window` (curtains), `_picture`; `int_bed`, `int_wardrobe`, `int_bookshelf`, `int_table_round`, `int_chair`, `int_plant`, `int_rug_round`.
- Shop: `int_counter` (tile it), `int_shelf_potions`, `int_weapon_rack`, `int_shield_wall`, `int_sack`, `int_scales`.
- `intRoom(cols, rows, walls, "castle" | "home")` lays floor and walls (walls[x]: wall, window, banner, torch, picture, door); `intShadows([[x, y, rx, ry], ...])` adds soft contact shadows.
- Scenes: `examples/throne.px.js` has `throne` (the court receives the party) and `shop`.

Characters: the `crown: true` option adds a gold crown; presets `king`, `queen`, `guard`, `maid` and `merchant` join the heroes and villains (`docs/royals.png`).

More characters: the `hat: true` option adds a tall pointed hat (color role `hat`: hat, shade, band). Presets `wizard` (ally), and villains `witch`, `lich`, `orc`, `bandit`, `darkelf` (`docs/villains2.png`; scene `examples/rogues.px.js`).

## Forest, snow and desert (rpgbiomes.px.js)

Include `rpgvillage.px.js` first (shared noise, grass, dirt, water, trees), then `rpgbiomes.px.js`.

- `bioGroundStamp(name, map, { seed })` paints a ground from strings, one char per 32 px cell: `s` snow, `i` ice, `d` sand, `f` forest floor, `p` dirt path, `w` water (put `vilWaterStamps(map)` before it). Higher ground (snow, forest) casts a lip onto lower ground (sand, path, then ice and water). Single tiles: `bio_snow_0/1`, `bio_ice_0/1`, `bio_sand_0/1`, `bio_forest_0/1`.
- Forest: `bio_oak` 72x92, `bio_log`, `bio_mushrooms`, `bio_fern`, `bio_rock_moss`, `bio_campfire` (animated), `bio_tent`, `bio_bedroll`.
- Snow: `bio_pine_snow`, `bio_tree_bare`, `bio_rock_snow`, `bio_snowman`, `bio_ice_crystal`, `bio_drift`.
- Desert: `bio_cactus`, `bio_cactus_small`, `bio_palm` 64x78, `bio_ruin_pillar`, `bio_ruin_arch`, `bio_rock_desert`, `bio_bones`, `bio_obelisk`.
- `bioShadows([[x, y, rx, ry], ...])` for soft contact shadows. Scenes: `examples/biomes.px.js` has `forest`, `snowfield` and `oasis`.

## Coast and caves (rpgcoast.px.js)

Include after rpgvillage, rpgbiomes, rpgmonsters and rpgbeasts. Own keys are Devanagari letters.
- Beaches use `bioGroundStamp` with "d" sand and "w" water plus `vilWaterStamps`. Coast props `cst_*`: pier (48x96, runs north into the sea), rowboat (bobs), ship (116x112, sails billow), lighthouse (beam sweeps, glows), net, anchor, rock_surf, shells, starfish, sandcastle, gull (flies left), waves (a foam strip).
- Caves: `cavGroundStamp(name, map, {seed})` with "c" cave floor, "r" raised rock (dark top with a lit rim and a 14 px cliff face over lower ground), "m" mine dirt and "w" water; `cavShadows`. Tiles cav_floor_0/1 and cav_wall. Props `cav_*`: stalagmite(_small), boulder, crystal and crystal_purple (pulse, glow), ore, mushrooms_glow, rails_h/rails_v, minecart, support (timber frame), lantern (hang it under a support), pickaxe, drip.
- Creatures (mon_X plus mon_X_flash, face left): crab, merfolk (trident), serpent (58x52, rises from water), troll (club), beetle (crystal back).
- Scenes: examples/coast.px.js has `harbor` and `mine` (docs/harbor.png, docs/mine.png, docs/coast_tiles.png).
