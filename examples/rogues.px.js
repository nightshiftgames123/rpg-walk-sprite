// The rogues' gallery: the newer villains and the wizard in a standoff on the evil town's square.
include("../lib/rpgchar.px.js")
include("../lib/rpgdark.px.js")
include("../lib/rpgmonsters.px.js")
include("../lib/rpgui.px.js")
rpgChar("wizard", { preset: "wizard", anims: ["cast"] })
rpgChar("witch", { preset: "witch", anims: ["cast"] })
rpgChar("lich", { preset: "lich", anims: ["cast"] })
rpgChar("orc", { preset: "orc", anims: ["attack"] })
rpgChar("bandit", { preset: "bandit", anims: ["walk"] })
rpgChar("darkelf", { preset: "darkelf", anims: ["attack"] })
rpgChar("eldrin", { preset: "eldrin", anims: ["attack"] })
rpgChar("benja", { preset: "benja", anims: ["walk"] })

const MAP = ["..............", "..............", "..cccccccccc..", ".cccccccccccc.", ".cccccccccccc.", "..cccccccccxx.", "........xxxx..", ".............."]
scene("rogues", { w: 14 * 32, h: 8 * 32, bg: "#120c14" },
  ...drkPoolStamps(MAP), drkGroundStamp("rogues_ground", MAP, { seed: 4 }),
  stamp("drk_runes", 268, 96),
  drkShadows([[70, 112, 18, 4], [380, 112, 18, 4], [140, 124, 9, 2], [190, 132, 9, 2], [300, 128, 9, 2], [350, 138, 9, 2], [244, 166, 9, 2],
    [96, 178, 9, 2], [150, 196, 9, 2], [300, 186, 9, 2], [40, 214, 14, 3], [214, 222, 10, 3]]),
  stamp("drk_spire", 20, -60), stamp("drk_house_purple", 112, -14), stamp("drk_spire", 372, -64), stamp("drk_house", 274, -12),
  stamp("drk_brazier", 60, 84), stamp("drk_brazier", 372, 84), stamp("drk_grave", 18, 196), stamp("drk_deadtree", 400, 150), stamp("drk_skullpike", 196, 196),
  stamp("lich_cast_down", 280, 84), stamp("fx_lightning", 230, 92), stamp("witch_cast_left", 340, 90), stamp("fx_orb", 316, 108),
  stamp("orc_attack_left", 272, 150), stamp("darkelf_attack_left", 322, 138), stamp("bandit_walk_left", 228, 128),
  stamp("wizard_cast_right", 124, 92), stamp("fx_shield", 114, 82), stamp("eldrin_attack_right", 176, 98), stamp("benja_walk_right", 130, 154),
  stamp("fx_ice", 204, 118, { flip: "x" }), stamp("fx_hit", 262, 154))
