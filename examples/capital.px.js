// The capital: a bright city around a castle. rpgvillage for the place, rpgchar for heroes and townsfolk.
include("../lib/rpgchar.px.js")
include("../lib/rpgvillage.px.js")
const A = ["idle", "walk"]
for (const n of ["lorian", "benja", "lyra", "eldrin"]) rpgChar(n, { preset: n, anims: A })
rpgChar("guard", { outfit: "armor", hair: "messy", scarf: false, back: "none", weapon: "dagger", cloak: true, anims: ["idle"],
  colors: { cloak: ["#4a6db0", "#344f86", "#22355c"], armor: ["#c9cfd6", "#8f98a3", "#59616c"], hair: ["#5a3b22", "#3a2414", "#7d5634"], pants: ["#3b4a6e", "#262f48"] } })
rpgChar("maid", { hair: "long", hairLen: 26, outfit: "coat", scarf: false, back: "bag", weapon: "none", cloak: false, anims: A,
  colors: { hair: ["#e0c070", "#a6843e", "#f4dc96"], tunic: ["#4f8a5a", "#2f5a38"], leather: ["#e8e0cc", "#b8ae98"], pants: ["#5a4a3a", "#3a2e24"] } })
rpgChar("merchant", { hair: "messy", outfit: "vest", scarf: true, back: "none", weapon: "none", cloak: false, anims: ["idle"],
  colors: { hair: ["#7a7a7a", "#4a4a4a", "#a0a0a0"], tunic: ["#a3542e", "#6e3820"], scarf: ["#d8a456", "#9a7232"] } })

const MAP = [            // 20 x 12 cells: . grass, p path, c cobble, w water
  "....................",
  "....................",
  "....................",
  "....................",
  "....................",
  "........cccc........",
  "ccwwcccccccccccccccc",
  "..ww...cccccc.......",
  "..ww...cccccc..pp...",
  "..ww...cccccc..pp...",
  "..ww....pppp...pp...",
  "..ww....pppp...pp...",
]

scene("capital", { w: 20 * 32, h: 12 * 32, bg: "#4f8a3f" },
  ...vilWaterStamps(MAP),
  vilGroundStamp("capital_ground", MAP),
  vilShadows([[320, 186, 92, 5], [190, 183, 20, 4], [450, 183, 20, 4], [48, 186, 48, 4], [590, 186, 48, 4], [312, 280, 26, 5],
    [536, 346, 34, 4], [604, 346, 34, 4], [24, 270, 20, 4], [24, 356, 20, 4], [220, 292, 30, 4], [420, 292, 30, 4]]),
  // skyline: houses, towers, the castle
  stamp("vil_tree", 150, 40), stamp("vil_pine", 470, 70), stamp("vil_pine", 490, 90),
  stamp("vil_house_blue", 0, 90), stamp("vil_smoke", 71, 64),
  stamp("vil_tower", 170, 72), stamp("vil_tower", 430, 72),
  stamp("vil_castle", 232, 2),
  stamp("vil_house", 544, 90), stamp("vil_smoke", 615, 64),
  stamp("vil_banner", 98, 150), stamp("vil_banner", 210, 150), stamp("vil_banner", 418, 150), stamp("vil_banner", 530, 150),
  stamp("guard_idle_down", 288, 150), stamp("guard_idle_down", 322, 150),
  stamp("vil_lamp", 120, 160), stamp("vil_lamp", 500, 160),
  // the river and its bridge
  stamp("vil_bridge", 56, 182),
  // the plaza
  stamp("merchant_idle_down", 208, 214), stamp("vil_stall", 190, 236), stamp("vil_stall", 388, 236),
  stamp("vil_fountain", 286, 246),
  stamp("maid_walk_right", 352, 222),
  stamp("lorian_idle_right", 250, 246), stamp("benja_walk_up", 330, 270),
  stamp("lyra_idle_left", 360, 258), stamp("eldrin_walk_left", 108, 168),   // crossing the bridge
  // outskirts
  stamp("vil_tree", 0, 200), stamp("vil_tree", 0, 286), stamp("vil_bush", 150, 330), stamp("vil_flowers", 170, 300),
  stamp("vil_house_small", 504, 250), stamp("vil_house_stone", 568, 250),
  stamp("vil_well", 440, 300), stamp("vil_hay", 610, 352), stamp("vil_flowers", 470, 352), stamp("vil_rock", 200, 360))
