// The two maps of Iso Quest. Each map is a grid of tile corners (row = world y, column = world x, 16 world units
// per tile), the buildings and props standing on it ([sprite, wx, wy]), and who lives there.
const N = 24                                                   // tiles per side
const grid = (fill, paint) => {
  const g = [...Array(N + 1)].map(() => Array(N + 1).fill(fill))
  for (let y = 0; y <= N; y++) for (let x = 0; x <= N; x++) { const ch = paint(x, y); if (ch) g[y][x] = ch }
  return g.map((r) => r.join(""))
}
const T = 16, at = (tx, ty) => [tx * T, ty * T]                // world position of a tile corner

// ---------- the village: a cobbled high street, a plaza with a well, a lake, a crop field ----------
const village = {
  title: "Brightwater Village",
  key: { g: "grass", d: "path", c: "cobble", w: "water", f: "field", p: "plaza" },
  corners: grid("g", (x, y) => {
    if ((x - 3) ** 2 / 16 + (y - 19) ** 2 / 12 <= 1) return "w"                 // the lake, bottom left
    if (x >= 17 && x <= 22 && y >= 2 && y <= 7) return "f"                       // crop field, top right
    if (x >= 9 && x <= 14 && y >= 9 && y <= 14) return "p"                       // plaza
    if (y >= 11 && y <= 12) return "c"                                           // high street, west to east
    if (x >= 11 && x <= 12) return "d"                                           // lane, north to south
    return null
  }),
  buildings: [
    ["iso_inn", ...at(4, 3)], ["iso_cottage_blue", ...at(7, 6)], ["iso_house_red", ...at(13, 6)],
    ["iso_church", ...at(1, 7)], ["iso_shop_corner", ...at(15, 13)], ["iso_guildhall", ...at(2.5, 13)],
    ["iso_house_green", ...at(14, 18)], ["iso_cottage_thatch", ...at(18, 15)], ["iso_windmill_turning", ...at(19.5, 8)],
    ["iso_market", ...at(7, 16.5)],
  ],
  props: [
    ["iso_well", 184, 184], ["iso_lamp", 140, 210], ["iso_lamp", 236, 146], ["iso_bench", 150, 152],
    ["iso_pine", 6, 6], ["iso_pine", 40, 8], ["iso_oak", 300, 300], ["iso_pine", 360, 340], ["iso_oak", 20, 250],
    ["iso_oak", 330, 120], ["iso_pine", 120, 350], ["iso_bush", 250, 100], ["iso_cart", 330, 205], ["iso_pine", 90, 300],
  ],
  start: [40, 186],
  portal: { at: [372, 186], to: "evil", arrive: [30, 190], label: "To the Dark Town" },
  npcs: [
    { who: "merchant", at: [150, 180], say: "Fresh bread! Well... yesterday's bread." },
    { who: "maid", at: [200, 210], say: "The dark town lies east, past the glowing gate." },
    { who: "guard", at: [300, 186], say: "The necromancer raises the dead each night. End him, hero!" },
    { who: "sage", at: [100, 120], say: "Slimes love the lakeshore. Mind your step." },
    { who: "catfolk", at: [250, 250], say: "Mrrow. Swing with J or Space." },
  ],
  enemies: [
    { kind: "slime", at: [140, 290] }, { kind: "slime_blue", at: [170, 245] }, { kind: "slime", at: [200, 330] },
    { kind: "slime_red", at: [300, 60] }, { kind: "bat", at: [340, 30] },
  ],
}

// ---------- the dark town: black flagstone roads, a lava rift, poison pools, a cathedral ----------
const evil = {
  title: "Gravenspire",
  key: { a: "ash", s: "flag", l: "lava", x: "poison" },
  corners: grid("a", (x, y) => {
    if (Math.abs(x - y * 0.55 - 9) < 1.3 && y >= 14) return "l"                  // lava rift, south
    if ((x - 19) ** 2 + (y - 18) ** 2 <= 5) return "x"                           // poison pool
    if ((x - 5) ** 2 + (y - 4) ** 2 <= 3) return "x"
    if (y >= 11 && y <= 12) return "s"                                           // the black road, west to east
    if (x >= 14 && x <= 18 && y >= 4 && y <= 11) return "s"                      // cathedral square
    return null
  }),
  buildings: [
    ["iso_dark_cathedral", ...at(13.5, 1)], ["iso_dark_spire", ...at(10, 4)], ["iso_dark_spire", ...at(20, 5)],
    ["iso_dark_house", ...at(3, 7)], ["iso_dark_house_red", ...at(6, 13.5)], ["iso_dark_house", ...at(15, 14)],
    ["iso_dark_tower", ...at(21, 13.5)], ["iso_dark_crypt", ...at(1.5, 15.5)], ["iso_dark_house_red", ...at(9, 7)],
  ],
  props: [
    ["iso_grave", 40, 300], ["iso_grave", 60, 296], ["iso_grave", 80, 300], ["iso_grave", 50, 330], ["iso_grave", 74, 334],
    ["iso_dead_tree", 20, 40], ["iso_dead_tree", 300, 300], ["iso_dead_tree", 120, 340], ["iso_dead_tree", 350, 60],
    ["iso_brazier", 222, 140], ["iso_brazier", 282, 140], ["iso_brazier", 150, 170], ["iso_brazier", 150, 210],
    ["iso_skullpike", 100, 170], ["iso_skullpike", 100, 210], ["iso_skullpike", 330, 170], ["iso_skullpike", 330, 210],
  ],
  start: [30, 190],
  portal: { at: [8, 190], to: "village", arrive: [350, 186], label: "Back to the village" },
  npcs: [],
  enemies: [
    { kind: "skeleton", at: [130, 190] }, { kind: "skeleton", at: [200, 200] }, { kind: "ghost", at: [70, 320] },
    { kind: "bat", at: [160, 80] }, { kind: "bat", at: [300, 260] }, { kind: "cultist", at: [240, 180] },
    { kind: "cultist", at: [250, 120] }, { kind: "skeleton", at: [320, 330] }, { kind: "ghost", at: [340, 250] },
    { kind: "necromancer", at: [256, 96], boss: true },
  ],
}

module.exports = { N, T, MAPS: { village, evil } }
