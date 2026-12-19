// rpgvillage.px.js: outdoor village tiles and props for pxl, on a 32 px grid, matching rpgchar and rpgtiles.
// 3/4 view (ground seen from above, buildings and props show their front faces), light from the top
// left, daytime. include("<abs path>/rpgvillage.px.js"); every asset is named vil_*.
// Keys it shares with rpgtiles (wood, plaster, glass, lantern, cloth) have the same colors there; its own
// keys are symbols (grass, dirt, water, roof, daylight stone), so it can be included with rpgchar and rpgtiles in one file.

pal({
  0: "#14100d",
  1: "#2a1a12", 2: "#4d3020", 3: "#6e4528", 4: "#8f5f37", 9: "#b07c4a",   // wood
  "(": "#3a3740", ")": "#58535f", "[": "#7d7785", "]": "#a49dab",   // stone in daylight
  d: "#7d6a4f", Q: "#a48c69", q: "#c9b48f",                       // plaster
  n: "#1f2b47", N: "#3b5683", v: "#9fb8e0",                       // window glass
  R: "#ff9d2e", r: "#ffe27a",                                     // lantern
  z: "#3e8a5b", Z: "#a33b3b", X: "#dfe8d8", J: "#d8a456", K: "#5a4a2a", Y: "#8a8f99",   // shutters, cloth, straw, iron
  ";": "#1f3a2c", ":": "#33603a", "=": "#4f8a3f", "+": "#79b048", "*": "#b4d86a",   // grass and leaves
  "&": "#142a22",                                                 // deepest leaf shadow
  "<": "#5a3d28", ">": "#8a6542", "^": "#ad8a5c", "'": "#d2b484",  // dirt path
  "{": "#1d3c63", "}": "#2c64a0", "|": "#4f9bd0", "/": "#c4ecf7", // water
  "$": "#5c1f22", "%": "#94362c", "@": "#c4583b", "`": "#e8885a", // roof tiles
  "?": "#f3d24c", "!": "#ea6f94", "~": "#f6f2e6",                 // flowers
})
ramps("&;:=+*", "<>^'", "{}|/", "$%@`", "012349", "([])", "dQq", "nNv")

const VT = 32
const vHash = (x, y, s = 0) => { let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(s, 2246822519); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296 }
function vNoise(x, y, s = 0) {                                    // smooth value noise, about 0..1
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi
  const u = fx * fx * (3 - 2 * fx), w = fy * fy * (3 - 2 * fy)
  const a = vHash(xi, yi, s), b = vHash(xi + 1, yi, s), c = vHash(xi, yi + 1, s), d = vHash(xi + 1, yi + 1, s)
  return a + (b - a) * u + (c - a) * w + (a - b - c + d) * u * w
}

// ---------- ground painter ----------
// vilGround(map, opts): one item that paints a whole ground from a map of strings, one char per 32 px cell:
//   "." grass, "p" dirt path, "c" cobblestone, "w" water (left empty: stamp vil_water under it).
// Borders are ragged and shaded (grass lip over paths, bank over water), so no edge tiles are needed.
function vilGround(map, { x: ox = 0, y: oy = 0, seed = 0 } = {}) {
  const rows = map.length, cols = map[0].length
  const cell = (cx, cy) => (cy < 0 || cy >= rows || cx < 0 || cx >= cols) ? (map[Math.max(0, Math.min(rows - 1, cy))][Math.max(0, Math.min(cols - 1, cx))]) : map[cy][cx]
  const mat = (x, y) => {                                         // material at a pixel, with wobbly borders
    const dx = Math.round((vNoise(x / 7, y / 7, seed + 1) - 0.5) * 9), dy = Math.round((vNoise(x / 7, y / 7, seed + 2) - 0.5) * 9)
    const m = cell(Math.floor((x + dx) / VT), Math.floor((y + dy) / VT))
    return m === "." || m === " " ? "g" : m
  }
  return (c) => {
    const W = cols * VT, H = rows * VT
    const M = []
    for (let y = -2; y < H + 2; y++) { const row = []; for (let x = -2; x < W + 2; x++) row.push(mat(x, y)); M.push(row) }
    const at = (x, y) => M[Math.max(0, Math.min(H + 3, y + 2))][Math.max(0, Math.min(W + 3, x + 2))]
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const m = at(x, y), h = vHash(x, y, seed), k = (col) => c.px(ox + x, oy + y, col)
      if (m === "g") {
        const near = (t) => at(x, y + 1) === t || at(x - 1, y) === t || at(x + 1, y) === t
        if (at(x, y + 1) === "w" || at(x, y + 2) === "w") { k(at(x, y + 1) === "w" ? "<" : "^"); continue }   // bank above water
        if (near("w")) { k(":"); continue }
        if (at(x, y + 1) !== "g") { k(h < 0.3 ? "=" : ":"); continue }                  // grass lip, its dark front edge
        const patch = vNoise(x / 19, y / 19, seed + 3) * 0.75 + vNoise(x / 6, y / 6, seed + 6) * 0.25
        let col = patch > 0.66 ? "+" : patch < 0.3 ? ":" : "="
        if (patch > 0.6 && patch <= 0.66 && (x + y) % 2) col = "+"                      // dithered patch edges
        if (patch < 0.36 && patch >= 0.3 && (x + y) % 2) col = ":"
        if (col !== ":" && vHash(x, y + 1, seed) < 0.022) col = col === "+" ? "*" : "+"   // blade tips
        else if (col !== ":" && h < 0.022) col = ":"                                    // blade shadow under the tip
        if (vHash(x >> 1, y >> 1, seed + 9) > 0.9985) col = ["?", "~", "!"][Math.floor(vHash(x, y, 7) * 3)]   // a few wild flowers
        k(col)
      } else if (m === "p") {
        if (at(x, y - 1) === "g" || at(x, y - 2) === "g") { k("<"); continue }          // shadow under the grass lip
        if (at(x - 1, y) === "g" || at(x + 1, y) === "g" || at(x, y + 1) === "g") { k(h < 0.5 ? "<" : ">"); continue }
        const tone = vNoise(x / 9, y / 9, seed + 4)
        let col = tone > 0.62 ? "^" : ">"
        if (h < 0.06) col = "<"; else if (h > 0.965) col = "'"
        if (vHash(x, y - 1, seed) > 0.965) col = "<"                                    // pebble shadow
        k(col)
      } else if (m === "c") {
        if (at(x, y - 1) !== "c" || at(x, y - 2) !== "c") { k("("); continue }          // curb in the lip's shadow
        const row = Math.floor(y / 6), u = (x + row * 4) % 8, v = y % 6
        const sx = Math.floor((x + row * 4) / 8), tone = vHash(sx, row, seed + 5)
        if (u === 0 || v === 0 || ((u === 1 || u === 7) && (v === 1 || v === 5))) k("(")   // mortar, rounded corners
        else if (v === 1 || (u === 1 && v < 4)) k(tone > 0.6 ? "]" : "[")
        else if (u === 7 || v === 5) k(")")
        else k(tone < 0.3 ? ")" : "[")
      } else if (m === "w") {
        if (at(x, y - 1) !== "w" || at(x, y - 2) !== "w") { k("{"); continue }          // the bank's shadow on the water
        if (at(x, y + 1) !== "w" || at(x - 1, y) !== "w" || at(x + 1, y) !== "w") k("/")   // foam line
      }
    }
  }
}
// vilWaterStamps(map): vil_water stamps for every "w" cell and its neighbours (the borders wobble into them)
function vilWaterStamps(map) {
  const out = [], isW = (x, y) => map[y] && map[y][x] === "w"
  map.forEach((row, y) => [...row].forEach((_, x) => {
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (isW(x + i, y + j)) { out.push(stamp("vil_water", x * VT, y * VT)); return }
  }))
  return out
}
// vilGroundStamp(name, map): paints the ground once as its own sprite and returns a stamp of it.
// Use this in scenes: an animated scene repaints function items on every frame, a stamp is drawn once.
function vilGroundStamp(name, map, opts = {}) {
  sprite(name, { w: map[0].length * VT, h: map.length * VT }, vilGround(map, opts))
  return stamp(name, opts.x || 0, opts.y || 0)
}
// single tiles, for tilemaps
for (let s = 0; s < 3; s++) sprite("vil_grass_" + s, { w: VT, h: VT }, vilGround(["..."], { x: -VT, seed: s * 17 }))
sprite("vil_path", { w: VT, h: VT }, vilGround(["ppp", "ppp", "ppp"], { x: -VT, y: -VT }))
sprite("vil_cobble", { w: VT, h: VT }, vilGround(["ccc", "ccc", "ccc"], { x: -VT, y: -VT }))
anim("vil_water", { w: VT, h: VT, frames: 8, fps: 8 }, (c) => {   // tiles seamlessly; stamp it under "w" cells
  c.rect(0, 0, VT, VT, "}")
  for (let y = 0; y < VT; y++) for (let x = 0; x < VT; x++) if (vNoise((x % VT) / 8 + 0.5, y / 8, 11) < 0.3 && x > 0 && x < 31 && y > 0 && y < 31) c.px(x, y, "{")
  const t = c.frame
  for (const [x0, y0, len, sp] of [[3, 5, 5, 1], [18, 9, 4, 2], [9, 16, 6, 1], [24, 22, 5, 1], [4, 26, 4, 2], [14, 29, 3, 1]]) {
    const x = (x0 + t * sp) % VT
    for (let i = 0; i < len; i++) c.px((x + i) % VT, y0, "|")
    if ((t + x0) % 4 === 0) c.px((x + 1) % VT, y0 - 1, "/")
  }
})

// ---------- buildings ----------
// vilHouse(c, W, opts): a house W wide, 96 tall: tiled roof (front slope seen from above) over a front wall.
// opts.roof: 4 keys dark->light, opts.wall: "plaster" | "stone", opts.door: x of the door's left edge
function vilHouse(c, W, { roof = ["$", "%", "@", "`"], wall = "plaster", door, chimney = true } = {}) {
  const [r0, r1, r2, r3] = roof, EAVE = 46, H = 96
  const dx = door ?? Math.round(W / 2 - 8)
  if (chimney) { c.rect(W - 26, 0, 10, 16, ")"); c.hline(W - 26, 0, 10, "]"); c.vline(W - 26, 1, 15, "["); c.vline(W - 17, 1, 15, "("); c.rect(W - 27, 0, 12, 3, "["); c.hline(W - 27, 0, 12, "]"); c.px(W - 22, 1, "0"); c.px(W - 21, 1, "0") }
  // roof slope, eave overhangs the wall by 2 px each side
  c.rect(0, 8, W, EAVE - 8, r1)
  c.rect(1, 5, W - 2, 4, r2); c.hline(1, 5, W - 2, r3); c.hline(0, 8, W, r0)        // ridge cap
  for (let i = 4; i < W - 4; i += 8) c.px(i, 6, r1)
  for (let row = 0, y = 10; y < EAVE - 2; row++, y += 6) {
    c.hline(0, y + 5, W, r0)                                                         // shadow under each course
    for (let x = (row % 2) * 4; x < W; x += 8) { c.vline(x, y, 5, r0); c.hline(x + 1, y, 6, row < 2 ? r3 : r2); c.px(x + 7, y + 4, r0) }
  }
  c.vline(0, 8, EAVE - 8, r2); c.vline(1, 9, EAVE - 10, r2); c.vline(W - 1, 8, EAVE - 8, r0); c.vline(W - 2, 9, EAVE - 10, r0)   // lit and shaded gable edges
  c.rect(0, EAVE - 2, W, 3, r0); c.hline(0, EAVE - 2, W, r1)                       // eave
  // front wall
  const wx = 3, ww = W - 6, wy = EAVE + 1
  if (wall === "stone") {
    c.rect(wx, wy, ww, H - wy, ")")
    for (let row = 0, y = wy; y < H; row++, y += 6) {
      c.hline(wx, y + 5, ww, "(")
      for (let x = wx + (row % 2) * 5; x < wx + ww; x += 10) { c.vline(x, y, 5, "("); c.hline(x + 1, y, 8, vHash(x, y) > 0.5 ? "]" : "["); c.rect(x + 1, y + 1, 8, 4, vHash(x, y, 3) > 0.7 ? "[" : ")") }
    }
    c.rect(wx, wy, ww, 1, "(")
  } else {
    c.rect(wx, wy, ww, H - wy, "q")
    for (let x = wx + 4; x < wx + ww - 2; x += 9) if (vHash(x, 3) > 0.6) c.vline(x, wy + 6, 2, "Q")
    c.rect(wx, H - 8, ww, 8, ")"); c.hline(wx, H - 8, ww, "[")                     // stone footing
    for (let x = wx + 3; x < wx + ww; x += 7) c.vline(x, H - 7, 7, "(")
    const beam = (x) => { c.rect(x, wy, 3, H - 8 - wy, "2"); c.vline(x, wy, H - 8 - wy, "3") }
    beam(wx); beam(wx + ww - 3)
    c.rect(wx, wy + 22, ww, 3, "2"); c.hline(wx, wy + 22, ww, "3")                 // middle rail
    const brace = (x0, x1) => c.line(x0, wy + 21, x1, wy + 1, "2", 2)
    brace(wx + 3, wx + 12); brace(wx + ww - 4, wx + ww - 13)
  }
  c.rect(wx, wy, ww, 3, wall === "stone" ? "(" : "d")                               // shadow under the eave
  // windows with shutters and a flower box
  const win = (x) => {
    const y = wy + 8
    c.rect(x - 1, y - 1, 14, 13, "2"); c.rect(x, y, 12, 11, "n"); c.rect(x, y, 12, 4, "N"); c.vline(x + 5, y, 11, "2"); c.vline(x + 6, y, 11, "2"); c.hline(x, y + 5, 12, "2")
    c.px(x + 1, y + 1, "v"); c.px(x + 2, y + 1, "v"); c.px(x + 1, y + 2, "v"); c.px(x + 8, y + 1, "v")
    c.rect(x - 6, y - 1, 5, 13, "z"); c.rect(x + 13, y - 1, 5, 13, "z"); c.hline(x - 6, y + 4, 5, ";"); c.hline(x + 13, y + 4, 5, ";"); c.vline(x - 6, y - 1, 13, "+"); c.vline(x + 17, y - 1, 13, ";")
    c.rect(x - 2, y + 12, 16, 4, "3"); c.hline(x - 2, y + 12, 16, "4"); c.hline(x - 2, y + 15, 16, "1")
    for (let i = 0; i < 7; i++) { c.px(x - 1 + i * 2, y + 11, i % 2 ? ":" : "="); c.px(x - 1 + i * 2, y + 10, ["!", "?", "~", "!", "?", "!", "~"][i]) }
  }
  const spots = []
  for (let x = wx + 9; x + 12 < wx + ww - 6; x += 30) if (x + 18 < dx || x - 7 > dx + 16) spots.push(x)
  spots.forEach(win)
  // door
  c.rect(dx - 2, wy + 9, 20, H - wy - 9, "2"); c.ellipse(dx + 8, wy + 10, 10, 4, "2")
  c.rect(dx, wy + 11, 16, H - wy - 11, "3"); c.ellipse(dx + 8, wy + 11, 8, 3, "3")
  for (const x of [dx + 4, dx + 8, dx + 12]) c.vline(x, wy + 9, H - wy - 9, "2")
  c.vline(dx + 1, wy + 10, H - wy - 10, "4")
  c.hline(dx, wy + 18, 7, "("); c.hline(dx, H - 8, 7, "("); c.px(dx + 13, wy + 30, "J")
  c.rect(dx - 3, H - 2, 22, 2, "["); c.hline(dx - 3, H - 2, 22, "]")                 // doorstep
}
sprite("vil_house", { w: 96, h: 96, outline: "0" }, (c) => vilHouse(c, 96))
sprite("vil_house_small", { w: 64, h: 96, outline: "0" }, (c) => vilHouse(c, 64, { door: 36, chimney: false }))
sprite("vil_house_stone", { w: 96, h: 96, outline: "0" }, (c) => vilHouse(c, 96, { roof: ["(", ")", "[", "]"], wall: "stone", door: 56 }))
anim("vil_smoke", { w: 16, h: 28, frames: 8, fps: 8 }, (c) => {   // stamp it above a chimney (x = chimney + 1, y = -26)
  for (let i = 0; i < 3; i++) {
    const p = (c.phase + i / 3) % 1, y = 24 - p * 22, x = 6 + Math.sin(p * 5 + i) * 2 + p * 4, r = 2 + p * 3
    c.circ(Math.round(x), Math.round(y), Math.round(r), p > 0.7 ? ")" : "["); c.px(Math.round(x - r / 2), Math.round(y - r / 2), "]")
  }
})

// ---------- nature ----------
// leafy clump: dark base, mid body, lit top-left, highlights
function vilClump(c, cx, cy, r, s) {
  c.circ(cx + 1, cy + 1, r, ";"); c.circ(cx, cy, r, ":")
  c.circ(cx - Math.round(r * 0.25), cy - Math.round(r * 0.3), Math.round(r * 0.7), "=")
  c.circ(cx - Math.round(r * 0.4), cy - Math.round(r * 0.45), Math.round(r * 0.35), "+")
  for (let i = 0; i < r; i++) { const a = vHash(i, s, 3) * 6.28, d = vHash(i, s, 4) * r * 0.8; const x = Math.round(cx + Math.cos(a) * d), y = Math.round(cy + Math.sin(a) * d); c.px(x, y, y < cy ? "*" : ";") }
}
sprite("vil_tree", { w: 56, h: 72, outline: "0" }, (c) => {        // trunk base at (28, 70)
  c.rect(23, 44, 10, 26, "3"); c.vline(23, 44, 26, "4"); c.vline(24, 46, 22, "9"); c.vline(31, 44, 26, "2"); c.vline(32, 44, 26, "1")
  c.poly([20, 70, 23, 64, 23, 70], "3"); c.poly([36, 70, 33, 64, 33, 70], "2")    // roots
  c.vline(27, 52, 6, "2"); c.px(28, 58, "2")
  c.line(28, 46, 18, 36, "3", 3); c.line(29, 46, 38, 34, "2", 3)
  for (const [x, y, r, s] of [[16, 34, 12, 1], [40, 34, 12, 2], [28, 38, 13, 3], [20, 20, 13, 4], [37, 20, 12, 5], [28, 12, 12, 6]]) vilClump(c, x, y, r, s)
  c.rect(20, 48, 16, 3, "&"); c.hline(21, 51, 14, "2")                             // canopy shadow on the trunk
})
sprite("vil_pine", { w: 36, h: 64, outline: "0" }, (c) => {        // trunk base at (18, 62)
  c.rect(15, 50, 6, 13, "3"); c.vline(15, 50, 13, "4"); c.vline(20, 50, 13, "1")
  for (let t = 0; t < 4; t++) {
    const top = 4 + t * 11, bot = top + 16, half = 7 + t * 4
    c.poly([18, top, 18 + half, bot, 18 - half, bot], ":")
    c.poly([18, top, 18 - half, bot, 18 - half + 3, bot, 18, top + 4], "=")
    c.poly([18, top + 2, 18 - Math.round(half * 0.55), bot - 3, 18 - Math.round(half * 0.55) + 2, bot - 3], "+")
    c.hline(18 - half, bot, half * 2 + 1, ";"); c.poly([18 + 2, top + 3, 18 + half, bot, 18 + 3, bot], ";")
    for (let x = 18 - half + 2; x < 18 + half; x += 4) c.px(x, bot + 1, ";")
  }
  c.px(18, 3, "*"); c.px(17, 5, "*")
})
sprite("vil_bush", { w: 26, h: 18, outline: "0" }, (c) => { vilClump(c, 8, 10, 7, 7); vilClump(c, 17, 10, 7, 8); vilClump(c, 12, 7, 6, 9); c.px(6, 8, "!"); c.px(15, 6, "!"); c.px(19, 11, "!") })
sprite("vil_flowers", { w: 20, h: 10 }, (c) => {
  for (let i = 0; i < 9; i++) { const x = 1 + Math.floor(vHash(i, 1) * 18), y = 3 + Math.floor(vHash(i, 2) * 6); c.vline(x, y, 2, ":"); c.px(x - 1, y + 1, "="); c.px(x, y - 1, ["?", "!", "~"][i % 3]); c.px(x + 1, y - 1, i % 3 === 0 ? "J" : i % 3 === 1 ? "Z" : "]") }
})
sprite("vil_rock", { w: 22, h: 14, outline: "0" }, (c) => {
  c.poly([1, 13, 3, 6, 8, 2, 15, 1, 20, 6, 21, 13], ")"); c.poly([3, 7, 8, 2, 14, 2, 10, 7], "]"); c.poly([10, 7, 14, 2, 19, 6, 15, 9], "[")
  c.hline(2, 13, 19, "("); c.line(15, 9, 20, 12, "("); c.px(6, 10, "("); c.hline(2, 12, 6, ":"); c.hline(14, 12, 5, "=")
})
sprite("vil_stump", { w: 18, h: 14, outline: "0" }, (c) => {
  c.rect(2, 4, 14, 9, "3"); c.vline(2, 4, 9, "4"); c.vline(15, 4, 9, "1"); c.ellipse(9, 4, 7, 3, "9"); c.ellipse(9, 4, 4, 1, "4"); c.px(9, 4, "3"); c.poly([0, 13, 3, 9, 3, 13], "2"); c.poly([17, 13, 15, 9, 15, 13], "2")
})

// ---------- village props ----------
sprite("vil_fence", { w: VT, h: 22, outline: "0" }, (c) => {        // tiles left to right; the post sits at x 2..5
  for (const y of [6, 13]) { c.rect(0, y, VT, 3, "4"); c.hline(0, y, VT, "9"); c.hline(0, y + 2, VT, "2") }
  c.rect(2, 1, 4, 21, "3"); c.vline(2, 1, 21, "9"); c.vline(5, 1, 21, "2"); c.poly([2, 2, 3, 0, 5, 2], "4")
  c.rect(19, 3, 4, 19, "3"); c.vline(19, 3, 19, "9"); c.vline(22, 3, 19, "2"); c.poly([19, 4, 20, 2, 22, 4], "4")
})
sprite("vil_fence_end", { w: 8, h: 22, outline: "0" }, (c) => { c.rect(2, 1, 4, 21, "3"); c.vline(2, 1, 21, "9"); c.vline(5, 1, 21, "2"); c.poly([2, 2, 3, 0, 5, 2], "4") })
sprite("vil_well", { w: 40, h: 52, outline: "0" }, (c) => {         // base at y 51
  c.rect(4, 4, 3, 36, "3"); c.vline(4, 4, 36, "9"); c.rect(33, 4, 3, 36, "2"); c.vline(35, 4, 36, "1")   // posts
  c.poly([0, 10, 20, 0, 40, 10, 37, 13, 20, 4, 3, 13], "$"); c.poly([2, 10, 20, 1, 20, 4, 4, 12], "@"); c.poly([20, 1, 38, 10, 36, 12, 20, 4], "%")   // little roof
  c.rect(6, 16, 28, 3, "2"); c.hline(6, 16, 28, "4"); c.rect(17, 15, 6, 5, "3")    // crank beam
  c.vline(20, 19, 13, "K"); c.rect(17, 31, 7, 6, "3"); c.hline(17, 31, 7, "4"); c.hline(17, 33, 7, "Y")   // rope and bucket
  c.ellipse(20, 36, 17, 6, ")"); c.ellipse(20, 36, 13, 4, "{"); c.ellipse(20, 37, 11, 3, "}")   // rim and water
  c.rect(3, 36, 35, 15, ")")
  for (let row = 0, y = 37; y < 51; row++, y += 5) { c.hline(3, y + 4, 35, "("); for (let x = 3 + (row % 2) * 4; x < 38; x += 8) { c.vline(x, y, 4, "("); c.hline(x + 1, y, 6, "[") } }
  c.vline(3, 36, 15, "]"); c.vline(37, 36, 15, "("); c.ellipse(20, 36, 17, 6, "[", true); c.hline(6, 31, 10, "]")
})
sprite("vil_stall", { w: 64, h: 56, outline: "0" }, (c) => {        // market stall, front at y 55
  c.rect(3, 12, 3, 44, "3"); c.vline(3, 12, 44, "9"); c.rect(58, 12, 3, 44, "2")
  c.poly([0, 14, 6, 2, 58, 2, 64, 14], "X")                         // striped awning
  for (let i = 0; i < 8; i++) if (i % 2 === 0) c.poly([6 + i * 6.5 - i * 0.8, 2, 6 + (i + 1) * 6.5 - (i + 1) * 0.8, 2, (i + 1) * 8, 14, i * 8, 14], "Z")
  c.hline(0, 14, 64, "Z"); for (let x = 0; x < 64; x += 8) { c.poly([x, 15, x + 4, 19, x + 8, 15], (x / 8) % 2 ? "X" : "Z") }
  c.hline(6, 2, 52, "~"); c.rect(6, 20, 52, 4, "J")                // back cloth
  c.rect(2, 34, 60, 5, "4"); c.hline(2, 34, 60, "9"); c.rect(4, 39, 56, 15, "3"); c.hline(4, 39, 56, "2")   // counter
  for (const x of [12, 24, 36, 48]) c.vline(x, 40, 14, "2")
  const crate = (x, fill) => { c.rect(x, 26, 13, 9, "4"); c.hline(x, 26, 13, "9"); c.rect(x + 1, 27, 11, 4, fill[0]); for (let i = 0; i < 5; i++) c.px(x + 2 + i * 2, 26 + (i % 2), fill[1]) }
  crate(6, ["Z", "`"]); crate(21, ["+", "*"]); crate(36, ["?", "r"])
  c.ellipse(55, 30, 4, 3, "J"); c.hline(53, 29, 3, "r"); c.ellipse(53, 33, 3, 2, "9")   // bread
})
sprite("vil_lamp", { w: 12, h: 44, outline: "0" }, (c) => {         // base at y 43
  c.rect(5, 10, 2, 32, "Y"); c.vline(5, 10, 32, "]"); c.rect(3, 40, 6, 4, "("); c.hline(3, 40, 6, "[")
  c.rect(2, 2, 8, 9, "("); c.rect(3, 4, 6, 6, "r"); c.rect(4, 5, 4, 4, "R"); c.vline(3, 4, 6, "~")
  c.poly([1, 3, 6, 0, 11, 3], ")"); c.hline(1, 3, 10, "("); c.hline(2, 10, 8, "(")
})
sprite("vil_sign", { w: 22, h: 30, outline: "0" }, (c) => {
  c.rect(10, 8, 3, 22, "3"); c.vline(10, 8, 22, "9")
  c.poly([1, 4, 18, 4, 21, 8, 18, 12, 1, 12], "4"); c.hline(1, 4, 18, "9"); c.hline(1, 12, 18, "2")
  c.hline(4, 7, 9, "2"); c.hline(4, 9, 6, "2")
  c.poly([2, 15, 19, 15, 19, 21, 2, 21, 0, 18], "4"); c.hline(2, 15, 17, "9"); c.hline(2, 21, 17, "2"); c.hline(5, 18, 10, "2")
})
sprite("vil_hay", { w: 24, h: 16, outline: "0" }, (c) => {
  c.rect(0, 4, 24, 12, "J"); c.ellipse(12, 4, 12, 4, "'"); c.ellipse(12, 4, 7, 2, "J")
  for (let i = 0; i < 12; i++) c.vline(1 + i * 2, 6 + (i % 3), 3 + (i % 2) * 2, "K")
  c.vline(6, 4, 12, "<"); c.vline(17, 4, 12, "<"); c.hline(0, 15, 24, "K")
})
sprite("vil_woodpile", { w: 30, h: 18, outline: "0" }, (c) => {
  for (const [y, n, off] of [[11, 5, 0], [5, 4, 3], [0, 3, 6]]) for (let i = 0; i < n; i++) { const x = off + i * 6; c.circ(x + 3, y + 3, 3, "4"); c.circ(x + 3, y + 3, 2, "9"); c.px(x + 3, y + 3, "3"); c.px(x + 4, y + 4, "2") }
})

// ---------- city pieces: castle, towers, fountain, bridge ----------
// light castle stone uses the plaster ramp d (mortar/shade) Q (stone) q (lit); roofs are blue (n N v)
function vilBlocks(c, x, y, w, h) {
  c.rect(x, y, w, h, "Q")
  for (let row = 0, yy = y; yy < y + h; row++, yy += 6) {
    c.hline(x, Math.min(yy + 5, y + h - 1), w, "d")
    for (let xx = x + (row % 2) * 6; xx < x + w; xx += 12) { c.vline(xx, yy, Math.min(5, y + h - yy), "d"); if (vHash(xx, yy, 5) > 0.5) c.hline(xx + 1, yy, Math.min(10, x + w - xx - 1), "q") }
  }
  c.vline(x, y, h, "q"); c.vline(x + 1, y, h, "q"); c.vline(x + w - 1, y, h, "d"); c.vline(x + w - 2, y, h, "d")
}
function vilCrenels(c, x, y, w) {                                   // battlement along the top of a wall
  c.rect(x, y + 4, w, 4, "Q"); c.hline(x, y + 4, w, "q"); c.hline(x, y + 7, w, "d")
  for (let xx = x; xx < x + w - 3; xx += 8) { c.rect(xx, y, 5, 5, "Q"); c.hline(xx, y, 5, "q"); c.vline(xx + 4, y, 5, "d") }
}
function vilConeRoof(c, cx, top, bot, half, flag = true) {         // blue conical roof with a pennant
  c.poly([cx, top, cx + half, bot, cx - half, bot], "n")
  c.poly([cx, top, cx - half, bot, cx - 2, bot], "N")
  for (let y = top + 5; y < bot; y += 4) { const hw = Math.round(half * (y - top) / (bot - top)); c.hline(cx - hw, y, hw * 2, "n"); for (let x = cx - hw + (y % 8 ? 0 : 2); x < cx - 1; x += 4) c.px(x, y + 1, "v") }
  c.line(cx, top, cx - half, bot, "v"); c.hline(cx - half - 1, bot, half * 2 + 3, "n")
  if (flag) { c.vline(cx, top - 10, 10, "2"); c.poly([cx + 1, top - 10, cx + 8, top - 8, cx + 1, top - 6], "Z"); c.px(cx + 2, top - 9, "`") }
}
function vilArchWindow(c, x, y, w, h) { c.rect(x, y + 2, w, h - 2, "n"); c.ellipse(x + (w - 1) / 2, y + 2, (w - 1) / 2, 2, "n"); c.px(x + 1, y + 2, "v"); c.vline(x, y + 2, h - 2, "d") }
sprite("vil_tower", { w: 40, h: 112, outline: "0" }, (c) => {      // round tower; base at y 111
  vilConeRoof(c, 20, 12, 46, 19)
  vilBlocks(c, 4, 47, 32, 65)
  c.rect(4, 47, 32, 3, "d"); c.rect(26, 50, 10, 62, "d"); c.vline(25, 50, 62, "Q")   // curved shading on the right
  for (let y = 53; y < 112; y += 6) c.hline(27, y, 9, "Q")
  vilArchWindow(c, 15, 60, 8, 12); vilArchWindow(c, 16, 84, 6, 9)
  c.rect(4, 106, 32, 6, "d")
})
sprite("vil_castle", { w: 176, h: 184, outline: "0" }, (c) => {    // base at y 183, gate centered at x 88
  // side towers
  for (const cx of [18, 158]) { vilConeRoof(c, cx, 44, 82, 17); vilBlocks(c, cx - 15, 83, 30, 101); c.rect(cx + 6, 86, 9, 98, "d"); vilArchWindow(c, cx - 4, 100, 7, 11); vilArchWindow(c, cx - 4, 130, 7, 11) }
  // curtain walls
  for (const x of [33, 125]) { vilBlocks(c, x, 116, 18, 68); vilCrenels(c, x, 108, 18) }
  // keep
  vilBlocks(c, 48, 72, 80, 112); vilCrenels(c, 46, 64, 84)
  c.rect(48, 72, 80, 3, "d")
  // central tower on the keep
  vilConeRoof(c, 88, 4, 40, 22); vilBlocks(c, 70, 41, 36, 24); c.rect(96, 44, 10, 21, "d"); vilArchWindow(c, 84, 46, 8, 12)
  // keep windows and banners
  for (const x of [58, 110]) vilArchWindow(c, x, 86, 8, 14)
  for (const x of [66, 102]) { c.rect(x, 80, 8, 28, "N"); c.vline(x, 80, 28, "v"); c.poly([x, 108, x + 4, 104, x + 8, 108, x + 8, 112, x + 4, 109, x, 112], "N"); c.circ(x + 4, 92, 2, "J"); c.hline(x, 80, 8, "J") }
  // gate
  c.rect(72, 146, 32, 38, "d"); c.ellipse(88, 146, 16, 10, "d"); c.rect(75, 146, 26, 38, "0"); c.ellipse(88, 147, 13, 8, "0")
  for (let x = 77; x < 100; x += 4) c.vline(x, 141, 34, "Y"); for (const y of [150, 160, 170]) c.hline(75, y, 26, "Y")
  c.hline(75, 175, 26, "0"); c.rect(75, 176, 26, 8, "0")              // raised portcullis, the dark passage
  c.rect(70, 180, 36, 4, "q")
})
anim("vil_fountain", { w: 52, h: 40, frames: 8, fps: 8 }, (c) => {  // base at y 39
  c.ellipse(26, 26, 25, 11, "d"); c.rect(1, 26, 50, 9, "Q"); c.ellipse(26, 35, 25, 4, "Q"); c.ellipse(26, 26, 25, 11, "q", true)
  for (let x = 6; x < 48; x += 8) c.vline(x, 30, 7, "d")
  c.ellipse(26, 26, 21, 8, "}"); c.ellipse(26, 27, 18, 6, "|")
  const t = c.frame
  for (let i = 0; i < 4; i++) { const a = ((t + i * 2) % 8) / 8; c.ellipse(26, 27, Math.round(6 + a * 12), Math.round(2 + a * 4), "/", true) }
  c.rect(23, 10, 6, 18, "Q"); c.vline(23, 10, 18, "q"); c.ellipse(26, 10, 7, 3, "Q"); c.ellipse(26, 9, 5, 2, "|")
  for (const [dx, h] of [[-1, 0], [1, 1]]) { const p = (t + h * 4) % 8; for (let k = 0; k < 6; k++) { const x = 26 + dx * (2 + k * 2), y = 8 - Math.round(4 * Math.sin((k / 6) * Math.PI)) + (k > 3 ? k - 3 : 0); c.px(x, y, (k + p) % 3 ? "|" : "/") } }
  c.vline(26, 2, 7, "|"); c.px(26, 1 + (t % 2), "/")
}, glow("/", { r: 2, strength: 0.2 }))
sprite("vil_bridge", { w: 80, h: 44, outline: "0" }, (c) => {     // stone bridge spanning left-right over water
  c.rect(0, 6, 80, 12, "Q"); for (let x = 2; x < 80; x += 5) for (let y = 8; y < 18; y += 4) c.rect(x + ((y / 4) % 2) * 2, y, 3, 2, "q")   // deck cobbles
  c.rect(0, 2, 80, 5, "Q"); c.hline(0, 2, 80, "q"); c.hline(0, 6, 80, "d")                 // far parapet
  vilBlocks(c, 0, 18, 80, 26)
  c.rect(0, 18, 80, 5, "Q"); c.hline(0, 18, 80, "q"); c.hline(0, 22, 80, "d")            // near parapet
  c.ellipse(40, 44, 26, 16, "{"); c.ellipse(40, 44, 24, 14, "}"); c.ellipse(40, 44, 26, 16, "d", true)
  c.ellipse(40, 44, 22, 12, "{"); c.hline(16, 43, 48, "|")
})
sprite("vil_house_blue", { w: 96, h: 96, outline: "0" }, (c) => vilHouse(c, 96, { roof: ["n", "N", "v", "~"], door: 24 }))
anim("vil_banner", { w: 14, h: 44, frames: 8, fps: 8 }, (c) => {   // blue and gold banner on a pole
  c.vline(1, 2, 42, "2"); c.vline(2, 2, 42, "3"); c.circ(2, 1, 1, "J")
  const s = Math.round(Math.sin(c.phase * Math.PI * 2))
  c.poly([3, 4, 13, 4, 13 + s, 24, 8 + s, 20, 3, 24], "N"); c.vline(3, 4, 20, "v"); c.hline(3, 4, 11, "J"); c.circ(8, 12, 2, "J"); c.px(8, 12, "N")
})

// ---------- shadows ----------
// vilShadows(list): a shade layer of flat ellipses, list of [cx, cy, rx, ry?]
const vilShadows = (list) => layer("shadows", { shade: true }, (c) => { for (const [x, y, rx, ry = 3] of list) c.ellipse(x, y, rx, ry, "0") })

// ---------- more town pieces ----------
sprite("vil_cart", { w: 48, h: 34, outline: "0" }, (c) => {             // a hay cart, shafts to the left
  c.line(0, 22, 10, 20, "3", 2); c.line(0, 26, 10, 24, "2", 2)
  c.rect(8, 8, 34, 14, "J"); c.ellipse(25, 8, 17, 5, "J"); c.ellipse(22, 6, 10, 3, "q"); for (let i = 0; i < 12; i++) c.px(10 + i * 3, 6 + (i % 3), "K")   // hay
  c.rect(8, 16, 36, 9, "3"); c.hline(8, 16, 36, "9"); c.hline(8, 24, 36, "1"); for (const x of [16, 26, 36]) c.vline(x, 17, 7, "2")
  for (const x of [16, 36]) { c.circ(x, 27, 6, "2"); c.circ(x, 27, 4, "3"); c.circ(x, 27, 1, "Y"); c.line(x - 4, 27, x + 4, 27, "2"); c.line(x, 23, x, 31, "2") }
})
sprite("vil_statue", { w: 34, h: 70, outline: "0" }, (c) => {          // a hero statue on a plinth: sword raised
  c.rect(3, 50, 28, 20, ")"); c.rect(3, 50, 28, 3, "]"); c.rect(5, 55, 24, 9, "("); c.rect(7, 57, 20, 5, "["); c.hline(3, 69, 28, "(")
  c.rect(12, 38, 4, 12, "["); c.rect(18, 38, 4, 12, ")")
  c.rect(10, 22, 14, 17, "]"); c.rect(18, 22, 6, 17, "["); c.poly([10, 24, 6, 40, 12, 40], "["); c.poly([24, 24, 28, 40, 22, 40], ")")   // body and cape
  c.ellipse(17, 16, 5, 6, "]"); c.vline(22, 12, 8, "[")
  c.line(24, 24, 28, 14, "[", 2); c.vline(28, 0, 14, "]"); c.vline(29, 0, 14, "["); c.hline(25, 13, 7, "["); c.px(28, 0, "]")   // sword raised
  c.px(12, 30, ":"); c.px(13, 31, ":"); c.px(6, 52, "="); c.px(27, 62, ":")
})
sprite("vil_bench", { w: 34, h: 18, outline: "0" }, (c) => {
  c.rect(1, 0, 32, 5, "3"); c.hline(1, 0, 32, "9"); c.rect(0, 8, 34, 5, "4"); c.hline(0, 8, 34, "9"); c.hline(0, 12, 34, "2")
  for (const x of [3, 29]) { c.rect(x, 5, 2, 3, "Y"); c.rect(x, 13, 2, 5, "Y") }
})
sprite("vil_planter", { w: 34, h: 18, outline: "0" }, (c) => {
  c.rect(0, 8, 34, 10, "3"); c.hline(0, 8, 34, "9"); c.rect(0, 15, 34, 3, "2")
  for (let i = 0; i < 9; i++) { const x = 2 + i * 3.7; vilClump(c, Math.round(x), 6, 3, i + 20); c.px(Math.round(x) - 1, 4, ["?", "!", "~"][i % 3]); c.px(Math.round(x), 3, ["!", "~", "?"][i % 3]) }
})
sprite("vil_signpost", { w: 30, h: 38, outline: "0" }, (c) => {
  c.rect(13, 6, 4, 32, "3"); c.vline(13, 6, 32, "4")
  c.poly([2, 6, 22, 6, 26, 10, 22, 14, 2, 14], "4"); c.hline(2, 6, 21, "9"); c.hline(5, 10, 14, "2")
  c.poly([28, 16, 8, 16, 4, 20, 8, 24, 28, 24], "3"); c.hline(8, 16, 20, "4"); c.hline(10, 20, 14, "1")
})
sprite("vil_city_wall", { w: 32, h: 64 }, (c) => {                      // light stone rampart, tiles left to right
  c.rect(0, 0, 32, 12, ")"); for (const x of [0, 16]) { c.rect(x, 0, 10, 10, "["); c.hline(x, 0, 10, "]"); c.vline(x + 9, 0, 10, "(") }   // crenels
  c.rect(0, 10, 32, 54, "["); c.hline(0, 10, 32, "]")
  for (let r = 0; r < 7; r++) { const y = 12 + r * 7, off = r % 2 ? 8 : 0; c.hline(0, y + 6, 32, ")"); for (let x = off; x < 32; x += 16) c.vline(x, y, 7, ")") }
  c.rect(0, 60, 32, 4, "("); c.px(6, 30, "="); c.px(7, 31, ":"); c.px(23, 52, ":")
})
anim("vil_gate", { w: 96, h: 96, frames: 2, fps: 4 }, (c) => {            // city gatehouse with a raised portcullis and banners
  c.rect(0, 14, 96, 82, "["); for (let x = 0; x < 96; x += 12) { c.rect(x, 4, 8, 12, "["); c.hline(x, 4, 8, "]"); c.vline(x + 7, 4, 12, ")") }
  c.hline(0, 14, 96, "]"); for (let r = 0; r < 11; r++) { const y = 16 + r * 7, off = r % 2 ? 8 : 0; c.hline(0, y + 6, 96, ")"); for (let x = off; x < 96; x += 16) c.vline(x, y, 7, ")") }
  c.rect(28, 40, 40, 56, "0"); c.circ(48, 42, 20, "0"); c.rect(30, 42, 36, 54, "<"); c.circ(48, 44, 17, "<")   // arch and road through
  c.rect(30, 42, 36, 10, "&"); for (let x = 32; x < 66; x += 5) c.vline(x, 26, 22, "Y"); c.hline(30, 47, 36, "Y"); c.hline(30, 36, 36, "Y")   // portcullis up
  c.rect(26, 38, 3, 58, ")"); c.rect(67, 38, 3, 58, ")")
  const w = c.frame
  for (const x of [8, 76]) { c.rect(x, 24, 12, 26, "}"); c.poly([x, 50, x + 6, 54 + w, x + 12, 50], "}"); c.rect(x + 4, 30, 4, 10, "?"); c.hline(x, 24, 12, "|") }
  c.rect(42, 18, 12, 8, "("); c.circ(48, 21, 3, "?")                                                     // crest stone
})
anim("vil_chicken", { w: 14, h: 14, frames: 4, fps: 8, outline: "0" }, (c) => {   // pecking about, faces left
  const f = c.frame, peck = f === 2 ? 3 : 0
  c.ellipse(8, 8, 5, 4, "~"); c.ellipse(9, 7, 3, 2, "q"); c.poly([11, 6, 13, 3, 13, 8], "~")
  c.circ(4, 4 + peck, 2, "~"); c.px(3, 2 + peck, "Z"); c.px(4, 2 + peck, "Z"); c.px(1, 4 + peck, "J"); c.px(3, 4 + peck, "0"); c.px(3, 6 + peck, "Z")
  c.vline(7, 12, 2, "J"); c.vline(9, 12 - (f % 2), 2, "J")
})
anim("vil_cat", { w: 18, h: 14, frames: 4, fps: 4, outline: "0" }, (c) => {        // sitting, tail swishing
  const f = c.frame, t = [0, 1, 2, 1][f]
  c.ellipse(9, 9, 5, 4, "J"); c.ellipse(5, 5, 4, 3, "J"); c.poly([2, 3, 2, 0, 4, 2], "J"); c.poly([6, 2, 8, 0, 8, 3], "J")
  c.px(3, 5, "0"); c.px(6, 5, "0"); c.px(4, 6, "!"); c.hline(8, 9, 4, "K"); c.hline(9, 11, 3, "K")
  c.line(13, 11, 16, 7 - t, "J", 2); c.px(16, 6 - t, "K")
  c.rect(5, 11, 2, 2, "J"); c.rect(9, 12, 2, 1, "K")
})

sheet("vil_tiles", ["vil_grass_*", "vil_path", "vil_cobble", "vil_water", "vil_house", "vil_house_small", "vil_house_stone",
  "vil_tree", "vil_pine", "vil_bush", "vil_flowers", "vil_rock", "vil_stump", "vil_fence", "vil_fence_end", "vil_well",
  "vil_stall", "vil_lamp", "vil_sign", "vil_hay", "vil_woodpile", "vil_smoke", "vil_tower", "vil_castle", "vil_fountain", "vil_bridge", "vil_house_blue", "vil_banner",
  "vil_cart", "vil_statue", "vil_bench", "vil_planter", "vil_signpost", "vil_city_wall", "vil_gate", "vil_chicken", "vil_cat"], { pad: 2 })
