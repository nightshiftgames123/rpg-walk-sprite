// rpgbiomes.px.js: three more outdoor lands for pxl on the village's 32 px grid: a deep forest, a snowfield
// and a desert. Include rpgvillage.px.js first: this file reuses its noise, grass, dirt, water, wood and stone
// keys, vil_water and the trees. Assets are named bio_*. Own keys are Hebrew letters, so nothing clashes.

pal({
  "א": "#eef4fa", "ב": "#cfdcec", "ג": "#a6b8d6", "ד": "#7486ae", "ה": "#ffffff", "ף": "#e0e9f4",   // snow
  "ו": "#8cc8ea", "ז": "#c6ecff", "ח": "#4f8cbc",                                              // ice
  "ט": "#efd598", "י": "#dbb978", "כ": "#b89258", "ל": "#8a683c",                              // sand
  "מ": "#c87a4a", "נ": "#9c5634", "ס": "#e6a272", "ע": "#6a3822",                              // sandstone
  "פ": "#1f3a26", "צ": "#2e5232", "ק": "#46703c", "ר": "#8a6428", "ש": "#b4782e",              // forest floor, leaf litter
  "ת": "#2f6e3a", "ך": "#4f9a48", "ם": "#94cc66",                                              // cactus and palm leaves
})
ramps("דגבףאה", "חוז", "לכיט", "ענמס", "פצק", "רש", "תךם")

// ---------- ground painter ----------
// bioGround(map, opts): like vilGround, one char per 32 px cell:
//   "s" snow, "i" ice, "d" sand, "f" forest floor, "p" dirt path, "w" water (left empty: stamp vil_water under it).
// Higher ground casts a lip onto lower ground (snow and forest > sand and path > ice and water).
const BIO_H = { s: 2, f: 2, d: 1, p: 1, i: 0, w: 0 }
function bioGround(map, { x: ox = 0, y: oy = 0, seed = 0 } = {}) {
  const rows = map.length, cols = map[0].length
  const cell = (cx, cy) => map[Math.max(0, Math.min(rows - 1, cy))][Math.max(0, Math.min(cols - 1, cx))]
  const mat = (x, y) => {
    const dx = Math.round((vNoise(x / 7, y / 7, seed + 1) - 0.5) * 9), dy = Math.round((vNoise(x / 7, y / 7, seed + 2) - 0.5) * 9)
    return cell(Math.floor((x + dx) / VT), Math.floor((y + dy) / VT))
  }
  return (c) => {
    const W = cols * VT, H = rows * VT, M = []
    for (let y = -3; y < H + 3; y++) { const row = []; for (let x = -3; x < W + 3; x++) row.push(mat(x, y)); M.push(row) }
    const at = (x, y) => M[Math.max(0, Math.min(H + 5, y + 3))][Math.max(0, Math.min(W + 5, x + 3))]
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const m = at(x, y), h = vHash(x, y, seed), k = (col) => c.px(ox + x, oy + y, col)
      const hm = BIO_H[m], below = at(x, y + 1), above1 = at(x, y - 1), above2 = at(x, y - 2)
      const lip = BIO_H[below] < hm, shaded = BIO_H[above1] > hm || BIO_H[above2] > hm
      if (m === "w") {
        if (above1 !== "w" || above2 !== "w") { k("{"); continue }
        if (below !== "w" || at(x - 1, y) !== "w" || at(x + 1, y) !== "w") k("/")
        continue
      }
      if (m === "s") {
        if (lip) { k(BIO_H[at(x, y + 2)] < hm ? "ג" : "ד"); continue }
        if (shaded) { k("ב"); continue }
        const n = vNoise(x / 14, y / 10, seed + 3) * 0.7 + vNoise(x / 5, y / 5, seed + 5) * 0.3
        let col = n > 0.66 ? "ה" : n < 0.32 ? "ף" : "א"
        if (n >= 0.62 && n <= 0.66 && (x + y) % 2) col = "ה"
        if (n >= 0.32 && n < 0.36 && (x + y) % 2) col = "ף"
        if (h > 0.996) col = "ג"; else if (vHash(x, y - 1, seed) > 0.996) col = "ה"       // tiny tracks and glints
        k(col)
      } else if (m === "f") {
        if (lip) { k("פ"); continue }
        if (shaded) { k("פ"); continue }
        const n = vNoise(x / 12, y / 12, seed + 3) * 0.7 + vNoise(x / 4, y / 4, seed + 6) * 0.3
        let col = n > 0.7 ? "ק" : n < 0.3 ? "פ" : "צ"
        if (n > 0.66 && n <= 0.7 && (x + y) % 2) col = "ק"
        if (n >= 0.3 && n < 0.34 && (x + y) % 2) col = "פ"
        const leaf = vHash(x >> 1, y >> 1, seed + 8)
        if (leaf > 0.985) col = (x & 1) ? "ש" : "ר"                                          // leaf litter
        else if (h > 0.985) col = ":"                                                         // moss tufts
        k(col)
      } else if (m === "d") {
        if (lip) { k("ל"); continue }
        if (shaded) { k("כ"); continue }
        const r = (y + Math.round(vNoise(x / 16, y / 16, seed + 4) * 8) + Math.round(Math.sin(x / 9) * 2)) % 7
        let col = r === 0 ? "י" : r === 1 ? "כ" : "ט"                                       // wind ripples
        if (r === 6 && (x + y) % 3 === 0) col = "י"
        if (h > 0.993) col = "ל"; else if (vHash(x, y - 1, seed) > 0.993) col = "י"         // pebbles
        k(col)
      } else if (m === "p") {
        if (lip) { k("<"); continue }
        if (shaded) { k("<"); continue }
        const tone = vNoise(x / 9, y / 9, seed + 4)
        let col = tone > 0.62 ? "^" : ">"
        if (h < 0.06) col = "<"; else if (h > 0.965) col = "'"
        k(col)
      } else if (m === "i") {
        if (shaded) { k("ח"); continue }
        if (below !== "i" && BIO_H[below] > 0) { k("ז"); continue }
        const d = (x + y * 2 + Math.round(vNoise(x / 10, y / 10, seed) * 6)) % 23
        let col = d < 2 ? "ז" : "ו"                                                           // diagonal shine
        if (vNoise(x / 6, y / 6, seed + 9) > 0.78 && (x + y) % 2) col = "ח"                    // cracks and depth
        k(col)
      }
    }
  }
}
function bioGroundStamp(name, map, opts = {}) {
  sprite(name, { w: map[0].length * VT, h: map.length * VT }, bioGround(map, opts))
  return stamp(name, opts.x || 0, opts.y || 0)
}
// single tiles for tilemaps
for (const [n, ch] of [["snow", "s"], ["sand", "d"], ["forest", "f"], ["ice", "i"]])
  for (let s = 0; s < 2; s++) sprite("bio_" + n + "_" + s, { w: VT, h: VT }, bioGround([ch.repeat(3), ch.repeat(3), ch.repeat(3)], { x: -VT, y: -VT, seed: s * 13 }))
function bioShadows(list) { return layer("bio_shadows", { shade: 2 }, (c) => { for (const [x, y, rx, ry] of list) c.ellipse(x, y, rx, ry || 3, "0") }) }

// ---------- forest ----------
sprite("bio_oak", { w: 72, h: 92, outline: "0" }, (c) => {          // old dark oak, trunk base at (36, 90)
  c.rect(29, 52, 15, 38, "2"); c.vline(29, 52, 38, "3"); c.vline(30, 54, 34, "4"); c.vline(42, 52, 38, "1"); c.vline(43, 52, 38, "1")
  c.poly([22, 90, 29, 80, 29, 90], "2"); c.poly([50, 90, 43, 78, 43, 90], "1"); c.poly([26, 90, 30, 84, 32, 90], "3")   // roots
  c.circ(36, 68, 3, "1"); c.px(35, 67, "0"); c.vline(33, 74, 8, "1"); c.vline(39, 60, 6, "1")                          // knot hole, bark
  c.line(36, 56, 18, 40, "2", 4); c.line(37, 56, 56, 38, "1", 4)
  for (const [x, y, r, s] of [[14, 40, 13, 11], [58, 40, 13, 12], [36, 46, 15, 13], [22, 24, 15, 14], [50, 24, 15, 15], [36, 14, 14, 16], [36, 32, 14, 17]]) {
    c.circ(x + 1, y + 1, r, "&"); c.circ(x, y, r, ";"); c.circ(x - Math.round(r * 0.25), y - Math.round(r * 0.3), Math.round(r * 0.7), ":")
    c.circ(x - Math.round(r * 0.45), y - Math.round(r * 0.5), Math.round(r * 0.3), "=")
    for (let i = 0; i < r; i++) { const a = vHash(i, s, 3) * 6.28, d = vHash(i, s, 4) * r * 0.8; const px = Math.round(x + Math.cos(a) * d), py = Math.round(y + Math.sin(a) * d); c.px(px, py, py < y ? "+" : "&") }
  }
  c.rect(26, 56, 20, 4, "&"); c.hline(27, 60, 18, "1")
})
sprite("bio_log", { w: 44, h: 20, outline: "0" }, (c) => {
  c.rect(6, 4, 34, 13, "3"); c.hline(6, 4, 34, "9"); c.hline(6, 5, 34, "4"); c.hline(6, 16, 34, "1")
  for (const x of [12, 21, 30]) c.hline(x, 9 + (x % 3), 6, "2")
  c.ellipse(6, 10, 5, 7, "4"); c.ellipse(6, 10, 3, 5, "9"); c.ellipse(6, 10, 1, 3, "4")             // cut end with rings
  c.rect(16, 2, 10, 3, ":"); c.px(18, 1, "="); c.px(22, 1, "+"); c.px(35, 3, ":"); c.px(36, 3, "=")   // moss
  c.px(40, 9, "3"); c.px(42, 7, "2")
})
sprite("bio_mushrooms", { w: 22, h: 16, outline: "0" }, (c) => {
  for (const [x, y, r, k, K] of [[6, 7, 5, "Z", "%"], [15, 9, 4, "?", "J"], [11, 12, 3, "Z", "%"]]) {
    c.rect(x - 1, y, 3, 16 - y - 1, "~"); c.vline(x + 1, y, 16 - y - 1, "q")
    c.ellipse(x, y, r, Math.max(2, r - 2), k); c.hline(x - r, y + 1, r * 2 + 1, K); c.px(x - 2, y - 1, "~"); c.px(x + 1, y - 2, "~")
  }
})
sprite("bio_fern", { w: 28, h: 18, outline: "&" }, (c) => {
  for (let i = 0; i < 7; i++) {
    const a = -2.9 + i * 0.4, len = 10 + (i % 3) * 2
    for (let t = 0; t < len; t++) {
      const x = Math.round(14 + Math.cos(a) * t), y = Math.round(16 + Math.sin(a) * t * 0.8 + (t * t) / 24)
      c.px(x, y, i % 2 ? ":" : "="); if (t % 2 && t > 1 && t < len - 1) { c.px(x, y - 1, i % 2 ? "=" : "+"); c.px(x, y + 1, ";") }
      if (t === len - 1) c.px(x, y, "+")
    }
  }
})
sprite("bio_rock_moss", { w: 30, h: 22, outline: "0" }, (c) => {
  c.ellipse(15, 13, 14, 9, ")"); c.ellipse(13, 11, 11, 7, "["); c.ellipse(11, 9, 6, 4, "]"); c.hline(2, 20, 26, "(")
  c.ellipse(12, 5, 8, 3, ":"); c.ellipse(11, 4, 5, 2, "="); c.px(8, 3, "+"); c.px(20, 7, ":"); c.px(21, 8, ":")
})
anim("bio_campfire", { w: 28, h: 30, frames: 4, fps: 10 }, (c) => {
  const f = c.frame
  for (let i = 0; i < 8; i++) { const a = i * 0.785; c.circ(Math.round(14 + Math.cos(a) * 11), Math.round(24 + Math.sin(a) * 4), 2, i < 4 ? "[" : ")") }
  c.line(6, 26, 22, 20, "2", 3); c.line(6, 20, 22, 26, "3", 3)
  c.poly([7, 24, 10, 14 - f % 2, 14, 4 + (f === 1 ? 1 : 0) + (f === 3 ? -1 : 0), 18, 13 + f % 2, 21, 24], "%")
  c.poly([10, 24, 12, 15, 14, 9 + f % 2, 17, 16, 18, 24], "R"); c.poly([12, 24, 14, 15 + (f % 2), 16, 24], "r")
  c.px(10 + f * 2, 4 - f % 2, "R"); c.px(18 - f, 2 + f, "r")
}, glow("Rr", { r: 12, strength: 0.4 }))
sprite("bio_tent", { w: 52, h: 44, outline: "0" }, (c) => {
  c.poly([26, 2, 50, 40, 2, 40], "z"); c.poly([26, 2, 2, 40, 10, 40, 26, 8], "J"); c.poly([26, 2, 50, 40, 44, 40], ";")   // canvas
  c.poly([26, 14, 36, 40, 16, 40], "0"); c.poly([26, 14, 16, 40, 20, 40], "2")                                         // opening
  c.vline(26, 0, 4, "3"); c.line(2, 40, 0, 43, "3"); c.line(50, 40, 52, 43, "3")
  c.hline(2, 40, 49, "&")
})
sprite("bio_bedroll", { w: 30, h: 14, outline: "0" }, (c) => { c.rect(0, 3, 30, 10, "Z"); c.hline(0, 3, 30, "@"); c.rect(0, 3, 8, 10, "%"); c.ellipse(4, 8, 3, 4, "q"); c.hline(10, 12, 20, "$") })

// ---------- snow ----------
sprite("bio_pine_snow", { w: 36, h: 66, outline: "0" }, (c) => {   // trunk base at (18, 64)
  c.rect(15, 52, 6, 13, "3"); c.vline(15, 52, 13, "4"); c.vline(20, 52, 13, "1")
  for (let t = 0; t < 4; t++) {
    const top = 4 + t * 11, bot = top + 16, half = 7 + t * 4
    c.poly([18, top, 18 + half, bot, 18 - half, bot], ";"); c.poly([18, top, 18 - half, bot, 18 - half + 3, bot, 18, top + 4], ":")
    c.hline(18 - half, bot, half * 2 + 1, "&")
    c.poly([18, top, 18 + Math.round(half * 0.7), top + 9, 18 + 2, top + 7, 18 - 1, top + 10, 18 - Math.round(half * 0.8), top + 10], "א")   // snow cap
    c.poly([18, top, 18 - Math.round(half * 0.8), top + 10, 18 - Math.round(half * 0.4), top + 9], "ה")
    c.px(18 + Math.round(half * 0.7), top + 9, "ב"); c.px(18 + 2, top + 8, "ב")
    c.hline(18 - half + 1, bot - 1, 3, "א"); c.hline(18 + half - 4, bot - 1, 2, "ב")
  }
  c.px(18, 3, "ה")
})
sprite("bio_tree_bare", { w: 44, h: 62, outline: "0" }, (c) => {   // leafless winter tree with snow on its arms
  c.rect(19, 30, 7, 31, "2"); c.vline(19, 30, 31, "3"); c.vline(25, 30, 31, "1")
  for (const [x0, y0, x1, y1, w] of [[22, 34, 8, 18, 3], [23, 32, 36, 14, 3], [12, 22, 6, 8, 2], [32, 18, 40, 6, 2], [22, 30, 22, 4, 2], [8, 18, 2, 14, 1], [36, 14, 42, 16, 1], [22, 10, 16, 2, 1], [22, 12, 28, 2, 1]])
    c.line(x0, y0, x1, y1, "2", w)
  for (const [x, y, l] of [[7, 16, 5], [12, 20, 4], [31, 14, 6], [36, 8, 4], [20, 6, 5], [26, 5, 3], [3, 13, 3], [39, 13, 3]]) { c.hline(x, y, l, "א"); c.px(x, y, "ה") }
  c.ellipse(22, 61, 8, 1, "א")
})
sprite("bio_rock_snow", { w: 30, h: 22, outline: "0" }, (c) => {
  c.ellipse(15, 13, 14, 9, ")"); c.ellipse(13, 12, 11, 7, "["); c.hline(2, 20, 26, "(")
  c.ellipse(13, 6, 11, 4, "א"); c.ellipse(11, 5, 7, 2, "ה"); c.px(24, 9, "ב"); c.px(3, 9, "א"); c.px(4, 10, "ב")
})
sprite("bio_snowman", { w: 22, h: 32, outline: "0" }, (c) => {
  c.circ(11, 24, 8, "א"); c.circ(9, 22, 5, "ה"); c.ellipse(11, 30, 8, 2, "ב"); c.circ(14, 26, 4, "ב")
  c.circ(11, 12, 6, "א"); c.circ(9, 10, 3, "ה"); c.circ(14, 13, 3, "ב")
  c.px(9, 10, "0"); c.px(13, 10, "0"); c.poly([10, 12, 4, 13, 10, 14], "`"); c.px(11, 20, "0"); c.px(11, 23, "0")   // face, carrot, buttons
  c.rect(5, 16, 13, 2, "Z"); c.rect(14, 18, 3, 5, "Z")                                                             // scarf
  c.rect(6, 2, 10, 4, "0"); c.rect(4, 6, 14, 2, "0"); c.hline(6, 5, 10, "Z")                                    // hat
  c.line(4, 22, 0, 17, "2"); c.line(18, 22, 22, 18, "2")
})
sprite("bio_ice_crystal", { w: 26, h: 36, outline: "0" }, (c) => {
  c.poly([12, 0, 18, 10, 16, 34, 8, 34, 6, 10], "ו"); c.poly([12, 0, 6, 10, 8, 34, 11, 34, 11, 4], "ז"); c.poly([15, 6, 18, 10, 16, 34, 14, 34], "ח")
  c.poly([2, 16, 6, 20, 7, 34, 2, 34], "ו"); c.poly([2, 16, 2, 34, 4, 34], "ז")
  c.poly([22, 12, 25, 18, 24, 34, 19, 34, 19, 18], "ח"); c.poly([22, 12, 19, 18, 20, 34, 21, 34], "ו")
  c.px(11, 3, "ה"); c.px(10, 8, "ה"); c.vline(9, 12, 8, "ה")
}, glow("זה", { r: 5, strength: 0.25 }))
sprite("bio_drift", { w: 40, h: 14 }, (c) => { c.ellipse(20, 9, 19, 5, "ב"); c.ellipse(17, 7, 15, 4, "א"); c.ellipse(14, 6, 8, 2, "ה"); c.hline(3, 13, 34, "ג") })

// ---------- desert ----------
sprite("bio_cactus", { w: 26, h: 42, outline: "0" }, (c) => {
  c.rect(10, 2, 7, 40, "ך"); c.vline(10, 2, 40, "ם"); c.vline(15, 2, 40, "ת"); c.vline(16, 2, 40, "ת"); c.px(11, 2, "ם")
  c.rect(2, 14, 5, 12, "ך"); c.vline(2, 14, 12, "ם"); c.rect(2, 24, 9, 4, "ך"); c.hline(2, 27, 9, "ת")       // left arm
  c.rect(20, 8, 5, 10, "ך"); c.vline(24, 8, 10, "ת"); c.rect(16, 16, 9, 4, "ך"); c.hline(16, 19, 9, "ת")    // right arm
  for (let y = 5; y < 40; y += 4) { c.px(12, y, "ט"); c.px(14, y + 2, "ת") }
  c.px(13, 0, "!"); c.px(12, 1, "!"); c.px(14, 1, "!"); c.px(22, 7, "?")                                    // flowers
})
sprite("bio_cactus_small", { w: 18, h: 16, outline: "0" }, (c) => {
  c.ellipse(9, 10, 7, 6, "ך"); c.ellipse(7, 8, 4, 3, "ם"); c.ellipse(11, 12, 5, 3, "ת")
  for (const [x, y] of [[4, 8], [9, 5], [13, 9], [7, 12], [11, 7]]) c.px(x, y, "ט")
  c.px(9, 3, "!"); c.px(8, 4, "!"); c.px(10, 4, "!")
})
sprite("bio_palm", { w: 64, h: 78, outline: "0" }, (c) => {       // trunk base at (34, 76)
  for (let y = 22; y < 77; y++) { const x = Math.round(29 + (y - 22) * 0.06 + Math.sin((y - 22) / 18) * 4); c.hline(x, y, 6, (y % 5) < 2 ? "כ" : "י"); c.px(x, y, "ל"); c.px(x + 5, y, "ל"); if (y % 5 === 1) c.px(x + 1, y, "ט") }
  const frond = (a, len, droop, dark) => {
    const pts = []; for (let t = 0; t <= len; t++) pts.push([32 + Math.cos(a) * t, 21 + Math.sin(a) * t + (t * t) * droop])
    pts.forEach(([x, y], i) => { const w = Math.max(0, 3.2 * (1 - i / len) + 0.6); c.circ(Math.round(x), Math.round(y), Math.round(w), dark ? "ת" : "ך") })
    pts.forEach(([x, y], i) => { if (i > 2 && i % 2 === 0) { const w = 4.5 * (1 - i / len) + 1; c.line(Math.round(x), Math.round(y), Math.round(x - Math.sin(a) * w), Math.round(y + w), "ת"); c.line(Math.round(x), Math.round(y), Math.round(x + Math.sin(a) * w * 0.6), Math.round(y + w), dark ? "ת" : "ך") } })
    pts.forEach(([x, y], i) => { if (i > 1 && i < len - 3 && !dark) c.px(Math.round(x), Math.round(y) - 1, "ם") })
  }
  for (const [a, len, d] of [[3.3, 24, 0.035], [-0.1, 26, 0.035], [2.7, 20, 0.05], [0.5, 22, 0.05]]) frond(a, len, d, true)
  for (const [a, len, d] of [[3.6, 22, 0.02], [-0.5, 24, 0.02], [-1.9, 14, 0.04], [-1.2, 16, 0.03], [1.6, 14, 0.06]]) frond(a, len, d, false)
  c.circ(30, 24, 2, "ל"); c.circ(34, 25, 2, "ע"); c.px(29, 23, "כ")                                          // coconuts
})
sprite("bio_ruin_pillar", { w: 22, h: 58, outline: "0" }, (c) => {
  c.rect(3, 8, 16, 44, "מ"); c.vline(3, 8, 44, "ס"); c.rect(15, 8, 4, 44, "נ")
  for (let y = 16; y < 52; y += 9) c.hline(3, y, 16, "נ")
  c.poly([3, 8, 7, 2, 11, 6, 15, 0, 19, 8], "מ"); c.poly([3, 8, 7, 2, 9, 8], "ס")                         // broken top
  c.rect(0, 52, 22, 6, "נ"); c.hline(0, 52, 22, "ס"); c.vline(8, 20, 6, "ע"); c.px(9, 26, "ע")
  c.px(17, 30, "ך"); c.px(16, 31, "ת")
})
sprite("bio_ruin_arch", { w: 64, h: 60, outline: "0" }, (c) => {
  c.rect(2, 10, 14, 50, "מ"); c.rect(48, 10, 14, 50, "מ"); c.vline(2, 10, 50, "ס"); c.vline(48, 10, 50, "ס"); c.rect(12, 10, 4, 50, "נ"); c.rect(58, 10, 4, 50, "נ")
  c.rect(2, 0, 60, 14, "מ"); c.hline(2, 0, 60, "ס"); c.rect(16, 10, 32, 8, "מ"); c.circ(32, 26, 16, "מ")
  c.circ(32, 30, 14, "ע"); c.rect(18, 30, 28, 30, "ע")
  c.rect(16, 30, 2, 30, "נ"); c.rect(46, 30, 2, 30, "נ")
  for (const x of [10, 22, 34, 46]) c.vline(x, 1, 12, "נ"); c.hline(2, 13, 14, "נ"); c.hline(48, 13, 14, "נ")
  for (let y = 24; y < 60; y += 10) { c.hline(2, y, 10, "נ"); c.hline(50, y, 8, "נ") }
  c.px(26, 4, "ע"); c.px(27, 5, "ע")                                    // chipped corner, crack
  c.rect(0, 56, 18, 4, "כ"); c.rect(46, 56, 18, 4, "כ")                                                     // sand drifted at the feet
})
sprite("bio_rock_desert", { w: 44, h: 32, outline: "0" }, (c) => {
  c.poly([2, 31, 6, 10, 14, 4, 30, 2, 38, 8, 42, 31], "מ"); c.poly([2, 31, 6, 10, 14, 4, 16, 31], "ס"); c.poly([30, 2, 38, 8, 42, 31, 32, 31], "נ")
  for (const y of [12, 19, 25]) c.hline(5, y, 36, "נ"); c.hline(8, 13, 20, "ס")
  c.hline(2, 31, 41, "ע")
})
sprite("bio_bones", { w: 30, h: 16, outline: "0" }, (c) => {        // a bleached horned skull and ribs in the sand
  c.ellipse(8, 9, 5, 4, "~"); c.rect(5, 11, 6, 4, "~"); c.px(6, 8, "0"); c.px(10, 8, "0"); c.px(7, 13, "q"); c.px(9, 13, "q")
  c.line(3, 7, 0, 2, "q", 2); c.line(13, 7, 16, 2, "q", 2)
  for (let x = 18; x < 30; x += 3) { c.line(x, 14, x + 1, 6, "~"); c.px(x + 1, 6, "q") } c.hline(17, 14, 13, "q")
})
sprite("bio_obelisk", { w: 22, h: 70, outline: "0" }, (c) => {
  c.poly([6, 8, 11, 0, 16, 8], "ט"); c.poly([11, 0, 16, 8, 13, 8], "כ")
  c.rect(6, 8, 10, 56, "מ"); c.vline(6, 8, 56, "ס"); c.rect(13, 8, 3, 56, "נ")
  for (const y of [14, 24, 34, 44]) { c.rect(8, y, 4, 4, "ע"); c.px(9, y + 1, "ס") }
  c.rect(2, 62, 18, 8, "נ"); c.hline(2, 62, 18, "ס")
})

sheet("bio_tiles", ["bio_snow_*", "bio_ice_*", "bio_sand_*", "bio_forest_*", "bio_oak", "bio_log", "bio_mushrooms", "bio_fern", "bio_rock_moss",
  "bio_campfire", "bio_tent", "bio_bedroll", "bio_pine_snow", "bio_tree_bare", "bio_rock_snow", "bio_snowman", "bio_ice_crystal", "bio_drift",
  "bio_cactus", "bio_cactus_small", "bio_palm", "bio_ruin_pillar", "bio_ruin_arch", "bio_rock_desert", "bio_bones", "bio_obelisk"], { pad: 2 })
