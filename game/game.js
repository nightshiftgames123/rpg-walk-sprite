// Spires of Night: a small action RPG built from the rpg-walk-sprite library.
{
const D = window.GAME_DATA, W = 640, H = 384
const cv = document.getElementById("c"), g = cv.getContext("2d")
g.imageSmoothingEnabled = false
const FONT = '"Pixelify Sans", monospace'
const HEROES = {
  lorian: { name: "Lorian", role: "Bard", hp: 6, speed: 74, dmg: 1, atk: 0.36, note: "Balanced, quick dagger" },
  benja: { name: "Benja", role: "Adventurer", hp: 5, speed: 90, dmg: 1, atk: 0.3, note: "Fastest on his feet" },
  lyra: { name: "Lyra", role: "Sorceress", hp: 4, speed: 70, dmg: 1, atk: 0.5, ranged: true, note: "Casts fire bolts from afar" },
  eldrin: { name: "Eldrin", role: "Elf knight", hp: 8, speed: 62, dmg: 2, atk: 0.42, note: "Tough, twin blades hit hard" },
}
const HERO_TIPS = {
  lorian: "A song for luck! The crypt's spikes rise and sink in rhythm. Wait, then run.",
  benja: "I scouted the crypt. The iron door's key is in a chest by the west wall.",
  lyra: "The necromancer throws his bolts in fans. Strike between the volleys.",
  eldrin: "His dark knight guards the cathedral steps. Keep moving and he cannot pin you.",
}
const EN = {
  slime: { hp: 2, spd: 26, mon: "slime", w: 20, h: 16, ai: "hop", drop: 0.5 },
  slime_blue: { hp: 3, spd: 30, mon: "slime_blue", flash: "slime", w: 20, h: 16, ai: "hop", drop: 0.6 },
  slime_red: { hp: 4, spd: 36, mon: "slime_red", flash: "slime", w: 20, h: 16, ai: "hop", drop: 0.7 },
  bat: { hp: 1, spd: 64, mon: "bat", w: 20, h: 14, ai: "flutter", fly: true, lift: 16, drop: 0.4 },
  skeleton: { hp: 3, spd: 34, mon: "skeleton", w: 16, h: 34, ai: "chase", drop: 0.6 },
  spider: { hp: 2, spd: 60, mon: "spider", w: 22, h: 14, ai: "dash", drop: 0.5 },
  ghost: { hp: 3, spd: 26, mon: "ghost", w: 18, h: 28, ai: "chase", fly: true, lift: 6, drop: 0.6 },
  goblin: { hp: 3, spd: 50, char: "goblin", w: 16, h: 36, ai: "melee", drop: 0.8 },
  cultist: { hp: 3, spd: 34, char: "cultist", w: 16, h: 36, ai: "caster", drop: 0.7 },
  darkknight: { hp: 10, spd: 42, char: "darkknight", w: 18, h: 38, ai: "melee", dmg: 1, drop: 1, mini: true },
  necromancer: { hp: 20, spd: 28, char: "necromancer", w: 18, h: 38, ai: "boss", boss: true },
}
const AN = ["walk", "idle", "attack", "cast", "hurt"], DIRS = ["down", "up", "left", "right"]
const FPS = { walk: 8, idle: 4, attack: 10, cast: 8, hurt: 10 }

// ---------- loading ----------
const IMG = {}
const CHARS = ["lorian", "benja", "lyra", "eldrin", "necromancer", "darkknight", "vampire", "goblin", "cultist", "guard", "maid", "merchant"]
const list = [["atlas", "assets/atlas.png"], ...Object.keys(D.maps).map((m) => ["map_" + m, `assets/map_${m}.png`]), ...CHARS.map((c) => ["char_" + c, `assets/char_${c}.png`])]
let loaded = 0
const loadAll = Promise.all(list.map(([k, src]) => new Promise((r) => { const i = new Image(); i.onload = i.onerror = () => { loaded++; IMG[k] = i; r() }; i.src = src })))

// ---------- audio ----------
let AC = null, muted = false, musicTimer = null
try { muted = localStorage.getItem("spires_mute") === "1" } catch {}
function audio() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)() } catch { AC = null } } if (AC && AC.state === "suspended") AC.resume(); return AC }
function tone(f0, f1, dur, type = "square", vol = 0.08, when = 0) {
  if (muted || !AC) return
  const t0 = AC.currentTime + when, o = AC.createOscillator(), v = AC.createGain()
  o.type = type; o.frequency.setValueAtTime(f0, t0); o.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t0 + dur)
  v.gain.setValueAtTime(vol, t0); v.gain.exponentialRampToValueAtTime(0.0005, t0 + dur)
  o.connect(v); v.connect(AC.destination); o.start(t0); o.stop(t0 + dur + 0.02)
}
const SFX = {
  swing: () => tone(700, 180, 0.09, "triangle", 0.07),
  cast: () => { tone(400, 900, 0.18, "triangle", 0.07); tone(800, 1600, 0.12, "sine", 0.04, 0.05) },
  hit: () => tone(260, 90, 0.11, "square", 0.08),
  hurt: () => { tone(320, 70, 0.28, "sawtooth", 0.08) },
  coin: () => { tone(988, 988, 0.06, "square", 0.05); tone(1319, 1319, 0.12, "square", 0.05, 0.06) },
  item: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, f, 0.12, "square", 0.05, i * 0.08)),
  door: () => tone(110, 60, 0.4, "sawtooth", 0.07),
  poof: () => tone(180, 40, 0.2, "triangle", 0.08),
  orb: () => tone(220, 520, 0.2, "sine", 0.06),
  win: () => [523, 659, 784, 659, 784, 1047].forEach((f, i) => tone(f, f, 0.22, "square", 0.05, i * 0.16)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => tone(f, f, 0.3, "triangle", 0.07, i * 0.22)),
}
const SONGS = {   // [bass, lead] note numbers (semitones from A3), 0 = rest
  capital: { step: 0.2, bass: [0, 0, 7, 7, 5, 5, 3, 3], lead: [12, 16, 19, 16, 17, 21, 19, 0, 12, 16, 19, 24, 22, 19, 17, 0] },
  crypt: { step: 0.28, bass: [0, 0, -2, -2, -4, -4, -5, -5], lead: [12, 0, 15, 0, 14, 12, 10, 0, 12, 0, 15, 17, 15, 14, 12, 0] },
  darkcity: { step: 0.18, bass: [0, 0, 1, 1, 0, 0, -2, -2], lead: [12, 13, 12, 0, 15, 13, 12, 0, 12, 13, 16, 15, 13, 12, 10, 0] },
}
function music(name) {
  clearInterval(musicTimer); musicTimer = null
  const s = SONGS[name]; if (!s || !AC) return
  let i = 0
  musicTimer = setInterval(() => {
    if (muted || !AC || paused()) return
    const hz = (n) => 220 * Math.pow(2, n / 12)
    if (i % 2 === 0) { const b = s.bass[(i / 2) % s.bass.length]; tone(hz(b - 12), hz(b - 12), s.step * 1.8, "triangle", 0.045) }
    const l = s.lead[i % s.lead.length]; if (l) tone(hz(l), hz(l), s.step * 0.9, "square", 0.018)
    i++
  }, s.step * 1000)
}

// ---------- input ----------
const keys = {}, hit = {}
const KEYMAP = { ArrowUp: "up", KeyW: "up", ArrowDown: "down", KeyS: "down", ArrowLeft: "left", KeyA: "left", ArrowRight: "right", KeyD: "right",
  Space: "attack", KeyJ: "attack", KeyE: "act", KeyK: "act", Enter: "act", KeyQ: "potion", KeyP: "pause", Escape: "pause", KeyM: "mute" }
addEventListener("keydown", (e) => { const k = KEYMAP[e.code]; if (!k) return; e.preventDefault(); audio(); if (!keys[k]) hit[k] = true; keys[k] = true })
addEventListener("keyup", (e) => { const k = KEYMAP[e.code]; if (k) keys[k] = false })
document.querySelectorAll("[data-k]").forEach((b) => {
  const k = b.dataset.k
  const on = (e) => { e.preventDefault(); audio(); if (!keys[k]) hit[k] = true; keys[k] = true; b.classList.add("on") }
  const off = (e) => { e.preventDefault(); keys[k] = false; b.classList.remove("on") }
  b.addEventListener("pointerdown", on); b.addEventListener("pointerup", off); b.addEventListener("pointerleave", off); b.addEventListener("pointercancel", off)
})
const press = (k) => { const v = hit[k]; hit[k] = false; return v }

// ---------- drawing helpers ----------
function frame(name, i) { const f = D.frames[name]; return f ? f[((i % f.length) + f.length) % f.length] : null }
function animIndex(name, t) { const f = D.frames[name]; if (!f) return 0; const total = f.reduce((s, x) => s + x[4], 0); let ms = (t * 1000) % total; for (let i = 0; i < f.length; i++) { ms -= f[i][4]; if (ms < 0) return i } return 0 }
function spr(name, i, x, y, flip = false, alpha = 1) {
  const f = frame(name, i); if (!f) return
  g.save(); g.globalAlpha = alpha
  if (flip) { g.translate(Math.round(x) + f[2], Math.round(y)); g.scale(-1, 1); g.drawImage(IMG.atlas, f[0], f[1], f[2], f[3], 0, 0, f[2], f[3]) }
  else g.drawImage(IMG.atlas, f[0], f[1], f[2], f[3], Math.round(x), Math.round(y), f[2], f[3])
  g.restore()
}
function charSpr(sheet, anim, dir, fi, x, y, alpha = 1) {
  const img = IMG["char_" + sheet]; if (!img) return
  const row = AN.indexOf(anim) * 4 + DIRS.indexOf(dir)
  g.globalAlpha = alpha; g.drawImage(img, (fi % 4) * 32, row * 44, 32, 44, Math.round(x - 16), Math.round(y - 42), 32, 44); g.globalAlpha = 1
}
function text(s, x, y, size = 12, color = "#f1ead8", align = "left", shadow = true) {
  g.font = `${size}px ${FONT}`; g.textAlign = align; g.textBaseline = "top"
  if (shadow) { g.fillStyle = "#0c0810"; g.fillText(s, x + 1, y + 1) }
  g.fillStyle = color; g.fillText(s, x, y)
}
function wrap(s, max, size) { g.font = `${size}px ${FONT}`; const out = []; let line = ""; for (const w of s.split(" ")) { const t = line ? line + " " + w : w; if (g.measureText(t).width > max && line) { out.push(line); line = w } else line = t } if (line) out.push(line); return out }
function panel(x, y, w, h) { g.fillStyle = "rgba(14,10,20,0.9)"; g.fillRect(x, y, w, h); g.strokeStyle = "#f2c94c"; g.lineWidth = 2; g.strokeRect(x + 1, y + 1, w - 2, h - 2) }

// ---------- world state ----------
let S = null           // the run: hero, inventory, per-map state
let M = null           // current map data
let mapName = ""
let P = null           // the player
let ents = [], shots = [], fx = [], drops = []
let mode = "title", modeT = 0, sel = 0, dialog = null, toast = null, fade = 0, pendingExit = null, time = 0, bossOn = false
let cont = null
try { cont = JSON.parse(localStorage.getItem("spires_save") || "null") } catch { cont = null }
const paused = () => mode === "pause"

function newRun(hero) {
  S = { hero, coins: 0, potions: 0, gems: 0, key: false, kills: 0, start: Date.now(), maps: {}, gifts: {} }
  P = { hero, x: 0, y: 0, dir: "down", hp: HEROES[hero].hp, max: HEROES[hero].hp, anim: "idle", at: 0, atk: 0, inv: 0, kx: 0, ky: 0, dead: 0 }
  enter("capital")
}
function mapState(name) {
  if (S.maps[name]) return S.maps[name]
  const m = D.maps[name]
  return (S.maps[name] = { dead: [], opened: [] , got: [] })
}
function enter(name, spawn) {
  mapName = name; M = D.maps[name]; const ms = mapState(name)
  const sp = spawn || M.spawn
  P.x = sp.x; P.y = sp.y; P.dir = sp.dir; P.kx = P.ky = 0; P.inv = Math.max(P.inv || 0, 1.5); P.lastSpawn = { name, sp }
  ents = []; shots = []; fx = []; drops = []; bossOn = false
  for (const n of M.npcs) ents.push({ t: "npc", ...n, home: n.dir })
  if (M.heroNpcs) Object.keys(HEROES).filter((h) => h !== S.hero).forEach((h, i) => { const s = M.heroNpcs[i]; ents.push({ t: "npc", sheet: h, x: s.x, y: s.y, dir: s.dir, home: s.dir, lines: [HERO_TIPS[h]], name: HEROES[h].name }) })
  M.enemies.forEach(([type, x, y], i) => { if (!ms.dead.includes(i)) ents.push(makeEnemy(type, x, y, i)) })
  if (M.boss && !ms.dead.includes("boss")) ents.push(makeEnemy(M.boss.type, M.boss.x, M.boss.y, "boss"))
  M.objects.forEach((o, i) => ents.push({ t: o.type, ...o, i, open: ms.opened.includes(i), phase: (i * 3) % 8 }))
  toast = { s: M.title, t: 2.4, big: true }
  music(name); save()
}
function makeEnemy(type, x, y, id) { const d = EN[type]; return { t: "enemy", type, d, id, x, y, hx: x, hy: y, hp: d.hp, dir: "down", vx: 0, vy: 0, kx: 0, ky: 0, flash: 0, at: 0, cd: 1 + Math.random(), anim: "idle", tm: Math.random() * 2, dead: 0 } }
function save() { if (!S) return; const snap = { ...S, map: mapName, hp: P.hp }; try { localStorage.setItem("spires_save", JSON.stringify(snap)) } catch {} ; cont = snap }

// ---------- collision ----------
const feet = (x, y) => [x - 6, y - 5, 12, 5]
const over = (a, b) => a[0] < b[0] + b[2] && a[0] + a[2] > b[0] && a[1] < b[1] + b[3] && a[1] + a[3] > b[1]
function blockedAt(x, y, fly, self) {
  const b = feet(x, y)
  if (b[0] < 0 || b[1] < 0 || b[0] + b[2] > W || b[1] + b[3] > H) return true
  if (fly) return false
  for (const s of M.solids) if (over(b, s)) return true
  if (M.blocked.length) {
    for (const [px, py] of [[b[0], b[1]], [b[0] + b[2], b[1]], [b[0], b[1] + b[3]], [b[0] + b[2], b[1] + b[3]]]) {
      const r = M.blocked[Math.floor(py / 32)]; if (r && r[Math.floor(px / 32)] && !(M.bridges || []).some((br) => over([px, py, 1, 1], br))) return true
    }
  }
  for (const e of ents) {
    if (e === self) continue
    if (e.t === "npc" && over(b, [e.x - 7, e.y - 6, 14, 6])) return true
    if (e.t === "chest" && over(b, [e.x + 1, e.y + 8, 24, 13])) return true
  }
  return false
}
function move(a, dx, dy, fly) {
  if (blockedAt(a.x, a.y, fly, a)) { a.x += dx; a.y += dy; return } // stuck inside something: let it walk out
  if (dx && !blockedAt(a.x + dx, a.y, fly, a)) a.x += dx
  if (dy && !blockedAt(a.x, a.y + dy, fly, a)) a.y += dy
}
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)
const bodyOf = (e) => e.t === "enemy" ? [e.x - e.d.w / 2, e.y - e.d.h - (e.d.lift || 0), e.d.w, e.d.h] : [e.x - 7, e.y - 30, 14, 30]
const dirTo = (dx, dy) => Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? "left" : "right") : (dy < 0 ? "up" : "down")

// ---------- combat ----------
function hurtPlayer(n, from) {
  if (P.inv > 0 || P.dead || mode !== "play") return
  P.hp -= n; P.inv = 1.1; SFX.hurt()
  const d = Math.hypot(P.x - from.x, P.y - from.y) || 1; P.kx = (P.x - from.x) / d * 160; P.ky = (P.y - from.y) / d * 160
  P.anim = "hurt"; P.at = 0
  if (P.hp <= 0) { P.hp = 0; P.dead = 0.01; SFX.lose() }
}
function hurtEnemy(e, n, from) {
  if (e.dead || e.flash > 0.05) return
  e.hp -= n; e.flash = 0.18; SFX.hit()
  const d = Math.hypot(e.x - from.x, e.y - from.y) || 1, kb = e.d.boss ? 60 : e.d.mini ? 90 : 190
  e.kx = (e.x - from.x) / d * kb; e.ky = (e.y - from.y) / d * kb
  if (e.d.char) { e.anim = "hurt"; e.at = 0 }
  if (e.d.boss) { e.hits = (e.hits || 0) + 1; if (e.hits % 4 === 0) teleport(e) }
  if (e.hp <= 0) kill(e)
}
function kill(e) {
  e.dead = 0.01; S.kills++; mapState(mapName).dead.push(e.id)
  if (e.d.char) { fx.push({ n: e.d.char + "_death", x: e.x - 14, y: e.y - 42, t: 0, hold: true, life: 2.6 }) }
  else { fx.push({ n: "fx_poof", x: e.x - 12, y: e.y - 18 - (e.d.lift || 0), t: 0, life: 0.45 }); SFX.poof() }
  const r = Math.random()
  if (e.d.mini) { drops.push({ k: "potion", x: e.x, y: e.y, t: 0 }); drops.push({ k: "coin", x: e.x + 10, y: e.y, t: 0 }); toast = { s: "The dark knight falls!", t: 2.5 } }
  else if (e.d.drop && r < e.d.drop) drops.push({ k: r < e.d.drop * 0.25 ? "heart" : "coin", x: e.x, y: e.y - 2, t: 0 })
  if (e.d.boss) { toast = { s: "The necromancer is destroyed!", t: 3 }; setTimeout(() => { if (mode === "play") { mode = "win"; modeT = 0; SFX.win(); clearInterval(musicTimer) ; try { localStorage.removeItem("spires_save") } catch {} ; cont = null } }, 2600) }
}
function teleport(e) {
  fx.push({ n: "fx_poof", x: e.x - 12, y: e.y - 24, t: 0, life: 0.45 })
  const spots = [[240, 250], [400, 250], [320, 320], [260, 320], [380, 320], [320, 240]]
  const s = spots[Math.floor(Math.random() * spots.length)]; e.x = s[0]; e.y = s[1]; SFX.orb()
  fx.push({ n: "fx_poof", x: e.x - 12, y: e.y - 24, t: 0, life: 0.45 })
}
function shoot(from, tx, ty, kind, hostile, speed = 120, spread = 0) {
  const a = Math.atan2(ty - from.y, tx - from.x) + spread
  shots.push({ n: kind, x: from.x, y: from.y - 16, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, hostile, life: 3 })
}
function playerAttack() {
  const h = HEROES[S.hero]
  if (P.atk > 0 || P.dead) return
  P.atk = h.atk; P.at = 0
  if (h.ranged) {
    P.anim = "cast"; SFX.cast()
    const v = { down: [0, 1], up: [0, -1], left: [-1, 0], right: [1, 0] }[P.dir]
    shots.push({ n: "fx_fireball", x: P.x + v[0] * 8, y: P.y - 18 + v[1] * 6, vx: v[0] * 190, vy: v[1] * 190, hostile: false, life: 1.4, dmg: 1 })
    return
  }
  P.anim = "attack"; SFX.swing(); P.swung = false
}
function swingHits() {
  const r = { down: [P.x - 16, P.y - 12, 32, 24], up: [P.x - 16, P.y - 44, 32, 24], left: [P.x - 30, P.y - 32, 26, 28], right: [P.x + 4, P.y - 32, 26, 28] }[P.dir]
  for (const e of ents) if (e.t === "enemy" && !e.dead && over(r, bodyOf(e))) hurtEnemy(e, HEROES[S.hero].dmg, P)
}

// ---------- update ----------
function update(dt) {
  time += dt; modeT += dt
  if (toast && (toast.t -= dt) <= 0) toast = null
  if (press("mute")) { muted = !muted; try { localStorage.setItem("spires_mute", muted ? "1" : "0") } catch {} ; updMute() }
  if (mode === "title") return updTitle()
  if (mode === "win" || mode === "over") {
    if (modeT > 1 && (press("act") || press("attack"))) {
      if (mode === "win") { mode = "title"; modeT = 0 }
      else { P.hp = P.max; P.dead = 0; P.inv = 1.5; mode = "play"; const b = ents.find((e) => e.d && e.d.boss); if (b) b.hp = b.d.hp; enter(P.lastSpawn.name, P.lastSpawn.sp) }
    }
    return
  }
  if (press("pause")) { mode = mode === "pause" ? "play" : "pause"; return }
  if (mode === "pause") return
  if (fade > 0) { fade -= dt * 3; if (fade <= 0.5 && pendingExit) { const ex = pendingExit; pendingExit = null; enter(ex.to, ex.spawn); SFX.door() } return }
  if (dialog) { if (press("act") || press("attack")) { dialog.i++; if (dialog.i >= dialog.lines.length) { if (dialog.done) dialog.done(); dialog = null } } return }
  updPlayer(dt)
  for (const e of ents) if (e.t === "enemy") updEnemy(e, dt)
  ents = ents.filter((e) => !(e.t === "enemy" && e.dead))
  for (const s of shots) {
    s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt
    if (s.x < -10 || s.x > W + 10 || s.y < -10 || s.y > H + 10) s.life = 0
    if (s.hostile) { if (!P.dead && over([P.x - 6, P.y - 28, 12, 26], [s.x - 4, s.y - 4, 8, 8])) { hurtPlayer(s.dmg || 1, s); s.life = 0 } }
    else for (const e of ents) if (e.t === "enemy" && !e.dead && over(bodyOf(e), [s.x - 5, s.y - 5, 10, 10])) { hurtEnemy(e, s.dmg || 1, { x: s.x - s.vx, y: s.y - s.vy }); s.life = 0; fx.push({ n: "fx_sparkle", x: s.x - 4, y: s.y - 4, t: 0, life: 0.3 }); break }
    if (!s.hostile && M.solids.some((b) => over([s.x - 2, s.y + 12, 4, 4], b))) { s.life = 0 }
  }
  shots = shots.filter((s) => s.life > 0)
  for (const f of fx) f.t += dt
  fx = fx.filter((f) => f.t < f.life)
  for (const d of drops) {
    d.t += dt
    if (!P.dead && Math.hypot(P.x - d.x, P.y - d.y) < 14 && d.t > 0.3) {
      d.got = true
      if (d.k === "coin") { S.coins++; SFX.coin() }
      if (d.k === "heart") { P.hp = Math.min(P.max, P.hp + 1); SFX.coin() }
      if (d.k === "potion") { S.potions++; SFX.item(); toast = { s: "Potion! Press Q to drink.", t: 2 } }
    }
  }
  drops = drops.filter((d) => !d.got)
  // spikes
  for (const o of ents) if (o.t === "spikes") { const f = Math.floor(time * 8 + o.phase) % 8; if (f >= 3 && f <= 6 && over(feet(P.x, P.y), [o.x + 3, o.y + 4, 26, 26])) hurtPlayer(1, { x: P.x, y: P.y - 1 }) }
  // exits
  for (const ex of M.exits) if (!P.dead && over(feet(P.x, P.y), [ex.rect[0], ex.rect[1] - 6, ex.rect[2], ex.rect[3] + 12])) {
    if (ex.needs === "key" && !S.key) { if (!toast || toast.s !== ex.locked) toast = { s: ex.locked, t: 2.6 }; P.y += 3; continue }
    pendingExit = ex; fade = 1; break
  }
  if (P.dead) { P.dead += dt; if (P.dead > 1.6) { mode = "over"; modeT = 0 } }
}
function updPlayer(dt) {
  const h = HEROES[S.hero]
  P.inv = Math.max(0, P.inv - dt); P.atk = Math.max(0, P.atk - dt); P.at += dt
  P.x += 0; move(P, P.kx * dt, P.ky * dt); P.kx *= 0.82; P.ky *= 0.82
  if (P.dead) return
  if (press("potion")) { if (S.potions > 0 && P.hp < P.max) { S.potions--; P.hp = Math.min(P.max, P.hp + 3); SFX.item(); fx.push({ n: "fx_sparkle", x: P.x - 4, y: P.y - 40, t: 0, life: 0.4 }) } else if (!S.potions) toast = { s: "No potions left.", t: 1.4 } }
  if (press("act")) interact()
  if (press("attack")) playerAttack()
  const busy = (P.anim === "attack" || P.anim === "cast") && P.at < h.atk
  if (P.anim === "attack" && !P.swung && P.at > 0.08) { P.swung = true; swingHits() }
  let dx = (keys.right ? 1 : 0) - (keys.left ? 1 : 0), dy = (keys.down ? 1 : 0) - (keys.up ? 1 : 0)
  if (busy) { dx *= 0.25; dy *= 0.25 }
  if (dx || dy) {
    const l = Math.hypot(dx, dy); const sp = h.speed * dt / (l > 1 ? l : 1)
    move(P, dx * sp, dy * sp)
    if (!busy) { P.dir = dirTo(dx, dy); if (P.anim !== "walk") { P.anim = "walk"; P.at = 0 } }
  } else if (!busy && P.anim !== "idle" && !(P.anim === "hurt" && P.at < 0.3)) { P.anim = "idle"; P.at = 0 }
}
function interact() {
  for (const e of ents) {
    if (e.t === "npc" && dist(P, e) < 30) {
      e.dir = dirTo(P.x - e.x, P.y - e.y)
      const who = e.name || { guard: "Royal guard", merchant: "Merchant", maid: "Townswoman", vampire: "Count Vesper" }[e.sheet] || ""
      dialog = { who, lines: e.lines, i: 0, done: () => { e.dir = e.home; if (e.gift && !S.gifts[who + e.x]) { S.gifts[who + e.x] = 1; S.potions++; SFX.item(); toast = { s: "You got a potion! Press Q to drink.", t: 2.4 } } } }
      return
    }
    if (e.t === "chest" && !e.open && Math.hypot(P.x - (e.x + 13), P.y - (e.y + 16)) < 30) {
      e.open = true; mapState(mapName).opened.push(e.i); SFX.item()
      fx.push({ n: "fx_sparkle", x: e.x + 8, y: e.y - 4, t: 0, life: 0.5 })
      if (e.item === "key") { S.key = true; toast = { s: "You found the crypt key!", t: 2.6 } }
      if (e.item === "potion") { S.potions++; toast = { s: "You found a potion!", t: 2.2 } }
      if (e.item === "gem") { S.gems++; S.coins += 10; toast = { s: "A glowing gem and 10 gold!", t: 2.2 } }
      save(); return
    }
  }
}
function updEnemy(e, dt) {
  const d = e.d; e.tm += dt; e.at += dt; e.cd -= dt; e.flash = Math.max(0, e.flash - dt)
  move(e, e.kx * dt, e.ky * dt, d.fly); e.kx *= 0.85; e.ky *= 0.85
  if (P.dead) return
  const dx = P.x - e.x, dy = P.y - e.y, dd = Math.hypot(dx, dy) || 1, aggro = d.boss ? 230 : d.mini ? 170 : 150
  let vx = 0, vy = 0
  if (d.boss && dd < aggro && !bossOn) { bossOn = true; toast = { s: "The necromancer turns to face you!", t: 2.4 } }
  if (dd < aggro) {
    const ux = dx / dd, uy = dy / dd
    if (d.ai === "hop") { const ph = e.tm % 0.9; if (ph < 0.38) { vx = ux * d.spd * 2.2; vy = uy * d.spd * 2.2 } }
    else if (d.ai === "flutter") { vx = ux * d.spd + Math.cos(e.tm * 5) * 40; vy = uy * d.spd + Math.sin(e.tm * 7) * 40 }
    else if (d.ai === "dash") { const ph = e.tm % 1.1; if (ph > 0.6) { vx = ux * d.spd * 2; vy = uy * d.spd * 2 } }
    else if (d.ai === "chase") { vx = ux * d.spd; vy = uy * d.spd }
    else if (d.ai === "melee") {
      if (e.anim === "attack" && e.at < 0.4) { if (!e.swung && e.at > 0.2) { e.swung = true; if (dd < 30) hurtPlayer(d.dmg || 1, e) } }
      else if (dd < 24 && e.cd <= 0) { e.anim = "attack"; e.at = 0; e.cd = d.mini ? 0.9 : 1.2; e.swung = false; e.dir = dirTo(dx, dy) }
      else { vx = ux * d.spd; vy = uy * d.spd }
    } else if (d.ai === "caster") {
      if (e.anim === "cast" && e.at < 0.5) {}
      else if (e.cd <= 0 && dd < 170) { e.anim = "cast"; e.at = 0; e.cd = 3.2; e.dir = dirTo(dx, dy); shoot(e, P.x, P.y - 10, "fx_fireball", true, 100); SFX.cast() }
      else if (dd < 80) { vx = -ux * d.spd; vy = -uy * d.spd } else if (dd > 130) { vx = ux * d.spd; vy = uy * d.spd }
    } else if (d.ai === "boss") {
      const rage = e.hp < d.hp / 2
      if (e.anim === "cast" && e.at < 0.6) {}
      else if (e.cd <= 0) {
        e.anim = "cast"; e.at = 0; e.cd = rage ? 2 : 2.6; e.dir = dirTo(dx, dy); SFX.orb()
        const n = rage ? 5 : 3; for (let i = 0; i < n; i++) shoot(e, P.x, P.y - 10, "fx_orb", true, rage ? 120 : 100, (i - (n - 1) / 2) * 0.22)
        e.summon = (e.summon || 0) + 1
        if (e.summon % 3 === 0 && ents.filter((x) => x.t === "enemy").length < 7) for (const k of [-1, 1]) { const m = makeEnemy(rage ? "skeleton" : "bat", e.x + k * 34, e.y + 10, "s" + Math.random()); ents.push(m); fx.push({ n: "fx_poof", x: m.x - 12, y: m.y - 24, t: 0, life: 0.45 }) }
      } else { vx = Math.cos(e.tm * 0.8) * d.spd; vy = Math.sin(e.tm * 1.1) * d.spd * 0.6; const hx = e.hx - e.x, hy = e.hy - e.y; if (Math.hypot(hx, hy) > 50) { vx += hx * 0.8; vy += hy * 0.8 } }
    }
  } else if (Math.hypot(e.hx - e.x, e.hy - e.y) > 6 && !d.boss) { const hx = e.hx - e.x, hy = e.hy - e.y, l = Math.hypot(hx, hy); vx = hx / l * d.spd * 0.5; vy = hy / l * d.spd * 0.5 }
  if (vx || vy) move(e, vx * dt, vy * dt, d.fly)
  e.mv = vx || vy
  if (d.char) {
    if ((e.anim === "attack" && e.at < 0.4) || (e.anim === "cast" && e.at < 0.5) || (e.anim === "hurt" && e.at < 0.3)) {}
    else { const a = e.mv ? "walk" : "idle"; if (e.anim !== a) { e.anim = a; e.at = 0 } if (e.mv) e.dir = dirTo(vx, vy) }
  } else if (vx) e.face = vx > 0 ? 1 : -1
  if (!d.char || d.ai !== "melee") if (over(bodyOf(e), [P.x - 6, P.y - 26, 12, 24]) && !d.boss) hurtPlayer(1, e)
}

// ---------- title ----------
const HKEYS = Object.keys(HEROES)
function updTitle() {
  if (press("left")) sel = (sel + 3) % 4
  if (press("right")) sel = (sel + 1) % 4
  if (press("up") || press("down")) {}
  if (press("act") || press("attack")) { newRun(HKEYS[sel]); mode = "play"; modeT = 0 }
  if (press("potion") && cont) { resume(cont) }
}
function resume(c) {
  newRun(c.hero); Object.assign(S, c); delete S.map; delete S.hp
  P.hp = Math.max(1, c.hp || P.max); enter(c.map || "capital"); mode = "play"; modeT = 0
}
cv.addEventListener("pointerdown", (e) => {
  audio()
  const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) * W / r.width, y = (e.clientY - r.top) * H / r.height
  if (mode === "title") {
    for (let i = 0; i < 4; i++) { const cx = 88 + i * 155; if (x > cx - 70 && x < cx + 70 && y > 130 && y < 320) { if (sel === i) { newRun(HKEYS[i]); mode = "play"; modeT = 0 } else sel = i } }
    if (cont && y > 336 && x > 200 && x < 440) resume(cont)
  } else if ((mode === "win" || mode === "over") && modeT > 1) hit.act = true
  else if (dialog) hit.act = true
})
function drawTitle() {
  g.drawImage(IMG.map_darkcity, Math.floor(time * 8) % 8 * 640, 0, 640, 384, 0, 0, 640, 384)
  g.fillStyle = "rgba(12,8,18,0.72)"; g.fillRect(0, 0, W, H)
  text("Spires of Night", W / 2, 26, 40, "#f2c94c", "center")
  text("Choose your hero", W / 2, 80, 16, "#d8d0e0", "center")
  HKEYS.forEach((k, i) => {
    const h = HEROES[k], cx = 88 + i * 155, on = i === sel
    g.fillStyle = on ? "rgba(242,201,76,0.16)" : "rgba(255,255,255,0.05)"; g.fillRect(cx - 70, 110, 140, 214)
    if (on) { g.strokeStyle = "#f2c94c"; g.lineWidth = 2; g.strokeRect(cx - 69, 111, 138, 212) }
    g.save(); g.translate(cx, 210); g.scale(2, 2)
    charSpr(k, on ? "walk" : "idle", "down", Math.floor(time * (on ? 8 : 4)), 0, 0)
    g.restore()
    text(h.name, cx, 222, 20, on ? "#f2c94c" : "#f1ead8", "center")
    text(h.role, cx, 246, 13, "#b8aecb", "center")
    wrap(h.note, 124, 12).forEach((l, j) => text(l, cx, 266 + j * 15, 12, "#d8d0e0", "center"))
    for (let j = 0; j < h.hp; j++) spr("item_heart", 0, cx - h.hp * 6 + j * 12, 302)
  })
  text("Arrows to choose, Space or Enter to start. Tap a card twice on touch screens.", W / 2, 338, 12, "#b8aecb", "center")
  if (cont) text(`Continue as ${HEROES[cont.hero].name} (press Q or tap here)`, W / 2, 356, 13, "#f2c94c", "center")
}

// ---------- draw ----------
function draw() {
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1
  if (mode === "title" || !M) { drawTitle(); return }
  const a = M.anim, mi = Math.floor(time * 1000 / a.ms) % a.frames
  g.drawImage(IMG["map_" + mapName], mi * 640, 0, 640, 384, 0, 0, 640, 384)
  // floor objects
  for (const o of ents) if (o.t === "spikes") spr("dun_spikes", Math.floor(time * 8 + o.phase) % 8, o.x, o.y)
  const L = []
  for (const [n, x, y] of M.sprites) { const f = frame(n, 0); if (!f) continue; L.push({ y: n === "vil_smoke" ? 9999 : y + f[3], f: () => spr(n, animIndex(n, time), x, y) }) }
  for (const e of ents) {
    if (e.t === "chest") L.push({ y: e.y + 21, f: () => spr(e.open ? "dun_chest_open" : "dun_chest", 0, e.x, e.open ? e.y - 4 : e.y) })
    if (e.t === "npc") L.push({ y: e.y, f: () => { shadow(e.x, e.y); charSpr(e.sheet, "idle", e.dir, Math.floor(time * 4), e.x, e.y) } })
    if (e.t === "enemy") L.push({ y: e.y, f: () => drawEnemy(e) })
  }
  for (const d of drops) L.push({ y: d.y, f: () => { const b = Math.round(Math.sin(d.t * 6) * 2) - 4; const n = { coin: "item_coin", heart: "item_heart", potion: "item_potion" }[d.k]; const f = frame(n, 0); spr(n, animIndex(n, time), d.x - f[2] / 2, d.y - f[3] + b) } })
  if (P) L.push({ y: P.y, f: drawPlayer })
  for (const f of fx) L.push({ y: f.hold ? f.y + 40 : f.y + 30, f: () => { const fr = D.frames[f.n]; if (!fr) return; const i = f.hold ? Math.min(fr.length - 1, Math.floor(f.t * 8)) : Math.min(fr.length - 1, Math.floor(f.t / f.life * fr.length)); spr(f.n, i, f.x, f.y, false, f.hold ? Math.min(1, (f.life - f.t) * 2) : 1) } })
  for (const s of shots) L.push({ y: s.y + 16, f: () => { const fr = frame(s.n, 0); spr(s.n, animIndex(s.n, time), s.x - fr[2] / 2, s.y - fr[3] / 2, s.vx > 0) } })
  L.sort((p, q) => p.y - q.y).forEach((l) => l.f())
  hud()
  if (dialog) drawDialog()
  if (toast) { const big = toast.big; const al = Math.min(1, toast.t * 2); g.globalAlpha = al; if (big) { text(toast.s, W / 2, 40, 28, "#f2c94c", "center") } else { const w = Math.min(560, 40 + toast.s.length * 7); panel(W / 2 - w / 2, 300, w, 30); text(toast.s, W / 2, 308, 14, "#f1ead8", "center", false) } g.globalAlpha = 1 }
  if (mode === "pause") { g.fillStyle = "rgba(12,8,18,0.7)"; g.fillRect(0, 0, W, H); text("Paused", W / 2, 150, 32, "#f2c94c", "center"); text("Press P or Esc to go on. M turns the sound on or off.", W / 2, 196, 14, "#d8d0e0", "center") }
  if (mode === "over") { g.fillStyle = `rgba(30,6,10,${Math.min(0.8, modeT)})`; g.fillRect(0, 0, W, H); text("You have fallen", W / 2, 140, 34, "#e4566c", "center"); if (modeT > 1) text("Press Space or tap to rise again", W / 2, 196, 15, "#f1ead8", "center") }
  if (mode === "win") drawWin()
  if (fade > 0) { g.fillStyle = `rgba(0,0,0,${1 - Math.abs(fade - 0.5) * 2})`; g.fillRect(0, 0, W, H) }
}
function shadow(x, y, r = 8) { g.fillStyle = "rgba(10,6,14,0.32)"; g.beginPath(); g.ellipse(x, y - 1, r, 3, 0, 0, Math.PI * 2); g.fill() }
function drawPlayer() {
  if (P.dead) { const fr = D.frames[S.hero + "_death"]; spr(S.hero + "_death", Math.min(fr.length - 1, Math.floor(P.dead * 7)), P.x - 14, P.y - 42); return }
  shadow(P.x, P.y)
  if (P.inv > 0 && Math.floor(P.inv * 14) % 2 === 0) return
  const fps = FPS[P.anim] || 8
  charSpr(S.hero, P.anim, P.dir, P.anim === "attack" || P.anim === "cast" || P.anim === "hurt" ? Math.min(3, Math.floor(P.at * fps)) : Math.floor(P.at * fps), P.x, P.y)
}
function drawEnemy(e) {
  const d = e.d
  if (d.char) {
    shadow(e.x, e.y, d.mini || d.boss ? 10 : 8)
    const fps = FPS[e.anim] || 8, once = e.anim !== "walk" && e.anim !== "idle"
    if (d.boss) { g.save(); g.globalAlpha = 0.25 + 0.15 * Math.sin(time * 4); g.fillStyle = "#8fe85e"; g.beginPath(); g.ellipse(e.x, e.y - 1, 16, 5, 0, 0, Math.PI * 2); g.fill(); g.restore() }
    charSpr(d.char, e.anim, e.dir, once ? Math.min(3, Math.floor(e.at * fps)) : Math.floor(e.at * fps), e.x, e.y)
    if (e.flash > 0) { g.globalCompositeOperation = "lighter"; g.globalAlpha = 0.6; charSpr(d.char, e.anim, e.dir, 0, e.x, e.y); g.globalCompositeOperation = "source-over"; g.globalAlpha = 1 }
    if (d.mini && e.hp < d.hp) bar(e.x - 14, e.y - 48, 28, e.hp / d.hp)
    return
  }
  const lift = d.lift ? d.lift + Math.sin(e.tm * 4) * 3 : 0
  shadow(e.x, e.y, d.w / 2.4)
  const n = e.flash > 0 ? "mon_" + (d.flash || d.mon) + "_flash" : "mon_" + d.mon, f = frame(n, 0)
  spr(n, animIndex("mon_" + d.mon, time + e.tm), e.x - f[2] / 2, e.y - f[3] - lift + 2, (e.face || -1) > 0, d.mon === "ghost" ? 0.85 : 1)
}
function bar(x, y, w, p) { g.fillStyle = "#1a0e14"; g.fillRect(x, y, w, 4); g.fillStyle = "#e4566c"; g.fillRect(x + 1, y + 1, Math.max(0, (w - 2) * p), 2) }
function hud() {
  for (let i = 0; i < P.max; i++) spr(i < P.hp ? "item_heart" : "item_heart_empty", 0, 8 + i * 14, 8)
  spr("item_coin", animIndex("item_coin", time), 8, 26); text(String(S.coins), 24, 25, 14)
  spr("item_potion", 0, 54, 24); text(String(S.potions), 68, 25, 14)
  if (S.gems) { spr("item_gem", 0, 90, 26); text(String(S.gems), 104, 25, 14) }
  if (S.key) spr("item_key", 0, 124, 28)
  const b = ents.find((e) => e.t === "enemy" && e.d.boss)
  if (b && bossOn) { text("Necromancer", W / 2, 6, 13, "#a8ff7a", "center"); g.fillStyle = "#0e0a14"; g.fillRect(W / 2 - 120, 24, 240, 8); g.fillStyle = "#3a9a42"; g.fillRect(W / 2 - 119, 25, 238 * Math.max(0, b.hp / b.d.hp), 6) }
}
function drawDialog() {
  panel(20, H - 98, W - 40, 86)
  if (dialog.who) text(dialog.who, 36, H - 90, 15, "#f2c94c")
  wrap(dialog.lines[dialog.i], W - 80, 14).slice(0, 3).forEach((l, j) => text(l, 36, H - 70 + j * 17, 14, "#f1ead8", "left", false))
  if (Math.floor(time * 2) % 2) text("Space", W - 40, H - 30, 11, "#b8aecb", "right", false)
}
function drawWin() {
  g.fillStyle = `rgba(14,10,20,${Math.min(0.82, modeT * 0.6)})`; g.fillRect(0, 0, W, H)
  if (modeT < 0.5) return
  text("The spell is broken", W / 2, 90, 34, "#f2c94c", "center")
  text(`${HEROES[S.hero].name} has saved the kingdom.`, W / 2, 140, 16, "#f1ead8", "center")
  const secs = Math.round((Date.now() - S.start) / 1000)
  text(`Time ${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")}    Gold ${S.coins}    Gems ${S.gems}    Foes ${S.kills}`, W / 2, 180, 15, "#d8d0e0", "center")
  g.save(); g.translate(W / 2, 290); g.scale(2, 2); charSpr(S.hero, "cast", "down", Math.floor(time * 8), 0, 0); g.restore()
  if (modeT > 1) text("Press Space or tap to play again", W / 2, 320, 14, "#b8aecb", "center")
}

if (location.hash === "#debug") window.__spires = { blockedAt, get dbg() { return { fade, dialog: !!dialog, time, pend: !!pendingExit } }, get P() { return P }, get S() { return S }, get ents() { return ents }, get mode() { return mode }, enter, newRun, setMode: (m) => { mode = m } }
// ---------- loop ----------
let last = 0
function loop(ts) {
  const dt = Math.min(0.05, (ts - last) / 1000 || 0); last = ts
  try { update(dt); draw() } catch (err) { console.error(err) }
  requestAnimationFrame(loop)
}
function updMute() { const b = document.getElementById("mute"); if (b) { b.textContent = muted ? "Sound off" : "Sound on"; b.setAttribute("aria-pressed", String(!muted)) } }
document.getElementById("mute")?.addEventListener("click", () => { audio(); muted = !muted; try { localStorage.setItem("spires_mute", muted ? "1" : "0") } catch {} ; updMute() })
updMute()
const fontReady = document.fonts ? document.fonts.load(`16px ${FONT}`).catch(() => {}) : Promise.resolve()
const bar0 = setInterval(() => { g.fillStyle = "#171021"; g.fillRect(0, 0, W, H); text(`Loading ${loaded} / ${list.length}`, W / 2, H / 2 - 8, 16, "#f2c94c", "center") }, 50)
Promise.all([loadAll, fontReady]).then(() => { clearInterval(bar0); requestAnimationFrame(loop) })
}
