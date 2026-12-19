// rpgmonsters.px.js: monsters, items and effects for pxl, matching rpgchar (same outline, light from the top left).
// Monsters face left; flip x for right. Every monster M gives anims mon_M (4-frame move loop) and
// mon_M_flash (the same loop as a white silhouette, for hits). Items are named item_*, effects fx_*.
// Shared keys keep the colors they have in rpgdungeon / rpgdark; own keys are Cyrillic letters.

pal({
  "з": "#f2c94c", "З": "#a8781e", "э": "#fff3b0",                                    // gold (shared with rpgdungeon)
  "ν": "#3a9a42", "ξ": "#8fe85e", "ο": "#e2ffae",                                    // poison (shared with rpgdark)
  "χ": "#6c2bb4", "ψ": "#b066ff", "ω": "#f2d6ff",                                    // magic (shared)
  "τ": "#ff7048", "υ": "#ffd27a", "σ": "#c42a38",                                    // fire (shared)
  "ъ": "#1d120c", "ь": "#fff8f0", "я": "#e0303a", "Я": "#8a1420", "ю": "#ffd84a",  // ink, white, red, gold eye
  "г": "#1f5a2c", "д": "#3fae4a", "и": "#9ce67a", "й": "#e8ffd8",                  // slime
  "л": "#2c1e3a", "Л": "#4a3460", "ф": "#7a5a98",                                    // bat
  "ц": "#e2d8c0", "Ц": "#a89c80", "ч": "#6e6450",                                    // bone
  "к": "#d8e6ff", "К": "#93acd8", "н": "#5a6ea8",                                    // ghost
  "т": "#2a2230", "Т": "#45384f", "ё": "#6a5878",                                    // spider
  "ы": "#bfeaff", "Ы": "#6fb0d8",                                                    // glass
  "Ю": "#8a5a30", "в": "#d8d0e0", "В": "#8a8098",                                    // cork / wood, smoke
})
ramps("гдий", "лЛф", "чЦц", "нКк", "тТё", "ЯяЮ", "ВвЫы")

const MON_KEYS = "гдийлЛфцЦчкКнтТёъьяЯюыЫЮвВзЗэνξοχψωτυσ"
const MON_WHITE = Object.fromEntries([...MON_KEYS].map((k) => [k, "#fff6ee"]))
// monster(name, w, h, frames, fps, draw): the anim and its white hit-flash twin
function monster(name, w, h, draw, { frames = 4, fps = 8 } = {}) {
  anim("mon_" + name, { w, h, frames, fps, outline: "ъ" }, draw)
  anim("mon_" + name + "_flash", { w, h, frames, fps, outline: "ъ", swap: MON_WHITE }, draw)
}

// ---------- slime: squash and stretch ----------
const slimeDraw = (c) => {
  const f = c.frame, sq = [0, 2, 3, 1][f], hw = 9 + sq, top = 6 + sq, cx = 12
  c.ellipse(cx, 19, hw, 2, "г")
  c.poly([cx - hw, 19, cx - hw + 1, 13, cx - 5, top + 2, cx, top, cx + 5, top + 2, cx + hw - 1, 13, cx + hw, 19], "д")
  c.poly([cx + 2, top + 1, cx + 6, top + 3, cx + hw - 1, 13, cx + hw, 19, cx + 3, 19], "г")
  c.ellipse(cx - 3, top + 4, 3, 2, "и"); c.px(cx - 4, top + 3, "й"); c.px(cx - 3, top + 3, "й")
  c.rect(cx - 5, 13, 2, 3, "ъ"); c.rect(cx + 1, 13, 2, 3, "ъ"); c.px(cx - 5, 13, "ь"); c.px(cx + 1, 13, "ь")
  c.hline(cx - 3, 17, 3, "г")
}
monster("slime", 24, 21, slimeDraw)
const SLIME_BLUE = { "г": "#1d3c6e", "д": "#3f7fd8", "и": "#9cc8ff", "й": "#e8f4ff" }, SLIME_RED = { "г": "#5e1620", "д": "#d23a3a", "и": "#ff9a8a", "й": "#ffe8e0" }
anim("mon_slime_blue", { w: 24, h: 21, frames: 4, fps: 8, outline: "ъ", swap: SLIME_BLUE }, slimeDraw)
anim("mon_slime_red", { w: 24, h: 21, frames: 4, fps: 8, outline: "ъ", swap: SLIME_RED }, slimeDraw)

// ---------- bat: flapping ----------
monster("bat", 30, 22, (c) => {
  const f = c.frame, up = [0, -5, -2, 4][f], bob = [0, -1, 0, 1][f]
  for (const s of [-1, 1]) {                                     // wings
    const x0 = 15 + s * 3, tip = 15 + s * 14
    c.poly([x0, 10 + bob, tip, 6 + up + bob, tip - s * 3, 12 + up + bob, 15 + s * 9, 11 + bob + Math.round(up / 2), 15 + s * 6, 14 + bob], s < 0 ? "Л" : "л")
    c.line(x0, 10 + bob, tip, 6 + up + bob, "ф")
  }
  c.ellipse(15, 12 + bob, 4, 5, "Л"); c.ellipse(14, 11 + bob, 2, 3, "ф")
  c.px(12, 6 + bob, "Л"); c.px(18, 6 + bob, "л"); c.px(12, 7 + bob, "Л"); c.px(18, 7 + bob, "л")   // ears
  c.px(13, 10 + bob, "я"); c.px(16, 10 + bob, "я"); c.px(14, 13 + bob, "ь"); c.px(16, 13 + bob, "ь")   // eyes, fangs
})

// ---------- skeleton: shambling walk with a rusty blade ----------
monster("skeleton", 26, 38, (c) => {
  const f = c.frame, b = f % 2 ? -1 : 0, step = [0, 2, 0, -2][f]
  c.line(12, 26, 11 - step, 36, "Ц", 2); c.line(14, 26, 15 + step, 36, "ц", 2)             // legs
  c.hline(9 - step, 37, 4, "Ц"); c.hline(14 + step, 37, 4, "ц")
  c.ellipse(13, 26 + b, 4, 2, "ц")                                                            // pelvis
  c.vline(13, 15 + b, 11, "ц"); for (let y = 16; y < 24; y += 2) c.hline(9, y + b, 9, y % 4 ? "ц" : "Ц")   // spine, ribs
  c.line(9, 15 + b, 6, 24 + b, "Ц"); c.line(17, 15 + b, 20, 22 + b, "ц")                     // arms
  c.line(20, 22 + b, 23, 14 + b, "ч", 2); c.px(23, 13 + b, "Ц"); c.hline(19, 22 + b, 3, "Ю")  // blade and grip
  c.ellipse(12, 8 + b, 6, 6, "ц"); c.rect(9, 12 + b, 7, 3, "ц"); c.vline(17, 5 + b, 7, "Ц")   // skull
  c.rect(8, 7 + b, 3, 3, "ъ"); c.rect(13, 7 + b, 3, 3, "ъ"); c.px(9, 8 + b, "я"); c.px(14, 8 + b, "я")
  c.px(12, 11 + b, "ъ"); c.hline(9, 14 + b, 6, "ч"); c.px(10, 13 + b, "ъ"); c.px(12, 13 + b, "ъ"); c.px(14, 13 + b, "ъ")
}, { fps: 5 })

// ---------- ghost: drifting ----------
monster("ghost", 26, 32, (c) => {
  const f = c.frame, b = [0, -1, -2, -1][f]
  c.poly([3, 14 + b, 5, 5 + b, 13, 1 + b, 21, 5 + b, 23, 14 + b, 23, 27 + b, 20, 30 + b - (f % 2) * 2, 16, 27 + b, 13, 31 + b - ((f + 1) % 2) * 2, 9, 27 + b, 6, 30 + b - (f % 2) * 2, 3, 27 + b], "К")
  c.poly([3, 14 + b, 5, 5 + b, 13, 1 + b, 10, 6 + b, 7, 14 + b, 7, 26 + b, 3, 27 + b], "к")
  c.poly([19, 8 + b, 23, 14 + b, 23, 27 + b, 20, 26 + b], "н")
  c.ellipse(9, 13 + b, 2, 3, "ъ"); c.ellipse(16, 13 + b, 2, 3, "ъ"); c.px(9, 12 + b, "ψ"); c.px(16, 12 + b, "ψ")
  c.ellipse(12, 20 + b, 2, 2, "ъ")
  c.line(2, 18 + b, 0, 22 + b + (f % 2), "К"); c.line(23, 18 + b, 25, 21 + b - (f % 2), "н")   // little arms
}, { fps: 5 })

// ---------- spider: scuttling ----------
monster("spider", 30, 20, (c) => {
  const f = c.frame
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) {
    const lift = ((i + f) % 2) * 2, x0 = 15 + s * 4, kx = 15 + s * (9 + i), ky = 6 + i * 2 - lift, fx = 15 + s * (11 + i * 1.5), fy = 17 + (i % 2)
    c.line(x0, 10 + i, kx, ky, s < 0 ? "Т" : "т"); c.line(kx, ky, Math.round(fx), fy - lift, s < 0 ? "Т" : "т")
  }
  c.ellipse(19, 11, 6, 5, "т"); c.ellipse(18, 9, 3, 2, "Т"); c.px(18, 12, "я"); c.px(19, 13, "я"); c.px(20, 12, "я")   // abdomen with a red mark
  c.ellipse(10, 11, 4, 4, "Т"); c.px(8, 8, "ё")
  c.px(7, 10, "я"); c.px(9, 10, "я"); c.px(8, 12, "я"); c.px(7, 13, "ь"); c.px(9, 13, "ь")
})

// ---------- items ----------
anim("item_coin", { w: 10, h: 10, frames: 6, fps: 10, outline: "ъ" }, (c) => {
  const w = [4, 3, 1, 0, 1, 3][c.frame]
  c.ellipse(5, 5, Math.max(1, w), 4, "З"); if (w > 1) c.ellipse(5, 5, w - 1, 3, "з"); c.px(5 - Math.floor(w / 2), 3, "э")
}, glow("э", { r: 3, strength: 0.3 }))
sprite("item_heart", { w: 11, h: 10, outline: "ъ" }, (c) => { c.circ(3, 3, 3, "я"); c.circ(7, 3, 3, "я"); c.poly([0, 4, 10, 4, 5, 9], "я"); c.poly([6, 6, 10, 4, 5, 9], "Я"); c.px(2, 2, "ь"); c.px(3, 2, "ь") })
sprite("item_heart_empty", { w: 11, h: 10, outline: "ъ" }, (c) => { c.circ(3, 3, 3, "Я"); c.circ(7, 3, 3, "Я"); c.poly([0, 4, 10, 4, 5, 9], "Я"); c.circ(3, 3, 1, "ъ"); c.circ(7, 3, 1, "ъ"); c.poly([3, 5, 7, 5, 5, 7], "ъ") })
sprite("item_potion", { w: 10, h: 14, outline: "ъ" }, (c) => {
  c.rect(3, 0, 4, 3, "Ю"); c.rect(3, 3, 4, 2, "ы"); c.circ(5, 9, 4, "ы"); c.circ(5, 10, 3, "я"); c.hline(2, 8, 7, "я"); c.px(3, 7, "ь"); c.px(3, 8, "ь"); c.vline(8, 8, 3, "Я")
})
sprite("item_key", { w: 14, h: 8, outline: "ъ" }, (c) => { c.circ(3, 3, 3, "з"); c.circ(3, 3, 1, "ъ"); c.rect(6, 2, 8, 2, "з"); c.rect(10, 4, 2, 3, "З"); c.rect(13, 4, 1, 2, "З"); c.px(1, 1, "э") }, glow("з", { r: 3, strength: 0.25 }))
sprite("item_gem", { w: 10, h: 10, outline: "ъ" }, (c) => { c.poly([2, 3, 5, 0, 8, 3, 5, 9], "χ"); c.poly([2, 3, 5, 0, 5, 9], "ψ"); c.px(4, 2, "ω") }, glow("ψω", { r: 4, strength: 0.3 }))
sprite("item_sword", { w: 14, h: 14, outline: "ъ" }, (c) => { c.line(3, 10, 12, 1, "ь", 2); c.line(4, 10, 12, 2, "В"); c.line(1, 8, 5, 12, "З", 2); c.line(0, 13, 2, 11, "Ю", 2) })

// ---------- effects and projectiles ----------
anim("fx_poof", { w: 24, h: 24, frames: 6, fps: 10 }, (c) => {   // a monster vanishes
  const t = c.frame / 5, r = Math.round(3 + t * 8)
  for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + t, x = Math.round(12 + Math.cos(a) * r), y = Math.round(12 + Math.sin(a) * r); c.circ(x, y, Math.max(0, 3 - Math.floor(t * 3)), c.frame < 3 ? "в" : "В") }
  if (c.frame < 2) c.circ(12, 12, 4 - c.frame * 2, "ь")
})
anim("fx_orb", { w: 12, h: 12, frames: 4, fps: 10 }, (c) => {    // necromancer's bolt
  c.circ(6, 6, 4 + (c.frame % 2 ? 0 : 1), "ν"); c.circ(6, 6, 3, "ξ"); c.circ(5, 5, 1, "ο"); c.px([2, 9, 9, 2][c.frame], [2, 2, 9, 9][c.frame], "ξ")
}, glow("ξο", { r: 5, strength: 0.5 }))
anim("fx_fireball", { w: 14, h: 10, frames: 4, fps: 10 }, (c) => {   // flies left; flip for right
  c.ellipse(5, 5, 4, 4, "τ"); c.ellipse(4, 5, 2, 2, "υ"); c.poly([7, 2, 13 - c.frame % 2, 5, 7, 8], "τ"); c.px(10 + (c.frame % 2), 3 + (c.frame % 3), "υ")
}, glow("υτ", { r: 5, strength: 0.45 }))
anim("fx_sparkle", { w: 9, h: 9, frames: 4, fps: 10 }, (c) => { const r = [1, 3, 4, 2][c.frame]; c.hline(4 - r, 4, r * 2 + 1, "э"); c.vline(4, 4 - r, r * 2 + 1, "э"); c.px(4, 4, "ь") })

sheet("mon_tiles", ["mon_slime", "mon_slime_blue", "mon_slime_red", "mon_bat", "mon_skeleton", "mon_ghost", "mon_spider",
  "item_*", "fx_*"], { pad: 2 })
