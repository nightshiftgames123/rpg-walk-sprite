// rpgui.px.js: item icons, interface pieces and spell effects for pxl, matching the rest of the library.
// Include rpgmonsters.px.js first: this file reuses its ink, white, red, gold, glass, cork, smoke, poison,
// magic and fire keys. Icons are 16x16 with outline (icon_*), interface pieces are ui_*, effects fx_*.
// Own keys are Thai letters, so nothing clashes.

pal({
  "ก": "#eef1f6", "ข": "#aab2be", "ค": "#6a7280", "ง": "#3a404c",            // steel
  "จ": "#c88c52", "ฉ": "#8c5c32", "ช": "#5a3a1e",                              // wood
  "ซ": "#a4663c", "ฌ": "#6a3e22",                                              // leather
  "ญ": "#62b84e", "ฎ": "#2e6e2e",                                              // leaf
  "ฏ": "#eab666", "ฐ": "#b07a34",                                              // bread
  "ฑ": "#f8dc5a", "ฒ": "#c8a030",                                              // cheese
  "ณ": "#f4ead0", "ด": "#c8b890", "ต": "#8a7a58",                              // paper
  "ถ": "#4a8ae0", "ท": "#2a4e9a", "ธ": "#a8d4ff",                              // blue
  "น": "#1c1626", "บ": "#2e2640", "ป": "#4a3e66", "ผ": "#6a5a8e",              // panel
  "ฝ": "#e8826a", "พ": "#a84a3a",                                              // meat
  "ฟ": "#fffbc0", "ภ": "#9adcff",                                              // lightning
})
ramps("งคขก", "ชฉจ", "ฌซ", "ฎญ", "ฐฏ", "ฒฑ", "ตดณ", "ทถธ", "นบปผ", "พฝ")

const ICON = { w: 14, h: 14, outline: "ъ" }
const icon = (name, draw, ...fx) => sprite("icon_" + name, ICON, draw, ...fx)

// ---------- weapons and gear ----------
icon("sword", (c) => { c.line(3, 10, 12, 1, "ก", 2); c.line(4, 10, 12, 2, "ข"); c.px(12, 1, "ก"); c.line(1, 8, 5, 12, "З", 2); c.px(2, 8, "з"); c.line(0, 13, 2, 11, "ช", 2) })
icon("dagger", (c) => { c.line(5, 8, 11, 2, "ก", 2); c.line(6, 8, 11, 3, "ข"); c.line(3, 7, 6, 10, "З", 2); c.line(1, 12, 4, 9, "ซ", 2); c.px(0, 13, "з") })
icon("axe", (c) => { c.line(2, 13, 10, 2, "จ", 2); c.line(3, 13, 10, 3, "ฉ"); c.poly([7, 1, 13, 0, 13, 7, 9, 6], "ข"); c.poly([7, 1, 13, 0, 13, 2, 8, 3], "ก"); c.vline(13, 0, 8, "ค") })
icon("hammer", (c) => { c.line(2, 13, 8, 5, "จ", 2); c.rect(6, 0, 8, 6, "ข"); c.rect(6, 0, 8, 2, "ก"); c.rect(12, 0, 2, 6, "ค"); c.line(3, 13, 8, 6, "ฉ") })
icon("bow", (c) => {
  for (let i = 0; i <= 24; i++) { const a = -1.05 + i * 0.0875; for (const r of [9, 10]) c.px(Math.round(2 + Math.cos(a) * r), Math.round(7 + Math.sin(a) * 7), r === 10 ? "จ" : "ฉ") }
  c.line(6, 1, 6, 13, "ณ"); c.rect(10, 6, 2, 3, "ซ")
})
icon("arrow", (c) => { c.line(1, 12, 11, 2, "จ"); c.poly([9, 1, 13, 0, 12, 4], "ข"); c.px(12, 1, "ก"); c.line(0, 11, 2, 13, "я"); c.line(1, 10, 3, 12, "ณ"); c.px(0, 13, "Я") })
icon("staff", (c) => { c.line(1, 13, 9, 5, "จ", 2); c.line(2, 13, 9, 6, "ฉ"); c.circ(10, 3, 3, "ψ"); c.circ(10, 3, 1, "ω"); c.px(9, 2, "ь"); c.line(7, 3, 9, 7, "З") }, glow("ψω", { r: 4, strength: 0.4 }))
icon("wand", (c) => { c.line(1, 13, 10, 4, "ช", 2); c.line(9, 4, 11, 2, "З", 2); c.px(12, 1, "э"); c.px(13, 0, "ь"); c.px(10, 0, "э"); c.px(13, 3, "э") }, glow("э", { r: 3, strength: 0.4 }))
icon("shield", (c) => { c.poly([1, 1, 13, 1, 13, 7, 7, 13, 1, 7], "ท"); c.poly([7, 1, 13, 1, 13, 7, 7, 13], "ถ"); c.rect(6, 2, 2, 9, "з"); c.rect(3, 5, 8, 2, "з"); c.hline(1, 1, 13, "ธ"); c.px(6, 2, "э") })
icon("helmet", (c) => { c.ellipse(7, 7, 6, 6, "ข"); c.rect(1, 7, 13, 6, "ข"); c.ellipse(5, 5, 3, 3, "ก"); c.rect(3, 8, 9, 2, "ง"); c.vline(7, 8, 5, "ค"); c.vline(12, 4, 9, "ค"); c.px(7, 0, "я"); c.px(6, 1, "я"); c.px(8, 1, "Я") })
icon("armor", (c) => { c.poly([1, 2, 4, 0, 10, 0, 13, 2, 12, 6, 11, 6, 11, 13, 3, 13, 3, 6, 2, 6], "ข"); c.poly([7, 1, 10, 0, 13, 2, 12, 6, 11, 6, 11, 13, 7, 13], "ค"); c.rect(5, 2, 4, 3, "ง"); c.hline(3, 9, 8, "З"); c.px(6, 9, "з"); c.px(4, 3, "ก") })
icon("boots", (c) => { c.rect(2, 1, 5, 9, "ซ"); c.rect(1, 9, 8, 4, "ซ"); c.rect(7, 1, 5, 9, "ฌ"); c.rect(7, 9, 7, 4, "ฌ"); c.hline(1, 13, 13, "ช"); c.hline(2, 2, 10, "З"); c.vline(3, 3, 6, "จ") })
icon("ring", (c) => { c.circ(7, 9, 4, "З"); c.circ(7, 9, 2, "ъ"); c.circ(6, 8, 4, "з"); c.circ(7, 9, 2, "ъ"); c.poly([5, 3, 7, 0, 9, 3, 7, 5], "я"); c.px(6, 2, "ь") })
icon("amulet", (c) => { c.line(2, 0, 6, 7, "З"); c.line(12, 0, 8, 7, "З"); c.circ(7, 9, 4, "з"); c.circ(7, 9, 2, "ถ"); c.px(6, 8, "ธ"); c.px(10, 11, "З") }, glow("ถธ", { r: 3, strength: 0.3 }))
icon("torch", (c) => { c.line(3, 13, 8, 6, "จ", 2); c.rect(7, 4, 4, 3, "ซ"); c.poly([7, 4, 9, 0, 12, 2, 11, 5], "τ"); c.poly([8, 4, 10, 1, 11, 4], "υ") }, glow("υτ", { r: 4, strength: 0.4 }))

// ---------- potions, magic and loot ----------
const potion = (k, K) => (c) => { c.rect(5, 0, 4, 2, "Ю"); c.rect(5, 2, 4, 2, "ы"); c.circ(7, 9, 5, "ы"); c.circ(7, 10, 4, k); c.hline(3, 8, 9, k); c.vline(10, 8, 5, K); c.px(4, 7, "ь"); c.px(4, 8, "ь"); c.px(5, 6, "ь") }
icon("potion_red", potion("я", "Я")); icon("potion_blue", potion("ถ", "ท")); icon("potion_green", potion("ξ", "ν"))
icon("scroll", (c) => { c.rect(2, 2, 10, 10, "ณ"); c.rect(1, 1, 12, 2, "ด"); c.rect(1, 11, 12, 2, "ด"); c.px(1, 1, "ต"); c.px(12, 12, "ต"); for (const y of [4, 6, 8]) c.hline(4, y, 6 - (y % 4), "ต"); c.circ(10, 10, 2, "я") })
icon("book", (c) => { c.rect(2, 1, 11, 12, "ท"); c.rect(2, 1, 2, 12, "ถ"); c.rect(4, 11, 9, 2, "ณ"); c.rect(6, 4, 5, 3, "з"); c.px(8, 5, "Я"); c.hline(4, 1, 9, "ธ") })
icon("map", (c) => { c.poly([1, 2, 5, 1, 9, 2, 13, 1, 13, 12, 9, 13, 5, 12, 1, 13], "ณ"); c.vline(5, 1, 12, "ด"); c.vline(9, 2, 12, "ด"); c.line(2, 10, 6, 6, "я"); c.line(6, 6, 9, 8, "я"); c.px(10, 4, "я"); c.px(11, 5, "я"); c.px(10, 5, "Я"); c.px(11, 4, "Я") })
icon("coins", (c) => { c.ellipse(5, 10, 4, 2, "З"); c.ellipse(5, 9, 4, 2, "з"); c.ellipse(9, 7, 4, 2, "З"); c.ellipse(9, 6, 4, 2, "з"); c.ellipse(7, 4, 4, 2, "З"); c.ellipse(7, 3, 4, 2, "з"); c.px(6, 3, "э"); c.px(8, 6, "э") })
icon("moneybag", (c) => { c.ellipse(7, 9, 6, 5, "ซ"); c.ellipse(6, 8, 3, 3, "จ"); c.rect(5, 1, 5, 4, "ซ"); c.hline(4, 4, 7, "З"); c.ellipse(7, 10, 2, 2, "з"); c.px(4, 1, "ฌ"); c.px(10, 1, "ฌ") })
icon("gem_blue", (c) => { c.poly([2, 4, 5, 1, 9, 1, 12, 4, 7, 12], "ถ"); c.poly([2, 4, 5, 1, 7, 4, 7, 12], "ธ"); c.hline(2, 4, 11, "ท"); c.px(5, 2, "ь") }, glow("ธ", { r: 3, strength: 0.25 }))
icon("gem_red", (c) => { c.poly([2, 4, 5, 1, 9, 1, 12, 4, 7, 12], "я"); c.poly([2, 4, 5, 1, 7, 4, 7, 12], "ฝ"); c.hline(2, 4, 11, "Я"); c.px(5, 2, "ь") }, glow("ฝ", { r: 3, strength: 0.25 }))
icon("crystal", (c) => { c.poly([5, 13, 3, 5, 7, 0, 11, 5, 9, 13], "ψ"); c.poly([5, 13, 3, 5, 7, 0, 7, 13], "ω"); c.vline(9, 5, 7, "χ") }, glow("ψω", { r: 4, strength: 0.35 }))
icon("bomb", (c) => { c.circ(6, 8, 5, "ง"); c.circ(5, 7, 2, "ค"); c.px(4, 6, "ข"); c.rect(8, 2, 3, 3, "ค"); c.line(10, 2, 12, 0, "ด"); c.px(13, 0, "υ"); c.px(12, 1, "τ") })
icon("feather", (c) => { c.line(2, 13, 11, 1, "ณ"); c.poly([11, 1, 13, 0, 10, 8, 4, 11], "ณ"); c.poly([11, 1, 4, 11, 6, 6], "ด"); c.line(3, 12, 11, 2, "ต") })
icon("skull", (c) => { c.ellipse(7, 6, 6, 5, "ц"); c.rect(4, 9, 7, 4, "ц"); c.rect(3, 5, 3, 3, "ъ"); c.rect(8, 5, 3, 3, "ъ"); c.px(7, 9, "ъ"); c.px(5, 12, "ъ"); c.px(7, 12, "ъ"); c.px(9, 12, "ъ"); c.vline(12, 4, 7, "Ц") })

// ---------- food and herbs ----------
icon("apple", (c) => { c.circ(7, 8, 5, "я"); c.circ(5, 7, 2, "ฝ"); c.px(4, 6, "ь"); c.vline(11, 6, 5, "Я"); c.vline(7, 1, 3, "ช"); c.poly([8, 2, 12, 0, 11, 3], "ญ") })
icon("bread", (c) => { c.ellipse(7, 8, 6, 4, "ฐ"); c.ellipse(7, 7, 6, 3, "ฏ"); for (const x of [4, 7, 10]) c.line(x, 5, x + 1, 8, "ฐ"); c.hline(2, 11, 11, "ฌ") })
icon("cheese", (c) => { c.poly([1, 6, 12, 2, 13, 6, 13, 12, 1, 12], "ฑ"); c.poly([1, 6, 12, 2, 13, 6], "ฑ"); c.hline(1, 6, 13, "ฒ"); c.vline(13, 6, 7, "ฒ"); c.circ(5, 9, 1, "ฒ"); c.px(10, 8, "ฒ"); c.px(8, 11, "ฒ") })
icon("meat", (c) => { c.ellipse(6, 6, 5, 5, "พ"); c.ellipse(5, 5, 3, 3, "ฝ"); c.line(9, 9, 12, 12, "ц", 2); c.px(13, 11, "ц"); c.px(11, 13, "ц"); c.px(4, 4, "ь") })
icon("fish", (c) => { c.ellipse(6, 7, 5, 3, "ถ"); c.ellipse(6, 6, 4, 1, "ธ"); c.poly([10, 7, 13, 4, 13, 10], "ท"); c.px(3, 6, "ъ"); c.hline(3, 9, 6, "ท") })
icon("mushroom", (c) => { c.rect(5, 7, 4, 6, "ณ"); c.vline(8, 7, 6, "ด"); c.ellipse(7, 5, 6, 4, "я"); c.hline(1, 7, 13, "Я"); c.circ(5, 4, 1, "ь"); c.px(9, 3, "ь"); c.px(10, 5, "ь") })
icon("herb", (c) => { c.vline(7, 4, 10, "ฎ"); for (const [x, y, s] of [[4, 4, -1], [10, 5, 1], [4, 9, -1], [10, 9, 1], [7, 1, 0]]) { c.ellipse(x, y, 2, 2, "ญ"); c.px(x - s, y - 1, "ξ") } c.hline(5, 13, 5, "ช") })

// ---------- interface ----------
// ui_panel: a 24x24 frame for 9-slice (corners 8 px), dark glass with a gold edge; ui_panel_paper the parchment one
sprite("ui_panel", { w: 24, h: 24 }, (c) => {
  c.rect(0, 0, 24, 24, "З"); c.rect(1, 1, 22, 22, "з"); c.rect(2, 2, 20, 20, "З"); c.rect(3, 3, 18, 18, "น")
  c.rect(3, 3, 18, 1, "ป"); c.rect(3, 4, 1, 17, "บ"); c.px(1, 1, "э"); c.px(22, 1, "э"); c.px(1, 22, "З"); c.px(22, 22, "З")
  for (const [x, y] of [[0, 0], [23, 0], [0, 23], [23, 23]]) c.px(x, y, "ъ")
})
sprite("ui_panel_paper", { w: 24, h: 24 }, (c) => {
  c.rect(0, 0, 24, 24, "ต"); c.rect(1, 1, 22, 22, "ด"); c.rect(2, 2, 20, 20, "ณ"); c.hline(2, 21, 20, "ด"); c.vline(21, 2, 20, "ด")
  c.px(5, 6, "ด"); c.px(17, 14, "ด"); c.px(9, 18, "ด")
  for (const [x, y] of [[0, 0], [23, 0], [0, 23], [23, 23]]) c.px(x, y, "ъ")
})
for (const [n, dy, top] of [["ui_button", 0, "ผ"], ["ui_button_pressed", 1, "บ"]])
  sprite(n, { w: 48, h: 18 }, (c) => {
    c.rect(1, 0, 46, 18, "ъ"); c.rect(0, 1, 48, 16, "ъ")
    c.rect(1, 1 + dy, 46, 15 - dy, "ป"); c.rect(1, 1 + dy, 46, 7, top); c.hline(2, 1 + dy, 44, n === "ui_button" ? "ธ" : "ป")
    if (!dy) c.rect(1, 15, 46, 2, "น")
  })
for (const [n, k, K] of [["ui_slot", "З", "น"], ["ui_slot_selected", "э", "บ"]])
  sprite(n, { w: 20, h: 20 }, (c) => { c.rect(0, 0, 20, 20, k); c.rect(1, 1, 18, 18, "ъ"); c.rect(2, 2, 16, 16, K); c.hline(2, 2, 16, "ъ"); c.vline(2, 2, 16, "ъ"); if (n !== "ui_slot") for (const [x, y] of [[0, 0], [19, 0], [0, 19], [19, 19]]) c.px(x, y, "ь") })
sprite("ui_bar", { w: 64, h: 8 }, (c) => { c.rect(0, 0, 64, 8, "ъ"); c.rect(1, 1, 62, 6, "น"); c.hline(1, 1, 62, "บ"); c.px(0, 0, "З"); c.px(63, 0, "З"); c.px(0, 7, "З"); c.px(63, 7, "З") })
for (const [n, k, K, L] of [["ui_bar_hp", "я", "Я", "ฝ"], ["ui_bar_mp", "ถ", "ท", "ธ"], ["ui_bar_xp", "ξ", "ν", "ο"]])   // 4 px wide fill, repeat it inside ui_bar
  sprite(n, { w: 4, h: 6 }, (c) => { c.rect(0, 0, 4, 6, k); c.hline(0, 0, 4, L); c.hline(0, 4, 4, K); c.hline(0, 5, 4, K) })
sprite("ui_cursor", { w: 10, h: 14, outline: "ъ" }, (c) => {           // a classic arrow pointer
  c.poly([0, 0, 9, 9, 5, 9, 7, 13, 5, 13, 3, 10, 0, 13], "ь"); c.line(1, 2, 1, 10, "ก"); c.line(4, 10, 6, 13, "ข"); c.px(8, 9, "ข")
})
anim("ui_next", { w: 10, h: 8, frames: 4, fps: 5 }, (c) => { const d = [0, 1, 2, 1][c.frame]; c.poly([0, d, 9, d, 4, d + 5], "з"); c.poly([5, d, 9, d, 4, d + 5], "З") })   // "more text" arrow
sprite("ui_star", { w: 13, h: 12, outline: "ъ" }, (c) => { c.poly([6, 0, 8, 4, 12, 4, 9, 7, 10, 11, 6, 9, 2, 11, 3, 7, 0, 4, 4, 4], "з"); c.poly([6, 0, 8, 4, 12, 4, 9, 7, 10, 11, 6, 9], "З"); c.px(5, 3, "э") })
sprite("ui_mana", { w: 9, h: 11, outline: "ъ" }, (c) => { c.poly([4, 0, 8, 6, 4, 10, 0, 6], "ถ"); c.poly([4, 0, 8, 6, 4, 10], "ท"); c.px(3, 4, "ธ") })

// ---------- spell and combat effects ----------
anim("fx_slash", { w: 32, h: 32, frames: 5, fps: 20 }, (c) => {           // a white crescent sweeping down-left
  const f = c.frame, a0 = -1.7 + f * 0.45, span = [1.2, 1.9, 2.1, 1.6, 0.9][f], thick = [4, 6, 5, 3, 2][f]
  for (let i = 0; i <= 60; i++) {
    const t = i / 60, a = a0 + span * t, w = Math.sin(Math.PI * Math.pow(t, 0.7)) * thick
    for (let r = 14 - w; r <= 14; r += 0.5) c.px(Math.round(16 + Math.cos(a) * r), Math.round(16 + Math.sin(a) * r), r > 13.4 || t > 0.8 ? "ы" : "ь")
  }
}, glow("ь", { r: 3, strength: 0.3 }))
anim("fx_hit", { w: 18, h: 18, frames: 4, fps: 20 }, (c) => {
  const r = [3, 7, 8, 5][c.frame], k = c.frame < 2 ? "э" : "з"
  for (let i = 0; i < 8; i++) { const a = i * 0.785 + (c.frame % 2) * 0.39, l = i % 2 ? r * 0.6 : r; c.line(9, 9, Math.round(9 + Math.cos(a) * l), Math.round(9 + Math.sin(a) * l), k) }
  if (c.frame < 2) c.circ(9, 9, 2, "ь")
})
anim("fx_explosion", { w: 40, h: 40, frames: 7, fps: 10 }, (c) => {
  const f = c.frame, r = [4, 9, 13, 15, 16, 16, 15][f]
  if (f < 5) { c.circ(20, 20, r, f < 2 ? "υ" : "τ"); c.circ(19, 19, Math.max(0, r - 4), f < 3 ? "ь" : "υ"); c.circ(18, 18, Math.max(0, r - 9), "ь") }
  if (f >= 3) for (let i = 0; i < 7; i++) { const a = i * 0.9, d = r - 2, x = Math.round(20 + Math.cos(a) * d * 0.8), y = Math.round(20 + Math.sin(a) * d * 0.7 - (f - 3) * 2); c.circ(x, y, Math.max(1, 6 - (f - 3) * 1.5 + (i % 2)), f > 4 ? "В" : "в") }
}, glow("υь", { r: 8, strength: 0.4 }))
anim("fx_lightning", { w: 20, h: 56, frames: 4, fps: 20 }, (c) => {
  if (c.frame === 3) { c.ellipse(10, 53, 7, 2, "ภ"); return }
  let x = 10; const pts = [[x, 0]]
  for (let y = 6; y <= 52; y += 6) { x = Math.max(2, Math.min(18, x + Math.round((vHashUi(y, c.frame) - 0.5) * 10))); pts.push([x, y]) }
  for (let i = 1; i < pts.length; i++) { c.line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], "ภ", 3); c.line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], "ฟ") }
  c.ellipse(10, 53, 6, 2, "ฟ")
}, glow("ฟภ", { r: 6, strength: 0.6 }))
anim("fx_heal", { w: 28, h: 36, frames: 6, fps: 10 }, (c) => {             // green sparkles rising round the target
  const f = c.frame
  c.ellipse(14, 32, 11, 3, f % 2 ? "ν" : "ξ"); c.ellipse(14, 32, 8, 2, "ο")
  for (let i = 0; i < 7; i++) { const y = 30 - ((f * 5 + i * 9) % 30), x = 3 + (i * 37) % 22; const s = y < 10 ? 1 : 2; c.hline(x - s, y, s * 2 + 1, "ξ"); c.vline(x, y - s, s * 2 + 1, "ξ"); c.px(x, y, "ο") }
}, glow("ξο", { r: 5, strength: 0.45 }))
anim("fx_shield", { w: 36, h: 44, frames: 4, fps: 8 }, (c) => {            // a shimmering bubble over a character
  const f = c.frame
  for (let a = 0; a < 6.28; a += 0.04) { const x = Math.round(18 + Math.cos(a) * 16), y = Math.round(22 + Math.sin(a) * 20); c.px(x, y, (Math.round(a * 10) + f * 3) % 12 < 4 ? "ธ" : "ถ") }
  c.line(8, 10 + f, 12, 5 + f, "ธ"); c.px(7, 12 + f, "ь"); c.line(26, 34 - f, 29, 30 - f, "ถ")
}, glow("ธ", { r: 4, strength: 0.35 }))
anim("fx_levelup", { w: 32, h: 56, frames: 6, fps: 10 }, (c) => {           // a pillar of gold light with rising stars
  const f = c.frame, w = [4, 8, 10, 10, 7, 3][f]
  c.rect(16 - w, 0, w * 2, 56, "э"); c.rect(16 - Math.floor(w / 2), 0, w, 56, "ь")
  c.ellipse(16, 53, w + 6, 3, "з")
  for (let i = 0; i < 4; i++) { const y = 50 - ((f * 9 + i * 13) % 50), x = [5, 27, 9, 23][i]; c.hline(x - 1, y, 3, "з"); c.vline(x, y - 1, 3, "з") }
}, glow("эь", { r: 8, strength: 0.5 }))
anim("fx_ice", { w: 18, h: 10, frames: 2, fps: 10 }, (c) => {              // ice shard flying left
  c.poly([0, 5, 8, 1, 17, 4, 17, 6, 8, 9], "ถ"); c.poly([0, 5, 8, 1, 17, 4], "ธ"); c.px(4, 4, "ь"); c.px(14 - c.frame * 3, 2 + c.frame * 5, "ธ")
}, glow("ธ", { r: 4, strength: 0.35 }))
anim("fx_dust", { w: 14, h: 8, frames: 4, fps: 10 }, (c) => { const f = c.frame; for (const [x, s] of [[4, -1], [10, 1]]) c.circ(x + s * f, 5 - Math.floor(f / 2), Math.max(0, 2 - Math.floor(f / 2)), f < 2 ? "в" : "В") })
function vHashUi(a, b) { let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296 }

// uiBox(x, y, w, h, style): a scene item painting a panel of any size, "dark" (gold edge) or "paper"
function uiBox(x, y, w, h, style = "dark") {
  return (c) => {
    if (style === "paper") { c.rect(x, y, w, h, "ต"); c.rect(x + 1, y + 1, w - 2, h - 2, "ด"); c.rect(x + 2, y + 2, w - 4, h - 4, "ณ"); c.hline(x + 2, y + h - 3, w - 4, "ด"); c.vline(x + w - 3, y + 2, h - 4, "ด") }
    else { c.rect(x, y, w, h, "З"); c.rect(x + 1, y + 1, w - 2, h - 2, "з"); c.rect(x + 2, y + 2, w - 4, h - 4, "З"); c.rect(x + 3, y + 3, w - 6, h - 6, "น"); c.hline(x + 3, y + 3, w - 6, "ป"); c.vline(x + 3, y + 4, h - 7, "บ"); c.px(x + 1, y + 1, "э"); c.px(x + w - 2, y + 1, "э") }
    for (const [px, py] of [[x, y], [x + w - 1, y], [x, y + h - 1], [x + w - 1, y + h - 1]]) c.px(px, py, "ъ")
  }
}
// uiBarFill(x, y, w, frac, kind): a scene item drawing a ui_bar of width w at (x, y) filled to frac (0..1), kind "hp" | "mp" | "xp"
function uiBarFill(x, y, w, frac, kind = "hp") {
  const [k, K, L] = { hp: ["я", "Я", "ฝ"], mp: ["ถ", "ท", "ธ"], xp: ["ξ", "ν", "ο"] }[kind]
  return (c) => {
    c.rect(x, y, w, 8, "ъ"); c.rect(x + 1, y + 1, w - 2, 6, "น"); c.hline(x + 1, y + 1, w - 2, "บ")
    const fw = Math.round((w - 2) * frac); if (fw > 0) { c.rect(x + 1, y + 1, fw, 6, k); c.hline(x + 1, y + 1, fw, L); c.rect(x + 1, y + 5, fw, 2, K) }
    c.px(x, y, "З"); c.px(x + w - 1, y, "З"); c.px(x, y + 7, "З"); c.px(x + w - 1, y + 7, "З")
  }
}

sheet("icon_tiles", ["icon_*"], { pad: 2, cols: 10 })
sheet("ui_tiles", ["ui_*", "fx_slash", "fx_hit", "fx_explosion", "fx_lightning", "fx_heal", "fx_shield", "fx_levelup", "fx_ice", "fx_dust"], { pad: 2 })
