// 24 isometric town buildings made with rpgiso.px.js: houses, shops, towers, a chapel, a windmill,
// a church, a guild hall, an inn, an observatory, a market and a small castle.
// Each is a sprite named iso_<name>; the sheet is iso_town. Change a building by editing its parts below:
// sizes are in world units (1 unit = 1 px across), walls take materials and openings, roofs take a color ramp.
include("rpgiso.px.js")

const P = (o) => isoMat.plaster(o), S = (o) => isoMat.stone(o), LOG = (o) => isoMat.logs(o)
const win = (u, v, o = {}) => ({ u, v, w: 4, h: 5, ...o })
const door = (u, o = {}) => ({ u, v: 0, w: 5, h: 9, kind: "door", ...o })
const arch = (u, o = {}) => ({ u, v: 0, w: 6, h: 9, kind: "arch", ...o })

// 1. cottage with a blue roof, gable to the front
isoBuilding("iso_cottage_blue", { X: 22, Y: 20, w: 64, h: 70 }, (B) => {
  B.bush(24, 2, 0, 2.6)
  B.box(0, 0, 0, 22, 20, 14, { L: P({ bay: 8 }), R: P({ bay: 7 }), T: null,
    Lops: [arch(8), win(2, 5, { w: 3 }), win(16, 5, { w: 3, box: true })], Rops: [win(7, 5, { shutters: ISO_R.blue })] })
  const rc = B.gable(0, 0, 14, 22, 20, 11, { axis: "y", roof: ISO_R.blue, ops: [{ u: 8.5, v: 3, w: 5, h: 5, kind: "round" }] })
  B.chimney(15, 3, 14, 16, ISO_R.stone, rc)
  B.barrel(24, 16, 0); B.crate(18, 22, 0); B.bush(1, 23, 0, 3, ISO_R.leaf, ISO_R.cloth_red)
})

// 2. two-storey house with a red roof, dormers and a shop awning
isoBuilding("iso_house_red", { X: 30, Y: 20, w: 72, h: 84 }, (B) => {
  B.box(0, 0, 0, 30, 20, 22, { L: P({ bay: 10, floors: [11] }), R: P({ bay: 7, floors: [11] }), T: null,
    Lops: [{ u: 2, v: 1, w: 11, h: 7, kind: "shop" }, door(16), win(24, 3), win(3, 14), win(12, 14), win(22, 14, { box: true })],
    Rops: [win(3, 14), win(12, 14), win(8, 3)] })
  B.gable(0, 0, 22, 30, 20, 12, { axis: "x", roof: ISO_R.red, dormers: [5, 17] })
  B.awning(1, 20, 10, 13, ISO_R.cloth_red)
  B.produce(2, 24, 0, 10); B.bush(28, 23, 0, 2.5)
})

// 3. tall house with a teal roof, balcony and side steps
isoBuilding("iso_house_teal", { X: 24, Y: 22, w: 68, h: 88 }, (B) => {
  B.box(0, 0, 0, 24, 22, 24, { L: P({ bay: 8, floors: [12] }), R: P({ bay: 11, floors: [12] }), T: null,
    Lops: [door(10, { ramp: ISO_R.teal }), win(3, 3), win(17, 3), win(10, 15, { box: true }), win(2, 15), win(18, 15)],
    Rops: [win(4, 4, { shutters: ISO_R.teal }), win(14, 4), win(4, 15), win(14, 15)] })
  const rc = B.gable(0, 0, 24, 24, 22, 12, { axis: "y", roof: ISO_R.teal, ops: [win(10, 3, { w: 4, h: 4 })] })
  B.chimney(4, 5, 24, 14, ISO_R.stone, rc)
  B.stairs(9, 22, 0, 7, 2, ISO_R.wood); B.bush(1, 24, 0, 2.6); B.bush(22, 25, 0, 2.6, ISO_R.leaf, ISO_R.cloth_purple)
})

// 4. corner shop: stone ground floor, timber top, tall brick chimney, market stall
isoBuilding("iso_shop_corner", { X: 28, Y: 22, w: 74, h: 84 }, (B) => {
  B.chimney(3, 3, 0, 34, ISO_R.brick)
  B.box(0, 0, 0, 28, 22, 9, { L: S(), R: S(), T: null, Lops: [door(4), { u: 13, v: 1, w: 10, h: 6, kind: "shop" }], Rops: [win(9, 2)] })
  B.box(0, 0, 9, 28, 22, 10, { L: P({ bay: 9 }), R: P({ bay: 7 }), T: null, Lops: [win(4, 3), win(13, 3), win(21, 3)], Rops: [win(4, 3), win(14, 3)] })
  B.gable(0, 0, 19, 28, 22, 11, { axis: "x", roof: ISO_R.teal })
  B.leanR(28, 2, 9, 16, 5, 3, ISO_R.cloth_green)
  B.crate(31, 15, 0); B.crate(31, 11, 0); B.barrel(33, 6, 0); B.bush(2, 25, 0, 2.6)
})

// 5. square watchtower with battlements, flag and banner
isoBuilding("iso_watchtower", { X: 14, Y: 14, w: 48, h: 86 }, (B) => {
  B.box(0, 0, 0, 14, 14, 38, { L: S(), R: S(), T: null,
    Lops: [arch(4), { u: 4, v: 24, w: 5, h: 9, kind: "banner", ramp: ISO_R.cloth_blue }, win(5, 14, { w: 3, h: 4 })], Rops: [win(5, 20, { w: 3, h: 4 }), win(5, 8, { w: 3, h: 4 })] })
  B.crenels(0, 0, 38, 14, 14)
  B.flag(4, 4, 40, 10, ISO_R.cloth_blue)
  B.crate(16, 10, 0); B.bush(16, 4, 0, 2.4); B.barrel(3, 17, 0)
})

// 6. thatched cottage with flower boxes
isoBuilding("iso_cottage_thatch", { X: 28, Y: 20, w: 72, h: 72 }, (B) => {
  B.box(0, 0, 0, 28, 20, 13, { L: P({ bay: 9 }), R: P({ bay: 7 }), T: null,
    Lops: [door(12), win(3, 4, { box: true }), win(21, 4, { box: true })], Rops: [win(8, 4, { box: true })] })
  const rc = B.gable(0, 0, 13, 28, 20, 13, { axis: "x", roof: ISO_R.thatch, kind: "thatch", o: 3 })
  B.chimney(20, 4, 13, 19, ISO_R.stone, rc)
  B.bush(-2, 22, 0, 2.6, ISO_R.leaf, ISO_R.cloth_red); B.bush(30, 18, 0, 3); B.bush(26, 24, 0, 2.2, ISO_R.leaf, ISO_R.gold)
})

// 7. purple townhouse with a front wing and a porch
isoBuilding("iso_townhouse_purple", { X: 28, Y: 26, w: 76, h: 88 }, (B) => {
  B.box(0, 0, 0, 28, 18, 22, { L: P({ bay: 9, floors: [11], ramp: ISO_R.sand }), R: P({ bay: 9, floors: [11], ramp: ISO_R.sand }), T: null,
    Lops: [win(20, 14), win(22, 3)], Rops: [win(4, 14), win(12, 14), win(8, 3)] })
  const main = B.gable(0, 0, 22, 28, 18, 11, { axis: "x", roof: ISO_R.purple })
  B.box(3, 18, 0, 13, 8, 22, { L: P({ bay: 6, floors: [11], ramp: ISO_R.sand }), R: P({ bay: 8, floors: [11], ramp: ISO_R.sand }), T: null,
    Lops: [win(4, 13, { box: true })], Rops: [win(2, 14)] })
  B.gable(3, 10, 22, 13, 16, 9, { axis: "y", roof: ISO_R.purple, cut: (x, y, z) => y < 18 && main(x, y, z) })
  B.lean(17, 18, 10, 10, 5, 3, ISO_R.purple)
  B.face([17, 18, 0], [1, 0, 0], [0, 0, 1], 10, 7, isoOpenings(() => null, [door(3)]))
  B.bush(30, 20, 0, 2.6); B.bush(1, 29, 0, 2.6, ISO_R.leaf, ISO_R.cloth_purple)
})

// 8. domed chapel with corner turrets
isoBuilding("iso_chapel_dome", { X: 26, Y: 26, w: 72, h: 86 }, (B) => {
  B.box(0, 0, 0, 26, 26, 18, { L: S({ ramp: ISO_R.sand }), R: S({ ramp: ISO_R.sand }), T: isoMat.solid(ISO_R.sand, 2),
    Lops: [arch(10, { frame: ISO_R.gold, ramp: ISO_R.teal }), win(3, 7, { kind: "tall", h: 7 }), win(19, 7, { h: 7 })],
    Rops: [win(4, 7, { h: 7 }), win(18, 7, { h: 7 }), { u: 10.5, v: 8, w: 5, h: 5, kind: "round" }] })
  B.cyl(13, 13, 18, 8, 5, isoOpenings(S({ ramp: ISO_R.sand }), [win(11, 0.5, { w: 3, h: 3.5 })]), { cap: () => [ISO_R.sand, 2] })
  B.dome(13, 13, 23, 8.5, ISO_R.blue)
  B.finial(13, 13, 31.5)
  for (const [tx, ty] of [[1.5, 1.5], [24.5, 1.5], [1.5, 24.5], [24.5, 24.5]]) { B.cyl(tx, ty, 18, 2, 3, () => [ISO_R.sand, 3]); B.dome(tx, ty, 21, 2.2, ISO_R.blue); B.finial(tx, ty, 23.2) }
  B.bush(-2, 22, 0, 3); B.bush(29, 6, 0, 3); B.bush(27, 26, 0, 2.4, ISO_R.leaf, ISO_R.cloth_red)
})

// 9. long hall with a blue roof and three dormers
isoBuilding("iso_hall_blue", { X: 36, Y: 20, w: 80, h: 76 }, (B) => {
  B.box(0, 0, 0, 36, 20, 14, { L: P({ bay: 9 }), R: P({ bay: 7 }), T: null,
    Lops: [door(15, { w: 6, h: 9, kind: "arch" }), win(3, 4), win(9, 4), win(25, 4), win(31, 4)], Rops: [win(4, 4), win(12, 4)] })
  B.gable(0, 0, 14, 36, 20, 12, { axis: "x", roof: ISO_R.blue, dormers: [4, 14, 24] })
  B.crate(38, 16, 0); B.crate(38, 12, 0); B.crate(38, 14, 3); B.barrel(2, 23, 0); B.barrel(5, 23, 0)
})

// 10. windmill: tapered stone tower, wooden cap, four sails. iso_windmill is a still picture;
// iso_windmill_turning turns the sails a quarter turn over 8 frames (10 fps), so it loops smoothly
const windmill = (B, angle) => {
  B.round(11, 11, 0, 30, (z) => 9 - z * 0.12, isoOpenings(S(), [arch(12.5, { w: 5, h: 8 }), win(13, 16, { w: 3, h: 4 })]),
    { cap: () => [ISO_R.wood, 2] })
  B.cone(11, 11, 30, 7, 9, ISO_R.wood)
  B.sails(13, 19, 31, 19, angle)
  B.bush(-1, 20, 0, 3); B.bush(22, 4, 0, 3); B.fence(2, 26, 24, 26)
}
isoBuilding("iso_windmill", { X: 22, Y: 22, w: 72, h: 92 }, (B) => windmill(B, 45))
isoBuilding("iso_windmill_turning", { X: 22, Y: 22, w: 72, h: 92, frames: 8, fps: 10 }, (B, f) => windmill(B, 45 - f * 11.25))

// 11. green-roofed house with a fence round the yard
isoBuilding("iso_house_green", { X: 26, Y: 22, w: 72, h: 80 }, (B) => {
  B.box(0, 0, 0, 26, 22, 18, { L: P({ bay: 9, floors: [9] }), R: P({ bay: 8, floors: [9] }), T: null,
    Lops: [door(10), win(3, 3), win(19, 3), win(3, 11), win(19, 11, { box: true })], Rops: [win(4, 4), win(13, 11)] })
  const rc = B.gable(0, 0, 18, 26, 22, 12, { axis: "x", roof: ISO_R.green })
  B.chimney(7, 3, 18, 15, ISO_R.stone, rc)
  B.fence(-3, 25, 9, 25); B.fence(15, 25, 29, 25); B.fence(29, 25, 29, -2)
  B.bush(4, 27, 0, 2.2, ISO_R.leaf, ISO_R.cloth_red); B.bush(23, 27, 0, 2.2, ISO_R.leaf, ISO_R.gold)
})

// 12. church with a bell tower and cross
isoBuilding("iso_church", { X: 32, Y: 20, w: 80, h: 100 }, (B) => {
  B.box(10, 0, 0, 22, 20, 16, { L: S({ ramp: ISO_R.plaster }), R: S({ ramp: ISO_R.plaster }), T: null,
    Lops: [win(4, 5, { h: 7 }), win(13, 5, { h: 7 })], Rops: [{ u: 7.5, v: 4, w: 5, h: 5, kind: "round" }] })
  B.gable(10, 0, 16, 22, 20, 12, { axis: "x", roof: ISO_R.red, o: 1.5 })
  B.box(0, 4, 0, 10, 12, 30, { L: S({ ramp: ISO_R.plaster }), R: S({ ramp: ISO_R.plaster }), T: null,
    Lops: [arch(2, { ramp: ISO_R.red }), { u: 3, v: 20, w: 4, h: 6, kind: "arch" }], Rops: [{ u: 3.5, v: 21, w: 4, h: 6, kind: "arch" }] })
  B.hip(0, 4, 30, 10, 12, 10, { roof: ISO_R.red, o: 1 })
  B.finial(5, 10, 40, "cross")
  B.bush(-3, 18, 0, 3); B.bush(30, 23, 0, 3, ISO_R.leaf, ISO_R.cloth_red); B.bush(34, 6, 0, 2.6)
})

// 13. guild hall: big hip roof, two chimneys, banners
isoBuilding("iso_guildhall", { X: 34, Y: 26, w: 84, h: 92 }, (B) => {
  B.box(0, 0, 0, 34, 26, 24, { L: S({ ramp: ISO_R.sand }), R: S({ ramp: ISO_R.sand }), T: null,
    Lops: [arch(14, { w: 7, h: 10 }), win(4, 4), win(26, 4), win(4, 15), win(14.5, 15), win(26, 15),
      { u: 10, v: 13, w: 3, h: 7, kind: "banner" }, { u: 22, v: 13, w: 3, h: 7, kind: "banner" }],
    Rops: [win(5, 4), win(17, 4), win(5, 15), win(17, 15)] })
  const rc = B.hip(0, 0, 24, 34, 26, 13, { roof: ISO_R.blue })
  B.chimney(5, 10, 24, 16, ISO_R.stone, rc); B.chimney(26, 10, 24, 16, ISO_R.stone, rc)
  B.stairs(13, 26, 0, 9, 2)
  B.bush(2, 29, 0, 2.6); B.bush(30, 29, 0, 2.6, ISO_R.leaf, ISO_R.cloth_blue); B.bush(37, 8, 0, 3)
})

// 14. inn: red roof with a cross gable, porch and hanging sign
isoBuilding("iso_inn", { X: 32, Y: 26, w: 84, h: 92 }, (B) => {
  B.box(0, 0, 0, 32, 20, 22, { L: P({ bay: 8, floors: [11] }), R: P({ bay: 9, floors: [11] }), T: null,
    Lops: [win(17, 14), win(26, 14), win(26, 3)], Rops: [win(4, 3), win(13, 3), win(4, 14), win(13, 14)] })
  const main = B.gable(0, 0, 22, 32, 20, 12, { axis: "x", roof: ISO_R.red })
  B.chimney(24, 4, 22, 15, ISO_R.brick, main)
  B.box(2, 20, 0, 12, 6, 22, { L: P({ bay: 6, floors: [11] }), R: P({ bay: 6, floors: [11] }), T: null, Lops: [win(4, 14, { box: true })], Rops: [win(1, 14, { w: 3 })] })
  B.gable(2, 10, 22, 12, 16, 9, { axis: "y", roof: ISO_R.red, cut: (x, y, z) => y < 20 && main(x, y, z) })
  B.lean(15, 20, 10, 15, 5, 3, ISO_R.red)
  B.face([15, 20, 0], [1, 0, 0], [0, 0, 1], 15, 7, isoOpenings(() => null, [door(5, { w: 6 })]))
  B.post(31, 25, 0, 10); B.box(31.5, 25.5, 6, 0.5, 4, 3, { L: isoOpenings(isoMat.solid(ISO_R.wood, 3), []), R: isoOpenings(() => [ISO_R.wood, 4], [{ u: 0, v: 0, w: 4, h: 3, kind: "sign", ramp: ISO_R.gold }]), T: null })
  B.barrel(34, 14, 0); B.bush(0, 29, 0, 2.4, ISO_R.leaf, ISO_R.cloth_red)
})

// 15. round stone tower with a red cone roof
isoBuilding("iso_tower_round", { X: 18, Y: 18, w: 52, h: 96 }, (B) => {
  B.cyl(9, 9, 0, 7, 38, isoOpenings(S(), [arch(8, { w: 6, h: 9 }), win(9, 16, { w: 3, h: 5 }), win(9, 27, { w: 3, h: 5 })]))
  B.cone(9, 9, 38, 9, 19, ISO_R.red)
  B.finial(9, 9, 57)
  B.pine(20, 10, 0, 3.6, 16); B.pine(20, 3, 0, 3, 12); B.bush(4, 19, 0, 2.6)
})

// 16. ivy-covered stone cottage with a purple roof
isoBuilding("iso_cottage_ivy", { X: 26, Y: 22, w: 72, h: 78 }, (B) => {
  B.box(0, 0, 0, 26, 22, 15, { L: isoIvy(S(), 2, 0.9), R: isoIvy(S(), 5, 0.8), T: null,
    Lops: [arch(11, { ramp: ISO_R.purple }), win(3, 5, { box: true }), win(20, 5)], Rops: [win(9, 5, { shutters: ISO_R.purple })] })
  const rc = B.gable(0, 0, 15, 26, 22, 12, { axis: "y", roof: ISO_R.purple, ops: [win(11, 3, { w: 4, h: 4 })], wall: isoIvy(S(), 7, 0.5) })
  B.chimney(18, 4, 15, 14, ISO_R.stone, rc)
  B.bush(-2, 24, 0, 3, ISO_R.leaf, ISO_R.gold); B.bush(28, 22, 0, 3); B.bush(10, 26, 0, 1.8, ISO_R.leaf, ISO_R.cloth_red)
})

// 17. town hall with a clock and a blue dome
isoBuilding("iso_clockhall", { X: 34, Y: 24, w: 84, h: 90 }, (B) => {
  B.box(0, 0, 0, 34, 24, 18, { L: S(), R: S(), T: null,
    Lops: [win(3, 5, { h: 7 }), win(9, 5, { h: 7 }), win(22, 5, { h: 7 }), win(28, 5, { h: 7 })], Rops: [win(4, 5, { h: 7 }), win(15, 5, { h: 7 })] })
  const rc = B.hip(0, 0, 18, 34, 24, 10, { roof: ISO_R.blue })
  B.box(11, 12, 10, 12, 14, 18, { L: S(), R: S(), T: isoMat.solid(ISO_R.stone, 2), cut: rc,
    Lops: [{ u: 3, v: 9, w: 6, h: 6, kind: "clock" }], Rops: [win(5, 10, { w: 3 })] })
  B.dome(17, 19, 28, 6.5, ISO_R.blue); B.finial(17, 19, 34.5)
  B.box(11, 24, 0, 12, 2, 10, { L: isoOpenings(S(), [arch(3, { frame: ISO_R.gold })]), R: S(), T: isoMat.solid(ISO_R.stone, 3) })
  B.stairs(12, 26, 0, 10, 2)
  B.pine(-3, 20, 0, 3, 12); B.bush(36, 18, 0, 3); B.bush(28, 28, 0, 2.4, ISO_R.leaf, ISO_R.cloth_red)
})

// 18. log farmhouse with a green roof, porch and barrels
isoBuilding("iso_farmhouse", { X: 30, Y: 22, w: 76, h: 76 }, (B) => {
  B.box(0, 0, 0, 30, 22, 13, { L: LOG(), R: LOG(), T: null, Lops: [door(13), win(4, 4), win(22, 4)], Rops: [win(9, 4)] })
  const rc = B.gable(0, 0, 13, 30, 22, 12, { axis: "x", roof: ISO_R.green })
  B.chimney(4, 4, 13, 16, ISO_R.stone, rc)
  B.lean(8, 22, 9, 14, 4, 2, ISO_R.green)
  B.barrel(32, 18, 0); B.barrel(32, 14, 0); B.barrel(35, 16, 0); B.fence(-3, 26, 6, 26)
  B.bush(26, 26, 0, 2.4, ISO_R.leaf, ISO_R.gold)
})

// 19. teal shop with a striped awning, steps and a hanging sign
isoBuilding("iso_shop_teal", { X: 28, Y: 24, w: 76, h: 90 }, (B) => {
  B.box(0, 0, 0, 28, 20, 22, { L: P({ bay: 9, floors: [11], ramp: ISO_R.sand }), R: P({ bay: 9, floors: [11], ramp: ISO_R.sand }), T: null,
    Lops: [{ u: 2, v: 2, w: 10, h: 6, kind: "shop" }, door(16, { ramp: ISO_R.teal }), win(3, 14), win(12, 14, { box: true }), win(21, 14)],
    Rops: [win(4, 14), win(13, 14), win(9, 3)] })
  const rc = B.gable(0, 0, 22, 28, 20, 12, { axis: "x", roof: ISO_R.teal, dormers: [10] })
  B.chimney(21, 4, 22, 14, ISO_R.stone, rc)
  B.awning(1, 20, 10, 12, ISO_R.cloth_blue)
  B.stairs(15, 20, 0, 7, 2)
  B.post(-1, 22, 0, 12)
  B.box(-3, 22.5, 7, 4, 0.5, 4, { L: isoOpenings(() => [ISO_R.wood, 4], [{ u: 0, v: 0, w: 4, h: 4, kind: "sign", ramp: ISO_R.cloth_red }]), R: isoMat.solid(ISO_R.wood, 2), T: null })
  B.bush(24, 24, 0, 2.6); B.crate(30, 16, 0)
})

// 20. log cabin with a blue roof among pines
isoBuilding("iso_cabin", { X: 24, Y: 20, w: 72, h: 80 }, (B) => {
  B.pine(-4, -2, 0, 4, 18); B.pine(26, -3, 0, 3.6, 16)
  B.box(0, 0, 0, 24, 20, 12, { L: LOG(), R: LOG(), T: null, Lops: [door(10), win(3, 4), win(17, 4, { box: true })], Rops: [win(8, 4)] })
  B.chimney(25, 6, 0, 30, ISO_R.stone)
  B.gable(0, 0, 12, 24, 20, 12, { axis: "y", roof: ISO_R.blue, wall: isoMat.planks({ ramp: ISO_R.log }), ops: [win(10, 2.5, { w: 4, h: 4 })] })
  B.barrel(4, 23, 0); B.crate(20, 22, 0); B.bush(-2, 18, 0, 2.6)
})

// 21. purple-roofed shop with banners and an awning
isoBuilding("iso_shop_purple", { X: 28, Y: 22, w: 76, h: 84 }, (B) => {
  B.box(0, 0, 0, 28, 22, 18, { L: P({ bay: 9, floors: [9] }), R: P({ bay: 8, floors: [9] }), T: null,
    Lops: [{ u: 2, v: 1, w: 9, h: 6, kind: "shop" }, door(14), win(22, 2), { u: 3, v: 10, w: 3, h: 6, kind: "banner", ramp: ISO_R.cloth_purple },
      win(12, 11), { u: 22, v: 10, w: 3, h: 6, kind: "banner", ramp: ISO_R.cloth_purple }], Rops: [win(4, 11), win(14, 11), win(9, 2)] })
  B.gable(0, 0, 18, 28, 22, 12, { axis: "y", roof: ISO_R.purple, ops: [win(12, 3, { w: 4, h: 4 })] })
  B.awning(1, 22, 9, 11, ISO_R.cloth_purple)
  B.stairs(13, 22, 0, 7, 2); B.bush(25, 25, 0, 2.4); B.bush(-2, 24, 0, 2.4, ISO_R.leaf, ISO_R.cloth_purple)
})

// 22. observatory: round tower, copper dome and a brass telescope
isoBuilding("iso_observatory", { X: 22, Y: 22, w: 66, h: 84 }, (B) => {
  B.cyl(11, 11, 0, 10, 20, isoOpenings(S(), [arch(13, { w: 6, h: 9 }), win(4, 9, { w: 3, h: 5 }), win(23, 9, { w: 3, h: 5 })]))
  B.ringCrenels(11, 11, 20, 10.5)
  B.dome(11, 11, 20, 8.5, ISO_R.copper, { h: 8 })
  const [ax, ay] = B.pj(13, 13, 26), [bx, by] = B.pj(20, 6, 36)
  B.c.line(Math.round(ax), Math.round(ay), Math.round(bx), Math.round(by), ISO_R.gold[2], 4)
  B.c.line(Math.round(ax), Math.round(ay) - 1, Math.round(bx), Math.round(by) - 1, ISO_R.gold[4], 1)
  B.c.rect(Math.round(bx) - 2, Math.round(by) - 2, 4, 4, ISO_R.gold[3]); B.c.px(Math.round(bx), Math.round(by), ISO_R.glass[4])
  B.bush(-1, 20, 0, 3); B.bush(22, 2, 0, 3); B.bush(20, 22, 0, 2.2, ISO_R.leaf, ISO_R.cloth_red)
})

// 23. market house: orange roof, striped stall, crates of produce
isoBuilding("iso_market", { X: 30, Y: 26, w: 80, h: 80 }, (B) => {
  B.box(0, 0, 0, 30, 20, 15, { L: P({ bay: 10 }), R: P({ bay: 9 }), T: null,
    Lops: [{ u: 3, v: 1, w: 12, h: 7, kind: "shop" }, door(20)], Rops: [win(4, 5), win(13, 5)] })
  B.gable(0, 0, 15, 30, 20, 12, { axis: "x", roof: ISO_R.orange, dormers: [11] })
  B.awning(1, 20, 10, 16, ISO_R.cloth_green, { out: 5, drop: 3 })
  B.produce(2, 22, 0, 6); B.produce(9, 22, 0, 6); B.crate(32, 14, 0); B.crate(32, 10, 0)
  B.barrel(26, 24, 0); B.bush(-3, 20, 0, 2.6)
})

// 24. small castle: keep, two round towers with purple cones, gate and flags
isoBuilding("iso_castle", { X: 36, Y: 30, w: 92, h: 104 }, (B) => {
  B.cyl(4, 4, 0, 5, 34, S(), { cap: () => [ISO_R.stone, 2] }); B.cone(4, 4, 34, 6.5, 12, ISO_R.purple); B.flag(4, 4, 46, 7)
  B.box(6, 2, 0, 26, 20, 30, { L: S(), R: S(), T: null, Lops: [win(5, 18, { w: 3, h: 5 }), win(17, 18, { w: 3, h: 5 })], Rops: [win(8, 18, { w: 3, h: 5 })] })
  B.crenels(6, 2, 30, 26, 20)
  B.box(0, 20, 0, 36, 10, 18, { L: S(), R: S(), T: null,
    Lops: [{ u: 14, v: 0, w: 8, h: 11, kind: "arch", ramp: ISO_R.wood }, { u: 5, v: 6, w: 4, h: 8, kind: "banner", ramp: ISO_R.cloth_purple },
      { u: 27, v: 6, w: 4, h: 8, kind: "banner", ramp: ISO_R.cloth_purple }], Rops: [win(4, 8, { w: 3, h: 4 })] })
  B.crenels(0, 20, 18, 36, 10)
  B.cyl(33, 26, 0, 5, 26, S(), { cap: () => [ISO_R.stone, 2] }); B.cone(33, 26, 26, 6.5, 12, ISO_R.purple); B.flag(33, 26, 38, 7)
  B.bush(-3, 30, 0, 2.6); B.bush(12, 33, 0, 2.4, ISO_R.leaf, ISO_R.cloth_purple)
})

const ISO_TOWN = ["cottage_blue", "house_red", "house_teal", "shop_corner", "watchtower", "cottage_thatch", "townhouse_purple",
  "chapel_dome", "hall_blue", "windmill", "house_green", "church", "guildhall", "inn", "tower_round", "cottage_ivy",
  "clockhall", "farmhouse", "shop_teal", "cabin", "shop_purple", "observatory", "market", "castle"].map((n) => "iso_" + n)
sheet("iso_town", ISO_TOWN, { cols: 6, pad: 2 })
