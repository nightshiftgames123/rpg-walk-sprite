// The dark city: a citadel of spires, ruled by villains. rpgdark for the place, rpgchar for everyone.
include("../lib/rpgchar.px.js")
include("../lib/rpgdark.px.js")
const A = ["idle", "walk"]
for (const n of ["lorian", "benja", "lyra", "eldrin", "darkknight", "vampire", "goblin", "cultist"]) rpgChar(n, { preset: n, anims: A })
rpgChar("necromancer", { preset: "necromancer", anims: ["cast"] })

const MAP = [            // 20 x 12 cells: . dead ground, c flagstones, x poison, l lava
  "....................",
  "....................",
  "....................",
  "....................",
  "....................",
  "....................",
  "cccccccccccccccllccc",
  "xxx...cccccccc.ll...",
  "xxx..cccccccccc.ll..",
  "xx...cccccccccc.ll..",
  "x.....cccccccc..ll..",
  "......cccccccc...ll.",
]

scene("darkcity", { w: 20 * 32, h: 12 * 32, bg: "#17120f" },
  ...drkPoolStamps(MAP),
  drkGroundStamp("darkcity_ground", MAP),
  ...[0, 1, 2, 3, 4, 15, 16, 17, 18, 19].map((i) => stamp("drk_wall", i * 32, 20)),        // city wall behind
  drkShadows([[320, 194, 74, 5], [210, 192, 26, 4], [430, 192, 26, 4], [36, 194, 32, 4], [104, 194, 32, 4], [536, 194, 32, 4],
    [604, 194, 30, 4], [104, 196, 10, 2], [320, 300, 40, 6], [130, 290, 18, 3], [460, 300, 14, 3]]),
  stamp("drk_house", 4, 90), stamp("drk_house_red", 72, 90), stamp("drk_crow", 30, 88),
  stamp("drk_spire", 186, 32), stamp("drk_spire", 406, 32), stamp("drk_crow", 204, 22),
  stamp("drk_cathedral", 248, 16),
  stamp("drk_house_purple", 506, 90), stamp("drk_house", 570, 90),
  stamp("drk_banner", 290, 150), stamp("drk_banner", 338, 150),
  stamp("drk_brazier", 268, 166), stamp("drk_brazier", 356, 166),
  stamp("drk_lantern", 150, 152), stamp("drk_lantern", 476, 152),
  stamp("darkknight_idle_down", 304, 152),                   // guarding the great door
  stamp("vampire_idle_down", 88, 152),                       // at his own door
  // the ritual square
  stamp("drk_runes", 284, 262),
  stamp("necromancer_cast_down", 304, 236),
  stamp("cultist_idle_up", 246, 262), stamp("cultist_idle_up", 364, 262), stamp("cultist_walk_up", 270, 296), stamp("cultist_walk_up", 340, 296),
  stamp("drk_gargoyle", 190, 222), stamp("drk_gargoyle", 422, 222),
  // the poison marsh and graveyard on the left
  stamp("drk_grave", 120, 228), stamp("drk_grave_cross", 144, 222), stamp("drk_grave", 168, 232), stamp("drk_grave_cross", 110, 262),
  stamp("drk_deadtree", 108, 300), stamp("drk_skullpike", 160, 300), stamp("drk_bones", 40, 360), stamp("drk_crystal", 80, 344),
  stamp("drk_cauldron", 120, 330), stamp("goblin_idle_left", 150, 314),
  // the lava river and its bridge; the heroes sneak in from the east
  stamp("drk_bridge", 474, 182),
  stamp("drk_skullpike", 470, 240), stamp("drk_skullpike", 586, 260), stamp("drk_crystal", 600, 300), stamp("drk_deadtree", 580, 200),
  stamp("goblin_walk_right", 420, 300),
  stamp("eldrin_walk_left", 478, 154), stamp("lyra_walk_left", 504, 160), stamp("lorian_walk_left", 530, 154), stamp("benja_walk_left", 558, 162))
