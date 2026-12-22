---
name: rpg-walk-sprite
description: Make 4-direction RPG character sprite sheets with walk, idle, attack, cast, hurt and death animations, from presets (heroes Lorian the bard, Benja the adventurer, Lyra the sorceress, Eldrin the elf knight; villains necromancer, dark knight, vampire, goblin, cultist) or mix-and-match hair, ears, outfit, scarf, cloak, weapon and back item, plus matching tile sets to build places for them: a tavern interior (floor, walls, animated fireplace, bar, tables, barrels) an outdoor village (grass, paths, cobbles, animated water, houses, trees, well, market stall, fences) a dungeon (slab floor, torch-lit walls, cells, chains, iron door, pillars, chests, spike traps, stairs, altar) and an evil town at night (gothic spires, cathedral, crooked houses, poison and lava pools, graves, skull pikes, cauldron, braziers, rune circle) (chibi JRPG / RPG Maker style, 32x44 frames, rows down/up/left/right) with pxl. Use when asked for an RPG hero, NPC, party member or walk-cycle sprite sheet, or for a character "like Lorian" or in the style of the reference sheet.
---

# RPG walk sprites

This skill draws a whole walking character from code: one call gives four 4-frame walk
animations and a 4x4 sheet. It runs on the **pxl** skill (`~/.claude/skills/pxl`), so read
that skill's SKILL.md if you need to change the drawing itself.

`PXL` below means `node ~/.claude/skills/pxl/bin/pxl.js`.
`LIB` means `~/.claude/skills/rpg-walk-sprite/lib/rpgchar.px.js` (absolute path).

## Workflow

1. Write `hero.px.js` in the user's project:
   ```js
   include("/home/you/.claude/skills/rpg-walk-sprite/lib/rpgchar.px.js")   // LIB, written as a full absolute path
   rpgChar("hero", { back: "lute", weapon: "dagger" })
   ```
   That one call makes every animation below.
2. `PXL build hero.px.js`
3. Look at `out/_preview/hero_full.png` (every frame) and the gifs in `out/_preview/`.
4. Hand over `out/hero_full.png` + `.json` (all animations), `out/hero_sheet.png` (walk only,
   128x176, RPG Maker layout) or the per-animation strips in `out/anims/`. For a bigger preview to show people, upscale with
   nearest neighbor: `ffmpeg -i out/hero_sheet.png -vf scale=iw*4:ih*4:flags=neighbor big.png`.

## Presets

The reference characters (sheets in `reference/`) are presets; any option overrides them:

| Preset | Look |
|---|---|
| `lorian` | the default: messy brown hair, olive cloak, vest, lute, curved dagger |
| `benja` | shaggy spiky blond hair, thick knotted blue scarf, cream shirt with leather bracers, satchel, cuffed boots, no weapon |
| `lyra` | long auburn hair, open blue coat with gold edges over a dark laced bodice, violet magic |
| `eldrin` | elf ears, long pale hair, green-gold armor, long embroidered cape, twin blades |

```js
rpgChar("eldrin", { preset: "eldrin" })
rpgChar("dark_eldrin", { preset: "eldrin", colors: { armor: ["#4a4a5a", "#2e2e3a", "#1a1a22"] } })
```

To add a preset, add an entry to `RPG_PRESETS` in `LIB` (options + colors), and its reference
sheet to `reference/`. Every default color in the `pal` call must stay unique: `swap` matches
by color, so two keys sharing a default would recolor together.

## Options

```js
rpgChar(name, {
  preset: "lorian" | "benja" | "lyra" | "eldrin",
  hair: "messy" | "spiky" | "long",
  hairLen: 31,                          // where long hair ends: 31 = hips, 26 = waist (shows the cape)
  ears: "human" | "elf",
  outfit: "vest" | "shirt" | "robe" | "coat" | "armor",   // coat = open robe over a laced bodice
  scarf: true | "big" | false,
  cloakTrim: false,                     // gold embroidery on the cloak (hem band, back emblem)
  back: "lute" | "sword" | "bag" | "none",   // item on the back; bag = satchel at the hip
  weapon: "dagger" | "twin" | "none",  // curved dagger, or two long curved blades
  cloak: true | "long" | false,         // ragged hooded cloak; "long" reaches the ankles
  anims: ["walk", "idle", "attack", "cast", "hurt", "death"],
  fps: { walk: 8, idle: 4, attack: 10, cast: 8, hurt: 10, death: 8 },
  outline: "#1d120c",
  colors: {                             // hex, light -> dark; any role can be left out
    hair: [mid, dark, light], skin: [lit, shadow], eyes: [iris, pupil],
    cloak: [light, mid, dark], tunic: [light, dark], leather: [light, dark],
    pants: [light, dark], boots: [light, dark], trim: [gold, goldDark],
    blade: [light, dark], wood: [light, mid, dark], magic: [sparkle],
    scarf: [light, dark], armor: [light, mid, dark],
  },
})
```

It makes these anims, 4 frames each, for every direction D in down, up, left, right:

| Anim | Name | fps | Notes |
|---|---|---|---|
| walk | `<name>_walk_D` | 8 | pass, step, pass, other step |
| idle | `<name>_idle_D` | 4 | breathing bob, cloak sway |
| attack | `<name>_attack_D` | 10 | wind-up, slash with a white arc, follow-through, recover |
| cast | `<name>_cast_D` | 8 | hands raise, sparkles (`magic` color) |
| hurt | `<name>_hurt_D` | 10 | white hit-flash, knock-back, shake, settle; eyes shut |
| death | `<name>_death` | 8 | side view only, 60 px wide strip, falls back and stays down (`loop: false`) |

Sheets: `<name>_sheet` (walk only, rows down/up/left/right) and `<name>_full` (one row per
anim and direction, in the order walk, idle, attack, cast, hurt x down, up, left, right).
Options: `anims: ["walk", "idle"]` builds only those; `fps: { attack: 12 }` changes speeds.
Several heroes can share one file; colors are applied per character with `swap`, so they never
clash. See `examples/cast.px.js` (all presets plus a showcase scene), `examples/lorian.px.js` and
`examples/variants.px.js`.

## The style (learned from the sheets in reference/)

Keep new parts consistent with these rules:

- **Proportions**: chibi. Head about 19x16 px of a 42 px body (more than a third), big messy hair,
  face 14 px wide, eyes 2x2 (dark lash row over iris), tiny mouth. Body 12 px wide, legs 4 px wide.
- **Frames**: 30x42 drawn + 1 px dark brown outline = 32x44. Feet on the bottom row.
- **Sheet rows**: down (front), up (back), left, right. Right is the left view mirrored.
- **Walk cycle** (4 frames): 0 pass, 1 step, 2 pass, 3 other step. On pass frames the body rises
  1 px; on step frames, front/back views raise one boot 2 px and drop the other 1 px; side views
  spread the legs and swing the near arm against the near leg. The cloak hem flaps 1 px.
- **Light** from the top left: right side of hair, face and cloak one shade darker; highlights
  are short arcs on the hair crown.
- **Palette**: 2-3 shades per material, muted earthy colors (olive, brown, mauve) with gold
  trim as the one bright accent. Inner separations (arm vs. vest) use the outline color `k`.
- **Ragged cloak**: zig-zag hem, 3 px teeth.

## Adding an animation

Every animation is a list of **poses** in `RPG_ANIMS` (in `LIB`): one `front` list (the back
view mirrors it automatically) and one `side` list (facing left; right is flipped).

- Front pose: `dy` (body bob), `feet: [leftY, rightY]` (40 = on the ground), `hands: [[x, y],
  [x, y]]` (viewer-left, viewer-right; the right one holds the weapon; a hand above y 22 is drawn
  in front of the head), `blade: "down" | "up"`, `eyes: "open" | "shut"`, `flap` (cloak hem),
  `fx: { cx, cy, r, a0, a1, faint }` (slash arc, degrees, 0 = right, 90 = down),
  `sparks: [[x, y], ...]`.
- Side pose: `dy`, `near`/`far` (foot x of each leg), `hand: [x, y]`, `blade: "down" | "up" | "fwd"`,
  `eyes`, `flap`, `fx`, `sparks`.

So a new move (bow shot, block, jump, sit, wave) is a new entry:
```js
RPG_ANIMS.wave = { fps: 6,
  front: [0, 1, 2, 3].map((f) => fp({ hands: [[7, 26], [25, f % 2 ? 12 : 15]] })),
  side: [0, 1, 2, 3].map((f) => spo({ hand: [6, f % 2 ? 14 : 17] })) }
rpgChar("hero", { anims: ["walk", "wave"] })
```
It can live in the user's own file (after the `include`) or be added to `LIB` for everyone.
Hurt and death are made differently: they stamp a hurt-pose part (`_<name>_hurt_<view>`) with
offsets, a white `swap` for the flash, and `rot` for the fall.

## Extending the generator

All drawing is in `LIB`, one function per view: `rpgDrawFront`, `rpgDrawBack`, `rpgDrawSide`,
with shared `rpgHairBack`, `rpgBackItem`, `rpgCloakDrape`, `rpgLegsFront`. Each draws with a
pen `P` from `rpgPen(c, dy)`, where `dy` is the walk bob, and has `r p l e poly g` plus mirrored
`sr sp sg` (drawn on both sides of the center line). Coordinates are in the 30x42 frame.

- **New back item or weapon**: add a branch in `rpgBackItem` (or next to the dagger code) for
  each of the three views, and document the new value above.
- **New hairstyle**: add a branch in `rpgHairBack` (crown), the bangs/side-lock code of each view,
  and `rpgLongHair` if it falls down the back.
- **New outfit**: add its arm colors to `RPG_ARMS`, a branch in `rpgTorso` (front and back) and in
  the side view's torso block of `rpgDrawSide`.
- **New color role**: add keys to the `pal` call and to `RPG_ROLES`.
- Change one thing, rebuild, check the sheet preview, and `PXL ascii file.px.js <name>_down` for
  exact pixels.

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

## Villains

Presets `necromancer` (hooded, pale, red eyes, green magic), `darkknight` (black plate, horns,
red cape, twin blades), `vampire` (crimson coat, cape, pointed ears), `goblin` (green skin, knife,
loot sack) and `cultist` (faceless red hood). They use two options any character can take:
`hood: true` (a hood in the cloak colors that hides the hair and shadows the face) and
`horns: true` (color role `horns`). Example: `rpgChar("boss", { preset: "darkknight", colors: { cloak: ["#3a6", "#264", "#132"] } })`.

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

## Monsters, items and effects (rpgmonsters.px.js)

`lib/rpgmonsters.px.js`. Monsters face left (flip x for right); each one gives `mon_<m>` (4-frame
move loop) and `mon_<m>_flash` (white silhouette, for hits): `slime` 24x21 (also `mon_slime_blue`,
`mon_slime_red`), `bat` 30x22, `skeleton` 26x38, `ghost` 26x32, `spider` 30x20. Make your own with
`monster(name, w, h, draw)`. Items: `item_coin` (spinning), `item_heart`, `item_heart_empty`,
`item_potion`, `item_key`, `item_gem`, `item_sword`. Effects: `fx_poof` (death puff), `fx_orb`,
`fx_fireball`, `fx_sparkle`. Own keys are Cyrillic; shared ones match the other libs.

## Pixel font (rpgfont.px.js)

`include("../lib/rpgfont.px.js")` gives a 5x7 bitmap font (A-Z, 0-9 and `. , ! ? : ' - + / % ( ) " × < > *`; lower case is drawn as capitals).
`rpgText(x, y, "FIGHT", "#fff3b0", { shadow: "#1d120c", align: "center", scale: 1 })` returns a scene item; `rpgTextWidth(str, scale)` measures it.
Use `×` for counts ("×3"). The `font_sheet` sprite shows every glyph (docs/font_sheet.png); the hud scene uses it for button labels and party names.

## Weather and more spells (rpgfx.px.js)

Include after rpgvillage, rpgmonsters and rpgui. Own keys are Hiragana.
- Weather: 64x64 seamless loops `fx_rain`, `fx_snowfall`, `fx_fog`, `fx_leaves` and `fx_fireflies`. Put `...rpgWeather("fx_rain", sceneW, sceneH)` last in a scene to cover it.
- Spells: fx_fire_pillar, fx_poison_cloud, fx_teleport, fx_holy (a beam from above), fx_vortex (dark void), fx_meteor (falls from top right), fx_earth_spike, fx_arrow and fx_bubble (both fly left; flip x for right), fx_stun (stars over a head), fx_charm (hearts).
- Scene: examples/storm.px.js (docs/storm.png, docs/fx_tiles.png).

## Game-ready terrain tilesets (lib/rpgautotile.px.js, tilesets/)

For people making a game, not just pictures: `tilesets/` holds sixteen 32 px autotile sets, including nine terrain pairs (grass/path, grass/cobble,
grass/sand, grass/water, sand/water, snow/ice, ash/flagstone, ash/lava, ash/poison; water, lava and poison animate) with
Tiled `.tsx`, Godot 4 `.tres` and plain `.json` files, so a map editor paints the borders. Make a new pair with
`rpgAutotile(name, terrainA, terrainB, { frames, fps, seed })` in `tilesets/tilesets.px.js` and run `node tilesets/export.js`.
Cliffs (grass, sand, snow, cave) and room walls (dungeon, tavern, castle) come as 24-tile sets from
`rpgWallset(name, style, { seed })`: paint the raised part and its top, a 32 px south face and rims appear.
`rpgAutotileMap(set, cols, rows, seed)` and `rpgWallMap(set, cornerMap, seed)` give stamps for sample maps. Details and the tile order: tilesets/README.md.

## Wings and halos

`wings: "angel"` (white feathers) or `wings: "bat"` (membrane on finger bones) adds wings that beat as the character walks; color them with the `wings` role (base, ribs or feather lines, tips). `halo: true` adds a gold halo over the hair. Winged characters get 46 px wide frames (8 px each side for the wings, body still centered), so stamp them 8 px further left than a 30 px character to line them up.
Example (examples/celestials.px.js, docs/celestials.png): an angel (long blonde hair, white robe, halo, angel wings, twin blades) and a succubus (horns, bat wings, dark coat, dagger), each shown first with only the older options and then with wings.

## Character variety: beards, hairstyles, cat-folk, tails, weapons, skin tones

- `beard: "short" | "long"` in the hair colors (short covers jaw and chin, long falls to the belt).
- `hair` adds `"ponytail"`, `"bun"` (both on a smooth combed dome) and `"bald"` (a bare scalp with a shine).
- `ears: "cat"` and `tail: "cat" | "demon"` (the demon tail uses the `wings` colors and has an arrow tip); tails sway with the walk.
- `weapon` adds `"staff"` (glowing orb), `"spear"`, `"axe"` and `"bow"`; `shield: true` puts a kite shield on the off hand. In side view a staff, spear or axe is carried on the shoulder; they swing like the blades in the attack.
- `colors.skin` takes a name: pale, fair, tan, brown, dark, green, blue, grey. `colors.hair` takes a name: black, brown, blonde, red, ginger, white, silver, blue, pink, green, purple. Hex lists still work.
- New presets: `dwarf` (dwarf body, bald, long beard, axe and shield), `ranger` (ponytail, bow), `sage` (bun and beard, staff), `catfolk` (cat ears and tail, spear), `imp` (green, horns, demon tail), `guard` (beard, spear, shield, cape). Presets take overrides, e.g. `rpgChar("dwarf2", { preset: "dwarf", beard: "short", colors: { hair: "red" } })`.

Example: examples/variety.px.js, docs/variety.png.

## Body types

`body: "normal" | "dwarf" | "big" | "child" | "slim"` changes the build without changing anything else: every option, pose, direction and animation (hurt and death too) still works.

- `dwarf`: shorter legs and torso, broad shoulders. Frames are 34 px wide.
- `big`: heavy and broad (ogres, smiths, bouncers). Frames are 36 px wide.
- `child`: a small body under a full-size head, 5 px shorter and a little narrower.
- `slim`: 2 px narrower.

The character is drawn at the standard size and each frame is then warped: rows are dropped from the legs and torso (everything above slides down, so feet stay on the ground line) and columns are added or removed at the middle of the body below the neck, so the head keeps its size. Wider bodies get wider frames, body still centered: stamp a dwarf 2 px and a big character 3 px further left than a normal one to line them up. Wings add their 8 px on top.

Example: examples/bodies.px.js, docs/bodies.png (Benja and the guard in all five builds, then a real dwarf, a green ogre, a cat-folk child and a slim Eldrin).

## Isometric buildings (rpgiso.px.js, rpgisotown.px.js)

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

## Icons, interface and effects (rpgui.px.js)

Include `rpgmonsters.px.js` first, then `rpgui.px.js`.

- 36 item icons, 16x16 with outline (`icon_*`): sword, dagger, axe, hammer, bow, arrow, staff, wand, shield, helmet, armor, boots, ring, amulet, torch, potion_red/blue/green, scroll, book, map, coins, moneybag, gem_blue, gem_red, crystal, bomb, feather, skull, apple, bread, cheese, meat, fish, mushroom, herb. Sheet `icon_tiles`.
- Interface: `ui_panel` and `ui_panel_paper` (24x24, 9-slice with 8 px corners), `ui_button`, `ui_button_pressed`, `ui_slot`, `ui_slot_selected`, `ui_bar` with 4 px fills `ui_bar_hp/mp/xp`, `ui_cursor`, `ui_next` (animated "more text" arrow), `ui_star`, `ui_mana`. In scenes, `uiBox(x, y, w, h, "dark" | "paper")` paints a panel of any size and `uiBarFill(x, y, w, frac, "hp" | "mp" | "xp")` a filled bar.
- Effects: `fx_slash`, `fx_hit`, `fx_explosion`, `fx_lightning`, `fx_heal`, `fx_shield`, `fx_levelup`, `fx_ice` (flies left), `fx_dust`. Sheet `ui_tiles`. Scene: `examples/hud.px.js` (a battle with the interface on top).

Timing rule for every animation in the library: use 4, 5, 8, 10 or 20 fps. Those share a 25 ms step, so scenes that mix them loop cleanly; other rates (6, 7, 12...) make pxl cap a scene's GIF at under a second.

## Forest, snow and desert (rpgbiomes.px.js)

Include `rpgvillage.px.js` first (shared noise, grass, dirt, water, trees), then `rpgbiomes.px.js`.

- `bioGroundStamp(name, map, { seed })` paints a ground from strings, one char per 32 px cell: `s` snow, `i` ice, `d` sand, `f` forest floor, `p` dirt path, `w` water (put `vilWaterStamps(map)` before it). Higher ground (snow, forest) casts a lip onto lower ground (sand, path, then ice and water). Single tiles: `bio_snow_0/1`, `bio_ice_0/1`, `bio_sand_0/1`, `bio_forest_0/1`.
- Forest: `bio_oak` 72x92, `bio_log`, `bio_mushrooms`, `bio_fern`, `bio_rock_moss`, `bio_campfire` (animated), `bio_tent`, `bio_bedroll`.
- Snow: `bio_pine_snow`, `bio_tree_bare`, `bio_rock_snow`, `bio_snowman`, `bio_ice_crystal`, `bio_drift`.
- Desert: `bio_cactus`, `bio_cactus_small`, `bio_palm` 64x78, `bio_ruin_pillar`, `bio_ruin_arch`, `bio_rock_desert`, `bio_bones`, `bio_obelisk`.
- `bioShadows([[x, y, rx, ry], ...])` for soft contact shadows. Scenes: `examples/biomes.px.js` has `forest`, `snowfield` and `oasis`.

## Interiors (rpginterior.px.js)

Include `rpgtiles.px.js` first (it reuses the tavern's keys and floor), then `rpginterior.px.js`. Same 32 px grid, walls 32x64.

- Castle: `int_floor_marble_0/1`, `int_carpet` and `int_carpet_end` (red runner, tiles top to bottom), walls `int_wall_castle`, `_banner`, `_window` (stained glass), `_torch` (animated), `int_throne` 44x58, `int_pillar` 24x84, `int_armor`, `int_candelabra` (animated).
- Home: walls `int_wall_home`, `_window` (curtains), `_picture`; `int_bed`, `int_wardrobe`, `int_bookshelf`, `int_table_round`, `int_chair`, `int_plant`, `int_rug_round`.
- Shop: `int_counter` (tile it), `int_shelf_potions`, `int_weapon_rack`, `int_shield_wall`, `int_sack`, `int_scales`.
- `intRoom(cols, rows, walls, "castle" | "home")` lays floor and walls (walls[x]: wall, window, banner, torch, picture, door); `intShadows([[x, y, rx, ry], ...])` adds soft contact shadows.
- Scenes: `examples/throne.px.js` has `throne` (the court receives the party) and `shop`.

Characters: the `crown: true` option adds a gold crown; presets `king`, `queen`, `guard`, `maid` and `merchant` join the heroes and villains (`docs/royals.png`).

More characters: the `hat: true` option adds a tall pointed hat (color role `hat`: hat, shade, band). Presets `wizard` (ally), and villains `witch`, `lich`, `orc`, `bandit`, `darkelf` (`docs/villains2.png`; scene `examples/rogues.px.js`).

## Coast and caves (rpgcoast.px.js)

Include after rpgvillage, rpgbiomes, rpgmonsters and rpgbeasts. Own keys are Devanagari letters.
- Beaches use `bioGroundStamp` with "d" sand and "w" water plus `vilWaterStamps`. Coast props `cst_*`: pier (48x96, runs north into the sea), rowboat (bobs), ship (116x112, sails billow), lighthouse (beam sweeps, glows), net, anchor, rock_surf, shells, starfish, sandcastle, gull (flies left), waves (a foam strip).
- Caves: `cavGroundStamp(name, map, {seed})` with "c" cave floor, "r" raised rock (dark top with a lit rim and a 14 px cliff face over lower ground), "m" mine dirt and "w" water; `cavShadows`. Tiles cav_floor_0/1 and cav_wall. Props `cav_*`: stalagmite(_small), boulder, crystal and crystal_purple (pulse, glow), ore, mushrooms_glow, rails_h/rails_v, minecart, support (timber frame), lantern (hang it under a support), pickaxe, drip.
- Creatures (mon_X plus mon_X_flash, face left): crab, merfolk (trident), serpent (58x52, rises from water), troll (club), beetle (crystal back).
- Scenes: examples/coast.px.js has `harbor` and `mine` (docs/harbor.png, docs/mine.png, docs/coast_tiles.png).

## Beasts (rpgbeasts.px.js)

Include `rpgmonsters.px.js` first, then `rpgbeasts.px.js`. Same rules as the monsters: they face left (flip x for right), and each gives `mon_<name>` plus `mon_<name>_flash` for hits.

- `rat` 24x14, `wolf` 36x26, `snake` 30x18, `mushroom` 22x24 (hopping toadstool), `imp` 26x28 (flying, with a trident), `mimic` 28x26 (a chest that opens to bite), `golem` 36x42 (stone, glowing rune core), `wraith` 32x40 (hooded, with a scythe), `dragon` 76x62 (boss, beating wings, embers).
- `fx_breath` 40x18: the dragon's fire, flying left.
- Sheet `beast_tiles`; scene `examples/lair.px.js` (the dragon's lair, `docs/lair.png`).

## A whole game: Spires of Night (game/)

`game/` is a small browser action RPG made only from these libraries, and a worked example of taking the art into a game.

- `game/build/layout.js` holds the maps: props, ground, solid boxes, NPCs, enemies, chests, spikes and exits.
- `node game/build/build.js` writes `game/build/game.px.js`, runs pxl once (about 50 s), and copies to `game/assets/`: each map's ground and floor decals as a PNG strip, one `char_<name>.png` per character (4 columns x 20 rows of 32x44: walk, idle, attack, cast, hurt, each down/up/left/right), an `atlas.png` of solid props, monsters, items and effects, and `data.js` with frame rects, solids and blocked cells.
- `game/game.js` is the plain canvas game: four heroes, seven enemy types, a necromancer boss, keys, chests, spikes, potions, WebAudio sound and music, saving, keyboard and touch.
- Open `game/index.html` through any static server. Add `#debug` to the URL to get `window.__spires` for scripted tests.
