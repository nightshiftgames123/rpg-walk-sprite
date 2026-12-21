// Body types: the same options drawn as normal, dwarf, big, child and slim.
include("../lib/rpgchar.px.js")

const bodies = ["normal", "dwarf", "big", "child", "slim"]
for (const b of bodies) rpgChar("hero_" + b, { preset: "benja", body: b })
for (const b of bodies) rpgChar("guard_" + b, { preset: "guard", body: b })
rpgChar("dwarf_true", { preset: "dwarf", body: "dwarf" })
rpgChar("ogre", { hair: "bald", beard: "short", body: "big", outfit: "vest", scarf: false, back: "none", weapon: "axe", cloak: false,
  colors: { skin: "green", hair: "brown", leather: ["#6a4a2a", "#44301a"] } })
rpgChar("kid", { preset: "catfolk", body: "child", weapon: "none", back: "none" })
rpgChar("elf_slim", { preset: "eldrin", body: "slim" })

const cell = 40, dirs = ["down", "left", "up", "right"]
const row = (names, y) => names.flatMap((n, j) => dirs.map((d, i) => {
  const w = n.includes("big") || n === "ogre" ? 36 : n.includes("dwarf") ? 34 : 30
  return stamp(`${n}_walk_${d}`, 4 + (j * 4 + i) * cell + Math.floor((cell - w) / 2), y)
}))
for (const a of ["walk"])
  scene("bodies", { w: 20 * cell + 8, h: 3 * 46 + 4, bg: "#2a2438" },
    ...row(bodies.map((b) => "hero_" + b), 4), ...row(bodies.map((b) => "guard_" + b), 50),
    ...row(["dwarf_true", "ogre", "kid", "elf_slim"], 96))
