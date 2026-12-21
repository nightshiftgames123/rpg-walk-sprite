#!/usr/bin/env node
// Builds tilesets.px.js with pxl and writes, for every set: <set>.png (the sheet), <set>.tsx (Tiled tileset
// with a corner Wang set and tile animations), <set>.tres (Godot 4 TileSet with a match-corners terrain set
// and animations), <set>.json (layout for any other engine) and previews/<set>.png (a sample map).
// Usage: node tilesets/export.js [path to pxl.js]   (default ~/.claude/skills/pxl/bin/pxl.js)
const fs = require("fs"), path = require("path"), os = require("os"), { execFileSync } = require("child_process")
const here = __dirname
const pxl = process.argv[2] || path.join(os.homedir(), ".claude/skills/pxl/bin/pxl.js")
const src = fs.readFileSync(path.join(here, "tilesets.px.js"), "utf8")
const sets = [...src.matchAll(/rpgAutotile\("(\w+)", "(\w+)", "(\w+)"(?:, \{([^}]*)\})?\)/g)].map(([, name, a, b, o = ""]) => ({
  name, a, b, frames: +(o.match(/frames: (\d+)/) || [0, 1])[1], fps: +(o.match(/fps: (\d+)/) || [0, 5])[1], tiles: 20 }))
// walls and cliffs: 24 tiles (20-23 are decorated straight faces, the same corners as tile 3)
for (const [, name, style] of src.matchAll(/rpgWallset\("(\w+)", "(\w+)"/g)) {
  const cliff = style.startsWith("cliff_")
  sets.push({ name, a: cliff ? "ground" : "floor", b: cliff ? "cliff" : "wall", frames: 1, fps: 5, tiles: 24 })
}
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "rpgtiles-"))
execFileSync("node", [pxl, "build", path.join(here, "tilesets.px.js"), "--out", tmp], { stdio: "inherit" })
fs.mkdirSync(path.join(here, "previews"), { recursive: true })

const T = 32
// tile i: terrain b in corners 1 top-left, 2 top-right, 4 bottom-left, 8 bottom-right; 16-17 all a, 18-19 all b
const corners = (i) => { const f = i >= 16 ? (i < 18 ? 0 : i < 20 ? 15 : 3) : i; return { tl: f & 1, tr: (f >> 1) & 1, bl: (f >> 2) & 1, br: (f >> 3) & 1 } }
const COLORS = { grass: "#4f8a3f", path: "#ad8a5c", cobble: "#7d7785", sand: "#efd598", water: "#2c64a0", snow: "#eef4fa",
  ice: "#8cc8ea", ash: "#2a221d", flagstone: "#4a3d5a", lava: "#ff7048", poison: "#3a9a42",
  ground: "#8fb05a", cliff: "#6e4528", floor: "#c9b48f", wall: "#3f3b46" }

for (const s of sets) {
  const cols = 4 * s.frames, png = `${s.name}.png`, ROWS = s.tiles / 4, N = s.tiles
  fs.copyFileSync(path.join(tmp, png), path.join(here, png))
  fs.copyFileSync(path.join(tmp, "scenes", `map_${s.name}.png`), path.join(here, "previews", png))
  const at = (i, f = 0) => ({ x: f * 4 + (i % 4), y: Math.floor(i / 4) })          // atlas column and row
  const id = (i, f = 0) => { const p = at(i, f); return p.y * cols + p.x }
  const ms = Math.round(1000 / s.fps)

  // ---- Tiled .tsx ----
  let tsx = `<?xml version="1.0" encoding="UTF-8"?>\n<tileset version="1.10" tiledversion="1.10.2" name="${s.name}" tilewidth="${T}" tileheight="${T}" tilecount="${cols * ROWS}" columns="${cols}">\n`
  tsx += ` <image source="${png}" width="${cols * T}" height="${ROWS * T}"/>\n`
  if (s.frames > 1) for (let i = 0; i < N; i++) {
    tsx += ` <tile id="${id(i)}">\n  <animation>\n`
    for (let f = 0; f < s.frames; f++) tsx += `   <frame tileid="${id(i, f)}" duration="${ms}"/>\n`
    tsx += `  </animation>\n </tile>\n`
  }
  for (let i = 20; i < N; i++) tsx += ` <tile id="${id(i)}" probability="0.15"/>\n`   // decorated faces turn up now and then
  tsx += ` <wangsets>\n  <wangset name="${s.a} and ${s.b}" type="corner" tile="${id(18)}">\n`
  tsx += `   <wangcolor name="${s.a}" color="${COLORS[s.a]}" tile="${id(16)}" probability="1"/>\n   <wangcolor name="${s.b}" color="${COLORS[s.b]}" tile="${id(18)}" probability="1"/>\n`
  for (let i = 0; i < N; i++) {
    const c = corners(i), v = (bit) => (bit ? 2 : 1)
    tsx += `   <wangtile tileid="${id(i)}" wangid="0,${v(c.tr)},0,${v(c.br)},0,${v(c.bl)},0,${v(c.tl)}"/>\n`   // top, top-right, right, ... top-left
  }
  tsx += `  </wangset>\n </wangsets>\n</tileset>\n`
  fs.writeFileSync(path.join(here, `${s.name}.tsx`), tsx)

  // ---- Godot 4 .tres ----
  let tres = `[gd_resource type="TileSet" load_steps=3 format=3]\n\n[ext_resource type="Texture2D" path="res://${png}" id="1_tex"]\n\n`
  tres += `[sub_resource type="TileSetAtlasSource" id="TileSetAtlasSource_1"]\ntexture = ExtResource("1_tex")\ntexture_region_size = Vector2i(${T}, ${T})\n`
  const name = ["", ""]; name[0] = s.a; name[1] = s.b
  for (let i = 0; i < N; i++) {
    const p = at(i), k = `${p.x}:${p.y}`, c = corners(i), t = (bit) => (bit ? 1 : 0)
    if (s.frames > 1) {
      tres += `${k}/animation_separation = Vector2i(3, 0)\n${k}/animation_speed = ${s.fps}.0\n${k}/animation_frames_count = ${s.frames}\n`
      for (let f = 0; f < s.frames; f++) tres += `${k}/animation_frame_${f}/duration = 1.0\n`
    }
    // Godot also matches a tile's center terrain, so a mixed tile gets alternative 1 with the other center
    const n = c.tl + c.tr + c.bl + c.br, most = n >= 2 ? 1 : 0, alts = n > 0 && n < 4 ? [most, 1 - most] : [most]
    alts.forEach((center, alt) => {
      const a = `${k}/${alt}`
      tres += `${a} = ${alt}\n${a}/terrain_set = 0\n${a}/terrain = ${center}\n`
      tres += `${a}/terrains_peering_bit/top_left_corner = ${t(c.tl)}\n${a}/terrains_peering_bit/top_right_corner = ${t(c.tr)}\n`
      tres += `${a}/terrains_peering_bit/bottom_left_corner = ${t(c.bl)}\n${a}/terrains_peering_bit/bottom_right_corner = ${t(c.br)}\n`
      if (i >= 16) tres += `${a}/probability = ${i >= 20 ? 0.15 : 0.5}\n`
    })
  }
  const gc = (hex) => { const n = parseInt(hex.slice(1), 16); return `Color(${((n >> 16) & 255) / 255}, ${((n >> 8) & 255) / 255}, ${(n & 255) / 255}, 1)` }
  tres += `\n[resource]\ntile_size = Vector2i(${T}, ${T})\nterrain_set_0/mode = 1\n`
  tres += `terrain_set_0/terrain_0/name = "${s.a}"\nterrain_set_0/terrain_0/color = ${gc(COLORS[s.a])}\n`
  tres += `terrain_set_0/terrain_1/name = "${s.b}"\nterrain_set_0/terrain_1/color = ${gc(COLORS[s.b])}\n`
  tres += `sources/0 = SubResource("TileSetAtlasSource_1")\n`
  fs.writeFileSync(path.join(here, `${s.name}.tres`), tres)

  // ---- plain JSON for any engine ----
  const json = { image: png, tileSize: T, columns: cols, rows: ROWS, terrains: [s.a, s.b], frames: s.frames, fps: s.fps,
    note: "corners: 0 = first terrain, 1 = second; an animated tile's frame f sits 4*f columns to the right",
    tiles: Array.from({ length: N }, (_, i) => ({ id: id(i), column: at(i).x, row: at(i).y, corners: corners(i), fill: i >= 16 && i < 20, decorated: i >= 20 })) }
  fs.writeFileSync(path.join(here, `${s.name}.json`), JSON.stringify(json, null, 1))
  console.log(`${s.name}: ${cols}x${ROWS} tiles, ${s.frames} frame(s)`)
}
fs.rmSync(tmp, { recursive: true, force: true })
