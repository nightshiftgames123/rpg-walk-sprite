// A battle with the interface on top: rpgbiomes ground, beasts, rpgui effects, icons, bars and panels.
include("../lib/rpgchar.px.js")
include("../lib/rpgvillage.px.js")
include("../lib/rpgbiomes.px.js")
include("../lib/rpgmonsters.px.js")
include("../lib/rpgbeasts.px.js")
include("../lib/rpgui.px.js")
include("../lib/rpgfont.px.js")
for (const n of ["lorian", "benja", "lyra", "eldrin"]) rpgChar(n, { preset: n, anims: ["attack", "cast", "idle"] })

const G = ["ffffffffffffff", "ffffffffffffff", "fffffppppfffff", "ffffppppppffff", "fffppppppppfff", "fffppppppppfff", "ffffpppppppfff", "ffffffpppfffff", "ffffffffffffff", "ffffffffffffff"]
const BAG = ["sword", "bow", "staff", "shield", "helmet", "armor", "potion_red", "potion_blue", "scroll", "book", "apple", "bread", "gem_blue", "key", "bomb", "map"]
scene("hud", { w: 448, h: 320, bg: "#0e140e" },
  bioGroundStamp("hud_ground", G, { seed: 11 }),
  bioShadows([[104, 188, 9, 2], [80, 152, 9, 2], [130, 222, 9, 2], [64, 238, 9, 2], [212, 176, 14, 3], [248, 214, 14, 3], [204, 132, 20, 4]]),
  stamp("bio_oak", -20, -40), stamp("vil_pine", 330, -12), stamp("bio_oak", 140, -58), stamp("vil_pine", 290, 10),
  stamp("lyra_cast_right", 50, 112), stamp("lorian_attack_right", 88, 148), stamp("eldrin_idle_right", 36, 196), stamp("benja_attack_right", 112, 184),
  stamp("fx_shield", 34, 186),
  stamp("mon_golem", 186, 92), stamp("fx_lightning", 194, 44),
  stamp("mon_wolf", 196, 154, { flip: "x" }), stamp("fx_slash", 128, 136), stamp("fx_hit", 196, 150),
  stamp("mon_imp", 232, 186), stamp("fx_ice", 150, 196, { flip: "x" }), stamp("fx_explosion", 222, 176),
  stamp("fx_heal", 52, 124),
  uiBox(4, 264, 300, 52),
  ...[["Lorian", 0.8, 0.3], ["Benja", 0.55, 0.2], ["Lyra", 0.9, 0.75], ["Eldrin", 1, 0.1]].flatMap(([n, h, m], i) => [
    stamp("item_heart", 12 + i * 73, 272), uiBarFill(26 + i * 73, 273, 44, h, "hp"), stamp("ui_mana", 13 + i * 73, 285), uiBarFill(26 + i * 73, 287, 44, m, "mp"), uiBarFill(12 + i * 73, 302, 58, 0.25 + i * 0.18, "xp")]),
  uiBox(320, 8, 124, 150),
  ...BAG.map((b, i) => stamp(i === 6 ? "ui_slot_selected" : "ui_slot", 328 + (i % 4) * 28, 18 + Math.floor(i / 4) * 28)),
  ...BAG.map((b, i) => stamp(b === "key" ? "item_key" : "icon_" + b, 330 + (i % 4) * 28 + (b === "key" ? 1 : 0), 20 + Math.floor(i / 4) * 28 + (b === "key" ? 4 : 0))),
  stamp("ui_cursor", 394, 60),
  uiBox(320, 164, 124, 40, "paper"), stamp("icon_potion_red", 328, 176), stamp("icon_coins", 382, 176),
  uiBox(312, 264, 132, 52), stamp("ui_button", 322, 272), stamp("ui_button_pressed", 384, 272), stamp("ui_button", 322, 294), stamp("ui_button", 384, 294), stamp("ui_next", 430, 302),
  rpgText(346, 277, "FIGHT", "#fff3b0", { shadow: "#1d120c", align: "center" }), rpgText(408, 278, "MAGIC", "#f2c94c", { shadow: "#1d120c", align: "center" }),
  rpgText(346, 299, "ITEM", "#fff3b0", { shadow: "#1d120c", align: "center" }), rpgText(408, 299, "RUN", "#fff3b0", { shadow: "#1d120c", align: "center" }),
  rpgText(346, 172, "×3", "#4d3020"), rpgText(398, 172, "120", "#4d3020"), rpgText(382, 190, "POTION", "#6e4528", { align: "center" }),
  ...["LORIAN", "BENJA", "LYRA", "ELDRIN"].map((n, i) => rpgText(41 + i * 73, 255, n, "#fff3b0", { shadow: "#1d120c", align: "center" })))
