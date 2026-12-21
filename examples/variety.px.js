// Character variety: beards, new hairstyles (ponytail, bun, bald), cat ears, cat and demon tails,
// named skin tones and hair colors, and the new weapons (staff, spear, axe, bow) and shield.
// The six are presets now; the last line shows the same options mixed by hand.
include("../lib/rpgchar.px.js")

for (const p of ["dwarf", "ranger", "sage", "catfolk", "imp", "guard"]) rpgChar(p, { preset: p })
rpgChar("dwarf_red", { preset: "dwarf", beard: "short", weapon: "staff", shield: false, colors: { skin: "pale", hair: "red" } })

const names = ["dwarf", "ranger", "sage", "catfolk", "imp", "guard"]
for (const a of ["walk", "attack"])
  scene("variety" + (a === "walk" ? "" : "_attack"), { w: 8 * 34 + 4, h: 3 * 46 + 4, bg: "#2a2438" },
    ...names.flatMap((n, j) => ["down", "left", "up", "right"].map((d, i) =>
      stamp(`${n}_${a}_${d}`, 4 + i * 34 + (j % 2) * 136 - (n === "dwarf" ? 2 : 0), 4 + Math.floor(j / 2) * 46))))
