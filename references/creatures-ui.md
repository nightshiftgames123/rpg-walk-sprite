# Monsters, beasts, items, effects, weather, font and interface

## Monsters, items and effects (rpgmonsters.px.js)

`lib/rpgmonsters.px.js`. Monsters face left (flip x for right); each one gives `mon_<m>` (4-frame
move loop) and `mon_<m>_flash` (white silhouette, for hits): `slime` 24x21 (also `mon_slime_blue`,
`mon_slime_red`), `bat` 30x22, `skeleton` 26x38, `ghost` 26x32, `spider` 30x20. Make your own with
`monster(name, w, h, draw)`. Items: `item_coin` (spinning), `item_heart`, `item_heart_empty`,
`item_potion`, `item_key`, `item_gem`, `item_sword`. Effects: `fx_poof` (death puff), `fx_orb`,
`fx_fireball`, `fx_sparkle`. Own keys are Cyrillic; shared ones match the other libs.

## Beasts (rpgbeasts.px.js)

Include `rpgmonsters.px.js` first, then `rpgbeasts.px.js`. Same rules as the monsters: they face left (flip x for right), and each gives `mon_<name>` plus `mon_<name>_flash` for hits.

- `rat` 24x14, `wolf` 36x26, `snake` 30x18, `mushroom` 22x24 (hopping toadstool), `imp` 26x28 (flying, with a trident), `mimic` 28x26 (a chest that opens to bite), `golem` 36x42 (stone, glowing rune core), `wraith` 32x40 (hooded, with a scythe), `dragon` 76x62 (boss, beating wings, embers).
- `fx_breath` 40x18: the dragon's fire, flying left.
- Sheet `beast_tiles`; scene `examples/lair.px.js` (the dragon's lair, `docs/lair.png`).

## Weather and more spells (rpgfx.px.js)

Include after rpgvillage, rpgmonsters and rpgui. Own keys are Hiragana.
- Weather: 64x64 seamless loops `fx_rain`, `fx_snowfall`, `fx_fog`, `fx_leaves` and `fx_fireflies`. Put `...rpgWeather("fx_rain", sceneW, sceneH)` last in a scene to cover it.
- Spells: fx_fire_pillar, fx_poison_cloud, fx_teleport, fx_holy (a beam from above), fx_vortex (dark void), fx_meteor (falls from top right), fx_earth_spike, fx_arrow and fx_bubble (both fly left; flip x for right), fx_stun (stars over a head), fx_charm (hearts).
- Scene: examples/storm.px.js (docs/storm.png, docs/fx_tiles.png).

## Pixel font (rpgfont.px.js)

`include("../lib/rpgfont.px.js")` gives a 5x7 bitmap font (A-Z, 0-9 and `. , ! ? : ' - + / % ( ) " × < > *`; lower case is drawn as capitals).
`rpgText(x, y, "FIGHT", "#fff3b0", { shadow: "#1d120c", align: "center", scale: 1 })` returns a scene item; `rpgTextWidth(str, scale)` measures it.
Use `×` for counts ("×3"). The `font_sheet` sprite shows every glyph (docs/font_sheet.png); the hud scene uses it for button labels and party names.

## Icons, interface and effects (rpgui.px.js)

Include `rpgmonsters.px.js` first, then `rpgui.px.js`.

- 36 item icons, 16x16 with outline (`icon_*`): sword, dagger, axe, hammer, bow, arrow, staff, wand, shield, helmet, armor, boots, ring, amulet, torch, potion_red/blue/green, scroll, book, map, coins, moneybag, gem_blue, gem_red, crystal, bomb, feather, skull, apple, bread, cheese, meat, fish, mushroom, herb. Sheet `icon_tiles`.
- Interface: `ui_panel` and `ui_panel_paper` (24x24, 9-slice with 8 px corners), `ui_button`, `ui_button_pressed`, `ui_slot`, `ui_slot_selected`, `ui_bar` with 4 px fills `ui_bar_hp/mp/xp`, `ui_cursor`, `ui_next` (animated "more text" arrow), `ui_star`, `ui_mana`. In scenes, `uiBox(x, y, w, h, "dark" | "paper")` paints a panel of any size and `uiBarFill(x, y, w, frac, "hp" | "mp" | "xp")` a filled bar.
- Effects: `fx_slash`, `fx_hit`, `fx_explosion`, `fx_lightning`, `fx_heal`, `fx_shield`, `fx_levelup`, `fx_ice` (flies left), `fx_dust`. Sheet `ui_tiles`. Scene: `examples/hud.px.js` (a battle with the interface on top).

Timing rule for every animation in the library: use 4, 5, 8, 10 or 20 fps. Those share a 25 ms step, so scenes that mix them loop cleanly; other rates (6, 7, 12...) make pxl cap a scene's GIF at under a second.
