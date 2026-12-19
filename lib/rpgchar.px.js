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
  x: "#ffffff", y: "#fff1a8",                         // effects: slash, magic sparkle
})

const RPG_ROLES = {
  hair: "hHi", skin: "sS", eyes: "eE", cloak: "cCD", tunic: "tT", leather: "lL",
  pants: "pP", boots: "bB", trim: "gG", blade: "mM", wood: "wWV", magic: "y",
}
const RPG_W = 30, RPG_H = 42
const RPG_ALL_KEYS = "hHisSeEcCDtTklLpPbBgGmMwWVxy"

function rpgSwap(colors) {
  const map = {}
  for (const role in colors || {}) {
    const keys = RPG_ROLES[role]
    if (!keys) throw new Error(`rpgChar: unknown color role '${role}' (use ${Object.keys(RPG_ROLES).join(", ")})`)
    const list = [].concat(colors[role])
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
function rpgLegsFront(c, feet, back) {
  for (const side of [0, 1]) {
    const x = side ? 16 : 10, foot = feet[side]
    c.rect(x, 29, 4, foot - 32, "p")
    c.vline(side ? x + 3 : x, 29, foot - 32, "P")
    c.rect(x, foot - 4, 4, 4, "b")
    c.hline(x, foot - 1, 4, "B")
    c.hline(x, foot - 4, 4, "B")
    if (!back) c.px(side ? x + 1 : x + 2, foot - 3, "g")
  }
}

function rpgCloakDrape(P, k1, k2, flap) {
  const hem = [26, 31, 25, 35, 23, 32, 21, 35 + flap, 19, 32, 17, 35, 15, 32, 13, 35, 11, 32, 9, 35 + flap, 7, 32, 5, 35, 4, 31]
  P.poly([7, 16, 23, 16, 27, 30, ...hem], k1)
  if (k2) { P.l(6, 20, 4, 30, k2); P.l(24, 20, 26, 30, k2); P.l(10, 24, 9, 33, k2); P.l(20, 24, 21, 33, k2) }
}

function rpgHairBack(P, view) {
  P.e(15, 8, 9, 7, "H"); P.e(14, 8, 9, 7, "h"); P.e(14, 7, 8, 6, "h")
  P.g(9, 0, "..H..H.H.\n.HhH.hHhH")
  P.g(4, 5, "H\nhH\nhh\nHh")
  P.g(24, 5, ".H\nHh\nhh\nhH")
  if (view === "up") {
    P.g(7, 14, "HhhHhhhHhhhHhhH\n.Hh.HhH.hhH.Hh.\n..H...H..H...H.")
    P.l(9, 3, 13, 2, "i"); P.l(8, 5, 10, 4, "i"); P.l(17, 3, 20, 4, "i")
    P.l(12, 7, 11, 10, "H"); P.l(17, 9, 18, 13, "H"); P.l(14, 3, 15, 6, "H")
    P.l(21, 6, 22, 9, "H"); P.l(8, 10, 7, 13, "H"); P.l(14, 11, 14, 14, "H")
  }
}

function rpgBackItem(P, view, item) {
  if (item === "lute") {
    if (view === "down") {
      P.l(3, 4, 7, 15, "W", 2); P.l(3, 4, 6, 14, "w")
      P.r(1, 1, 4, 4, "V"); P.p(1, 1, "g"); P.p(4, 2, "g"); P.p(1, 3, "g")
    } else if (view === "up") {
      P.l(17, 16, 23, 3, "W", 2); P.l(18, 15, 23, 4, "w")
      P.r(22, 0, 4, 4, "V"); P.p(25, 0, "g"); P.p(22, 1, "g"); P.p(25, 2, "g")
      P.e(15, 24, 6, 7, "W"); P.e(14, 22, 4, 4, "w"); P.e(15, 24, 6, 7, "V", true)
      P.r(13, 21, 4, 3, "V"); P.r(14, 22, 2, 1, "H")
      P.l(14, 16, 14, 28, "g"); P.l(16, 16, 16, 28, "g")
      P.r(12, 28, 7, 1, "V")
    } else {
      P.l(20, 14, 21, 2, "W", 2); P.l(20, 13, 20, 3, "w")
      P.r(19, 0, 4, 3, "V"); P.p(19, 0, "g"); P.p(22, 1, "g")
      P.e(21, 22, 4, 7, "W"); P.e(20, 20, 2, 4, "w"); P.e(21, 22, 4, 7, "V", true)
      P.r(21, 21, 1, 2, "V")
    }
  } else if (item === "sword") {
    if (view === "down") { P.l(3, 2, 6, 14, "L", 2); P.r(1, 0, 5, 2, "g"); P.p(3, 1, "G") }
    else if (view === "up") { P.l(8, 30, 22, 4, "L", 2); P.l(9, 29, 21, 5, "l"); P.r(21, 1, 4, 4, "G"); P.l(19, 5, 24, 7, "g", 1); P.r(7, 29, 3, 3, "g") }
    else { P.l(22, 2, 18, 30, "L", 2); P.r(21, 0, 3, 3, "g"); P.p(22, 3, "G") }
  }
}

// arm from the shoulder to the hand, glove at the hand (front/back views)
function rpgArmFront(P, side, hand) {
  const sx = side ? 22 : 7, [hx, hy] = hand
  if (hx === sx && hy === 26) {
    P.r(sx - 1, 18, 3, 8, "L"); if (!side) P.r(6, 18, 1, 7, "l")
  } else {
    P.l(sx, 19, hx, hy - 1, "L", 3); P.l(sx - (side ? 0 : 1), 19, hx - (side ? 0 : 1), hy - 1, side ? "L" : "l")
  }
  P.r(hx - 1, hy, 3, 2, "b"); P.p(side ? hx + 1 : hx - 1, hy + 1, side ? "B" : "b")
}

function rpgBlade(P, hand, dir) {
  const [hx, hy] = hand
  if (dir === "up") { P.r(hx - 1, hy - 1, 3, 1, "G"); P.p(hx, hy + 2, "g"); P.g(hx - 2, hy - 6, "..m\n.Mm\n.Mm\nMm.\nm..") }
  else if (dir === "fwd") { P.r(hx - 2, hy - 1, 1, 3, "G"); P.g(hx - 7, hy, "mmmmm\n.MMMM") }
  else { P.r(hx - 1, hy + 1, 3, 1, "G"); P.p(hx, hy, "g"); P.g(hx, hy + 2, "m.\nmM\n.mM\n.mM\n..m") }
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

// ---------- the views ----------
function rpgDrawFront(c, pose, o) {
  const P = rpgPen(c, pose.dy)
  const raised = (h) => h[1] < 22
  rpgBackItem(P, "down", o.back)
  if (o.cloak) rpgCloakDrape(P, "D", "C", pose.flap)
  rpgLegsFront(c, pose.feet, false)
  P.r(9, 17, 12, 13, "T")
  P.r(12, 18, 6, 8, "t"); P.r(16, 18, 2, 8, "T")
  P.r(10, 18, 2, 8, "L"); P.r(18, 18, 2, 8, "L"); P.r(10, 18, 1, 7, "l")
  P.sr(9, 19, 1, 7, "k")
  P.r(9, 26, 12, 2, "L"); P.r(9, 26, 12, 1, "l"); P.r(14, 26, 2, 2, "g"); P.p(15, 27, "G")
  P.g(9, 28, "TTTTTTTTTTTT\nT.TTT.TT.TT.")
  if (o.back !== "none") { P.l(11, 18, 19, 26, "L"); P.p(13, 20, "g"); P.p(17, 24, "g") }
  const arms = () => [0, 1].forEach((s) => {
    rpgArmFront(P, s, pose.hands[s])
    if (s === 1 && o.weapon === "dagger") rpgBlade(P, pose.hands[1], pose.blade)
  })
  pose.hands.forEach((h, s) => { if (!raised(h)) { rpgArmFront(P, s, h); if (s === 1 && o.weapon === "dagger") rpgBlade(P, h, pose.blade) } })
  if (o.cloak) {
    P.g(5, 15, "..CccC\n.CcccC\nCccccC\nCcccCD\nDC.CD.")
    P.g(19, 15, "CcccC.\nCcccC.\nCccccC\nDCcccC\n.DC.CD")
    P.r(9, 15, 12, 2, "C"); P.r(9, 15, 12, 1, "c")
  }
  P.r(11, 15, 8, 3, "t"); P.r(12, 17, 6, 1, "T"); P.p(14, 16, "T")
  P.r(13, 15, 4, 2, "S")
  rpgHairBack(P, "down")
  P.r(8, 8, 14, 6, "s"); P.r(9, 14, 12, 1, "s"); P.r(11, 15, 8, 1, "s")
  P.r(20, 8, 2, 6, "S"); P.r(9, 14, 1, 1, "S"); P.r(19, 14, 2, 1, "S"); P.r(17, 15, 2, 1, "S")
  P.r(6, 5, 18, 3, "h")
  P.g(7, 8, "hhhhHhhhhhhhHhhh\nhH.hhH.hhHh.hhH.\nH...h..H.h...h..\n.........H......")
  P.l(9, 4, 12, 3, "i"); P.l(14, 3, 17, 4, "i"); P.p(19, 5, "i"); P.p(8, 6, "i")
  P.sg(6, 9, "hh\nhH\nhh\nHh\nHh\n.H")
  if (pose.eyes === "shut") P.sg(10, 12, "EE") ; else P.sg(10, 11, "EE\neE")
  P.r(14, 14, 2, 1, "S")
  pose.hands.forEach((h, s) => { if (raised(h)) { rpgArmFront(P, s, h); if (s === 1 && o.weapon === "dagger") rpgBlade(P, h, pose.blade) } })
  rpgEffects(c, pose)
}

function rpgDrawBack(c, pose, o) {
  const P = rpgPen(c, pose.dy)
  const busy = pose.hands[0][0] !== 7 || pose.hands[0][1] !== 26   // weapon hand moving: show the blade
  const arm = (s) => { rpgArmFront(P, s, pose.hands[s]); if (s === 0 && busy && o.weapon === "dagger") rpgBlade(P, pose.hands[0], pose.blade) }
  if (o.cloak) rpgCloakDrape(P, "C", "D", pose.flap)
  rpgLegsFront(c, pose.feet, true)
  P.r(9, 17, 12, 13, "T"); P.r(9, 26, 12, 2, "L")
  P.g(9, 28, "TTTTTTTTTTTT\nT.TTT.TT.TT.")
  ;[0, 1].forEach((s) => { if (pose.hands[s][1] >= 22) arm(s) })
  if (o.cloak) {
    P.poly([6, 15, 24, 15, 25, 31, 4, 31], "C")
    P.g(4, 31, "C.CC.CC.CCC.CC.CC.CCC\n..C...C..C....C...C..")
    P.l(6, 16, 5, 30, "c"); P.l(7, 17, 7, 29, "c"); P.l(11, 20, 10, 31, "D"); P.l(19, 20, 20, 31, "D"); P.l(15, 22, 15, 32, "D")
    P.r(8, 14, 14, 3, "c"); P.r(8, 16, 14, 1, "C")
  }
  rpgBackItem(P, "up", o.back)
  rpgHairBack(P, "up")
  ;[0, 1].forEach((s) => { if (pose.hands[s][1] < 22) arm(s) })
  rpgEffects(c, pose)
}

function rpgDrawSide(c, pose, o) {
  const P = rpgPen(c, pose.dy), dy = pose.dy, flap = pose.flap
  const [hx, hy] = pose.hand
  const armUp = hy < 22
  if (o.back !== "lute") rpgBackItem(P, "side", o.back)
  if (o.cloak) {
    P.poly([13, 16, 19, 16, 23, 23, 25 + flap, 30, 24 + flap, 34, 22, 31, 20 + flap, 34, 18, 31, 16, 34, 14, 31, 12, 33], "D")
    P.l(19, 18, 24 + flap, 31, "C"); P.l(17, 20, 19, 32, "C")
  }
  if (o.back === "lute") rpgBackItem(P, "side", o.back)
  const leg = (fx, k, kb, kd) => {
    const fy = 40
    c.line(14, 30 + dy, fx + 1, fy - 3, k, 3)
    c.rect(fx - 1, fy - 3, 4, 3, kb); c.px(fx - 2, fy - 1, kb); c.hline(fx - 2, fy, 5, kd)
    c.px(fx + 2, fy - 3, kd)
  }
  leg(pose.far, "P", "B", "B")
  P.r(10, 17, 8, 12, "T"); P.r(10, 18, 3, 8, "t"); P.r(15, 18, 3, 8, "L")
  P.r(10, 26, 8, 2, "L"); P.r(10, 26, 8, 1, "l"); P.r(10, 26, 2, 2, "g"); P.p(11, 27, "G")
  P.g(9, 28, "TTTTTTTTTT\n.TT.TTT.T.")
  leg(pose.near, "p", "b", "B")
  const arm = () => {
    P.l(13, 18, hx, hy - 1, "L", 2); P.l(13, 18, hx, hy - 2, "l")
    P.r(hx - 1, hy - 1, 3, 2, "b")
    if (o.weapon === "dagger") rpgBlade(P, [hx, hy - 1], pose.blade === "down" ? "side" : pose.blade)
  }
  if (!armUp || hx > 15) arm()
  if (o.cloak) P.g(9, 15, "..CccccC..\n.CccccccC.\nCccccccccC\nCcccccccCD\nDCCcCCcCD.\n.D..D..D..")
  P.r(9, 14, 6, 2, "t"); P.p(9, 15, "T")
  P.e(15, 8, 8, 7, "H"); P.e(14, 8, 8, 7, "h"); P.e(14, 7, 7, 6, "h")
  P.g(10, 0, ".H..H.H\nHhHHhHhH")
  P.g(21, 4, ".HH\nhhhH\nhhhhH\nhhhH.\nhhhhH\nhhH..\nhH")
  P.r(5, 8, 8, 6, "s"); P.r(6, 14, 6, 1, "s"); P.p(4, 11, "s"); P.r(11, 8, 2, 6, "S"); P.p(7, 14, "S")
  P.r(4, 5, 12, 3, "h")
  P.g(4, 8, "hhhhhHhhh\nHh.hH.hH.\nh...h..H.")
  P.r(11, 9, 4, 7, "h"); P.r(14, 9, 1, 7, "H"); P.p(11, 15, "."); P.r(12, 10, 1, 4, "H")
  P.l(7, 3, 11, 2, "i"); P.l(13, 3, 16, 4, "i"); P.p(6, 5, "i")
  if (pose.eyes === "shut") P.g(6, 12, "EE"); else P.g(6, 11, "EE\neE")
  P.p(5, 13, "S")
  if (armUp && hx <= 15) arm()
  rpgEffects(c, pose)
}
// side view keeps its original reverse-grip blade shape
const _rpgBladeBase = rpgBlade
rpgBlade = function (P, hand, dir) {
  if (dir === "side") { const [hx, hy] = hand; P.p(hx, hy - 1, "g"); P.r(hx - 1, hy + 1, 3, 1, "G"); P.g(hx - 2, hy + 2, ".m\nmM\nmM\nm."); return }
  _rpgBladeBase(P, hand, dir)
}

function rpgDraw(c, view, pose, o) {
  if (view === "down") rpgDrawFront(c, pose, o)
  else if (view === "up") rpgDrawBack(c, rpgMirror(pose), o)
  else rpgDrawSide(c, pose, o)
}

/**
 * rpgChar(name, opts) makes, for each animation A in walk, idle, attack, cast, hurt and each
 * direction D in down, up, left, right: the anim <name>_<A>_<D> (4 frames).
 * Also <name>_death (side view, falls and stays down), <name>_sheet (walk only, 4x4, rows
 * down/up/left/right) and <name>_full (every A_D as a row of 4: walk, idle, attack, cast, hurt).
 * opts: colors {hair, skin, eyes, cloak, tunic, leather, pants, boots, trim, blade, wood, magic},
 *       back "lute"|"sword"|"none", weapon "dagger"|"none", cloak true|false,
 *       anims (list, default all), fps {walk: 6, ...}, outline (default "#1d120c").
 */
function rpgChar(name, opts = {}) {
  const o = { back: "lute", weapon: "dagger", cloak: true, outline: "#1d120c",
    anims: ["walk", "idle", "attack", "cast", "hurt", "death"], ...opts }
  const swap = rpgSwap(o.colors)
  const fpsOf = (a, d) => (o.fps && o.fps[a]) || d
  const base = { w: RPG_W, h: RPG_H, frames: 4, outline: o.outline, swap }
  const dirs = [["down", "down"], ["up", "up"], ["left", "side"], ["right", "side"]]
  const rows = []
  for (const a of o.anims) {
    if (!RPG_ANIMS[a]) continue
    for (const [d, view] of dirs) {
      const poses = view === "side" ? RPG_ANIMS[a].side : RPG_ANIMS[a].front
      const n = `${name}_${a}_${d}`
      anim(n, { ...base, fps: fpsOf(a, RPG_ANIMS[a].fps), ...(d === "right" ? { flip: "x" } : {}) }, (c) => rpgDraw(c, d === "left" || d === "right" ? "side" : d, poses[c.frame], o))
      rows.push(n)
    }
  }
  if (o.anims.includes("hurt") || o.anims.includes("death")) {
    // parts: the hurt pose and its white hit-flash, per view
    const flash = {}; for (const k of RPG_ALL_KEYS) flash[k] = "#fff6ee"
    for (const [d, view] of [["down", "down"], ["up", "up"], ["side", "side"]]) {
      const pose = view === "side" ? RPG_HURT_SIDE : RPG_HURT_FRONT
      sprite(`_${name}_hurt_${d}`, { w: RPG_W, h: RPG_H, swap }, (c) => rpgDraw(c, view, pose, o))
      sprite(`_${name}_flash_${d}`, { w: RPG_W, h: RPG_H, swap: flash }, (c) => rpgDraw(c, view, pose, o))
    }
  }
  if (o.anims.includes("hurt")) {
    for (const [d, part] of [["down", "down"], ["up", "up"], ["left", "side"], ["right", "side"]]) {
      const n = `${name}_hurt_${d}`
      // flash, knocked back, shake, settle (side views get pushed away from the facing; right is flipped)
      const kx = d === "left" || d === "right" ? 2 : 1, ky = d === "down" ? -1 : d === "up" ? 1 : 0
      anim(n, { w: RPG_W, h: RPG_H, fps: fpsOf("hurt", 10), outline: o.outline, ...(d === "right" ? { flip: "x" } : {}) },
        frame(stamp(`_${name}_flash_${part}`, 0, 0)),
        frame(stamp(`_${name}_hurt_${part}`, kx, ky)),
        frame(stamp(`_${name}_hurt_${part}`, kx - 1, 0)),
        frame(stamp(`_${name}_hurt_${part}`, 0, 0)))
      rows.push(n)
    }
  }
  if (o.anims.includes("death")) {
    // fall backwards (to the right, facing left) around the feet, then lie still
    const W = 60, frames = []
    const at = (deg, sink) => {
      const a = (deg * Math.PI) / 180, vx = 1, vy = -20
      const cx = 14 + vx * Math.cos(a) - vy * Math.sin(a)
      let cy = 41 + vx * Math.sin(a) + vy * Math.cos(a)
      cy = Math.min(cy, 41 - (21 * Math.abs(Math.cos(a)) + 11 * Math.abs(Math.sin(a)))) + sink
      const rw = Math.ceil(RPG_W * Math.abs(Math.cos(a)) + RPG_H * Math.abs(Math.sin(a)))
      const rh = Math.ceil(RPG_W * Math.abs(Math.sin(a)) + RPG_H * Math.abs(Math.cos(a)))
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
