// Isometric (2:1) buildings for pxl, built from 3D parts instead of hand-placed pixels.
//
// World axes: x runs to the lower right, y to the lower left, z up; 1 unit = 1 px across.
// Seen from the front corner: the face toward +y is the lit LEFT wall, the face toward +x the shaded RIGHT wall.
// Every part is painted back to front in the order you call it; parts take an optional cut(x, y, z) to hide
// the bits that sit under something (a dormer under its roof).
//
//   isoBuilding("name", { X, Y, w, h }, (B) => { B.box(...); B.gable(...); ... })
//
// Colors are hex ramps (dark -> light), so this file needs no palette keys and mixes with every other lib.

const ISO_R = {
  wood: ["#24160f", "#3e2617", "#5e3a22", "#80522f", "#a06c42", "#bc8a5a"],
  plaster: ["#7a6a56", "#a8977a", "#cbb994", "#e2d3ae", "#f2e8cc", "#fbf5e2"],
  stone: ["#2e2e3a", "#4a4c5a", "#686c7a", "#888c98", "#a8acb6", "#c8ccd2"],
  sand: ["#5a4632", "#806446", "#a88a62", "#c8aa80", "#e0c8a0", "#f0e0c0"],
  log: ["#2a1a10", "#4a2e1a", "#6a4426", "#8c5c34", "#a87446", "#c49464"],
  brick: ["#3a1812", "#5e261a", "#843a26", "#a65036", "#c06c4c", "#d8906e"],
  blue: ["#10163a", "#1c2a66", "#2a3e94", "#3c58bc", "#5a7cd8", "#8aa6ec"],
  red: ["#360e12", "#5e181c", "#8a2626", "#b63a32", "#d65a48", "#ec8670"],
  teal: ["#0a2628", "#123e42", "#1a5e5e", "#26807a", "#3ea296", "#72c6b4"],
  purple: ["#20123a", "#36205e", "#4e3088", "#6a46aa", "#8a66c8", "#b294e2"],
  green: ["#10261a", "#1a3e24", "#265a30", "#367a3c", "#4e9c48", "#7cbe62"],
  orange: ["#3a180a", "#622a12", "#94421a", "#c26026", "#e2843a", "#f4aa62"],
  thatch: ["#3e2c12", "#664c1e", "#8e702e", "#b49444", "#d4b660", "#ecd28a"],
  slate: ["#181a22", "#262a36", "#383e4e", "#4e5668", "#687286", "#8e98aa"],
  copper: ["#2a1810", "#4a2a18", "#74401e", "#a05a28", "#c87a3a", "#e8a462"],
  glass: ["#101a30", "#1c3256", "#2c5084", "#4a76ae", "#7aa4d2", "#bcdcf0"],
  gold: ["#4a300a", "#7a5410", "#aa7e1c", "#d4a830", "#f0cc54", "#fff0a4"],
  leaf: ["#0c2010", "#143618", "#1e5022", "#2c6c2c", "#448c38", "#68ac4c"],
  pine: ["#08181a", "#0e2a24", "#16402e", "#20583a", "#2e7244", "#4a8e52"],
  white: ["#6a6a74", "#9a9aa4", "#c2c2ca", "#dcdce2", "#eeeef2", "#ffffff"],
  iron: ["#141418", "#22222a", "#34343e", "#4a4a56", "#62626e", "#80808c"],
  cloth_red: ["#3a0c10", "#6a161c", "#9a2228", "#c83a3a", "#e46256", "#f48e7c"],
  cloth_green: ["#0c2a16", "#144424", "#1e6432", "#2e8442", "#4aa45a", "#7cc47c"],
  cloth_blue: ["#0e1a3e", "#182a64", "#22408e", "#3058b4", "#5078d2", "#80a2ea"],
  cloth_purple: ["#22103a", "#3a1c5e", "#542a84", "#7040a8", "#9060c6", "#b48ae0"],
  produce: ["#5a1414", "#a82a1a", "#e05a1e", "#f0a020", "#8ab82a", "#d8e050"],
}
const ISO_OUT = "#1a1220"
const ISO_SMOKE = ["#e8e6ec", "#bcb8c4", "#8e8a98"]

// Scale: buildings can be drawn bigger than 1 px per world unit (isoBuilding opt.scale, or ISO_CFG before the
// include, e.g. globalThis.ISO_CFG = { scale: 5, treeScale: 3, propScale: 2 }). Shapes grow; textures (bricks,
// shingles, planks) keep a fine pixel size, and frames and edges stay a few pixels thick.
let ISO_S = 1
const isoQ = () => (ISO_S > 1 ? ISO_S / 1.5 : 1)                 // world units -> texture units
const isoT = (n) => (ISO_S > 1 ? (n * 2.2) / ISO_S : n)          // a line n px thick at scale 1, ~2 px when scaled
const isoM = () => Math.max(1, Math.round(ISO_S * 0.6))          // block size for parts drawn pixel by pixel

function isoHash(a, b, s = 0) {
  const n = Math.sin(Math.floor(a) * 127.1 + Math.floor(b) * 311.7 + s * 74.7) * 43758.5453
  return n - Math.floor(n)
}
const isoCol = (ramp, i) => ramp[Math.max(0, Math.min(ramp.length - 1, Math.round(i)))]

// ---------- materials: paint(u, v, ul, vl) -> [ramp, index] or null.  u runs left to right, v bottom to top ----------
const isoMat = {
  plaster: (o = {}) => {                                  // timber frame: posts, beams per floor, braces
    const bay = o.bay || 9, floors = o.floors || [], wood = o.wood || ISO_R.wood, pl = o.ramp || ISO_R.plaster
    return (u, v, ul, vl) => {
      const t12 = isoT(1.2)
      if (u < t12 || u > ul - t12 || v < t12 || v > vl - isoT(1)) return [wood, 2]
      for (const f of floors) if (Math.abs(v - f) < isoT(0.9)) return [wood, 3]
      const bu = u % bay
      if (bu < isoT(1.1) && u > 2 && u < ul - 2) return [wood, 2]
      if (o.braces !== false) {
        const fl = [0, ...floors].filter((f) => f < v).pop(), lv = v - fl
        if (lv < 4 && Math.abs(bu - isoT(1) - lv) < isoT(0.7) && bu > isoT(1)) return [wood, 2]
      }
      const q = isoQ()
      return [pl, 3 + (isoHash(u * q * 0.5, v * q * 0.5, 3) > 0.85 ? -1 : 0)]
    }
  },
  stone: (o = {}) => {                                    // coursed blocks with lighter corner stones
    const r = o.ramp || ISO_R.stone, rowH = o.row || 3
    return (u0, v0, ul0) => {
      const q = isoQ(), u = u0 * q, v = v0 * q, ul = ul0 * q
      const row = Math.floor(v / rowH), lenB = 5, off = (row % 2) * 2.5
      if (v % rowH < 0.8) return [r, 1]
      const bu = (u + off) % lenB
      if (bu < 0.8) return [r, 1]
      const corner = u < 3 || u > ul - 3
      const t = isoHash(Math.floor((u + off) / lenB), row, 7)
      return [r, corner ? 4 : 2 + (t > 0.66 ? 1 : 0) + (t < 0.15 ? -0.4 : 0)]
    }
  },
  brick: (o = {}) => {
    const r = o.ramp || ISO_R.brick
    return (u0, v0) => {
      const q = isoQ(), u = u0 * q, v = v0 * q
      const row = Math.floor(v / 2)
      if (v % 2 < 0.7 || (u + (row % 2) * 2) % 4 < 0.7) return [r, 1]
      return [r, 3 + (isoHash(Math.floor((u + (row % 2) * 2) / 4), row, 2) > 0.7 ? -1 : 0)]
    }
  },
  logs: (o = {}) => {                                     // horizontal logs with round ends at the corners
    const r = o.ramp || ISO_R.log
    return (u0, v0, ul0) => {
      const q = isoQ(), u = u0 * q, v = v0 * q, ul = ul0 * q
      const lv = v % 3
      if (u < 1.6 || u > ul - 1.6) return [r, lv < 1 ? 1 : lv > 2 ? 3 : 4]
      if (lv < 0.7) return [r, 0]
      return [r, lv > 2.2 ? 4 : 3 - (isoHash(u * 0.3, Math.floor(v / 3), 1) > 0.8 ? 1 : 0)]
    }
  },
  planks: (o = {}) => {                                   // vertical boards
    const r = o.ramp || ISO_R.wood
    return (u0, v0) => { const q = isoQ(), u = u0 * q, v = v0 * q; return (u % 3 < 0.7 ? [r, 1] : [r, 3 + (isoHash(Math.floor(u / 3), v * 0.2, 4) > 0.75 ? -1 : 0)]) }
  },
  solid: (ramp, i = 3) => () => [ramp, i],
}

// roof covering: rows of shingles from the eave (v = 0) up to the ridge
function isoRoofPaint(ramp, kind = "shingle", edges = true) {
  if (kind === "thatch") return (u0, v0, ul0, vl0) => {
    if (v0 < isoT(0.9)) return [ramp, 1]
    if (v0 > vl0 - isoT(0.8)) return [ramp, 2]
    const q = isoQ(), u = u0 * q, v = v0 * q
    const s = isoHash(u * 1.7, v * 0.6, 9)
    return [ramp, 3 + (s > 0.8 ? 1 : 0) - (s < 0.2 ? 1 : 0) - (Math.floor(v / 3) % 2 && (u % 2 < 1) ? 0.5 : 0)]
  }
  return (u0, v0, ul0, vl0) => {
    const e8 = isoT(0.8)
    if (edges && v0 < e8) return [ramp, 1]                    // eave board
    if (edges && (v0 > vl0 - e8 || u0 < e8 || u0 > ul0 - e8)) return [ramp, 1]
    const q = isoQ(), u = u0 * q, v = v0 * q
    const rowH = 1.7, row = Math.floor(v / rowH), lv = v % rowH
    if (lv < 0.45) return [ramp, 1]
    const tu = (u + (row % 2) * 1.5) % 3
    if (tu < 0.55) return [ramp, 2]
    const t = isoHash(Math.floor((u + (row % 2) * 1.5) / 3), row, 5)
    return [ramp, 3 + (lv > rowH - 0.6 ? 1 : 0) + (t > 0.85 ? 1 : 0) - (t < 0.12 ? 1 : 0)]
  }
}

// ---------- openings drawn into a wall's paint: windows, doors, signs, clocks, banners ----------
// each { u, v, w, h, kind } in the wall's (u, v): u from the left edge, v from the bottom.
function isoOpenings(paint, ops = []) {
  if (!ops.length) return paint
  return (u, v, ul, vl) => {
    for (const op of ops) {
      const a = u - op.u, b = v - op.v, w = op.w, h = op.h
      const k = op.kind || "win"
      if (k === "win" || k === "tall") {
        if (op.box && b >= -2.2 && b < 0 && a >= -0.5 && a < w + 0.5) {        // flower box under the window
          if (b > -1) return isoHash(a * 2, 0, 3) > 0.5 ? [ISO_R.cloth_red, 4] : [ISO_R.leaf, 4]
          return [ISO_R.wood, 2]
        }
        if (b >= -isoT(1) && b < 0 && a >= -0.6 && a < w + 0.6) return [ISO_R.wood, 4]   // sill
        if (op.shutters && b >= 0 && b < h && ((a >= -2 && a < 0) || (a >= w && a < w + 2)))
          return [op.shutters, (a < 0 ? a + 2 : a - w) < 0.8 ? 2 : 3]
        if (a < 0 || a >= w || b < 0 || b >= h) continue
        const f9 = isoT(0.9), f5 = isoT(0.5)
        if (a < f9 || a >= w - f9 || b < f9 || b >= h - f9) return [ISO_R.wood, 1]
        if (Math.abs(a - w / 2) < f5 || Math.abs(b - h * 0.55) < f5) return [ISO_R.wood, 2]
        const hl = ((a + b) * isoQ()) % 5 < 1.1 && a < w / 2
        return [ISO_R.glass, hl ? 5 : 2 + (b / h) * 1.5]
      }
      if (k === "door" || k === "arch") {
        const top = h - w / 2
        if (a < 0 || a >= w || b < 0 || b >= h) continue
        if (k === "arch" && b > top && Math.hypot(a - w / 2, (b - top) * 1.0) > w / 2) continue
        const f9 = isoT(0.9)
        const edge = a < f9 || a >= w - f9 || (k === "arch" ? Math.hypot(a - w / 2, b - top) > w / 2 - f9 && b > top : b >= h - f9)
        if (edge) return [op.frame || ISO_R.stone, 2]
        if (Math.abs(a - (w - 2)) < isoT(0.6) && Math.abs(b - h * 0.45) < isoT(0.6)) return [ISO_R.gold, 4]
        return [op.ramp || ISO_R.wood, ((a - 1) * isoQ()) % 2.5 < 0.6 ? 1 : 3]
      }
      if (k === "shop") {                                    // wide shop window with small panes
        if (a < 0 || a >= w || b < -1 || b >= h) continue
        if (b < 0) return [ISO_R.wood, 4]
        const f9 = isoT(0.9)
        if (a < f9 || a >= w - f9 || b < f9 || b >= h - f9 || a % 3 < isoT(0.6) || Math.abs(b - h / 2) < isoT(0.45)) return [ISO_R.wood, 1]
        return [ISO_R.glass, (a + b) % 6 < 1.2 ? 5 : 3]
      }
      if (k === "round" || k === "clock") {
        const r = w / 2, d = Math.hypot(a - r, b - r)
        if (d > r) continue
        if (d > r - isoT(1)) return k === "clock" ? [ISO_R.gold, 3] : [ISO_R.wood, 1]
        if (k === "clock") {
          const dx = a - r, dy = b - r
          if ((Math.abs(dx) < 0.5 && dy > 0 && dy < r - 1.6) || (Math.abs(dy) < 0.5 && dx > 0 && dx < r - 2.2)) return [ISO_R.iron, 1]
          return [ISO_R.white, 5]
        }
        if (Math.abs(a - r) < isoT(0.45) || Math.abs(b - r) < isoT(0.45)) return [ISO_R.wood, 2]
        return [ISO_R.glass, 3]
      }
      if (k === "banner") {                                  // cloth hanging from the wall with a gold emblem
        if (a < 0 || a >= w || b < 0 || b >= h) continue
        if (b < 2 && Math.abs(a - w / 2) > b * w / 4 + 0.2) continue     // swallowtail bottom
        if (b >= h - 0.9) return [ISO_R.wood, 3]
        const cx = a - w / 2, cy = b - h * 0.55
        if (Math.abs(cx) + Math.abs(cy) < w * 0.28) return [ISO_R.gold, 4]
        return [op.ramp || ISO_R.cloth_blue, a < 0.9 ? 2 : 3]
      }
      if (k === "sign") {                                    // flat board with a painted mark
        if (a < 0 || a >= w || b < 0 || b >= h) continue
        if (a < isoT(0.8) || a >= w - isoT(0.8) || b < isoT(0.8) || b >= h - isoT(0.8)) return [ISO_R.wood, 1]
        if (Math.abs(a - w / 2) < 1 && Math.abs(b - h / 2) < 1) return [op.ramp || ISO_R.gold, 4]
        return [ISO_R.wood, 4]
      }
    }
    return paint(u, v, ul, vl)
  }
}

// ivy climbing a wall: leaves thick at the bottom and in patches, thinning upward
function isoIvy(paint, seed = 1, reach = 0.7) {
  return (u, v, ul, vl) => {
    const patch = 0.5 + 0.5 * Math.sin(u * 0.45 + seed) * Math.cos(u * 0.17 + seed * 2)
    const lim = vl * reach * patch
    const q = isoQ()
    if (v < lim && isoHash(u * q * 1.7, v * q * 1.7, seed) > 0.25 + (v / Math.max(lim, 1)) * 0.5)
      return [ISO_R.leaf, 2 + (isoHash(u * q, v * q, seed + 4) > 0.6 ? 1.5 : 0)]
    return paint(u, v, ul, vl)
  }
}

// ---------- the builder ----------
function isoBuilder(c, ox, oy, frame = null, S = ISO_S) {
  const pj = (x, y, z) => [ox + (x - y) * S, oy + ((x + y) / 2 - z) * S]
  const B = { c, pj, frame, smoke: [], flags: [], S }                       // frame: null for a still picture, 0..7 in a live one

  // a flat parallelogram (u along U, v along V) painted per pixel; mask(u, v) trims it, shade shifts the ramp
  B.face = (A, U, V, ul, vl, paint, opt = {}) => {
    const As = pj(...A), Us = [(U[0] - U[1]) * S, ((U[0] + U[1]) / 2 - U[2]) * S], Vs = [(V[0] - V[1]) * S, ((V[0] + V[1]) / 2 - V[2]) * S]
    const det = Us[0] * Vs[1] - Us[1] * Vs[0]
    if (Math.abs(det) < 1e-6) return
    const cs = [[0, 0], [ul, 0], [0, vl], [ul, vl]].map(([u, v]) => [As[0] + u * Us[0] + v * Vs[0], As[1] + u * Us[1] + v * Vs[1]])
    const x0 = Math.floor(Math.min(...cs.map((p) => p[0]))), x1 = Math.ceil(Math.max(...cs.map((p) => p[0])))
    const y0 = Math.floor(Math.min(...cs.map((p) => p[1]))), y1 = Math.ceil(Math.max(...cs.map((p) => p[1])))
    const sh = opt.shade || 0, e = 0.02
    for (let py = y0; py <= y1; py++) for (let px = x0; px <= x1; px++) {
      const dx = px + 0.5 - As[0], dy = py + 0.5 - As[1]
      const u = (dx * Vs[1] - dy * Vs[0]) / det, v = (Us[0] * dy - Us[1] * dx) / det
      if (u < -e || u > ul + e || v < -e || v > vl + e) continue
      if (opt.mask && !opt.mask(u, v)) continue
      if (opt.cut) { const P = [A[0] + u * U[0] + v * V[0], A[1] + u * U[1] + v * V[1], A[2] + u * U[2] + v * V[2]]; if (opt.cut(...P)) continue }
      const r = paint(Math.max(0, Math.min(ul, u)), Math.max(0, Math.min(vl, v)), ul, vl)
      if (r) c.px(px, py, typeof r === "string" ? r : isoCol(r[0], r[1] + sh))
    }
  }

  // a box: L = paint of the left (+y) wall, R = right (+x) wall, T = top; ops arrays put windows and doors on them
  B.box = (x, y, z, w, d, h, o = {}) => {
    const L = isoOpenings(o.L || isoMat.solid(ISO_R.stone), o.Lops), R = isoOpenings(o.R || o.L || isoMat.solid(ISO_R.stone), o.Rops)
    B.face([x, y + d, z], [1, 0, 0], [0, 0, 1], w, h, L, { shade: o.Lshade ?? 0, cut: o.cut })
    B.face([x + w, y + d, z], [0, -1, 0], [0, 0, 1], d, h, R, { shade: o.Rshade ?? -1, cut: o.cut })
    if (o.T !== null) B.face([x, y, z + h], [1, 0, 0], [0, 1, 0], w, d, o.T || isoMat.solid(ISO_R.stone, 3), { shade: 1, cut: o.cut })
  }

  // gable roof on a w x d block whose walls end at height z. axis "x": ridge along x, gable end on the right wall;
  // axis "y": ridge along y, gable end on the left wall. rh = roof height, o = overhang.
  B.gable = (x, y, z, w, d, rh, op = {}) => {
    const o = op.o ?? 2, ramp = op.roof || ISO_R.red, paint = isoRoofPaint(ramp, op.kind, op.edges !== false)
    const [sb, sf] = op.shades || [-2, 0]
    const wall = isoOpenings(op.wall || isoMat.plaster({ braces: false }), op.ops || [])
    const cut = op.cut
    const edge = (A, U, len) => B.face(A, U, [0, 0, 1], len, 1.4, () => [ramp, 0], { cut })
    if ((op.axis || "x") === "x") {
      const half = d / 2, k = rh / half, ze = z - o * k, vl = half + o, L = Math.hypot(vl, vl * k)
      B.face([x - o, y - o, ze], [1, 0, 0], [0, 1, k], w + 2 * o, vl, paint, { shade: sb, cut })
      B.face([x + w, y + d, z], [0, -1, 0], [0, 0, 1], d, rh, wall, { shade: -1, cut, mask: (u, v) => v <= rh * (1 - Math.abs(u - half) / half) })
      edge([x + w + o, y + half, z + rh - 1.4], [0, -1, -k], vl)
      B.face([x - o, y + d + o, ze], [1, 0, 0], [0, -1, k], w + 2 * o, vl, paint, { shade: sf, cut })
      edge([x + w + o, y + d + o, ze - 1.4], [0, -1, k], vl)
      for (const dm of op.dormers || []) B.dormer(x + dm, y, z, d, k, ramp, op.dormerWall)
      return (px, py, pz) => px > x - o && px < x + w + o && py > y - o && py < y + d + o && pz < z + rh - k * Math.abs(py - (y + half))
    } else {
      const half = w / 2, k = rh / half, ze = z - o * k, vl = half + o
      B.face([x - o, y + d + o, ze], [0, -1, 0], [1, 0, k], d + 2 * o, vl, paint, { shade: sb, cut })
      B.face([x, y + d, z], [1, 0, 0], [0, 0, 1], w, rh, wall, { shade: 0, cut, mask: (u, v) => v <= rh * (1 - Math.abs(u - half) / half) })
      edge([x - o, y + d + o, ze - 1.4], [1, 0, k], vl)
      B.face([x + w + o, y + d + o, ze], [0, -1, 0], [-1, 0, k], d + 2 * o, vl, paint, { shade: sf - 1, cut })
      edge([x + half, y + d + o, z + rh - 1.4], [1, 0, -k], vl)
      return (px, py, pz) => px > x - o && px < x + w + o && py > y - o && py < y + d + o && pz < z + rh - k * Math.abs(px - (x + half))
    }
  }

  // a dormer window sticking out of the front slope of an axis-"x" gable roof
  B.dormer = (dx, y, z, d, k, ramp, wallPaint) => {
    const yd = y + d - 1.5, zb = z + 1.5 * k - 1, dw = 8, dh = 6
    const roofZ = (yy) => z + (y + d - yy) * k
    const cut = (px, py, pz) => pz < roofZ(py) - 0.3
    const wall = isoOpenings(wallPaint || isoMat.solid(ISO_R.plaster, 3), [{ u: 2, v: 1.2, w: 4, h: 4.2 }])
    B.box(dx, y + d / 2, zb, dw, yd - (y + d / 2), dh, { L: wall, R: isoMat.solid(ISO_R.plaster, 3), T: null, cut })
    B.gable(dx, y + d / 2, zb + dh, dw, yd - (y + d / 2), 4, { axis: "y", o: 1, roof: ramp, wall: isoMat.solid(ISO_R.plaster, 4), cut, edges: false, shades: [0, 1] })
  }

  // hip roof (or a pyramid on a square): four sloped planes meeting at a ridge
  B.hip = (x, y, z, w, d, rh, op = {}) => {
    const o = op.o ?? 2, ramp = op.roof || ISO_R.blue, paint = isoRoofPaint(ramp, op.kind)
    const hd = Math.min(w, d) / 2 + o, k = rh / (Math.min(w, d) / 2), ze = z - o * k
    const W = w + 2 * o, D = d + 2 * o, cut = op.cut
    const tri = (len) => (u, v) => v <= hd && u >= v - 0.01 && u <= len - v + 0.01
    B.face([x - o, y - o, ze], [1, 0, 0], [0, 1, k], W, hd, paint, { shade: -2, mask: tri(W), cut })       // back
    B.face([x - o, y + D - o, ze], [0, -1, 0], [1, 0, k], D, hd, paint, { shade: -1, mask: tri(D), cut })   // left end
    B.face([x - o, y + D - o, ze], [1, 0, 0], [0, -1, k], W, hd, paint, { shade: 0, mask: tri(W), cut })   // front
    B.face([x + W - o, y + D - o, ze], [0, -1, 0], [-1, 0, k], D, hd, paint, { shade: -1, mask: tri(D), cut }) // right end
    return (px, py, pz) => px > x - o && px < x + w + o && py > y - o && py < y + d + o &&
      pz < ze + k * Math.min(px - (x - o), x + w + o - px, py - (y - o), y + d + o - py)
  }

  // a solid of revolution around (cx, cy), drawn as stacked slices from z0 up to z1; rad(z) gives its radius.
  // paint(u, v, lit) -> [ramp, i]: u = arc length from the left silhouette, v = height above z0, lit = -1 (left) .. 1 (right)
  B.round = (cx, cy, z0, z1, rad, paint, op = {}) => {
    const [sx, sy0] = pj(cx, cy, 0), step = (op.step || 0.25) / S
    for (let z = z0; z <= z1 + 1e-6; z += step) {
      const r = rad(z)
      if (r <= 0.05) { if (op.tip) c.px(Math.floor(sx), Math.floor(sy0 - z * S), op.tip); continue }
      const R = r * Math.SQRT2 * S, cy0 = sy0 - z * S, top = z + step > z1 + 1e-6
      for (let py = Math.floor(cy0 - R / 2); py <= Math.ceil(cy0 + R / 2); py++)
        for (let px = Math.floor(sx - R); px <= Math.ceil(sx + R); px++) {
          const a = (px + 0.5 - sx) / R, b = (py + 0.5 - cy0) / (R / 2)
          if (a * a + b * b > 1) continue
          const t = Math.PI / 2 - Math.atan2(Math.max(b, 0), a)            // -pi/2 left .. pi/2 right, 0 = front
          const lit = Math.max(-1, Math.min(1, a))
          const res = top && op.cap ? op.cap(a, b) : paint((t + Math.PI / 2) * r, z - z0, lit, r)
          if (res) c.px(px, py, typeof res === "string" ? res : isoCol(res[0], res[1] - (lit > 0.45 ? 1 : 0) - (lit > 0.8 ? 1 : 0) + (lit < -0.35 ? 1 : 0)))
        }
    }
  }
  B.cyl = (cx, cy, z, r, h, paint, op = {}) => B.round(cx, cy, z, z + h, () => r, paint, { cap: op.cap ?? ((a, b) => [ISO_R.stone, 4 - (a + b > 0.6 ? 1 : 0)]), ...op })
  B.cone = (cx, cy, z, r, h, ramp, op = {}) => {
    const rp = isoRoofPaint(ramp, op.kind)
    B.round(cx, cy, z, z + h, (zz) => r * (1 - (zz - z) / h), (u, v, lit, rr) => rp(u * (r / Math.max(rr, 0.5)) * 0.6, v * 1.2, 999, 999), { tip: isoCol(ramp, 1) })
  }
  B.dome = (cx, cy, z, r, ramp, op = {}) => {
    const hz = op.h || r
    B.round(cx, cy, z, z + hz, (zz) => r * Math.sqrt(Math.max(0, 1 - ((zz - z) / hz) ** 2)),
      (u, v) => [ramp, (Math.floor(u / 2.2) % 2 ? 2.6 : 3) + (v > hz * 0.55 ? 1 : 0)], { step: 0.2 })
  }

  // ---------- small parts ----------
  B.chimney = (x, y, z, h, ramp = ISO_R.stone, cut) => {
    B.box(x, y, z, 3, 3, h, { L: isoMat.brick({ ramp }), R: isoMat.brick({ ramp }), T: isoMat.solid(ISO_R.iron, 0), cut })
    B.box(x - 0.5, y - 0.5, z + h, 4, 4, 1, { L: isoMat.solid(ramp, 3), R: isoMat.solid(ramp, 2), T: isoMat.solid(ISO_R.iron, 0) })
    B.smoke.push(pj(x + 1.5, y + 1.5, z + h + 1))             // drawn after the whole building, in live versions
  }
  // three puffs rising and drifting with the wind; each takes the 8-frame loop to climb, so the loop is seamless
  B.drawSmoke = () => {
    if (B.frame === null || S > 1) return                      // a scaled map draws its own smoke
    for (const [sx, sy] of B.smoke) for (let k = 0; k < 3; k++) {
      const t = (B.frame / 8 + k / 3) % 1, cx = sx + t * 8, cy = sy - 2 - t * 17, r = 1.3 + t * 3
      const col = t < 0.3 ? ISO_SMOKE[0] : t < 0.65 ? ISO_SMOKE[1] : ISO_SMOKE[2]
      for (let py = Math.floor(cy - r); py <= Math.ceil(cy + r); py++) for (let px = Math.floor(cx - r); px <= Math.ceil(cx + r); px++) {
        const d = Math.hypot(px + 0.5 - cx, (py + 0.5 - cy) * 1.15)
        if (d > r || (t > 0.72 && (px + py) % 2)) continue
        c.px(px, py, d < r * 0.45 && t < 0.65 ? ISO_SMOKE[0] : col)
      }
    }
  }
  B.crenels = (x, y, z, w, d, ramp = ISO_R.stone, step = 3) => {        // merlons round the top, back ones first
    B.face([x, y, z], [1, 0, 0], [0, 1, 0], w, d, (u, v) => [ramp, (Math.floor(u / 2.5) + Math.floor(v / 2.5)) % 2 ? 1 : 1.5])
    const m = (mx, my) => B.box(mx, my, z, 2, 2, 2.5, { L: isoMat.solid(ramp, 3), R: isoMat.solid(ramp, 2), T: isoMat.solid(ramp, 4) })
    for (let i = 0; i <= w - 2; i += step) m(x + i, y)
    for (let j = step; j <= d - 2; j += step) m(x, y + j)
    for (let j = step; j <= d - 2; j += step) m(x + w - 2, y + j)
    for (let i = 0; i <= w - 2; i += step) m(x + i, y + d - 2)
  }
  B.ringCrenels = (cx, cy, z, r, ramp = ISO_R.stone) => {
    for (const back of [true, false]) for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2, mx = cx + Math.cos(a) * (r - 1), my = cy + Math.sin(a) * (r - 1)
      if ((Math.cos(a) + Math.sin(a) < 0) !== back) continue
      B.box(mx - 1, my - 1, z, 2, 2, 2.5, { L: isoMat.solid(ramp, 3), R: isoMat.solid(ramp, 2), T: isoMat.solid(ramp, 4) })
    }
  }
  B.awning = (x, y, z, w, ramp, op = {}) => {           // striped cloth sloping out of the left wall (y = wall line)
    const out = op.out || 3.5, drop = op.drop || 3
    B.face([x, y, z], [1, 0, 0], [0, 1, -drop / out], w, out, (u) => [Math.floor(u / 2) % 2 ? ramp : ISO_R.white, 3], { shade: 0 })
    B.face([x, y + out, z - drop], [1, 0, 0], [0, 0, -1], w, 1.5, (u, v) => (v > 0.7 && u % 2 > 1.2 ? null : [Math.floor(u / 2) % 2 ? ramp : ISO_R.white, 2]))
  }
  B.awningR = (x, y, z, d, ramp, op = {}) => {          // the same on the right wall (x = wall line), u from the left
    const out = op.out || 3.5, drop = op.drop || 3
    B.face([x, y + d, z], [0, -1, 0], [1, 0, -drop / out], d, out, (u) => [Math.floor(u / 2) % 2 ? ramp : ISO_R.white, 2], { shade: 0 })
    B.face([x + out, y + d, z - drop], [0, -1, 0], [0, 0, -1], d, 1.5, (u, v) => (v > 0.7 && u % 2 > 1.2 ? null : [Math.floor(u / 2) % 2 ? ramp : ISO_R.white, 1]))
  }
  B.bush = (x, y, z, r = 3, ramp = ISO_R.leaf, flowers) => {
    B.round(x, y, z, z + r * 1.3, (zz) => r * Math.sqrt(Math.max(0, 1 - ((zz - z) / (r * 1.3)) ** 2)) + 0.3,
      (u, v) => {
        const s = isoHash(u * 1.3, v * 1.3, r)
        if (flowers && s > 0.9) return [flowers, 4]
        return [ramp, 2 + (v > r * 0.8 ? 1 : 0) + (s > 0.65 ? 1 : 0) - (s < 0.15 ? 1 : 0)]
      }, { step: 0.3 })
  }
  B.pine = (x, y, z, r = 3, h = 12) => {
    B.cyl(x, y, z, 0.8, 2, () => [ISO_R.wood, 2], { cap: () => [ISO_R.wood, 2] })
    for (let i = 0; i < 3; i++) {
      const zb = z + 2 + i * h * 0.25, rr = r * (1 - i * 0.22)
      B.round(x, y, zb, zb + h * 0.45, (zz) => rr * (1 - (zz - zb) / (h * 0.45)), (u, v) => [ISO_R.pine, 2 + (isoHash(u * 1.6, v, i) > 0.6 ? 1 : 0) + (v < 0.8 ? -1 : 0)], { step: 0.3 })
    }
  }
  B.barrel = (x, y, z, r = 1.6, h = 3.5) => B.cyl(x, y, z, r, h, (u, v) => [ISO_R.wood, Math.abs(v - 0.8) < 0.5 || Math.abs(v - h + 0.8) < 0.5 ? 1 : u % 1.5 < 0.4 ? 2 : 4], { cap: () => [ISO_R.wood, 3] })
  B.crate = (x, y, z, s = 3) => B.box(x, y, z, s, s, s, { L: (u, v, ul, vl) => [ISO_R.wood, u < 0.7 || u > ul - 0.7 || v < 0.7 || v > vl - 0.7 || Math.abs(u - v) < 0.6 ? 2 : 4], R: (u, v, ul, vl) => [ISO_R.wood, u < 0.7 || u > ul - 0.7 || v < 0.7 || v > vl - 0.7 ? 2 : 4], T: () => [ISO_R.wood, 4] })
  B.produce = (x, y, z, w) => {                         // a stall table of fruit and greens
    B.box(x, y, z, w, 3, 2.5, { L: isoMat.planks(), R: isoMat.planks(), T: null })
    B.face([x, y, z + 2.5], [1, 0, 0], [0, 1, 0], w, 3, (u, v) => [ISO_R.produce, Math.floor(isoHash(u * 0.8, v * 0.8, 3) * 6)])
  }
  B.fence = (x0, y0, x1, y1, z = 0) => {               // posts and two rails between two ground points
    const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / 3))
    for (let i = 0; i <= n; i++) {
      const [px, py] = pj(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n, z)
      c.rect(Math.round(px), Math.round(py - 4 * S), isoM(), Math.round(4 * S), ISO_R.wood[3])
    }
    for (const hz of [1.5, 3]) {
      const a = pj(x0, y0, z + hz), b = pj(x1, y1, z + hz)
      c.line(Math.round(a[0]), Math.round(a[1]), Math.round(b[0]), Math.round(b[1]), ISO_R.wood[4], isoM())
    }
  }
  B.stairs = (x, y, z, w, n = 3, ramp = ISO_R.stone) => {     // steps coming out of the left wall
    for (let i = n - 1; i >= 0; i--) B.box(x, y + (n - 1 - i) * 1.5, z, w, 1.5 * (i + 1), i + 1 - (i ? 0 : 0), { L: isoMat.solid(ramp, 3), R: isoMat.solid(ramp, 2), T: isoMat.solid(ramp, 4) })
  }
  B.flag = (x, y, z, h = 8, ramp = ISO_R.cloth_purple) => {
    const [px, py] = pj(x, y, z), m = isoM(), H = Math.round(h * S)
    c.rect(Math.round(px), Math.round(py) - H, m, H, ISO_R.wood[1])
    c.rect(Math.round(px), Math.round(py) - H - m, m, m, ISO_R.gold[4])
    const fx = Math.round(px) + m, fy = Math.round(py) - H
    if (S > 1) { B.flags.push([fx, fy, m, ramp]); return }             // a scaled map waves the cloth itself
    const ph = ((B.frame || 0) / 8) * Math.PI * 2                       // a wave runs down the cloth, one per loop
    for (let i = 0; i < 7; i++) {
      const s = Math.sin(i * 0.9 - ph), wy = Math.round(s * (0.3 + i * 0.18))
      c.rect(fx + i * m, fy + wy * m, m, (3 - (i > 5 ? 1 : 0)) * m, isoCol(ramp, s > 0.3 ? 4 : s < -0.4 ? 2 : 3))
    }
  }
  B.finial = (x, y, z, kind = "ball") => {
    const [px, py] = pj(x, y, z), X = Math.round(px), Y = Math.round(py), m = isoM()
    const b = (dx, dy, w, h, col) => c.rect(X + dx * m, Y + dy * m, w * m, h * m, col)
    if (kind === "cross") { b(0, -6, 1, 6, ISO_R.gold[4]); b(-1, -5, 3, 1, ISO_R.gold[4]); b(0, -6, 1, 1, ISO_R.gold[5]) }
    else { b(0, -2, 1, 2, ISO_R.gold[2]); b(-1, -4, 3, 2, ISO_R.gold[4]); b(-1, -4, 1, 1, ISO_R.gold[5]) }
  }
  // a sloping lean-to roof (porch, stall) out of the left wall (y = wall line): from height z down by drop over out units
  B.lean = (x, y, z, w, out, drop, ramp = ISO_R.red, posts = true) => {
    if (posts) { B.post(x + 0.5, y + out - 1.5, 0, z - drop); B.post(x + w - 1.5, y + out - 1.5, 0, z - drop) }
    B.face([x - 0.5, y + out, z - drop], [1, 0, 0], [0, -1, drop / out], w + 1, out, isoRoofPaint(ramp), { shade: 0 })
    B.face([x - 0.5, y + out, z - drop - 1.2], [1, 0, 0], [0, 0, 1], w + 1, 1.2, () => [ramp, 1])
  }
  B.leanR = (x, y, z, d, out, drop, ramp = ISO_R.red, posts = true) => {     // the same out of the right wall (x = wall line)
    if (posts) { B.post(x + out - 1.5, y + d - 1.5, 0, z - drop); B.post(x + out - 1.5, y + 0.5, 0, z - drop) }
    B.face([x + out, y + d + 0.5, z - drop], [0, -1, 0], [-1, 0, drop / out], d + 1, out, isoRoofPaint(ramp), { shade: -1 })
    B.face([x + out, y + d + 0.5, z - drop - 1.2], [0, -1, 0], [0, 0, 1], d + 1, 1.2, () => [ramp, 0])
  }
  // a balcony ledge with a rail on the left wall at height z
  B.balcony = (x, y, z, w, out = 2.5) => {
    B.box(x, y, z - 1, w, out, 1, { L: isoMat.solid(ISO_R.wood, 2), R: isoMat.solid(ISO_R.wood, 1), T: isoMat.planks() })
    B.face([x, y + out, z], [1, 0, 0], [0, 0, 1], w, 3, (u, v) => (v > 2.2 || u % 1.5 < 0.6 ? [ISO_R.wood, 4] : null))
    B.face([x + w, y + out, z], [0, -1, 0], [0, 0, 1], out, 3, (u, v) => (v > 2.2 || u % 1.5 < 0.6 ? [ISO_R.wood, 3] : null))
  }
  // windmill sails turning in the plane of the left wall around a hub; angle in degrees
  B.sails = (hx, hy, hz, len = 18, angle = 0) => {
    for (let i = 0; i < 4; i++) {
      const a = ((angle + i * 90) * Math.PI) / 180, U = [Math.cos(a), 0, Math.sin(a)], V = [-Math.sin(a), 0, Math.cos(a)]
      B.face([hx + U[0] * 2 - V[0] * 0.5, hy, hz + U[2] * 2 - V[2] * 0.5], U, V, 1, 1, () => [ISO_R.wood, 1])
      B.face([hx + U[0] * 2, hy, hz + U[2] * 2], U, V, len, 5, (u, v) => {
        if (v < isoT(1) || u > len - isoT(0.9) || u % 3 < isoT(0.7)) return [ISO_R.wood, 2]
        if (v > 5 - isoT(0.8)) return [ISO_R.wood, 3]
        return v % 2 < isoT(0.6) ? [ISO_R.wood, 3] : [ISO_R.plaster, 4]
      })
    }
    const [px, py] = pj(hx, hy + 0.5, hz), m = isoM(); c.rect(Math.round(px) - m, Math.round(py) - m, 3 * m, 3 * m, ISO_R.wood[1]); c.rect(Math.round(px), Math.round(py), m, m, ISO_R.gold[4])
  }
  B.post = (x, y, z, h, ramp = ISO_R.wood) => B.box(x, y, z, 1, 1, h, { L: isoMat.solid(ramp, 3), R: isoMat.solid(ramp, 2), T: isoMat.solid(ramp, 4) })
  return B
}

// a building sprite (or, with frames and fps, an animation whose fn also gets the frame number):
// footprint X x Y units at the origin, centered in a w x h canvas with room below for bushes
// ISO_ANCHOR[name] = { ox, oy, X, Y, S }: where the footprint's corner (0, 0, 0) sits in the exported image
// (outline included), so a map can stand a building on its ground tiles
const ISO_ANCHOR = {}
const ISO_CFG_ = Object.assign({ scale: 1, treeScale: 1, propScale: 1 }, globalThis.ISO_CFG || {})
function isoBuilding(name, opt, fn) {
  const { X, Y } = opt
  const S = opt.scale || (opt.prop === "tree" ? ISO_CFG_.treeScale : opt.prop ? ISO_CFG_.propScale : ISO_CFG_.scale)
  const w = Math.round(opt.w * S), h = Math.round(opt.h * S)
  const ox = Math.round((w - (X + Y) * S) / 2 + Y * S) + Math.round((opt.dx || 0) * S), oy = Math.round(h - 5 * S - ((X + Y) / 2) * S) + Math.round((opt.dy || 0) * S)
  ISO_ANCHOR[name] = { ox: ox + 1, oy: oy + 1, X, Y, S }
  if (S > 1 && /B\.(chimney|flag)\(/.test(fn.toString())) {   // a dry run that paints nothing, to find chimney tops and flags
    const nop = () => {}, B = isoBuilder({ px: nop, rect: nop, line: nop }, 0, 0, null, S)
    B.face = B.round = nop
    const was = ISO_S; ISO_S = S
    try { fn(B, 0) } finally { ISO_S = was }
    ISO_ANCHOR[name].smoke = B.smoke.map(([sx, sy]) => [Math.round(sx), Math.round(sy)])   // px from the footprint corner
    ISO_ANCHOR[name].flags = B.flags.map(([fx, fy, m, ramp]) => ({ x: fx, y: fy, m, ramp }))  // cloth top-left, block size, colors
  }
  const draw = (c, X0, Y0, f) => {
    const was = ISO_S; ISO_S = S
    try {
      const B = isoBuilder(c, X0, Y0, f, S); fn(B, f || 0); B.drawSmoke()
    } finally { ISO_S = was }
  }
  if (opt.frames) anim(name, { w, h, frames: opt.frames, fps: opt.fps || 10, outline: ISO_OUT }, (c) => draw(c, ox, oy, c.frame))
  else sprite(name, { w, h, outline: ISO_OUT }, (c) => draw(c, ox, oy, null))
  // a building with a chimney or a flag also gets <name>_live: smoke rising and flags waving, 8 frames at 10 fps,
  // 16 px taller at the top for the smoke (its anchor is in ISO_ANCHOR too)
  if (!opt.frames && S === 1 && /B\.(chimney|flag)\(/.test(fn.toString())) {
    const top = 16
    ISO_ANCHOR[name + "_live"] = { ox: ox + 1, oy: oy + top + 1, X, Y }
    anim(name + "_live", { w, h: h + top, frames: 8, fps: 10, outline: ISO_OUT }, (c) => draw(c, ox, oy + top, c.frame))
  }
}
