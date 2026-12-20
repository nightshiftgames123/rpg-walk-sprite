// Builds the game-ready terrain tilesets in this folder. Run: node tilesets/export.js
include("../lib/rpgvillage.px.js")
include("../lib/rpgbiomes.px.js")
include("../lib/rpgdark.px.js")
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
