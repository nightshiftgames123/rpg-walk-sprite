// rpginterior.px.js: more rooms for pxl on the tavern's 32 px grid: a castle throne room, a cozy home and a shop.
// Include rpgtiles.px.js first: this file reuses its wood, stone, plaster, fire, rug and glass keys, and its floor.
// Assets are named int_*. Walls are 32x64 like tav_wall (top 6 px is the wall seen from above).
// Own keys are Georgian letters, so they never clash with the other libraries.

pal({
  "ა": "#d8d2c8", "ბ": "#c6bfb2", "გ": "#a29a8a", "დ": "#ebe6dc",            // marble
  "ე": "#3a3a4c", "ვ": "#55566a", "ზ": "#737489", "თ": "#9a9bb0",            // castle stone
  "ი": "#8a1a24", "კ": "#c02a34", "ლ": "#e85a50",                              // royal red
  "მ": "#1e2e66", "ნ": "#2e4ea0", "ო": "#5a7ad0",                              // royal blue
  "პ": "#f2c94c", "ჟ": "#a8781e", "რ": "#fff3b0",                              // gold
  "ს": "#2a5a2a", "ტ": "#4a8a3a", "უ": "#8ac25a",                              // leaves
  "ფ": "#ece8e0", "ქ": "#b8b0a4",                                              // linen
  "ღ": "#a8502e", "ყ": "#d87a4a",                                              // terracotta
  "შ": "#c8a878", "ჩ": "#a88a5a", "ც": "#7a5e3a",                              // wallpaper
})
ramps("გბად", "ევზთ", "იკლ", "მნო", "ჟპრ", "სტუ", "ქფ", "ღყ", "ცჩშ")

// ---------- floors ----------
function intMarble(c, s) {
  c.rect(0, 0, 32, 32, "ა"); c.rect(0, 0, 16, 16, "ბ"); c.rect(16, 16, 16, 16, "ბ")
  c.hline(0, 0, 32, "დ"); c.vline(0, 0, 32, "დ"); c.hline(0, 16, 32, "გ"); c.vline(16, 0, 32, "გ")
  if (s) c.line(20, 21, 26, 27, "ბ"); else c.line(4, 5, 9, 10, "ა")
}
for (let s = 0; s < 2; s++) sprite("int_floor_marble_" + s, { w: 32, h: 32 }, (c) => intMarble(c, s))

// red carpet runner, tiles top to bottom; int_carpet_end is its last tile with a fringe
function intCarpet(c, end) {
  c.rect(4, 0, 24, end ? 26 : 32, "კ"); c.vline(4, 0, end ? 26 : 32, "ი"); c.vline(27, 0, end ? 26 : 32, "ი")
  c.vline(6, 0, end ? 24 : 32, "პ"); c.vline(25, 0, end ? 24 : 32, "პ")
  for (let y = 4; y < (end ? 22 : 32); y += 16) { c.poly([16, y, 21, y + 5, 16, y + 10, 11, y + 5], "ი"); c.px(16, y + 5, "პ") }
  if (end) { c.hline(6, 24, 20, "პ"); for (let x = 5; x < 28; x += 2) c.vline(x, 26, 3, "პ") }
}
sprite("int_carpet", { w: 32, h: 32 }, (c) => intCarpet(c, false))
sprite("int_carpet_end", { w: 32, h: 32 }, (c) => intCarpet(c, true))

// ---------- castle walls ----------
function intCastleWall(c) {
  c.rect(0, 0, 32, 6, "0"); c.hline(0, 5, 32, "ე")
  c.rect(0, 6, 32, 56, "ვ")
  for (let r = 0; r < 7; r++) {                                   // stone blocks, 8 px rows, offset joints
    const y = 6 + r * 8, off = r % 2 ? 8 : 0
    c.hline(0, y, 32, "ზ"); c.hline(0, y + 7, 32, "ე")
    for (let x = off; x < 32; x += 16) { c.vline(x, y, 8, "ე"); c.px(x + 1, y + 1, "თ") }
  }
  c.px(10, 23, "ზ"); c.px(25, 39, "თ"); c.px(5, 47, "ე")
  c.rect(0, 58, 32, 6, "ე"); c.hline(0, 58, 32, "ზ"); c.hline(0, 63, 32, "0")   // skirting
}
sprite("int_wall_castle", { w: 32, h: 64 }, intCastleWall)
sprite("int_wall_castle_banner", { w: 32, h: 64 }, (c) => {
  intCastleWall(c)
  c.hline(5, 10, 22, "ჟ"); c.hline(5, 9, 22, "პ"); c.px(4, 9, "პ"); c.px(27, 9, "პ")             // rod
  c.rect(7, 11, 18, 34, "კ"); c.vline(7, 11, 34, "ლ"); c.vline(24, 11, 34, "ი")
  c.poly([7, 45, 16, 52, 25, 45], "კ"); c.line(16, 52, 25, 45, "ი")
  c.vline(9, 11, 33, "პ"); c.vline(22, 11, 33, "პ")
  c.poly([12, 22, 20, 22, 20, 30, 16, 35, 12, 30], "პ"); c.poly([14, 24, 18, 24, 18, 29, 16, 32, 14, 29], "ნ")   // crest
  c.rect(12, 17, 8, 3, "პ"); c.px(12, 16, "პ"); c.px(16, 15, "პ"); c.px(19, 16, "პ")                 // crown
})
sprite("int_wall_castle_window", { w: 32, h: 64 }, (c) => {
  intCastleWall(c)
  c.rect(7, 16, 18, 34, "ე"); c.circ(16, 18, 9, "ე")                                                     // deep arch
  c.rect(9, 18, 14, 30, "n"); c.circ(16, 18, 7, "n"); c.rect(9, 18, 14, 1, "n")
  c.vline(16, 11, 37, "0"); c.hline(9, 30, 14, "0")                                                    // leading
  c.rect(10, 19, 5, 10, "მ"); c.rect(17, 19, 5, 10, "ი"); c.rect(10, 31, 5, 16, "ს"); c.rect(17, 31, 5, 16, "ჟ")   // stained glass
  c.px(11, 20, "ო"); c.px(18, 20, "ლ"); c.px(11, 32, "უ"); c.px(18, 32, "პ"); c.circ(16, 16, 3, "პ"); c.px(15, 15, "რ")
  c.rect(6, 48, 20, 3, "თ"); c.hline(6, 50, 20, "ე")                                                  // sill
})
anim("int_wall_castle_torch", { w: 32, h: 64, frames: 4, fps: 10 }, (c) => {
  intCastleWall(c)
  const f = c.frame
  c.rect(14, 30, 4, 10, "Y"); c.rect(12, 28, 8, 3, "8"); c.px(15, 40, "6")
  c.poly([12, 28, 16, 16 - f % 2, 20, 28], "u"); c.poly([14, 28, 16 + (f === 2 ? 1 : 0), 20 + f % 2, 18, 28], "R"); c.px(16, 25, "r")
}, glow("Rr", { r: 10, strength: 0.35 }))

// ---------- home walls ----------
function intHomeWall(c) {
  c.rect(0, 0, 32, 6, "0"); c.hline(0, 5, 32, "1")
  c.rect(0, 6, 32, 36, "შ")
  for (let x = 2; x < 32; x += 8) { c.vline(x, 6, 36, "ჩ"); for (let y = 10; y < 42; y += 8) c.px(x + 4, y, "ჩ") }   // stripes and dots
  c.rect(0, 6, 32, 2, "ც")
  c.rect(0, 42, 32, 3, "4"); c.hline(0, 42, 32, "9"); c.hline(0, 44, 32, "2")                       // chair rail
  c.rect(0, 45, 32, 17, "3"); for (const x of [0, 16]) { c.rect(x + 2, 47, 12, 12, "4"); c.hline(x + 2, 58, 12, "2"); c.vline(x + 13, 47, 12, "2") }   // panels
  c.rect(0, 62, 32, 2, "1")
}
sprite("int_wall_home", { w: 32, h: 64 }, intHomeWall)
sprite("int_wall_home_window", { w: 32, h: 64 }, (c) => {
  intHomeWall(c)
  c.rect(8, 12, 16, 22, "2"); c.rect(9, 13, 14, 20, "N"); c.rect(10, 14, 5, 8, "v"); c.vline(16, 13, 20, "2"); c.hline(9, 23, 14, "2")
  c.px(11, 15, "X"); c.px(18, 15, "X")
  c.poly([5, 10, 12, 10, 10, 36, 5, 36], "კ"); c.poly([20, 10, 27, 10, 27, 36, 22, 36], "კ")         // curtains
  c.vline(7, 10, 26, "ი"); c.vline(25, 10, 26, "ი"); c.hline(4, 9, 24, "ჟ")
  c.rect(7, 34, 18, 2, "4")
})
sprite("int_wall_home_picture", { w: 32, h: 64 }, (c) => {
  intHomeWall(c)
  c.rect(7, 14, 18, 16, "ჟ"); c.rect(8, 15, 16, 14, "პ"); c.rect(9, 16, 14, 12, "ო")               // gold frame, sky
  c.poly([9, 28, 14, 20, 18, 25, 20, 22, 23, 28], "ტ"); c.circ(19, 19, 1, "რ")                       // hills and sun
})

// ---------- castle furniture ----------
sprite("int_throne", { w: 44, h: 58, outline: "0" }, (c) => {
  c.rect(6, 4, 32, 36, "ჟ"); c.rect(8, 6, 28, 32, "პ")                                              // gold back
  c.poly([6, 4, 10, 0, 14, 4], "პ"); c.poly([18, 4, 22, -1, 26, 4], "პ"); c.poly([30, 4, 34, 0, 38, 4], "პ")   // crown points
  c.px(10, 1, "კ"); c.px(22, 0, "ნ"); c.px(34, 1, "კ")
  c.rect(11, 9, 22, 28, "კ"); c.rect(11, 9, 22, 3, "ლ"); c.vline(32, 9, 28, "ი")                    // red cushion back
  c.circ(22, 20, 3, "პ"); c.px(21, 19, "რ")
  c.rect(2, 30, 10, 18, "ჟ"); c.rect(32, 30, 10, 18, "ჟ"); c.rect(2, 28, 10, 4, "პ"); c.rect(32, 28, 10, 4, "პ")   // arms
  c.rect(10, 36, 24, 8, "კ"); c.hline(10, 36, 24, "ლ"); c.rect(10, 44, 24, 10, "ჟ"); c.hline(10, 44, 24, "პ")   // seat
  c.rect(4, 50, 36, 6, "ე"); c.hline(4, 50, 36, "ზ"); c.rect(0, 54, 44, 4, "ე"); c.hline(0, 54, 44, "ვ")         // dais step
})
sprite("int_pillar", { w: 24, h: 84, outline: "0" }, (c) => {
  c.rect(0, 0, 24, 8, "ა"); c.hline(0, 0, 24, "დ"); c.rect(0, 6, 24, 2, "გ")                         // capital
  c.rect(3, 8, 18, 68, "ა"); c.vline(3, 8, 68, "დ"); for (const x of [8, 13]) c.vline(x, 8, 68, "ბ"); c.rect(17, 8, 4, 68, "ბ"); c.vline(20, 8, 68, "გ")   // fluted shaft
  c.rect(1, 76, 22, 4, "ა"); c.hline(1, 76, 22, "დ"); c.rect(0, 80, 24, 4, "ბ"); c.hline(0, 83, 24, "გ")
})
sprite("int_armor", { w: 20, h: 42, outline: "0" }, (c) => {
  c.rect(2, 38, 16, 4, "2"); c.hline(2, 38, 16, "4")                                                // stand
  c.rect(6, 26, 3, 12, "ზ"); c.rect(11, 26, 3, 12, "ვ"); c.rect(5, 35, 4, 3, "ე"); c.rect(11, 35, 4, 3, "ე")   // legs
  c.rect(5, 12, 10, 15, "თ"); c.rect(11, 12, 4, 15, "ზ"); c.hline(5, 20, 10, "ვ"); c.rect(5, 25, 10, 2, "ჟ")   // chest, belt
  c.rect(1, 12, 4, 5, "თ"); c.rect(15, 12, 4, 5, "ზ"); c.rect(2, 17, 3, 9, "ზ"); c.rect(15, 17, 3, 9, "ვ")       // pauldrons, arms
  c.rect(6, 2, 8, 10, "თ"); c.rect(11, 2, 3, 10, "ზ"); c.hline(6, 6, 8, "0"); c.px(7, 8, "0"); c.px(9, 8, "0")  // helm, visor
  c.vline(10, 0, 3, "კ"); c.px(9, 0, "კ"); c.px(11, 0, "ლ")                                          // plume
  c.vline(18, 4, 30, "8"); c.poly([16, 4, 18, 0, 20, 4], "თ")                                       // spear
})
anim("int_candelabra", { w: 16, h: 32, frames: 4, fps: 10 }, (c) => {
  c.rect(4, 29, 8, 3, "ჟ"); c.vline(8, 10, 19, "ჟ"); c.vline(7, 10, 19, "პ"); c.hline(2, 12, 13, "ჟ")
  for (const x of [2, 8, 14]) { c.rect(x - 1, 6, 2, 6, "ფ"); c.px(x - 1 + (c.frame + x) % 2, 4, "R"); c.px(x - 1, 5, "u"); c.px(x, 5, "r") }
}, glow("Rr", { r: 6, strength: 0.4 }))

// ---------- home furniture ----------
sprite("int_bed", { w: 36, h: 54, outline: "0" }, (c) => {
  c.rect(0, 0, 36, 14, "3"); c.hline(0, 0, 36, "9"); c.rect(2, 2, 32, 10, "4"); c.circ(18, 6, 3, "2")   // headboard
  c.rect(2, 12, 32, 38, "ფ"); c.rect(6, 14, 24, 9, "ფ"); c.hline(6, 22, 24, "ქ"); c.vline(29, 14, 9, "ქ")   // sheet, pillow
  c.rect(2, 24, 32, 26, "ნ"); c.hline(2, 24, 32, "ო"); c.rect(2, 26, 32, 3, "ფ"); c.vline(33, 24, 26, "მ")    // blanket with turn-down
  for (let y = 32; y < 50; y += 6) for (let x = 5; x < 33; x += 6) c.px(x, y, "ო")
  c.rect(0, 48, 36, 6, "3"); c.hline(0, 48, 36, "9"); c.rect(0, 52, 4, 2, "1"); c.rect(32, 52, 4, 2, "1")
})
sprite("int_wardrobe", { w: 32, h: 54, outline: "0" }, (c) => {
  c.rect(0, 0, 32, 4, "9"); c.rect(1, 4, 30, 46, "3"); c.vline(1, 4, 46, "4"); c.vline(30, 4, 46, "2")
  c.vline(16, 6, 42, "1"); for (const x of [3, 18]) { c.rect(x, 7, 11, 18, "4"); c.rect(x, 28, 11, 18, "4"); c.vline(x + 10, 7, 39, "2") }
  c.px(14, 26, "პ"); c.px(18, 26, "პ"); c.rect(0, 50, 32, 4, "2"); c.rect(1, 52, 3, 2, "1"); c.rect(28, 52, 3, 2, "1")
})
const BOOKS = ["კ", "ნ", "ტ", "ჟ", "ი", "მ", "ღ", "ს"]
sprite("int_bookshelf", { w: 32, h: 54, outline: "0" }, (c) => {
  c.rect(0, 0, 32, 54, "2"); c.rect(0, 0, 32, 3, "4"); c.vline(0, 0, 54, "3")
  for (let r = 0; r < 4; r++) {
    const y = 4 + r * 12
    c.rect(2, y, 28, 10, "1"); c.rect(2, y + 10, 28, 2, "4")
    let x = 3, i = r * 3
    while (x < 28) { const w = 2 + (i % 3 === 0 ? 1 : 0), h = 7 + ((i * 5) % 3); if (!(r === 2 && x > 18 && x < 24)) { c.rect(x, y + 10 - h, w, h, BOOKS[i % 8]); c.px(x, y + 11 - h, "ფ") } x += w + (i % 4 === 3 ? 1 : 0); i++ }
  }
  c.line(19, 36, 23, 32, "ნ", 2)                                                                     // leaning book
})
sprite("int_table_round", { w: 38, h: 30, outline: "0" }, (c) => {
  c.rect(17, 16, 4, 12, "2"); c.ellipse(19, 28, 8, 1, "2")
  c.ellipse(19, 10, 18, 9, "4"); c.ellipse(19, 9, 17, 8, "9"); c.ellipse(19, 9, 13, 5, "4")
  c.ellipse(19, 12, 18, 4, "3"); c.ellipse(19, 10, 17, 7, "9")                                       // lit top
  c.ellipse(19, 10, 12, 5, "ფ"); c.hline(8, 15, 22, "ქ")                                             // cloth
})
sprite("int_chair", { w: 16, h: 24, outline: "0" }, (c) => {
  c.rect(2, 0, 12, 12, "3"); c.hline(2, 0, 12, "9"); c.rect(4, 2, 8, 8, "4"); c.vline(8, 2, 8, "2")
  c.rect(1, 12, 14, 5, "4"); c.hline(1, 12, 14, "9"); c.rect(2, 17, 2, 7, "2"); c.rect(12, 17, 2, 7, "2")
})
sprite("int_plant", { w: 20, h: 30, outline: "0" }, (c) => {
  c.poly([4, 20, 16, 20, 14, 30, 6, 30], "ღ"); c.rect(3, 18, 14, 3, "ყ"); c.vline(13, 21, 9, "ღ")
  for (const [x, y, rx, ry, k] of [[10, 12, 6, 6, "ტ"], [5, 9, 4, 4, "ს"], [15, 8, 4, 5, "ტ"], [10, 5, 4, 4, "უ"], [7, 14, 3, 3, "უ"]]) c.ellipse(x, y, rx, ry, k)
  c.px(9, 3, "უ"); c.px(14, 6, "უ")
})
sprite("int_rug_round", { w: 60, h: 34 }, (c) => {
  c.ellipse(30, 17, 29, 16, "მ"); c.ellipse(30, 17, 26, 14, "ნ"); c.ellipse(30, 17, 20, 10, "ფ"); c.ellipse(30, 17, 17, 8, "კ")
  c.ellipse(30, 17, 10, 4, "პ"); c.ellipse(30, 17, 7, 3, "კ")
})

// ---------- shop ----------
sprite("int_counter", { w: 32, h: 34, outline: "0" }, (c) => {       // tile it left to right
  c.rect(0, 0, 32, 8, "9"); c.hline(0, 0, 32, "q"); c.hline(0, 7, 32, "3")
  c.rect(0, 8, 32, 24, "3"); for (const x of [2, 17]) { c.rect(x, 11, 13, 18, "4"); c.hline(x, 28, 13, "2"); c.vline(x + 12, 11, 18, "2") }
  c.rect(0, 32, 32, 2, "1")
})
sprite("int_shelf_potions", { w: 32, h: 54, outline: "0" }, (c) => {
  c.rect(0, 0, 32, 54, "2"); c.rect(0, 0, 32, 3, "4")
  const cols = ["Z", "j", "z", "კ", "ნ", "ტ", "პ"]
  for (let r = 0; r < 4; r++) {
    const y = 4 + r * 12; c.rect(2, y, 28, 10, "1"); c.rect(2, y + 10, 28, 2, "4")
    for (let i = 0; i < 4; i++) {
      const x = 4 + i * 7, k = cols[(r * 3 + i) % cols.length], tall = (r + i) % 2
      if (tall) { c.rect(x + 1, y + 1, 2, 3, "X"); c.rect(x, y + 4, 4, 6, k); c.px(x, y + 5, "X") }
      else { c.px(x + 1, y + 4, "4"); c.circ(x + 2, y + 7, 2, k); c.px(x + 1, y + 6, "X") }
    }
  }
})
sprite("int_weapon_rack", { w: 34, h: 46, outline: "0" }, (c) => {
  c.rect(0, 38, 34, 8, "3"); c.hline(0, 38, 34, "9"); c.rect(0, 8, 34, 4, "3"); c.hline(0, 8, 34, "9")
  c.vline(2, 8, 30, "2"); c.vline(31, 8, 30, "2")
  c.vline(7, 0, 38, "8"); c.poly([5, 4, 7, -1, 9, 4], "7"); c.rect(6, 14, 3, 3, "ჟ")                   // spear
  c.vline(15, 2, 30, "8"); c.vline(16, 2, 30, "7"); c.hline(12, 24, 8, "ჟ"); c.rect(15, 25, 2, 8, "2")   // sword
  c.rect(22, 2, 3, 36, "2"); c.poly([25, 3, 32, 1, 31, 9, 25, 9], "8"); c.vline(31, 2, 7, "7")         // axe
})
sprite("int_shield_wall", { w: 22, h: 24, outline: "0" }, (c) => {
  c.poly([0, 0, 22, 0, 22, 12, 11, 24, 0, 12], "ნ"); c.poly([11, 0, 22, 0, 22, 12, 11, 24], "მ")
  c.rect(9, 2, 4, 18, "პ"); c.rect(3, 7, 16, 4, "პ"); c.px(10, 3, "რ")
})
sprite("int_sack", { w: 16, h: 16, outline: "0" }, (c) => {
  c.ellipse(8, 10, 7, 6, "Q"); c.ellipse(7, 9, 4, 4, "q"); c.rect(6, 1, 4, 4, "Q"); c.hline(5, 4, 6, "2")
  c.px(5, 0, "q"); c.px(10, 0, "q"); c.rect(5, 8, 6, 1, "d")
})
sprite("int_scales", { w: 20, h: 18, outline: "0" }, (c) => {
  c.rect(8, 16, 4, 2, "ჟ"); c.vline(10, 3, 13, "ჟ"); c.hline(2, 3, 17, "პ"); c.px(10, 2, "პ")
  for (const x of [2, 18]) { c.line(x, 3, x - 2, 9, "ჟ"); c.line(x, 3, x + 2, 9, "ჟ"); c.ellipse(x, 10, 3, 1, "პ") }
})

// ---------- room builder ----------
// intRoom(cols, rows, walls, style): style "castle" (marble floor, stone walls) or "home" (plank floor, papered walls).
// walls[x]: "wall" | "window" | "banner" | "torch" | "picture" | "door"; door uses tav_door.
function intRoom(cols, rows, walls = [], style = "castle") {
  const W = cols * 32, H = rows * 32, items = [], base = style === "castle" ? "int_wall_castle" : "int_wall_home"
  for (let x = 0; x < cols; x++) {
    const k = walls[x] || "wall"
    items.push(stamp(k === "wall" ? base : k === "door" ? "tav_door" : base + "_" + k, x * 32, 0))
    for (let y = 2; y < rows; y++) items.push(stamp(style === "castle" ? "int_floor_marble_" + ((x + y) % 2) : "tav_floor_" + ((x * 7 + y * 3) % 3), x * 32, y * 32))
  }
  const edge = style === "castle" ? "ე" : "2"
  items.push((c) => {
    c.rect(0, 0, 6, H, "0"); c.vline(5, 6, H - 6, edge); c.rect(W - 6, 0, 6, H, "0"); c.vline(W - 6, 6, H - 6, edge)
    c.rect(0, H - 8, W, 8, "0"); c.hline(6, H - 8, W - 12, edge)
  })
  return items
}
// soft contact shadows: list of [x, y, rx, ry]
function intShadows(list) { return layer("int_shadows", { shade: 2 }, (c) => { for (const [x, y, rx, ry] of list) c.ellipse(x, y, rx, ry || 3, "0") }) }

sheet("int_tiles", ["int_floor_*", "int_carpet*", "int_wall_*", "int_throne", "int_pillar", "int_armor", "int_candelabra",
  "int_bed", "int_wardrobe", "int_bookshelf", "int_table_round", "int_chair", "int_plant", "int_rug_round",
  "int_counter", "int_shelf_potions", "int_weapon_rack", "int_shield_wall", "int_sack", "int_scales"], { pad: 2 })
