// rpgbeasts.px.js: more creatures for pxl, after rpgmonsters (include that first: this file uses its ink,
// white, red, gold, bone, poison and magic keys). Same rules: monsters face left, flip x for right,
// every beast B gives mon_B (move loop) and mon_B_flash (white silhouette for hits).
// Own keys are Armenian letters, so they never clash with the other libraries.

pal({
  "ա": "#2e2a36", "բ": "#5a5566", "գ": "#8f8a9c", "դ": "#c8c4d4",            // wolf fur
  "ե": "#3a2418", "զ": "#6e4630", "է": "#a8784e", "ը": "#e0b088", "թ": "#f0a0a8",   // rat fur, pink
  "ժ": "#1c3a34", "ի": "#2f7a5e", "լ": "#6cc49a", "խ": "#d8e88a",            // snake
  "ծ": "#efe0c4", "կ": "#b8a080",                                              // mushroom stem
  "հ": "#7a1a24", "ձ": "#c8323a", "ղ": "#f06850",                              // imp skin
  "ճ": "#4a2a16", "մ": "#7a4a26", "յ": "#b0743a",                              // chest wood
  "ն": "#2e3038", "շ": "#565a66", "ո": "#8a8e9a", "չ": "#c0c4cc", "պ": "#5ee0ff",   // golem stone, rune light
  "ջ": "#120c1c", "ռ": "#2a2040", "ս": "#46386a",                              // wraith robe
  "վ": "#4a0e18", "տ": "#8a1c26", "ր": "#c83a32", "ց": "#f07a4a", "ւ": "#e8c070", "փ": "#5a1428",   // dragon
})
ramps("աբգդ", "եզէը", "ժիլխ", "կծ", "հձղ", "ճմյ", "նշոչ", "ջռս", "վտրց")

const BEAST_KEYS = "աբգդեզէըթժիլխծկհձղճմյնշոչպջռսվտրցւփ" + MON_KEYS
const BEAST_WHITE = Object.fromEntries([...BEAST_KEYS].map((k) => [k, "#fff6ee"]))
function beast(name, w, h, draw, { frames = 4, fps = 8, glowOn } = {}) {
  const g = glowOn ? [glow(glowOn, { r: 4, strength: 0.4 })] : []
  anim("mon_" + name, { w, h, frames, fps, outline: "ъ" }, draw, ...g)
  anim("mon_" + name + "_flash", { w, h, frames, fps, outline: "ъ", swap: BEAST_WHITE }, draw)
}

// ---------- rat: scurrying ----------
beast("rat", 24, 14, (c) => {
  const f = c.frame, b = f % 2, st = [0, 1, 0, -1][f]
  c.line(16, 9 - b, 23, 6 + (f % 3) - b, "թ")                                              // tail
  c.ellipse(12, 8 - b, 6, 4, "զ"); c.ellipse(11, 7 - b, 4, 2, "է"); c.hline(8, 11 - b, 8, "ե")   // body
  c.ellipse(5, 8 - b, 3, 3, "զ"); c.poly([0, 9 - b, 4, 6 - b, 4, 10 - b], "զ"); c.px(0, 9 - b, "թ")   // head, snout
  c.circ(6, 4 - b, 2, "է"); c.px(6, 4 - b, "թ")                                             // ear
  c.px(3, 7 - b, "ъ"); c.px(3, 6 - b, "я")                                                   // eye
  c.rect(7 + st, 11, 2, 2, "ե"); c.rect(14 - st, 11, 2, 2, "ե")                              // feet
}, { fps: 10 })

// ---------- wolf: loping run ----------
beast("wolf", 36, 26, (c) => {
  const f = c.frame, b = [0, -2, 0, 1][f], fl = [0, 3, 0, -3][f]
  c.poly([27, 9 + b, 35, 5 + b - (f % 2), 34, 9 + b, 29, 13 + b], "բ"); c.px(34, 6 + b - (f % 2), "դ")   // tail
  c.line(10 - fl, 16 + b, 8 - fl, 24, "ա", 2); c.line(26 + fl, 16 + b, 28 + fl, 24, "ա", 2)   // far legs
  c.ellipse(18, 13 + b, 10, 6, "բ"); c.ellipse(17, 11 + b, 8, 3, "գ"); c.hline(10, 18 + b, 16, "ա")   // body
  c.line(12 + fl, 16 + b, 13 + fl, 24, "բ", 2); c.line(24 - fl, 16 + b, 22 - fl, 24, "բ", 2)   // near legs
  c.hline(11 + fl, 25, 3, "ա"); c.hline(21 - fl, 25, 3, "ա")
  c.poly([4, 9 + b, 11, 5 + b, 14, 9 + b, 12, 15 + b, 6, 14 + b], "բ")                        // head
  c.poly([0, 12 + b, 6, 10 + b, 7, 14 + b, 2, 14 + b], "գ"); c.px(0, 12 + b, "ъ")              // snout, nose
  c.poly([8, 6 + b, 9, 1 + b, 12, 6 + b], "ա"); c.px(9, 3 + b, "գ")    // ear
  c.px(6, 10 + b, "ю"); c.px(7, 10 + b, "ъ")                                                  // yellow eye
  c.hline(2, 14 + b, 4, "ъ"); c.px(3, 15 + b, "ь")                                             // mouth, fang
  c.poly([12, 9 + b, 17, 7 + b, 16, 12 + b], "դ")                                              // ruff
}, { fps: 10 })

// ---------- snake: slithering coil ----------
beast("snake", 30, 18, (c) => {
  const f = c.frame
  for (let x = 28; x >= 8; x--) {                                                            // body as a moving wave
    const y = Math.round(12 + Math.sin((x + f * 4) / 4) * 2.5), th = x > 24 ? 1 : 2
    c.rect(x, y - th, 1, th * 2 + 1, "ի"); c.px(x, y + th, "ժ"); if (x % 3 === f % 3) c.px(x, y - th, "լ")
    if (th > 1) c.px(x, y + 1, "խ")
  }
  const hy = Math.round(12 + Math.sin((8 + f * 4) / 4) * 2.5) - 5
  c.line(8, hy + 7, 7, hy + 3, "ի", 3)                                                       // raised neck
  c.ellipse(5, hy + 2, 4, 3, "ի"); c.ellipse(4, hy + 1, 2, 1, "լ")                           // head
  c.px(3, hy + 1, "ю"); c.px(3, hy + 2, "ъ")
  if (f % 2) { c.line(0, hy + 3, -1, hy + 5, "я"); c.px(0, hy + 3, "я") }                    // tongue flick
}, { fps: 8 })

// ---------- mushroom: hopping toadstool ----------
beast("mushroom", 22, 24, (c) => {
  const f = c.frame, b = [0, -3, -4, -1][f], sq = f === 0 ? 1 : 0
  c.ellipse(11, 22, 6, 1, "կ")                                                // base
  c.rect(6 - sq, 13 + b, 10 + sq * 2, 8 - b - sq, "ծ"); c.vline(15 + sq, 13 + b, 8, "կ")      // stem
  c.px(8, 16 + b, "ъ"); c.px(12, 16 + b, "ъ"); c.hline(9, 18 + b, 3, "կ")                     // face
  c.ellipse(11, 9 + b, 10 + sq, 6, "я"); c.ellipse(13, 11 + b, 8, 3, "Я")                     // cap
  c.ellipse(9, 7 + b, 6, 3, "я"); c.circ(6, 7 + b, 2, "ь"); c.circ(13, 5 + b, 1, "ь"); c.circ(16, 9 + b, 2, "ь"); c.px(10, 10 + b, "ь")
  c.hline(2, 13 + b, 19, "Я")
}, { fps: 8 })

// ---------- imp: flying little devil with a trident ----------
beast("imp", 26, 28, (c) => {
  const f = c.frame, b = [0, -1, -2, -1][f], w = [0, -3, -1, 2][f]
  for (const s of [-1, 1]) c.poly([13 + s * 3, 11 + b, 13 + s * 12, 4 + b + w, 13 + s * 11, 13 + b + w, 13 + s * 6, 15 + b], s < 0 ? "հ" : "ձ")   // bat wings
  c.line(15, 20 + b, 22, 26, "հ"); c.px(23, 26, "ձ"); c.px(22, 27, "ձ")                      // tail with tip
  c.ellipse(13, 17 + b, 4, 5, "ձ"); c.ellipse(12, 16 + b, 2, 3, "ղ")                         // body
  c.line(11, 21 + b, 10, 25 + b, "հ", 2); c.line(15, 21 + b, 16, 25 + b, "հ", 2)              // legs
  c.circ(13, 9 + b, 5, "ձ"); c.ellipse(12, 8 + b, 3, 2, "ղ")                                  // head
  c.line(9, 6 + b, 7, 1 + b, "ц"); c.line(17, 6 + b, 19, 1 + b, "Ц")                          // horns
  c.px(11, 9 + b, "ю"); c.px(15, 9 + b, "ю"); c.hline(11, 12 + b, 5, "ъ"); c.px(12, 13 + b, "ь")   // grin
  c.vline(4, 6 + b, 18, "Ц"); c.hline(2, 6 + b, 5, "Ц"); c.px(2, 5 + b, "ц"); c.px(4, 4 + b, "ц"); c.px(6, 5 + b, "ц")   // trident
  c.line(9, 16 + b, 5, 15 + b, "ձ", 2)                                                        // arm on the trident
}, { fps: 10 })

// ---------- mimic: a chest that bites ----------
beast("mimic", 28, 26, (c) => {
  const f = c.frame, open = [0, 4, 8, 4][f], top = 10 - open
  c.rect(2, 14, 24, 11, "մ"); c.rect(2, 22, 24, 3, "ճ"); c.rect(2, 14, 24, 2, "յ")           // base box
  c.rect(1, 18, 26, 2, "З"); c.rect(12, 16, 4, 5, "з"); c.px(14, 18, "ъ")                     // band and lock
  if (open) {
    c.rect(4, top + 4, 20, open + 3, "Я"); c.rect(5, top + 6, 18, open + 1, "ъ")             // mouth
    for (let x = 5; x < 23; x += 3) { c.px(x, top + 4, "ь"); c.px(x + 1, 13, "ь"); c.px(x + 1, 12, "ь") }   // teeth
    c.ellipse(14, 12, 4, 1, "թ")                                                              // tongue
  }
  c.rect(2, top - 2, 24, 7, "մ"); c.rect(2, top - 2, 24, 2, "յ"); c.rect(1, top + 1, 26, 2, "З")   // lid
  c.px(9, top + 2, "ю"); c.px(18, top + 2, "ю")                                               // eyes in the lid
  c.vline(2, top - 2, 27 - top, "ճ"); c.vline(25, top - 2, 27 - top, "ճ")
}, { fps: 8 })

// ---------- golem: stone giant stomping ----------
beast("golem", 36, 42, (c) => {
  const f = c.frame, b = f % 2 ? 1 : 0, st = [0, 2, 0, -2][f]
  c.rect(9 + st, 30, 7, 11, "շ"); c.rect(20 - st, 30, 7, 11, "ն"); c.rect(9 + st, 39, 8, 3, "ն"); c.rect(19 - st, 39, 8, 3, "ն")   // legs
  c.rect(7, 14 + b, 22, 17, "շ"); c.rect(7, 14 + b, 14, 6, "ո"); c.rect(8, 15 + b, 6, 2, "չ")   // torso blocks
  c.hline(7, 22 + b, 22, "ն"); c.vline(18, 14 + b, 17, "ն")
  c.circ(18, 25 + b, 2, "պ"); c.px(18, 25 + b, "ь")                                             // rune core
  c.rect(0, 14 + b, 7, 9, "ո"); c.rect(1, 23 + b, 6, 10, "շ"); c.rect(0, 32 + b, 8, 5, "ո")   // left arm and fist
  c.rect(29, 14 + b, 7, 9, "շ"); c.rect(29, 23 + b, 6, 10, "ն"); c.rect(28, 32 + b, 8, 5, "շ")
  c.rect(11, 4 + b, 14, 11, "ո"); c.rect(11, 4 + b, 14, 3, "չ"); c.vline(24, 4 + b, 11, "շ")   // head
  c.rect(13, 9 + b, 3, 2, "պ"); c.rect(20, 9 + b, 3, 2, "պ")                                   // glowing eyes
  c.px(12, 5 + b, "д"); c.px(13, 4 + b, "д"); c.px(22, 15 + b, "д"); c.px(2, 15 + b, "д"); c.px(3, 14 + b, "д")   // moss
}, { fps: 5, glowOn: "պ" })

// ---------- wraith: hooded reaper drifting with a scythe ----------
beast("wraith", 32, 40, (c) => {
  const f = c.frame, b = [0, -1, -2, -1][f], tl = f % 2
  c.vline(25, 4 + b, 30, "Ю"); c.poly([25, 4 + b, 12, 2 + b, 4, 7 + b, 14, 5 + b, 25, 7 + b], "в"); c.line(5, 7 + b, 13, 4 + b, "ь")   // scythe
  c.poly([10, 12 + b, 16, 6 + b, 22, 12 + b, 25, 32 + b, 22, 36 + b - tl * 2, 18, 33 + b, 14, 38 + b - (1 - tl) * 2, 10, 34 + b, 7, 37 + b - tl, 8, 24 + b], "ռ")   // robe
  c.poly([10, 12 + b, 16, 6 + b, 13, 13 + b, 11, 26 + b, 8, 24 + b], "ս")
  c.poly([20, 13 + b, 22, 12 + b, 25, 32 + b, 21, 30 + b], "ջ")
  c.ellipse(16, 13 + b, 4, 4, "ջ")                                                            // face void
  c.px(14, 13 + b, "ξ"); c.px(18, 13 + b, "ξ"); c.px(14, 12 + b, "ο")                        // eyes
  c.line(20, 20 + b, 25, 18 + b, "ս", 2); c.px(25, 17 + b, "ц"); c.px(25, 19 + b, "ц")         // sleeve, bony hand
}, { fps: 5, glowOn: "ξο" })

// ---------- dragon: the big boss, wings beating ----------
beast("dragon", 76, 62, (c) => {
  const f = c.frame, b = [0, -2, -3, -1][f], w = [0, -8, -4, 5][f]
  // far wing
  c.poly([44, 22 + b, 58, 4 + b + w, 72, 2 + b + w, 66, 14 + b + w, 70, 22 + b + w / 2, 58, 24 + b, 52, 30 + b], "փ")
  c.line(44, 22 + b, 72, 2 + b + w, "վ", 2)
  // tail
  c.poly([50, 44 + b, 62, 46, 72, 52, 75, 48, 70, 56, 60, 54, 48, 52 + b], "տ"); c.poly([72, 52, 76, 46, 76, 54], "ր")
  // hind leg far
  c.rect(46, 46 + b, 7, 12 - b, "վ"); c.hline(44, 58, 9, "վ")
  // body
  c.ellipse(40, 40 + b, 15, 11, "տ"); c.ellipse(38, 37 + b, 11, 6, "ր"); c.ellipse(36, 46 + b, 10, 4, "ւ")
  for (let x = 30; x < 46; x += 4) c.hline(x, 46 + b, 2, "կ")                                  // belly plates
  for (let x = 30; x < 54; x += 5) c.poly([x, 30 + b, x + 2, 25 + b, x + 4, 30 + b], "ց")     // back spikes
  // near legs
  c.rect(28, 46 + b, 7, 12 - b, "տ"); c.hline(26, 58, 10, "տ"); c.px(26, 59, "ь"); c.px(29, 59, "ь")
  c.rect(46, 46 + b, 6, 12 - b, "տ"); c.hline(45, 58, 9, "տ"); c.px(45, 59, "ь")
  // neck and head
  c.poly([30, 34 + b, 22, 22 + b, 18, 14 + b, 24, 12 + b, 30, 20 + b, 38, 30 + b], "տ")
  c.poly([22, 22 + b, 18, 14 + b, 21, 14 + b, 26, 22 + b], "ւ")
  c.poly([4, 14 + b, 12, 8 + b, 22, 8 + b, 26, 14 + b, 22, 19 + b, 10, 20 + b, 3, 18 + b], "ր")   // head
  c.poly([3, 18 + b, 10, 20 + b, 22, 19 + b, 18, 22 + b, 6, 22 + b], "տ")                    // jaw
  c.hline(4, 19 + b, 14, "ъ"); for (let x = 5; x < 16; x += 3) c.px(x, 18 + b, "ь")           // teeth
  c.line(16, 8 + b, 24, 1 + b, "ц", 2); c.line(20, 9 + b, 28, 4 + b, "Ц", 2)                  // horns
  c.rect(14, 11 + b, 3, 2, "ю"); c.px(15, 11 + b, "ъ")                                         // eye
  c.px(4, 14 + b, "ъ"); c.px(5, 14 + b, "ց")                                                   // nostril
  if (f === 2 || f === 3) { c.circ(1, 17 + b, 2, "τ"); c.px(1, 17 + b, "υ") }                 // embers from the snout
  // near wing
  c.poly([40, 28 + b, 48, 6 + b + w, 62, 0 + b + w, 56, 12 + b + w, 60, 20 + b + w / 2, 50, 22 + b, 46, 32 + b], "տ")
  c.poly([40, 28 + b, 48, 6 + b + w, 50, 14 + b + w / 2, 46, 32 + b], "ր")
  c.line(40, 28 + b, 62, 0 + b + w, "վ"); c.line(48, 6 + b + w, 56, 12 + b + w, "վ")
}, { fps: 8, glowOn: "τυ" })

// ---------- dragon's fire breath ----------
anim("fx_breath", { w: 40, h: 18, frames: 4, fps: 10 }, (c) => {   // flies left from the snout
  const f = c.frame
  for (let i = 0; i < 7; i++) { const x = 4 + i * 5 + ((f * 3 + i) % 4), y = 9 + Math.round(Math.sin(i + f) * 2), r = Math.max(1, 6 - Math.floor(i * 0.7)); c.circ(x, y, r, i < 3 ? "υ" : "τ") }
  c.circ(5, 9, 3, "ь")
}, glow("υτ", { r: 6, strength: 0.5 }))

sheet("beast_tiles", ["mon_rat", "mon_wolf", "mon_snake", "mon_mushroom", "mon_imp", "mon_mimic", "mon_golem", "mon_wraith", "mon_dragon", "fx_breath"], { pad: 2 })
