// Town gate square (rpgvillage) and a crypt with a portal (rpgdungeon): the newer pieces of both.
include("../lib/rpgchar.px.js")
include("../lib/rpgvillage.px.js")
include("../lib/rpgdark.px.js")
include("../lib/rpgdungeon.px.js")
for (const n of ["lorian", "benja", "lyra", "eldrin", "guard", "merchant", "maid", "wizard", "lich"])
  rpgChar(n, { preset: n, anims: ["idle", "walk", "cast"] })

const SQ = ["..............", "..............", "..............", "cccccccccccccc", "cccccccccccccc", "cccccccccccccc", ".....cccc.....", ".....pppp.....", ".....pppp....."]
scene("gate", { w: 14 * 32, h: 9 * 32, bg: "#1f3a2c" },
  vilGroundStamp("gate_ground", SQ, { seed: 2 }),
  ...[0, 1, 2, 3, 4, 9, 10, 11, 12, 13].map((i) => stamp("vil_city_wall", i * 32, 30)),
  stamp("vil_gate", 176, -2),
  vilShadows([[224, 196, 18, 4], [80, 118, 16, 3], [370, 118, 16, 3], [60, 180, 22, 4], [394, 200, 9, 2], [130, 164, 9, 2], [316, 170, 9, 2],
    [240, 166, 9, 2], [208, 236, 9, 2], [248, 248, 9, 2], [168, 132, 9, 2], [282, 132, 9, 2]]),
  stamp("vil_planter", 62, 102), stamp("vil_planter", 352, 102), stamp("vil_statue", 207, 128),
  stamp("vil_bench", 112, 150), stamp("vil_bench", 300, 156), stamp("vil_cart", 34, 152), stamp("vil_signpost", 380, 170),
  stamp("vil_lamp", 150, 100), stamp("vil_lamp", 290, 100), stamp("vil_chicken", 98, 214), stamp("vil_chicken", 120, 226, { flip: "x" }), stamp("vil_cat", 316, 146),
  stamp("guard_idle_down", 152, 90), stamp("guard_idle_down", 264, 90), stamp("merchant_idle_right", 14, 150), stamp("maid_walk_left", 340, 200),
  stamp("benja_walk_up", 192, 196), stamp("lorian_walk_up", 230, 210), stamp("eldrin_walk_up", 176, 232), stamp("lyra_walk_up", 214, 244))

scene("crypt", { w: 12 * 32, h: 9 * 32, bg: "#0e0a14" },
  ...dunRoom(12, 9, ["wall", "torch", "wall", "chains", "torch", "wall", "wall", "torch", "chains", "wall", "torch", "wall"]),
  stamp("dun_pit", 64, 200), stamp("dun_blood", 300, 230), stamp("dun_cobweb", 8, 6),
  dunShadows([[192, 120, 22, 4], [52, 150, 15, 3], [330, 150, 15, 3], [120, 140, 9, 2], [264, 140, 9, 2], [150, 238, 9, 2], [190, 250, 9, 2],
    [230, 240, 9, 2], [116, 112, 6, 2], [274, 112, 6, 2], [330, 248, 20, 3], [30, 244, 10, 2], [270, 200, 9, 2]]),
  stamp("dun_portal", 170, 66), stamp("lich_cast_down", 177, 88),
  stamp("dun_brazier", 106, 84), stamp("dun_brazier", 264, 84),
  stamp("dun_sarcophagus", 36, 108), stamp("dun_sarcophagus", 314, 108), stamp("dun_statue", 14, 60), stamp("dun_statue", 344, 60),
  stamp("dun_coffin", 110, 126), stamp("dun_coffin", 256, 126), stamp("dun_treasure", 308, 226), stamp("dun_lever_on", 20, 236),
  stamp("wizard_cast_up", 254, 162), stamp("eldrin_walk_up", 134, 202), stamp("benja_walk_up", 172, 214), stamp("lyra_cast_up", 212, 206))
