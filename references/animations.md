# Adding animations and extending the character generator

## Adding an animation

Every animation is a list of **poses** in `RPG_ANIMS` (in `lib/rpgchar.px.js` (LIB)): one `front` list (the back
view mirrors it automatically) and one `side` list (facing left; right is flipped).

- Front pose: `dy` (body bob), `feet: [leftY, rightY]` (40 = on the ground), `hands: [[x, y],
  [x, y]]` (viewer-left, viewer-right; the right one holds the weapon; a hand above y 22 is drawn
  in front of the head), `blade: "down" | "up"`, `eyes: "open" | "shut"`, `flap` (cloak hem),
  `fx: { cx, cy, r, a0, a1, faint }` (slash arc, degrees, 0 = right, 90 = down),
  `sparks: [[x, y], ...]`.
- Side pose: `dy`, `near`/`far` (foot x of each leg), `hand: [x, y]`, `blade: "down" | "up" | "fwd"`,
  `eyes`, `flap`, `fx`, `sparks`.

So a new move (bow shot, block, jump, sit, wave) is a new entry:
```js
RPG_ANIMS.wave = { fps: 6,
  front: [0, 1, 2, 3].map((f) => fp({ hands: [[7, 26], [25, f % 2 ? 12 : 15]] })),
  side: [0, 1, 2, 3].map((f) => spo({ hand: [6, f % 2 ? 14 : 17] })) }
rpgChar("hero", { anims: ["walk", "wave"] })
```
It can live in the user's own file (after the `include`) or be added to `lib/rpgchar.px.js` (LIB) for everyone.
Hurt and death are made differently: they stamp a hurt-pose part (`_<name>_hurt_<view>`) with
offsets, a white `swap` for the flash, and `rot` for the fall.

## Extending the generator

All drawing is in `lib/rpgchar.px.js` (LIB), one function per view: `rpgDrawFront`, `rpgDrawBack`, `rpgDrawSide`,
with shared `rpgHairBack`, `rpgBackItem`, `rpgCloakDrape`, `rpgLegsFront`. Each draws with a
pen `P` from `rpgPen(c, dy)`, where `dy` is the walk bob, and has `r p l e poly g` plus mirrored
`sr sp sg` (drawn on both sides of the center line). Coordinates are in the 30x42 frame.

- **New back item or weapon**: add a branch in `rpgBackItem` (or next to the dagger code) for
  each of the three views, and document the new value above.
- **New hairstyle**: add a branch in `rpgHairBack` (crown), the bangs/side-lock code of each view,
  and `rpgLongHair` if it falls down the back.
- **New outfit**: add its arm colors to `RPG_ARMS`, a branch in `rpgTorso` (front and back) and in
  the side view's torso block of `rpgDrawSide`.
- **New color role**: add keys to the `pal` call and to `RPG_ROLES`.
- Change one thing, rebuild, check the sheet preview, and `PXL ascii file.px.js <name>_down` for
  exact pixels.
