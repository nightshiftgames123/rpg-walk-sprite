# rpg-walk-sprite

A Claude Code skill that draws chibi RPG characters from code with
[pxl](https://github.com/uilianks/pxl). One call makes a hero with walk, idle, attack, cast and
hurt animations in four directions, plus a death fall. Five ready-made characters (presets) or
mix-and-match hair, ears, outfits, scarves, cloaks, weapons and bags. Matching tile libraries build places for them: a tavern
(`lib/rpgtiles.px.js`) an outdoor village (`lib/rpgvillage.px.js`) an evil town at night (`lib/rpgdark.px.js`) and a dungeon (`lib/rpgdungeon.px.js`).

![The presets](docs/party.png)

![Villains](docs/villains.png)

![A tavern built from the tile library](docs/tavern.png)

![A village built from the outdoor tiles](docs/village.png)

![An evil town at night](docs/darktown.png)

![A dungeon battle](docs/dungeon.png)

![The capital](docs/capital.png)

![The dark city](docs/darkcity.png)

![Monsters, items and effects](docs/monsters_tiles.png)

![All animations](docs/showcase.png)

## Game-ready tilesets

`tilesets/` has sixteen autotile sets (terrains, cliffs and room walls) with Tiled, Godot 4 and JSON files, ready to paint maps with. See [tilesets/README.md](tilesets/README.md).

![Autotile sample maps](docs/autotiles.png)

![Cliffs and walls](docs/walls_cliffs.png)

## Play the demo game

`game/` holds Spires of Night, a small action RPG built only from this library. Serve the folder (`python3 -m http.server` in `game/`) and open `index.html`. Rebuild its art with `node game/build/build.js`.

## Install

Needs the pxl skill next to it:

```bash
git clone --depth 1 https://github.com/uilianks/pxl ~/.claude/skills/pxl
(cd ~/.claude/skills/pxl && npm install)
git clone --depth 1 https://github.com/nightshiftgames123/rpg-walk-sprite ~/.claude/skills/rpg-walk-sprite
```

Then ask Claude Code for an RPG character. See [SKILL.md](SKILL.md) for the character options and [references/](references/) for places, monsters, tilesets, isometric buildings and the game.

## Use by hand

```js
// hero.px.js
include("/absolute/path/to/rpg-walk-sprite/lib/rpgchar.px.js")
rpgChar("eldrin", { preset: "eldrin" })
rpgChar("hero", { hair: "spiky", outfit: "armor", back: "sword", weapon: "dagger",
  colors: { hair: ["#b8452c", "#6e2418", "#e07a4a"] } })
```

```bash
node ~/.claude/skills/pxl/bin/pxl.js build hero.px.js
```

Output goes to `out/`: one strip per animation and direction, `hero_full.png` with every frame,
and `hero_sheet.png` (walk only, RPG Maker layout).
