// Iso Quest: walk Eldrin through Brightwater Village and the dark town of Gravenspire, fight monsters, beat the
// necromancer. All art comes from the rpg-walk-sprite libraries (built by build.js into assets/).
"use strict"
const Q = window.QUEST, T = Q.T, N = Q.N, SIZE = N * T
const cv = document.getElementById("c"), out = cv.getContext("2d")
const view = document.createElement("canvas"), g = view.getContext("2d")
const IMG = {}
for (const n of Q.images) { IMG[n] = new Image(); IMG[n].src = `assets/${n}.png` }

// ---------- screen ----------
let VW = 400, VH = 240, S = 2
function resize() {
  S = Math.max(1, Math.floor(Math.min(innerWidth / 360, innerHeight / 220)))
  VW = Math.ceil(innerWidth / S); VH = Math.ceil(innerHeight / S)
  view.width = VW; view.height = VH; cv.width = VW * S; cv.height = VH * S
  cv.style.width = VW * S + "px"; cv.style.height = VH * S + "px"
}
addEventListener("resize", resize); resize()

// ---------- input ----------
const keys = {}
let attackPressed = false, touchMove = null, isTouch = false
addEventListener("keydown", (e) => {
  keys[e.code] = true
  if (e.code === "Space" || e.code === "KeyJ" || e.code === "KeyK") { attackPressed = true; e.preventDefault() }
  if (e.code.startsWith("Arrow")) e.preventDefault()
})
addEventListener("keyup", (e) => { keys[e.code] = false })
const touches = {}
cv.addEventListener("pointerdown", (e) => {
  isTouch = e.pointerType !== "mouse" || isTouch
  if (e.clientX < innerWidth / 2 && e.pointerType !== "mouse") { touches[e.pointerId] = { x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY }; touchMove = touches[e.pointerId] }
  else attackPressed = true
})
cv.addEventListener("pointermove", (e) => { const t = touches[e.pointerId]; if (t) { t.x = e.clientX; t.y = e.clientY } })
const endTouch = (e) => { if (touches[e.pointerId] === touchMove) touchMove = null; delete touches[e.pointerId] }
cv.addEventListener("pointerup", endTouch); cv.addEventListener("pointercancel", endTouch)

function inputDir() {
  let dx = (keys.ArrowRight || keys.KeyD ? 1 : 0) - (keys.ArrowLeft || keys.KeyA ? 1 : 0)
  let dy = (keys.ArrowDown || keys.KeyS ? 1 : 0) - (keys.ArrowUp || keys.KeyW ? 1 : 0)
  if (touchMove) {
    const tx = touchMove.x - touchMove.x0, ty = touchMove.y - touchMove.y0, l = Math.hypot(tx, ty)
    if (l > 12) { dx = tx / l; dy = ty / l }
  }
  const l = Math.hypot(dx, dy)
  return l ? [dx / l, dy / l] : [0, 0]
}

// ---------- world helpers ----------
// screen (relative to the map's top corner) <-> world: sx = wx - wy, sy = (wx + wy) / 2
const toScreen = (wx, wy) => [wx - wy, (wx + wy) / 2]
const screenToWorld = (dx, dy) => [dy + dx / 2, dy - dx / 2]
const facingOf = (dx, dy, cur) => (Math.abs(dx) < 0.01 && Math.abs(dy) < 0.01 ? cur : Math.abs(dx) >= Math.abs(dy) ? (dx < 0 ? "left" : "right") : dy < 0 ? "up" : "down")
const FACE_VEC = { down: [0, 1], up: [0, -1], left: [-1, 0], right: [1, 0] }
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)

let map, mapName, things, flags, ents, fx, pickups, t0 = performance.now(), now = 0, banner = null, won = false
const player = { kind: "hero", char: "hero", x: 0, y: 0, face: "down", hp: 6, max: 6, state: "idle", st: 0, inv: 0, hit: false, dead: 0 }

const solidAt = (x, y, r = 3) => {
  if (x < r || y < r || x > SIZE - r || y > SIZE - r) return true
  const tx = Math.floor(x / T), ty = Math.floor(y / T)
  if (flags[ty * N + tx] === 1) return true
  for (const t of things) if (x > t.wx - r && x < t.wx + t.X + r && y > t.wy - r && y < t.wy + t.Y + r) return true
  return false
}
function moveBy(e, dx, dy) {                           // slide along walls
  if (!solidAt(e.x + dx, e.y, e.fly ? 2 : 3) || (e.fly && !blockedHard(e.x + dx, e.y))) e.x += dx
  if (!solidAt(e.x, e.y + dy, e.fly ? 2 : 3) || (e.fly && !blockedHard(e.x, e.y + dy))) e.y += dy
}
const blockedHard = (x, y) => x < 3 || y < 3 || x > SIZE - 3 || y > SIZE - 3

// ---------- monsters and people ----------
const KINDS = {
  slime: { mon: "slime", hp: 2, speed: 20, aggro: 70, dmg: 1 },
  slime_blue: { mon: "slime_blue", flash: "slime", hp: 2, speed: 24, aggro: 70, dmg: 1 },
  slime_red: { mon: "slime_red", flash: "slime", hp: 3, speed: 22, aggro: 80, dmg: 1 },
  bat: { mon: "bat", hp: 1, speed: 42, aggro: 90, dmg: 1, fly: 14 },
  skeleton: { mon: "skeleton", hp: 3, speed: 26, aggro: 90, dmg: 1 },
  ghost: { mon: "ghost", hp: 3, speed: 22, aggro: 100, dmg: 1, fly: 6 },
  cultist: { char: "cultist", hp: 4, speed: 30, aggro: 100, dmg: 1 },
  necromancer: { char: "necromancer", hp: 12, speed: 24, aggro: 130, dmg: 2 },
}
function spawn(kind, x, y, extra = {}) {
  const K = KINDS[kind]
  return { kind, ...K, x, y, home: [x, y], face: "left", state: "idle", st: 0, cd: 1, flashT: 0, hpMax: K.hp, enemy: true, wob: Math.random() * 6, ...extra }
}
function loadMap(name, at) {
  mapName = name; map = Q.maps[name]; things = map.things.slice().sort((a, b) => a.wx + a.wy + a.X + a.Y - (b.wx + b.wy + b.X + b.Y))
  flags = map.flags; fx = []; pickups = []
  if (!map.live) map.live = map.enemies.map((e) => spawn(e.kind, e.at[0], e.at[1], { boss: !!e.boss }))
  ents = [...map.live, ...map.npcs.map((n) => (n.e ||= { kind: "npc", char: n.who, x: n.at[0], y: n.at[1], home: n.at, face: "down", state: "idle", st: 0, say: n.say, wait: Math.random() * 2 }))]
  player.x = at[0]; player.y = at[1]
  banner = { text: map.title, t: now + 2.6 }
}

// ---------- drawing ----------
function frameOf(name, t, loop = true) {
  const fr = Q.frames[name]; if (!fr) return null
  const ms = fr[0][5] || 100, i = Math.floor(t / ms)
  return fr[loop ? i % fr.length : Math.min(i, fr.length - 1)]
}
function drawFrame(f, x, y, flip = false, alpha = 1) {
  if (!f) return
  const [sheet, sx, sy, w, h] = f
  g.globalAlpha = alpha
  if (flip) { g.save(); g.translate(Math.round(x) + w, Math.round(y)); g.scale(-1, 1); g.drawImage(IMG[sheet], sx, sy, w, h, 0, 0, w, h); g.restore() }
  else g.drawImage(IMG[sheet], sx, sy, w, h, Math.round(x), Math.round(y), w, h)
  g.globalAlpha = 1
}
function entSprite(e) {                              // -> [frame, dx, dy, flip, alpha] relative to the feet
  const t = (now - e.st) * 1000
  if (e.char) {
    const anims = Q.chars[e.char]
    if (e.state === "dead") return [frameOf(`${e.char}_death`, t, false), -30, -42, false, e.fade ?? 1]
    let a = e.state === "walk" ? "walk" : e.state === "attack" && anims.includes("attack") ? "attack" : e.state === "cast" ? "cast" : e.state === "hurt" && anims.includes("hurt") ? "hurt" : "idle"
    return [frameOf(`${e.char}_${a}_${e.face}`, t, a !== "attack" && a !== "hurt"), -16, -42, false, 1]
  }
  if (e.state === "dead") return [null]
  const flash = e.flashT > now, base = flash ? `mon_${e.flash || e.mon}_flash` : `mon_${e.mon}`
  const f = frameOf(base, now * 1000 + e.wob * 100) || frameOf(`mon_${e.mon}`, now * 1000)
  const bob = e.fly ? e.fly + Math.sin(now * 4 + e.wob) * 2 : 0
  return [f, -f[3] / 2, -f[4] + 2 - bob, e.face === "right", 1]
}
function render() {
  const [psx, psy] = toScreen(player.x, player.y)
  const camX = Math.round(psx - VW / 2), camY = Math.round(psy - VH / 2 - 20)
  g.fillStyle = mapName === "evil" ? "#0c0a10" : "#10141a"; g.fillRect(0, 0, VW, VH)
  const W = (wx, wy) => { const [x, y] = toScreen(wx, wy); return [x - camX, y - camY] }
  // ground: only the tiles on screen; each cell's tile image (32x22) stands with its top corner on the cell's corner
  const ms = now * 1000
  for (let j = 0; j < N; j++) {
    for (let i = 0; i < N; i++) {
      const x = (i - j) * T - T - camX, y = ((i + j) * T) / 2 - camY
      if (x < -40 || x > VW + 8 || y < -30 || y > VH + 8) continue
      drawFrame(frameOf(map.tiles[j * N + i], ms), x, y)
    }
  }

  // portal: a swirling ring of light
  const [ppx, ppy] = W(...map.portal.at)
  for (let i = 0; i < 14; i++) {
    const a = now * 3 + (i / 14) * Math.PI * 2, r = 9
    g.fillStyle = i % 2 ? "#c070ff" : "#8fe0ff"
    g.fillRect(Math.round(ppx + Math.cos(a) * r), Math.round(ppy - 14 + Math.sin(a) * r * 1.4), 2, 2)
  }
  g.fillStyle = "rgba(170,110,255,0.25)"; g.beginPath(); g.ellipse(ppx, ppy - 14, 7, 11, 0, 0, 7); g.fill()

  // shadows
  g.fillStyle = "rgba(0,0,0,0.3)"
  for (const e of [player, ...ents]) if (e.state !== "dead" || e.char) { const [x, y] = W(e.x, e.y); g.beginPath(); g.ellipse(x, y, e.fly ? 5 : 7, 3, 0, 0, 7); g.fill() }
  for (const p of pickups) { const [x, y] = W(p.x, p.y); g.beginPath(); g.ellipse(x, y, 5, 2, 0, 0, 7); g.fill() }

  // depth sort: buildings back to front; each person goes after the last overlapping building it stands in front of
  const items = things.map((t) => { const [x, y] = W(t.wx, t.wy); const f = frameOf(t.s, now * 1000); return { t, f, x: x - t.ox, y: y - t.oy, cx: x, cy: y, after: [] } })
  const before = []
  for (const e of [player, ...ents, ...pickups]) {
    const [ex, ey] = W(e.x, e.y)
    let idx = -1
    items.forEach((it, i) => {
      const t = it.t, inFront = e.x >= t.wx + t.X || e.y >= t.wy + t.Y
      const over = ex + 16 > it.x && ex - 16 < it.x + it.f[3] && ey > it.y && ey - 44 < it.y + it.f[4]
      if (over && inFront) idx = i
    })
    ;(idx < 0 ? before : items[idx].after).push({ e, ex, ey })
  }
  const drawEnt = ({ e, ex, ey }) => {
    if (e.pick) { const f = frameOf(e.pick, 0); drawFrame(f, ex - f[3] / 2, ey - f[4] - 2 - Math.abs(Math.sin(now * 3 + e.x)) * 3); return }
    if (e === player && player.inv > now && Math.floor(now * 20) % 2 && player.state !== "dead") return
    const [f, dx, dy, flip, alpha] = entSprite(e)
    drawFrame(f, ex + dx, ey + dy, flip, alpha)
    if (e.enemy && e.state !== "dead" && e.hp < e.hpMax && !e.boss) {
      g.fillStyle = "#1a0d10"; g.fillRect(Math.round(ex - 8), Math.round(ey + 4), 16, 3)
      g.fillStyle = "#e04848"; g.fillRect(Math.round(ex - 7), Math.round(ey + 5), Math.round((14 * e.hp) / e.hpMax), 1)
    }
  }
  const order = (a, b) => a.e.x + a.e.y - (b.e.x + b.e.y)
  before.sort(order).forEach(drawEnt)
  for (const it of items) {
    if (it.x > VW || it.y > VH || it.x + it.f[3] < 0 || it.y + it.f[4] < -60) { it.after.sort(order).forEach(drawEnt); continue }
    drawFrame(it.f, it.x, it.y)
    for (const f of it.t.flags) flag(it.cx + f.x, it.cy + f.y, f.m, f.ramp)
    for (const [sx, sy] of it.t.smoke) smoke(it.cx + sx, it.cy + sy, it.t.wx + sx)
    it.after.sort(order).forEach(drawEnt)
  }

  for (const f of fx) { const [x, y] = W(f.x, f.y); const fr = frameOf(f.name, (now - f.t) * 1000, false); if (fr) drawFrame(fr, x - fr[3] / 2, y - fr[4] / 2 - f.lift, f.flip) }

  // hearts
  for (let i = 0; i < player.max; i++) drawFrame(frameOf(i < player.hp ? "item_heart" : "item_heart_empty", 0), 4 + i * 12, 4)
  // boss bar
  const boss = ents.find((e) => e.boss && e.state !== "dead" && e.aggroed)
  if (boss) {
    const w = Math.min(160, VW - 40), x = Math.round((VW - w) / 2)
    g.fillStyle = "#1a0d10"; g.fillRect(x - 1, VH - 14, w + 2, 6); g.fillStyle = "#9a2ad8"; g.fillRect(x, VH - 13, Math.round((w * boss.hp) / boss.hpMax), 4)
  }
  if (isTouch) {                                     // touch hints
    g.globalAlpha = 0.25; g.fillStyle = "#fff"
    if (touchMove) { g.beginPath(); g.arc(touchMove.x0 / S, touchMove.y0 / S, 16, 0, 7); g.fill() }
    g.beginPath(); g.arc(VW - 30, VH - 30, 14, 0, 7); g.fill(); g.globalAlpha = 1
  }

  out.imageSmoothingEnabled = false
  out.drawImage(view, 0, 0, VW * S, VH * S)

  // text on the full-size canvas
  const text = (s, x, y, size, col = "#fff3d0", align = "center") => {
    out.font = `bold ${size * S}px "Trebuchet MS", sans-serif`; out.textAlign = align; out.lineWidth = Math.max(2, S * 1.5)
    out.strokeStyle = "#140c10"; out.strokeText(s, x * S, y * S); out.fillStyle = col; out.fillText(s, x * S, y * S)
  }
  for (const e of ents) if (e.kind === "npc" && dist(e, player) < 30) { const [x, y] = W(e.x, e.y); text(e.say, Math.max(70, Math.min(VW - 70, x)), y - 48, 6) }
  if (dist(player, { x: map.portal.at[0], y: map.portal.at[1] }) < 50) text(map.portal.label, ppx, ppy - 30, 6, "#d8b0ff")
  if (boss) text("Necromancer", VW / 2, VH - 17, 6, "#e0b8ff")
  if (banner && banner.t > now) text(banner.text, VW / 2, 40, banner.big ? 14 : 11, banner.col || "#fff3d0")
  if (now < 7) text(isTouch ? "Drag on the left to move, tap the right to attack" : "Arrows / WASD to move, Space or J to attack", VW / 2, VH - 24, 6, "#c8c0b0")
  if (player.state === "dead") text("You fell...", VW / 2, VH / 2, 12, "#ff8070")
}

// a flag: a wave runs down the cloth from the pole, drawn in blocks of m px
function flag(x, y, m, ramp) {
  const ph = now * 5
  for (let i = 0; i < 7; i++) {
    const s = Math.sin(i * 0.9 - ph), wy = Math.round(s * (0.3 + i * 0.18))
    g.fillStyle = ramp[s > 0.3 ? 4 : s < -0.4 ? 2 : 3]
    g.fillRect(Math.round(x + i * m), Math.round(y + wy * m), m, (3 - (i > 5 ? 1 : 0)) * m)
  }
}

// chimney smoke: puffs rise, drift with the wind, grow and thin out
const SMOKE = ["#e8e6ec", "#bcb8c4", "#8e8a98"]
function smoke(x, y, seed) {
  for (let k = 0; k < 4; k++) {
    const t = (now / 3 + k / 4 + (seed % 7) / 7) % 1, cx = x + t * 22 + Math.sin(t * 6 + seed) * 2, cy = y - 3 - t * 46, r = 2.5 + t * 7
    g.globalAlpha = t > 0.7 ? (1 - t) / 0.3 : 1
    g.fillStyle = t < 0.3 ? SMOKE[0] : t < 0.65 ? SMOKE[1] : SMOKE[2]
    g.beginPath(); g.arc(Math.round(cx), Math.round(cy), Math.round(r), 0, 7); g.fill()
  }
  g.globalAlpha = 1
}

// ---------- update ----------
function hurt(e, dmg, from) {
  if (e === player) {
    if (player.inv > now || player.state === "dead") return
    player.hp -= dmg; player.inv = now + 1; sfx(110, 0.15, "square")
    if (player.hp <= 0) { player.hp = 0; player.state = "dead"; player.st = now; player.dead = now; return }
    player.state = "hurt"; player.st = now
  } else {
    e.hp -= dmg; e.flashT = now + 0.18; e.aggroed = true; sfx(300, 0.06, "square")
    fx.push({ name: "fx_hit", x: e.x, y: e.y, t: now, lift: 14 })
    if (e.char && e.state !== "dead") { e.state = "hurt"; e.st = now }
    if (e.hp <= 0) {
      e.state = "dead"; e.st = now; sfx(80, 0.3, "sawtooth")
      if (!e.char) fx.push({ name: "fx_poof", x: e.x, y: e.y, t: now, lift: 8 })
      if (Math.random() < (e.boss ? 1 : 0.35)) pickups.push({ pick: Math.random() < 0.5 ? "item_heart" : "item_potion", x: e.x, y: e.y })
      if (e.boss) { won = true; banner = { text: "Gravenspire is free! You win!", t: now + 6, big: true, col: "#ffe070" }; for (const o of map.live) if (o !== e && o.state !== "dead") hurt(o, 99, player) }
    }
  }
  const l = dist(e, from) || 1, k = e === player ? 10 : e.boss ? 3 : 9
  moveBy(e, ((e.x - from.x) / l) * k, ((e.y - from.y) / l) * k)
}

function update(dt) {
  // player
  const P = player
  if (P.state === "dead") {
    if (now - P.dead > 2.5) { P.hp = P.max; P.state = "idle"; P.inv = now + 2; loadMap("village", Q.maps.village.start) }
  } else {
    const [dx, dy] = inputDir()
    const busy = (P.state === "attack" && now - P.st < 0.4) || (P.state === "hurt" && now - P.st < 0.25)
    if (attackPressed && P.state !== "attack") { P.state = "attack"; P.st = now; P.hit = false; sfx(520, 0.07, "triangle") }
    attackPressed = false
    if (P.state === "attack" && !P.hit && now - P.st > 0.15) {
      P.hit = true
      const [fx0, fy0] = FACE_VEC[P.face]
      for (const e of ents) if (e.enemy && e.state !== "dead") {
        const [sx, sy] = toScreen(e.x - P.x, e.y - P.y), l = Math.hypot(sx, sy) || 1
        if (dist(e, P) < 24 && (sx * fx0 + sy * fy0) / l > -0.3) hurt(e, 1, P)
      }
    }
    if (!busy) {
      if (dx || dy) {
        const [wx, wy] = screenToWorld(dx, dy), sp = 52 * dt
        moveBy(P, wx * sp, wy * sp); P.face = facingOf(dx, dy, P.face)
        if (P.state !== "walk") { P.state = "walk"; P.st = now }
      } else if (P.state !== "idle") { P.state = "idle"; P.st = now }
    }
    const ft = flags[Math.floor(P.y / T) * N + Math.floor(P.x / T)]
    if (ft === 2) hurt(P, 1, { x: P.x - 1, y: P.y })                        // poison burns
    if (dist(P, { x: map.portal.at[0], y: map.portal.at[1] }) < 11) { sfx(660, 0.3, "sine"); loadMap(map.portal.to, map.portal.arrive); return }
    for (const p of pickups.slice()) if (dist(p, P) < 9) { P.hp = Math.min(P.max, P.hp + (p.pick === "item_potion" ? 3 : 1)); pickups.splice(pickups.indexOf(p), 1); sfx(880, 0.12, "sine") }
  }

  // others
  for (const e of ents) {
    if (e.state === "dead") { if (e.char && now - e.st > 2) e.fade = Math.max(0, 1 - (now - e.st - 2)); continue }
    if (e.kind === "npc") {                          // wander near home, stop to face the player
      if (dist(e, P) < 30) { const [sx, sy] = toScreen(P.x - e.x, P.y - e.y); e.face = facingOf(sx, sy, e.face); if (e.state !== "idle") { e.state = "idle"; e.st = now }; continue }
      e.wait -= dt
      if (e.wait <= 0 && !e.goal) { e.goal = [e.home[0] + (Math.random() - 0.5) * 40, e.home[1] + (Math.random() - 0.5) * 40]; e.state = "walk"; e.st = now }
      if (e.goal) {
        const gx = e.goal[0] - e.x, gy = e.goal[1] - e.y, l = Math.hypot(gx, gy)
        if (l < 2 || e.stuck > 2) { e.goal = null; e.stuck = 0; e.wait = 1 + Math.random() * 3; e.state = "idle"; e.st = now; continue }
        const ox = e.x, oy = e.y; moveBy(e, (gx / l) * 16 * dt, (gy / l) * 16 * dt)
        if (Math.hypot(e.x - ox, e.y - oy) < 0.05) e.stuck = (e.stuck || 0) + dt
        const [sx, sy] = toScreen(gx, gy); e.face = facingOf(sx, sy, e.face)
      }
      continue
    }
    e.cd -= dt
    const d = dist(e, P), alive = P.state !== "dead"
    if (alive && d < e.aggro) e.aggroed = true
    if (e.aggroed && (!alive || d > e.aggro * 1.8)) e.aggroed = false
    const acting = (e.state === "attack" && now - e.st < 0.4) || (e.state === "hurt" && now - e.st < 0.25) || (e.state === "cast" && now - e.st < 0.6)
    if (e.char && e.state === "attack" && !e.hit && now - e.st > 0.2) { e.hit = true; if (dist(e, P) < 20) hurt(P, e.dmg, e) }
    if (acting) continue
    if (e.boss && e.aggroed && e.cd <= 0 && Math.random() < 0.02) {          // the necromancer raises a skeleton
      e.state = "cast"; e.st = now; e.cd = 1.2; sfx(200, 0.4, "sawtooth")
      const a = Math.random() * 6.28, s = spawn("skeleton", e.x + Math.cos(a) * 20, e.y + Math.sin(a) * 20, { aggroed: true })
      if (!solidAt(s.x, s.y)) { map.live.push(s); ents.push(s); fx.push({ name: "fx_poof", x: s.x, y: s.y, t: now, lift: 8 }) }
      continue
    }
    let gx, gy, sp = e.speed
    if (e.aggroed && alive) { gx = P.x - e.x; gy = P.y - e.y }
    else { gx = e.home[0] + Math.sin(now * 0.5 + e.wob) * 14 - e.x; gy = e.home[1] + Math.cos(now * 0.4 + e.wob) * 14 - e.y; sp *= 0.4 }
    const l = Math.hypot(gx, gy)
    if (e.aggroed && alive && l < (e.char ? 14 : 9)) {
      if (e.cd <= 0) {
        e.cd = e.boss ? 1.1 : 1.3
        if (e.char) { e.state = "attack"; e.st = now; e.hit = false } else hurt(P, e.dmg, e)
      }
      if (e.char && e.state !== "idle" && e.state !== "attack") { e.state = "idle"; e.st = now }
    } else if (l > 1) {
      if (e.kind === "bat") { gx += Math.sin(now * 7 + e.wob) * l * 0.6 }
      moveBy(e, (gx / l) * sp * dt, (gy / l) * sp * dt)
      const [sx, sy] = toScreen(gx, gy); e.face = facingOf(sx, sy, e.face)
      if (e.state !== "walk") { e.state = "walk"; e.st = now }
    }
  }
  // keep monsters from piling up on one spot (and on the hero)
  const live = ents.filter((e) => e.enemy && e.state !== "dead")
  for (const a of live) for (const o of [...live, P]) {
    if (o === a) continue
    const dx = a.x - o.x, dy = a.y - o.y, l = Math.hypot(dx, dy), m = o === P ? 7 : 10
    if (l > 0.01 && l < m) moveBy(a, (dx / l) * (m - l) * 0.3, (dy / l) * (m - l) * 0.3)
  }
  fx = fx.filter((f) => now - f.t < 0.6)
}

// ---------- sound: tiny synth blips ----------
let AC = null
function sfx(freq, len, type) {
  try {
    AC ||= new (window.AudioContext || window.webkitAudioContext)()
    const o = AC.createOscillator(), v = AC.createGain()
    o.type = type; o.frequency.setValueAtTime(freq, AC.currentTime); o.frequency.exponentialRampToValueAtTime(Math.max(40, freq * 0.5), AC.currentTime + len)
    v.gain.setValueAtTime(0.06, AC.currentTime); v.gain.exponentialRampToValueAtTime(0.001, AC.currentTime + len)
    o.connect(v).connect(AC.destination); o.start(); o.stop(AC.currentTime + len)
  } catch (_) {}
}

// ---------- loop ----------
let last = performance.now()
function loop(t) {
  const dt = Math.min(0.05, (t - last) / 1000); last = t; now = (t - t0) / 1000
  update(dt); render()
  requestAnimationFrame(loop)
}
let loaded = 0
for (const im of Object.values(IMG)) im.onload = () => { if (++loaded === Object.keys(IMG).length) { loadMap("village", Q.maps.village.start); requestAnimationFrame(loop) } }
if (location.hash === "#debug") window.__quest = { player, get ents() { return ents }, get map() { return mapName }, loadMap, keys, press: () => (attackPressed = true) }
