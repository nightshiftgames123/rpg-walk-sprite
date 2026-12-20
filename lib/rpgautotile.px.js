// rpgautotile.px.js: game-ready terrain tilesets for pxl. Each set joins two terrains (grass and path, sand
// and water...) with 16 corner tiles plus 4 plain fill tiles, so a map editor (Tiled, Godot, Unity, LDtk)
// can paint the borders for you. Include rpgvillage, rpgbiomes and rpgdark first: the colors are theirs.
//
// rpgAutotile(name, a, b, { frames, fps, seed }) makes sprites name__f<frame>_<i> and a sheet called name:
//   tile i (0-15) has terrain b in the corners whose bits are set: 1 top-left, 2 top-right, 4 bottom-left,
//   8 bottom-right (0 = all a, 15 = all b); tiles 16 and 17 are more all-a fills, 18 and 19 more all-b fills.
//   The sheet is 5 rows of 4 tiles; an animated set puts frame k at columns 4k to 4k+3.
// Every texture repeats every 32 px and borders always cross a tile edge at its middle, so any two tiles
// whose shared corners match join without a seam.

const AT = 32
const atMod = (v, m) => ((v % m) + m) % m
// value noise that wraps every 32 px: `cells` lattice cells per tile (1, 2, 4, 8 or 16)
function atNoise(x, y, cells, s) {
  const sz = AT / cells, gx = x / sz, gy = y / sz, xi = Math.floor(gx), yi = Math.floor(gy), fx = gx - xi, fy = gy - yi
  const u = fx * fx * (3 - 2 * fx), w = fy * fy * (3 - 2 * fy), h = (i, j) => vHash(atMod(i, cells), atMod(j, cells), s)
  const a = h(xi, yi), b = h(xi + 1, yi), c = h(xi, yi + 1), d = h(xi + 1, yi + 1)
  return a + (b - a) * u + (c - a) * w + (a - b - c + d) * u * w
}
const atHash = (x, y, s) => vHash(atMod(x, AT), atMod(y, AT), s)

// Terrains: h is height (higher ground casts a lip onto lower ground), paint(x, y, N, H, f) gives a key from
// N(cells, seed) noise, H(seed) per-pixel hash and frame f; lip is the 1-2 px front edge of higher ground,
// shade colors lower ground under that edge, rim (water, lava) is a 1 px glow or foam line along the shore.
const AT_TERRAINS = {
  grass: { h: 2, lip: [";", ":"], paint: (x, y, N, H) => {
    const n = N(2, 3) * 0.45 + N(4, 7) * 0.35 + N(8, 5) * 0.2
    let k = n > 0.66 ? "+" : n < 0.32 ? ":" : "="
    if (n > 0.62 && n <= 0.66 && (x + y) % 2) k = "+"; if (n >= 0.32 && n < 0.36 && (x + y) % 2) k = ":"
    if (H(9) > 0.992) k = "*"
    return k } },
  path: { h: 1, lip: ["<", "<"], shade: "<", paint: (x, y, N, H) => {
    const t = N(2, 4) * 0.6 + N(8, 8) * 0.4, h = H(4)
    if (h < 0.05) return "<"; if (h > 0.97) return "'"
    return t > 0.64 ? "^" : t > 0.6 && (x + y) % 2 ? "^" : ">" } },
  cobble: { h: 1, lip: ["(", "("], shade: "(", paint: (x, y) => {
    const row = Math.floor(atMod(y, AT) / 8), off = (row % 2) * 4, u = atMod(x + off, 8), v = atMod(y, 8)
    const tone = vHash(Math.floor(atMod(x + off, AT) / 8), row, 7)
    if (u === 0 || v === 0) return "("
    if (v === 1) return "]"
    if (u === 7 || v === 7) return "("
    return tone > 0.5 ? "[" : ")" } },
  water: { h: 0, rim: "/", shade: "{", paint: (x, y, N, H, f) => {
    let k = N(2, 11) * 0.6 + N(8, 12) * 0.4 < 0.3 ? "{" : "}"
    for (const [x0, y0, len] of [[3, 5, 5], [18, 9, 4], [9, 16, 6], [24, 22, 5], [4, 26, 4], [14, 29, 3]]) {
      const sx = atMod(x - x0 - f * 4, AT)
      if (atMod(y, AT) === y0 && sx < len) k = "|"
      if (atMod(y, AT) === y0 - 1 && sx === 1 && f % 4 === 0) k = "/"
    }
    return k } },
  sand: { h: 1, lip: ["ל", "כ"], shade: "כ", paint: (x, y, N, H) => {
    const r = atMod(y + Math.round(N(2, 4) * 6) + Math.round(Math.sin(x * Math.PI / 16) * 2), 8)
    if (H(6) > 0.99) return "ל"
    return r === 0 ? "י" : r === 1 ? "כ" : "ט" } },
  snow: { h: 2, lip: ["ד", "ג"], paint: (x, y, N, H) => {
    const n = N(4, 3) * 0.7 + N(8, 5) * 0.3
    let k = n > 0.66 ? "ה" : n < 0.32 ? "ף" : "א"
    if (n >= 0.62 && n <= 0.66 && (x + y) % 2) k = "ה"; if (n >= 0.32 && n < 0.36 && (x + y) % 2) k = "ף"
    if (H(8) > 0.996) k = "ג"
    return k } },
  ice: { h: 0, rim: "ז", shade: "ח", paint: (x, y, N) => {
    const d = atMod(x + y * 2 + Math.round(N(4, 2) * 6), 16)
    if (N(8, 9) > 0.78 && (x + y) % 2) return "ח"
    return d < 2 ? "ז" : "ו" } },
  ash: { h: 2, lip: ["ζ", "ζ"], paint: (x, y, N, H) => {
    const p = N(2, 3) * 0.6 + N(8, 4) * 0.4
    let k = p > 0.68 ? "θ" : p < 0.3 ? "ζ" : "η"
    if (p > 0.64 && p <= 0.68 && (x + y) % 2) k = "θ"
    const h = H(2)
    if (h > 0.994) k = "λ"; else if (h < 0.004) k = "κ"; else if (H(8) > 0.997) k = "Ω"
    return k } },
  flagstone: { h: 1, lip: ["α", "α"], shade: "α", paint: (x, y) => {
    const row = Math.floor(atMod(y, AT) / 8), off = (row % 2) * 8, u = atMod(x + off, 16), v = atMod(y, 8)
    const tone = vHash(Math.floor(atMod(x + off, AT) / 16), row, 7)
    if (u === 0 || v === 0) return "α"
    if (v === 1) return tone > 0.5 ? "ε" : "δ"
    if (u === 1) return "δ"
    if (u === 15 || v === 7) return "β"
    return tone < 0.35 ? "β" : "γ" } },
  lava: { h: 0, rim: "υ", shade: "α", paint: (x, y, N, H, f) => {
    const n = atNoise(x - f * 4, y, 4, 21) * 0.6 + atNoise(x - f * 4, y + f * 4, 8, 22) * 0.4
    return n > 0.64 ? "υ" : n > 0.5 ? "τ" : n > 0.34 ? "σ" : "ρ" } },
  poison: { h: 0, rim: "ξ", shade: "ζ", paint: (x, y, N, H, f) => {
    const n = atNoise(x + f * 4, y, 4, 31) * 0.6 + atNoise(x, y - f * 4, 8, 32) * 0.4
    if (atHash(x, y - f * 4, 33) > 0.985) return "ο"                               // rising bubbles
    return n > 0.7 ? "ξ" : n > 0.45 ? "ν" : "μ" } },
}

// atTile(a, b, i, frame): paints tile i of the a/b set (see the header for i)
function atTile(a, b, i, frame, seed) {
  const A = AT_TERRAINS[a], B = AT_TERRAINS[b]
  const fill = i >= 16 ? (i < 18 ? 0 : 15) : i, variant = i >= 16 ? 1 + (i % 2) : 0
  const corner = (qx, qy) => (fill >> (qy * 2 + qx)) & 1 ? b : a
  const mat = (x, y) => {                                         // which terrain covers pixel (x, y); x, y may leave the tile
    if (x < -8 || x > AT + 7 || y < -8 || y > AT + 7) return null
    const dx = Math.round((atNoise(x, y, 4, seed + 1) * 0.7 + atNoise(x, y, 8, seed + 3) * 0.3 - 0.5) * 13)
    const dy = Math.round((atNoise(x, y, 4, seed + 2) * 0.7 + atNoise(x, y, 8, seed + 4) * 0.3 - 0.5) * 13)
    // blend the four corners across the tile (bilinear) and cut at one half: borders curve round corners and
    // always cross a tile edge where its two corners decide, so neighbours agree
    const u = Math.max(0, Math.min(1, (x + dx) / (AT - 1))), v = Math.max(0, Math.min(1, (y + dy) / (AT - 1)))
    const val = (qx, qy) => (corner(qx, qy) === b ? 1 : 0)
    const t = (val(0, 0) * (1 - u) + val(1, 0) * u) * (1 - v) + (val(0, 1) * (1 - u) + val(1, 1) * u) * v
    if (t === 0.5) return corner(u < 0.5 ? 0 : 1, v < 0.5 ? 0 : 1)
    return t > 0.5 ? b : a
  }
  return (c) => {
    for (let y = 0; y < AT; y++) for (let x = 0; x < AT; x++) {
      // plain fills mix in a second texture away from the edges, so they repeat less but still join
      const w = variant ? Math.max(0, Math.min(1, (Math.min(x, AT - 1 - x, y, AT - 1 - y) - 2) / 4)) : 0
      const N = (cells, s) => { const n0 = atNoise(x, y, cells, seed + s); return w ? n0 * (1 - w) + atNoise(x, y, cells, seed + s + 50 * variant) * w : n0 }
      const H = (s) => atHash(x, y, seed + s + (w > 0.5 ? 50 * variant : 0))
      const m = mat(x, y), T = AT_TERRAINS[m], k = (col) => c.px(x, y, col)
      const h = (t) => AT_TERRAINS[t].h
      const d1 = mat(x, y + 1), d2 = mat(x, y + 2), u1 = mat(x, y - 1), u2 = mat(x, y - 2)
      if (T.lip && d1 && h(d1) < T.h) { k(T.lip[0]); continue }                       // front edge of higher ground
      if (T.lip && d2 && h(d2) < T.h) { k(T.lip[1]); continue }
      if (T.rim && [mat(x - 1, y), mat(x + 1, y), d1, u1].some((n) => n && n !== m)) { k(T.rim); continue }
      if (T.shade && ((u1 && h(u1) > T.h) || (u2 && h(u2) > T.h))) { k(T.shade); continue }
      k(T.paint(x, y, N, H, frame))
    }
  }
}

const AT_SETS = []
function rpgAutotile(name, a, b, { frames = 1, fps = 5, seed = 0 } = {}) {
  if (!AT_TERRAINS[a] || !AT_TERRAINS[b]) throw new Error(`rpgAutotile: terrains are ${Object.keys(AT_TERRAINS).join(", ")}`)
  const order = []
  for (let f = 0; f < frames; f++) for (let i = 0; i < 20; i++) sprite(`${name}__f${f}_${i}`, { w: AT, h: AT }, atTile(a, b, i, f, seed))
  for (let r = 0; r < 5; r++) for (let f = 0; f < frames; f++) for (let q = 0; q < 4; q++) order.push(`${name}__f${f}_${r * 4 + q}`)
  sheet(name, order, { cols: 4 * frames, pad: 0 })
  AT_SETS.push({ name, a, b, frames, fps })
}

// rpgAutotileMap(set, cols, rows, seed): stamps for a sample map painted with a set (put them in a scene)
function rpgAutotileMap(set, cols, rows, seed = 1) {
  const corner = (x, y) => (vNoise(x / 3.2, y / 3.2, seed) > 0.5 ? 1 : 0)
  return Array.from({ length: rows * cols }, (_, j) => {
    const x = j % cols, y = Math.floor(j / cols)
    let i = corner(x, y) + corner(x + 1, y) * 2 + corner(x, y + 1) * 4 + corner(x + 1, y + 1) * 8
    if (i === 0 && vHash(x, y, seed + 5) > 0.6) i = 16 + (vHash(x, y, seed + 6) > 0.5 ? 1 : 0)
    if (i === 15 && vHash(x, y, seed + 5) > 0.6) i = 18 + (vHash(x, y, seed + 6) > 0.5 ? 1 : 0)
    return stamp(`${set}__f0_${i}`, x * AT, y * AT)
  })
}
