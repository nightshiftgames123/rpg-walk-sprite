// The five reference characters, each from its preset.
include("../lib/rpgchar.px.js")
for (const n of ["lorian", "benja", "lyra", "eldrin", "base"]) rpgChar(n, { preset: n })

// showcase: one column per character, one row per move
const CAST = ["lorian", "benja", "lyra", "eldrin", "base"]
const MOVES = [["walk", "down"], ["walk", "left"], ["walk", "up"], ["attack", "right"], ["cast", "down"], ["hurt", "left"]]
scene("party", { w: 64 + CAST.length * 40, h: MOVES.length * 46 + 14, bg: "#2b2333" },
  (c) => {
    CAST.forEach((n, k) => c.text(64 + k * 40 + 16, 3, n.toUpperCase(), "#c9b7a6", { align: "c" }))
    MOVES.forEach(([a, d], r) => c.text(4, 30 + r * 46, `${a}\n${d}`.toUpperCase(), "#8f8091"))
  },
  ...CAST.flatMap((n, k) => MOVES.map(([a, d], r) => stamp(`${n}_${a}_${d}`, 64 + k * 40, 12 + r * 46))))
