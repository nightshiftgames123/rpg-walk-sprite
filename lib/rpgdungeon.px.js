// rpgdungeon.px.js: dungeon interior tiles and props for pxl, on a 32 px grid, matching rpgchar.
// 3/4 view like rpgtiles' tavern (back wall two tiles tall, floor seen from above), torchlight.
// Every asset is named dun_*. Keys shared with rpgtiles / rpgdark keep the same colors there; its own
// keys are Cyrillic letters, so all the libs can be included in one file.

pal({
  0: "#14100d", 1: "#2a1a12", 2: "#4d3020", 3: "#6e4528", 4: "#8f5f37", 9: "#b07c4a",   // wood (shared)
  U: "#7a1f10", u: "#d8461c", R: "#ff9d2e", r: "#ffe27a",                                // fire (shared with rpgtiles)
  Y: "#8a8f99",                                                                         // iron (shared)
  "α": "#0e0a14", "β": "#1d1626", "γ": "#30263c", "δ": "#4a3d5a", "ε": "#6c5e80",     // stone (shared with rpgdark)
  "ν": "#3a9a42", "ξ": "#8fe85e",                                                     // poison (shared)
  "π": "#3a0b12", "ρ": "#7a1420", "σ": "#c42a38",                                     // blood (shared)
  "φ": "#2e0f4a", "χ": "#6c2bb4", "ψ": "#b066ff", "ω": "#f2d6ff",                     // magic (shared)
  "Ω": "#d9ccad", "Θ": "#8c8068",                                                     // bone (shared)
  "з": "#f2c94c", "З": "#a8781e", "э": "#fff3b0",                                     // gold
  "м": "#3d5a2a", "М": "#26391b",                                                     // moss
  "ш": "#5a5f6b", "Ш": "#33363e", "щ": "#9aa0ac",                                     // iron bars and bands
  "п": "#2a2734", "П": "#15121b",                                                     // floor slabs: base, gap
})
ramps("αβγδε", "Шшщ", "Зз", "Пп", "012349", "UuRr", "Мм", "ΘΩ")

const DUT = 32
const uHash = (x, y, s = 0) => { let h = Math.imul(x | 0, 1103515245) ^ Math.imul(y | 0, 2147483587) ^ Math.imul(s + 3, 97531); h = Math.imul(h ^ (h >>> 15), 2246822519); h = Math.imul(h ^ (h >>> 13), 3266489917); return ((h ^ (h >>> 16)) >>> 0) / 4294967296 }

// ---------- floor: big irregular slabs ----------
function dunFloor(c, seed) {
  c.rect(0, 0, DUT, DUT, "П")
  for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) {             // four 16 px slabs, uneven
    const x = i * 16, y = j * 16, t = uHash(i, j, seed), w = 15 - (t > 0.6 ? 1 : 0), h = 15 - (t < 0.3 ? 1 : 0)
    c.rect(x + 1, y + 1, w, h, t > 0.75 ? "γ" : "п")
    c.hline(x + 1, y + 1, w - 1, t > 0.5 ? "δ" : "γ"); c.vline(x + 1, y + 2, h - 2, "γ")
    c.px(x + 1, y + 1, "п"); c.px(x + w, y + h, "П")                     // worn corners
    for (let k = 0; k < 3; k++) c.px(x + 3 + Math.floor(uHash(k, i + j * 2, seed) * 11), y + 3 + Math.floor(uHash(i, k, seed + j) * 10), "П")   // pits
    if (t < 0.2) { c.line(x + 4, y + 2, x + 9, y + 9, "П"); c.line(x + 9, y + 9, x + 8, y + 14, "П"); c.px(x + 5, y + 2, "δ") }   // crack
    if (t > 0.88) { c.hline(x + 2, y + h, 4, "м"); c.px(x + 2, y + h - 1, "М") }   // moss in the joint
  }
}
for (let s = 0; s < 3; s++) sprite("dun_floor_" + s, { w: DUT, h: DUT }, (c) => dunFloor(c, s))

// ---------- back wall, 32 x 64 ----------
function dunWallBase(c) {
  c.rect(0, 0, DUT, 6, "α"); c.hline(0, 5, DUT, "β")                     // wall top seen from above
  c.rect(0, 6, DUT, 56, "γ")
  for (let row = 0, y = 6; y < 62; row++, y += 7) {
    c.hline(0, y + 6, DUT, "β")
    for (let x = (row % 2) * 8 - 8; x < DUT; x += 16) {
      c.vline(x, y, 6, "β"); const t = uHash(x, row)
      c.hline(x + 1, y, 14, t > 0.4 ? "δ" : "γ"); c.rect(x + 1, y + 1, 14, 5, t > 0.8 ? "δ" : t < 0.2 ? "β" : "γ"); c.hline(x + 1, y + 1, 14, t > 0.4 ? "δ" : "γ")
      if (t > 0.92) { c.px(x + 4, y + 5, "м"); c.px(x + 5, y + 5, "М") }
    }
  }
  c.rect(0, 6, DUT, 2, "β")                                              // shadow under the wall top
  c.rect(0, 58, DUT, 6, "β"); c.hline(0, 58, DUT, "δ"); c.rect(0, 62, DUT, 2, "α")   // base course and its shadow
}
sprite("dun_wall", { w: DUT, h: 64 }, dunWallBase)
sprite("dun_wall_crack", { w: DUT, h: 64 }, (c) => { dunWallBase(c); c.line(12, 10, 16, 24, "α"); c.line(16, 24, 13, 36, "α"); c.line(16, 24, 21, 31, "α"); c.px(13, 11, "δ"); c.px(17, 25, "δ"); c.rect(18, 50, 6, 4, "β"); c.px(19, 57, "Θ"); c.px(21, 57, "δ") })
anim("dun_wall_torch", { w: DUT, h: 64, frames: 4, fps: 10 }, (c) => {
  dunWallBase(c)
  c.rect(14, 30, 4, 3, "ш"); c.hline(14, 30, 4, "щ"); c.rect(15, 22, 3, 10, "2"); c.vline(15, 22, 10, "3")   // sconce and torch
  c.rect(14, 20, 5, 3, "1")
  const f = c.frame, sway = [0, 1, 0, -1][f], h = [9, 11, 10, 8][f]
  c.poly([13, 21, 16 + sway, 21 - h, 19, 21], "u"); c.poly([14, 21, 16 + sway, 21 - Math.round(h * 0.6), 18, 21], "R"); c.px(16, 19, "r"); c.px(16, 20, "r")
  if (f % 2) c.px(16 + sway * 2, 21 - h - 3, "R")
}, glow("Rr", { r: 14, strength: 0.4 }))
sprite("dun_wall_chains", { w: DUT, h: 64 }, (c) => {
  dunWallBase(c)
  for (const x of [8, 22]) {
    c.rect(x - 1, 14, 3, 3, "Ш"); c.px(x, 15, "щ")
    for (let y = 17; y < 36; y += 3) { c.rect(x - 1, y, 3, 2, "ш"); c.px(x - 1, y, "щ"); c.px(x, y + 1, "Ш") }
    c.rect(x - 2, 36, 5, 4, "ш"); c.rect(x - 1, 37, 3, 2, "Ш"); c.hline(x - 2, 36, 5, "щ")             // shackle
  }
  c.px(14, 44, "ρ"); c.px(15, 45, "π"); c.px(14, 46, "π")                              // old stains
})
sprite("dun_wall_cell", { w: DUT, h: 64 }, (c) => {                     // barred cell opening in the wall
  dunWallBase(c)
  c.rect(3, 16, 26, 48, "α"); c.rect(3, 16, 26, 3, "β"); c.poly([3, 16, 16, 9, 28, 16], "α")
  c.px(9, 50, "Θ"); c.hline(10, 51, 6, "Ω"); c.px(20, 55, "Ω")                          // something left inside
  c.rect(1, 14, 30, 3, "ш"); c.hline(1, 14, 30, "щ"); c.hline(1, 16, 30, "Ш")
  for (let x = 4; x < 29; x += 5) { c.vline(x, 17, 47, "ш"); c.vline(x + 1, 17, 47, "Ш"); c.px(x, 17, "щ") }
  c.rect(1, 36, 30, 2, "ш"); c.hline(1, 36, 30, "щ")
  c.rect(22, 38, 4, 5, "Ш"); c.px(23, 40, "з")                                          // lock
})
sprite("dun_door", { w: DUT, h: 64 }, (c) => {                         // iron-banded arched door
  dunWallBase(c)
  c.rect(4, 22, 24, 42, "δ"); c.ellipse(16, 22, 12, 10, "δ"); c.ellipse(16, 22, 10, 8, "1"); c.rect(6, 22, 20, 42, "1")
  c.rect(7, 22, 18, 42, "2"); c.ellipse(16, 22, 9, 7, "2")
  for (const x of [11, 16, 21]) c.vline(x, 16, 48, "1")
  c.vline(8, 18, 46, "3")
  for (const y of [26, 48]) { c.rect(6, y, 20, 3, "ш"); c.hline(6, y, 20, "щ"); c.hline(6, y + 2, 20, "Ш"); for (const x of [8, 14, 20, 24]) c.px(x, y + 1, "щ") }
  c.circ(21, 38, 2, "ш"); c.circ(21, 38, 1, "Ш"); c.px(20, 37, "щ")
  c.hline(6, 63, 20, "α")
})

// ---------- props ----------
sprite("dun_pillar", { w: 22, h: 76, outline: "α" }, (c) => {         // stands on the floor, base at y 75
  c.rect(1, 0, 20, 6, "δ"); c.hline(1, 0, 20, "ε"); c.hline(1, 5, 20, "β")
  c.rect(3, 6, 16, 62, "γ"); c.vline(4, 6, 62, "δ"); c.vline(5, 6, 62, "ε"); c.vline(16, 6, 62, "β"); c.vline(17, 6, 62, "β")
  for (const y of [20, 38, 54]) { c.hline(3, y, 16, "β"); c.hline(3, y + 1, 16, "δ") }
  c.line(10, 24, 12, 34, "β"); c.px(6, 46, "м"); c.px(7, 47, "М"); c.px(6, 48, "М")
  c.rect(1, 68, 20, 8, "δ"); c.hline(1, 68, 20, "ε"); c.hline(1, 75, 20, "β")
})
sprite("dun_chest", { w: 24, h: 20, outline: "α" }, (c) => {
  c.rect(1, 8, 22, 12, "3"); c.ellipse(12, 7, 11, 5, "4"); c.rect(1, 7, 22, 3, "4"); c.hline(3, 3, 18, "9")
  for (const x of [4, 18]) { c.rect(x, 3, 3, 17, "З"); c.vline(x, 3, 17, "з") }
  c.hline(1, 10, 22, "З"); c.hline(1, 11, 22, "1"); c.rect(10, 9, 4, 5, "з"); c.px(11, 11, "α"); c.px(12, 12, "α")
  c.hline(1, 19, 22, "1")
})
sprite("dun_chest_open", { w: 24, h: 24, outline: "α" }, (c) => {
  c.rect(1, 0, 22, 8, "2"); c.rect(3, 1, 18, 6, "1"); for (const x of [4, 18]) c.rect(x, 0, 3, 8, "З")    // lid, tipped back
  c.rect(1, 12, 22, 12, "3"); c.rect(2, 8, 20, 5, "з"); for (let i = 0; i < 9; i++) c.px(3 + i * 2, 8 + (i % 2), i % 3 ? "э" : "З")
  c.circ(15, 9, 2, "σ"); c.px(14, 8, "э"); c.px(7, 9, "ψ")                                  // a ruby and a gem
  for (const x of [4, 18]) { c.rect(x, 12, 3, 12, "З"); c.vline(x, 12, 12, "з") }
  c.hline(1, 13, 22, "З"); c.hline(1, 23, 22, "1")
}, glow("эз", { r: 6, strength: 0.4 }))
sprite("dun_coins", { w: 20, h: 10, outline: "α" }, (c) => {
  c.ellipse(10, 7, 9, 3, "З"); c.ellipse(9, 6, 7, 3, "з"); c.ellipse(9, 4, 4, 2, "з")
  for (const [x, y] of [[5, 6], [9, 3], [13, 6], [8, 7], [11, 5]]) c.px(x, y, "э")
}, glow("э", { r: 3, strength: 0.3 }))
sprite("dun_stairs", { w: DUT, h: DUT }, (c) => {                       // stairs going down into the dark
  c.rect(0, 0, DUT, DUT, "α"); c.rect(0, 0, 3, DUT, "δ"); c.rect(29, 0, 3, DUT, "β"); c.hline(0, 0, DUT, "ε")
  for (let i = 0; i < 5; i++) { const y = 2 + i * 6, k = ["δ", "γ", "γ", "β", "β"][i]; c.rect(3, y, 26, 4, k); c.hline(3, y, 26, i < 2 ? "ε" : "δ"); c.hline(3, y + 4, 26, "α") }
  c.rect(3, 28, 26, 4, "α")
})
anim("dun_spikes", { w: DUT, h: DUT, frames: 8, fps: 8 }, (c) => {      // floor trap: spikes stab up, then sink
  dunFloor(c, 1)
  const up = [0, 0, 0, 3, 6, 6, 4, 1][c.frame]
  for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) {
    const x = 5 + k * 7 + (r % 2) * 3, y = 8 + r * 9
    c.ellipse(x, y, 2, 1, "α")
    if (up) { c.poly([x - 1, y, x, y - up, x + 1, y], "щ"); c.vline(x, y - up + 1, up, "ш"); c.px(x, y - up, "щ") }
  }
})
sprite("dun_skeleton", { w: 22, h: 24, outline: "α" }, (c) => {         // slumped against the wall
  c.ellipse(11, 5, 5, 5, "Ω"); c.rect(8, 8, 7, 3, "Ω"); c.rect(8, 4, 2, 2, "α"); c.rect(12, 4, 2, 2, "α"); c.px(11, 7, "α"); c.hline(8, 10, 6, "Θ"); c.vline(15, 3, 6, "Θ")
  c.vline(11, 11, 8, "Ω"); for (let y = 12; y < 18; y += 2) c.hline(8, y, 7, y % 4 ? "Ω" : "Θ")   // spine and ribs
  c.line(7, 12, 3, 19, "Ω"); c.line(15, 12, 18, 19, "Θ"); c.ellipse(11, 19, 4, 2, "Ω")
  c.line(8, 20, 2, 23, "Ω"); c.line(14, 20, 20, 23, "Θ"); c.px(1, 23, "Ω"); c.px(21, 23, "Θ")
})
sprite("dun_altar", { w: 52, h: 36, outline: "α" }, (c) => {           // dark altar with candles and a bloody cloth
  c.rect(0, 10, 52, 8, "δ"); c.hline(0, 10, 52, "ε"); c.rect(3, 18, 46, 18, "γ"); c.vline(3, 18, 18, "δ"); c.vline(48, 18, 18, "β")
  for (const x of [12, 26, 40]) c.vline(x, 20, 15, "β")
  c.rect(18, 10, 16, 14, "ρ"); c.hline(18, 10, 16, "σ"); c.vline(18, 10, 14, "σ"); c.poly([18, 24, 26, 28, 34, 24], "ρ"); c.ellipse(26, 17, 3, 2, "з"); c.px(26, 17, "α")
  c.rect(0, 34, 52, 2, "β")
  for (const [x, h] of [[5, 7], [10, 5], [42, 6], [47, 8]]) { c.rect(x, 10 - h, 3, h, "Ω"); c.vline(x + 2, 10 - h, h, "Θ"); c.px(x + 1, 8 - h, "R"); c.px(x + 1, 9 - h, "r") }
  c.ellipse(26, 7, 4, 2, "ω"); c.circ(26, 5, 2, "ψ"); c.px(25, 4, "ω")                          // a glowing orb on a stand
  c.rect(25, 7, 3, 3, "δ")
}, glow("Rrψω", { r: 7, strength: 0.4 }))
sprite("dun_cobweb", { w: 18, h: 18 }, (c) => {                         // top-left corner web; flip it for others
  for (const [x, y] of [[17, 0], [17, 8], [12, 13], [6, 17], [0, 17]]) c.line(0, 0, x, y, "Θ")
  for (const r of [5, 10, 15]) for (let a = 0; a <= 90; a += 6) { const t = a * Math.PI / 180; c.px(Math.round(Math.cos(t) * r * 1.1), Math.round(Math.sin(t) * r), "Θ") }
})
sprite("dun_puddle", { w: 26, h: 10 }, (c) => { c.ellipse(13, 5, 12, 4, "β"); c.ellipse(12, 4, 9, 3, "γ"); c.hline(7, 3, 5, "δ"); c.px(16, 5, "ε") })
sprite("dun_blood", { w: 20, h: 10 }, (c) => { c.ellipse(9, 5, 7, 3, "π"); c.ellipse(8, 4, 4, 2, "ρ"); c.px(16, 7, "π"); c.px(18, 4, "π"); c.px(6, 3, "σ") })

// ---------- room builder ----------
// dunRoom(cols, rows, walls): back wall (2 tiles tall) + slab floor + dark side walls and front ledge.
// walls: one entry per column: "wall" | "torch" | "chains" | "cell" | "door" | "crack"
function dunRoom(cols, rows, walls = []) {
  const W = cols * DUT, H = rows * DUT, items = []
  for (let x = 0; x < cols; x++) {
    const k = walls[x] || "wall"
    items.push(stamp(k === "wall" ? "dun_wall" : k === "door" ? "dun_door" : "dun_wall_" + k, x * DUT, 0))
    for (let y = 2; y < rows; y++) items.push(stamp("dun_floor_" + ((x * 5 + y * 7) % 3), x * DUT, y * DUT))
  }
  items.push((c) => {
    c.rect(0, 0, 8, H, "α"); c.vline(7, 6, H - 6, "γ"); c.rect(W - 8, 0, 8, H, "α"); c.vline(W - 8, 6, H - 6, "β")
    c.rect(0, H - 8, W, 8, "α"); c.hline(8, H - 8, W - 16, "γ")
    c.rect(8, 64, W - 16, 3, "П")                                          // shadow at the foot of the back wall
  })
  return items
}
const dunShadows = (list) => layer("shadows", { shade: 2 }, (c) => { for (const [x, y, rx, ry = 3] of list) c.ellipse(x, y, rx, ry, "α") })

// ---------- more dungeon furniture ----------
sprite("dun_coffin", { w: 20, h: 34, outline: "0" }, (c) => {           // lying coffin, head at the top
  c.poly([5, 0, 15, 0, 19, 8, 16, 33, 4, 33, 1, 8], "2"); c.poly([5, 0, 15, 0, 19, 8, 16, 33, 13, 33, 16, 8, 13, 2], "1")
  c.poly([6, 2, 13, 2, 16, 8, 13, 31, 6, 31, 3, 8], "3"); c.hline(6, 2, 8, "4"); c.vline(3, 8, 3, "4")
  c.rect(9, 7, 2, 14, "Θ"); c.rect(6, 11, 8, 2, "Θ"); c.px(9, 7, "Ω"); c.px(6, 11, "Ω")                     // bone-white cross
  c.px(4, 30, "ш"); c.px(15, 30, "ш"); c.px(4, 4, "ш"); c.px(15, 4, "ш")
})
sprite("dun_sarcophagus", { w: 32, h: 44, outline: "α" }, (c) => {      // stone tomb with a carved knight on the lid
  c.rect(1, 6, 30, 38, "β"); c.rect(1, 36, 30, 8, "γ"); c.hline(1, 36, 30, "δ")
  c.rect(2, 0, 28, 36, "δ"); c.hline(2, 0, 28, "ε"); c.vline(2, 0, 36, "ε"); c.vline(29, 0, 36, "γ")
  c.ellipse(16, 7, 4, 4, "ε"); c.rect(11, 11, 10, 16, "ε"); c.vline(20, 11, 16, "γ"); c.rect(12, 27, 3, 7, "ε"); c.rect(17, 27, 3, 7, "γ")   // figure
  c.vline(16, 12, 20, "γ"); c.hline(13, 15, 7, "γ"); c.px(16, 11, "щ")                                    // sword on the chest
  c.px(14, 6, "γ"); c.px(18, 6, "γ"); c.rect(4, 38, 4, 3, "δ"); c.rect(24, 38, 4, 3, "δ"); c.px(10, 40, "м"); c.px(22, 41, "м")
})
anim("dun_portal", { w: 44, h: 56, frames: 4, fps: 10 }, (c) => {       // stone ring with a swirling rift
  const f = c.frame
  c.ellipse(22, 26, 21, 26, "β"); c.ellipse(22, 26, 19, 24, "δ"); c.ellipse(21, 25, 18, 23, "ε"); c.ellipse(22, 27, 15, 20, "γ")
  for (let i = 0; i < 12; i++) { const a = i * 0.524; c.px(Math.round(22 + Math.cos(a) * 18), Math.round(26 + Math.sin(a) * 23), i % 3 ? "β" : "ψ") }   // runes
  c.ellipse(22, 27, 14, 19, "φ")
  for (let k = 0; k < 3; k++) for (let t = 0; t < 40; t++) {
    const a = t * 0.25 + f * 0.6 + k * 2.1, r = t / 40 * 13
    c.px(Math.round(22 + Math.cos(a) * r), Math.round(27 + Math.sin(a) * r * 1.35), t > 30 ? "ψ" : t > 15 ? "χ" : "ω")
  }
  c.circ(22, 27, 2, "ω"); c.rect(4, 50, 36, 6, "γ"); c.hline(4, 50, 36, "δ"); c.rect(0, 54, 44, 2, "β")
}, glow("ψω", { r: 10, strength: 0.45 }))
for (const [n, up] of [["dun_lever_off", false], ["dun_lever_on", true]])
  sprite(n, { w: 16, h: 18, outline: "0" }, (c) => {
    c.rect(2, 12, 12, 6, "ш"); c.hline(2, 12, 12, "щ"); c.rect(6, 12, 4, 2, "Ш")
    if (up) { c.line(8, 13, 12, 2, "2", 2); c.circ(12, 2, 2, "σ") } else { c.line(8, 13, 3, 3, "2", 2); c.circ(3, 3, 2, "ρ") }
  })
sprite("dun_treasure", { w: 44, h: 30, outline: "0" }, (c) => {         // a heap of gold with gems, a goblet and a crown
  c.ellipse(22, 22, 21, 8, "З"); c.ellipse(21, 19, 17, 9, "з"); c.ellipse(19, 16, 11, 7, "з"); c.ellipse(17, 14, 6, 4, "э")
  for (let i = 0; i < 26; i++) { const x = 4 + Math.round(uHash(i, 1, 9) * 36), y = 12 + Math.round(uHash(i, 2, 9) * 16); c.px(x, y, i % 3 ? "З" : "э") }
  c.poly([30, 10, 36, 10, 35, 14, 31, 14], "з"); c.rect(32, 14, 2, 4, "З"); c.rect(30, 18, 6, 1, "з"); c.px(31, 11, "э")   // goblet
  c.rect(8, 9, 10, 4, "з"); c.px(8, 8, "з"); c.px(12, 7, "з"); c.px(17, 8, "з"); c.px(12, 10, "σ"); c.hline(8, 12, 10, "З")   // crown
  c.px(24, 14, "ψ"); c.px(25, 14, "ω"); c.px(14, 22, "σ"); c.px(28, 24, "ξ"); c.px(36, 22, "ψ")
}, glow("эз", { r: 6, strength: 0.25 }))
sprite("dun_statue", { w: 26, h: 60, outline: "α" }, (c) => {          // a stone knight on a plinth, sword point down
  c.rect(1, 46, 24, 14, "γ"); c.rect(1, 46, 24, 3, "δ"); c.hline(1, 59, 24, "β"); c.rect(3, 50, 20, 6, "β"); c.px(12, 52, "δ")
  c.rect(8, 34, 4, 12, "δ"); c.rect(14, 34, 4, 12, "γ")
  c.rect(6, 16, 14, 19, "ε"); c.rect(15, 16, 5, 19, "δ"); c.rect(3, 16, 4, 6, "ε"); c.rect(19, 16, 4, 6, "δ")
  c.ellipse(13, 10, 5, 6, "ε"); c.rect(10, 9, 7, 2, "β"); c.vline(17, 5, 10, "δ")
  c.vline(13, 22, 24, "δ"); c.hline(9, 24, 9, "γ"); c.rect(12, 20, 3, 3, "δ")                          // sword
  c.px(5, 30, "м"); c.px(6, 31, "м"); c.px(20, 44, "м"); c.px(9, 15, "м")
})
anim("dun_brazier", { w: 20, h: 32, frames: 4, fps: 10 }, (c) => {
  const f = c.frame
  c.line(4, 31, 9, 18, "Ш", 2); c.line(16, 31, 11, 18, "ш", 2); c.hline(6, 25, 9, "ш")
  c.ellipse(10, 17, 9, 3, "ш"); c.rect(1, 14, 19, 4, "Ш"); c.hline(1, 14, 19, "щ")
  c.poly([3, 14, 7, 6 - f % 2, 10, 1 + (f === 2 ? 1 : 0), 13, 6 + f % 2, 17, 14], "u"); c.poly([6, 14, 10, 5 + f % 2, 14, 14], "R"); c.poly([8, 14, 10, 9, 12, 14], "r")
  if (f % 2) c.px(9 + f, 0, "R")
}, glow("Rr", { r: 12, strength: 0.45 }))
sprite("dun_pit", { w: 32, h: 32 }, (c) => {                           // a hole in the floor
  c.ellipse(16, 16, 15, 14, "п"); c.ellipse(16, 17, 13, 12, "β"); c.ellipse(16, 19, 11, 10, "α")
  c.hline(4, 9, 24, "γ"); c.px(6, 10, "β"); c.px(26, 11, "β"); c.px(16, 4, "δ")
  for (const [x, y] of [[3, 15], [28, 18], [10, 29], [22, 29]]) { c.px(x, y, "γ"); c.px(x + 1, y, "δ") }
})
sprite("dun_bone_throne", { w: 40, h: 54, outline: "0" }, (c) => {
  c.rect(6, 6, 28, 30, "Θ"); for (let x = 7; x < 34; x += 4) { c.vline(x, 4, 32, "Ω"); c.circ(x, 4, 2, "Ω") }   // back of bones
  c.ellipse(20, 8, 5, 5, "Ω"); c.rect(17, 7, 2, 2, "0"); c.rect(21, 7, 2, 2, "0"); c.px(18, 7, "σ"); c.px(22, 7, "σ")   // skull crest
  c.rect(10, 16, 20, 18, "ρ"); c.hline(10, 16, 20, "σ"); c.vline(29, 16, 18, "π")
  c.rect(2, 30, 8, 16, "Θ"); c.rect(30, 30, 8, 16, "Θ"); c.circ(6, 29, 4, "Ω"); c.circ(34, 29, 4, "Ω"); c.px(5, 28, "0"); c.px(33, 28, "0")
  c.rect(9, 34, 22, 6, "ρ"); c.hline(9, 34, 22, "σ"); c.rect(9, 40, 22, 8, "Θ"); for (let x = 10; x < 31; x += 3) c.vline(x, 40, 8, "Ω")
  c.rect(2, 48, 36, 6, "γ"); c.hline(2, 48, 36, "δ")
})

sheet("dun_tiles", ["dun_floor_*", "dun_wall", "dun_wall_*", "dun_door", "dun_stairs", "dun_spikes", "dun_pillar", "dun_chest",
  "dun_chest_open", "dun_coins", "dun_skeleton", "dun_altar", "dun_cobweb", "dun_puddle", "dun_blood",
  "dun_coffin", "dun_sarcophagus", "dun_portal", "dun_lever_off", "dun_lever_on", "dun_treasure", "dun_statue", "dun_brazier", "dun_pit", "dun_bone_throne"], { pad: 2 })
