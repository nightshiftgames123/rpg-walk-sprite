// The evil town in isometric: dark ground terrains (ash, black flagstones, lava, poison) as corner-matched sets,
// gothic buildings with glowing windows, and graveyard props. Include after rpgisotown.px.js and rpgisoground.px.js.
// Sprites iso_dark_*, sets ig_ash_flag, ig_ash_lava, ig_ash_poison, ig_flag_lava; sheet iso_dark.

Object.assign(IG_R, {
  ash: ["#14100e", "#221c18", "#302824", "#3e3530", "#4e443c", "#62564c"],
  flag: ["#0e0c12", "#18161e", "#24222c", "#302e3a", "#3e3c4a", "#504e5e"],
  lava: ["#3a0806", "#6e1206", "#a82408", "#e04a0c", "#f88a1c", "#ffd860"],
  poison: ["#081a0c", "#0e3014", "#18501c", "#2a7a22", "#56b030", "#b8f060"],
})
Object.assign(ISO_R, {
  obsidian: ["#0a0810", "#141020", "#1e1830", "#2a2242", "#3a2e58", "#4e4072"],
  bone: ["#3a3428", "#5e5644", "#847a62", "#aaa084", "#cec6a8", "#ece6cc"],
  glow_green: ["#0a2a0e", "#1a5a1a", "#2e9a2a", "#5ad040", "#a0f070", "#e4ffb0"],
  glow_red: ["#3a0606", "#6e0e0a", "#b01e10", "#e8461c", "#ff8040", "#ffc890"],
  glow_purple: ["#1e0a36", "#3a1466", "#6024a0", "#9040d8", "#c070ff", "#ecc8ff"],
})
Object.assign(IG_TERRAINS, {
  ash: {                                                       // dead grey ground with cracks and bone chips
    paint: (x, y) => {
      const n = igNoise(x, y, 4, 81), h = igHash(igq(x) * 2, igq(y) * 2, 82)
      if (h > 0.96) return igc(IG_R.ash, 5)
      if (h < 0.05) return igc(IG_R.ash, 1)
      return igc(IG_R.ash, n < 0.35 ? 2.6 : n < 0.7 ? 3 : 3.5)
    },
    detail: (x, y, k) => {
      const h = igHash(igq(x) * 2, igq(y) * 2, 83 + k)
      if (k === 0 && h > 0.95) return ISO_R.bone[4]
      if (k === 1 && h > 0.93) return "#3a5a20"                // dead tufts
      return null
    },
  },
  flag: {                                                      // big black flagstones with mossy joints
    paint: (x, y) => {
      const row = Math.floor(y / 4) % 2, ux = igMod(x + row * 2, 4), uy = igMod(y, 4)
      if (ux < 0.5 || uy < 0.5) return igc(IG_R.flag, 0)
      const t = igHash(Math.floor((x + row * 2) / 4), Math.floor(y / 4) * 2 + row, 84)
      return igc(IG_R.flag, 2.6 + t * 1.6 - (uy > 3.4 ? 0.6 : 0))
    },
    rim: IG_R.flag[0],
    detail: (x, y, k) => (k === 1 && igHash(igq(x) * 2, igq(y) * 2, 85) > 0.96 ? "#5a1a6a" : null),
  },
  lava: {
    frames: 4,
    paint: (x, y, f) => {
      const ph = (f / 4) * Math.PI * 2, n = igNoise(x, y, 4, 86)
      const w = Math.sin(((x - y * 0.5) / IG) * Math.PI * 4 + ph + n * 3)
      if (w > 0.85) return igc(IG_R.lava, 5)
      if (w > 0.4) return igc(IG_R.lava, 4)
      return igc(IG_R.lava, n < 0.35 ? 2 : 3)
    },
    rim: IG_R.lava[1],                                         // a dark crust at the shore
    detail: (x, y, k) => (k === 0 && igHash(igq(x) * 2, igq(y) * 2, 87) > 0.97 ? IG_R.ash[1] : null),
  },
  poison: {
    frames: 4,
    paint: (x, y, f) => {
      const n = igNoise(x, y, 4, 88), b = igHash(igq(x) * 2, igq(y) * 2, 89 + f)
      if (b > 0.97) return igc(IG_R.poison, 5)                 // bubbles pop in turn
      const w = Math.sin(((x + y) / IG) * Math.PI * 4 + (f / 4) * Math.PI * 2 + n * 2)
      return igc(IG_R.poison, w > 0.7 ? 4 : n < 0.4 ? 2.4 : 3)
    },
    rim: IG_R.poison[4],
    detail: () => null,
  },
})
IG_LAYER.unshift("lava", "poison")
IG_LAYER.push("ash", "flag")

isoGroundSet("ig_ash_flag", "ash", "flag", { seed: 20 })
isoGroundSet("ig_ash_lava", "ash", "lava", { seed: 22 })
isoGroundSet("ig_ash_poison", "ash", "poison", { seed: 24 })
isoGroundSet("ig_flag_lava", "flag", "lava", { seed: 26 })

// windows in these buildings glow: the glass ramp is swapped while one is drawn
const glowing = (ramp, fn) => { const w = (B, f) => { const g = ISO_R.glass; ISO_R.glass = ramp; try { fn(B, f) } finally { ISO_R.glass = g } }; w.toString = () => fn.toString(); return w }
const DS = (o) => isoMat.stone({ ramp: ISO_R.obsidian, ...o })
const lancet = (u, v, o = {}) => ({ u, v, w: 3, h: 7, kind: "tall", ...o })

// 1. needle spire: a square tower with a tall slate spire and a green-lit belfry
isoBuilding("iso_dark_spire", { X: 12, Y: 12, w: 40, h: 108 }, glowing(ISO_R.glow_green, (B) => {
  B.box(0, 0, 0, 12, 12, 44, { L: DS(), R: DS(), T: null,
    Lops: [{ u: 3.5, v: 0, w: 5, h: 9, kind: "door" }, lancet(4.5, 16), lancet(4.5, 32)], Rops: [lancet(4.5, 20), lancet(4.5, 33)] })
  B.crenels(0, 0, 44, 12, 12, ISO_R.obsidian)
  B.cone(6, 6, 44, 5.5, 30, ISO_R.slate)
  B.finial(6, 6, 74, "ball")
}))

// 2. cathedral: long nave with lancet windows, a rose window and two spired towers
isoBuilding("iso_dark_cathedral", { X: 40, Y: 26, w: 100, h: 128 }, glowing(ISO_R.glow_purple, (B) => {
  B.box(12, 4, 0, 28, 18, 22, { L: DS(), R: DS(), T: null,
    Lops: [lancet(3, 6), lancet(9, 6), lancet(15, 6), lancet(21, 6)], Rops: [{ u: 6, v: 8, w: 6, h: 6, kind: "round" }] })
  B.gable(12, 4, 22, 28, 18, 16, { axis: "x", roof: ISO_R.slate })
  for (const ty of [0, 18]) {
    B.box(0, ty, 0, 10, 8, 40, { L: DS(), R: DS(), T: null,
      Lops: ty ? [{ u: 2, v: 0, w: 6, h: 10, kind: "arch" }, lancet(3.5, 20)] : [lancet(3.5, 22)], Rops: [lancet(2.5, 24)] })
    B.cone(5, ty + 4, 40, 5, 26, ISO_R.slate)
    B.finial(5, ty + 4, 66, "ball")
  }
}))

// 3. crooked house: narrow, two floors, a steep roof and a sagging chimney, green windows
isoBuilding("iso_dark_house", { X: 18, Y: 16, w: 56, h: 84 }, glowing(ISO_R.glow_green, (B) => {
  B.box(0, 0, 0, 18, 16, 24, { L: P({ ramp: ISO_R.obsidian, bay: 6, floors: [12] }), R: P({ ramp: ISO_R.obsidian, bay: 8, floors: [12] }), T: null,
    Lops: [{ u: 2, v: 0, w: 4, h: 9, kind: "door", ramp: ISO_R.wood }, win(10, 3), win(3, 15), win(11, 15)], Rops: [win(3, 4), win(9, 15)] })
  const rc = B.gable(0, 0, 24, 18, 16, 18, { axis: "y", roof: ISO_R.purple, ops: [win(7, 4, { w: 3, h: 4 })] })
  B.chimney(12, 3, 24, 16, ISO_R.obsidian, rc)
}))

// 4. the same house with red windows and a red roof
isoBuilding("iso_dark_house_red", { X: 22, Y: 16, w: 62, h: 80 }, glowing(ISO_R.glow_red, (B) => {
  B.box(0, 0, 0, 22, 16, 22, { L: P({ ramp: ISO_R.obsidian, bay: 7, floors: [11] }), R: P({ ramp: ISO_R.obsidian, bay: 8, floors: [11] }), T: null,
    Lops: [{ u: 9, v: 0, w: 4, h: 9, kind: "door", ramp: ISO_R.wood }, win(3, 3), win(16, 3), win(3, 14), win(16, 14)], Rops: [win(5, 14)] })
  const rc = B.gable(0, 0, 22, 22, 16, 14, { axis: "x", roof: ISO_R.red })
  B.chimney(4, 4, 22, 14, ISO_R.obsidian, rc)
}))

// 5. round keep with battlements and a red banner flag
isoBuilding("iso_dark_tower", { X: 20, Y: 20, w: 56, h: 100 }, glowing(ISO_R.glow_red, (B) => {
  B.cyl(10, 10, 0, 9.5, 50, isoOpenings(DS(), [{ u: 12, v: 0, w: 6, h: 9, kind: "arch" }, lancet(13.5, 20), lancet(13.5, 34)]), { cap: () => [ISO_R.obsidian, 2] })
  B.ringCrenels(10, 10, 50, 9.5, ISO_R.obsidian)
  B.flag(10, 10, 52, 14, ISO_R.cloth_red)
}))

// 6. crypt: a squat mausoleum with a pointed door and a green glow
isoBuilding("iso_dark_crypt", { X: 18, Y: 14, w: 52, h: 54 }, glowing(ISO_R.glow_green, (B) => {
  B.box(0, 0, 0, 18, 14, 12, { L: DS(), R: DS(), T: null, Lops: [{ u: 6, v: 0, w: 6, h: 9, kind: "arch" }], Rops: [lancet(5.5, 3)] })
  B.gable(0, 0, 12, 18, 14, 7, { axis: "y", roof: ISO_R.obsidian })
  B.finial(9, 7, 20, "ball")
}))

// props (drawn in blocks of m px so they grow with the prop scale)
const blk = (B) => { const m = B.S; return (X, Y) => (dx, dy, w, h, col) => B.c.rect(X + Math.round(dx * m), Y + Math.round(dy * m), Math.max(1, Math.round(w * m)), Math.max(1, Math.round(h * m)), col) }
isoBuilding("iso_dead_tree", { prop: "tree", X: 4, Y: 4, w: 28, h: 36 }, (B) => {
  const [px, py] = B.pj(2, 2, 0), X = Math.round(px), Y = Math.round(py), k = ISO_R.wood, m = B.S
  B.c.rect(X - m, Y - 18 * m, 3 * m, 18 * m, k[2]); B.c.rect(X - m, Y - 18 * m, m, 18 * m, k[3])
  const L = (x0, y0, x1, y1, col, w) => B.c.line(X + x0 * m, Y + y0 * m, X + x1 * m, Y + y1 * m, col, w * m)
  L(0, -12, -7, -20, k[2], 2); L(0, -15, 7, -24, k[2], 2); L(0, -18, -2, -27, k[2], 1)
  L(-5, -18, -9, -21, k[1], 1); L(5, -21, 9, -21, k[1], 1)
})
isoBuilding("iso_grave", { prop: true, X: 4, Y: 2, w: 16, h: 20 }, (B) => {
  B.box(0, 0, 0, 4, 2, 8, { L: isoMat.solid(ISO_R.stone, 3), R: isoMat.solid(ISO_R.stone, 2), T: isoMat.solid(ISO_R.stone, 4) })
  const [px, py] = B.pj(2, 2, 8), b = blk(B)(Math.round(px), Math.round(py))
  b(-1, -3, 3, 1, ISO_R.stone[4]); b(0, -4, 1, 3, ISO_R.stone[4])
})
isoBuilding("iso_brazier", { prop: true, X: 4, Y: 4, w: 18, h: 30, frames: 4, fps: 8 }, (B, f) => {
  B.post(2, 2, 0, 7, ISO_R.iron)
  B.cyl(2, 2, 7, 3, 3, () => [ISO_R.iron, 2], { cap: () => [ISO_R.iron, 0] })
  const [px, py] = B.pj(2, 2, 11), b = blk(B)(Math.round(px), Math.round(py)), G = ISO_R.glow_purple
  const hs = [0, 1, 2, 3].map((i) => [5, 7, 6, 8][(i + f) % 4])
  for (let i = -2; i <= 2; i++) { const h = hs[(i + 2) % 4] - Math.abs(i); b(i, -h, 1, h, G[Math.abs(i) > 1 ? 3 : 4]) }
  b(0, -hs[0] - 1, 1, 1, G[5])
})
isoBuilding("iso_skullpike", { prop: true, X: 2, Y: 2, w: 12, h: 26 }, (B) => {
  const [px, py] = B.pj(1, 1, 0), b = blk(B)(Math.round(px), Math.round(py))
  b(0, -18, 1, 18, ISO_R.wood[2]); b(-2, -22, 5, 4, ISO_R.bone[4]); b(-1, -18, 3, 1, ISO_R.bone[3])
  b(-1, -20, 1, 1, ISO_R.obsidian[0]); b(1, -20, 1, 1, ISO_R.obsidian[0]); b(-2, -22, 1, 1, ISO_R.bone[5])
})

sheet("iso_dark", ["iso_dark_spire", "iso_dark_cathedral", "iso_dark_house", "iso_dark_house_red", "iso_dark_tower", "iso_dark_crypt",
  "iso_dead_tree", "iso_grave", "iso_skullpike"], { cols: 5, pad: 2 })
