# Game-ready tilesets for Tiled and Godot

For people making a game, not just pictures: `tilesets/` holds sixteen 32 px autotile sets, including nine terrain pairs (grass/path, grass/cobble,
grass/sand, grass/water, sand/water, snow/ice, ash/flagstone, ash/lava, ash/poison; water, lava and poison animate) with
Tiled `.tsx`, Godot 4 `.tres` and plain `.json` files, so a map editor paints the borders. Make a new pair with
`rpgAutotile(name, terrainA, terrainB, { frames, fps, seed })` in `tilesets/tilesets.px.js` and run `node tilesets/export.js`.
Cliffs (grass, sand, snow, cave) and room walls (dungeon, tavern, castle) come as 24-tile sets from
`rpgWallset(name, style, { seed })`: paint the raised part and its top, a 32 px south face and rims appear.
`rpgAutotileMap(set, cols, rows, seed)` and `rpgWallMap(set, cornerMap, seed)` give stamps for sample maps. Details and the tile order: tilesets/README.md.
