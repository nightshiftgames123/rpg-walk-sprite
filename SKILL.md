---
name: rpg-walk-sprite
description: Pixel-art RPG library on pxl. Make chibi RPG characters (32x44 frames, rows down/up/left/right) with walk, idle, attack, cast, hurt and death animations, from presets (heroes, villains, royals, dwarf, ranger, catfolk...) or mix-and-match hair, beards, ears, outfits, weapons, shields, wings, tails and body types; plus matching places (tavern, village, evil town, dungeon, castle interiors, forest, snow, desert, coast, caves), monsters and beasts, items, spell effects, weather, a pixel font and UI, game-ready autotile and cliff tilesets for Tiled and Godot, and isometric buildings, ground tiles and town maps. Use when asked for an RPG hero, NPC, villain, monster or walk-cycle sprite sheet, a character "like Lorian", RPG tiles, a town or dungeon scene, isometric buildings, or game-ready pixel art tilesets.
---

# RPG walk sprites

This skill draws a whole walking character from code: one call gives four 4-frame walk
animations and a 4x4 sheet. It runs on the **pxl** skill (`~/.claude/skills/pxl`), so read
that skill's SKILL.md if you need to change the drawing itself.

`PXL` below means `node ~/.claude/skills/pxl/bin/pxl.js`.
`LIB` means `~/.claude/skills/rpg-walk-sprite/lib/rpgchar.px.js` (absolute path).

## Topic files: read the one the request needs

This file covers characters. For anything else, read the matching file in `references/` (under this skill's folder) before writing code:

| Request | Read |
|---|---|
| a new move (wave, jump, bow shot), a new hairstyle, outfit, weapon or color role | `references/animations.md` |
| rooms and outdoor scenes: tavern, village, evil town, dungeon, cities, castle/home/shop interiors, forest, snow, desert, coast, caves | `references/places.md` |
| monsters, beasts, the dragon, items, spell effects, weather, the pixel font, icons and interface | `references/creatures-ui.md` |
| tilesets for a game engine (Tiled, Godot): terrain autotiles, cliffs, room walls | `references/tilesets.md` and `tilesets/README.md` |
| isometric buildings, iso ground tiles, iso town maps (bright or evil), animated buildings, iso export, an iso game with characters | `references/isometric.md` |
| a full game, or how the art goes into one (Spires of Night) | `references/game.md` |

Every lib is in `lib/` (`rpgchar`, `rpgtiles`, `rpgvillage`, `rpgdark`, `rpgdungeon`, `rpginterior`, `rpgbiomes`, `rpgcoast`, `rpgmonsters`, `rpgbeasts`, `rpgfx`, `rpgfont`, `rpgui`, `rpgautotile`, `rpgiso`, `rpgisotown`, `rpgisoground`, `rpgisodark`); worked examples are in `examples/`, previews in `docs/`. Include libs with absolute paths. Timing rule for every animation: use 4, 5, 8, 10 or 20 fps (they share a 25 ms step, so mixed scenes loop cleanly).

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

## Villains

Presets `necromancer` (hooded, pale, red eyes, green magic), `darkknight` (black plate, horns,
red cape, twin blades), `vampire` (crimson coat, cape, pointed ears), `goblin` (green skin, knife,
loot sack) and `cultist` (faceless red hood). They use two options any character can take:
`hood: true` (a hood in the cloak colors that hides the hair and shadows the face) and
`horns: true` (color role `horns`). Example: `rpgChar("boss", { preset: "darkknight", colors: { cloak: ["#3a6", "#264", "#132"] } })`.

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

## Wings and halos

`wings: "angel"` (white feathers) or `wings: "bat"` (membrane on finger bones) adds wings that beat as the character walks; color them with the `wings` role (base, ribs or feather lines, tips). `halo: true` adds a gold halo over the hair. Winged characters get 46 px wide frames (8 px each side for the wings, body still centered), so stamp them 8 px further left than a 30 px character to line them up.
Example (examples/celestials.px.js, docs/celestials.png): an angel (long blonde hair, white robe, halo, angel wings, twin blades) and a succubus (horns, bat wings, dark coat, dagger), each shown first with only the older options and then with wings.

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
