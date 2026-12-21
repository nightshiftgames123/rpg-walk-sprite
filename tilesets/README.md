# Game-ready terrain tilesets

Sixteen sets: nine terrain pairs, four cliffs and three kinds of room walls. The terrain pairs are each a 32 px autotile set that map editors can paint with: you paint "grass" or "water"
and the editor picks the right border tile. Everything here is made by `export.js` from `tilesets.px.js`.

| Set | Terrains | Animated |
|---|---|---|
| grass_path | path, grass | no |
| grass_cobble | cobblestone, grass | no |
| grass_sand | sand, grass | no |
| grass_water | water, grass | 8 frames |
| sand_water | water, sand (beach) | 8 frames |
| snow_ice | ice, snow | no |
| ash_flagstone | flagstones, ashen ground | no |
| ash_lava | lava, ashen ground | 8 frames |
| ash_poison | poison pool, ashen ground | 8 frames |

## Cliffs and room walls

| Set | Low part | Raised part | Decorated faces |
|---|---|---|---|
| cliff_grass | grass | grassy plateau, earth face | vines, a cave mouth |
| cliff_sand | sand | desert mesa, sandstone face | a hollow, a cave mouth |
| cliff_snow | snow | snowy ledge, icy rock face | icicles, a cave mouth |
| cliff_cave | cave floor | cave rock | a gold vein, a tunnel |
| wall_dungeon | stone slabs | stone wall | a torch, chains |
| wall_tavern | wood planks | plaster and timber wall | a window, a shelf of mugs |
| wall_castle | marble | castle stone | a banner, a stained-glass window |

These use the same corner tiles, with terrain names ground/cliff or floor/wall. Paint the raised part like any
terrain: its top fills the area, a 32 px face appears along its south side, and its north and side edges get a rim.
They have 24 tiles (6 rows): tiles 20-23 are decorated straight faces, the same corners as tile 3, which editors mix
in now and then (probability 0.15).

![Cliffs and walls](../docs/walls_cliffs.png)

![A room and cliffs painted in Godot](../docs/walls_godot.png)

![Sample maps](../docs/autotiles.png)

## Files per set

- `<set>.png`: the tiles, 4 columns x 5 rows of 32 px (6 rows for cliffs and walls). Animated sets repeat that block 8 times to the right (frame f starts at column 4f).
- `<set>.tsx`: Tiled tileset with a corner Wang set ("Terrain" brush) and tile animations.
- `<set>.tres`: Godot 4 TileSet with a match-corners terrain set and animations. Put it next to its PNG in your project.
- `<set>.json`: the same layout for any other engine (Unity, GameMaker, Phaser, LDtk or your own code).
- `previews/<set>.png`: a sample map made only from that set.

## The 20 tiles

Tile `i` (0-15) has the second terrain in the corners whose bits are set: 1 top-left, 2 top-right, 4 bottom-left,
8 bottom-right. So 0 is all first terrain, 15 is all second terrain, 3 is the second terrain along the top.
Tiles 16-17 are extra plain fills of the first terrain and 18-19 of the second; editors mix them in at random
so big areas repeat less. Row r, column c holds tile `r * 4 + c`.

## Use them

- **Tiled:** add the `.tsx` to a map, open the Terrain Sets panel, choose a terrain and paint.
- **Godot 4:** copy the `.png` and `.tres` into your project, set a TileMapLayer's Tile Set to the `.tres`, then use
  the Terrains tab (Connect mode). Godot leaves the outer ring of a brand-new empty map blank: fill the area with one
  terrain first, then paint the other on top.
- **Other engines:** read the `.json`; each tile lists its four corners.

Tested: Godot 4.3 loads every `.tres` (terrains and animations), and its terrain painter filled a 16 x 16 map with no
mismatched edges for terrains, cliffs and walls alike (docs/autotile_godot.png is a lake it painted, docs/walls_godot.png a dungeon room and cliffs). The `.tsx` files parse with pytiled-parser. They were
not opened in the Tiled editor itself.

## Rebuild or add a set

Add a line to `tilesets.px.js`, for example `rpgAutotile("snow_path", "path", "snow", { seed: 100 })` or
`rpgWallset("wall_cellar", "wall_dungeon", { seed: 200 })`, then run
`node tilesets/export.js`. Terrains: grass, path, cobble, sand, water, snow, ice, ash, flagstone, lava, poison
(defined in `lib/rpgautotile.px.js`). Wall and cliff styles: cliff_grass, cliff_sand, cliff_snow, cliff_cave, wall_dungeon,
wall_tavern, wall_castle (`AT_WALLS` in the same file; a style is a top, a face, a low ground and two decorations).

## Isometric ground and buildings (iso/)

`iso/` holds the isometric sets for the 2:1 buildings: 8 ground pairs (grass with path, cobble, water, sand, field or plaza; sand with water; cobble with plaza). Water sets are animated (4 frames, 5 fps). Each set has the same files as above: `.png`, `.tsx` (Tiled), `.tres` (Godot 4) and `.json`.

- Cells are 32x16 diamonds. Tile images are 32x22: the diamond plus a 6 px soil block under it that shows at the map's front edges.
- Tiles 0-15 are the corner mask: 1 top, 2 right, 4 bottom, 8 left corner of the second terrain. 16-17 are plain first terrain with details, 18-19 plain second terrain with details.
- Tiled: make an **isometric** map with 32x16 tiles and paint with the Terrain Brush. Each tileset carries a 6 px tile offset so the soil block hangs below the cell.
- Godot 4: each TileSet is isometric with the Diamond Down layout (map x runs down-right, y down-left) and a texture origin of (0, -3). Paint with the Terrains tab or `set_cells_terrain_connect`.
- `iso_town.png`, `iso_props.png` and `buildings.json`: the 24 buildings and 7 props. Each entry has its frame in the sheet, its footprint, and the anchor pixel where the footprint's back corner touches the ground. With 16 world units per cell, a building at world (wx, wy) is drawn at (mapX + wx - wy - anchor.x, mapY + (wx + wy) / 2 - anchor.y), sorted back to front.

Tested in Godot 4.3 (headless): 5 sets loaded with shape, layout, texture origin, terrains and animations as written. Painting a 14x14 map with Godot's own terrain painter gave 0 empty cells and 0 mismatched corners for each. A map Godot painted, drawn with Godot's tile placement, is in docs/iso_godot.png. The Tiled files parse with pytiled-parser as isometric corner Wang sets; the Tiled editor itself was not run.

Rebuild with `node tilesets/export_iso.js`. It reads the sets from `lib/rpgisoground.px.js` (every `isoGroundSet(...)` line) and the buildings from `lib/rpgisotown.px.js`.
