// A small isometric town: the 24-building set from rpgisotown.px.js standing on the iso ground tiles.
// The map is drawn from a grid of corner letters (13 x 13 corners = 12 x 12 tiles); each building is placed
// by its footprint corner in world units (16 per tile). Tiles where a path meets the road mix three terrains;
// isoMap makes those on the fly.
include("../lib/rpgisotown.px.js")
include("../lib/rpgisoground.px.js")

isoMap("iso_town_map", {
  top: 72,
  corners: [
    "ggggggccgswww",
    "ggggggccgswww",
    "ggggggccgswww",
    "ggggggccgssss",
    "ggggggccddggg",
    "gggggccccgggg",
    "ccccccppccccc",
    "ccccccppccccc",
    "gggggccccgggg",
    "gfffggccggggg",
    "gfffddccggggg",
    "gfffggccggggg",
    "ggggggccggggg"],
  key: { g: "grass", c: "cobble", p: "plaza", d: "path", w: "water", s: "sand", f: "field" },
  buildings: [
    ["iso_house_red", 6, 8], ["iso_cottage_blue", 50, 6], ["iso_cottage_thatch", 4, 50], ["iso_inn", 44, 50],
    ["iso_watchtower", 124, 8], ["iso_windmill_turning", 150, 58], ["iso_tower_round", 126, 46],
    ["iso_cabin", 6, 122], ["iso_farmhouse", 52, 124], ["iso_house_green", 52, 166],
    ["iso_market", 126, 124], ["iso_church", 158, 128], ["iso_guildhall", 126, 162], ["iso_shop_teal", 164, 164],
  ],
  props: [
    ["iso_well", 100, 100], ["iso_lamp", 92, 92], ["iso_lamp", 118, 118], ["iso_bench", 94, 116],
    ["iso_pine", 2, 150], ["iso_pine", 4, 178], ["iso_pine", 34, 182], ["iso_oak", 30, 30], ["iso_oak", 178, 98],
    ["iso_bush", 40, 2], ["iso_cart", 66, 154], ["iso_oak", 182, 54], ["iso_bush", 140, 100],
  ],
})
