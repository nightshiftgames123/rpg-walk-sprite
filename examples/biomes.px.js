// Three lands from rpgbiomes: a forest camp at dusk, a snowfield with a frozen lake, a desert oasis with ruins.
include("../lib/rpgchar.px.js")
include("../lib/rpgvillage.px.js")
include("../lib/rpgbiomes.px.js")
include("../lib/rpgmonsters.px.js")
include("../lib/rpgbeasts.px.js")
for (const n of ["lorian", "benja", "lyra", "eldrin"]) rpgChar(n, { preset: n, anims: ["idle", "walk", "attack", "cast"] })

const FOREST = ["fffffffffffwff", "fffffffffffwff", "ffffffffffwwff", "fffppppppfwfff", "ffppppppppwwff", "ffppppppppfwff",
  "fffpppppfffwff", "ffffpppfffwwff", "fffffppfffwfff", "ffffffpfffwfff"]
scene("forest", { w: 14 * 32, h: 10 * 32, bg: "#0e140e" },
  ...vilWaterStamps(FOREST), bioGroundStamp("forest_ground", FOREST, { seed: 3 }),
  stamp("bio_fern", 20, 290), stamp("bio_fern", 300, 130), stamp("bio_fern", 250, 290), stamp("bio_mushrooms", 40, 220), stamp("bio_mushrooms", 290, 240),
  stamp("bio_bedroll", 60, 168), stamp("bio_bedroll", 200, 120),
  bioShadows([[60, 116, 26, 5], [155, 170, 16, 4], [100, 198, 22, 4], [214, 202, 22, 4], [36, 96, 22, 4], [400, 104, 22, 4], [420, 300, 22, 4],
    [130, 150, 9, 2], [190, 162, 9, 2], [170, 196, 9, 2], [118, 176, 9, 2], [270, 200, 11, 3], [222, 250, 11, 3]]),
  stamp("bio_oak", 0, 14), stamp("bio_oak", 90, -40), stamp("bio_oak", 200, -50), stamp("vil_pine", 270, 8), stamp("vil_pine", 300, 40),
  stamp("bio_oak", 380, 16), stamp("vil_pine", 410, 180), stamp("bio_oak", 386, 210), stamp("vil_tree", -10, 230),
  stamp("bio_tent", 34, 76), stamp("bio_rock_moss", 300, 160), stamp("vil_bush", 330, 290),
  stamp("lorian_idle_right", 112, 134), stamp("bio_campfire", 142, 146),
  stamp("lyra_cast_left", 176, 124), stamp("bio_log", 80, 182), stamp("benja_idle_up", 150, 168), stamp("bio_log", 190, 186),
  stamp("eldrin_attack_right", 230, 214), stamp("mon_mushroom", 268, 216), stamp("mon_mushroom", 290, 232), stamp("mon_wolf", 246, 258, { flip: "x" }))

const SNOW = ["ssssssssssssss", "ssssssssssssss", "ssssssssiiisss", "sssssssiiiiiss", "ssssssiiiiiiss", "sssssssiiiisss",
  "ssssssssiissss", "ssssssssssssss", "ssssssssssssss", "ssssssssssssss"]
scene("snowfield", { w: 14 * 32, h: 10 * 32, bg: "#dfe8f2" },
  bioGroundStamp("snow_ground", SNOW, { seed: 5 }),
  stamp("bio_drift", 20, 250), stamp("bio_drift", 330, 280), stamp("bio_drift", 150, 120),
  bioShadows([[30, 62, 16, 3], [70, 92, 16, 3], [410, 60, 16, 3], [376, 304, 16, 3], [40, 300, 16, 3], [180, 290, 11, 3], [118, 186, 11, 3],
    [150, 214, 9, 2], [186, 224, 9, 2], [118, 236, 9, 2], [86, 214, 9, 2], [300, 238, 14, 3], [340, 250, 14, 3], [230, 70, 9, 2], [296, 74, 13, 3]]),
  stamp("bio_pine_snow", 12, -4), stamp("bio_pine_snow", 52, 26), stamp("bio_tree_bare", 120, -6), stamp("bio_pine_snow", 392, -6),
  stamp("bio_pine_snow", 416, 40), stamp("bio_pine_snow", 358, 240), stamp("bio_pine_snow", 22, 236), stamp("bio_tree_bare", 410, 150),
  stamp("bio_ice_crystal", 282, 40), stamp("bio_ice_crystal", 380, 120), stamp("bio_rock_snow", 166, 270), stamp("bio_rock_snow", 104, 168),
  stamp("bio_snowman", 220, 40),
  stamp("benja_walk_right", 72, 172), stamp("lorian_walk_right", 104, 194), stamp("eldrin_attack_right", 136, 182), stamp("lyra_cast_right", 170, 190),
  stamp("mon_wolf", 272, 212, { flip: "x" }), stamp("mon_wolf", 318, 226), stamp("mon_wraith", 230, 170))

const DESERT = ["dddddddddddddd", "dddddddddddddd", "dddddddddddddd", "ddddddddwwwddd", "dddddddwwwwwdd", "ddddddddwwwddd",
  "dddddddddddddd", "dddddddddddddd", "dddddddddddddd", "dddddddddddddd"]
scene("oasis", { w: 14 * 32, h: 10 * 32, bg: "#efd598" },
  ...vilWaterStamps(DESERT), bioGroundStamp("desert_ground", DESERT, { seed: 7 }),
  stamp("bio_bones", 60, 270), stamp("bio_cactus_small", 180, 290), stamp("bio_cactus_small", 330, 70),
  bioShadows([[60, 116, 30, 5], [180, 100, 11, 3], [24, 210, 11, 3], [300, 112, 18, 3], [400, 160, 18, 3], [420, 300, 18, 4], [234, 286, 20, 4],
    [110, 210, 9, 2], [146, 224, 9, 2], [80, 232, 9, 2], [130, 250, 9, 2], [300, 210, 9, 2], [270, 240, 9, 2]]),
  stamp("bio_ruin_arch", 30, 56), stamp("bio_ruin_pillar", 170, 46), stamp("bio_obelisk", 116, 20), stamp("bio_ruin_pillar", 14, 156),
  stamp("bio_palm", 268, 36), stamp("bio_palm", 366, 86), stamp("bio_palm", 390, 222), stamp("bio_rock_desert", 212, 256),
  stamp("bio_cactus", 2, 270), stamp("bio_cactus", 420, 20),
  stamp("lyra_idle_right", 94, 172), stamp("benja_walk_right", 130, 188), stamp("lorian_idle_down", 64, 192), stamp("eldrin_walk_right", 114, 212),
  stamp("mon_snake", 286, 198, { flip: "x" }), stamp("mon_snake", 256, 228), stamp("mon_skeleton", 330, 200))
