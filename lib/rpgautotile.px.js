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

// ---------- walls and cliffs ----------
// rpgWallset(name, style, { seed }) makes the same 20-tile corner layout as rpgAutotile, plus tiles 20-23
// (decorated straight faces), with terrain a = low ground and b = the raised part (wall or plateau).
// Per half tile (left half from the left corners, right half from the right ones):
//   top b and bottom b -> the top of the wall or plateau; top b and bottom a -> a 32 px face;
//   top a and bottom b -> low ground with the top's back edge; both a -> low ground.
// So painting a block of "wall" gives its top, a face along its south side and a thin edge on its north side.
const AT_WALLS = {}
AT_TERRAINS.cave = { h: 1, paint: (x, y, N, H) => {
  const n = N(2, 3) * 0.6 + N(8, 8) * 0.4, h = H(5)
  if (h > 0.985) return "झ"; if (h < 0.012) return "च"
  return n > 0.64 ? "ज" : n < 0.32 ? "च" : "छ" } }

// shared face painter for cliffs: rock strata under an overhanging lip of the top terrain
function atCliffFace(rock, lip) {
  return (x, y, N, H) => {
    const over = 1 + Math.round(N(4, 41) * 3)
    if (y < over) return lip[0]
    if (y === over) return lip[1]
    if (y >= 29) return y === 29 ? rock[0] : "0"
    const s = atMod(y + Math.round(N(4, 42) * 4 + Math.sin(x * Math.PI / 8)), 7)
    if (s === 0) return rock[0]
    if (N(8, 43) > 0.78 && H(44) < 0.5) return rock[0]                              // cracks
    const band = N(2, 45) * 0.6 + N(8, 46) * 0.4
    let k = band > 0.62 ? rock[2] : band < 0.36 ? rock[0] : rock[1]
    if (s === 1 && k !== rock[0]) k = rock[3]                                          // lit top of each ledge
    if (y > 24 && k === rock[2]) k = rock[1]                                           // darker toward the foot
    return k
  }
}
AT_WALLS.cliff_grass = { wobble: 3, low: "grass", high: "grass", side: ";", back: [";", "&"],
  face: atCliffFace(["<", ">", "^", "'"], [":", ";"]),
  deco: [(x, y, k) => (x >= 6 && x <= 9 && y > 3 && y < 26 && (y + x) % 3 ? (y % 4 ? "=" : "+") : k),    // vines
    (x, y, k) => ((x - 16) ** 2 / 36 + (y - 18) ** 2 / 64 < 1 ? (y < 13 ? "<" : "0") : k)] }               // a cave mouth
AT_WALLS.cliff_sand = { wobble: 3, low: "sand", high: "sand", side: "ל", back: ["ל", "כ"],
  face: atCliffFace(["ע", "נ", "מ", "ס"], ["כ", "ל"]),
  deco: [(x, y, k) => (y > 6 && y < 24 && ((x - 9) ** 2 + (y - 15) ** 2 < 9) ? "ע" : k),
    (x, y, k) => ((x - 16) ** 2 / 36 + (y - 18) ** 2 / 64 < 1 ? (y < 13 ? "ע" : "0") : k)] }
AT_WALLS.cliff_snow = { wobble: 3, low: "snow", high: "snow", side: "ג", back: ["ג", "ד"],
  face: atCliffFace(["ד", "ג", "ב", "א"], ["ה", "ב"]),
  deco: [(x, y, k) => ((x === 8 || x === 9 || x === 22) && y > 2 && y < 6 + (x % 7) * 2 ? "ז" : k),        // icicles
    (x, y, k) => ((x - 16) ** 2 / 36 + (y - 18) ** 2 / 64 < 1 ? (y < 13 ? "ד" : "0") : k)] }
AT_WALLS.cliff_cave = { wobble: 3, low: "cave", high: null, side: "क", back: ["ङ", "क"],
  top: (x, y, N) => { const n = N(4, 3) * 0.75 + N(8, 5) * 0.25; return n > 0.66 ? "ग" : n > 0.62 && (x + y) % 2 ? "ग" : "ख" },
  face: atCliffFace(["क", "ख", "ग", "घ"], ["ङ", "क"]),
  deco: [(x, y, k) => (y > 6 && y < 22 && Math.abs(x - 10 - (y % 3)) < 2 ? (y % 2 ? "З" : "з") : k),       // a gold vein
    (x, y, k) => ((x - 16) ** 2 / 36 + (y - 18) ** 2 / 64 < 1 ? (y < 13 ? "क" : "0") : k)] }

AT_WALLS.wall_dungeon = { wobble: 0, side: "β", back: ["β", "α"],
  low: (x, y, N, H, seed) => {
    const u = atMod(x, 16), v = atMod(y, 16), tone = vHash(Math.floor(atMod(x, AT) / 16), Math.floor(atMod(y, AT) / 16), seed + 3)
    if (u === 0 || v === 0) return "П"
    if (H(7) > 0.985) return "П"
    if (v === 1) return tone > 0.5 ? "δ" : "γ"
    if (u === 1) return "γ"
    return tone > 0.75 ? "γ" : "п" },
  top: (x, y, N, H) => (H(3) > 0.97 ? "β" : "α"),
  face: (x, y, N, H) => {
    if (y < 2) return "β"
    if (y >= 30) return "α"
    if (y >= 26) return y === 26 ? "δ" : "β"
    const row = Math.floor((y - 2) / 6), yy = (y - 2) % 6, off = (row % 2) * 8, u = atMod(x + off, 16)
    const t = vHash(Math.floor(atMod(x + off, AT) / 16), row, 9)
    if (yy === 5 || u === 0) return "β"
    if (yy === 0) return t > 0.4 ? "δ" : "γ"
    if (t > 0.9 && yy === 4 && u > 3 && u < 6) return "м"
    return t > 0.8 ? "δ" : t < 0.2 ? "β" : "γ" },
  deco: [(x, y, k) => {                                                            // a torch in a sconce
    if (x >= 14 && x <= 17 && y >= 16 && y <= 18) return y === 16 ? "щ" : "ш"
    if (x >= 15 && x <= 16 && y >= 9 && y < 16) return x === 15 ? "3" : "2"
    if (y >= 4 && y < 9 && Math.abs(x - 15.5) < (y - 3) / 1.6) return y < 6 ? "r" : y < 8 ? "R" : "u"
    return k },
    (x, y, k) => {                                                                   // chains with shackles
      for (const cx of [9, 22]) { if (x === cx && y >= 3 && y < 20) return y % 2 ? "ш" : "щ"; if (Math.abs(x - cx) <= 1 && y >= 20 && y <= 22) return y === 21 && x === cx ? k : "ш" }
      return k }] }
AT_WALLS.wall_tavern = { wobble: 0, side: "1", back: ["1", "0"],
  low: (x, y, N, H) => {
    const r = Math.floor(atMod(y, AT) / 8), yy = atMod(y, 8), j = (r * 13 + 5) % AT, xx = atMod(x, AT)
    if (yy === 0) return "4"; if (yy === 7) return "1"
    if (xx === j) return "1"; if (xx === (j + 1) % AT && yy === 1) return "4"
    if (yy === 3 && atMod(xx - j - 7, AT) < 5) return "2"
    if (yy === 5 && atMod(xx - j - 18, AT) < 3) return "2"
    return "3" },
  top: (x, y, N, H) => (H(3) > 0.97 ? "1" : "0"),
  face: (x, y, N, H) => {
    if (y === 0) return "1"
    if (y <= 3) return y === 1 ? "4" : y === 3 ? "1" : "2"                           // head beam
    const xx = atMod(x, 16)
    if (y < 18) {                                                                      // plaster between posts
      if (xx <= 1) return xx ? "2" : "3"
      if (y === 4) return "d"
      return N(4, 5) > 0.68 ? "Q" : "q" }
    if (y === 18) return "4"; if (y === 19) return "1"
    if (y >= 30) return y === 30 ? "1" : "0"
    const b = atMod(x, 6)                                                              // plank wainscot
    return b === 0 ? "1" : b === 1 ? "4" : "3" },
  deco: [(x, y, k) => {                                                              // a night window
    if (x >= 9 && x <= 22 && y >= 6 && y <= 16) {
      if (x === 9 || x === 22 || y === 6 || y === 16) return "2"
      if (x === 15 || x === 16 || y === 11) return "2"
      return (x + y) % 5 === 0 ? "v" : y < 11 ? "N" : "n" }
    return k },
    (x, y, k) => {                                                                     // a shelf with mugs
      if (y === 13 && x >= 4 && x <= 27) return "4"; if (y === 14 && x >= 4 && x <= 27) return "1"
      for (const cx of [7, 13, 20]) if (x >= cx && x <= cx + 3 && y >= 9 && y <= 12) return x === cx + 3 ? "J" : y === 9 ? "X" : "K"
      return k }] }
AT_WALLS.wall_castle = { wobble: 0, side: "ე", back: ["ე", "0"],
  low: (x, y) => {
    const xx = atMod(x, AT), yy = atMod(y, AT), q = (xx < 16) === (yy < 16)
    if (yy === 0 || xx === 0) return "დ"; if (yy === 16 || xx === 16) return "გ"
    if (q && xx - yy === 5 && xx > 4 && xx < 10) return "ა"
    return q ? "ბ" : "ა" },
  top: (x, y, N, H) => (H(3) > 0.97 ? "ე" : "0"),
  face: (x, y) => {
    if (y < 2) return "ე"
    if (y >= 30) return "0"
    if (y >= 26) return y === 26 ? "ზ" : "ე"
    const row = Math.floor((y - 2) / 8), yy = (y - 2) % 8, off = (row % 2) * 8, u = atMod(x + off, 16)
    if (yy === 0) return "ზ"; if (yy === 7 || u === 0) return "ე"
    if (u === 1 && yy === 1) return "თ"
    return "ვ" },
  deco: [(x, y, k) => {                                                              // a red banner
    if (y === 3 && x >= 7 && x <= 24) return "პ"
    if (x >= 9 && x <= 22 && y >= 4 && y < 22 + (x >= 13 && x <= 18 ? 3 - Math.abs(x - 15.5) : 0)) {
      if (x === 10 || x === 21) return "პ"; if (x === 9) return "ლ"; if (x === 22) return "ი"
      if (y >= 9 && y <= 15 && Math.abs(x - 15.5) < 3) return y === 9 ? "პ" : "ნ"
      return "კ" }
    return k },
    (x, y, k) => {                                                                     // a stained-glass window
      if (x >= 10 && x <= 21 && y >= 4 && y <= 22) {
        const arch = (x - 15.5) ** 2 / 36 + (y - 10) ** 2 / 36 < 1 || y >= 10
        if (!arch) return k
        if (x === 10 || x === 21 || y === 22) return "ე"
        if (x === 15 || x === 16 || y === 14) return "0"
        return y < 14 ? (x < 15 ? "მ" : "ი") : x < 15 ? "ს" : "ჟ" }
      return k }] }

function atWallTile(style, i, seed) {
  const S = AT_WALLS[style]
  const fill = i >= 16 ? (i < 18 ? 0 : i < 20 ? 15 : 3) : i, variant = i >= 16 && i < 20 ? 1 + (i % 2) : 0
  const deco = i >= 20 ? S.deco[i - 20] : null
  const corner = (qx, qy) => (fill >> (qy * 2 + qx)) & 1
  const kind = (x, y) => {
    const dx = S.wobble ? Math.round((atNoise(16, y, 4, seed + 11) - 0.5) * 2 * S.wobble) : 0
    const qx = x < 0 ? 0 : x >= AT ? 1 : (x + dx < AT / 2 ? 0 : 1), t = corner(qx, 0), b = corner(qx, 1)
    return t && b ? "top" : t ? "face" : b ? "back" : "low"
  }
  const paintOf = (p) => (typeof p === "string" ? AT_TERRAINS[p].paint : p)
  return (c) => {
    for (let y = 0; y < AT; y++) for (let x = 0; x < AT; x++) {
      const w = variant ? Math.max(0, Math.min(1, (Math.min(x, AT - 1 - x, y, AT - 1 - y) - 2) / 4)) : 0
      const N = (cells, s) => { const n0 = atNoise(x, y, cells, seed + s); return w ? n0 * (1 - w) + atNoise(x, y, cells, seed + s + 50 * variant) * w : n0 }
      const H = (s) => atHash(x, y, seed + s + (w > 0.5 ? 50 * variant : 0))
      const m = kind(x, y), L = kind(x - 1, y), R = kind(x + 1, y), k = (col) => c.px(x, y, col)
      if (m === "top") {
        const out = (q) => q === "low" || q === "back"
        if (out(L) || out(R)) { k(S.side); continue }                                   // side edge of the top
        if (S.wobble && (out(kind(x - 2, y)) || out(kind(x + 2, y)))) { k(S.back[0]); continue }   // cliffs: a 2 px rim
        k(S.top ? S.top(x, y, N, H) : paintOf(S.high)(x, y, N, H, 0)); continue
      }
      if (m === "face") {
        let col = S.face(x, y, N, H)
        if (deco && L === "face" && R === "face") col = deco(x, y, col)
        if (L !== "face" || R !== "face") col = y < 3 ? S.side : (L === "top" || R === "top") ? S.side : "0"   // the face's end
        k(col); continue
      }
      if (m === "back" && y >= AT - 3) { k(y === AT - 3 ? S.back[0] : S.back[1]); continue }   // north edge of the raised part
      const low = paintOf(S.low)
      let col = low(x, y, N, H, seed)
      const nearTop = S.wobble && [L, R, kind(x - 2, y), kind(x + 2, y)].includes("top")
      if (((L === "face" || R === "face") && y > 2) || nearTop) col = typeof S.low === "string" && AT_TERRAINS[S.low].shade ? AT_TERRAINS[S.low].shade : col   // shade beside a face
      k(col)
    }
  }
}
function rpgWallset(name, style, { seed = 0 } = {}) {
  if (!AT_WALLS[style]) throw new Error(`rpgWallset: styles are ${Object.keys(AT_WALLS).join(", ")}`)
  const order = []
  for (let i = 0; i < 24; i++) { sprite(`${name}__f0_${i}`, { w: AT, h: AT }, atWallTile(style, i, seed)); order.push(`${name}__f0_${i}`) }
  sheet(name, order, { cols: 4, pad: 0 })
  AT_SETS.push({ name, a: "floor", b: "wall", frames: 1, fps: 5, tiles: 24 })
}
// rpgWallMap(set, map, seed): stamps for a sample map from a corner grid ("#" = raised, "." = low), one char per corner
function rpgWallMap(set, map, seed = 1) {
  const rows = map.length - 1, cols = map[0].length - 1, out = []
  const at = (x, y) => (map[y][x] === "#" ? 1 : 0)
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    let i = at(x, y) + at(x + 1, y) * 2 + at(x, y + 1) * 4 + at(x + 1, y + 1) * 8
    const r = vHash(x, y, seed + 5)
    if (i === 0 && r > 0.6) i = r > 0.8 ? 17 : 16
    else if (i === 15 && r > 0.6) i = r > 0.8 ? 19 : 18
    else if (i === 3 && r > 0.8) i = r > 0.9 ? 21 : 20
    out.push(stamp(`${set}__f0_${i}`, x * AT, y * AT))
  }
  return out
}
