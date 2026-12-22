// Isometric ground tiles that match the iso buildings: 32x16 diamonds standing on a 6 px soil block
// (the block only shows at the map's front edges). Corner-matched pair sets like the flat autotiles:
// each set blends terrain b over terrain a by which of the tile's 4 corners are b.
//
// Tile index i (0..15) = corner mask: 1 = top corner, 2 = right, 4 = bottom, 8 = left are terrain b.
// 16, 17 = plain a with details, 18, 19 = plain b with details. Water sets are 4-frame anims at 5 fps.
// Textures repeat every tile in world space, so every tile meets its neighbours without a seam.
//
//   isoGroundSet("ig_grass_path", "grass", "path")
//   isoMap("town", { corners: [...rows of terrain letters], key: { g: "grass", d: "path" }, buildings: [["iso_inn", wx, wy]] })
// include rpgiso.px.js (or rpgisotown.px.js, which brings it) before this file

const IG = 16, IG_SIDE = 6                                     // world units per tile edge, soil block height in px
const igMod = (a, n) => ((a % n) + n) % n
function igHash(x, y, s = 0) {
  let h = (igMod(Math.round(x), 64) * 374761393 + igMod(Math.round(y), 64) * 668265263 + s * 2147483647) | 0
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}
function igNoise(x, y, cells, s = 0) {                         // value noise that repeats every tile
  const c = IG / cells, fx = x / c, fy = y / c, x0 = Math.floor(fx), y0 = Math.floor(fy)
  const tx = fx - x0, ty = fy - y0, sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty)
  const v = (i, j) => igHash(igMod(x0 + i, cells), igMod(y0 + j, cells), s + cells * 7)
  return (v(0, 0) * (1 - sx) + v(1, 0) * sx) * (1 - sy) + (v(0, 1) * (1 - sx) + v(1, 1) * sx) * sy
}
const igq = (v) => Math.floor(v * 2) / 2                       // snap to the half-unit grid the pixels sit on

const IG_R = {
  grass: ["#183a1e", "#25552a", "#357236", "#4a8e40", "#68aa4e", "#8cc464"],
  path: ["#3e2a1a", "#5e4228", "#7e5c38", "#9c7648", "#b8925e", "#d2b07a"],
  cobble: ["#25252e", "#3a3a46", "#54545f", "#6e6e78", "#8a8a92", "#a8a8ae"],
  sand: ["#6a5434", "#8e744a", "#b4985e", "#d0b678", "#e6d096", "#f4e6b8"],
  water: ["#0c1c3a", "#132e5a", "#1c4680", "#2a62a4", "#4a88c4", "#9ccaea"],
  field: ["#3a2614", "#563a1e", "#74502a", "#4a7a2a", "#6a9a34", "#a8c458"],
  plaza: ["#3a342e", "#544c42", "#706658", "#8c8070", "#a89a88", "#c4b8a4"],
  soil: ["#20140c", "#36241a", "#4e3424", "#664632"],
}
const igc = (r, i) => r[Math.max(0, Math.min(r.length - 1, Math.round(i)))]

// terrain paint(x, y, frame) -> hex, with x, y inside the tile (0..16)
const IG_TERRAINS = {
  grass: {
    paint: (x, y) => {
      const n = igNoise(x, y, 4, 1) * 0.6 + igNoise(x, y, 8, 2) * 0.4, h = igHash(igq(x) * 2, igq(y) * 2, 3)
      if (h > 0.95) return igc(IG_R.grass, 4.6)
      if (h < 0.03) return igc(IG_R.grass, 1)
      return igc(IG_R.grass, n < 0.3 ? 2.6 : n < 0.68 ? 3 : 3.6)
    },
    detail: (x, y, k) => {                                     // flowers (k 0) or tufts and pebbles (k 1)
      const h = igHash(igq(x) * 2, igq(y) * 2, 11 + k)
      if (k === 0 && h > 0.93) return ["#f4e4f0", "#f0c840", "#e46a8a", "#8ab0f0"][Math.floor(h * 400) % 4]
      if (k === 1 && h > 0.9) return h > 0.96 ? IG_R.cobble[4] : IG_R.grass[5]
      return null
    },
  },
  path: {
    paint: (x, y) => {
      const n = igNoise(x, y, 4, 5), h = igHash(igq(x) * 2, igq(y) * 2, 6)
      if (h > 0.94) return igc(IG_R.path, 5)
      if (h < 0.05) return igc(IG_R.path, 1)
      return igc(IG_R.path, n < 0.4 ? 2.6 : 3.4)
    },
    rim: IG_R.path[1],
    detail: (x, y, k) => (igHash(igq(x) * 2, igq(y) * 2, 21 + k) > 0.95 ? IG_R.cobble[k ? 3 : 4] : null),
  },
  cobble: {
    paint: (x, y) => {                                         // rounded stones in offset rows
      const row = Math.floor(y / 2.5) % 2, ux = igMod(x + row * 1.6, 3.2), uy = igMod(y, 2.5)
      if (ux < 0.55 || uy < 0.5) return igc(IG_R.cobble, 1)
      const t = igHash(Math.floor((x + row * 1.6) / 3.2), Math.floor(y / 2.5) * 3 + row, 8)
      return igc(IG_R.cobble, 2.6 + t * 1.6 + (uy > 1.9 ? -0.5 : 0) + (ux < 1.1 ? 0.6 : 0))
    },
    rim: IG_R.cobble[1],
    detail: (x, y, k) => (k === 1 && igHash(igq(x) * 2, igq(y) * 2, 31) > 0.96 ? IG_R.grass[3] : null),
  },
  sand: {
    paint: (x, y) => {
      const r = Math.sin(((x * 2 + y) / IG) * Math.PI * 4 + igNoise(x, y, 4, 9) * 3)
      const h = igHash(igq(x) * 2, igq(y) * 2, 12)
      if (h > 0.96) return igc(IG_R.sand, 5)
      return igc(IG_R.sand, r > 0.75 ? 4.4 : r < -0.8 ? 2.6 : 3.4)
    },
    detail: (x, y, k) => {
      const h = igHash(igq(x) * 2, igq(y) * 2, 41 + k)
      return h > 0.965 ? (k ? "#f0e0e0" : "#e8a070") : null    // shells
    },
  },
  water: {
    frames: 4,
    paint: (x, y, f) => {
      const ph = (f / 4) * Math.PI * 2, n = igNoise(x, y, 4, 13)
      const w1 = Math.sin(((x + y * 0.5) / IG) * Math.PI * 4 + ph + n * 2)
      const w2 = Math.sin(((x * 0.5 - y) / IG) * Math.PI * 4 - ph)
      if (w1 > 0.88 && w2 > 0) return igc(IG_R.water, 5)
      if (w1 > 0.6) return igc(IG_R.water, 4)
      return igc(IG_R.water, n < 0.4 ? 2.5 : 3)
    },
    rim: IG_R.water[5],                                        // foam at the shore
    detail: (x, y, k, f) => (k === 0 && igHash(igq(x) * 2, igq(y) * 2, 51) > 0.975 ? "#4a9a48" : null),  // lily pads
  },
  field: {
    paint: (x, y) => {                                         // crop rows running along x
      const r = igMod(y, 4), h = igHash(igq(x) * 2, igq(y) * 2, 14)
      if (r < 1.5) return igc(IG_R.field, r < 0.7 ? 1 : 2)
      return igc(IG_R.field, 3 + (r > 3.2 ? 1 : 0) + (h > 0.85 ? 1 : 0))
    },
    rim: IG_R.field[1],
    detail: (x, y, k) => (k === 0 && igMod(y, 4) > 2 && igHash(igq(x) * 2, igq(y) * 2, 61) > 0.9 ? "#e8c040" : null),
  },
  plaza: {
    paint: (x, y) => {                                         // square flagstones
      const ux = igMod(x, 4), uy = igMod(y, 4)
      if (ux < 0.5 || uy < 0.5) return igc(IG_R.plaza, 1)
      const t = igHash(Math.floor(x / 4), Math.floor(y / 4), 15)
      return igc(IG_R.plaza, 3 + t * 1.4 - (uy > 3.4 ? 0.6 : 0))
    },
    rim: IG_R.plaza[1],
    detail: (x, y, k) => (k === 1 && igHash(igq(x) * 2, igq(y) * 2, 71) > 0.97 ? IG_R.grass[2] : null),
  },
}

// one tile into canvas c: mask = corners that are b (1 top, 2 right, 4 bottom, 8 left), detail = null | [terrain, k]
function igTile(c, a, b, mask, frame = 0, seed = 0, detail = null) {
  const A = IG_TERRAINS[a], Bt = IG_TERRAINS[b]
  const N = mask & 1, E = (mask >> 1) & 1, S = (mask >> 2) & 1, W = (mask >> 3) & 1
  const sample = (x, y) => {
    let col, inB = false, w = 0
    if (mask === 0) inB = false
    else if (mask === 15) inB = true
    else {
      const s = x / IG, t = y / IG
      w = N * (1 - s) * (1 - t) + E * s * (1 - t) + S * s * t + W * (1 - s) * t
      w += (igNoise(x, y, 4, 17 + seed) - 0.5) * 0.42 + (igNoise(x, y, 8, 19 + seed) - 0.5) * 0.16
      inB = w > 0.5
    }
    const T = inB ? Bt : A
    col = T.paint(x, y, frame)
    if (mask !== 0 && mask !== 15) {                           // edges: b's rim on its side, a shade on a's side
      if (inB && w < 0.56 && Bt.rim) col = Bt.rim
      else if (!inB && w > 0.43) col = darker(col)
    }
    if (detail) {
      const [dt, k] = detail, edge = Math.min(x, y, IG - x, IG - y)
      if (edge > 2 && dt === (inB ? b : a)) { const d = IG_TERRAINS[dt].detail?.(x, y, k, frame); if (d) col = d }
    }
    return col
  }
  igDrawTile(c, sample)
}
function igDrawTile(c, sample) {
  for (let py = 0; py < IG + IG_SIDE; py++) for (let px = 0; px < 2 * IG; px++) {
    const dx = px + 0.5 - IG, cy = py + 0.5, bottom = IG - Math.abs(dx) / 2
    if (Math.abs(dx) / IG + Math.abs(cy - IG / 2) / (IG / 2) <= 1) {
      c.px(px, py, sample(cy + dx / 2, cy - dx / 2))
    } else if (cy > bottom && cy <= bottom + IG_SIDE && cy > IG / 2) {
      const depth = cy - bottom
      const ex = dx < 0 ? IG + dx : IG, ey = dx < 0 ? IG : IG - dx       // the top edge point above this side pixel
      if (depth < 1.5) c.px(px, py, darker(sample(Math.min(IG - 0.01, ex), Math.min(IG - 0.01, ey))))
      else c.px(px, py, IG_R.soil[(dx < 0 ? 3 : 2) - (depth > IG_SIDE - 1.5 ? 1 : 0) - (igHash(px, py, 5) > 0.85 ? 1 : 0)])
    }
  }
}
// a tile whose corners hold up to four different terrains (path meeting road at a grass verge):
// each terrain's weight is its share of the corners plus its own wobble; the strongest wins, and where two are
// close the one higher in IG_LAYER draws its rim
const IG_LAYER = ["water", "sand", "grass", "field", "path", "cobble", "plaza"]
function igTileMulti(c, corners, frame = 0, seed = 0) {
  const kinds = [...new Set(corners)]
  const sample = (x, y) => {
    const s = x / IG, t = y / IG, bil = [(1 - s) * (1 - t), s * (1 - t), s * t, (1 - s) * t]
    const ws = kinds.map((k, n) => {
      let w = 0
      corners.forEach((ck, i) => { if (ck === k) w += bil[i] })
      return [k, w + (igNoise(x, y, 4, 23 + n * 5 + seed) - 0.5) * 0.36 + (igNoise(x, y, 8, 29 + n * 3) - 0.5) * 0.14]
    }).sort((p, q) => q[1] - p[1])
    const [win, w1] = ws[0], [lose, w2] = ws[1]
    let col = IG_TERRAINS[win].paint(x, y, frame)
    if (w1 - w2 < 0.1) {
      const top = IG_LAYER.indexOf(win) > IG_LAYER.indexOf(lose)
      if (top && IG_TERRAINS[win].rim) col = IG_TERRAINS[win].rim
      else if (!top) col = darker(col)
    }
    return col
  }
  igDrawTile(c, sample)
}

const IG_DARK = {}
function darker(hex) {                                         // one step darker: the same hue at 78 %
  if (IG_DARK[hex]) return IG_DARK[hex]
  const n = parseInt(hex.slice(1), 16), f = 0.78
  const r = Math.round(((n >> 16) & 255) * f), g = Math.round(((n >> 8) & 255) * f), b = Math.round((n & 255) * f)
  return (IG_DARK[hex] = "#" + ((r << 16) | (g << 8) | b).toString(16).padStart(6, "0"))
}

const IG_MIX = new Set()
const IG_SETS = {}                                             // "a+b" -> set name
function isoGroundSet(name, a, b, opts = {}) {
  const frames = Math.max(IG_TERRAINS[a].frames || 1, IG_TERRAINS[b].frames || 1), seed = opts.seed || 0
  const names = []
  const tiles = [...Array(16).keys()].map((i) => [i, null]).concat([[0, [a, 0]], [0, [a, 1]], [15, [b, 0]], [15, [b, 1]]])
  tiles.forEach(([mask, detail], i) => {
    const n = `${name}_${i}`
    if (frames > 1) anim(n, { w: 2 * IG, h: IG + IG_SIDE, frames, fps: opts.fps || 5 }, (c) => igTile(c, a, b, mask, c.frame, seed, detail))
    else sprite(n, { w: 2 * IG, h: IG + IG_SIDE }, (c) => igTile(c, a, b, mask, 0, seed, detail))
    names.push(n)
  })
  sheet(name, names, { cols: 4 })
  IG_SETS[a + "+" + b] = { name, a, b, frames }
}

// A map scene. corners: rows of letters, one per tile corner ((cols + 1) x (rows + 1)); row = world y, column = world x.
// Each tile may mix at most two terrains, and that pair needs a set. buildings: [name, wx, wy] with world (0, 0) the map's
// top corner and 16 units per tile; props likewise. Front-most things are drawn last.
// With tiles: true, isoMap makes no scene: ISO_TILES[name] gets the tile name of every cell (row by row, world y then x),
// and any mixed tiles it needs are still defined, so a game can draw a map of any size from the tile sheets.
const ISO_TILES = {}
function isoMap(name, o) {
  const rows = o.corners.length - 1, cols = o.corners[0].length - 1, top = o.top ?? 80, pad = o.pad ?? 4
  const MX = pad + rows * IG, MY = top
  const W = (cols + rows) * IG + 2 * pad, H = top + ((cols + rows) * IG) / 2 + IG_SIDE + pad
  const items = []
  const rnd = (i, j) => igHash(i * 7, j * 13, 3)
  for (let s = 0; s < cols + rows - 1; s++) for (let j = 0; j < rows; j++) {
    const i = s - j
    if (i < 0 || i >= cols) continue
    const cn = [o.corners[j][i], o.corners[j][i + 1], o.corners[j + 1][i + 1], o.corners[j + 1][i]].map((ch) => o.key[ch])
    const kinds = [...new Set(cn)]
    let set, mask = 0
    if (kinds.length === 1) {
      const t = kinds[0]
      set = Object.values(IG_SETS).find((S) => S.a === t) || Object.values(IG_SETS).find((S) => S.b === t)
      if (!set) throw new Error(`isoMap: no set has terrain ${t}`)
      const r = rnd(i, j), isA = set.a === t
      mask = isA ? (r > 0.82 ? 16 : r > 0.66 ? 17 : 0) : (r > 0.82 ? 18 : r > 0.66 ? 19 : 15)
    } else if (kinds.length === 2) {
      set = IG_SETS[kinds[0] + "+" + kinds[1]] || IG_SETS[kinds[1] + "+" + kinds[0]]
      if (set) cn.forEach((t, k) => { if (t === set.b) mask |= 1 << k })
    }
    let tname
    if (kinds.length > 2 || !set) {                            // a mixed tile made for this map
      tname = "_ig_mix_" + cn.join("_")
      if (!IG_MIX.has(tname)) {
        IG_MIX.add(tname)
        if (cn.some((t) => IG_TERRAINS[t].frames)) anim(tname, { w: 2 * IG, h: IG + IG_SIDE, frames: 4, fps: 5 }, (c) => igTileMulti(c, cn, c.frame))
        else sprite(tname, { w: 2 * IG, h: IG + IG_SIDE }, (c) => igTileMulti(c, cn))
      }
    } else tname = `${set.name}_${mask}`
    items.push(stamp(tname, MX + (i - j) * IG - IG, MY + ((i + j) * IG) / 2))
    if (o.tiles) (ISO_TILES[name] ||= [])[j * cols + i] = tname
  }
  if (o.tiles) return ISO_TILES[name]                          // tiles only: a game draws them itself, no scene
  const things = [...(o.buildings || []), ...(o.props || [])].map(([n0, wx, wy]) => {
    const n = o.live !== false && ISO_ANCHOR[n0 + "_live"] ? n0 + "_live" : n0   // smoke and flags move unless live: false
    const A = ISO_ANCHOR[n]
    if (!A) throw new Error(`isoMap: ${n} is not an isoBuilding`)
    return { n, wx, wy, A, depth: wx + wy + (A.X + A.Y) * (A.S || 1) }
  }).sort((p, q) => p.depth - q.depth)
  for (const t of things) items.push(stamp(t.n, Math.round(MX + t.wx - t.wy - t.A.ox), Math.round(MY + (t.wx + t.wy) / 2 - t.A.oy)))
  scene(name, { w: W, h: H, bg: o.bg || "#1a1622" }, ...items)
}

// ---------- the sets ----------
isoGroundSet("ig_grass_path", "grass", "path")
isoGroundSet("ig_grass_cobble", "grass", "cobble", { seed: 2 })
isoGroundSet("ig_grass_water", "grass", "water", { seed: 4 })
isoGroundSet("ig_grass_sand", "grass", "sand", { seed: 6 })
isoGroundSet("ig_sand_water", "sand", "water", { seed: 8 })
isoGroundSet("ig_grass_field", "grass", "field", { seed: 10 })
isoGroundSet("ig_grass_plaza", "grass", "plaza", { seed: 12 })
isoGroundSet("ig_cobble_plaza", "cobble", "plaza", { seed: 14 })

// ---------- small props that stand on the tiles ----------
isoBuilding("iso_pine", { prop: "tree", X: 4, Y: 4, w: 20, h: 32 }, (B) => B.pine(2, 2, 0, 4.5, 20))
isoBuilding("iso_oak", { prop: "tree", X: 4, Y: 4, w: 24, h: 30 }, (B) => {
  B.cyl(2, 2, 0, 1, 7, () => [ISO_R.wood, 3], { cap: () => [ISO_R.wood, 3] })
  B.bush(2, 2, 6, 6.5); B.bush(0, 4, 9, 4); B.bush(4, 0, 10, 3.6)
})
isoBuilding("iso_bush", { prop: true, X: 4, Y: 4, w: 16, h: 16 }, (B) => B.bush(2, 2, 0, 3.2, ISO_R.leaf, ISO_R.cloth_red))
isoBuilding("iso_well", { prop: true, X: 8, Y: 8, w: 24, h: 34 }, (B) => {
  B.cyl(4, 4, 0, 4, 4, isoMat.stone({ row: 2 }), { cap: (a, b) => (a * a + b * b < 0.45 ? [ISO_R.glass, 1] : [ISO_R.stone, 4]) })
  B.post(0.5, 3.5, 4, 8); B.post(6.5, 3.5, 4, 8)
  B.gable(-0.5, 2, 12, 9, 4, 3, { axis: "x", roof: ISO_R.red, o: 1, wall: isoMat.solid(ISO_R.wood, 3) })
})
isoBuilding("iso_lamp", { prop: true, X: 2, Y: 2, w: 12, h: 28 }, (B) => {
  B.post(0.5, 0.5, 0, 15, ISO_R.iron)
  B.box(-0.5, -0.5, 15, 3, 3, 3, { L: isoMat.solid(ISO_R.gold, 4), R: isoMat.solid(ISO_R.gold, 3), T: isoMat.solid(ISO_R.iron, 2) })
})
isoBuilding("iso_cart", { prop: true, X: 10, Y: 6, w: 28, h: 22 }, (B) => {
  B.box(0, 0, 2, 10, 6, 3, { L: isoMat.planks(), R: isoMat.planks(), T: isoMat.solid(ISO_R.thatch, 3) })
  B.face([2, 6.2, 0], [1, 0, 0], [0, 0, 1], 4, 4, (u, v) => (Math.hypot(u - 2, v - 2) < 2 ? [ISO_R.wood, Math.hypot(u - 2, v - 2) > 1.3 ? 1 : 3] : null))
  B.c.line(...B.pj(10, 3, 3).map(Math.round), ...B.pj(15, 3, 1).map(Math.round), ISO_R.wood[3], isoM())
})
isoBuilding("iso_bench", { prop: true, X: 7, Y: 3, w: 20, h: 16 }, (B) => {
  B.post(0.5, 1, 0, 2); B.post(5.5, 1, 0, 2)
  B.box(0, 0, 2, 7, 3, 1, { L: isoMat.solid(ISO_R.wood, 3), R: isoMat.solid(ISO_R.wood, 2), T: isoMat.planks() })
  B.box(0, 0, 3, 7, 0.8, 3, { L: isoMat.solid(ISO_R.wood, 4), R: isoMat.solid(ISO_R.wood, 2), T: isoMat.solid(ISO_R.wood, 4) })
})
sheet("iso_props", ["iso_pine", "iso_oak", "iso_bush", "iso_well", "iso_lamp", "iso_cart", "iso_bench"], { cols: 7, pad: 2 })
