// The party in a tavern: rpgtiles for the room, rpgchar for the people.
include("../lib/rpgchar.px.js")
include("../lib/rpgtiles.px.js")
for (const n of ["lorian", "benja", "lyra", "eldrin"]) rpgChar(n, { preset: n, anims: ["idle", "walk"] })

scene("tavern", { w: 10 * 32, h: 8 * 32, bg: "#14100d" },
  ...tavRoom(10, 8, ["shelf", "shelf", "wall", "window", "wall", "wall", "window", "wall", "door", "wall"]),
  stamp("tav_fireplace", 128, 0),
  stamp("tav_rug", 124, 104),
  stamp("tav_barrel", 10, 70), stamp("tav_barrel", 106, 70),
  layer("shadows", { shade: true },                       // contact shadows under furniture and people
    (c) => {
      c.rect(8, 136, 128, 4, "0")
      for (const [x, y, rx] of [[236, 180, 26], [70, 226, 26], [151, 132, 9], [70, 118, 9], [282, 196, 9],
        [279, 107, 9], [44, 143, 6], [80, 143, 6], [116, 143, 6], [210, 166, 6], [262, 166, 6], [300, 222, 10], [282, 230, 10]])
        c.ellipse(x, y, rx, 3, "0")
    }),
  stamp("benja_idle_down", 54, 58),                       // behind the bar
  ...[8, 40, 72, 104].map((x) => stamp("tav_bar", x, 96)),
  stamp("tav_mug", 30, 98), stamp("tav_mug", 92, 100), stamp("tav_candle", 60, 88),
  stamp("lorian_idle_down", 135, 90),                     // by the fire
  stamp("eldrin_walk_up", 263, 65),                       // coming in through the door
  ...[38, 74, 110].map((x) => stamp("tav_stool", x, 130)),
  stamp("tav_stool", 203, 154), stamp("tav_stool", 255, 154),
  stamp("tav_table", 212, 152), stamp("tav_mug", 220, 154), stamp("tav_plate", 236, 156), stamp("tav_candle", 252, 146),
  stamp("lyra_idle_left", 272, 152),
  stamp("tav_table", 46, 198), stamp("tav_mug", 56, 200), stamp("tav_mug", 76, 202), stamp("tav_candle", 64, 192),
  stamp("tav_stool", 40, 226), stamp("tav_stool", 88, 226),
  stamp("tav_crate", 292, 202), stamp("tav_barrel", 274, 208), stamp("tav_barrel", 292, 186))
