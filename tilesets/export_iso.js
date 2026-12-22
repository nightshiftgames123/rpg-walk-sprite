#!/usr/bin/env node
// Isometric export. Builds tilesets/iso.px.js with pxl and writes into tilesets/iso/:
//   <set>.png  <set>.tsx (Tiled, isometric, corner Wang set, water animations)  <set>.tres (Godot 4, isometric
//   diamond-down TileSet with a match-corners terrain set and animations)  <set>.json (layout for other engines)
//   iso_town.png / iso_props.png with buildings.json: every building and prop with its frame in the sheet and the
//   anchor (where its footprint corner touches the ground), so an engine can stand it on a map cell.
// Usage: node tilesets/export_iso.js [path to pxl.js]
const fs = require("fs"), path = require("path"), os = require("os"), { execFileSync } = require("child_process")
const here = __dirname, out = path.join(here, "iso"), lib = path.join(here, "..", "lib")
const pxl = process.argv[2] || path.join(os.homedir(), ".claude/skills/pxl/bin/pxl.js")
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "rpgiso-"))
execFileSync("node", [pxl, "build", path.join(here, "iso.px.js"), "--out", tmp], { stdio: "inherit" })
fs.mkdirSync(out, { recursive: true })

const W = 32, H = 16, IH = 22, LIFT = IH - H          // cell 32x16, tile image 32x22 (6 px soil block below)
const COLORS = { grass: "#4a8e40", path: "#9c7648", cobble: "#6e6e78", sand: "#d0b678", water: "#2a62a4", field: "#74502a", plaza: "#8c8070" }
const ground = fs.readFileSync(path.join(lib, "rpgisoground.px.js"), "utf8")
const sets = [...ground.matchAll(/^isoGroundSet\("(\w+)", "(\w+)", "(\w+)"/gm)].map(([, name, a, b]) => ({ name, a, b }))
// mask bits: 1 top corner, 2 right, 4 bottom, 8 left are terrain b; 16-17 plain a, 18-19 plain b
const maskOf = (i) => (i < 16 ? i : i < 18 ? 0 : 15)

for (const s of sets) {
  const meta = JSON.parse(fs.readFileSync(path.join(tmp, `${s.name}.json`), "utf8"))
  const pos = {}                                      // pos[i][f] = [col, row]
  let frames = 1
  for (const [k, v] of Object.entries(meta.frames)) {
    const m = k.slice(s.name.length + 1).split("_").map(Number), i = m[0], f = m[1] || 0
    frames = Math.max(frames, f + 1)
    ;(pos[i] ||= [])[f] = [v.frame.x / W, v.frame.y / IH]
  }
  const cols = meta.meta.size.w / W, rows = meta.meta.size.h / IH, N = 20, ms = 200
  fs.copyFileSync(path.join(tmp, `${s.name}.png`), path.join(out, `${s.name}.png`))
  const id = (i, f = 0) => pos[i][f][1] * cols + pos[i][f][0]
  const c4 = (i) => { const m = maskOf(i); return { top: m & 1, right: (m >> 1) & 1, bottom: (m >> 2) & 1, left: (m >> 3) & 1 } }

  // ---- Tiled: isometric tiles are drawn from the cell's bottom corner, so the soil block is pushed down LIFT px
  let tsx = `<?xml version="1.0" encoding="UTF-8"?>\n<tileset version="1.10" tiledversion="1.10.2" name="${s.name}" tilewidth="${W}" tileheight="${IH}" tilecount="${cols * rows}" columns="${cols}">\n`
  tsx += ` <tileoffset x="0" y="${LIFT}"/>\n <grid orientation="isometric" width="${W}" height="${H}"/>\n <image source="${s.name}.png" width="${cols * W}" height="${rows * IH}"/>\n`
  for (let i = 0; i < N; i++) {
    const anim = frames > 1, prob = i >= 16 ? ` probability="0.2"` : ""
    if (!anim && !prob) continue
    tsx += ` <tile id="${id(i)}"${prob}>\n`
    if (anim) { tsx += `  <animation>\n`; for (let f = 0; f < frames; f++) tsx += `   <frame tileid="${id(i, f)}" duration="${ms}"/>\n`; tsx += `  </animation>\n` }
    tsx += ` </tile>\n`
  }
  // in an isometric map the cell's top-left corner is the diamond's top, top-right its right, and so on
  tsx += ` <wangsets>\n  <wangset name="${s.a} and ${s.b}" type="corner" tile="${id(18)}">\n`
  tsx += `   <wangcolor name="${s.a}" color="${COLORS[s.a]}" tile="${id(16)}" probability="1"/>\n   <wangcolor name="${s.b}" color="${COLORS[s.b]}" tile="${id(18)}" probability="1"/>\n`
  for (let i = 0; i < N; i++) {
    const c = c4(i), v = (bit) => (bit ? 2 : 1)
    tsx += `   <wangtile tileid="${id(i)}" wangid="0,${v(c.right)},0,${v(c.bottom)},0,${v(c.left)},0,${v(c.top)}"/>\n`
  }
  tsx += `  </wangset>\n </wangsets>\n</tileset>\n`
  fs.writeFileSync(path.join(out, `${s.name}.tsx`), tsx)

  // ---- Godot 4: isometric, diamond-down layout (map x runs down-right, y down-left, like the pxl maps)
  let tres = `[gd_resource type="TileSet" load_steps=3 format=3]\n\n[ext_resource type="Texture2D" path="res://${s.name}.png" id="1_tex"]\n\n`
  tres += `[sub_resource type="TileSetAtlasSource" id="TileSetAtlasSource_1"]\ntexture = ExtResource("1_tex")\ntexture_region_size = Vector2i(${W}, ${IH})\n`
  for (let i = 0; i < N; i++) {
    const [x, y] = pos[i][0], k = `${x}:${y}`, c = c4(i), t = (b) => (b ? 1 : 0)
    if (frames > 1) {
      tres += `${k}/animation_speed = 5.0\n${k}/animation_frames_count = ${frames}\n`
      for (let f = 0; f < frames; f++) tres += `${k}/animation_frame_${f}/duration = 1.0\n`
    }
    const n = c.top + c.right + c.bottom + c.left, most = n >= 2 ? 1 : 0, alts = n > 0 && n < 4 ? [most, 1 - most] : [most]
    alts.forEach((center, alt) => {
      const a = `${k}/${alt}`
      tres += `${a} = ${alt}\n${a}/texture_origin = Vector2i(0, ${-LIFT / 2})\n${a}/terrain_set = 0\n${a}/terrain = ${center}\n`
      tres += `${a}/terrains_peering_bit/top_corner = ${t(c.top)}\n${a}/terrains_peering_bit/right_corner = ${t(c.right)}\n`
      tres += `${a}/terrains_peering_bit/bottom_corner = ${t(c.bottom)}\n${a}/terrains_peering_bit/left_corner = ${t(c.left)}\n`
      if (i >= 16) tres += `${a}/probability = 0.2\n`
    })
  }
  const gc = (hex) => { const n = parseInt(hex.slice(1), 16); return `Color(${((n >> 16) & 255) / 255}, ${((n >> 8) & 255) / 255}, ${(n & 255) / 255}, 1)` }
  tres += `\n[resource]\ntile_shape = 1\ntile_layout = 5\ntile_size = Vector2i(${W}, ${H})\nterrain_set_0/mode = 1\n`
  tres += `terrain_set_0/terrain_0/name = "${s.a}"\nterrain_set_0/terrain_0/color = ${gc(COLORS[s.a])}\n`
  tres += `terrain_set_0/terrain_1/name = "${s.b}"\nterrain_set_0/terrain_1/color = ${gc(COLORS[s.b])}\n`
  tres += `sources/0 = SubResource("TileSetAtlasSource_1")\n`
  fs.writeFileSync(path.join(out, `${s.name}.tres`), tres)

  const tiles = [...Array(N).keys()].map((i) => ({ index: i, corners: c4(i), frames: pos[i].map(([x, y]) => ({ x: x * W, y: y * IH })) }))
  fs.writeFileSync(path.join(out, `${s.name}.json`), JSON.stringify({ name: s.name, terrains: [s.a, s.b], cell: [W, H], tile: [W, IH],
    imageOffsetY: LIFT, note: "corner value 1 = terrain b; draw a tile's image with its top-left at (cell top corner x - 16, cell top corner y)",
    fps: frames > 1 ? 5 : 0, tiles }, null, 1))
  console.log(`${s.name}: ${N} tiles, ${frames} frame(s)`)
}

// ---- buildings and props: frames in their sheets plus anchors
const anchors = {}
const src = fs.readFileSync(path.join(lib, "rpgisotown.px.js"), "utf8") + fs.readFileSync(path.join(lib, "rpgisoground.px.js"), "utf8")
for (const [, n, X, Y, w, h] of src.matchAll(/isoBuilding\("(\w+)", \{ X: ([\d.]+), Y: ([\d.]+), w: (\d+), h: (\d+)/g)) {
  const ox = Math.round((w - (+X + +Y)) / 2 + +Y) + 1, oy = Math.round(h - 5 - (+X + +Y) / 2) + 1
  anchors[n] = { footprint: [+X, +Y], anchor: [ox, oy] }
}
const things = {}
for (const sheet of ["iso_town", "iso_props"]) {
  fs.copyFileSync(path.join(tmp, `${sheet}.png`), path.join(out, `${sheet}.png`))
  const meta = JSON.parse(fs.readFileSync(path.join(tmp, `${sheet}.json`), "utf8"))
  for (const [n, v] of Object.entries(meta.frames)) things[n] = { sheet: `${sheet}.png`, frame: v.frame, ...anchors[n] }
}
// animated buildings (the turning windmill, the _live versions): their own strip, every frame listed with its duration
// <name>_live: smoke and flags moving, 16 px taller at the top than the still picture
for (const n of Object.keys(anchors)) if (fs.existsSync(path.join(tmp, "anims", `${n}_live.json`)))
  anchors[n + "_live"] = { ...anchors[n], anchor: [anchors[n].anchor[0], anchors[n].anchor[1] + 16] }
for (const n of Object.keys(anchors).filter((n) => !things[n])) {
  const metaPath = path.join(tmp, "anims", `${n}.json`)
  if (!fs.existsSync(metaPath)) continue
  fs.copyFileSync(path.join(tmp, "anims", `${n}.png`), path.join(out, `${n}.png`))
  const meta = JSON.parse(fs.readFileSync(metaPath, "utf8"))
  things[n] = { sheet: `${n}.png`, frames: Object.values(meta.frames).map((v) => ({ ...v.frame, duration: v.duration })), ...anchors[n] }
}
fs.writeFileSync(path.join(out, "buildings.json"), JSON.stringify({
  note: "anchor = pixel in the frame where the footprint's back corner (world 0,0,0) touches the ground. World units: 16 per map cell, x down-right, y down-left. To stand a building at world (wx, wy): draw the frame at screen (mapX + wx - wy - anchor.x, mapY + (wx + wy) / 2 - anchor.y), where (mapX, mapY) is the map's top corner. Sort by wx + wy + footprint.x + footprint.y, back to front.",
  things }, null, 1))
console.log(`buildings.json: ${Object.keys(things).length} buildings and props`)
