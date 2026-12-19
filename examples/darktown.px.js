// The party enters an evil town: rpgdark for the place, rpgchar for the people.
include("../lib/rpgchar.px.js")
include("../lib/rpgdark.px.js")
for (const n of ["lorian", "benja", "lyra", "eldrin"]) rpgChar(n, { preset: n, anims: ["idle", "walk"] })

const MAP = [            // 12 x 10 cells: . dead ground, c flagstones, x poison, l lava
  "............",
  "............",
  "............",
  "............",
  "............",
  ".cccccccccc.",
  "...cccccc...",
  "....cccc..ll",
  "xx..cccc.lll",
  "xxx.cccc..ll",
]

scene("darktown", { w: 12 * 32, h: 10 * 32, bg: "#17120f" },
  ...drkPoolStamps(MAP),
  drkGroundStamp("darktown_ground", MAP),
  drkShadows([[30, 176, 34, 4], [90, 177, 26, 4], [192, 178, 74, 5], [294, 177, 26, 4], [350, 176, 30, 4],
    [104, 270, 16, 3], [330, 234, 16, 3], [190, 300, 50, 5]]),
  stamp("drk_house", 2, 72),
  stamp("drk_spire", 66, 16), stamp("drk_crow", 84, 6),
  stamp("drk_cathedral", 120, 0),
  stamp("drk_spire", 270, 16),
  stamp("drk_house_purple", 324, 72), stamp("drk_crow", 345, 66),
  stamp("drk_banner", 162, 134), stamp("drk_banner", 210, 134),
  stamp("drk_brazier", 146, 150), stamp("drk_brazier", 226, 150),
  stamp("drk_lantern", 42, 136), stamp("drk_lantern", 330, 136),
  stamp("drk_runes", 156, 206),
  stamp("drk_gargoyle", 104, 186), stamp("drk_gargoyle", 254, 186),
  // graveyard on the left, by the poison
  ...[0, 32].map((x) => stamp("drk_fence", x, 186)),
  stamp("drk_grave", 8, 210), stamp("drk_grave_cross", 30, 206), stamp("drk_grave", 54, 212), stamp("drk_crow", 10, 205),
  stamp("drk_deadtree", 76, 200), stamp("drk_bones", 70, 300), stamp("drk_bush", 4, 296),
  stamp("drk_cauldron", 106, 236),
  // the lava field on the right
  stamp("drk_skullpike", 300, 196), stamp("drk_skullpike", 284, 248), stamp("drk_skullpike", 300, 290),
  stamp("drk_crystal", 352, 196), stamp("drk_crystal", 268, 286), stamp("drk_deadtree", 300, 172), stamp("drk_bones", 268, 214),
  // the party, coming in from the south
  stamp("eldrin_walk_up", 168, 222), stamp("lyra_walk_up", 200, 230),
  stamp("lorian_walk_up", 152, 250), stamp("benja_walk_up", 188, 262))
