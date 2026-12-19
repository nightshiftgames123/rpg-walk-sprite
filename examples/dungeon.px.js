// A battle in the dungeon: rpgdungeon for the place, rpgdark for the rune circle, rpgchar for everyone.
include("../lib/rpgchar.px.js")
include("../lib/rpgdark.px.js")
include("../lib/rpgdungeon.px.js")
rpgChar("lorian", { preset: "lorian", anims: ["idle", "attack"] })
rpgChar("benja", { preset: "benja", anims: ["walk"] })
rpgChar("lyra", { preset: "lyra", anims: ["cast"] })
rpgChar("eldrin", { preset: "eldrin", anims: ["attack"] })
rpgChar("necromancer", { preset: "necromancer", anims: ["cast"] })
rpgChar("darkknight", { preset: "darkknight", anims: ["idle"] })
rpgChar("cultist", { preset: "cultist", anims: ["idle"] })
rpgChar("goblin", { preset: "goblin", anims: ["walk"] })

scene("dungeon", { w: 12 * 32, h: 9 * 32, bg: "#0e0a14" },
  ...dunRoom(12, 9, ["torch", "wall", "cell", "cell", "wall", "torch", "door", "torch", "wall", "chains", "crack", "torch"]),
  stamp("dun_cobweb", 8, 6), stamp("dun_cobweb", 358, 6, { flip: "x" }),
  stamp("dun_stairs", 32, 224), stamp("dun_spikes", 96, 160), stamp("dun_spikes", 288, 128),
  stamp("dun_puddle", 236, 246), stamp("dun_blood", 214, 118), stamp("dun_blood", 128, 250),
  stamp("drk_runes", 156, 112),
  dunShadows([[64, 126, 12, 3], [316, 126, 12, 3], [192, 108, 28, 3], [192, 84, 9, 2], [244, 104, 9, 2], [140, 104, 8, 2],
    [282, 112, 8, 2], [336, 222, 14, 3], [306, 232, 8, 2], [186, 240, 9, 2], [228, 252, 9, 2], [150, 262, 9, 2], [110, 246, 9, 2]]),
  stamp("dun_skeleton", 30, 66), stamp("dun_coins", 342, 92),
  stamp("necromancer_cast_down", 176, 42),                 // behind the altar
  stamp("dun_altar", 166, 72),
  stamp("cultist_idle_down", 124, 62), stamp("cultist_idle_down", 266, 70),
  stamp("darkknight_idle_down", 228, 64 + 2),
  stamp("dun_pillar", 53, 50), stamp("dun_pillar", 305, 50),
  stamp("dun_chest_open", 324, 200), stamp("dun_coins", 300, 222),
  stamp("goblin_walk_left", 292, 190),                     // running off with the loot
  stamp("eldrin_attack_up", 170, 198), stamp("lyra_cast_up", 212, 210),
  stamp("lorian_attack_up", 134, 222), stamp("benja_walk_up", 94, 206))
