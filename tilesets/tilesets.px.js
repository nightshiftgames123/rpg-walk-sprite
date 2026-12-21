// Builds the game-ready terrain tilesets in this folder. Run: node tilesets/export.js
include("../lib/rpgvillage.px.js")
include("../lib/rpgbiomes.px.js")
include("../lib/rpgdark.px.js")
include("../lib/rpgdungeon.px.js")
include("../lib/rpgtiles.px.js")
include("../lib/rpginterior.px.js")
include("../lib/rpgmonsters.px.js")
include("../lib/rpgbeasts.px.js")
include("../lib/rpgcoast.px.js")
include("../lib/rpgautotile.px.js")

rpgAutotile("grass_path", "path", "grass", { seed: 10 })
rpgAutotile("grass_cobble", "cobble", "grass", { seed: 20 })
rpgAutotile("grass_sand", "sand", "grass", { seed: 30 })
rpgAutotile("grass_water", "water", "grass", { frames: 8, fps: 5, seed: 40 })
rpgAutotile("sand_water", "water", "sand", { frames: 8, fps: 5, seed: 50 })
rpgAutotile("snow_ice", "ice", "snow", { seed: 60 })
rpgAutotile("ash_flagstone", "flagstone", "ash", { seed: 70 })
rpgAutotile("ash_lava", "lava", "ash", { frames: 8, fps: 5, seed: 80 })
rpgAutotile("ash_poison", "poison", "ash", { frames: 8, fps: 5, seed: 90 })

// sample maps: each is built only from its set's tiles
for (const [n, s] of [["grass_path", 3], ["grass_cobble", 4], ["grass_sand", 5], ["grass_water", 6], ["sand_water", 7], ["snow_ice", 8],
  ["ash_flagstone", 9], ["ash_lava", 11], ["ash_poison", 12]])
  scene("map_" + n, { w: 12 * 32, h: 8 * 32, bg: "#000000" }, ...rpgAutotileMap(n, 12, 8, s))

// walls and cliffs: a = low ground, b = the raised part
rpgWallset("cliff_grass", "cliff_grass", { seed: 110 })
rpgWallset("cliff_sand", "cliff_sand", { seed: 120 })
rpgWallset("cliff_snow", "cliff_snow", { seed: 130 })
rpgWallset("cliff_cave", "cliff_cave", { seed: 140 })
rpgWallset("wall_dungeon", "wall_dungeon", { seed: 150 })
rpgWallset("wall_tavern", "wall_tavern", { seed: 160 })
rpgWallset("wall_castle", "wall_castle", { seed: 170 })

const CLIFF = ["#############", "#############", "######....###", "####.......##", "##.........##", "##......#####", "#.......#####",
  "#.............", "#.............".slice(0, 13)].map((r) => r.slice(0, 13))
const ROOM = ["#############", "#############", "##.........##", "##.........##", "##...##....##", "##...##....##", "##.........##",
  "#############", "#############"]
for (const n of ["cliff_grass", "cliff_sand", "cliff_snow", "cliff_cave"]) scene("map_" + n, { w: 12 * 32, h: 8 * 32, bg: "#000000" }, ...rpgWallMap(n, CLIFF, 2))
for (const n of ["wall_dungeon", "wall_tavern", "wall_castle"]) scene("map_" + n, { w: 12 * 32, h: 8 * 32, bg: "#000000" }, ...rpgWallMap(n, ROOM, 3))
