// The two maps of Iso Quest, drawn big: buildings at 5x (a door fits a character), trees at 3x, props at 2x.
// Each map is a grid of tile corners (row = world y, column = world x, 16 world units per tile), the buildings and
// props standing on it ([sprite, wx, wy], in world units), and who lives there.
const N = 56                                                   // tiles per side
const T = 16, u = (t) => Math.round(t * T)                     // tiles -> world units
const grid = (fill, paint) => {
  const g = [...Array(N + 1)].map(() => Array(N + 1).fill(fill))
  for (let y = 0; y <= N; y++) for (let x = 0; x <= N; x++) { const ch = paint(x, y); if (ch) g[y][x] = ch }
  return g.map((r) => r.join(""))
}
const at = (tx, ty) => [u(tx), u(ty)]

// ---------- the village: a cobbled high street, a lane, a plaza with a well, a lake, a crop field ----------
const village = {
  title: "Brightwater Village",
  key: { g: "grass", d: "path", c: "cobble", w: "water", f: "field", p: "plaza" },
  corners: grid("g", (x, y) => {
    if ((x - 10) ** 2 / 49 + (y - 49) ** 2 / 25 <= 1) return "w"                // the lake, south-west
    if (x >= 40 && x <= 54 && y >= 3 && y <= 15) return "f"                      // crop field, north-east
    if (x >= 22 && x <= 35 && y >= 22 && y <= 35) return "p"                     // plaza
    if (y >= 27 && y <= 30) return "c"                                           // high street, west to east
    if (x >= 27 && x <= 30) return "d"                                           // lane, north to south
    return null
  }),
  buildings: [
    ["iso_church", ...at(3, 3)], ["iso_inn", ...at(13, 13)], ["iso_cottage_blue", ...at(3, 16)],
    ["iso_shop_corner", ...at(32, 14)], ["iso_windmill_turning", ...at(46, 17.5)],
    ["iso_guildhall", ...at(4, 33)], ["iso_house_green", ...at(17, 37)],
    ["iso_market", ...at(37, 36)], ["iso_cottage_thatch", ...at(44, 47)], ["iso_watchtower", ...at(49.5, 32)],
  ],
  props: [
    ["iso_well", u(28), u(33)], ["iso_lamp", u(22.5), u(25.5)], ["iso_lamp", u(34.5), u(25.5)], ["iso_lamp", u(22.5), u(31.5)],
    ["iso_lamp", u(34.5), u(31.5)], ["iso_bench", u(24), u(33.5)], ["iso_bench", u(31), u(23)],
    ["iso_pine", u(1), u(12)], ["iso_pine", u(15), u(2)], ["iso_oak", u(25), u(6)], ["iso_pine", u(37), u(4)],
    ["iso_oak", u(20), u(48)], ["iso_pine", u(26), u(52)], ["iso_oak", u(52), u(36)], ["iso_pine", u(35), u(50)],
    ["iso_oak", u(1), u(28)], ["iso_bush", u(12), u(24)], ["iso_bush", u(41), u(23)], ["iso_cart", u(42.5), u(24)],
    ["iso_oak", u(54), u(54)], ["iso_pine", u(2), u(54)], ["iso_bush", u(36), u(46)],
  ],
  start: [u(3), u(28.5)],
  portal: { at: [u(54.5), u(28.5)], to: "evil", arrive: [u(3), u(28.5)], label: "To the Dark Town" },
  npcs: [
    { who: "merchant", at: [u(47.5), u(42)], say: "Fresh bread! Well... yesterday's bread." },
    { who: "maid", at: [u(26), u(29)], say: "The dark town lies east, past the glowing gate." },
    { who: "guard", at: [u(51), u(26)], say: "The necromancer raises the dead each night. End him, hero!" },
    { who: "sage", at: [u(8), u(11)], say: "Slimes love the lakeshore. Mind your step." },
    { who: "catfolk", at: [u(18), u(24)], say: "Mrrow. Swing with J or Space." },
  ],
  enemies: [
    { kind: "slime", at: [u(19), u(44)] }, { kind: "slime_blue", at: [u(15), u(42.5)] }, { kind: "slime", at: [u(21), u(52)] },
    { kind: "slime_red", at: [u(44), u(9)] }, { kind: "bat", at: [u(50), u(4)] }, { kind: "slime_blue", at: [u(48), u(12)] },
  ],
}

// ---------- the dark town: a black road, the cathedral square, a lava rift, poison pools, a graveyard ----------
const evil = {
  title: "Gravenspire",
  key: { a: "ash", s: "flag", l: "lava", x: "poison" },
  corners: grid("a", (x, y) => {
    if (Math.abs(x - y * 0.55 - 18) < 2.2 && y >= 34) return "l"                 // lava rift, south
    if ((x - 50) ** 2 + (y - 46) ** 2 <= 10) return "x"                          // poison pools
    if ((x - 10) ** 2 + (y - 8) ** 2 <= 6) return "x"
    if (y >= 27 && y <= 30) return "s"                                           // the black road, west to east
    if (x >= 29 && x <= 47 && y >= 10 && y <= 27) return "s"                     // cathedral square
    return null
  }),
  buildings: [
    ["iso_dark_cathedral", ...at(31.5, 1)], ["iso_dark_spire", ...at(24, 6)], ["iso_dark_spire", ...at(49, 6)],
    ["iso_dark_house", ...at(6, 16)], ["iso_dark_house_red", ...at(14, 18)], ["iso_dark_house", ...at(17, 8)],
    ["iso_dark_house_red", ...at(14, 34)], ["iso_dark_house", ...at(46, 33)], ["iso_dark_tower", ...at(33, 44)],
    ["iso_dark_crypt", ...at(4, 43)],
  ],
  props: [
    ["iso_grave", u(4), u(51)], ["iso_grave", u(7), u(51)], ["iso_grave", u(10), u(51)], ["iso_grave", u(5.5), u(54)],
    ["iso_grave", u(8.5), u(54)], ["iso_grave", u(12), u(46)], ["iso_grave", u(12), u(49)],
    ["iso_dead_tree", u(2), u(3)], ["iso_dead_tree", u(40), u(52)], ["iso_dead_tree", u(26), u(46)], ["iso_dead_tree", u(53), u(20)],
    ["iso_dead_tree", u(2), u(36)], ["iso_dead_tree", u(30), u(38)],
    ["iso_brazier", u(28.5), u(25.5)], ["iso_brazier", u(47.5), u(25.5)], ["iso_brazier", u(28.5), u(11)], ["iso_brazier", u(47.5), u(11)],
    ["iso_skullpike", u(12), u(26.3)], ["iso_skullpike", u(12), u(31.3)], ["iso_skullpike", u(22), u(26.3)], ["iso_skullpike", u(22), u(31.3)],
  ],
  start: [u(3), u(28.5)],
  portal: { at: [u(1.2), u(28.5)], to: "village", arrive: [u(52), u(28.5)], label: "Back to the village" },
  npcs: [],
  enemies: [
    { kind: "skeleton", at: [u(16), u(28.5)] }, { kind: "skeleton", at: [u(24), u(29)] }, { kind: "ghost", at: [u(9), u(48)] },
    { kind: "bat", at: [u(34), u(16)] }, { kind: "bat", at: [u(20), u(40)] }, { kind: "cultist", at: [u(34), u(24)] },
    { kind: "cultist", at: [u(42), u(18)] }, { kind: "skeleton", at: [u(40), u(50)] }, { kind: "ghost", at: [u(52), u(40)] },
    { kind: "skeleton", at: [u(38), u(28.5)] }, { kind: "cultist", at: [u(20), u(15)] },
    { kind: "necromancer", at: [u(38.5), u(14)], boss: true },
  ],
}

module.exports = { N, T, MAPS: { village, evil } }
