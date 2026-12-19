// rpgtiles.px.js: fantasy interior tiles and props for pxl, on a 32 px grid, matching rpgchar.
// 3/4 view (floor seen from above, walls and furniture show their front faces), light from the
// top left, the same dark outline-brown and earthy palette as the characters.
// include("<abs path>/rpgtiles.px.js"); every asset is named tav_*.
// Keys here never clash with rpgchar.px.js, so both can be included in one file.

pal({
  0: "#14100d",                                                   // deepest shadow / wall tops
  1: "#2a1a12", 2: "#4d3020", 3: "#6e4528", 4: "#8f5f37", 9: "#b07c4a",   // wood, dark -> lit edge
  5: "#25232b", 6: "#3f3b46", 7: "#5d5866", 8: "#827b8a",         // stone
  d: "#7d6a4f", Q: "#a48c69", q: "#c9b48f",                       // plaster: dark, stained, clean
  n: "#1f2b47", N: "#3b5683", v: "#9fb8e0",                       // night window, moonlight
  U: "#7a1f10", u: "#d8461c", R: "#ff9d2e", r: "#ffe27a",         // fire
  K: "#5a4a2a", J: "#d8a456", O: "#6e2a30", I: "#9c3f3a",         // rug: dark, gold, red, light red
  z: "#3e8a5b", Z: "#a33b3b", j: "#4a6db0", X: "#dfe8d8",         // bottles, glass shine
  Y: "#8a8f99",                                                   // iron
})
ramps("012349", "05678", "dQq", "nNv", "UuRr", "OIJ")

const TAV = 32   // tile size

// ---------- floor ----------
// planks run left-right, 8 px each: lit top edge, dark gap, joints offset per row, a few grain marks
function tavFloor(c, seed) {
  c.rect(0, 0, TAV, TAV, "3")
  for (let r = 0; r < 4; r++) {
    const y = r * 8, j = (r * 13 + seed * 9 + 5) % TAV
    c.hline(0, y, TAV, "4"); c.hline(0, y + 7, TAV, "1")
    c.vline(j, y, 7, "1"); c.px((j + 1) % TAV, y + 1, "4")
    c.hline((j + 7) % 24, y + 3, 5, "2"); c.hline((j + 18) % 26, y + 5, 3, "2")
  }
  if (seed === 2) { c.px(20, 11, "2"); c.px(21, 11, "1"); c.px(21, 12, "2") }   // knot
}
for (let s = 0; s < 3; s++) sprite("tav_floor_" + s, { w: TAV, h: TAV }, (c) => tavFloor(c, s))

// ---------- back wall: 32 x 64, timber frame with plaster above a plank wainscot ----------
function tavWallBase(c) {
  c.rect(0, 0, TAV, 6, "0"); c.hline(0, 5, TAV, "1")             // top of the wall, seen from above
  c.rect(0, 6, TAV, 4, "2"); c.hline(0, 6, TAV, "4"); c.hline(0, 9, TAV, "1")   // head beam
  c.rect(0, 10, TAV, 32, "q")                                     // plaster
  c.hline(3, 10, 29, "Q"); c.vline(9, 11, 3, "Q"); c.vline(23, 11, 5, "Q"); c.vline(24, 11, 2, "Q")   // damp under the beam
  c.rect(0, 10, 3, 32, "2"); c.vline(0, 10, 32, "4"); c.vline(2, 10, 32, "1")   // post
  c.rect(0, 42, TAV, 4, "2"); c.hline(0, 42, TAV, "4"); c.hline(0, 45, TAV, "1")   // rail
  c.rect(0, 46, TAV, 16, "3")
  for (const x of [0, 8, 16, 24]) { c.vline(x, 46, 16, "2"); c.vline(x + 1, 46, 16, "4") }   // wainscot planks
  c.hline(0, 46, TAV, "1"); c.rect(0, 62, TAV, 2, "1")            // shadow under rail, skirting
}
sprite("tav_wall", { w: TAV, h: 64 }, tavWallBase)
sprite("tav_wall_window", { w: TAV, h: 64 }, (c) => {
  tavWallBase(c)
  c.rect(7, 14, 18, 22, "2"); c.rect(9, 16, 14, 17, "n"); c.rect(9, 16, 14, 5, "N")
  c.vline(15, 16, 17, "2"); c.hline(9, 24, 14, "2")
  c.line(10, 17, 13, 17, "v"); c.px(10, 18, "v"); c.line(17, 17, 19, 17, "v")
  c.rect(6, 35, 20, 2, "4"); c.hline(6, 36, 20, "2"); c.hline(7, 37, 18, "Q")   // sill and its shadow
})
sprite("tav_wall_shelf", { w: TAV, h: 64 }, (c) => {
  tavWallBase(c)
  const bottle = (x, k, tall) => { c.rect(x, 26 - (tall ? 7 : 5), 3, tall ? 7 : 5, k); c.vline(x + 1, 26 - (tall ? 10 : 7), tall ? 3 : 2, k); c.px(x, 27 - (tall ? 7 : 5), "X") }
  bottle(5, "z", true); bottle(10, "Z", false); bottle(15, "j", true); bottle(23, "z", false)
  c.rect(19, 21, 3, 5, "4"); c.hline(19, 21, 3, "q")              // a mug
  c.rect(3, 26, 27, 2, "4"); c.hline(3, 27, 27, "2"); c.hline(4, 28, 26, "Q")
  c.px(6, 28, "2"); c.px(26, 28, "2"); c.px(6, 29, "2"); c.px(26, 29, "2")
  const jar = (x) => { c.rect(x, 33, 4, 5, "d"); c.hline(x, 33, 4, "2"); c.px(x, 34, "q") }
  jar(6); jar(13); jar(21)
  c.rect(3, 38, 27, 2, "4"); c.hline(3, 39, 27, "2")
})
sprite("tav_door", { w: TAV, h: 64 }, (c) => {
  tavWallBase(c)
  c.rect(5, 13, 22, 51, "2"); c.hline(5, 13, 22, "4")             // frame
  c.rect(7, 15, 18, 49, "3")
  for (const x of [11, 15, 19]) { c.vline(x, 15, 49, "2"); c.vline(x + 1, 15, 49, "4") }
  c.hline(7, 23, 8, "Y"); c.hline(7, 52, 8, "Y"); c.px(7, 24, "5"); c.px(7, 53, "5")   // hinges
  c.px(22, 39, "J"); c.px(22, 40, "K")                            // handle
  c.rect(5, 62, 22, 2, "1")
})

// ---------- fireplace (animated), 64 x 72: stands against the wall, hearth reaches onto the floor ----------
anim("tav_fireplace", { w: 64, h: 72, frames: 4, fps: 8 }, (c) => {
  c.rect(4, 0, 56, 64, "6")
  for (let row = 0; row * 6 < 64; row++) {                       // stone courses, offset joints
    const y = row * 6
    c.hline(4, y, 56, "7"); c.hline(4, y + 5, 56, "5")
    for (let x = 4 + (row % 2) * 6; x < 60; x += 12) c.vline(x, y, 6, "5")
  }
  c.vline(4, 0, 64, "8"); c.vline(59, 0, 64, "5")                 // lit left edge, shaded right
  c.rect(14, 32, 36, 32, "0"); c.ellipse(32, 33, 18, 6, "0")      // opening
  c.rect(2, 20, 60, 6, "2"); c.hline(2, 20, 60, "9"); c.hline(2, 25, 60, "1")   // mantel
  c.rect(10, 15, 3, 5, "q"); c.px(11, 13, "R"); c.px(11, 14, "r")             // candle on the mantel
  c.rect(46, 14, 6, 6, "J"); c.hline(46, 14, 6, "9")                          // brass jug
  c.rect(19, 57, 26, 4, "2"); c.hline(19, 57, 26, "4"); c.line(22, 61, 42, 56, "1", 2)   // logs
  const k = c.phase * Math.PI * 2
  const flames = [[21, 4, 8], [26, 5, 14], [32, 7, 19], [38, 5, 13], [43, 4, 9]]   // x, half width, height
  flames.forEach(([x, w, h0], i) => {
    const h = Math.round(h0 + 3 * Math.sin(k + i * 2.3)), tip = x + Math.round(2 * Math.sin(k * 2 + i))   // flicker and sway
    c.poly([x - w, 58, tip, 58 - h, x + w, 58], "u")
    c.poly([x - w + 2, 58, tip, 58 - Math.round(h * 0.65), x + w - 2, 58], "R")
  })
  c.poly([27, 58, 32 + Math.round(Math.sin(k)), 49, 37, 58], "r"); c.hline(23, 58, 18, "r")   // hot core
  c.rect(6, 64, 52, 8, "7"); c.hline(6, 64, 52, "8"); c.hline(6, 71, 52, "5")  // hearth stone
  for (const x of [19, 32, 45]) c.vline(x, 65, 6, "6")
}, glow("rR", { r: 10, strength: 0.45 }))

// ---------- furniture ----------
sprite("tav_table", { w: 48, h: 30, outline: "0" }, (c) => {
  c.rect(0, 0, 48, 13, "4"); c.hline(0, 0, 48, "9"); c.hline(0, 4, 48, "3"); c.hline(0, 8, 48, "3")
  c.vline(17, 1, 3, "3"); c.vline(33, 5, 3, "3"); c.vline(12, 9, 4, "3")
  c.rect(0, 13, 48, 4, "2"); c.hline(0, 13, 48, "3")
  c.rect(3, 17, 4, 13, "2"); c.rect(41, 17, 4, 13, "2"); c.vline(3, 17, 13, "3"); c.vline(44, 17, 13, "1")
})
sprite("tav_stool", { w: 14, h: 14, outline: "0" }, (c) => {
  c.rect(2, 6, 2, 8, "2"); c.rect(10, 6, 2, 8, "1"); c.rect(6, 7, 2, 7, "1")
  c.ellipse(7, 3, 6, 3, "4"); c.hline(3, 1, 5, "9"); c.hline(2, 5, 10, "2")
})
sprite("tav_barrel", { w: 18, h: 24, outline: "0" }, (c) => {
  c.rect(1, 3, 16, 20, "3"); c.vline(0, 6, 14, "2"); c.vline(17, 6, 14, "2")
  c.vline(5, 4, 19, "2"); c.vline(12, 4, 19, "2"); c.vline(3, 5, 17, "4"); c.vline(15, 5, 17, "2")
  for (const y of [7, 17]) { c.rect(0, y, 18, 2, "6"); c.hline(1, y, 14, "8") }
  c.ellipse(8, 3, 8, 3, "4"); c.ellipse(8, 3, 8, 3, "2", true); c.hline(5, 2, 4, "9"); c.vline(8, 1, 4, "2")
  c.hline(2, 23, 14, "1")
})
sprite("tav_crate", { w: 20, h: 20, outline: "0" }, (c) => {
  c.rect(0, 0, 20, 6, "4"); c.hline(0, 0, 20, "9"); c.hline(0, 3, 20, "3")
  c.rect(0, 6, 20, 14, "3"); c.box(0, 6, 20, 14, "2"); c.line(1, 7, 18, 18, "2"); c.hline(1, 7, 18, "4")
})
sprite("tav_bar", { w: TAV, h: 40, outline: "0" }, (c) => {                   // tile it left to right
  c.rect(0, 0, TAV, 10, "4"); c.hline(0, 0, TAV, "9"); c.hline(0, 5, TAV, "3"); c.hline(0, 9, TAV, "2")
  c.rect(0, 10, TAV, 28, "2"); c.hline(0, 10, TAV, "1")
  c.rect(3, 14, 26, 20, "3"); c.box(3, 14, 26, 20, "1"); c.hline(4, 15, 24, "4"); c.vline(4, 15, 18, "4")
  c.rect(0, 38, TAV, 2, "1")
})
sprite("tav_rug", { w: 72, h: 40 }, (c) => {
  c.rect(2, 0, 68, 40, "J"); c.rect(4, 2, 64, 36, "O"); c.rect(7, 5, 58, 30, "I")
  c.poly([36, 8, 58, 20, 36, 32, 14, 20], "O"); c.poly([36, 13, 48, 20, 36, 27, 24, 20], "J"); c.poly([36, 16, 42, 20, 36, 24, 30, 20], "O")
  for (let y = 1; y < 40; y += 2) { c.px(0, y, "J"); c.px(71, y, "J") }     // fringe
})
sprite("tav_mug", { w: 6, h: 6, outline: "0" }, (c) => { c.rect(0, 1, 4, 5, "4"); c.vline(0, 1, 5, "9"); c.hline(0, 0, 4, "q"); c.px(4, 2, "2"); c.px(4, 3, "2") })
sprite("tav_plate", { w: 9, h: 5, outline: "0" }, (c) => { c.ellipse(4, 2, 4, 2, "q"); c.rect(2, 1, 4, 2, "R"); c.px(3, 1, "r") })
anim("tav_candle", { w: 6, h: 14, frames: 4, fps: 10 }, (c) => {
  c.rect(1, 6, 4, 8, "q"); c.vline(4, 6, 8, "Q"); c.hline(0, 13, 6, "J")
  const f = [[2, 2], [3, 1], [2, 1], [3, 2]][c.frame]
  c.px(f[0], f[1], "R"); c.rect(2, 3, 2, 3, "R"); c.px(2, 4, "r"); c.px(3, 4, "r"); c.px(2, 5, "1")
}, glow("rR", { r: 6, strength: 0.5 }))

// ---------- room builder ----------
// tavRoom(cols, rows, walls): items for a scene: the back wall (2 tiles tall) then plank floor,
// dark side walls and a front ledge. walls: one entry per column, "wall" | "window" | "shelf" | "door".
function tavRoom(cols, rows, walls = []) {
  const W = cols * TAV, H = rows * TAV, items = []
  for (let x = 0; x < cols; x++) {
    const k = walls[x] || "wall"
    items.push(stamp(k === "wall" ? "tav_wall" : k === "door" ? "tav_door" : "tav_wall_" + k, x * TAV, 0))
    for (let y = 2; y < rows; y++) items.push(stamp("tav_floor_" + ((x * 7 + y * 3) % 3), x * TAV, y * TAV))
  }
  items.push((c) => {
    c.rect(0, 0, 6, H, "0"); c.vline(5, 6, H - 6, "2"); c.rect(W - 6, 0, 6, H, "0"); c.vline(W - 6, 6, H - 6, "1")
    c.rect(0, H - 8, W, 8, "0"); c.hline(6, H - 8, W - 12, "2")
  })
  return items
}

sheet("tav_tiles", ["tav_floor_*", "tav_wall*", "tav_door", "tav_fireplace", "tav_table", "tav_stool",
  "tav_barrel", "tav_crate", "tav_bar", "tav_rug", "tav_mug", "tav_plate", "tav_candle"], { pad: 2 })
