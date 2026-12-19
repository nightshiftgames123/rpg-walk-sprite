// rpgcoast.px.js: the sea coast and the caves under it, for pxl on the village's 32 px grid.
// Include rpgvillage, rpgbiomes, rpgmonsters and rpgbeasts first: this file reuses their sand, water, wood,
// stone, gold, magic and ink keys, bioGround for beaches and the beast() hit-flash idea for its creatures.
// Assets: cst_* (coast), cav_* (caves), mon_* (crab, merfolk, sea serpent, cave troll, crystal beetle).
// Own keys are Devanagari letters, so nothing clashes.

pal({
  "क": "#16121c", "ख": "#28222f", "ग": "#3d3545", "घ": "#584e5e", "ङ": "#776c7c",   // cave rock, dark to light
  "च": "#241f1c", "छ": "#352e29", "ज": "#4a4037", "झ": "#615444",                  // cave floor
  "ट": "#1c5674", "ठ": "#36a8cc", "ड": "#94eaff", "ढ": "#f0fdff",                  // cyan crystal
  "त": "#122a4c",                                                                     // deep sea
  "थ": "#f2ead4", "द": "#cbbb98", "ध": "#8e7d5e",                                    // sail cloth
  "न": "#a82c36", "प": "#e05a48", "फ": "#f4f0e6", "ब": "#c2bcae",                    // lighthouse red, white
  "भ": "#7e2618", "म": "#cc4c34", "य": "#f2905e",                                    // crab shell
  "र": "#183e40", "ल": "#2a7068", "व": "#56b294", "श": "#ace4c4",                    // merfolk scales
  "ष": "#33331f", "स": "#57583c", "ह": "#83865a", "अ": "#b4b482",                    // troll hide
  "आ": "#1a2140", "इ": "#33437a", "ई": "#454a56",                                    // beetle shell, rail iron
})
ramps("कखगघङ", "चछजझ", "टठडढ", "धदथ", "नप", "बफ", "भमय", "रलवश", "षसहअ", "आइ")

// ---------- cave ground ----------
// cavGround(map, opts): one char per 32 px cell: "c" cave floor, "r" raised rock (a flat dark top and a
// 14 px cliff face where it meets lower ground), "w" water (left empty: stamp vil_water under it), "m" mine dirt.
function cavGround(map, { x: ox = 0, y: oy = 0, seed = 0 } = {}) {
  const rows = map.length, cols = map[0].length
  const cell = (cx, cy) => map[Math.max(0, Math.min(rows - 1, cy))][Math.max(0, Math.min(cols - 1, cx))]
  return (c) => {
    const W = cols * VT, H = rows * VT, M = []
    for (let y = -3; y < H + 20; y++) {
      const row = []
      for (let x = -3; x < W + 3; x++) {
        const dx = Math.round((vNoise(x / 6, y / 6, seed + 1) - 0.5) * 8), dy = Math.round((vNoise(x / 6, y / 6, seed + 2) - 0.5) * 6)
        row.push(cell(Math.floor((x + dx) / VT), Math.floor((y + dy) / VT)))
      }
      M.push(row)
    }
    const at = (x, y) => M[Math.max(0, Math.min(H + 22, y + 3))][Math.max(0, Math.min(W + 5, x + 3))]
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const m = at(x, y), h = vHash(x, y, seed), k = (col) => c.px(ox + x, oy + y, col)
      if (m === "r") {
        let d = 0; while (d < 15 && at(x, y + d + 1) === "r") d++
        if (d < 14) {                                                               // cliff face: strata and cracks
          const strata = (y + Math.round(vNoise(x / 9, y / 3, seed + 7) * 3)) % 5
          let col = d < 3 ? "ख" : d < 8 ? "ग" : "घ"
          if (strata === 0) col = "ख"
          if (vNoise(x / 3, y / 8, seed + 4) > 0.74) col = "क"
          if (d >= 12) col = "ङ"                                                    // lit top rim
          k(col)
        } else {
          const edge = [[0, -1], [-1, 0], [1, 0], [0, -2], [-2, 0], [2, 0]].findIndex(([i, j]) => at(x + i, y + j) !== "r")
          if (edge >= 0) { k(edge < 3 ? "क" : "घ"); continue }                       // rim where the rock top meets the floor
          const n = vNoise(x / 12, y / 12, seed + 3) * 0.75 + vNoise(x / 4, y / 4, seed + 5) * 0.25
          let col = n > 0.68 ? "ग" : "ख"
          if (n > 0.64 && n <= 0.68 && (x + y) % 2) col = "ग"
          if (vHash(x, y, seed + 9) > 0.992) col = "क"
          k(col)
        }
        continue
      }
      if (m === "w") {
        const up1 = at(x, y - 1), up2 = at(x, y - 2)
        if (up1 !== "w" || up2 !== "w") { k(up1 === "r" || up2 === "r" ? "क" : "{"); continue }
        if (at(x, y + 1) !== "w" || at(x - 1, y) !== "w" || at(x + 1, y) !== "w") k("/")
        continue
      }
      let sh = 0; for (let j = 1; j <= 5; j++) if (at(x, y - j) === "r") { sh = j; break }
      if (sh) { k(sh < 3 ? "क" : "च"); continue }                                // shadow at the cliff's foot
      if (m === "m") {
        const tone = vNoise(x / 8, y / 8, seed + 6)
        let col = tone > 0.6 ? "^" : tone < 0.3 ? "<" : ">"
        if (h > 0.97) col = "छ"
        k(col)
        continue
      }
      const n = vNoise(x / 11, y / 11, seed + 3) * 0.65 + vNoise(x / 4, y / 4, seed + 8) * 0.35
      let col = n > 0.64 ? "ज" : n < 0.32 ? "च" : "छ"
      if (h > 0.985) col = "झ"; else if (vHash(x, y - 1, seed) > 0.985) col = "च"   // pebbles with a shadow
      k(col)
    }
  }
}
function cavGroundStamp(name, map, opts = {}) {
  sprite(name, { w: map[0].length * VT, h: map.length * VT }, cavGround(map, opts))
  return stamp(name, opts.x || 0, opts.y || 0)
}
for (let i = 0; i < 2; i++) sprite("cav_floor_" + i, { w: VT, h: VT }, cavGround(["c"], { seed: 20 + i }))
sprite("cav_wall", { w: VT, h: VT * 2 }, cavGround(["r", "c"], { seed: 30 }))
function cavShadows(list) { return layer("cav_shadows", { shade: 2 }, (c) => { for (const [x, y, rx, ry] of list) c.ellipse(x, y, rx, ry || 3, "0") }) }

// ---------- cave props ----------
sprite("cav_stalagmite", { w: 20, h: 34, outline: "0" }, (c) => {
  c.poly([2, 33, 8, 2, 11, 0, 18, 33], "ग"); c.poly([2, 33, 8, 2, 10, 2, 8, 33], "घ"); c.line(9, 3, 8, 30, "ङ")
  for (const y of [10, 18, 25]) c.hline(5 + Math.floor(y / 10), y, 8 - Math.floor(y / 12), "ख")
  c.poly([12, 33, 15, 18, 18, 33], "ख"); c.hline(2, 33, 17, "क")
})
sprite("cav_stalagmite_small", { w: 14, h: 18, outline: "0" }, (c) => {
  c.poly([1, 17, 6, 1, 8, 1, 13, 17], "ग"); c.poly([1, 17, 6, 1, 7, 1, 5, 17], "घ"); c.poly([9, 17, 10, 9, 13, 17], "ख")
})
sprite("cav_boulder", { w: 34, h: 24, outline: "0" }, (c) => {
  c.ellipse(17, 14, 16, 9, "ग"); c.ellipse(14, 11, 11, 6, "घ"); c.ellipse(11, 8, 5, 2, "ङ"); c.hline(4, 21, 26, "ख"); c.line(20, 8, 24, 16, "ख")
})
// crystals: a cluster of hexagonal spars that pulse
function crystal(c, a, b, d, e) {
  const p = [0, 1, 2, 1][c.frame]
  for (const [x, y, w, hh] of [[4, 14, 5, 16], [9, 4, 7, 26], [16, 10, 6, 20], [21, 18, 4, 12]]) {
    c.poly([x, y + hh, x, y + 3, x + w / 2, y, x + w, y + 3, x + w, y + hh], b)
    c.rect(x, y + 3, Math.ceil(w / 2), hh - 3, d); c.vline(x + 1, y + 4, hh - 8, e); c.vline(x + w - 1, y + 4, hh - 4, a)
    if (p) c.px(x + 1, y + 4 + p * 3, "ढ")
  }
  c.ellipse(13, 30, 11, 2, a)
}
anim("cav_crystal", { w: 26, h: 33, frames: 4, fps: 5, outline: "0" }, (c) => crystal(c, "ट", "ठ", "ड", "ढ"), glow("ठड", { r: 6, strength: 0.45 }))
anim("cav_crystal_purple", { w: 26, h: 33, frames: 4, fps: 5, outline: "0" }, (c) => crystal(c, "χ", "ψ", "ω", "ढ"), glow("ψω", { r: 6, strength: 0.45 }))
sprite("cav_ore", { w: 30, h: 24, outline: "0" }, (c) => {                       // rock with a gold vein
  c.ellipse(15, 14, 14, 9, "ग"); c.ellipse(12, 11, 9, 6, "घ"); c.hline(3, 21, 24, "ख")
  for (const [x, y] of [[8, 10], [12, 13], [17, 9], [20, 15], [14, 17], [10, 16]]) { c.rect(x, y, 2, 2, "З"); c.px(x, y, "з"); c.px(x + 1, y, "э") }
})
anim("cav_mushrooms_glow", { w: 24, h: 18, frames: 4, fps: 5, outline: "0" }, (c) => {
  const p = c.frame % 2
  for (const [x, y, r] of [[6, 9, 5], [16, 6, 6], [20, 13, 3]]) {
    c.rect(x - 1, y, 2, 17 - y, "ब"); c.ellipse(x, y, r, Math.ceil(r / 2) + 1, "ट"); c.hline(x - r + 1, y - 1, r * 2 - 1, "ठ")
    c.px(x - 2, y - 2 + p, "ड"); c.px(x + 1, y - 1, "ड")
  }
}, glow("ठड", { r: 5, strength: 0.4 }))
sprite("cav_rails_h", { w: VT, h: 16 }, (c) => {
  for (let x = 2; x < VT; x += 8) { c.rect(x, 2, 5, 12, "2"); c.hline(x, 2, 5, "3") }
  c.hline(0, 4, VT, "ई"); c.hline(0, 5, VT, "Y"); c.hline(0, 11, VT, "ई"); c.hline(0, 12, VT, "Y")
})
sprite("cav_rails_v", { w: 16, h: VT }, (c) => {
  for (let y = 2; y < VT; y += 8) { c.rect(2, y, 12, 4, "2"); c.hline(2, y, 12, "3") }
  c.vline(4, 0, VT, "ई"); c.vline(5, 0, VT, "Y"); c.vline(10, 0, VT, "ई"); c.vline(11, 0, VT, "Y")
})
sprite("cav_minecart", { w: 32, h: 26, outline: "0" }, (c) => {
  c.poly([1, 4, 31, 4, 28, 19, 4, 19], "ई"); c.poly([3, 6, 29, 6, 27, 17, 5, 17], "(")
  c.hline(1, 4, 31, "Y"); c.hline(2, 10, 28, "ई"); c.px(5, 7, "Y"); c.px(26, 7, "Y")
  for (const [x, y] of [[8, 2], [13, 0], [18, 1], [23, 3], [11, 3]]) { c.circ(x, y + 2, 3, "ग"); c.px(x - 1, y + 1, "घ") }   // ore heap
  c.rect(12, 1, 2, 2, "з"); c.rect(20, 2, 2, 2, "з")
  for (const x of [8, 24]) { c.circ(x, 21, 4, "0"); c.circ(x, 21, 2, "Y"); c.px(x, 21, "ई") }
})
sprite("cav_support", { w: 52, h: 50, outline: "0" }, (c) => {                  // timber mine frame
  c.rect(4, 8, 6, 42, "3"); c.vline(4, 8, 42, "4"); c.vline(9, 8, 42, "2")
  c.rect(42, 8, 6, 42, "3"); c.vline(42, 8, 42, "4"); c.vline(47, 8, 42, "2")
  c.rect(0, 2, 52, 8, "3"); c.hline(0, 2, 52, "9"); c.hline(0, 9, 52, "2")
  for (const x of [3, 48]) c.rect(x, 4, 2, 2, "Y")
  c.line(10, 10, 18, 2, "2"); c.line(42, 10, 34, 2, "2")
})
anim("cav_lantern", { w: 12, h: 20, frames: 4, fps: 5, outline: "0" }, (c) => {    // hangs from a support beam
  c.vline(6, 0, 5, "ई"); c.rect(2, 5, 9, 2, "ई"); c.rect(3, 7, 7, 9, "R"); c.rect(4, 8, 5, 7, ["r", "R", "r", "r"][c.frame])
  c.vline(6, 7, 9, "ई"); c.rect(2, 16, 9, 2, "ई")
}, glow("Rr", { r: 12, strength: 0.4 }))
sprite("cav_pickaxe", { w: 22, h: 18, outline: "0" }, (c) => {
  c.line(3, 16, 15, 4, "3"); c.line(4, 16, 16, 4, "4"); c.poly([8, 2, 14, 1, 21, 6, 20, 8, 14, 4, 9, 4], "Y"); c.px(20, 7, "]")
})
anim("cav_drip", { w: 16, h: 30, frames: 8, fps: 10 }, (c) => {                  // a drop falls into a little pool
  const f = c.frame
  c.ellipse(8, 26, 7, 3, "{"); c.ellipse(8, 25, 5, 2, "}")
  if (f < 5) c.rect(7, f * 5, 2, 3, "|")
  else { const r = f - 3; c.ellipse(8, 26, r + 2, Math.ceil(r / 2) + 1, "|"); c.ellipse(8, 26, r, Math.max(1, Math.floor(r / 2)), "}") }
})

// ---------- coast props ----------
sprite("cst_pier", { w: 48, h: 96, outline: "0" }, (c) => {                      // planks run north into the sea
  for (const [x, y] of [[2, 18], [42, 18], [2, 60], [42, 60], [2, 88], [42, 88]]) { c.rect(x, y, 4, 8, "1"); c.vline(x, y, 8, "2") }
  for (let y = 0; y < 88; y += 6) { c.rect(4, y, 40, 5, (y / 6) % 3 === 1 ? "3" : "4"); c.hline(4, y, 40, "9"); c.hline(4, y + 5, 40, "2"); c.px(8 + (y * 7) % 30, y + 2, "2") }
  c.rect(0, 0, 4, 22, "3"); c.rect(44, 0, 4, 22, "3"); c.vline(0, 0, 22, "4"); c.vline(44, 0, 22, "4")   // end posts
  c.rect(0, 0, 4, 2, "9"); c.rect(44, 0, 4, 2, "9"); c.rect(2, 10, 2, 3, "J"); c.hline(4, 11, 3, "J")     // rope
})
anim("cst_rowboat", { w: 44, h: 22, frames: 4, fps: 5, outline: "0" }, (c) => {
  const b = [0, 1, 1, 0][c.frame]
  c.poly([0, 7 + b, 44, 7 + b, 38, 18 + b, 6, 18 + b], "3"); c.poly([3, 9 + b, 41, 9 + b, 36, 15 + b, 8, 15 + b], "2")
  c.hline(0, 7 + b, 44, "9"); c.hline(6, 17 + b, 32, "1")
  c.rect(14, 9 + b, 3, 7, "4"); c.rect(28, 9 + b, 3, 7, "4")
  c.line(12, 6 + b, 26, 2 + b, "4"); c.line(20, 20 + b, 34, 14 + b, "4"); c.rect(10, 5 + b, 3, 3, "9")   // oars
  c.hline(4, 20, 36, "/"); c.px(2 + b * 2, 19, "/"); c.px(40 - b * 2, 19, "/")                          // ripples
})
anim("cst_ship", { w: 116, h: 112, frames: 4, fps: 5, outline: "0" }, (c) => {   // a two-masted ship at anchor
  const f = c.frame, b = [0, 1, 2, 1][f], w = [0, 1, 0, -1][f]
  c.poly([2, 78 + b, 114, 78 + b, 104, 100 + b, 14, 100 + b], "3")                // hull
  c.poly([2, 78 + b, 114, 78 + b, 112, 84 + b, 4, 84 + b], "4"); c.hline(2, 78 + b, 113, "9")
  c.hline(8, 90 + b, 100, "1"); c.hline(12, 96 + b, 92, "2"); c.poly([84, 72 + b, 114, 72 + b, 114, 78 + b, 84, 78 + b], "3")
  c.hline(84, 72 + b, 30, "9")
  for (let x = 20; x < 100; x += 14) { c.rect(x, 86 + b, 4, 3, "1"); c.px(x + 1, 87 + b, "R") }          // portholes
  for (const [mx, top] of [[38, 12], [76, 4]]) {
    c.rect(mx, top + b, 3, 76 - top, "2"); c.vline(mx, top + b, 76 - top, "3")
    const s = (y0, wd, ht) => {                                                     // a sail billowing on the wind
      c.poly([mx - wd, y0 + b, mx + wd, y0 + b, mx + wd + 2 + w, y0 + ht + b, mx - wd - 2 + w, y0 + ht + b], "थ")
      c.poly([mx - wd, y0 + b, mx - wd + 4, y0 + b, mx - wd + 2 + w, y0 + ht + b, mx - wd - 2 + w, y0 + ht + b], "द")
      c.hline(mx - wd - 2 + w, y0 + ht + b, wd * 2 + 5, "ध"); c.rect(mx - wd - 1, y0 - 1 + b, wd * 2 + 3, 2, "2")
      c.hline(mx - wd + 6, y0 + Math.floor(ht / 2) + b, wd * 2 - 12, "द")
    }
    s(top + 10, 16, 22); s(top + 36, 20, 26)
    c.poly([mx + 2, top - 6 + b, mx + 14 + w * 2, top - 3 + b, mx + 2, top + b], "Z")                    // pennant
  }
  c.line(41, 14 + b, 112, 72 + b, "1"); c.line(39, 22 + b, 4, 76 + b, "1"); c.line(78, 6 + b, 41, 14 + b, "1")   // rigging
  c.poly([0, 74 + b, 4, 74 + b, 2, 80 + b], "4")                                     // prow
  c.hline(6, 105, 104, "/"); c.hline(18, 108, 80, "|"); c.px(4 + w * 2, 104, "/"); c.px(110 - w * 2, 104, "/")   // wake
})
anim("cst_lighthouse", { w: 44, h: 120, frames: 4, fps: 5, outline: "0" }, (c) => {
  const f = c.frame
  c.poly([8, 118, 14, 30, 30, 30, 36, 118], "फ")                                    // tower, red bands
  for (const y of [42, 70, 98]) c.poly([14 - (y - 30) / 14, y, 30 + (y - 30) / 14, y, 31 + (y + 12 - 30) / 14, y + 12, 13 - (y + 12 - 30) / 14, y + 12], "न")
  c.poly([8, 118, 14, 30, 17, 30, 12, 118], "ब"); c.poly([30, 30, 36, 118, 34, 118, 29, 30], "प")
  c.rect(18, 52, 6, 8, "n"); c.rect(19, 53, 4, 6, "N"); c.rect(18, 82, 6, 8, "n"); c.rect(19, 83, 4, 6, "N")
  c.rect(16, 104, 10, 14, "2"); c.rect(17, 105, 8, 13, "3"); c.px(23, 111, "J")                         // door
  c.rect(10, 26, 24, 5, "1"); c.hline(10, 26, 24, "2")                              // gallery and lamp room
  c.rect(14, 14, 16, 12, "1"); c.rect(16, 15, 12, 10, ["r", "R", "r", "r"][f]); c.vline(22, 15, 10, "1")
  c.poly([12, 14, 22, 4, 32, 14], "न"); c.poly([12, 14, 22, 4, 22, 14], "प"); c.rect(21, 1, 2, 4, "1")
  const dirs = [[-1, 0], [0, 1], [1, 0], [0, -1]][f]                                // the beam sweeps round
  if (dirs[0]) c.poly([22, 18, 22 + dirs[0] * 22, 12, 22 + dirs[0] * 22, 24], "r")
  c.hline(4, 118, 36, "ग")
}, glow("Rr", { r: 14, strength: 0.5 }))
sprite("cst_net", { w: 44, h: 32, outline: "0" }, (c) => {                       // a fishing net hung to dry
  c.rect(2, 2, 3, 30, "3"); c.rect(39, 2, 3, 30, "3"); c.hline(2, 4, 40, "J")
  for (let x = 6; x < 40; x += 4) c.line(x, 4, x - 2 + (x % 8 ? 0 : 1), 22 + Math.round(Math.sin(x / 6) * 3), "K")
  for (let y = 8; y < 24; y += 4) c.hline(5, y + Math.round(Math.sin(y) * 1), 34, "K")
  c.circ(14, 16, 2, "z"); c.circ(28, 12, 2, "z")                                    // floats
})
sprite("cst_anchor", { w: 20, h: 24, outline: "0" }, (c) => {
  c.circ(10, 3, 2, "Y"); c.rect(9, 5, 2, 15, "Y"); c.rect(4, 7, 12, 2, "Y")
  c.line(2, 16, 9, 21, "Y"); c.line(18, 16, 11, 21, "Y"); c.poly([0, 14, 4, 15, 2, 18], "Y"); c.poly([20, 14, 16, 15, 18, 18], "Y")
  c.vline(9, 5, 15, "]"); c.px(10, 2, "]")
})
anim("cst_rock_surf", { w: 40, h: 28, frames: 4, fps: 5, outline: "0" }, (c) => {   // sea rock with foam round its foot
  const f = c.frame
  c.ellipse(20, 16, 14, 10, "ग"); c.ellipse(17, 12, 10, 7, "घ"); c.ellipse(14, 9, 5, 3, "ङ"); c.line(22, 8, 26, 18, "ख")
  c.ellipse(20, 23, 18 + (f % 2), 4, "~"); c.ellipse(20, 23, 15, 2, "/")
  c.px(2 + f, 20, "~"); c.px(37 - f, 21, "~")
})
sprite("cst_shells", { w: 22, h: 12, outline: "0" }, (c) => {
  c.ellipse(5, 7, 4, 3, "य"); c.line(3, 5, 5, 9, "म"); c.line(7, 5, 5, 9, "म")
  c.poly([12, 10, 15, 2, 18, 10], "फ"); c.line(15, 3, 15, 9, "ब")
  c.circ(19, 9, 2, "ब"); c.px(19, 9, "Q")
})
sprite("cst_starfish", { w: 14, h: 14, outline: "0" }, (c) => {
  for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * Math.PI * 2 / 5; c.line(7, 7, 7 + Math.round(Math.cos(a) * 6), 7 + Math.round(Math.sin(a) * 6), "प") }
  c.circ(7, 7, 2, "प"); c.px(7, 7, "य"); c.px(6, 5, "य")
})
sprite("cst_sandcastle", { w: 28, h: 22, outline: "0" }, (c) => {
  c.rect(2, 10, 24, 11, "י"); c.rect(2, 10, 24, 2, "ט"); c.rect(9, 3, 10, 8, "י"); c.hline(9, 3, 10, "ט")
  for (const x of [2, 6, 10, 14, 18, 22]) c.rect(x, 8, 2, 2, "י")
  c.rect(12, 15, 4, 6, "כ"); c.vline(14, 0, 4, "2"); c.poly([15, 0, 19, 1, 15, 2], "Z"); c.hline(2, 20, 24, "כ")
})
anim("cst_gull", { w: 18, h: 12, frames: 4, fps: 8 }, (c) => {                   // a gull flapping, flying left
  const up = [0, 1, 2, 1][c.frame]
  c.ellipse(9, 7, 5, 2, "फ"); c.hline(5, 8, 9, "ब"); c.circ(4, 6, 2, "फ"); c.px(1, 6, "?"); c.px(3, 5, "0")
  c.line(8, 6, 4 + up, 1 + up * 2, "फ"); c.line(10, 6, 15, 2 + up * 2, "फ"); c.px(15, 2 + up * 2, "ग"); c.px(4 + up, 1 + up * 2, "ग")
  c.hline(13, 7, 4, "ब")
})
anim("cst_waves", { w: VT, h: 10, frames: 4, fps: 5 }, (c) => {                  // foam line to lay along a beach edge
  const f = c.frame
  for (let x = 0; x < VT; x++) { const y = 4 + Math.round(Math.sin((x + f * 8) / 5) * 2); c.px(x, y, "~"); c.px(x, y + 1, "/"); if ((x + f) % 7 === 0) c.px(x, y - 1, "~") }
})

// ---------- creatures (face left; flip x for right; each gives mon_X and mon_X_flash) ----------
const CST_KEYS = "कखगघङचछजझटठडढतथदधनपफबभमयरलवशषसहअआइई"
const CST_WHITE = Object.fromEntries([...(CST_KEYS + BEAST_KEYS)].map((k) => [k, "#fff6ee"]))
function creature(name, w, h, draw, { frames = 4, fps = 8, glowOn } = {}) {
  const g = glowOn ? [glow(glowOn, { r: 4, strength: 0.4 })] : []
  anim("mon_" + name, { w, h, frames, fps, outline: "ъ" }, draw, ...g)
  anim("mon_" + name + "_flash", { w, h, frames, fps, outline: "ъ", swap: CST_WHITE }, draw)
}
creature("crab", 30, 20, (c) => {                                                // scuttling sideways, claws snapping
  const f = c.frame, b = f % 2, s = [0, 1, 0, -1][f], open = f < 2 ? 1 : 0
  for (let i = 0; i < 3; i++) { c.line(9 + i * 3, 12 - b, 5 + i * 3 + s, 18, "भ"); c.line(21 - i * 3, 12 - b, 25 - i * 3 - s, 18, "भ") }
  c.ellipse(15, 11 - b, 9, 5, "म"); c.ellipse(13, 9 - b, 6, 3, "य"); c.hline(7, 15 - b, 16, "भ")
  c.vline(12, 3 - b, 4, "भ"); c.vline(17, 3 - b, 4, "भ"); c.circ(12, 3 - b, 1, "ь"); c.circ(17, 3 - b, 1, "ь"); c.px(12, 3 - b, "ъ"); c.px(17, 3 - b, "ъ")
  for (const [x, d] of [[3, 1], [27, -1]]) {
    c.circ(x, 8 - b, 3, "म"); c.px(x - d, 7 - b, "य")
    c.poly([x - 2 * d, 5 - b - open, x + 2 * d, 4 - b - open * 2, x, 7 - b], "म")
    c.line(x + d * 3, 11 - b, x + d * 5, 13 - b, "भ")
  }
}, { fps: 10 })
creature("merfolk", 30, 38, (c) => {                                             // fish-man with a trident
  const f = c.frame, b = [0, -1, 0, 1][f], t = [0, 1, 2, 1][f]
  c.poly([12, 26 + b, 20, 26 + b, 22 + t, 34, 16, 37, 10 - t, 34], "ल")           // tail fins
  c.poly([16, 37, 22 + t, 34, 25 + t, 37], "व"); c.poly([16, 37, 10 - t, 34, 7 - t, 37], "र")
  c.ellipse(16, 21 + b, 6, 8, "ल"); c.ellipse(15, 22 + b, 3, 6, "श")
  for (let y = 17; y < 28; y += 3) { c.px(19, y + b, "र"); c.px(13, y + 1 + b, "व") }
  c.ellipse(15, 9 + b, 6, 6, "ल"); c.ellipse(14, 8 + b, 4, 3, "व")
  c.poly([16, 2 + b, 21, 0 + b, 22, 8 + b, 19, 6 + b], "व"); c.poly([20, 3 + b, 24, 2 + b, 22, 9 + b], "र")   // head fin
  c.rect(10, 8 + b, 3, 3, "ь"); c.px(10, 9 + b, "ъ"); c.hline(9, 13 + b, 5, "र"); c.px(8, 12 + b, "र")
  c.line(17, 16 + b, 21, 24 + b, "ल")
  c.vline(5, 0, 36, "Y"); c.vline(6, 0, 36, "]")                                    // trident
  c.hline(2, 4, 8, "Y"); c.vline(2, 0, 4, "Y"); c.vline(9, 0, 4, "Y"); c.px(2, 0, "]"); c.px(5, 0, "]"); c.px(9, 0, "]")
  c.line(10, 17 + b, 6, 18 + b, "ल"); c.circ(6, 18 + b, 1, "व")
})
creature("serpent", 58, 52, (c) => {                                             // sea serpent rising from the water
  const f = c.frame, w = [0, 1, 2, 1][f], rise = [0, -1, -2, -1][f]
  c.ellipse(30, 48, 28, 4, "}"); c.ellipse(30, 48, 24, 2, "|")
  c.poly([44, 46, 46, 34 + rise, 52, 30 + rise, 56, 34 + rise, 54, 46], "ल"); c.poly([48, 46, 50, 36 + rise, 54, 46], "र")   // a coil behind
  for (let i = 0; i < 9; i++) {                                                    // neck: a stack of discs curving up
    const y = 46 - i * 4 + rise, x = 30 + Math.round(Math.sin(i / 2.2 + w / 3) * 6) - i
    c.ellipse(x, y, 8 - Math.floor(i / 3), 4, "ल"); c.ellipse(x - 2, y, 4, 2, "श"); c.px(x + 5 - Math.floor(i / 3), y - 1, "र")
    if (i % 2) c.poly([x + 4, y - 3, x + 9, y - 6, x + 6, y], "व")
  }
  const hx = 18, hy = 8 + rise
  c.ellipse(hx, hy, 11, 7, "ल"); c.ellipse(hx - 2, hy - 2, 7, 3, "व"); c.poly([hx - 10, hy, hx - 17, hy + 3, hx - 9, hy + 5], "ल")
  c.hline(hx - 16, hy + 3, 10, "र"); for (const x of [hx - 14, hx - 11]) c.px(x, hy + 4, "ь")
  c.circ(hx - 3, hy - 2, 2, "ю"); c.px(hx - 3, hy - 2, "ъ")
  c.poly([hx + 2, hy - 6, hx + 10, hy - 12 - w, hx + 8, hy - 4], "व"); c.poly([hx + 6, hy - 5, hx + 14, hy - 9 - w, hx + 10, hy - 2], "र")
  c.px(6 + w * 3, 44, "/"); c.px(50 - w * 2, 45, "/")
})
creature("troll", 44, 48, (c) => {                                              // cave troll with a club
  const f = c.frame, b = [0, -1, 0, 1][f], st = [0, 2, 0, -2][f]
  c.rect(14 + st, 38, 7, 10, "स"); c.rect(26 - st, 38, 7, 10, "स"); c.rect(12 + st, 45, 10, 3, "ष"); c.rect(25 - st, 45, 10, 3, "ष")
  c.ellipse(24, 28 + b, 15, 13, "स"); c.ellipse(21, 25 + b, 10, 9, "ह"); c.ellipse(19, 22 + b, 5, 4, "अ")
  c.rect(14, 33 + b, 20, 7, "J"); c.hline(14, 33 + b, 20, "K"); c.px(18, 36 + b, "K"); c.px(26, 37 + b, "K")   // loincloth
  c.ellipse(16, 10 + b, 8, 7, "ह"); c.ellipse(14, 9 + b, 5, 4, "अ"); c.poly([8, 12 + b, 3, 14 + b, 9, 15 + b], "ह")   // head, nose
  c.rect(11, 8 + b, 3, 2, "ь"); c.px(11, 8 + b, "я"); c.hline(10, 7 + b, 5, "ष")
  c.hline(9, 15 + b, 7, "ष"); c.px(10, 14 + b, "ь"); c.px(14, 14 + b, "ь")                                 // tusks
  c.ellipse(37, 26 + b, 5, 9, "स"); c.ellipse(36, 34 + b, 4, 3, "ह")                                     // far arm
  c.ellipse(9, 26 + b, 5, 8, "ह"); c.circ(8, 32 + b, 4, "ह")                                              // near arm holding the club
  c.line(8, 34 + b, 2, 6 + b - st, "3"); c.line(9, 34 + b, 3, 6 + b - st, "4")
  c.ellipse(2, 6 + b - st, 4, 6, "3"); c.px(0, 4 + b - st, "Y"); c.px(4, 2 + b - st, "Y"); c.px(1, 9 + b - st, "Y")
})
creature("beetle", 28, 20, (c) => {                                              // crystal-backed cave beetle
  const f = c.frame, b = f % 2, s = [0, 1, 0, -1][f]
  for (let i = 0; i < 3; i++) { c.line(9 + i * 5, 13 - b, 7 + i * 5 + s, 19, "आ"); c.line(10 + i * 5, 13 - b, 12 + i * 5 - s, 19, "आ") }
  c.ellipse(16, 11 - b, 10, 6, "आ"); c.ellipse(15, 9 - b, 8, 4, "इ"); c.vline(16, 5 - b, 11, "आ")
  c.poly([11, 7 - b, 13, 0 - b, 15, 7 - b], "ठ"); c.poly([16, 7 - b, 19, 2 - b, 21, 8 - b], "ड"); c.px(13, 2 - b, "ढ"); c.px(19, 3 - b, "ढ")
  c.circ(5, 12 - b, 4, "आ"); c.circ(4, 11 - b, 2, "इ"); c.px(3, 11 - b, "ю")
  c.line(2, 10 - b, 0, 6 - b, "आ"); c.line(4, 9 - b, 3, 5 - b, "आ")
}, { fps: 10, glowOn: "ठड" })

sheet("coast_tiles", ["cav_floor_*", "cav_wall", "cav_stalagmite", "cav_stalagmite_small", "cav_boulder", "cav_crystal", "cav_crystal_purple",
  "cav_ore", "cav_mushrooms_glow", "cav_rails_h", "cav_rails_v", "cav_minecart", "cav_support", "cav_lantern", "cav_pickaxe", "cav_drip",
  "cst_pier", "cst_rowboat", "cst_ship", "cst_lighthouse", "cst_net", "cst_anchor", "cst_rock_surf", "cst_shells", "cst_starfish",
  "cst_sandcastle", "cst_gull", "cst_waves", "mon_crab", "mon_merfolk", "mon_serpent", "mon_troll", "mon_beetle"], { pad: 2 })
