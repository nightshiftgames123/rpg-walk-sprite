// The throne room: rpgtiles + rpginterior for the hall, rpgchar for the court and the party.
include("../lib/rpgchar.px.js")
include("../lib/rpgtiles.px.js")
include("../lib/rpginterior.px.js")
include("../lib/rpgmonsters.px.js")
rpgChar("king", { preset: "king", anims: ["idle"] })
rpgChar("queen", { preset: "queen", anims: ["idle"] })
rpgChar("guard", { preset: "guard", anims: ["idle"] })
rpgChar("merchant", { preset: "merchant", anims: ["idle"] })
rpgChar("maid", { preset: "maid", anims: ["idle"] })
for (const n of ["lorian", "benja", "lyra", "eldrin"]) rpgChar(n, { preset: n, anims: ["idle", "walk"] })

scene("throne", { w: 14 * 32, h: 10 * 32, bg: "#0e0a14" },
  ...intRoom(14, 10, ["torch", "window", "wall", "banner", "window", "banner", "wall", "wall", "banner", "window", "banner", "wall", "window", "torch"], "castle"),
  ...[3, 4, 5, 6, 7, 8].map((y) => stamp(y === 8 ? "int_carpet_end" : "int_carpet", 208, y * 32)),
  intShadows([[224, 120, 30, 4], [190, 118, 24, 4], [258, 118, 24, 4], [56, 152, 14, 3], [392, 152, 14, 3], [56, 262, 14, 3], [392, 262, 14, 3],
    [138, 140, 9, 2], [310, 140, 9, 2], [178, 204, 9, 2], [270, 204, 9, 2], [206, 250, 9, 2], [244, 262, 9, 2], [168, 272, 9, 2], [282, 282, 9, 2],
    [96, 118, 8, 2], [352, 118, 8, 2]]),
  stamp("int_throne", 168, 64), stamp("int_throne", 236, 64),
  stamp("king_idle_down", 175, 70), stamp("queen_idle_down", 243, 70),
  stamp("int_candelabra", 150, 88), stamp("int_candelabra", 282, 88),
  stamp("int_armor", 86, 78), stamp("int_armor", 342, 78, { flip: "x" }),
  stamp("int_pillar", 44, 70), stamp("int_pillar", 380, 70), stamp("int_pillar", 44, 180), stamp("int_pillar", 380, 180),
  stamp("guard_idle_down", 123, 100), stamp("guard_idle_down", 295, 100),
  stamp("guard_idle_right", 162, 166), stamp("guard_idle_left", 256, 166),
  stamp("eldrin_idle_up", 190, 214), stamp("lorian_walk_up", 228, 224),
  stamp("lyra_walk_up", 152, 236), stamp("benja_walk_up", 266, 246))

scene("shop", { w: 11 * 32, h: 8 * 32, bg: "#14100d" },
  ...intRoom(11, 8, ["wall", "picture", "wall", "window", "wall", "wall", "window", "wall", "door", "wall", "picture"], "home"),
  stamp("int_rug_round", 150, 170),
  intShadows([[100, 128, 90, 4], [24, 120, 14, 3], [56, 120, 14, 3], [300, 118, 16, 3], [240, 214, 18, 3], [210, 226, 6, 2], [272, 226, 6, 2],
    [42, 214, 8, 2], [190, 200, 9, 2], [134, 210, 9, 2], [312, 214, 9, 2]]),
  stamp("int_shelf_potions", 8, 64), stamp("int_bookshelf", 40, 64),
  stamp("merchant_idle_down", 96, 74), stamp("maid_idle_down", 136, 72),
  ...[16, 48, 80, 112, 144, 176].map((x) => stamp("int_counter", x, 104)),
  stamp("int_scales", 60, 98), stamp("int_sack", 150, 92), stamp("tav_candle", 98, 92), stamp("item_potion", 124, 96), stamp("item_potion", 132, 97),
  stamp("int_weapon_rack", 284, 72), stamp("int_shield_wall", 150, 24), stamp("int_plant", 214, 82),
  stamp("tav_barrel", 326, 100), stamp("int_sack", 30, 200), stamp("int_sack", 40, 206), stamp("tav_crate", 10, 196),
  stamp("int_table_round", 222, 190), stamp("int_chair", 202, 206), stamp("int_chair", 264, 206, { flip: "x" }),
  stamp("lyra_idle_up", 120, 168), stamp("benja_idle_up", 176, 170), stamp("lorian_idle_left", 302, 172))
