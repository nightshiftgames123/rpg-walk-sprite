// rpgchar.px.js: chibi RPG character generator for pxl.
// include("<abs path>/rpgchar.px.js") then rpgChar("name", { ...options }).
// Frames are 32x44 (30x42 drawn + 1px outline). Every animation is a list of poses.

pal({
  h: "#6b4226", H: "#3f2716", i: "#9c6b3d",          // hair: mid, dark, light
  s: "#efbf95", S: "#c48663",                         // skin: lit, shadow
  e: "#4f8f4a", E: "#1c2a1b",                         // eye: iris, pupil/lash
  c: "#7d874c", C: "#565f35", D: "#363c22",           // cloak: light, mid, dark
  t: "#6b4c5c", T: "#45303e",                         // tunic / scarf
  k: "#1d120c",                                       // inner line (same as outline)
  l: "#8a5c3b", L: "#573a24",                         // leather
  p: "#4a3b35", P: "#2e2421",                         // trousers
  b: "#7a5232", B: "#45301e",                         // boots and gloves
  g: "#e5b54e", G: "#a87a2e",                         // gold trim
  m: "#dfe3e8", M: "#8a929c",                         // blade
  w: "#c8935a", W: "#8e5d33", V: "#5a3a1f",           // back item wood
  x: "#ffffff", y: "#fff1a8",                         // effects: slash / scalp shine, magic sparkle
  f: "#6c4d5d", F: "#46313f",                         // scarf (every default color must be unique: swap matches by color)
  a: "#c9cfd6", A: "#8f98a3", o: "#59616c",           // armor plates: light, mid, dark
  "ж": "#e0d2b4", "Ж": "#93876e",                     // horns (Cyrillic keys, free in every lib)
  "ћ": "#f4cf4a", "Ћ": "#a87a1e", "ђ": "#d8283a",     // crown gold, crown shade, crown jewel (Serbian keys)
  "џ": "#4e2e72", "Џ": "#2c1a44", "ѓ": "#d8b040",     // pointed hat, its shade, its band
  "ѕ": "#f4f2ec", "љ": "#cfcbd8", "Ѕ": "#9a94aa",     // wings: membrane or feathers, ribs or feather lines, tips
})

const RPG_ROLES = {
  hair: "hHi", skin: "sS", eyes: "eE", cloak: "cCD", tunic: "tT", leather: "lL",
  pants: "pP", boots: "bB", trim: "gG", blade: "mM", wood: "wWV", magic: "y", scarf: "fF", armor: "aAo", horns: "жЖ", crown: "ћЋђ", hat: "џЏѓ", wings: "ѕљЅ",
}
const RPG_W = 30, RPG_H = 42
const RPG_ALL_KEYS = "hHisSeEcCDtTklLpPbBgGmMwWVxyfFaAoжЖћЋђџЏѓѕљЅ"

// named skin tones and hair colors: colors { skin: "brown", hair: "red" }
const RPG_SKINS = { pale: ["#f6e2d4", "#d2b2a0"], fair: ["#f2cfb0", "#cf9f82"], tan: ["#d9a878", "#a8764e"], brown: ["#a8704a", "#7a4c30"],
  dark: ["#6e4630", "#4a2c1c"], green: ["#8fb070", "#5e7a48"], blue: ["#8ab0d8", "#5a7aa8"], grey: ["#b0b4bc", "#7e828c"] }
const RPG_HAIRS = { black: ["#2a2630", "#141218", "#4a4352"], brown: ["#6e4528", "#45301e", "#9a6a40"], blonde: ["#f2d070", "#c09a3a", "#fff0b0"],
  red: ["#c0442a", "#7a2418", "#f07a4a"], ginger: ["#e0803a", "#a0501e", "#ffb070"], white: ["#eceef2", "#a8acb8", "#ffffff"],
  silver: ["#c0c4d0", "#7e8292", "#eef0f6"], blue: ["#4a6ad0", "#2a3a80", "#8ab0f0"], pink: ["#f08ac0", "#b0507e", "#ffc0e0"],
  green: ["#4aa860", "#2a6a3a", "#8ae0a0"], purple: ["#7a4ab0", "#4a2a70", "#b08ae0"] }
function rpgSwap(colors) {
  const map = {}
  for (const role in colors || {}) {
    const keys = RPG_ROLES[role]
    if (!keys) throw new Error(`rpgChar: unknown color role '${role}' (use ${Object.keys(RPG_ROLES).join(", ")})`)
    let named = colors[role]
    if (typeof named === "string" && !named.startsWith("#")) {
      named = (role === "skin" ? RPG_SKINS : role === "hair" ? RPG_HAIRS : {})[named]
      if (!named) throw new Error(`rpgChar: unknown ${role} '${colors[role]}' (use ${Object.keys(role === "skin" ? RPG_SKINS : RPG_HAIRS).join(", ")})`)
    }
    const list = [].concat(named)
    for (let j = 0; j < keys.length && j < list.length; j++) map[keys[j]] = list[j]
  }
  return map
}

// Pen with a vertical bob and a mirror around the frame's center line.
function rpgPen(c, dy) {
  const P = {
    r: (x, y, w, h, k) => c.rect(x, y + dy, w, h, k),
    p: (x, y, k) => c.px(x, y + dy, k),
    l: (x0, y0, x1, y1, k, wd) => c.line(x0, y0 + dy, x1, y1 + dy, k, wd),
    e: (cx, cy, rx, ry, k, ring) => c.ellipse(cx, cy + dy, rx, ry, k, ring),
    poly: (pts, k) => c.poly(pts.map((v, j) => (j % 2 ? v + dy : v)), k),
    g: (x, y, str) => str.split("\n").forEach((row, j) =>
      [...row].forEach((ch, k) => { if (ch !== "." && ch !== " ") c.px(x + k, y + j + dy, ch) })),
    sr: (x, y, w, h, k) => { P.r(x, y, w, h, k); P.r(RPG_W - x - w, y, w, h, k) },
    sp: (x, y, k) => { P.p(x, y, k); P.p(RPG_W - 1 - x, y, k) },
    sg: (x, y, str) => { P.g(x, y, str); const rows = str.split("\n"); const w = Math.max(...rows.map((r) => r.length))
      P.g(RPG_W - x - w, y, rows.map((r) => [...r.padEnd(w, ".")].reverse().join("")).join("\n")) },
  }
  return P
}

// ---------- poses ----------
// front/back pose: dy, feet [leftFootY, rightFootY], hands [[x,y] viewer-left, [x,y] viewer-right],
//   blade "down"|"up", eyes "open"|"shut", flap, fx (slash arc), sparks [[x,y]...]
// side pose (facing left): dy, near/far (foot x), hand [x,y], blade "down"|"up"|"fwd", eyes, flap, fx, sparks
const RPG_FRONT = { dy: 0, feet: [40, 40], hands: [[7, 26], [22, 26]], blade: "down", eyes: "open", flap: 0 }
const RPG_SIDE = { dy: 0, near: 13, far: 15, hand: [12, 26], blade: "down", eyes: "open", flap: 0 }
const fp = (o) => ({ ...RPG_FRONT, ...o })
const spo = (o) => ({ ...RPG_SIDE, ...o })
// back view = front pose seen from behind: the weapon hand changes side
function rpgMirror(pose) {
  const m = { ...pose, hands: pose.hands.map(([x, y]) => [RPG_W - 1 - x, y]).reverse(), feet: [...pose.feet].reverse() }
  if (pose.fx) m.fx = { ...pose.fx, cx: RPG_W - 1 - pose.fx.cx, a0: 180 - pose.fx.a0, a1: 180 - pose.fx.a1 }
  if (pose.sparks) m.sparks = pose.sparks.map(([x, y]) => [RPG_W - 1 - x, y])
  return m
}

const RPG_ANIMS = {
  walk: { fps: 8, front: [0, 1, 2, 3].map((f) => fp({ dy: f % 2 ? 0 : -1, feet: f === 1 ? [41, 38] : f === 3 ? [38, 41] : [40, 40], flap: f === 1 ? 1 : f === 3 ? -1 : 0 })),
    side: [0, 1, 2, 3].map((f) => spo({ dy: f % 2 ? 0 : -1, near: [13, 9, 13, 17][f], far: [15, 18, 15, 10][f], hand: [[12, 26], [16, 25], [12, 26], [8, 25]][f], flap: f % 2 })) },
  idle: { fps: 4, front: [0, 0, -1, -1].map((dy, f) => fp({ dy, flap: f > 1 ? 1 : 0 })),
    side: [0, 0, -1, -1].map((dy, f) => spo({ dy, flap: f > 1 ? 1 : 0 })) },
  attack: { fps: 10, front: [
      fp({ hands: [[7, 25], [25, 15]], blade: "up", feet: [40, 40] }),
      fp({ hands: [[7, 25], [16, 24]], feet: [40, 41], fx: { cx: 15, cy: 22, r: 12, a0: -60, a1: 140 } }),
      fp({ hands: [[7, 25], [12, 27]], feet: [40, 41], fx: { cx: 15, cy: 22, r: 12, a0: 90, a1: 150, faint: true } }),
      fp({ dy: -1 }),
    ], side: [
      spo({ hand: [19, 17], blade: "up", near: 14, far: 16 }),
      spo({ hand: [5, 23], blade: "fwd", near: 8, far: 18, fx: { cx: 11, cy: 22, r: 11, a0: 270, a1: 140 } }),
      spo({ hand: [6, 27], near: 8, far: 18, fx: { cx: 11, cy: 22, r: 11, a0: 170, a1: 130, faint: true } }),
      spo({ dy: -1 }),
    ] },
  cast: { fps: 8, front: [
      fp({ hands: [[5, 21], [24, 21]], sparks: [[4, 18]] }),
      fp({ dy: -1, hands: [[3, 15], [26, 15]], sparks: [[3, 10], [26, 11]] }),
      fp({ dy: -1, hands: [[3, 15], [26, 15]], sparks: [[2, 14], [27, 9], [8, 4]] }),
      fp({ dy: -1, hands: [[3, 15], [26, 15]], sparks: [[4, 8], [25, 14], [21, 3]] }),
    ], side: [
      spo({ hand: [9, 21], sparks: [[6, 20]] }),
      spo({ dy: -1, hand: [5, 22], sparks: [[2, 19], [3, 25]] }),
      spo({ dy: -1, hand: [5, 22], sparks: [[1, 17], [2, 23], [6, 28]] }),
      spo({ dy: -1, hand: [5, 22], sparks: [[3, 18], [1, 26]] }),
    ] },
}
const RPG_HURT_FRONT = fp({ hands: [[6, 23], [23, 23]], eyes: "shut" })
const RPG_HURT_SIDE = spo({ hand: [14, 23], eyes: "shut", near: 12, far: 16 })

// ---------- shared drawing ----------
// arm colors per outfit: [sleeve, sleeve highlight, glove]
const RPG_ARMS = { vest: ["L", "l", "b"], shirt: ["t", "t", "s"], robe: ["T", "t", "b"], coat: ["T", "t", "b"], armor: ["A", "a", "b"] }

function rpgLegsFront(c, feet, back, o) {
  for (const side of [0, 1]) {
    const x = side ? 16 : 10, foot = feet[side]
    c.rect(x, 29, 4, foot - 32, "p")
    c.vline(side ? x + 3 : x, 29, foot - 32, "P")
    c.rect(x, foot - 4, 4, 4, "b")
    c.hline(x, foot - 1, 4, "B")
    c.hline(x, foot - 4, 4, o.outfit === "armor" ? "g" : o.outfit === "shirt" ? "l" : "B")
    if (o.outfit === "armor") { c.hline(x, Math.min(33, foot - 6), 4, "g"); c.px(side ? x + 1 : x + 2, Math.min(34, foot - 5), "G") }
    if (!back) c.px(side ? x + 1 : x + 2, foot - 3, "g")
  }
}

function rpgCloakDrape(P, k1, k2, flap, long) {
  const L = long ? 4 : 0
  const hem = [26, 31 + L, 25, 35 + L, 23, 32 + L, 21, 35 + flap + L, 19, 32 + L, 17, 35 + L, 15, 32 + L, 13, 35 + L, 11, 32 + L, 9, 35 + flap + L, 7, 32 + L, 5, 35 + L, 4, 31 + L]
  P.poly([7, 16, 23, 16, 27, 30 + L, ...hem], k1)
  if (k2) { P.l(6, 20, 4, 30 + L, k2); P.l(24, 20, 26, 30 + L, k2); P.l(10, 24, 9, 33 + L, k2); P.l(20, 24, 21, 33 + L, k2) }
}

const rpgTied = (style) => style === "bun" || style === "ponytail"
function rpgHairBack(P, view, style) {
  P.e(15, 8, 9, 7, "H"); P.e(14, 8, 9, 7, "h"); P.e(14, 7, 8, 6, "h")
  if (style === "long" || rpgTied(style)) {
    P.l(9, 3, 13, 2, "i"); P.l(16, 2, 19, 3, "i")
    if (view === "up" && rpgTied(style)) {                    // strands combed back to the tie
      const ty = style === "bun" ? 4 : 9
      for (const x of [8, 11, 19, 22]) P.l(x, 13, 15 + Math.sign(x - 15) * 2, ty + 1, "H")
    }
    return
  }
  P.g(9, 0, "..H..H.H.\n.HhH.hHhH")
  P.g(4, 5, "H\nhH\nhh\nHh")
  P.g(24, 5, ".H\nHh\nhh\nhH")
  if (style === "spiky") {
    P.g(6, 0, "...H...H...H...H\n..HhH.HhH.HhH.Hh\n.HhhhHhhhHhhhHhh")
    P.g(3, 5, ".Hh\nHhh\nhhh\nHhhH\n.hhh\n.Hhh\n..hH\n..H.")
    P.g(23, 5, "hH.\nhhH\nhhh\nHhhH\nhhh.\nhhH.\nHh..\n.H..")
  }
  if (view === "up") {
    P.g(7, 14, "HhhHhhhHhhhHhhH\n.Hh.HhH.hhH.Hh.\n..H...H..H...H.")
    P.l(9, 3, 13, 2, "i"); P.l(8, 5, 10, 4, "i"); P.l(17, 3, 20, 4, "i")
    for (const [x0, y0, x1, y1] of [[11, 4, 10, 7], [15, 3, 15, 6], [19, 4, 20, 7], [8, 8, 7, 11], [13, 8, 12, 11],
      [17, 8, 18, 11], [22, 8, 23, 11], [10, 12, 10, 14], [15, 11, 15, 14], [20, 12, 20, 14]]) P.l(x0, y0, x1, y1, "H")
    for (const [x, y] of [[12, 7], [16, 7], [9, 11], [21, 11], [14, 12], [18, 13]]) P.p(x, y, "i")
  }
}

// long hair falling down the back (back view: over everything on the back; front view: behind the body)
function rpgLongHair(P, view, B = 31) {                   // B: bottom of the hair (31 = hips, 26 = waist)
  if (view === "down") { P.poly([5, 10, 25, 10, 26, B - 2, 23, B + 1, 7, B + 1, 4, B - 2], "H"); return }
  P.poly([5, 9, 25, 9, 26, B - 5, 24, B, 21, B + 2, 15, B, 9, B + 2, 6, B, 4, B - 5], "h")
  P.g(5, B - 1, ".H..hH..H.hH..H..hH.\n..H..H....H....H..H.")
  // strands of different lengths so the hair falls in locks, not stripes
  for (const [x0, y0, x1, y1] of [[8, 12, 7, B - 3], [10, 17, 10, B], [12, 11, 11, B - 6], [14, 15, 14, B + 1],
    [16, 10, 17, B - 5], [18, 16, 19, B], [20, 12, 21, B - 4], [23, 15, 24, B - 2]]) P.l(x0, y0, x1, y1, "H")
  for (const [x0, y0, x1, y1] of [[9, 11, 9, 17], [15, 10, 15, 15], [19, 11, 20, 18], [13, 19, 12, 25], [21, 20, 22, 26], [6, 18, 6, 22]])
    P.l(x0, y0, x1, y1, "i")
}

// hood in the cloak colors: hides the hair, shadows the upper face so the eyes stand out
function rpgHood(P, view) {
  if (view === "down") {
    P.poly([3, 16, 4, 6, 8, 1, 15, 0, 22, 1, 26, 6, 27, 16, 22, 18, 8, 18], "C")
    P.poly([3, 16, 4, 6, 8, 1, 13, 0, 9, 5, 7, 12, 7, 17], "c")
    P.e(15, 11, 7, 6, "D"); P.e(15, 11, 7, 6, "C", true); P.l(9, 6, 12, 5, "c")
    P.r(10, 10, 10, 6, "S"); P.r(11, 16, 8, 1, "S"); P.r(10, 9, 10, 1, "D"); P.p(10, 10, "D"); P.p(19, 10, "D")
    P.r(6, 16, 18, 2, "C"); P.l(7, 17, 22, 17, "D")
    return
  }
  if (view === "up") {
    P.e(15, 8, 10, 8, "C"); P.e(13, 6, 7, 5, "c"); P.l(15, 3, 15, 15, "D"); P.l(10, 6, 9, 13, "D")
    P.poly([9, 14, 21, 14, 15, 21], "C"); P.l(15, 15, 15, 20, "D"); P.r(6, 15, 18, 2, "C")
    return
  }
  P.e(15, 8, 10, 8, "C"); P.e(14, 6, 8, 5, "c"); P.poly([21, 8, 27, 15, 23, 18, 17, 16], "C"); P.l(22, 10, 24, 16, "D")
  P.e(8, 11, 5, 5, "D"); P.r(4, 10, 6, 5, "S"); P.r(5, 15, 5, 1, "S"); P.r(4, 9, 6, 1, "D"); P.l(4, 5, 9, 3, "c")
}
// curved horns (role "horns")
function rpgHorns(P, view) {
  if (view === "side") { P.g(12, 0, ".......ж\n....жжЖЖ\n..жЖЖ...\n.жЖ.....") ; return }
  P.sg(2, 0, "ж....\nжж...\n.жЖЖ.\n..жЖЖ")
}

// rpgShift(c, dx): the same canvas, with every drawing call moved dx pixels right (room for wings)
function rpgShift(c, dx) {
  return {
    get frame() { return c.frame },
    px: (x, y, ...r) => c.px(x + dx, y, ...r), rect: (x, y, ...r) => c.rect(x + dx, y, ...r),
    hline: (x, y, ...r) => c.hline(x + dx, y, ...r), vline: (x, y, ...r) => c.vline(x + dx, y, ...r),
    line: (x0, y0, x1, y1, ...r) => c.line(x0 + dx, y0, x1 + dx, y1, ...r),
    ellipse: (x, y, ...r) => c.ellipse(x + dx, y, ...r), circ: (x, y, ...r) => c.circ(x + dx, y, ...r),
    box: (x, y, ...r) => c.box(x + dx, y, ...r), poly: (pts, ...r) => c.poly(pts.map((v, i) => (i % 2 ? v : v + dx)), ...r),
  }
}

// ---------- body types ----------
// The character is drawn at the standard size, then each frame is warped: rows are dropped (shorter legs or torso,
// everything above slides down so the feet stay put) and columns are added or removed at the body's middle below
// the neck (wider or slimmer body; the head keeps its size). Works for every pose, view and option.
const RPG_BODIES = {
  normal: { drop: [], widen: 0, pad: 0 },
  dwarf: { drop: [24, 30, 32, 34, 36], widen: 4, pad: 2 },   // short legs and torso, broad
  big: { drop: [], widen: 6, pad: 3 },                       // heavy and broad
  child: { drop: [21, 25, 31, 33, 35], widen: -2, pad: 0 },  // small body under a full-size head
  slim: { drop: [], widen: -2, pad: 0 },                     // narrow
}
function rpgBody(c, view, pose, body, pad, FW) {
  const B = RPG_BODIES[body]
  if (!B.drop.length && !B.widen) return
  const H = RPG_H, src = []
  for (let y = 0; y < H; y++) { const row = []; for (let x = 0; x < FW; x++) row.push(c.key(x, y)); src.push(row) }
  const kept = [...Array(H).keys()].filter((y) => !B.drop.includes(y - pose.dy))
  const top = H - kept.length
  const neck = 16 + pose.dy, cx = pad + (view === "side" ? 14 : 15)
  const k = B.widen, kl = Math.floor(Math.abs(k) / 2), kr = Math.abs(k) - kl
  const colOf = (x, sy) => {
    if (sy < neck || !k) return x
    if (k > 0) {
      if (x < cx - kl) return x + kl
      if (x >= cx + kr) return x - kr
      return cx - 1 + ((x - (cx - kl)) & 1)                  // the new middle repeats the two center columns
    }
    return x < cx ? x - kl : x + kr
  }
  for (let y = 0; y < H; y++) {
    const sy = y < top ? -1 : kept[y - top]
    for (let x = 0; x < FW; x++) {
      const sx = sy < 0 ? -1 : colOf(x, sy)
      const key = sx < 0 || sx >= FW ? "." : src[sy][sx]
      if (key === "?") throw new Error("rpgBody: a color outside the palette")
      c.px(x, y, key === "." ? "_" : key)
    }
  }
}

// wings "angel" (feathered) or "bat" (membrane on finger bones), role "wings"; they beat on odd frames
const RPG_WING = {                                          // the left wing; its root (right edge) sits behind the shoulder
  angel: ["..........ѕѕ..", ".......ѕѕѕѕѕѕ.", "....ѕѕѕѕѕѕѕѕѕ.", "..ѕѕѕѕљѕѕѕѕѕѕ.", ".ѕѕљѕѕѕѕљѕѕѕѕѕ", "ѕѕѕѕѕљѕѕѕѕѕѕѕѕ",
    "ѕљѕѕѕѕѕљѕѕѕѕѕ.", "ѕѕѕљѕѕѕѕѕѕѕѕ..", ".ѕѕѕѕљѕѕѕѕѕ...", "ѕѕљѕѕѕѕљѕѕ....", "ѕѕѕѕљѕѕѕѕ.....", ".ѕљѕѕѕѕљ......",
    ".ѕѕѕљѕѕ.......", "..ѕЅѕѕЅ.......", "..Ѕ.ЅЅ.Ѕ......", "...Ѕ..Ѕ......."],
  bat: ["............ѕ.", "..........ѕѕљ.", "........ѕѕљѕѕ.", "......ѕѕљѕѕѕѕ.", "....ѕѕљѕѕѕљѕѕ.", "..ѕѕљѕѕѕѕљѕѕѕ.",
    ".љљѕѕѕѕѕљѕѕѕѕ.", "љѕѕѕѕѕѕљѕѕѕѕѕ.", "ѕѕѕѕѕѕљѕѕѕѕѕљ.", "ѕѕѕѕѕљѕѕѕѕѕљ..", "ѕѕѕѕљѕѕѕѕѕљ...", "Ѕ.ѕѕѕ.ѕѕѕљ....",
    "..Ѕ...ѕѕљ.....", "......Ѕ......."],
}
function rpgWings(c, P, view, kind) {
  const rows = RPG_WING[kind], up = (c.frame || 0) % 2
  if (view === "side") { P.g(19, 8 - up, rows.map((r) => [...r].reverse().join("")).join("\n")); return }
  P.sg(view === "up" ? -3 : -8, 10 - up, rows.join("\n"))
}
// a gold halo resting just above the hair
function rpgHalo(P, view) {
  if (view === "side") { P.g(7, 0, ".ћћћћћћћ.\nћЋ.....Ћћ\n.ЋЋЋЋЋЋЋ."); return }
  P.g(9, 0, ".ћћћћћћћћћ.\nћЋ.......Ћћ\n.ЋЋЋЋЋЋЋЋЋ.")
}

// ---------- more variety: beards, hairstyles, cat ears, tails, weapons, shield ----------
function rpgBeard(P, view, kind) {
  if (view === "up") return
  const long = kind === "long"
  if (view === "side") {
    P.g(4, 12, "......hh.\nhhH..hhh.\nhhhhhhhhH\nhhhhhhhH.\n.hhhhhH..\n..hhhH...")
    if (long) P.g(5, 18, ".hhhhH\n.hhhhH\n..hhH.\n..hhH.\n...H..")
    P.l(4, 13, 6, 13, "i")
    return
  }
  P.g(8, 11, "h............h\nhh..........hh\nhhh.hHhhHh.hhh\nhhhhhh..hhhhhh\n.hhhhhhhhhhhh.\n..hhhHhhHhhh..\n....hhhhhh....")
  P.l(12, 13, 13, 13, "i"); P.l(16, 13, 17, 13, "i")
  if (long) P.g(9, 18, "..hhhhhhhh..\n..hhhHhhhh..\n...hhhhhH...\n...hhHhhh...\n....hhhH....\n....hhH.....\n.....H......")
}
function rpgBald(P) {                                           // a bare head in the skin colors
  P.e(15, 8, 9, 7, "S"); P.e(14, 8, 9, 7, "s"); P.e(14, 7, 8, 6, "s"); P.l(9, 3, 12, 2, "x")
}
function rpgHairExtra(P, view, style) {
  if (style === "bun") {
    const x = view === "side" ? 18 : 15
    P.e(x, 1, 3, 2, "H"); P.e(x - 1, 1, 2, 1, "h"); P.p(x - 1, 0, "i"); P.r(x - 2, 3, 5, 1, "H")
  }
  if (style === "ponytail") {
    if (view === "up") { P.r(14, 8, 3, 3, "H"); P.poly([13, 10, 17, 10, 18, 20, 15, 24, 12, 20], "h"); P.l(15, 11, 15, 22, "H"); P.l(13, 12, 13, 19, "i") }
    if (view === "side") { P.r(21, 6, 3, 3, "H"); P.poly([22, 7, 26, 9, 27, 18, 25, 22, 23, 16], "h"); P.l(24, 10, 25, 20, "H") }
  }
}
function rpgCatEars(P, view) {
  if (view === "side") { P.g(14, 0, "h...\nHh..\nhsH.\nhssh"); return }
  P.sg(6, 0, "H...\nhH..\nhsH.\nhssh")
  if (view === "up") P.sg(6, 0, "H...\nhH..\nhhH.\nhhhh")
}
function rpgTail(P, view, kind, flap) {
  const k = kind === "demon" ? ["ѕ", "Ѕ", "љ"] : ["h", "H", "i"]
  const tip = (x, y) => { if (kind === "demon") P.g(x - 2, y - 2, ".ѕ.\nѕѕѕ\n.ѕ.") ; else { P.p(x, y, k[2]); P.p(x + 1, y, k[0]) } }
  if (view === "side") { P.l(19, 27, 24, 30 - flap, k[0], 2); P.l(24, 30 - flap, 27, 24 - flap, k[0], 2); P.l(20, 28, 26, 26 - flap, k[1]); tip(27, 23 - flap); return }
  const s = view === "down" ? 1 : -1, x0 = view === "down" ? 20 : 10
  P.l(x0, 29, x0 + 5 * s, 31 - flap, k[0], 2); P.l(x0 + 5 * s, 31 - flap, x0 + 7 * s, 24 - flap, k[0], 2); P.l(x0 + 2 * s, 30, x0 + 6 * s, 28 - flap, k[1])
  tip(x0 + 7 * s, 23 - flap)
}
// two-handed and long weapons, drawn from the hand like the blades: dir "down" (at rest), "up" (raised), "fwd" (side swing), "side"
const RPG_WEAPONS = ["staff", "axe", "spear", "bow"]
function rpgWeapon(P, hand, dir, kind, left) {
  const [hx, hy] = hand, s = left ? -1 : 1
  if (dir === "side" && kind !== "bow") {                     // side view at rest: carried on the shoulder, behind the head
    const tx = hx + 14, ty = hy - 14
    P.l(hx - 2, hy + 7, tx, ty, "W", 2); P.l(hx - 2, hy + 7, tx, ty, "w")
    if (kind === "staff") { P.e(tx + 1, ty - 1, 2, 2, "y"); P.p(tx, ty - 2, "x") }
    if (kind === "spear") { P.l(tx, ty, tx + 3, ty - 3, "m", 2); P.l(tx + 1, ty, tx + 3, ty - 2, "M"); P.r(tx - 1, ty + 1, 2, 2, "g") }
    if (kind === "axe") P.g(tx - 3, ty - 1, "..mmm.\n.mmmmM\nmmmmmM\nmmmmMM\n.mMM..")
    return
  }
  if (kind === "staff") {
    if (dir === "fwd") { P.l(hx - 13, hy, hx + 4, hy, "W", 2); P.l(hx - 13, hy, hx + 4, hy, "w"); P.e(hx - 14, hy, 2, 2, "y"); P.p(hx - 15, hy - 1, "x"); return }
    const top = dir === "up" ? hy - 16 : hy - 13
    P.l(hx, top, hx, hy + 8, "W", 2); P.l(hx, top, hx, hy + 8, "w"); P.e(hx, top - 2, 2, 2, "y"); P.p(hx - 1, top - 3, "x"); P.p(hx + 1, top - 1, "g")
    return
  }
  if (kind === "spear") {
    if (dir === "fwd") { P.l(hx - 14, hy, hx + 5, hy, "W", 2); P.l(hx - 14, hy, hx + 5, hy, "w"); P.g(hx - 18, hy - 1, ".m..\nmmMM\n.M.."); return }
    const top = dir === "up" ? hy - 18 : hy - 15
    P.l(hx, top, hx, hy + 9, "W", 2); P.l(hx, top, hx, hy + 9, "w"); P.g(hx - 1, top - 4, ".m.\nmmM\nmmM\n.M."); P.r(hx - 1, top, 3, 1, "g")
    return
  }
  if (kind === "axe") {
    if (dir === "fwd") { P.l(hx - 9, hy, hx + 3, hy, "W", 2); P.l(hx - 9, hy, hx + 3, hy, "w"); P.g(hx - 12, hy - 1, "mmmM\nmmmM\nmmM.\n.mM.\n..M."); return }
    const top = dir === "up" ? hy - 12 : hy - 9
    P.l(hx, top, hx, hy + 4, "W", 2); P.l(hx, top, hx, hy + 4, "w")
    if (left) P.g(hx - 7, top - 2, ".mm.....\nmmmm....\nmmmmmMMM\nmmmmmmMM\nmmmmmMMM\nmmmm....\n.MM.....")
    else P.g(hx, top - 2, ".....mm.\n....mmmm\nMMMmmmmm\nMMmmmmmm\nMMMmmmmM\n....mmmM\n.....MM.")
    P.p(hx, top - 3, "M")
    return
  }
  if (kind === "bow") {
    const x = dir === "fwd" ? hx - 3 : hx + 2 * s
    const b = x + 3 * s                                                             // the bow bends away from the body
    P.l(x, hy - 10, b, hy - 5, "W", 2); P.l(b, hy - 5, b, hy + 5, "W", 2); P.l(b, hy + 5, x, hy + 10, "W", 2)
    P.l(x, hy - 10, b, hy - 5, "w"); P.l(b, hy - 4, b, hy + 4, "w"); P.p(b, hy, "g")
    P.l(x, hy - 10, x, hy + 10, "M")
    if (dir === "fwd") P.l(x - 9, hy, x + 3, hy, "w")                                // an arrow on the string
  }
}
function rpgShield(P, view) {
  if (view === "side") { P.r(5, 18, 4, 12, "a"); P.l(5, 18, 5, 29, "A"); P.l(8, 18, 8, 29, "o"); P.r(5, 18, 4, 1, "g"); P.r(5, 29, 4, 1, "g"); return }
  if (view === "up") { P.poly([18, 18, 27, 18, 27, 26, 22, 31, 18, 26], "W"); P.poly([19, 19, 26, 19, 26, 26, 22, 30, 19, 26], "w"); P.l(22, 19, 22, 29, "W"); return }
  P.poly([2, 18, 12, 18, 12, 26, 7, 32, 2, 26], "g")
  P.poly([3, 19, 11, 19, 11, 26, 7, 31, 3, 26], "a"); P.poly([3, 19, 7, 19, 7, 31, 3, 26], "A")
  P.r(6, 21, 3, 6, "g"); P.r(4, 23, 7, 2, "g"); P.p(7, 23, "G")
}

// a small gold crown with a jewel (role "crown")
function rpgCrown(P, view) {
  if (view === "side") { P.g(6, 0, "ћ...ћ...ћ..\nћћ.ћћћ.ћћ..\nћћћђћћћћћћ.\nЋЋЋЋЋЋЋЋЋЋ.") ; return }
  P.g(9, 1, "ћ....ћћ....ћ\nћћ..ћћћћ..ћћ\nћћћћћ" + (view === "down" ? "ђђ" : "ћћ") + "ћћћћћ\nЋЋЋЋЋЋЋЋЋЋЋЋ")
}

// a tall pointed hat with a bent tip (role "hat"): witches and wizards
function rpgHat(P, view) {
  if (view === "side") {
    P.g(-1, 0, [
      "............џЏ........",
      "...........џџЏ........",
      "..........џџџЏ........",
      ".........џџџџЏЏ.......",
      ".........ѓѓѓѓѓѓ.......",
      "..џџџџџџџџџџџџџџџџЏЏ..",
      ".ЏЏЏЏЏЏЏЏЏЏЏЏЏЏЏЏЏЏЏЏ.",
    ].join("\n"))
    return
  }
  P.g(1, 0, [
    "...............џЏЏ..........",
    ".............џџџџЏ..........",
    "............џџџџџЏЏ.........",
    "..........џџџџџџџџЏЏ........",
    "........џџџџџџџџџџџЏЏ.......",
    "......ѓѓѓѓѓѓѓѓѓѓѓѓѓѓѓѓ......",
    "..џџџџџџџџџџџџџџџџџџџџџџЏЏ..",
    ".ЏЏЏЏЏЏЏЏЏЏЏЏЏЏЏЏЏЏЏЏЏЏЏЏЏЏ.",
  ].join("\n"))
}

function rpgEars(P, view) {
  if (view === "side") { P.g(12, 7, "....s\n...sS\n..ssS\n.sSs.\n.ss..") ; return }
  P.sg(1, 7, "s....\nss...\n.sSs.\n..sSs\n...ss")
}

function rpgBackItem(P, view, item) {
  if (item === "lute") {
    if (view === "down") {
      P.l(3, 4, 7, 15, "W", 2); P.l(3, 4, 6, 14, "w")
      P.r(1, 1, 4, 4, "V"); P.p(1, 1, "g"); P.p(4, 2, "g"); P.p(1, 3, "g")
    } else if (view === "up") {
      P.l(17, 17, 22, 4, "W", 2); P.l(18, 16, 22, 5, "w")
      P.p(19, 13, "V"); P.p(20, 10, "V"); P.p(21, 7, "V")                         // frets
      P.poly([21, 4, 25, 0, 27, 1, 23, 5], "V"); P.p(24, 1, "g"); P.p(26, 2, "g"); P.p(22, 3, "g")
      P.e(15, 26, 6, 5, "V"); P.e(15, 20, 4, 4, "V")                              // pear-shaped body
      P.e(15, 26, 5, 4, "W"); P.e(15, 20, 3, 3, "W"); P.r(11, 20, 9, 5, "W")
      P.l(11, 25, 11, 22, "w"); P.l(12, 21, 13, 19, "w"); P.p(12, 26, "w")         // rim light, top left
      P.p(14, 17, "G"); P.p(16, 17, "G"); P.p(14, 26, "G"); P.p(16, 26, "G")         // string ends
      for (let y = 18; y <= 25; y += 2) { P.p(14, y, "G"); P.p(16, y + 1, "G") }      // faint strings
      P.e(15, 22, 2, 2, "V"); P.r(15, 22, 1, 1, "k"); P.e(15, 22, 2, 2, "G", true)     // rosette
      P.r(12, 28, 7, 1, "V"); P.r(13, 27, 5, 1, "G")                              // bridge
    } else {
      P.l(20, 15, 21, 3, "W", 2); P.l(20, 14, 20, 4, "w"); P.p(21, 9, "V"); P.p(21, 6, "V")
      P.poly([20, 3, 21, 0, 24, 0, 23, 3], "V"); P.p(22, 0, "g"); P.p(23, 2, "g")
      P.e(21, 26, 4, 5, "V"); P.e(21, 20, 3, 4, "V")
      P.e(21, 26, 3, 4, "W"); P.e(21, 20, 2, 3, "W"); P.r(19, 20, 5, 6, "W")
      P.l(19, 19, 19, 27, "w"); P.p(20, 18, "w"); P.r(23, 22, 1, 6, "V")
      P.r(20, 21, 2, 2, "V"); P.p(21, 22, "k"); P.r(19, 27, 4, 1, "V"); P.l(20, 17, 20, 26, "G")
    }
  } else if (item === "sword") {
    if (view === "down") { P.l(3, 2, 6, 14, "L", 2); P.r(1, 0, 5, 2, "g"); P.p(3, 1, "G") }
    else if (view === "up") { P.l(8, 30, 22, 4, "L", 2); P.l(9, 29, 21, 5, "l"); P.r(21, 1, 4, 4, "G"); P.l(19, 5, 24, 7, "g", 1); P.r(7, 29, 3, 3, "g") }
    else { P.l(22, 2, 18, 30, "L", 2); P.r(21, 0, 3, 3, "g"); P.p(22, 3, "G") }
  }
}

// satchel on a strap over one shoulder
function rpgBag(P, view) {
  if (view === "down") { P.l(10, 17, 17, 25, "L"); P.g(16, 24, "LLLLL\nLlllL\nlllll\nlgllL\nLLLLL") }
  else if (view === "up") { P.l(19, 17, 12, 25, "L"); P.g(8, 24, "LLLLL\nlllll\nlllll\nllllL\nLLLLL") }
  else { P.l(11, 17, 15, 24, "L"); P.g(12, 24, "LLLLL\nlllll\nglllL\nlllll\nLLLL.") }
}

function rpgArmFront(P, side, hand, A, o) {
  const sx = side ? 22 : 7, [hx, hy] = hand
  if (hx === sx && hy === 26) {
    P.r(sx - 1, 18, 3, 8, A[0]); if (!side) P.r(6, 18, 1, 7, A[1])
    if (o.outfit === "shirt") { P.r(sx - 1, 21, 3, 1, "T"); P.r(sx - 1, 22, 3, 4, "L"); P.r(side ? sx + 1 : sx - 1, 22, 1, 4, "l"); P.r(sx - 1, 23, 3, 1, "l") }
  } else {
    P.l(sx, 19, hx, hy - 1, A[0], 3); P.l(sx - (side ? 0 : 1), 19, hx - (side ? 0 : 1), hy - 1, side ? A[0] : A[1])
  }
  if (o.outfit === "robe" || o.outfit === "coat") { P.r(hx - 2, hy - 2, 5, 2, "T"); P.r(hx - 2, hy - 1, 5, 1, "g") }
  P.r(hx - 1, hy, 3, 2, A[2]); P.p(side ? hx + 1 : hx - 1, hy + 1, A[2] === "b" ? (side ? "B" : "b") : "S")
}

// blades: drawn from the hand; `left` mirrors them so they curve outwards on the viewer's left
const RPG_BLADES = {
  down: "m.\nmM\n.mM\n.mM\n..m", long: "m.......\nmM......\n.mM.....\n..mM....\n..mM....\n...mM...\n....mM..\n.....mM.\n......m.",
  up: "..m\n.Mm\n.Mm\nMm.\nm..", fwd: "mmmmm\n.MMMM",
  side: ".m\nmM\nmM\nm.", sidelong: ".m\nmM\nmM\nmM\nmM.\n.mM\n..m",
}
function rpgBladeGrid(P, x, y, key, left) {
  const rows = RPG_BLADES[key].split("\n"), w = Math.max(...rows.map((r) => r.length))
  if (!left) return P.g(x, y, rows.join("\n"))
  P.g(x - w + 1, y, rows.map((r) => [...r.padEnd(w, ".")].reverse().join("")).join("\n"))
}
function rpgBlade(P, hand, dir, opt = {}) {
  const [hx, hy] = hand, left = !!opt.left, long = !!opt.long
  const out = (dx) => hx + (left ? -dx : dx)
  if (dir === "up") { P.r(hx - 1, hy - 1, 3, 1, "G"); P.p(hx, hy + 2, "g"); rpgBladeGrid(P, out(-2), hy - (long ? 8 : 6), "up", left); if (long) rpgBladeGrid(P, out(-2), hy - 6, "up", left) }
  else if (dir === "fwd") { P.r(hx - 2, hy - 1, 1, 3, "G"); P.g(hx - (long ? 9 : 7), hy, long ? "mmmmmmm\n.MMMMMM" : RPG_BLADES.fwd) }
  else if (dir === "side") { P.p(hx, hy - 1, "g"); P.r(hx - 1, hy + 1, 3, 1, "G"); P.g(hx - 2, hy + 2, RPG_BLADES[long ? "sidelong" : "side"]) }
  else { P.r(hx - 1, hy + 1, 3, 1, "G"); P.p(hx, hy, "g"); rpgBladeGrid(P, hx, hy + 2, long ? "long" : "down", left) }
}

function rpgEffects(c, pose) {
  const fx = pose.fx
  if (fx) {
    const n = Math.ceil(Math.abs(fx.a1 - fx.a0) / 3)
    for (let j = 0; j <= n; j++) {
      const a = ((fx.a0 + ((fx.a1 - fx.a0) * j) / n) * Math.PI) / 180
      const tail = j / n
      const rs = fx.faint ? [fx.r] : tail < 0.25 ? [fx.r] : [fx.r, fx.r - 1, fx.r - 2]
      rs.forEach((r, q) => {
        const X = Math.round(fx.cx + r * Math.cos(a)), Y = Math.round(fx.cy + r * Math.sin(a))
        if (X >= 0 && X < RPG_W && Y >= 0 && Y < RPG_H) c.px(X, Y, fx.faint || q === 2 ? "m" : "x")
      })
    }
  }
  for (const [x, y] of pose.sparks || []) {
    c.px(x, y, "x"); c.px(x - 1, y, "y"); c.px(x + 1, y, "y"); c.px(x, y - 1, "y"); c.px(x, y + 1, "y")
  }
}

// ---------- torsos (front/back share them; side has its own) ----------
function rpgTorso(P, o, view, flap) {
  const back = view === "up"
  if (o.outfit === "vest") {
    P.r(9, 17, 12, 13, "T")
    if (!back) {
      P.r(12, 18, 6, 8, "t"); P.r(16, 18, 2, 8, "T")
      P.r(10, 18, 2, 8, "L"); P.r(18, 18, 2, 8, "L"); P.r(10, 18, 1, 7, "l")
      P.sr(9, 19, 1, 7, "k")
      P.r(9, 26, 12, 2, "L"); P.r(9, 26, 12, 1, "l"); P.r(14, 26, 2, 2, "g"); P.p(15, 27, "G")
    } else P.r(9, 26, 12, 2, "L")
    P.g(9, 28, "TTTTTTTTTTTT\nT.TTT.TT.TT.")
  } else if (o.outfit === "shirt") {
    P.r(9, 17, 12, 10, "t"); P.r(18, 17, 3, 10, "T"); P.sr(9, 19, 1, 7, "k")
    if (!back) P.r(14, 19, 1, 6, "T"); else P.r(14, 18, 1, 8, "T")
    P.r(9, 26, 12, 2, "L"); P.r(9, 26, 12, 1, "l"); if (!back) { P.r(14, 26, 2, 2, "g"); P.p(15, 27, "G") }
    P.r(9, 28, 12, 2, "p"); P.r(14, 29, 2, 1, "P")
  } else if (o.outfit === "robe") {
    P.poly([9, 17, 21, 17, 24, 39, 6 - flap, 39], "t")
    P.poly([17, 17, 21, 17, 24, 39, 19, 39], "T")
    P.r(10, 17, 10, 8, back ? "t" : "T"); if (!back) P.r(11, 18, 4, 5, "t")
    P.sr(9, 19, 1, 6, "k")
    P.r(9, 25, 12, 1, "g"); P.r(9, 26, 12, 1, "G")
    if (!back) P.l(15, 27, 15, 38, "g")
    P.l(6 - flap, 38, 23, 38, "g"); P.l(7 - flap, 37, 23, 37, "G")
  } else if (o.outfit === "coat") {
    if (back) {
      P.poly([8, 17, 22, 17, 26, 39, 4 - flap, 39], "t"); P.poly([17, 17, 22, 17, 26, 39, 20, 39], "T")
      P.l(15, 27, 15, 37, "T"); P.l(11, 28, 9, 37, "T")
      P.r(9, 25, 12, 1, "g"); P.r(9, 26, 12, 1, "G")
      P.l(4 - flap, 38, 26, 38, "g"); P.l(5 - flap, 37, 25, 37, "G"); P.g(7, 35, "g.....g.....g.....g")
    } else {
      P.poly([10, 26, 20, 26, 21, 36, 9, 36], "P")                     // dark under-skirt
      P.r(10, 17, 10, 9, "L"); P.r(10, 17, 4, 8, "l"); P.r(17, 17, 3, 9, "P")
      P.g(13, 18, "g..g\n.gg.\ng..g\n.gg.\ng..g\n.gg.")        // gold lacing
      P.r(9, 25, 12, 1, "g"); P.r(9, 26, 12, 1, "G"); P.p(14, 25, "x")
      P.poly([7, 16, 11, 16, 11, 26, 10, 39, 4 - flap, 39], "t")       // coat panels, open in front
      P.poly([19, 16, 23, 16, 26, 39, 20, 39, 19, 26], "T"); P.l(21, 18, 24, 38, "t")
      P.l(11, 17, 11, 25, "g"); P.l(11, 26, 10, 38, "g"); P.l(19, 17, 19, 25, "g"); P.l(19, 26, 20, 38, "g")
      P.l(4 - flap, 38, 10, 38, "g"); P.l(20, 38, 26, 38, "g")
      P.sr(8, 16, 4, 1, "g")                                           // collar trim
    }
  } else if (o.outfit === "armor") {
    P.r(9, 17, 12, 12, "A"); P.r(10, 18, 9, 7, "a"); P.r(17, 18, 2, 7, "A")
    P.sr(9, 19, 1, 7, "k")
    if (!back) {
      P.r(10, 17, 10, 1, "g"); P.l(11, 19, 14, 22, "g"); P.l(18, 19, 15, 22, "g")
      P.g(13, 21, ".gg.\ngGGg\n.gg.\n.GG."); P.p(11, 23, "G"); P.p(18, 23, "G")
    }
    else { P.r(14, 19, 2, 6, "o"); P.p(12, 21, "g"); P.p(17, 21, "g") }
    P.r(9, 25, 12, 1, "g"); P.r(9, 26, 12, 1, "G")
    P.g(9, 27, "AaAAaAAaAAaA\nAaAgaAAagAaA\nA.aA.AA.Aa.A")
  }
}

function rpgPauldrons(P) { P.sg(2, 14, "..ggg..\n.gaaag.\ngaaaAAg\ngaAAAAg\n.gggggg\n.gaAAg.\n..gggg.") }

function rpgScarf(P, o, view) {
  if (!o.scarf) return
  if (o.scarf === "big") {
    P.r(8, 14, 14, 4, "f"); P.r(8, 17, 14, 1, "F"); P.l(9, 16, 20, 16, "F"); P.r(19, 14, 3, 3, "F"); P.p(8, 14, "F")
    if (view === "down") { P.g(8, 17, "fffF\nffFF\n.fF.\n.ffF\n.fF.\n..F.\n"); P.g(12, 18, "fF\n.fF\n.fF\n..F") }
    if (view === "up") { P.g(16, 17, "ffF\nfffF\n.ffF\n.fF.\n.ffF\n..F.") }
    return
  }
  P.r(11, 15, 8, 3, "f"); P.r(12, 17, 6, 1, "F"); P.p(14, 16, "F")
  if (view === "down") { P.g(15, 17, "fF\nfF\n.fF\n.F") }
}

// ---------- the views ----------
function rpgDrawFront(c, pose, o) {
  const P = rpgPen(c, pose.dy), A = RPG_ARMS[o.outfit]
  const raised = (h) => h[1] < 22
  const blade = (s, h) => {
    if (RPG_WEAPONS.includes(o.weapon) && s === 1 && raised(h)) rpgWeapon(P, h, pose.blade, o.weapon)
    if (o.weapon === "dagger" && s === 1) rpgBlade(P, h, pose.blade)
    if (o.weapon === "twin") rpgBlade(P, h, s === 1 ? pose.blade : "down", { long: true, left: s === 0 })
  }
  const arm = (s) => { rpgArmFront(P, s, pose.hands[s], A, o); blade(s, pose.hands[s]) }
  if (o.wings) rpgWings(c, P, "down", o.wings)
  if (o.tail) rpgTail(P, "down", o.tail, pose.flap)
  rpgBackItem(P, "down", o.back)
  if (o.cloak) rpgCloakDrape(P, "D", "C", pose.flap, o.cloak === "long")
  if (o.cloak && o.cloakTrim) {
    const L = o.cloak === "long" ? 4 : 0
    P.l(4, 31 + L, 9, 32 + L, "g"); P.l(20, 32 + L, 26, 31 + L, "g"); P.p(5, 28 + L, "g"); P.p(24, 28 + L, "g"); P.p(7, 25 + L, "g"); P.p(22, 25 + L, "g")
  }
  if (o.hair === "long") rpgLongHair(P, "down", o.hairLen)
  rpgLegsFront(c, pose.feet, false, o)
  rpgTorso(P, o, "down", pose.flap)
  if (o.back === "bag") rpgBag(P, "down")
  else if (o.back !== "none") { P.l(11, 18, 19, 26, "L"); P.p(13, 20, "g"); P.p(17, 24, "g") }
  ;[0, 1].forEach((s) => { if (!raised(pose.hands[s])) arm(s) })
  if (o.cloak && o.outfit !== "armor") {
    P.g(5, 15, "..CccC\n.CcccC\nCccccC\nCcccCD\nDC.CD.")
    P.g(19, 15, "CcccC.\nCcccC.\nCccccC\nDCcccC\n.DC.CD")
    P.r(9, 15, 12, 2, "C"); P.r(9, 15, 12, 1, "c")
  }
  rpgScarf(P, o, "down")
  P.r(13, 15, 4, 2, "S")
  if (o.hair === "bald") rpgBald(P); else rpgHairBack(P, "down", o.hair)
  P.r(8, 8, 14, 6, "s"); P.r(9, 14, 12, 1, "s"); P.r(11, 15, 8, 1, "s")
  P.r(20, 8, 2, 6, "S"); P.r(9, 14, 1, 1, "S"); P.r(19, 14, 2, 1, "S"); P.r(17, 15, 2, 1, "S")
  if (o.hair === "long" || rpgTied(o.hair)) {
    P.r(6, 5, 18, 3, "h")
    P.g(7, 8, "hhhhhhhHhhhhhhhh\nhhhH.hhH.hhhHhh.\nhH....h.....hH..")
    P.l(9, 4, 12, 3, "i"); P.l(15, 3, 18, 4, "i")
    if (rpgTied(o.hair)) P.sg(6, 9, "hh\nhH\nhh\nHh\n.H"); else P.sg(5, 9, "hh\nhH\nhh\nHh\nHh\nhh\nhH\nhh\nHh\nhH\n.h\n.H")
  } else if (o.hair === "bald") {
    P.sg(6, 10, "s\nS")                                        // ears show on a bare head
  } else {
    P.r(6, 5, 18, 3, "h")
    P.g(7, 8, "hhhhHhhhhhhhHhhh\nhH.hhH.hhHh.hhH.\nH...h..H.h...h..\n.........H......")
    P.l(9, 4, 12, 3, "i"); P.l(14, 3, 17, 4, "i"); P.p(19, 5, "i"); P.p(8, 6, "i")
    P.sg(6, 9, "hh\nhH\nhh\nHh\nHh\n.H")
  }
  if (o.ears === "elf") rpgEars(P, "down")
  if (o.ears === "cat") rpgCatEars(P, "down")
  rpgHairExtra(P, "down", o.hair)
  if (o.hood) rpgHood(P, "down")
  if (o.horns) rpgHorns(P, "down")
  if (o.crown) rpgCrown(P, "down")
  if (o.halo) rpgHalo(P, "down")
  if (o.hat) rpgHat(P, "down")
  if (o.outfit === "armor") rpgPauldrons(P)
  if (pose.eyes === "shut") P.sg(10, 12, "EE"); else P.sg(10, 11, "EE\neE")
  P.r(14, 14, 2, 1, "S")
  if (o.beard) rpgBeard(P, "down", o.beard)
  const h1 = pose.hands[1]
  if (RPG_WEAPONS.includes(o.weapon) && !raised(h1)) { rpgWeapon(P, h1, pose.blade, o.weapon); P.r(h1[0] - 1, h1[1] - 1, 3, 2, A[2]) }
  if (o.shield) rpgShield(P, "down")
  ;[0, 1].forEach((s) => { if (raised(pose.hands[s])) arm(s) })
  rpgEffects(c, pose)
}

function rpgDrawBack(c, pose, o) {
  const P = rpgPen(c, pose.dy), A = RPG_ARMS[o.outfit]
  const busy = pose.hands[0][0] !== 7 || pose.hands[0][1] !== 26
  const arm = (s) => {
    rpgArmFront(P, s, pose.hands[s], A, o)
    if (o.weapon === "dagger" && s === 0 && busy) rpgBlade(P, pose.hands[0], pose.blade, { left: true })
    if (RPG_WEAPONS.includes(o.weapon) && s === 0) rpgWeapon(P, pose.hands[0], pose.blade, o.weapon, true)
    if (o.weapon === "twin") rpgBlade(P, pose.hands[s], s === 0 ? pose.blade : "down", { long: true, left: s === 0 })
  }
  if (o.cloak) rpgCloakDrape(P, "C", "D", pose.flap, o.cloak === "long")
  rpgLegsFront(c, pose.feet, true, o)
  rpgTorso(P, o, "up", pose.flap)
  ;[0, 1].forEach((s) => { if (pose.hands[s][1] >= 22) arm(s) })
  if (o.cloak) {
    const L = o.cloak === "long" ? 5 : 0
    P.poly([6, 15, 24, 15, 25, 31 + L, 4, 31 + L], "C")
    P.g(4, 31 + L, "C.CC.CC.CCC.CC.CC.CCC\n..C...C..C....C...C..")
    P.l(6, 16, 5, 30 + L, "c"); P.l(7, 17, 7, 29 + L, "c"); P.l(11, 20, 10, 31 + L, "D"); P.l(19, 20, 20, 31 + L, "D"); P.l(15, 22, 15, 32 + L, "D")
    P.r(8, 14, 14, 3, "c"); P.r(8, 16, 14, 1, "C")
    if (o.cloakTrim) {                                     // gold embroidery: hem band and a leaf emblem
      P.l(4, 33 + L, 25, 33 + L, "g"); P.g(5, 31 + L, "g.g...g.g...g.g...g.g")
      P.g(11, 27, "g..g..g\n.gGgGg.\n..ggg..\n...G...\n...g...")
    }
  }
  if (o.back === "bag") rpgBag(P, "up"); else rpgBackItem(P, "up", o.back)
  rpgScarf(P, o, "up")
  if (o.hair === "long") { rpgHairBack(P, "up", "long"); rpgLongHair(P, "up", o.hairLen) }
  else if (o.hair === "bald") rpgBald(P)
  else rpgHairBack(P, "up", o.hair)
  rpgHairExtra(P, "up", o.hair)
  if (o.ears === "elf") rpgEars(P, "up")
  if (o.ears === "cat") rpgCatEars(P, "up")
  if (o.tail) rpgTail(P, "up", o.tail, pose.flap)
  if (o.shield) rpgShield(P, "up")
  if (o.hood) rpgHood(P, "up")
  if (o.horns) rpgHorns(P, "up")
  if (o.wings) rpgWings(c, P, "up", o.wings)
  if (o.crown) rpgCrown(P, "up")
  if (o.halo) rpgHalo(P, "up")
  if (o.hat) rpgHat(P, "up")
  if (o.outfit === "armor") rpgPauldrons(P)
  ;[0, 1].forEach((s) => { if (pose.hands[s][1] < 22) arm(s) })
  rpgEffects(c, pose)
}

function rpgDrawSide(c, pose, o) {
  const P = rpgPen(c, pose.dy), dy = pose.dy, flap = pose.flap, A = RPG_ARMS[o.outfit]
  const [hx, hy] = pose.hand
  const armUp = hy < 22
  const L = o.cloak === "long" ? 4 : 0
  if (o.wings) rpgWings(c, P, "side", o.wings)
  if (o.tail) rpgTail(P, "side", o.tail, flap)
  if (o.back !== "lute" && o.back !== "bag") rpgBackItem(P, "side", o.back)
  if (o.cloak) {
    P.poly([13, 16, 19, 16, 23, 23, 25 + flap, 30 + L, 24 + flap, 34 + L, 22, 31 + L, 20 + flap, 34 + L, 18, 31 + L, 16, 34 + L, 14, 31 + L, 12, 33 + L], "D")
    P.l(19, 18, 24 + flap, 31 + L, "C"); P.l(17, 20, 19, 32 + L, "C")
    if (o.cloakTrim) { P.l(14, 32 + L, 24 + flap, 32 + L, "g"); P.g(16, 29 + L, "g.g.g.g") }
  }
  if (o.back === "lute") rpgBackItem(P, "side", o.back)
  const leg = (fx, k, kb, kd) => {
    const fy = 40
    c.line(14, 30 + dy, fx + 1, fy - 3, k, 3)
    c.rect(fx - 1, fy - 3, 4, 3, kb); c.px(fx - 2, fy - 1, kb); c.hline(fx - 2, fy, 5, kd)
    c.px(fx + 2, fy - 3, kd)
  }
  leg(pose.far, "P", "B", "B")
  if (o.weapon === "twin") rpgBlade(P, [17, 26], "side", { long: true })   // far hand's blade, behind
  // torso
  if (o.outfit === "vest") {
    P.r(10, 17, 8, 12, "T"); P.r(10, 18, 3, 8, "t"); P.r(15, 18, 3, 8, "L")
    P.r(10, 26, 8, 2, "L"); P.r(10, 26, 8, 1, "l"); P.r(10, 26, 2, 2, "g"); P.p(11, 27, "G")
    P.g(9, 28, "TTTTTTTTTT\n.TT.TTT.T.")
  } else if (o.outfit === "shirt") {
    P.r(10, 17, 8, 11, "t"); P.r(15, 17, 3, 11, "T")
    P.r(10, 26, 8, 2, "L"); P.r(10, 26, 8, 1, "l"); P.r(10, 26, 2, 2, "g")
    P.r(10, 28, 8, 2, "p")
  } else if (o.outfit === "armor") {
    P.r(10, 17, 8, 11, "A"); P.r(10, 18, 4, 7, "a"); P.l(10, 20, 13, 23, "g")
    P.r(10, 25, 8, 1, "g"); P.r(10, 26, 8, 1, "G")
    P.g(9, 27, "AaAAaAAaA\nAgaAAagAA\n.aA.AA.a.")
  }
  if (o.outfit === "coat") {
    P.poly([13, 16, 18, 16, 21, 26, 24 + flap, 38, 14, 38, 13, 26], "t"); P.poly([16, 16, 18, 16, 21, 26, 24 + flap, 38, 19, 38], "T")
    P.l(14, 27, 14, 37, "g"); P.l(14, 38, 24 + flap, 38, "g"); P.g(16, 35, "g...g")
  }
  leg(pose.near, "p", "b", "B")
  if (o.outfit === "coat") {
    P.r(10, 17, 5, 9, "L"); P.r(10, 17, 2, 8, "l"); P.g(11, 18, "g.\n.g\ng.\n.g\ng.")
    P.r(10, 25, 6, 1, "g"); P.r(10, 26, 6, 1, "G"); P.poly([10, 27, 15, 27, 15, 32, 10, 31], "P")
  }
  if (o.outfit === "robe") {
    P.poly([10, 17, 18, 17, 21, 39, 7 - flap, 39], "t"); P.poly([15, 17, 18, 17, 21, 39, 17, 39], "T")
    P.r(10, 18, 3, 6, "T"); P.r(10, 25, 8, 1, "g"); P.r(10, 26, 8, 1, "G")
    P.l(7 - flap, 38, 21, 38, "g"); P.l(8 - flap, 37, 21, 37, "G")
  }
  if (o.back === "bag") rpgBag(P, "side")
  const arm = () => {
    P.l(13, 18, hx, hy - 1, A[0], 2); P.l(13, 18, hx, hy - 2, A[1])
    if (o.outfit === "shirt") { const mx = Math.round((13 + hx) / 2), my = Math.round((18 + hy) / 2); P.l(mx, my, hx, hy - 1, "L", 2) }
    if (o.outfit === "robe" || o.outfit === "coat") { P.r(hx - 2, hy - 3, 4, 2, "T"); P.r(hx - 2, hy - 2, 4, 1, "g") }
    P.r(hx - 1, hy - 1, 3, 2, A[2])
    if (o.weapon === "dagger") rpgBlade(P, [hx, hy - 1], pose.blade === "down" ? "side" : pose.blade)
    if (RPG_WEAPONS.includes(o.weapon) && armUp) rpgWeapon(P, [hx, hy - 1], pose.blade, o.weapon)
    if (o.weapon === "twin") rpgBlade(P, [hx, hy - 1], pose.blade === "down" ? "side" : pose.blade, { long: true })
  }
  if (o.shield) rpgShield(P, "side")
  if (!armUp || hx > 15) arm()
  if (o.cloak && o.outfit !== "armor") P.g(9, 15, "..CccccC..\n.CccccccC.\nCccccccccC\nCcccccccCD\nDCCcCCcCD.\n.D..D..D..")
  const sidePauldron = () => { if (o.outfit === "armor") { P.r(10, 17, 8, 1, "g"); P.g(10, 15, "..gggg..\n.gaaaag.\ngaaaAAAg\ngaAAAAAg\n.gggggg.\n..gaAg..\n..ggg...") } }
  if (o.scarf === "big") { P.r(7, 13, 9, 4, "f"); P.r(7, 16, 9, 1, "F"); P.l(8, 15, 14, 15, "F"); P.g(15, 13, "ffF..\nfFFf.\n.FfFF\n..fF.\n...F.") }
  else if (o.scarf) { P.r(9, 14, 6, 2, "f"); P.p(9, 15, "F") }
  else P.r(10, 14, 4, 2, "S")
  if (o.hair === "long") {
    const B = o.hairLen || 31
    P.poly([13, 4, 22, 5, 25, 14, 25, B - 4, 22, B + 1, 18, B - 1, 17, 22, 16, 15], "h")
    P.l(19, 9, 20, B - 2, "H"); P.l(23, 12, 23, B - 4, "H"); P.l(17, 12, 18, B - 6, "H"); P.l(21, 7, 22, 20, "i")
  }
  if (RPG_WEAPONS.includes(o.weapon) && !armUp) { rpgWeapon(P, [hx, hy - 1], "side", o.weapon); P.r(hx - 1, hy - 1, 3, 2, A[2]) }
  // head
  if (o.hair === "bald") { P.e(15, 8, 8, 7, "S"); P.e(14, 8, 8, 7, "s"); P.e(14, 7, 7, 6, "s"); P.l(8, 3, 11, 2, "x"); P.g(14, 9, "s\nsS\nS") }
  else {
    P.e(15, 8, 8, 7, "H"); P.e(14, 8, 8, 7, "h"); P.e(14, 7, 7, 6, "h")
    if (o.hair !== "long" && !rpgTied(o.hair)) {
      P.g(10, 0, ".H..H.H\nHhHHhHhH")
      P.g(21, 4, ".HH\nhhhH\nhhhhH\nhhhH.\nhhhhH\nhhH..\nhH")
    }
    if (o.hair === "spiky") { P.g(8, 0, "..H...H...H.\n.HhH.HhH.HhH"); P.g(17, 9, "....hhH\n...hhhH\n..hhhhH\n.hhhhH.\nhhhhH..\nhhH.H..\n.H....."); P.g(13, 13, "hH\nhhH\n.H") }
  }
  P.r(5, 8, 8, 6, "s"); P.r(6, 14, 6, 1, "s"); P.p(4, 11, "s"); P.r(11, 8, 2, 6, "S"); P.p(7, 14, "S")
  if (o.hair !== "bald") {
    P.r(4, 5, 12, 3, "h")
    P.g(4, 8, o.hair === "long" || rpgTied(o.hair) ? "hhhhhhHhh\nhhH.hhhH.\nh....H..." : "hhhhhHhhh\nHh.hH.hH.\nh...h..H.")
    if (o.hair === "long") { P.r(11, 9, 4, 10, "h"); P.r(14, 9, 1, 7, "H"); P.r(12, 10, 1, 4, "H") }
    else if (rpgTied(o.hair)) P.g(11, 9, "hhhH\nhhH.\nhH..")
    else P.g(11, 9, "hhhH\nhhHh\nhhhH\nhHhH\nhhH.\nhH..\n.H..")
    P.l(7, 3, 11, 2, "i"); P.l(13, 3, 16, 4, "i"); P.p(6, 5, "i")
  }
  sidePauldron()
  if (o.ears === "elf") rpgEars(P, "side")
  if (o.ears === "cat") rpgCatEars(P, "side")
  rpgHairExtra(P, "side", o.hair)
  if (o.hood) rpgHood(P, "side")
  if (o.horns) rpgHorns(P, "side")
  if (o.crown) rpgCrown(P, "side")
  if (o.halo) rpgHalo(P, "side")
  if (o.hat) rpgHat(P, "side")
  if (pose.eyes === "shut") P.g(6, 12, "EE"); else P.g(6, 11, "EE\neE")
  P.p(5, 13, "S")
  if (o.beard) rpgBeard(P, "side", o.beard)
  if (armUp && hx <= 15) arm()
  rpgEffects(c, pose)
}

function rpgDraw(c, view, pose, o) {
  if (view === "down") rpgDrawFront(c, pose, o)
  else if (view === "up") rpgDrawBack(c, rpgMirror(pose), o)
  else rpgDrawSide(c, pose, o)
}

// ---------- presets: the reference characters ----------
const RPG_PRESETS = {
  lorian: {},                                              // the defaults: bard with lute and dagger
  benja: {                                                 // young adventurer: spiky blond hair, big blue scarf, satchel
    hair: "spiky", outfit: "shirt", scarf: "big", back: "bag", weapon: "none", cloak: false,
    colors: { hair: ["#c9963f", "#86591f", "#ebc86e"], eyes: ["#4d7fc0", "#18243f"],
      scarf: ["#3f5f8c", "#273c5c"], tunic: ["#e3d3b0", "#a8977a"], pants: ["#5f6638", "#3d4224"] },
  },
  lyra: {                                                  // sorceress: long auburn hair, blue robe with gold trim
    hair: "long", hairLen: 28, outfit: "coat", scarf: false, back: "none", weapon: "none", cloak: false,
    colors: { hair: ["#b5562e", "#76301a", "#dc8350"], eyes: ["#6b5cc0", "#1f1a3a"],
      tunic: ["#5b62ad", "#353a74"], leather: ["#4a3434", "#2a1d1f"], pants: ["#3b2c33", "#22191e"],
      boots: ["#4e3d31", "#30251d"], magic: ["#d8c4ff"] },
  },
  eldrin: {                                                // elf knight: long pale hair, green-gold armor, long cape, twin blades
    hair: "long", hairLen: 26, ears: "elf", outfit: "armor", scarf: false, back: "none", weapon: "twin",
    cloak: "long", cloakTrim: true,
    colors: { hair: ["#dccb8e", "#a08d52", "#f4ecc8"], eyes: ["#4fa05a", "#17301b"],
      armor: ["#6b8a3c", "#45602a", "#2b3d1b"], cloak: ["#4d7a37", "#335726", "#1f3818"],
      pants: ["#45602a", "#2b3d1b"], boots: ["#7f8a3a", "#4d5523"], blade: ["#e9e4d4", "#9a937e"] },
  },
  // ---- royals and townsfolk ----
  king: {                                                  // old king: grey hair, crown, red robe, ermine-trimmed cape
    crown: true, hair: "messy", outfit: "robe", scarf: false, back: "none", weapon: "none", cloak: "long", cloakTrim: true,
    colors: { hair: ["#c8c4bc", "#8a867e", "#eceae4"], cloak: ["#b8283a", "#7e1a28", "#4a0e16"], tunic: ["#6a2a8a", "#45195c"],
      trim: ["#f2efe6", "#b8b2a4"], pants: ["#3a2a4a", "#22182c"], boots: ["#5a3a28", "#36231a"], eyes: ["#5a7ab0", "#1a2238"] },
  },
  queen: {                                                 // queen: long dark hair, crown, violet gown, blue cape
    crown: true, hair: "long", hairLen: 28, outfit: "robe", scarf: false, back: "none", weapon: "none", cloak: "long", cloakTrim: true,
    colors: { hair: ["#3a2418", "#22140c", "#5e3c28"], cloak: ["#2e4e9a", "#20366c", "#122042"], tunic: ["#8a3aa0", "#5a2268"],
      trim: ["#f2d26a", "#a8862e"], pants: ["#4a2a56", "#2c1834"], boots: ["#4a2a56", "#2c1834"], eyes: ["#4a8a5a", "#142a1a"] },
  },
  guard: {                                                 // royal guard: steel plate, blue cape
    outfit: "armor", hair: "messy", scarf: false, back: "none", weapon: "dagger", cloak: true,
    colors: { cloak: ["#4a6db0", "#344f86", "#22355c"], hair: ["#5a3b22", "#3a2414", "#7d5634"], pants: ["#3b4a6e", "#262f48"] },
  },
  maid: {                                                  // townswoman / maid: braid-long blonde hair, green dress, apron
    hair: "long", hairLen: 26, outfit: "coat", scarf: false, back: "bag", weapon: "none", cloak: false,
    colors: { hair: ["#e0c070", "#a6843e", "#f4dc96"], tunic: ["#4f8a5a", "#2f5a38"], leather: ["#e8e0cc", "#b8ae98"], pants: ["#5a4a3a", "#3a2e24"] },
  },
  merchant: {                                              // shopkeeper: grey hair, rust vest, gold scarf
    hair: "messy", outfit: "vest", scarf: true, back: "none", weapon: "none", cloak: false,
    colors: { hair: ["#7a7a7a", "#4a4a4a", "#a0a0a0"], tunic: ["#a3542e", "#6e3820"], scarf: ["#d8a456", "#9a7232"] },
  },
  wizard: {                                                // old wizard: white hair, blue pointed hat and robe, staff-blue magic
    hat: true, hair: "messy", outfit: "robe", scarf: false, back: "none", weapon: "none", cloak: "long", cloakTrim: true,
    colors: { hat: ["#2e4ea0", "#1a2e66", "#e8c860"], hair: ["#e4e2dc", "#a8a49c", "#ffffff"], tunic: ["#3a5ab0", "#24387a"],
      cloak: ["#26346e", "#18224a", "#0e142c"], trim: ["#e8c860", "#a8862e"], pants: ["#2a2e4a", "#181a2c"], boots: ["#4a3a2a", "#2a2018"], magic: ["#a8e0ff"] },
  },
  // ---- villains ----
  necromancer: {                                           // hooded, deathly pale, red eyes, green necromancy
    hood: true, hair: "messy", outfit: "robe", scarf: false, back: "none", weapon: "none", cloak: "long",
    colors: { hair: ["#d6d8d0", "#8e928a", "#f4f6ee"], skin: ["#b9c4b0", "#7f8c79"], eyes: ["#ff4a3a", "#3a0606"],
      cloak: ["#3e3552", "#29213a", "#161220"], tunic: ["#4a2c60", "#2b183b"], trim: ["#8fbf6a", "#4f7a3a"],
      pants: ["#2b2433", "#1a1520"], boots: ["#2f2a36", "#1b171f"], leather: ["#3b3040", "#241c29"], magic: ["#a8ff7a"] },
  },
  darkknight: {                                            // black plate, horns, blood-red cape, twin blades
    horns: true, hair: "spiky", outfit: "armor", scarf: false, back: "none", weapon: "twin", cloak: "long", cloakTrim: true,
    colors: { hair: ["#2a2630", "#141218", "#4a4352"], skin: ["#c9a48f", "#8e6c5a"], eyes: ["#ff3030", "#400808"],
      armor: ["#5a5866", "#383641", "#1f1e26"], cloak: ["#8f1d27", "#601319", "#3a0a0f"], trim: ["#c23b3b", "#721d1d"],
      pants: ["#2b2a33", "#17161c"], boots: ["#3a3844", "#1f1e25"], blade: ["#cfc9e0", "#6a6480"], horns: ["#d8cfc0", "#7a705f"] },
  },
  vampire: {                                               // count of the night: slick black hair, crimson coat, high-collared cape
    hair: "long", hairLen: 24, ears: "elf", outfit: "coat", scarf: false, back: "none", weapon: "dagger", cloak: true,
    colors: { hair: ["#26202e", "#120e17", "#4a3f58"], skin: ["#e8dde0", "#aa98a2"], eyes: ["#e02040", "#3a0410"],
      tunic: ["#8a1a2e", "#55101d"], cloak: ["#2a1e2e", "#1a121d", "#0e0910"], leather: ["#2e2230", "#1a131c"],
      pants: ["#231a26", "#140f16"], boots: ["#2a2030", "#16101a"], trim: ["#d9b54e", "#8a6a28"], blade: ["#e8e0e6", "#9a8a96"] },
  },
  goblin: {                                                // green-skinned sneak with a rusty knife and a sack of loot
    hair: "messy", ears: "elf", outfit: "vest", scarf: false, back: "bag", weapon: "dagger", cloak: false,
    colors: { hair: ["#3a2a1e", "#22180f", "#5a4430"], skin: ["#8fb05a", "#5f7a38"], eyes: ["#f2d23a", "#3a2a06"],
      tunic: ["#6a5a3a", "#463b25"], leather: ["#5a4028", "#382717"], pants: ["#4a4030", "#2e281c"],
      boots: ["#3a2e22", "#221b14"], blade: ["#b8a890", "#6e5f4a"], scarf: ["#7a6a48", "#4e4430"] },
  },
  witch: {                                                 // swamp witch: green skin, black hair, purple hat and robe
    hat: true, hair: "long", hairLen: 28, outfit: "robe", scarf: false, back: "none", weapon: "none", cloak: true,
    colors: { skin: ["#9cc48a", "#6a9058"], hair: ["#1e2a22", "#0e1610", "#3a4a3e"], eyes: ["#f2d23a", "#3a2a06"],
      tunic: ["#4e2e72", "#2c1a44"], cloak: ["#2a2036", "#1a1424", "#0e0a14"], trim: ["#8fe85e", "#3a9a42"],
      pants: ["#2a2036", "#1a1424"], boots: ["#2a2036", "#1a1424"], magic: ["#a8ff7a"] },
  },
  lich: {                                                  // undead king: crown, blue-grey skin, glowing cyan eyes, black robe
    crown: true, hair: "long", hairLen: 22, outfit: "robe", scarf: false, back: "none", weapon: "none", cloak: "long", cloakTrim: true,
    colors: { skin: ["#a8b8c8", "#6a7a8e"], hair: ["#c8d0d8", "#8a949e", "#eef2f6"], eyes: ["#5ee0ff", "#0a3a4a"],
      tunic: ["#22202c", "#121018"], cloak: ["#1a1824", "#100e16", "#08070c"], trim: ["#5ee0ff", "#2a8aa8"],
      pants: ["#1a1824", "#100e16"], boots: ["#1a1824", "#100e16"], crown: ["#8a9aa8", "#4a5462", "#5ee0ff"], magic: ["#9af0ff"] },
  },
  orc: {                                                   // orc warlord: olive skin, pointed ears, rusty plate, twin axes-as-blades
    hair: "spiky", ears: "elf", outfit: "armor", scarf: false, back: "none", weapon: "twin", cloak: false,
    colors: { skin: ["#7a9a4a", "#526a30"], hair: ["#1e1a14", "#0e0c08", "#3a3226"], eyes: ["#ff5a2a", "#4a1406"],
      armor: ["#8a6a4a", "#5a4430", "#36281c"], pants: ["#3a3024", "#221c14"], boots: ["#2a2218", "#18140e"], blade: ["#b8b0a0", "#6a6456"] },
  },
  bandit: {                                                // highway bandit: red scarf over the face, leather, a knife
    hair: "messy", outfit: "vest", scarf: "big", back: "bag", weapon: "dagger", cloak: true,
    colors: { hair: ["#3a2418", "#22140c", "#5e3c28"], scarf: ["#a8283a", "#6e1824"], tunic: ["#5a4a3a", "#3a2e24"],
      cloak: ["#4a4038", "#322a24", "#1e1a16"], leather: ["#6a4a30", "#422e1e"], pants: ["#3a3a3a", "#222222"], eyes: ["#8a5a2a", "#2a1a0a"] },
  },
  darkelf: {                                               // dark elf assassin: violet skin, white hair, twin blades
    hair: "long", hairLen: 26, ears: "elf", outfit: "coat", scarf: false, back: "none", weapon: "twin", cloak: "long",
    colors: { skin: ["#6e5a8e", "#4a3a64"], hair: ["#eceaf4", "#a8a4b8", "#ffffff"], eyes: ["#ff4a8a", "#4a0a24"],
      tunic: ["#2a2438", "#18141f"], cloak: ["#3a2a52", "#261c36", "#140e1e"], leather: ["#2a2030", "#18121c"],
      pants: ["#22202a", "#141218"], boots: ["#22202a", "#141218"], blade: ["#d8d0f0", "#7a70a0"] },
  },
  cultist: {                                               // faceless follower in a red hood and robe
    hood: true, hair: "messy", outfit: "robe", scarf: false, back: "none", weapon: "dagger", cloak: true,
    colors: { cloak: ["#a3242e", "#6e1820", "#3e0c12"], tunic: ["#7a1a24", "#4a0f16"], skin: ["#3a2a2a", "#231818"],
      eyes: ["#ffd04a", "#5a3a06"], trim: ["#2a2020", "#150f0f"], pants: ["#2a1c1e", "#170f11"],
      boots: ["#2a1c1e", "#170f11"], blade: ["#d8d0c8", "#7a7068"] },
  },
  // ---- more folk: beards, tied hair, cat-folk, new weapons ----
  dwarf: {                                                 // bald, long ginger beard, steel armor, axe and round-top shield
    body: "dwarf", hair: "bald", beard: "long", outfit: "armor", scarf: false, back: "none", weapon: "axe", shield: true, cloak: false,
    colors: { skin: "tan", hair: "ginger", armor: ["#7a8a9a", "#4e5a68", "#30383f"], pants: ["#5a4030", "#3a2a1e"],
      boots: ["#3a2a1e", "#22180e"], blade: ["#e8eef4", "#8a96a8"] },
  },
  ranger: {                                                // ponytail, green coat and short cloak, bow
    hair: "ponytail", outfit: "coat", scarf: false, back: "none", weapon: "bow", cloak: "short",
    colors: { skin: "brown", hair: "black", tunic: ["#4a6a3a", "#2e4426"], cloak: ["#3a5a2a", "#26401c", "#162a10"] },
  },
  sage: {                                                  // white bun and beard, violet robe, glowing staff
    hair: "bun", beard: "short", outfit: "robe", scarf: false, back: "none", weapon: "staff", cloak: false,
    colors: { skin: "pale", hair: "white", tunic: ["#5a4a8a", "#3a2e60"], trim: ["#e8c860", "#a88a30"] },
  },
  catfolk: {                                               // cat ears and tail, red shirt, satchel, spear
    hair: "messy", ears: "cat", tail: "cat", outfit: "shirt", scarf: true, back: "bag", weapon: "spear", cloak: false,
    colors: { skin: "fair", hair: "ginger", tunic: ["#c84a3a", "#8a2a22"], blade: ["#e8eef4", "#8a96a8"] },
  },
  imp: {                                                   // green skin, horns, red devil tail, dagger
    hair: "spiky", horns: true, tail: "demon", outfit: "shirt", scarf: false, back: "none", weapon: "dagger", cloak: false,
    colors: { skin: "green", hair: "purple", tunic: ["#3a2a4a", "#221830"], wings: ["#c83a3a", "#8a1a1a", "#5a0a0a"] },
  },
  guard: {                                                 // short beard, steel armor, blue cape, spear and shield
    hair: "messy", beard: "short", outfit: "armor", scarf: false, back: "none", weapon: "spear", shield: true, cloak: "long",
    colors: { skin: "dark", hair: "brown", armor: ["#a8b0bc", "#6a7280", "#44505e"], cloak: ["#3a4ab0", "#26307a", "#141a4a"],
      blade: ["#e8eef4", "#8a96a8"] },
  },
}

/**
 * rpgChar(name, opts) makes, for each animation A in walk, idle, attack, cast, hurt and each
 * direction D in down, up, left, right: the anim <name>_<A>_<D> (4 frames).
 * Also <name>_death (side view, falls and stays down), <name>_sheet (walk only, 4x4, rows
 * down/up/left/right) and <name>_full (every A_D as a row of 4: walk, idle, attack, cast, hurt).
 * opts: preset "lorian"|"benja"|"lyra"|"eldrin", folk "dwarf"|"ranger"|"sage"|"catfolk"|"imp"|"guard", or a villain: "necromancer"|"darkknight"|"vampire"|"goblin"|"cultist"
 *       or "witch"|"lich"|"orc"|"bandit"|"darkelf", or "king"|"queen"|"guard"|"maid"|"merchant"|"wizard"
 *       (then any option below overrides it), hood true|false, horns true|false, crown true|false, hat true|false, halo true|false, wings "angel"|"bat"|false,
 *       body "normal"|"dwarf"|"big"|"child"|"slim", beard "short"|"long"|false, tail "cat"|"demon"|false, shield true|false,
 *       colors {hair, skin, eyes, cloak, tunic, leather, pants, boots, trim, blade, wood, magic, scarf, armor, horns, crown, hat, wings},
 *       hair "messy"|"spiky"|"long"|"ponytail"|"bun"|"bald", hairLen (bottom y of long hair, default 31), ears "human"|"elf"|"cat", outfit "vest"|"shirt"|"robe"|"coat"|"armor",
 *       scarf true|"big"|false, back "lute"|"sword"|"bag"|"none", weapon "dagger"|"twin"|"staff"|"axe"|"spear"|"bow"|"none",
 *       colors.skin and colors.hair also take a name (skin pale|fair|tan|brown|dark|green|blue|grey, hair black|brown|blonde|red|ginger|white|silver|blue|pink|green|purple),
 *       cloak true|"long"|false, cloakTrim true|false,
 *       anims (list, default all), fps {walk: 6, ...}, outline (default "#1d120c").
 */
function rpgChar(name, opts = {}) {
  const P0 = opts.preset ? RPG_PRESETS[opts.preset] : {}
  if (!P0) throw new Error(`rpgChar: unknown preset '${opts.preset}' (use ${Object.keys(RPG_PRESETS).join(", ")})`)
  const o = { back: "lute", weapon: "dagger", cloak: true, hair: "messy", ears: "human", outfit: "vest",
    scarf: true, cloakTrim: false, outline: "#1d120c",
    anims: ["walk", "idle", "attack", "cast", "hurt", "death"], ...P0, ...opts,
    colors: { ...(P0.colors || {}), ...(opts.colors || {}) } }
  for (const [k, list] of [["hair", ["messy", "spiky", "long", "ponytail", "bun", "bald"]], ["outfit", Object.keys(RPG_ARMS)],
    ["back", ["lute", "sword", "bag", "none"]], ["weapon", ["dagger", "twin", "none", ...RPG_WEAPONS]], ["ears", ["human", "elf", "cat"]]])
    if (!list.includes(o[k])) throw new Error(`rpgChar: ${k} '${o[k]}' (use ${list.join(", ")})`)
  const swap = rpgSwap(o.colors)
  const fpsOf = (a, d) => (o.fps && o.fps[a]) || d
  if (!RPG_BODIES[o.body || "normal"]) throw new Error(`rpgChar: body '${o.body}' (use ${Object.keys(RPG_BODIES).join(", ")})`)
  const body = o.body || "normal"
  const pad = (o.wings ? 8 : 0) + RPG_BODIES[body].pad, FW = RPG_W + 2 * pad   // wings and broad bodies get a wider frame
  const draw = (c, view, pose) => { rpgDraw(pad ? rpgShift(c, pad) : c, view, pose, o); rpgBody(c, view, pose, body, pad, FW) }
  const base = { w: FW, h: RPG_H, frames: 4, outline: o.outline, swap }
  const dirs = [["down", "down"], ["up", "up"], ["left", "side"], ["right", "side"]]
  const rows = []
  for (const a of o.anims) {
    if (!RPG_ANIMS[a]) continue
    for (const [d, view] of dirs) {
      const poses = view === "side" ? RPG_ANIMS[a].side : RPG_ANIMS[a].front
      const n = `${name}_${a}_${d}`
      anim(n, { ...base, fps: fpsOf(a, RPG_ANIMS[a].fps), ...(d === "right" ? { flip: "x" } : {}) }, (c) => draw(c, d === "left" || d === "right" ? "side" : d, poses[c.frame]))
      rows.push(n)
    }
  }
  if (o.anims.includes("hurt") || o.anims.includes("death")) {
    // parts: the hurt pose and its white hit-flash, per view
    const flash = {}; for (const k of RPG_ALL_KEYS) flash[k] = "#fff6ee"
    for (const [d, view] of [["down", "down"], ["up", "up"], ["side", "side"]]) {
      const pose = view === "side" ? RPG_HURT_SIDE : RPG_HURT_FRONT
      sprite(`_${name}_hurt_${d}`, { w: FW, h: RPG_H, swap }, (c) => draw(c, view, pose))
      sprite(`_${name}_flash_${d}`, { w: FW, h: RPG_H, swap: flash }, (c) => draw(c, view, pose))
    }
  }
  if (o.anims.includes("hurt")) {
    for (const [d, part] of [["down", "down"], ["up", "up"], ["left", "side"], ["right", "side"]]) {
      const n = `${name}_hurt_${d}`
      // flash, knocked back, shake, settle (side views get pushed away from the facing; right is flipped)
      const kx = d === "left" || d === "right" ? 2 : 1, ky = d === "down" ? -1 : d === "up" ? 1 : 0
      anim(n, { w: FW, h: RPG_H, fps: fpsOf("hurt", 10), outline: o.outline, ...(d === "right" ? { flip: "x" } : {}) },
        frame(stamp(`_${name}_flash_${part}`, 0, 0)),
        frame(stamp(`_${name}_hurt_${part}`, kx, ky)),
        frame(stamp(`_${name}_hurt_${part}`, kx - 1, 0)),
        frame(stamp(`_${name}_hurt_${part}`, 0, 0)))
      rows.push(n)
    }
  }
  if (o.anims.includes("death")) {
    // fall backwards (to the right, facing left) around the feet, then lie still
    const W = 60 + 2 * pad, frames = []
    const at = (deg, sink) => {
      const a = (deg * Math.PI) / 180, vx = 1, vy = -20
      const cx = 14 + pad + vx * Math.cos(a) - vy * Math.sin(a)
      let cy = 41 + vx * Math.sin(a) + vy * Math.cos(a)
      cy = Math.min(cy, 41 - (21 * Math.abs(Math.cos(a)) + 11 * Math.abs(Math.sin(a)))) + sink
      const rw = Math.ceil(FW * Math.abs(Math.cos(a)) + RPG_H * Math.abs(Math.sin(a)))
      const rh = Math.ceil(FW * Math.abs(Math.sin(a)) + RPG_H * Math.abs(Math.cos(a)))
      return stamp(`_${name}_hurt_side`, Math.round(cx - rw / 2), Math.round(cy - rh / 2), deg ? { rot: deg } : {})
    }
    for (const [deg, sink] of [[0, 0], [20, 0], [50, 0], [80, 0], [90, 1]]) frames.push(frame(at(deg, sink)))
    frames[frames.length - 1] = frame({ hold: 6 }, at(90, 1))
    anim(`${name}_death`, { w: W, h: RPG_H, fps: fpsOf("death", 8), loop: false, outline: o.outline }, ...frames)
  }
  if (o.anims.includes("walk"))
    sheet(name + "_sheet", ["down", "up", "left", "right"].map((d) => `${name}_walk_${d}`), { cols: 4 })
  sheet(name + "_full", rows, { cols: 4 })
}
