// Weather and spells from rpgfx: a village square in the rain where the party fights back a dark invasion.
include("../lib/rpgchar.px.js")
include("../lib/rpgvillage.px.js")
include("../lib/rpgmonsters.px.js")
include("../lib/rpgbeasts.px.js")
include("../lib/rpgui.px.js")
include("../lib/rpgfx.px.js")
for (const n of ["lorian", "benja", "lyra", "eldrin"]) rpgChar(n, { preset: n, anims: ["idle", "walk", "attack", "cast"] })
rpgChar("necro", { preset: "necromancer", anims: ["cast"] })

const MAP = ["..............", "..............", "pppppppppppppp", "....cccccc....", "...cccccccc...", "...cccccccc..w",
  "....cccccc..ww", ".....pp....www", ".....pp....www", ".....pp.....ww"]
scene("storm", { w: 14 * 32, h: 10 * 32, bg: "#4f8a3f" },
  ...vilWaterStamps(MAP), vilGroundStamp("storm_ground", MAP, { seed: 2 }),
  vilShadows([[60, 60, 40, 4], [380, 60, 40, 4], [224, 62, 30, 4], [96, 182, 9, 2], [128, 196, 9, 2], [92, 214, 9, 2], [130, 228, 9, 2],
    [300, 180, 12, 3], [330, 214, 12, 3], [280, 236, 9, 2], [370, 160, 9, 2]]),
  stamp("vil_house", 10, -20), stamp("vil_house_stone", 330, -20), stamp("vil_well", 200, 20), stamp("vil_lamp", 150, 60), stamp("vil_lamp", 290, 60),
  stamp("vil_tree", -10, 230), stamp("vil_bush", 380, 260),
  stamp("eldrin_attack_right", 112, 160), stamp("benja_attack_right", 120, 196), stamp("lyra_cast_right", 76, 178), stamp("lorian_cast_right", 80, 214),
  stamp("fx_holy", 268, 140), stamp("mon_wraith", 270, 160),
  stamp("fx_fire_pillar", 306, 176), stamp("mon_imp", 310, 196),
  stamp("mon_skeleton", 262, 212), stamp("fx_stun", 264, 206),
  stamp("necro_cast_left", 356, 140), stamp("fx_vortex", 352, 222), stamp("fx_poison_cloud", 196, 236),
  stamp("fx_arrow", 180, 178, { flip: "x" }), stamp("fx_bubble", 210, 202, { flip: "x" }), stamp("fx_meteor", 168, 120),
  stamp("fx_teleport", 34, 150), stamp("fx_charm", 140, 140),
  ...rpgWeather("fx_rain", 14 * 32, 10 * 32))
