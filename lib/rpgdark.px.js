// rpgdark.px.js: an evil town at night for pxl, on a 32 px grid, matching rpgchar, rpgtiles and rpgvillage.
// 3/4 view, moonlight from the top left, glowing windows, fires and magic. Every asset is named drk_*.
// Its own keys are Greek letters (shared wood keys 0-4, 9 keep rpgtiles' colors), so it can be included
// together with the other libs.

pal({
  0: "#14100d", 1: "#2a1a12", 2: "#4d3020", 3: "#6e4528", 4: "#8f5f37", 9: "#b07c4a",   // wood (shared)
  "α": "#0e0a14", "β": "#1d1626", "γ": "#30263c", "δ": "#4a3d5a", "ε": "#6c5e80",   // black-violet stone
  "ζ": "#17120f", "η": "#2a221d", "θ": "#3e322a", "ι": "#584737",                  // ashen ground
  "κ": "#3b3a27", "λ": "#5d5a37",                                                  // dead grass
  "μ": "#173d22", "ν": "#3a9a42", "ξ": "#8fe85e", "ο": "#e2ffae",                  // poison glow
  "π": "#3a0b12", "ρ": "#7a1420", "σ": "#c42a38", "τ": "#ff7048", "υ": "#ffd27a",  // blood, ember, lava
  "φ": "#2e0f4a", "χ": "#6c2bb4", "ψ": "#b066ff", "ω": "#f2d6ff",                  // purple magic
  "Ω": "#d9ccad", "Θ": "#8c8068",                                                  // bone, bone shadow
})
ramps("αβγδε", "ζηθι", "κλ", "μνξο", "πρστυ", "φχψω", "ΘΩ", "012349")

const DT = 32
const dHash = (x, y, s = 0) => { let h = Math.imul(x | 0, 2654435761) ^ Math.imul(y | 0, 1597334677) ^ Math.imul(s + 7, 362437); h = Math.imul(h ^ (h >>> 15), 2246822519); h = Math.imul(h ^ (h >>> 13), 3266489917); return ((h ^ (h >>> 16)) >>> 0) / 4294967296 }
function dNoise(x, y, s = 0) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi
  const u = fx * fx * (3 - 2 * fx), w = fy * fy * (3 - 2 * fy)
  const a = dHash(xi, yi, s), b = dHash(xi + 1, yi, s), c = dHash(xi, yi + 1, s), d = dHash(xi + 1, yi + 1, s)
  return a + (b - a) * u + (c - a) * w + (a - b - c + d) * u * w
}

// ---------- ground painter ----------
// drkGround(map): one char per 32 px cell: "." ashen dead ground, "c" black flagstones, "x" poison pool,
// "l" lava. Pools are left empty: drkPoolStamps(map) puts animated drk_ooze / drk_lava under them.
// value noise that repeats every 32 px (cell = 32 / k), for seamless animated tiles
function dTileNoise(x, y, cell, s) {
  const P = 32 / cell, fx0 = (((x % 32) + 32) % 32) / cell, fy0 = (((y % 32) + 32) % 32) / cell
  const xi = Math.floor(fx0), yi = Math.floor(fy0), fx = fx0 - xi, fy = fy0 - yi
  const u = fx * fx * (3 - 2 * fx), w = fy * fy * (3 - 2 * fy), H = (i, j) => dHash(((i % P) + P) % P, ((j % P) + P) % P, s)
  const a = H(xi, yi), b = H(xi + 1, yi), c = H(xi, yi + 1), d = H(xi + 1, yi + 1)
  return a + (b - a) * u + (c - a) * w + (a - b - c + d) * u * w
}
function drkGround(map, { x: ox = 0, y: oy = 0, seed = 0 } = {}) {
  const rows = map.length, cols = map[0].length
  const cell = (cx, cy) => map[Math.max(0, Math.min(rows - 1, cy))][Math.max(0, Math.min(cols - 1, cx))]
  const mat = (x, y) => {
    const dx = Math.round((dNoise(x / 6, y / 6, seed + 1) - 0.5) * 10), dy = Math.round((dNoise(x / 6, y / 6, seed + 2) - 0.5) * 10)
    const m = cell(Math.floor((x + dx) / DT), Math.floor((y + dy) / DT))
    return m === " " ? "." : m
  }
  return (c) => {
    const W = cols * DT, H = rows * DT, M = []
    for (let y = -3; y < H + 3; y++) { const r = []; for (let x = -3; x < W + 3; x++) r.push(mat(x, y)); M.push(r) }
    const at = (x, y) => M[Math.max(0, Math.min(H + 5, y + 3))][Math.max(0, Math.min(W + 5, x + 3))]
    const pool = (t) => t === "x" || t === "l"
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const m = at(x, y), h = dHash(x, y, seed), k = (col) => c.px(ox + x, oy + y, col)
      if (m === ".") {
        const below = at(x, y + 1), below2 = at(x, y + 2)
        if (pool(below)) { k(below === "l" ? "π" : "ζ"); continue }                      // bank edge
        if (pool(below2)) { k("θ"); continue }
        if (at(x - 1, y) === "l" || at(x + 1, y) === "l") { k("ρ"); continue }          // scorched rim
        if (at(x - 1, y) === "x" || at(x + 1, y) === "x") { k("μ"); continue }
        if (below === "c") { k("ζ"); continue }
        const patch = dNoise(x / 16, y / 16, seed + 3) * 0.7 + dNoise(x / 5, y / 5, seed + 4) * 0.3
        let col = patch > 0.7 ? "θ" : patch < 0.3 ? "ζ" : "η"
        if (patch > 0.65 && patch <= 0.7 && (x + y) % 2) col = "θ"
        const crack = Math.abs(dNoise(x / 9, y / 9, seed + 5) - 0.5)
        if (crack < 0.016) col = "ζ"; else if (crack < 0.024 && col !== "ζ" && dNoise(x / 9, (y - 1) / 9, seed + 5) > 0.5) col = "θ"   // cracks with a lit lip
        const tuft = dNoise(x / 7, y / 7, seed + 6)
        if (tuft > 0.72 && dHash(x, y + 1, seed) < 0.06) col = "λ"                       // dead grass tufts
        else if (tuft > 0.72 && h < 0.06) col = "κ"
        if (dHash(x >> 1, y >> 1, seed + 8) > 0.9975) col = "Ω"                           // bone shards
        k(col)
      } else if (m === "c") {
        if (at(x, y - 1) !== "c" || at(x, y - 2) !== "c") { k("α"); continue }
        const row = Math.floor(y / 8), u = (x + (row % 2) * 6) % 12, v = y % 8
        const sid = Math.floor((x + (row % 2) * 6) / 12), tone = dHash(sid, row, seed + 7)
        if (u === 0 || v === 0) k("α")
        else if (v === 1) k(tone > 0.5 ? "ε" : "δ")
        else if (u === 1) k("δ")
        else if (u === 11 || v === 7) k("β")
        else if (tone > 0.8 && Math.abs((u - 2) - (v - 1) * 1.4) < 0.7) k("α")             // a cracked slab
        else if (tone < 0.12 && dHash(x, y, 9) < 0.5) k("μ")                              // moss in old slabs
        else k(tone < 0.35 ? "β" : "γ")
      } else if (pool(m)) {
        const lava = m === "l"
        if (!pool(at(x, y - 1)) || !pool(at(x, y - 2))) { k(lava ? "α" : "ζ"); continue }   // the bank's shadow / crust
        if (!pool(at(x, y + 1)) || !pool(at(x - 1, y)) || !pool(at(x + 1, y))) k(lava ? "υ" : "ξ")   // glowing rim
        else if (!pool(at(x, y - 3))) k(lava ? "ρ" : "μ")
      }
    }
  }
}
function drkGroundStamp(name, map, opts = {}) {
  sprite(name, { w: map[0].length * DT, h: map.length * DT }, drkGround(map, opts))
  return stamp(name, opts.x || 0, opts.y || 0)
}
function drkPoolStamps(map) {
  const out = []
  map.forEach((row, y) => [...row].forEach((_, x) => {
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const t = map[y + j] && map[y + j][x + i]; if (t === "x" || t === "l") { out.push(stamp(t === "x" ? "drk_ooze" : "drk_lava", x * DT, y * DT)); return } }
  }))
  return out
}
sprite("drk_ground_0", { w: DT, h: DT }, drkGround(["..."], { x: -DT }))
sprite("drk_ground_1", { w: DT, h: DT }, drkGround(["..."], { x: -DT, seed: 21 }))
sprite("drk_flagstone", { w: DT, h: DT }, drkGround(["ccc", "ccc", "ccc"], { x: -DT, y: -DT }))
anim("drk_ooze", { w: DT, h: DT, frames: 8, fps: 8 }, (c) => {           // poison pool, tiles seamlessly
  c.rect(0, 0, DT, DT, "μ")
  for (let y = 0; y < DT; y++) for (let x = 0; x < DT; x++) {                    // periodic swirl, so tiles join
    const n = (dTileNoise(x + c.frame * 4, y, 8, 4) + dTileNoise(x, y + 32 - c.frame * 4, 8, 5)) / 2   // two layers drifting
    if (n > 0.62) c.px(x, y, (n > 0.7 && (x + y) % 2) ? "ξ" : "ν"); else if (n < 0.3) c.px(x, y, "ζ")
  }
  for (const [x, y, p] of [[6, 8, 0], [21, 5, 3], [13, 19, 5], [26, 24, 2], [4, 26, 6]]) {   // bubbles rise and pop
    const t = (c.frame + p) % 8
    if (t < 4) c.circ(x, y, t < 2 ? 1 : 2, "ξ"), t >= 2 && c.px(x - 1, y - 1, "ο")
    else if (t === 4) { c.px(x - 2, y, "ξ"); c.px(x + 2, y, "ξ"); c.px(x, y - 2, "ξ") }
  }
}, glow("ξο", { r: 4, strength: 0.35 }))
anim("drk_lava", { w: DT, h: DT, frames: 8, fps: 8 }, (c) => {           // lava, tiles seamlessly
  c.rect(0, 0, DT, DT, "σ")
  const t = c.frame / 8
  for (let y = 0; y < DT; y++) for (let x = 0; x < DT; x++) {
    const n = (Math.sin((x + t * 32) * Math.PI / 16 + Math.sin(y * Math.PI / 8) * 1.5) + Math.sin((y - t * 32) * Math.PI / 16 + Math.cos(x * Math.PI / 16) * 2)) / 2
    if (n > 0.55) c.px(x, y, "υ"); else if (n > 0.2) c.px(x, y, "τ"); else if (n < -0.6) c.px(x, y, "ρ")
  }
}, glow("υτ", { r: 6, strength: 0.4 }))

// ---------- building parts ----------
function drkStones(c, x, y, w, h, { lit = true } = {}) {   // stone wall block, lit left edge
  c.rect(x, y, w, h, "γ")
  for (let row = 0, yy = y; yy < y + h; row++, yy += 6) {
    c.hline(x, Math.min(yy + 5, y + h - 1), w, "β")
    for (let xx = x + (row % 2) * 5; xx < x + w; xx += 10) { c.vline(xx, yy, Math.min(5, y + h - yy), "β"); if (dHash(xx, yy, 2) > 0.55) c.hline(xx + 1, yy, Math.min(8, x + w - xx - 1), "δ") }
  }
  if (lit) { c.vline(x, y, h, "δ"); c.vline(x + 1, y, h, "δ") }
  c.vline(x + w - 1, y, h, "β"); c.vline(x + w - 2, y, h, "β")
}
function drkLancet(c, x, y, w, h, [dark, mid, lit, hot] = ["φ", "χ", "ψ", "ω"]) {   // pointed gothic window, glowing
  const cx = x + (w - 1) / 2, r = Math.floor(w / 2)
  c.rect(x - 1, y + r - 1, w + 2, h - r + 2, "α"); c.poly([x - 1, y + r, Math.round(cx), y - 2, x + w, y + r], "α")
  c.rect(x, y + r, w, h - r, mid); c.poly([x, y + r, Math.round(cx), y, x + w - 1, y + r], mid)
  c.rect(x, y + h - 3, w, 3, dark); c.vline(x, y + r, h - r, lit)
  if (w >= 5) { c.vline(Math.round(cx), y + 1, h - 1, "α"); c.hline(x, y + Math.round(h * 0.55), w, "α") }
  c.px(Math.round(cx) - 1, y + r, hot); c.px(x + 1, y + r + 1, hot)
}
function drkSpireRoof(c, cx, top, bot, half) {            // tall slate cone seen from the front, with crockets and finial
  c.poly([cx, top, cx + half, bot, cx - half, bot], "β")
  c.poly([cx, top, cx - half, bot, cx - Math.round(half * 0.15), bot], "γ")   // lit left face
  for (let y = top + 6; y < bot; y += 5) { const hw = Math.round(half * (y - top) / (bot - top)); c.hline(cx - hw, y, hw * 2, "α"); for (let x = cx - hw + ((y / 5) % 2) * 2; x < cx; x += 4) c.px(x, y + 1, "δ") }
  c.line(cx, top, cx - half, bot, "δ")
  for (let y = top + 10; y < bot - 4; y += 9) { const hw = Math.round(half * (y - top) / (bot - top)); c.px(cx - hw - 1, y, "δ"); c.px(cx - hw - 2, y - 1, "δ"); c.px(cx + hw + 1, y, "β"); c.px(cx + hw + 2, y - 1, "β") }   // crockets (spikes)
  c.vline(cx, top - 9, 10, "β"); c.px(cx - 1, top - 9, "δ"); c.hline(cx - 2, top - 6, 5, "β")
  c.circ(cx, top - 3, 1, "ψ"); c.px(cx, top - 3, "ω")                        // glowing orb on the finial
}
function drkPinnacle(c, cx, top, bot) { c.poly([cx, top, cx + 3, bot, cx - 3, bot], "β"); c.line(cx, top, cx - 3, bot, "δ"); c.px(cx, top - 1, "β"); c.px(cx, top - 2, "β") }

// ---------- buildings ----------
sprite("drk_spire", { w: 48, h: 160, outline: "α" }, (c) => {           // a lone spire tower; base at y 159
  drkSpireRoof(c, 24, 12, 74, 19)
  drkPinnacle(c, 4, 58, 76); drkPinnacle(c, 44, 58, 76)
  c.rect(3, 74, 42, 4, "δ"); c.hline(3, 74, 42, "ε"); c.hline(3, 77, 42, "α")   // cornice
  drkStones(c, 6, 78, 36, 82)
  c.rect(2, 120, 5, 40, "γ"); c.vline(2, 120, 40, "δ"); c.poly([2, 120, 7, 112, 7, 120], "γ")   // buttresses
  c.rect(41, 120, 5, 40, "β"); c.poly([41, 112, 46, 120, 41, 120], "β")
  drkLancet(c, 18, 86, 12, 34)
  drkLancet(c, 20, 130, 8, 16, ["π", "ρ", "σ", "τ"])
  c.rect(4, 154, 40, 6, "δ"); c.hline(4, 154, 40, "ε"); c.hline(4, 159, 40, "β")
  c.vline(14, 44, 6, "ψ"); c.vline(15, 44, 6, "χ")                           // a slit window in the spire
})
sprite("drk_cathedral", { w: 144, h: 176, outline: "α" }, (c) => {       // base at y 175; door at x 58..86
  // side wings: steep gables over walls with blood-red windows
  for (const [x, lit] of [[0, true], [96, false]]) {
    c.poly([x + 24, 70, x + 48, 108, x, 108], "β"); c.poly([x + 24, 70, x, 108, x + 20, 108], lit ? "γ" : "β")
    for (let y = 76; y < 108; y += 5) { const hw = Math.round(24 * (y - 70) / 38); c.hline(x + 24 - hw, y, hw * 2, "α") }
    c.line(x + 24, 70, x, 108, "δ"); drkPinnacle(c, x + 24, 60, 72)
    drkStones(c, x + 2, 108, 44, 68, { lit })
    drkLancet(c, x + 10, 118, 8, 30, ["π", "ρ", "σ", "τ"]); drkLancet(c, x + 30, 118, 8, 30, ["π", "ρ", "σ", "τ"])
    c.rect(x + 2, 168, 44, 8, "δ"); c.hline(x + 2, 168, 44, "ε")
  }
  drkPinnacle(c, 4, 92, 110); drkPinnacle(c, 140, 92, 110)
  // central tower and its great spire
  drkSpireRoof(c, 72, 12, 86, 26)
  drkPinnacle(c, 46, 66, 90); drkPinnacle(c, 98, 66, 90)
  c.rect(44, 86, 56, 4, "δ"); c.hline(44, 86, 56, "ε"); c.hline(44, 89, 56, "α")
  drkStones(c, 46, 90, 52, 86)
  c.circ(72, 108, 13, "α"); c.circ(72, 108, 11, "ρ"); c.circ(72, 108, 7, "σ"); c.circ(72, 108, 3, "υ")   // rose window
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; c.line(72, 108, Math.round(72 + Math.cos(a) * 11), Math.round(108 + Math.sin(a) * 11), "α") }
  c.circ(72, 108, 3, "τ"); c.px(71, 107, "υ")
  // great door: pointed arch, studded, a red glow under it
  c.poly([56, 140, 72, 124, 88, 140], "δ"); c.rect(56, 140, 32, 36, "δ")
  c.poly([59, 141, 72, 128, 85, 141], "1"); c.rect(59, 141, 26, 35, "1")
  c.vline(72, 129, 47, "α"); for (const x of [64, 80]) c.vline(x, 136, 40, "2")
  for (let y = 146; y < 172; y += 8) for (const x of [61, 68, 76, 83]) c.px(x, y, "ε")
  c.hline(59, 175, 26, "σ"); c.hline(60, 174, 24, "ρ")
  c.px(70, 156, "δ"); c.px(74, 156, "δ")                                      // ring handles
  // gargoyles perched on the cornice
  for (const [x, f] of [[40, 1], [104, -1]]) { c.rect(x - 3, 82, 7, 4, "δ"); c.px(x + 3 * f, 81, "δ"); c.px(x + 4 * f, 80, "δ"); c.px(x - 3 * f, 80, "δ"); c.px(x + 2 * f, 83, "σ") }
})
// drkHouse(c, W, opts): a crooked town house W wide, 104 tall, steep front gable, jutting upper floor
function drkHouse(c, W, { glow: g = ["μ", "ν", "ξ", "ο"], lean = 3 } = {}) {
  const cx = Math.round(W / 2) + lean, H = 104
  c.poly([cx, 0, W, 50, 0, 50], "β"); c.poly([cx, 0, 0, 50, cx - 6, 50], "γ")
  for (let y = 6; y < 50; y += 5) { const f = y / 50; c.hline(Math.round(cx - (cx) * f), y, Math.round(W * f), "α"); for (let x = Math.round(cx - cx * f) + (y % 2) * 2; x < cx; x += 4) c.px(x, y + 1, "δ") }
  c.line(cx, 0, 0, 50, "δ"); c.px(cx, -0, "β")
  c.circ(cx, 30, 5, "α"); c.circ(cx, 30, 4, g[1]); c.vline(cx, 26, 9, "α"); c.hline(cx - 4, 30, 9, "α"); c.px(cx - 2, 28, g[3])   // round attic window
  c.rect(-1, 50, W + 2, 3, "α"); c.hline(0, 50, W, "δ")                        // eave
  // jutting upper floor: dark timber with sickly plaster
  c.rect(0, 53, W, 22, "θ"); for (let x = 0; x < W; x += 3) if (dHash(x, 5) > 0.6) c.vline(x, 56, 3, "η")
  for (const x of [0, Math.round(W / 2) - 1, W - 3]) c.rect(x, 53, 3, 22, "1")
  c.line(3, 74, Math.round(W / 2) - 2, 54, "1", 2); c.line(W - 4, 74, Math.round(W / 2) + 2, 54, "1", 2)
  c.rect(0, 75, W, 3, "1"); c.hline(0, 75, W, "2")
  const win = (x, y, w, h) => { c.rect(x - 1, y - 1, w + 2, h + 2, "1"); c.rect(x, y, w, h, g[1]); c.rect(x, y + h - 2, w, 2, g[0]); c.vline(x + Math.floor(w / 2), y, h, "1"); c.hline(x, y + Math.floor(h / 2), w, "1"); c.px(x + 1, y + 1, g[3]); c.px(x, y, g[2]) }
  win(8, 58, 8, 10); win(W - 16, 58, 8, 10)
  // ground floor, a little narrower
  drkStones(c, 3, 78, W - 6, 26)
  c.rect(3, 78, W - 6, 2, "α")
  const dx = Math.round(W / 2) - 6
  c.poly([dx - 1, 86, dx + 6, 80, dx + 13, 86], "α"); c.rect(dx - 1, 86, 14, 18, "α"); c.rect(dx + 1, 86, 10, 18, "1"); c.poly([dx + 1, 86, dx + 6, 82, dx + 11, 86], "1")
  c.vline(dx + 6, 83, 21, "α"); c.px(dx + 9, 95, "Θ")
  win(6, 86, 6, 8)
  if (W > 56) win(W - 13, 86, 6, 8)
}
sprite("drk_house", { w: 64, h: 104, outline: "α" }, (c) => drkHouse(c, 64))
sprite("drk_house_purple", { w: 56, h: 104, outline: "α" }, (c) => drkHouse(c, 56, { glow: ["φ", "χ", "ψ", "ω"], lean: -3 }))
sprite("drk_house_red", { w: 64, h: 104, outline: "α" }, (c) => drkHouse(c, 64, { glow: ["π", "ρ", "τ", "υ"], lean: 2 }))

// ---------- nature ----------
sprite("drk_deadtree", { w: 56, h: 72, outline: "α" }, (c) => {           // base at (28, 71)
  const branch = (x, y, a, len, wd, d) => {
    const x2 = Math.round(x + Math.cos(a) * len), y2 = Math.round(y + Math.sin(a) * len)
    c.line(Math.round(x), Math.round(y), x2, y2, "η", wd); if (wd > 1) c.line(Math.round(x) - 1, Math.round(y), x2 - 1, y2, "θ", 1)
    if (d > 0) { branch(x2, y2, a - 0.45 - dHash(d, x2) * 0.3, len * 0.68, Math.max(1, wd - 1), d - 1); branch(x2, y2, a + 0.4 + dHash(x2, d) * 0.3, len * 0.62, Math.max(1, wd - 1), d - 1) }
    else c.px(x2, y2 - 1, "η")
  }
  c.poly([22, 71, 26, 40, 31, 40, 35, 71], "η"); c.vline(25, 44, 27, "ι"); c.vline(26, 42, 29, "θ"); c.vline(32, 42, 29, "ζ")
  c.poly([17, 71, 23, 64, 24, 71], "η"); c.poly([40, 71, 33, 64, 33, 71], "ζ")
  branch(28, 42, -1.75, 14, 4, 3); branch(27, 48, -2.6, 13, 3, 2); branch(30, 46, -0.5, 13, 3, 2)
  c.ellipse(28, 58, 2, 3, "ζ"); c.px(27, 57, "α")                              // a hollow
})
sprite("drk_bush", { w: 24, h: 16, outline: "α" }, (c) => {               // thorny dead bramble
  for (let i = 0; i < 14; i++) { const a = -0.3 - dHash(i, 2) * 2.5, l = 6 + dHash(i, 3) * 7; c.line(12, 15, Math.round(12 + Math.cos(a) * l), Math.round(15 + Math.sin(a) * l), i % 3 ? "κ" : "θ") }
  c.px(7, 7, "σ"); c.px(16, 6, "σ"); c.px(12, 4, "σ")                         // blood berries
})

// ---------- props ----------
sprite("drk_grave", { w: 16, h: 22, outline: "α" }, (c) => {
  c.rect(1, 6, 14, 14, "γ"); c.ellipse(8, 6, 7, 5, "γ"); c.vline(1, 4, 16, "δ"); c.hline(3, 2, 8, "ε"); c.vline(14, 5, 15, "β")
  c.vline(8, 6, 8, "β"); c.hline(5, 8, 7, "β"); c.px(3, 15, "μ"); c.px(4, 16, "μ")
  c.rect(0, 19, 16, 3, "θ"); c.hline(0, 19, 16, "ι")
})
sprite("drk_grave_cross", { w: 14, h: 24, outline: "α" }, (c) => {
  c.rect(5, 2, 4, 20, "γ"); c.rect(1, 6, 12, 4, "γ"); c.vline(5, 2, 20, "δ"); c.hline(1, 6, 12, "δ"); c.vline(8, 2, 20, "β")
  c.rect(0, 21, 14, 3, "θ"); c.hline(0, 21, 14, "ι"); c.px(3, 21, "Ω")
})
sprite("drk_fence", { w: DT, h: 26, outline: "α" }, (c) => {               // spiked iron fence, tiles left to right
  c.rect(0, 8, DT, 2, "β"); c.hline(0, 8, DT, "δ"); c.rect(0, 20, DT, 2, "β"); c.hline(0, 20, DT, "δ")
  for (let x = 2; x < DT; x += 5) { c.vline(x, 4, 21, "β"); c.vline(x, 5, 19, "γ"); c.poly([x - 1, 5, x, 1, x + 1, 5], "δ") }
  c.rect(0, 2, 3, 24, "γ"); c.vline(0, 2, 24, "δ"); c.rect(-1, 0, 5, 3, "δ"); c.px(1, -0, "ε")   // post
})
anim("drk_brazier", { w: 16, h: 34, frames: 8, fps: 8 }, (c) => {        // purple fire; base at y 33
  c.vline(7, 16, 17, "β"); c.vline(8, 16, 17, "γ"); c.line(3, 33, 7, 28, "β"); c.line(12, 33, 8, 28, "β")
  c.poly([1, 12, 14, 12, 11, 18, 4, 18], "γ"); c.hline(1, 12, 14, "δ"); c.hline(4, 18, 8, "α")
  const k = c.phase * Math.PI * 2
  for (const [x, h0, i] of [[4, 6, 0], [7, 10, 1], [10, 7, 2]]) {
    const h = Math.round(h0 + 2 * Math.sin(k + i * 2)), tip = x + Math.round(Math.sin(k * 2 + i))
    c.poly([x - 3, 12, tip, 12 - h, x + 3, 12], "χ"); c.poly([x - 1, 12, tip, 12 - Math.round(h * 0.6), x + 1, 12], "ψ")
  }
  c.hline(4, 11, 7, "ω"); c.px(5 + (c.frame % 6), 2 - (c.frame % 3), "ψ")
}, glow("χψω", { r: 10, strength: 0.5 }))
anim("drk_cauldron", { w: 30, h: 28, frames: 8, fps: 8 }, (c) => {       // bubbling poison over embers
  const k = c.phase * Math.PI * 2
  c.ellipse(15, 26, 10, 2, "π"); for (let i = 0; i < 4; i++) c.px(8 + i * 4 + (c.frame + i) % 2, 25 - ((c.frame + i) % 3 ? 0 : 1), i % 2 ? "τ" : "υ")
  c.ellipse(15, 16, 13, 9, "α"); c.ellipse(15, 16, 12, 8, "β"); c.ellipse(11, 13, 5, 3, "γ"); c.px(8, 12, "δ")
  c.line(4, 22, 2, 26, "α"); c.line(26, 22, 28, 26, "α")
  c.ellipse(15, 9, 12, 3, "γ"); c.ellipse(15, 9, 10, 2, "ν"); c.hline(8, 9, 6, "ξ")
  for (const [x, p] of [[10, 0], [16, 3], [20, 5]]) { const t = (c.frame + p) % 8; if (t < 5) c.circ(x, 8 - Math.floor(t / 2), t < 3 ? 1 : 2, "ξ"); if (t === 2) c.px(x, 6, "ο") }
  c.px(15 + Math.round(Math.sin(k) * 2), 3 - (c.frame % 4), "ν"); c.px(12 - Math.round(Math.sin(k) * 2), 1 - (c.frame % 3), "μ")   // fumes
}, glow("ξουτ", { r: 7, strength: 0.4 }))
sprite("drk_skullpike", { w: 12, h: 36, outline: "α" }, (c) => {          // base at y 35
  c.rect(5, 10, 2, 26, "2"); c.vline(5, 10, 26, "3")
  c.ellipse(6, 5, 5, 5, "Ω"); c.rect(3, 8, 7, 3, "Ω"); c.vline(10, 4, 5, "Θ"); c.hline(3, 10, 7, "Θ")
  c.rect(3, 5, 2, 2, "α"); c.rect(7, 5, 2, 2, "α"); c.px(6, 8, "α"); c.px(4, 11, "α"); c.px(6, 11, "α"); c.px(8, 11, "α")
  c.px(3, 6, "σ"); c.px(8, 6, "σ")                                            // red glints in the sockets
})
sprite("drk_bones", { w: 18, h: 10, outline: "α" }, (c) => {
  c.line(1, 8, 13, 4, "Ω"); c.px(0, 8, "Ω"); c.px(1, 9, "Ω"); c.px(14, 3, "Ω"); c.px(14, 5, "Ω")
  c.line(4, 3, 12, 8, "Θ"); c.ellipse(14, 6, 3, 3, "Ω"); c.px(13, 6, "α"); c.px(15, 6, "α"); c.hline(12, 9, 5, "Θ")
})
sprite("drk_crystal", { w: 16, h: 24, outline: "α" }, (c) => {           // glowing shard cluster
  c.poly([6, 0, 10, 8, 9, 22, 3, 22, 2, 8], "χ"); c.poly([6, 0, 2, 8, 3, 22, 5, 22, 6, 6], "ψ"); c.vline(6, 3, 6, "ω")
  c.poly([12, 8, 15, 14, 14, 22, 9, 22, 10, 13], "φ"); c.poly([12, 8, 10, 13, 9, 22, 11, 22, 12, 12], "χ")
  c.poly([2, 14, 4, 22, 0, 22], "φ"); c.hline(0, 23, 16, "β")
}, glow("ψω", { r: 7, strength: 0.45 }))
anim("drk_banner", { w: 18, h: 44, frames: 8, fps: 8 }, (c) => {          // tattered red banner with an eye
  c.vline(2, 0, 44, "β"); c.vline(3, 0, 44, "γ"); c.px(2, 0, "δ"); c.hline(1, 3, 15, "β")
  const sway = Math.round(Math.sin(c.phase * Math.PI * 2) * 1)
  c.poly([4, 4, 16, 4, 16 + sway, 30, 13 + sway, 26, 10 + sway, 32, 7 + sway, 27, 4, 30], "ρ")
  c.vline(4, 4, 26, "σ"); c.hline(4, 4, 12, "σ"); c.vline(15 + sway, 6, 20, "π")
  c.ellipse(10, 14, 4, 2, "υ"); c.circ(10, 14, 1, "α"); c.px(9, 13, "υ")       // the eye
  c.px(10, 18, "υ"); c.px(10, 19, "τ")
})
sprite("drk_gargoyle", { w: 26, h: 40, outline: "α" }, (c) => {          // a statue on a pedestal; base at y 39
  c.rect(3, 26, 20, 14, "γ"); c.vline(3, 26, 14, "δ"); c.vline(22, 26, 14, "β"); c.rect(1, 24, 24, 3, "δ"); c.hline(1, 24, 24, "ε")
  c.poly([2, 6, 8, 12, 8, 22, 1, 16], "β"); c.poly([24, 6, 18, 12, 18, 22, 25, 16], "β")   // wings
  c.line(2, 6, 1, 16, "δ")
  c.ellipse(13, 17, 6, 7, "γ"); c.ellipse(11, 15, 3, 4, "δ")
  c.ellipse(13, 8, 4, 4, "γ"); c.px(10, 4, "δ"); c.px(9, 3, "δ"); c.px(16, 4, "γ"); c.px(17, 3, "γ")   // head and horns
  c.px(11, 8, "σ"); c.px(15, 8, "σ"); c.hline(11, 11, 5, "β"); c.px(12, 12, "ε"); c.px(14, 12, "ε")
  c.rect(8, 21, 3, 3, "γ"); c.rect(15, 21, 3, 3, "β")
}, glow("σ", { r: 2, strength: 0.4 }))
anim("drk_runes", { w: 72, h: 36, frames: 8, fps: 8 }, (c) => {          // glowing ritual circle on the ground
  const on = (i) => (i + c.frame) % 8 < 4
  c.ellipse(36, 18, 34, 16, "χ", true); c.ellipse(36, 18, 28, 13, "φ", true); c.ellipse(36, 18, 33, 15, "φ", true)
  const pts = [0, 1, 2, 3, 4].map((i) => { const a = -Math.PI / 2 + i * 4 * Math.PI / 5; return [Math.round(36 + Math.cos(a) * 26), Math.round(18 + Math.sin(a) * 12)] })
  for (let i = 0; i < 5; i++) c.line(pts[i][0], pts[i][1], pts[(i + 1) % 5][0], pts[(i + 1) % 5][1], "χ")
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, x = Math.round(36 + Math.cos(a) * 31), y = Math.round(18 + Math.sin(a) * 14.5); c.px(x, y, on(i) ? "ω" : "ψ"); c.px(x + 1, y, on(i) ? "ψ" : "χ") }
  c.circ(36, 18, 2, on(0) ? "ψ" : "χ")
}, glow("ψω", { r: 6, strength: 0.4 }))
anim("drk_lantern", { w: 12, h: 46, frames: 8, fps: 8 }, (c) => {       // crooked post with a green witch-light; base at y 45
  c.rect(5, 10, 2, 36, "β"); c.vline(5, 10, 36, "γ"); c.rect(3, 42, 6, 4, "β")
  c.line(6, 10, 10, 6, "β"); c.vline(10, 6, 3, "β")
  c.rect(7, 9, 7, 9, "α"); c.rect(8, 11, 5, 5, c.frame % 4 === 0 ? "ν" : "ξ"); c.px(9, 12, "ο"); c.poly([7, 9, 10, 6, 13, 9], "γ")
}, glow("ξο", { r: 8, strength: 0.5 }))
sprite("drk_crow", { w: 10, h: 8 }, (c) => {
  c.ellipse(5, 5, 3, 2, "α"); c.circ(8, 3, 1, "α"); c.px(9, 3, "Θ"); c.px(8, 2, "σ"); c.poly([0, 4, 3, 3, 3, 6], "α"); c.px(4, 7, "Θ"); c.px(6, 7, "Θ"); c.px(4, 4, "β")
})

// ---------- city pieces ----------
sprite("drk_wall", { w: DT, h: 56, outline: "α" }, (c) => {        // crenellated wall with iron spikes; tile it left to right
  drkStones(c, 0, 18, DT, 38, { lit: false })
  c.rect(0, 12, DT, 7, "δ"); c.hline(0, 12, DT, "ε"); c.hline(0, 18, DT, "α")
  for (const x of [1, 17]) { c.rect(x, 4, 12, 9, "γ"); c.hline(x, 4, 12, "δ"); c.vline(x, 4, 9, "δ"); c.vline(x + 11, 4, 9, "β"); c.poly([x + 4, 4, x + 6, 0, x + 8, 4], "δ") }   // merlons with spikes
  c.vline(14, 26, 10, "α"); c.vline(15, 26, 10, "φ"); c.px(15, 30, "χ")     // arrow slit with a faint glow
  c.rect(0, 52, DT, 4, "β")
})
sprite("drk_bridge", { w: 80, h: 44, outline: "α" }, (c) => {    // black stone bridge over lava, skulls on the parapet
  c.rect(0, 6, 80, 12, "γ"); for (let x = 1; x < 80; x += 6) for (let y = 8; y < 18; y += 4) c.rect(x + ((y / 4) % 2) * 3, y, 4, 2, "β")
  c.rect(0, 2, 80, 5, "δ"); c.hline(0, 2, 80, "ε"); c.hline(0, 6, 80, "α")
  drkStones(c, 0, 18, 80, 26)
  c.rect(0, 18, 80, 5, "δ"); c.hline(0, 18, 80, "ε"); c.hline(0, 22, 80, "α")
  c.ellipse(40, 44, 26, 16, "π"); c.ellipse(40, 44, 24, 14, "σ"); c.ellipse(40, 44, 22, 12, "τ"); c.hline(16, 43, 48, "υ")
  for (const x of [6, 70]) { c.ellipse(x, 16, 3, 3, "Ω"); c.px(x - 1, 16, "α"); c.px(x + 1, 16, "α"); c.hline(x - 1, 19, 3, "Θ") }
}, glow("τυ", { r: 5, strength: 0.4 }))

// ---------- shadows and mood ----------
const drkShadows = (list) => layer("shadows", { shade: 2 }, (c) => { for (const [x, y, rx, ry = 3] of list) c.ellipse(x, y, rx, ry, "α") })

sheet("drk_tiles", ["drk_ground_*", "drk_flagstone", "drk_ooze", "drk_lava", "drk_spire", "drk_cathedral", "drk_house",
  "drk_house_purple", "drk_house_red", "drk_deadtree", "drk_bush", "drk_grave", "drk_grave_cross", "drk_fence", "drk_brazier",
  "drk_cauldron", "drk_skullpike", "drk_bones", "drk_crystal", "drk_banner", "drk_gargoyle", "drk_runes", "drk_lantern", "drk_crow", "drk_wall", "drk_bridge"], { pad: 2 })
