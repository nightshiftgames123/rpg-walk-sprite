// Two places from rpgcoast: a harbor beach with a ship and a lighthouse, and a crystal mine under the cliffs.
include("../lib/rpgchar.px.js")
include("../lib/rpgvillage.px.js")
include("../lib/rpgbiomes.px.js")
include("../lib/rpgmonsters.px.js")
include("../lib/rpgbeasts.px.js")
include("../lib/rpgcoast.px.js")
for (const n of ["lorian", "benja", "lyra", "eldrin"]) rpgChar(n, { preset: n, anims: ["idle", "walk", "attack", "cast"] })

const BEACH = ["wwwwwwwwwwwwww", "wwwwwwwwwwwwww", "wwwwwwwwwwwwww", "wwwwwwwwwwwwdd", "wwwwwwwwwddddd", "dwwwwwddddddd d".replace(" ", ""),
  "dddddddddddddd", "dddddddddddddd", "dddddddddddddd", "dddddddddddddd"]
scene("harbor", { w: 14 * 32, h: 10 * 32, bg: "#1d3c63" },
  ...vilWaterStamps(BEACH), bioGroundStamp("beach_ground", BEACH, { seed: 9 }),
  stamp("cst_rock_surf", 300, 40), stamp("cst_rock_surf", 20, 120), stamp("cst_ship", 40, -6),
  stamp("cst_pier", 196, 92), stamp("cst_rowboat", 250, 140),
  stamp("cst_shells", 60, 280), stamp("cst_starfish", 330, 300), stamp("cst_starfish", 120, 236), stamp("cst_sandcastle", 280, 262),
  bioShadows([[396, 132, 20, 4], [70, 212, 9, 2], [104, 226, 9, 2], [140, 214, 9, 2], [176, 230, 9, 2], [240, 238, 11, 3], [272, 252, 11, 3], [36, 292, 18, 3]]),
  stamp("cst_lighthouse", 374, 14), stamp("cst_net", 18, 262), stamp("cst_anchor", 160, 280), stamp("cst_anchor", 236, 186), stamp("bio_palm", 400, 200),
  stamp("lorian_idle_right", 56, 172), stamp("lyra_cast_right", 92, 186), stamp("benja_walk_right", 126, 174), stamp("eldrin_attack_right", 160, 190),
  stamp("mon_crab", 220, 222), stamp("mon_crab", 254, 238, { flip: "x" }), stamp("mon_merfolk", 186, 98), stamp("mon_serpent", 300, 70),
  stamp("cst_gull", 150, 30), stamp("cst_gull", 230, 14, { flip: "x" }), stamp("cst_gull", 330, 118))

const MINE = ["rrrrrrrrrrrrrr", "rrrrrrrrrrrrrr", "rrcccccrrrcccr", "rccccccccccccr", "rccmmmmmmmmmcr", "rcccccccccccwr",
  "rrcccccccccwwr", "rcccccrrccccwr", "rcccccrrcccccr", "rrrrrrrrrrrrrr"]
scene("mine", { w: 14 * 32, h: 10 * 32, bg: "#16121c" },
  ...vilWaterStamps(MINE), cavGroundStamp("mine_ground", MINE, { seed: 4 }),
  ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => stamp("cav_rails_h", i * 32, 140)),
  stamp("cav_drip", 352, 160), stamp("cav_mushrooms_glow", 300, 222), stamp("cav_mushrooms_glow", 52, 240),
  cavShadows([[110, 162, 16, 3], [300, 164, 9, 2], [150, 196, 9, 2], [184, 206, 9, 2], [120, 216, 9, 2], [230, 190, 9, 2], [270, 258, 12, 3], [60, 128, 12, 3]]),
  stamp("cav_support", 40, 52), stamp("cav_support", 330, 52), stamp("cav_lantern", 60, 60), stamp("cav_lantern", 352, 60),
  stamp("cav_crystal", 196, 68), stamp("cav_crystal_purple", 222, 78), stamp("cav_crystal", 400, 180), stamp("cav_crystal_purple", 36, 196),
  stamp("cav_stalagmite", 166, 70), stamp("cav_stalagmite_small", 260, 92), stamp("cav_stalagmite_small", 130, 270), stamp("cav_stalagmite", 300, 250),
  stamp("cav_ore", 46, 104), stamp("cav_boulder", 330, 272), stamp("cav_pickaxe", 80, 116), stamp("cav_minecart", 96, 132),
  stamp("benja_walk_right", 132, 170), stamp("eldrin_attack_right", 166, 182), stamp("lyra_cast_right", 102, 192), stamp("lorian_idle_right", 70, 176),
  stamp("mon_troll", 222, 160), stamp("mon_beetle", 268, 196), stamp("mon_beetle", 250, 226, { flip: "x" }), stamp("mon_bat", 290, 108))
