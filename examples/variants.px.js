// Same generator, different heroes: only colors and gear change.
include("../lib/rpgchar.px.js")
rpgChar("ember", {                       // red-haired swordswoman, crimson cloak
  back: "sword", weapon: "none",
  colors: { hair: ["#b8452c", "#6e2418", "#e07a4a"], eyes: ["#3d6fb0", "#14203a"],
            cloak: ["#a8343a", "#76232c", "#4a1620"], tunic: ["#d8c9a8", "#9c8b6c"] },
})
rpgChar("frost", {                       // pale-haired mage, blue cloak, no weapon
  back: "none", weapon: "none",
  colors: { hair: ["#c9d3e0", "#7d8aa0", "#f2f6fb"], skin: ["#f3d2bd", "#c99a85"],
            eyes: ["#7a4fb0", "#21153a"], cloak: ["#4a6fa8", "#30497a", "#1d2c4d"],
            tunic: ["#2f3550", "#1d2133"], trim: ["#9fe3ff", "#4aa3c9"] },
})
