// The party in a village: rpgvillage for the place, rpgchar for the people.
include("../lib/rpgchar.px.js")
include("../lib/rpgvillage.px.js")
for (const n of ["lorian", "benja", "lyra", "eldrin"]) rpgChar(n, { preset: n, anims: ["idle", "walk"] })

const MAP = [            // 12 x 9 cells: . grass, p path, c cobble, w water
  "............",
  "............",
  "..p...p...p.",
  "pppppppppppp",
  "....cccc....",
  "...ccccc..ww",
  "....cccc.www",
  ".....pp..www",
  ".....pp...ww",
]

scene("village", { w: 12 * 32, h: 9 * 32, bg: "#4f8a3f" },
  ...vilWaterStamps(MAP),                                  // water first, the ground paints its banks over it
  vilGroundStamp("village_ground", MAP),
  vilShadows([[48, 96, 50, 4], [208, 96, 50, 4], [342, 96, 34, 4], [30, 238, 24, 5], [12, 278, 12, 3], [224, 180, 20, 4],
    [312, 164, 30, 4], [316, 172, 10, 3], [140, 140, 12, 3], [190, 158, 10, 3], [86, 202, 10, 3], [282, 96, 14, 3], [258, 238, 10, 3], [350, 260, 8, 2], [178, 226, 8, 2]]),
  stamp("vil_house", 24, 4), stamp("vil_smoke", 95, -22),
  stamp("vil_house_stone", 160, 4), stamp("vil_smoke", 231, -22),
  stamp("vil_house_small", 302, 4),
  stamp("vil_pine", 0, 34), stamp("vil_bush", 126, 74), stamp("vil_flowers", 132, 92), stamp("vil_hay", 366, 86),
  stamp("vil_woodpile", 268, 78),
  stamp("vil_lamp", 152, 118), stamp("vil_sign", 112, 112),
  stamp("benja_walk_right", 124, 96),                       // walking along the road
  stamp("vil_well", 204, 130),
  stamp("lyra_idle_left", 236, 116),                        // at the well
  stamp("vil_stall", 280, 108),
  stamp("eldrin_idle_up", 300, 130),                        // at the stall, seen from behind
  ...[0, 32, 64].map((x) => stamp("vil_fence", x, 178)), stamp("vil_fence_end", 96, 178),
  stamp("vil_tree", 2, 168), stamp("vil_rock", 40, 254), stamp("vil_stump", 84, 176),
  stamp("lorian_idle_down", 70, 160),                       // resting by the fence
  stamp("vil_tree", 216, 170), stamp("vil_bush", 246, 228), stamp("vil_flowers", 120, 240), stamp("vil_flowers", 22, 150),
  stamp("vil_rock", 338, 250), stamp("vil_pine", 348, 200), stamp("vil_bush", 150, 262))
