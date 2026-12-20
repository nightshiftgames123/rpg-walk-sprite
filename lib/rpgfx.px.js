// rpgfx.px.js: weather overlays and more spell effects for pxl. Include after rpgvillage, rpgmonsters and rpgui
// (it reuses their ink, white, gold, fire, poison and magic keys). Own keys are Hiragana.
// Weather tiles are 64x64 and seamless: stamp them in a grid over the whole scene, last.
// All frame rates stay on the library's grid (5, 8, 10, 20) so scenes loop for several seconds.

pal({
  "あ": "#7fa8d0", "い": "#cfe6ff",                          // rain
  "う": "#d6dde8", "え": "#aab4c6",                          // fog, snow shade
  "お": "#fff8c8", "か": "#ffe680",                          // holy light
  "き": "#3a1050", "く": "#140818",                          // void
  "け": "#ff9ad0", "こ": "#c84a8a",                          // charm pink
  "さ": "#6a4a2a", "し": "#a8a8b0",                          // arrow shaft, steel head
  "す": "#4a3a2a", "せ": "#7a6448", "そ": "#a8906a",          // rock and earth
})

function fxHash(x, y, s) { const n = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return n - Math.floor(n) }

// ---------- weather (64x64, tile them) ----------
anim("fx_rain", { w: 64, h: 64, frames: 8, fps: 20 }, (c) => {
  for (let i = 0; i < 26; i++) {
    const x0 = Math.floor(fxHash(i, 1, 3) * 64), y0 = Math.floor(fxHash(i, 2, 3) * 64), len = 4 + (i % 3)
    const y = (y0 + c.frame * 8) % 64, x = (x0 - c.frame * 2 + 64) % 64
    for (let j = 0; j < len; j++) c.px((x - Math.floor(j / 2) + 64) % 64, (y + j) % 64, j === len - 1 ? "い" : "あ")
  }
  for (let i = 0; i < 3; i++) {                                                      // splashes on the ground
    const x = Math.floor(fxHash(i, c.frame, 9) * 60) + 2, y = Math.floor(fxHash(i, c.frame, 11) * 60) + 2
    c.px(x - 1, y, "い"); c.px(x + 1, y, "い"); c.px(x, y - 1, "あ")
  }
})
anim("fx_snowfall", { w: 64, h: 64, frames: 8, fps: 10 }, (c) => {
  for (let i = 0; i < 22; i++) {
    const x0 = fxHash(i, 1, 5) * 64, y0 = fxHash(i, 2, 5) * 64, big = i % 4 === 0
    const y = Math.floor(y0 + c.frame * 8) % 64, x = Math.floor(x0 + Math.sin((c.frame + i) * Math.PI / 4) * 2 + 64) % 64
    c.px(x, y, "ь"); if (big) { c.px((x + 1) % 64, y, "う"); c.px(x, (y + 1) % 64, "う") }
  }
})
anim("fx_fog", { w: 64, h: 64, frames: 8, fps: 5 }, (c) => {                        // drifting bands of dithered mist
  const T = Math.PI * 2, bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]
  for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) {
    const xx = (x + c.frame * 8) % 64
    const n = 0.5 + 0.35 * Math.sin(T * y / 32 + Math.sin(T * xx / 64) * 1.4) + 0.15 * Math.sin(T * (xx / 32 + y / 64))
    if (n * 16 - 8 > bayer[y % 4][x % 4]) c.px(x, y, "う")
  }
})
anim("fx_leaves", { w: 64, h: 64, frames: 8, fps: 10 }, (c) => {                    // autumn leaves on the wind
  for (let i = 0; i < 6; i++) {
    const x = Math.floor(fxHash(i, 1, 7) * 64 + c.frame * 8) % 64, y = Math.floor(fxHash(i, 2, 7) * 64 + c.frame * 8 + Math.sin(c.frame + i) * 3) % 64
    const k = ["%", "@", "?"][i % 3]
    c.px(x, y, k); c.px((x + 1) % 64, y, k); if ((c.frame + i) % 2) c.px(x, (y + 1) % 64, k)
  }
})
anim("fx_fireflies", { w: 64, h: 64, frames: 8, fps: 5 }, (c) => {
  for (let i = 0; i < 5; i++) {
    const a = c.frame * Math.PI / 4 + i, x = Math.round(fxHash(i, 1, 13) * 56 + 4 + Math.cos(a) * 3), y = Math.round(fxHash(i, 2, 13) * 56 + 4 + Math.sin(a * 2) * 2)
    if ((c.frame + i) % 4 !== 0) { c.px(x, y, "ξ"); if ((c.frame + i) % 2) c.px(x, y, "ο") }
  }
}, glow("ξο", { r: 4, strength: 0.6 }))

// ---------- spells ----------
anim("fx_fire_pillar", { w: 30, h: 56, frames: 8, fps: 20 }, (c) => {
  const f = c.frame, h = [10, 26, 44, 52, 52, 50, 40, 22][f]
  c.ellipse(15, 52, 13, 3, f < 6 ? "σ" : "ъ")
  for (let y = 54 - h; y < 54; y++) {
    const t = (54 - y) / h, w = Math.round((1 - t * 0.6) * 9 + Math.sin(y / 5 + f * 1.6) * 1.2)
    c.hline(15 - w, y, w * 2, "σ"); c.hline(15 - w + 2, y, Math.max(0, w * 2 - 4), "τ"); if (w > 4) c.hline(15 - w + 5, y, Math.max(0, w * 2 - 10), "υ")
  }
  for (let i = 0; i < 4; i++) { const y = 54 - h - 3 - ((f * 3 + i * 7) % 12); c.px(8 + i * 5, y, "υ") }
}, glow("τυ", { r: 8, strength: 0.5 }))
anim("fx_poison_cloud", { w: 40, h: 30, frames: 8, fps: 10 }, (c) => {
  const f = c.frame
  for (let i = 0; i < 6; i++) {
    const a = i * 1.05 + f * Math.PI / 4, x = 20 + Math.round(Math.cos(a) * 11), y = 17 + Math.round(Math.sin(a) * 6), r = 6 + (i + f) % 3
    c.circ(x, y, r, "ν")
  }
  for (let i = 0; i < 6; i++) { const a = i * 1.05 + f * Math.PI / 4; c.circ(19 + Math.round(Math.cos(a) * 9), 15 + Math.round(Math.sin(a) * 5), 4, "ξ") }
  c.circ(18, 14, 4, "ο"); c.px(8 + f * 3, 4 - (f % 2), "ξ"); c.px(30 - f * 2, 3, "ξ")
}, glow("ξο", { r: 6, strength: 0.35 }))
anim("fx_teleport", { w: 32, h: 52, frames: 8, fps: 20 }, (c) => {                  // a ring of light rises and leaves sparks
  const f = c.frame
  c.ellipse(16, 48, 14, 4, "ψ"); c.ellipse(16, 48, 11, 2, "ω")
  const y = 48 - f * 6
  if (f < 7) { c.ellipse(16, y, 13, 3, "ψ"); c.ellipse(16, y, 10, 2, "ω"); c.rect(4, y, 25, 48 - y, "χ") }
  for (let i = 0; i < 8; i++) { const x = 4 + Math.floor(fxHash(i, f, 2) * 24), yy = 8 + Math.floor(fxHash(i, f, 4) * 40); c.px(x, yy, "ω") }
}, glow("ψω", { r: 8, strength: 0.5 }))
anim("fx_holy", { w: 36, h: 64, frames: 8, fps: 10 }, (c) => {                      // a beam of light from above
  const f = c.frame, w = [2, 6, 10, 12, 12, 11, 8, 4][f]
  c.rect(18 - w, 0, w * 2, 58, "か"); c.rect(18 - Math.floor(w / 2), 0, w, 58, "お")
  c.ellipse(18, 58, w + 6, 5, "か"); c.ellipse(18, 58, w + 2, 3, "お")
  for (let i = 0; i < 5; i++) { const x = 6 + i * 6, y = 56 - ((f * 6 + i * 11) % 50); c.px(x, y, "ь"); c.px(x, y - 1, "か") }
}, glow("おか", { r: 10, strength: 0.5 }))
anim("fx_vortex", { w: 40, h: 40, frames: 8, fps: 20 }, (c) => {                    // a dark void that spins and pulls
  const f = c.frame
  c.circ(20, 20, 17, "き"); c.circ(20, 20, 9, "く")
  for (let arm = 0; arm < 3; arm++) for (let t = 0; t < 22; t++) {
    const a = arm * 2.094 + t * 0.28 + f * 0.4, r = 17 - t * 0.7
    c.px(20 + Math.round(Math.cos(a) * r), 20 + Math.round(Math.sin(a) * r), t > 16 ? "ω" : "ψ")
  }
  c.circ(20, 20, 3, "ъ")
}, glow("ψω", { r: 6, strength: 0.4 }))
anim("fx_meteor", { w: 48, h: 56, frames: 8, fps: 20 }, (c) => {                    // falls from top right, bursts at bottom left
  const f = c.frame
  if (f < 5) {
    const x = 40 - f * 7, y = 4 + f * 9
    for (let t = 1; t < 6; t++) c.circ(x + t * 3, y - t * 4, Math.max(1, 5 - t), t < 3 ? "τ" : "σ")
    c.circ(x, y, 5, "す"); c.circ(x - 1, y - 1, 3, "せ"); c.px(x - 2, y - 2, "υ")
  } else {
    const r = [8, 13, 15][f - 5]
    c.ellipse(12, 48, r, Math.ceil(r / 2), f < 7 ? "τ" : "σ"); c.ellipse(12, 47, r - 4, Math.ceil(r / 3), "υ")
    for (let i = 0; i < 6; i++) { const a = Math.PI + i * 0.55; c.rect(12 + Math.round(Math.cos(a) * r), 46 + Math.round(Math.sin(a) * r * 0.7), 2, 2, "せ") }
  }
}, glow("τυ", { r: 8, strength: 0.5 }))
anim("fx_earth_spike", { w: 32, h: 30, frames: 8, fps: 20 }, (c) => {               // rock spikes burst from the ground
  const f = c.frame, h = [0, 8, 16, 22, 22, 20, 12, 4][f]
  c.ellipse(16, 27, 14, 3, "す")
  for (const [x, s] of [[8, 0.7], [16, 1], [24, 0.8]]) {
    const hh = Math.round(h * s); if (!hh) continue
    c.poly([x - 4, 28, x, 28 - hh, x + 4, 28], "せ"); c.poly([x - 4, 28, x, 28 - hh, x - 1, 28], "そ")
  }
  if (f > 0 && f < 4) for (let i = 0; i < 5; i++) c.rect(4 + i * 6, 22 - f * 2 - (i % 2) * 3, 2, 2, "そ")
})
anim("fx_arrow", { w: 22, h: 6, frames: 2, fps: 10 }, (c) => {                      // flying left
  c.hline(4, 3, 14, "さ"); c.poly([0, 3, 5, 0, 5, 6], "し"); c.px(1, 3, "ь")
  c.poly([16, 3, 21, c.frame ? 0 : 1, 19, 3], "ь"); c.poly([16, 3, 21, c.frame ? 6 : 5, 19, 3], "Я")
})
anim("fx_stun", { w: 22, h: 10, frames: 8, fps: 10 }, (c) => {                      // stars circling over a dazed head
  for (let i = 0; i < 3; i++) {
    const a = c.frame * Math.PI / 4 + i * 2.094, x = 11 + Math.round(Math.cos(a) * 9), y = 5 + Math.round(Math.sin(a) * 3)
    c.px(x, y, "ю"); c.px(x - 1, y, "з"); c.px(x + 1, y, "з"); c.px(x, y - 1, "з"); c.px(x, y + 1, "з")
  }
})
anim("fx_charm", { w: 24, h: 30, frames: 8, fps: 10 }, (c) => {                     // hearts float up
  for (let i = 0; i < 3; i++) {
    const y = 26 - ((c.frame * 3 + i * 9) % 26), x = 5 + i * 7 + Math.round(Math.sin(c.frame + i) * 2)
    c.px(x - 1, y - 1, "け"); c.px(x + 1, y - 1, "け"); c.hline(x - 2, y, 5, "け"); c.hline(x - 1, y + 1, 3, "こ"); c.px(x, y + 2, "こ"); c.px(x - 1, y - 1, "ь")
  }
})
anim("fx_bubble", { w: 18, h: 18, frames: 4, fps: 10 }, (c) => {                   // a water bolt flying left
  const w = c.frame % 2
  c.circ(8, 9, 6 + w, "}"); c.circ(8, 9, 4, "|"); c.px(6, 6, "/"); c.px(7, 6, "/")
  c.px(15, 6 + c.frame, "|"); c.px(16, 12 - c.frame, "/")
})

sheet("fx_tiles", ["fx_rain", "fx_snowfall", "fx_fog", "fx_leaves", "fx_fireflies", "fx_fire_pillar", "fx_poison_cloud", "fx_teleport",
  "fx_holy", "fx_vortex", "fx_meteor", "fx_earth_spike", "fx_arrow", "fx_stun", "fx_charm", "fx_bubble"], { pad: 2 })

// rpgWeather(name, w, h): stamps for a weather tile over a w x h scene (put them last in the scene)
function rpgWeather(name, w, h) { const out = []; for (let y = 0; y < h; y += 64) for (let x = 0; x < w; x += 64) out.push(stamp(name, x, y)); return out }
