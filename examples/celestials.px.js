// An angel and a succubus, made two ways: first only from options the library already had (colors, horns,
// long hair, robes), then with the new wings and halo options.
include("../lib/rpgchar.px.js")

const angelColors = { hair: ["#f6dc7a", "#c9a23c", "#fff4c0"], skin: ["#f6d8c0", "#d8a88c"], eyes: ["#5aa8e8", "#1c3a6a"],
  tunic: ["#f4f2ec", "#c8c4d4"], cloak: ["#e8e4f4", "#b8b2cc", "#8a84a2"], trim: ["#f4cf4a", "#a87a1e"],
  pants: ["#e8e4f4", "#b8b2cc"], boots: ["#f0e0b0", "#b89c5c"], leather: ["#d8c890", "#a89058"], blade: ["#fff8d0", "#c8b060"],
  wings: ["#fbfaf6", "#d8d4e4", "#a49eb8"] }
const succColors = { hair: ["#3a1430", "#1c0818", "#6a2a58"], skin: ["#e8a0b0", "#b86878"], eyes: ["#ffd040", "#5a0820"],
  tunic: ["#2a0e22", "#14060f"], cloak: ["#8a1438", "#5a0c24", "#300614"], trim: ["#c83a6a", "#7a1a3a"],
  pants: ["#2a0e22", "#14060f"], boots: ["#3a1028", "#1c0612"], leather: ["#4a1430", "#2a0a1a"], horns: ["#2a1424", "#120810"],
  blade: ["#f0d0e0", "#8a5070"], wings: ["#8a1c52", "#f07ab8", "#4a0a2a"] }

// 1) options only: no new drawing code
rpgChar("angel_basic", { hair: "long", hairLen: 30, outfit: "robe", scarf: false, back: "none", weapon: "none", cloak: "long", cloakTrim: true, colors: angelColors })
rpgChar("succubus_basic", { horns: true, hair: "long", hairLen: 30, outfit: "coat", scarf: false, back: "none", weapon: "dagger", cloak: false, colors: succColors })
// 2) with the new parts
rpgChar("angel", { hair: "long", hairLen: 30, outfit: "robe", scarf: false, back: "none", weapon: "twin", cloak: false, halo: true, wings: "angel", colors: angelColors })
rpgChar("succubus", { horns: true, wings: "bat", hair: "long", hairLen: 30, outfit: "coat", scarf: false, back: "none", weapon: "dagger", cloak: false, colors: succColors })

scene("celestials", { w: 392, h: 100, bg: "#2a2438" },
  ...["down", "left", "up", "right"].map((d, i) => stamp("angel_basic_walk_" + d, 4 + i * 32, 4)),
  ...["down", "left", "up", "right"].map((d, i) => stamp("succubus_basic_walk_" + d, 4 + i * 32, 52)),
  ...["down", "left", "up", "right"].map((d, i) => stamp("angel_walk_" + d, 140 + i * 62, 4)),
  ...["down", "left", "up", "right"].map((d, i) => stamp("succubus_walk_" + d, 140 + i * 62, 52)))
