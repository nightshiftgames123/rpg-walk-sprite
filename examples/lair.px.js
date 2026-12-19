// The dragon's lair: rpgdungeon for the room, rpgmonsters + rpgbeasts for the creatures, rpgchar for the party.
include("../lib/rpgchar.px.js")
include("../lib/rpgdark.px.js")
include("../lib/rpgdungeon.px.js")
include("../lib/rpgmonsters.px.js")
include("../lib/rpgbeasts.px.js")
rpgChar("lorian", { preset: "lorian", anims: ["attack"] })
rpgChar("benja", { preset: "benja", anims: ["walk"] })
rpgChar("lyra", { preset: "lyra", anims: ["cast"] })
rpgChar("eldrin", { preset: "eldrin", anims: ["idle"] })

scene("lair", { w: 14 * 32, h: 10 * 32, bg: "#0e0a14" },
  ...dunRoom(14, 10, ["torch", "wall", "chains", "wall", "torch", "crack", "wall", "wall", "crack", "torch", "wall", "chains", "wall", "torch"]),
  stamp("dun_cobweb", 8, 6), stamp("dun_cobweb", 422, 6, { flip: "x" }),
  stamp("dun_coins", 170, 120), stamp("dun_coins", 250, 124), stamp("dun_coins", 214, 132), stamp("dun_coins", 196, 110),
  stamp("drk_bones", 120, 150), stamp("dun_blood", 300, 160), stamp("dun_puddle", 80, 250),
  stamp("dun_stairs", 208, 288),
  dunShadows([[224, 136, 34, 5], [60, 150, 14, 3], [390, 160, 14, 3], [356, 248, 10, 2], [104, 268, 8, 2], [150, 214, 8, 2],
    [300, 214, 8, 2], [190, 290, 9, 2], [228, 300, 9, 2], [270, 284, 9, 2], [150, 284, 9, 2], [340, 120, 12, 2]]),
  stamp("dun_pillar", 40, 70), stamp("dun_pillar", 386, 70),
  stamp("mon_dragon", 190, 76),
  stamp("mon_golem", 44, 112, { flip: "x" }), stamp("mon_wraith", 372, 120),
  stamp("mon_mimic", 322, 98), stamp("dun_chest", 350, 100),
  stamp("mon_imp", 132, 72, { flip: "x" }), stamp("mon_imp", 302, 60),
  stamp("mon_wolf", 120, 190, { flip: "x" }), stamp("mon_wolf", 286, 194),
  stamp("mon_snake", 330, 240), stamp("mon_rat", 92, 254, { flip: "x" }), stamp("mon_rat", 376, 286),
  stamp("mon_mushroom", 40, 230, { flip: "x" }), stamp("mon_mushroom", 402, 226),
  stamp("eldrin_idle_up", 172, 258), stamp("lorian_attack_up", 210, 248),
  stamp("lyra_cast_up", 250, 262), stamp("benja_walk_up", 136, 270))
