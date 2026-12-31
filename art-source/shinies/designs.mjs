// Five shiny palettes for every legendary outfit. Only colors live here: the drawings and
// their movement stay exactly as they are.
//
// `groups` names the colors that belong together, base first. A palette gives a group its new
// base, and the rest of the group follows. Anything a palette leaves out keeps its color.
// The plum outline (#442336) never changes.

const gold = "#f2b632 #c17a22 #ffd44f #ffe48a #fff0a0 #d98a3a #fff1bf #fff6cf #e99a2c";
const cosmos = {
  sky: "#2b2a5e #1b1a40 #5450a0",
  violet: "#5a3cb0 #43298a #a45ad8 #7a3cae #46308a #2e1f60 #8a7ad0 #7a70b8 #b8b4e8",
  pink: "#ff8fd0 #c85aa8",
  blue: "#2f8fc8 #23689a",
  gold,
};

export const outfits = [
  {
    id: "honey-drip", name: "Honey Drip", hat: "honey-drip-sunny-side-beret", apron: "honey-drip-ruffle-cafe-apron",
    groups: {
      honey: "#f2a51f #ffe07a #f2b632 #d07f1c #b8641a #c17a22 #c2701a #ffd44f",
      cloth: "#fffaf0 #d9cdb8 #fffdf2",
      wood: "#a86a34 #a4643a #9c5a18 #e0a458 #7a4428",
      label: "#e2492c #d8412f",
      glass: "#8fd4f0",
    },
    palettes: {
      "Strawberry Jam": { honey: "#e8395c", cloth: "#ffdfe8", wood: "#9c5a3c", label: "#2f9e5b", glass: "#ffb6cf" },
      Lavender: { honey: "#a77cf0", cloth: "#efe8ff", wood: "#6a5688", label: "#5a3cb0", glass: "#c9b8ff" },
      Matcha: { honey: "#8dbb3c", cloth: "#f3f0d2", wood: "#6e4a2c", label: "#3f7a45", glass: "#c4e8a0" },
      "Blue Nectar": { honey: "#2f9fe6", cloth: "#dff2ff", wood: "#3f4a78", label: "#f2b632", glass: "#a8f0f0" },
      "Midnight Honey": { honey: "#ff9d1f", cloth: "#4a4460", wood: "#8c7466", label: "#ff5468", glass: "#6a6a94" },
    },
  },
  {
    id: "midnight-snack", name: "Midnight Snack", hat: "midnight-snack-mushroom-cap", apron: "midnight-snack-overalls",
    groups: { ...cosmos, cloth: "#dfe4ff #a4acdf #e4f8ff", cookie: "#e0a458", straw: "#e2492c #9c2a2a" },
    palettes: {
      "Blood Moon": { sky: "#3a0f24", violet: "#8c1c38", pink: "#ff6a5a", blue: "#c23a52", gold: "#e4d0b8", cloth: "#f0c9c4", cookie: "#a4643a", straw: "#f2b632" },
      Aurora: { sky: "#0f3a48", violet: "#1f8c80", pink: "#9cf5a8", blue: "#38b6d8", gold: "#e2f070", cloth: "#d4f7ea", straw: "#a45ad8" },
      "Cotton Candy": { sky: "#8a9cf0", violet: "#c597f5", pink: "#ffc4e4", blue: "#8fdcf5", gold: "#fff3a0", cloth: "#fff0f8", cookie: "#f0b8a0", straw: "#ff7fb0" },
      "Sunrise Snack": { sky: "#7a2a5e", violet: "#e0565a", pink: "#ffc65a", blue: "#ff8a5a", gold: "#ffe48a", cloth: "#ffe6c8", straw: "#7a45a8" },
      Eclipse: { sky: "#1f1e29", violet: "#4a4858", pink: "#f2b632", blue: "#7a7688", gold: "#ffc93a", cloth: "#c9c6d6", cookie: "#6e4a3c", straw: "#f2b632" },
    },
  },
  {
    id: "koi-pond", name: "Koi Pond", hat: "koi-pond-stockpot-helmet", apron: "koi-pond-market-pocket-apron",
    groups: {
      water: "#3b9ccc #256a96 #a8e6ff #6cbfe0 #e4f8ff",
      koi: "#ff6a2a", koi2: "#ffb03a", belt: "#e2492c",
      stone: "#9aa08c #8c97a6 #ece4cd #c8ccb4 #c9d3dc", handle: "#7d8446",
      lily: "#7dbe62 #3f7a45 #74ad62", lotus: "#ff8fbd",
      lamp: "#ffd44f #f2b632 #fff1bf", wood: "#a4643a #7a4428", trousers: "#2f4474 #212f55",
    },
    palettes: {
      "Sakura Pond": { water: "#ff9fc4", koi: "#e0304e", koi2: "#ff7a9c", belt: "#c2417e", stone: "#c4a8b4", handle: "#a4607c", lotus: "#fff0f6", trousers: "#8c3a68" },
      "Jade Pond": { water: "#3fb48c", koi: "#ffc21f", koi2: "#ff8a2b", belt: "#1f7a60", stone: "#b8c4a4", handle: "#2f6b45", lily: "#c4e06a", lotus: "#fff0c4", trousers: "#1f5048" },
      "Moonlit Pond": { water: "#3a3f96", koi: "#f4f0ff", koi2: "#c9a8ff", belt: "#7a45b8", stone: "#7a7c9c", handle: "#55508c", lily: "#4a9c94", lotus: "#d8b4ff", lamp: "#c4e4ff", trousers: "#2b2a5e" },
      "Sunset Pond": { water: "#f08a4a", koi: "#8c2f7a", koi2: "#fff0d0", belt: "#7a2f6e", stone: "#b89484", handle: "#8c4a3a", lily: "#a8ac4a", lotus: "#ffe07a", trousers: "#5c2850" },
      "Ink Wash": { water: "#5c6474", koi: "#e2302c", koi2: "#33343c", belt: "#c22a2a", stone: "#a8a8ac", handle: "#3f4048", lily: "#8c949c", lotus: "#ff5a5a", lamp: "#f8ecd0", wood: "#4c4a54", trousers: "#262830" },
    },
  },
  {
    id: "lava", name: "Lava", hat: "lava-horned-helmet", apron: "lava-forge-apron",
    groups: {
      rock: "#262431 #17151f #4a4658",
      lava: "#e2492c #ff8a2b #ff9a4a #ffb03a #b8341f #9c2a2a #d8412f #ffe48a #fff0a0",
      band: "#bb4c2b #8a3321",
      horn: "#ffd44f #f2b632 #c17a22",
      leather: "#a4643a #7a4428",
      metal: "#8c97a6 #4c5261 #657080 #373b49 #7d8596 #c9d3dc",
    },
    palettes: {
      "Blue Flame": { lava: "#2f7cf0", band: "#2f4f9c", horn: "#c4e8ff", leather: "#4a5278", rock: "#1c2238" },
      "Toxic Magma": { lava: "#5cc42f", band: "#3f7a3a", horn: "#e4f07a", leather: "#5c5a34", rock: "#232b28" },
      Amethyst: { lava: "#b04af0", band: "#6a34a0", horn: "#f0d4ff", leather: "#5e4274", rock: "#2a1f3c", metal: "#a094b8" },
      Frostforge: { rock: "#a9cce4", lava: "#3fb8e8", band: "#5a86b8", horn: "#f4fbff", leather: "#7f9cc0", metal: "#6c82a8" },
      "White Ash": { rock: "#d9d2cc", lava: "#ff7a2b", band: "#8c8480", horn: "#4a4450", leather: "#a89c94", metal: "#5c5864" },
    },
  },
  {
    id: "pitmaster", name: "Pitmaster", hat: "pitmaster-smoker-hat", apron: "pitmaster-apron",
    groups: {
      leather: "#a4643a #7a4428 #cf9058 #4c2b1b",
      grill: "#262431 #17151f",
      fire: "#e2492c #bb4c2b #9c2a2a #8a3321 #d8412f #e27d4e #ff9a4a #ff8a2b",
      flame: "#f2b632 #ffd44f #ffe48a #c17a22 #fff0a0",
      metal: "#8c97a6 #97a3b8 #d3dbe6 #c9d3dc",
      cream: "#fffdf5 #ece4cd #ffe2c0",
    },
    palettes: {
      "Blue Burner": { leather: "#5a6488", fire: "#2f78e8", flame: "#8fe4ff", grill: "#1f2438", cream: "#e8f4ff" },
      "Green Chile": { leather: "#7a6a3c", fire: "#4fa83a", flame: "#d8e84a", grill: "#26302a", cream: "#f8f6d8" },
      "Carolina Gold": { leather: "#ecdcb4", fire: "#e8a81f", flame: "#ffec6a", grill: "#6a4028", metal: "#c4a878" },
      "Plum Smoke": { leather: "#6e4a78", fire: "#c23f9c", flame: "#ffb4e0", grill: "#2c2038", metal: "#a898bc" },
      "Ash Pit": { leather: "#8a8890", fire: "#e2492c", flame: "#ffd44f", grill: "#dcd8d4", metal: "#4c4c58", cream: "#fff8f0" },
    },
  },
  {
    id: "shark-kraken", name: "Shark Bite and Kraken", hat: "shark-bite-hood", apron: "kraken-overalls",
    groups: {
      shark: "#6f8ea6 #4f6b84 #a3bfd0 #4c5d6e #c3d2dc #8c97a6",
      belly: "#dfe8ec #e8f1f4", gums: "#b5263f", sea: "#2aa7c0 #e4f8ff",
      kraken: "#1f7a7c #14575c #1c5c62 #3a8f88 #134349", foam: "#8ff0e8 #5fc0b0",
      navy: "#2f4474 #212f55", gold: "#f2b632 #c17a22 #fff0a0", glove: "#cc7440", wood: "#a4643a", sucker: "#ffb6d4",
    },
    palettes: {
      Albino: { shark: "#f2e4e8", belly: "#fffafa", gums: "#e0567c", sea: "#f59ab8", kraken: "#f0a4b4", foam: "#ffe0e8", navy: "#a04a6c", glove: "#d98a94", sucker: "#fff4f6" },
      "Tiger Shark": { shark: "#e88a2f", belly: "#fff0d4", gums: "#7a1f3a", sea: "#2f9c94", kraken: "#c2512a", foam: "#ffcc7a", navy: "#4a2a2c", glove: "#5c3a34", sucker: "#ffe4a0" },
      Abyss: { shark: "#34304c", belly: "#a4a0cc", gums: "#e03f9c", sea: "#3fe0e8", kraken: "#4a2f8c", foam: "#5ff0f0", navy: "#1c1b30", gold: "#7ff5e0", glove: "#6a4aa8", wood: "#55507a", sucker: "#5ff0f0" },
      Bubblegum: { shark: "#f07cc0", belly: "#ffe8f6", gums: "#a02a78", sea: "#7ad4f0", kraken: "#8a5ae0", foam: "#ffc0ec", navy: "#d0489c", glove: "#ffb0d8", sucker: "#fff08a" },
      "Emerald Reef": { shark: "#3f9c6c", belly: "#e4f8d8", gums: "#c2402f", sea: "#4a7ae0", kraken: "#8ca82f", foam: "#e0f08a", navy: "#1f5c4a", glove: "#7a5a2f", sucker: "#ffd08a" },
    },
  },
  {
    id: "royal-king", name: "Royal Crown and Ermine", hat: "royal-crown", apron: "ermine-mantle",
    groups: {
      gold: "#f2b632 #c17a22 #d98a3a #ff9a4a #fff0a0", velvet: "#b5263f #7f1a35 #e0606c",
      fur: "#fffaf0 #d9cdb8 #ece4cd #c4b696", ruby: "#e2492c #ffb0a0", emerald: "#5ff0c0", sapphire: "#6acaff",
    },
    palettes: {
      "Sapphire King": { gold: "#b9c6dc", velvet: "#2f52b8", ruby: "#3f8cf0", emerald: "#c4e8ff", sapphire: "#ffffff" },
      "Emerald King": { velvet: "#1f7a4c", ruby: "#4fd88a", emerald: "#fff0a0", sapphire: "#c0ffb0" },
      "Obsidian King": { gold: "#e0483c", velvet: "#2c2836", fur: "#8a8494", ruby: "#ffb03a", emerald: "#ff8a6a", sapphire: "#ffd44f" },
      "Amethyst King": { gold: "#e8a48c", velvet: "#7a3fb0", fur: "#f6ecff", ruby: "#d070f0", emerald: "#ffb4e4", sapphire: "#c4a0ff" },
      "Winter King": { gold: "#7fd0f0", velvet: "#e4f0fa", fur: "#ffffff", ruby: "#2f7cd0", emerald: "#a8f0ff", sapphire: "#4a6ad8" },
    },
  },
  {
    id: "royal-queen", name: "Royal Tiara and Gown", hat: "royal-tiara", apron: "jeweled-court-gown",
    groups: {
      gold: "#f2b632 #c17a22 #d98a3a #a8642a", gown: "#7a45a8 #552c7c", lace: "#fffaf0 #d9cdb8 #fffdf2",
      pink: "#ff8fbd", ruby: "#e2492c", emerald: "#5ff0c0", sapphire: "#6acaff",
    },
    palettes: {
      "Rose Queen": { gold: "#f0a898", gown: "#e0487c", lace: "#fff0f4", pink: "#ffd0dc", sapphire: "#ffb4cc", emerald: "#fff4f8", ruby: "#c2204c" },
      "Ice Queen": { gold: "#c0d4ea", gown: "#5aa8e0", lace: "#f8fdff", pink: "#a8e4ff", sapphire: "#2f6ad0", emerald: "#e0f8ff", ruby: "#4a8ce8" },
      "Forest Queen": { gown: "#2f8a5a", lace: "#f8f6e0", pink: "#c0e07a", sapphire: "#5ff0a0", emerald: "#fff0a0", ruby: "#f08a3a" },
      "Midnight Queen": { gown: "#2f2c44", lace: "#c8c4d8", pink: "#ffd44f", sapphire: "#e0405a", emerald: "#ff8a7a", ruby: "#ffb03a" },
      "Peach Queen": { gold: "#e0784a", gown: "#ffb07a", lace: "#fffaf0", pink: "#ff7a7a", sapphire: "#4fc4b0", emerald: "#ffe48a", ruby: "#e0405a" },
    },
  },
  {
    id: "nebula", name: "Nebula Voyager", hat: "nebula-voyager-helmet", apron: "nebula-voyager-suit",
    groups: { ...cosmos, planet: "#ff9638 #ffc98a", mint: "#5ff0c0 #1d6f68 #d6ffee", metal: "#97a3b8 #d3dbe6" },
    palettes: {
      Supernova: { sky: "#4a1424", violet: "#b0302c", pink: "#ffc23a", blue: "#ff7a2b", gold: "#ffdc84", planet: "#5fd0f0", mint: "#ffe07a" },
      "Green Comet": { sky: "#14302c", violet: "#2a8048", pink: "#c8f55a", blue: "#3fc49c", gold: "#b8c6d6", planet: "#f070c0", mint: "#a8ff6a" },
      "Ice Giant": { sky: "#2f62a8", violet: "#58a4e0", pink: "#c4ecff", blue: "#8fe0f0", gold: "#c4d6ee", planet: "#7a8cf0", mint: "#a4f0ff" },
      "Rose Quasar": { sky: "#6a1f58", violet: "#d0408c", pink: "#ffd4e4", blue: "#f078a8", gold: "#f0b09c", planet: "#a45ad8", mint: "#ffb4d8" },
      "Dark Matter": { sky: "#17161f", violet: "#3a3848", pink: "#8c8aa0", blue: "#5c5a70", gold: "#ff5468", planet: "#c8c8d8", mint: "#ff5468", metal: "#5c5a70" },
    },
  },
  {
    id: "glowing-brew", name: "Glowing Brew", hat: "glowing-brew-flask", apron: "glowing-brew-coat",
    groups: {
      potion: "#7fe04a #c0ff80 #3f9a3a #7fc850 #4fb03a #d8ff9a #f4ffd8 #b9f27a #e8ffc0",
      glass: "#8fd4f0 #4f98c4 #e4f8ff #8fe0f0", gold: "#f2b632 #c17a22 #ffd44f #fff0a0",
      coat: "#46308a #2e1f60", black: "#262431 #17151f", mint: "#5ff0c0", pink: "#ff8fbd", wood: "#a4643a",
    },
    palettes: {
      "Love Potion": { potion: "#ff5fa4", glass: "#ffc8e0", coat: "#8c2456", mint: "#ffd0e4", pink: "#ffe48a" },
      "Frost Elixir": { potion: "#3fb8f0", glass: "#c0e4f4", gold: "#b9c6dc", coat: "#2a4f94", black: "#26304a", mint: "#e4faff", pink: "#a4b4ff" },
      "Dragon’s Blood": { potion: "#f0432f", glass: "#e8c0b4", coat: "#3f3a48", mint: "#ffb03a", pink: "#ff9a4a" },
      "Liquid Gold": { potion: "#ffc02a", glass: "#dcb88c", gold: "#d07a3a", coat: "#1f6a60", black: "#23403c", mint: "#ffe48a", pink: "#ff8a5a" },
      Moonwater: { potion: "#b48cff", glass: "#e4dcff", gold: "#c8cfe0", coat: "#e8e6f4", black: "#6a6488", mint: "#f4c8ff", pink: "#8fd4f0" },
    },
  },
  {
    id: "storm-coil", name: "Plasma Globe and Storm Coil", hat: "plasma-globe-helmet", apron: "storm-coil-suit",
    groups: {
      orb: "#46308a #7a45a8 #2e1f60 #b45fd0", bolt: "#ff9af0 #e4d8ff #ffd0fa", black: "#262431 #17151f",
      copper: "#cc7440 #97502f #f4b27c #a4643a", metal: "#d3dbe6 #97a3b8 #657080", gold: "#f2b632 #c17a22 #ffd44f #fff0a0 #ff9a4a",
      glass: "#8fd4f0 #4f98c4 #e4f8ff", red: "#e2492c", mint: "#5ff0c0",
    },
    palettes: {
      "Tesla Green": { orb: "#1f6a44", bolt: "#a8ff7a", copper: "#8ca04a", glass: "#c4f0a0", mint: "#d8ff6a", red: "#ffd44f" },
      "Red Alert": { orb: "#8c1c30", bolt: "#ffb04a", copper: "#8c8c9c", gold: "#ff7a2b", glass: "#ffc0b0", mint: "#ffd44f" },
      "Cyan Arc": { orb: "#1f5a9c", bolt: "#8ff5ff", copper: "#b4c2d8", gold: "#5fe0e8", black: "#20283c", glass: "#c4f4ff", mint: "#ffffff", red: "#ff7a9c" },
      Goldstorm: { orb: "#a86a1c", bolt: "#fff6b0", copper: "#5c4a78", glass: "#ffe4a0", mint: "#ff8a5a", black: "#3a2a24" },
      "Clean Lab": { orb: "#3f9ca8", bolt: "#c8fff4", black: "#e4eaf0", copper: "#ff8a6a", gold: "#ffb03a", metal: "#8c9cb4", glass: "#b4f0d8", mint: "#2f9c94" },
    },
  },
  {
    id: "pharaoh", name: "Golden Pharaoh", hat: "golden-pharaohs-nemes", apron: "golden-pharaohs-regalia",
    groups: {
      gold: "#f2b632 #c17a22 #fff0a0", stripe: "#2f5aa0 #213f78 #4a8fbd", linen: "#fefcf1 #e4d3b0",
      red: "#e2492c #d8412f", turquoise: "#5ff0c0",
    },
    palettes: {
      "Black Pharaoh": { stripe: "#2c2836", linen: "#4a4458", red: "#b5263f", turquoise: "#ff5468" },
      "Rose Pharaoh": { gold: "#f0b09c", stripe: "#b83a6c", linen: "#fff0f0", red: "#7a2f5c", turquoise: "#ffe0ec" },
      "Jade Pharaoh": { stripe: "#1f8060", linen: "#f0f8e4", red: "#e08a2f", turquoise: "#c4ff9c" },
      "Silver Pharaoh": { gold: "#c4cee0", stripe: "#5a48a8", linen: "#f4f6ff", red: "#8a6ad8", turquoise: "#c4a8ff" },
      "Desert Pharaoh": { gold: "#e8d09a", stripe: "#c2542f", linen: "#fff4dc", red: "#2f8c94", turquoise: "#3fc4c4" },
    },
  },
  {
    id: "commander", name: "Commander in Chef", hat: "commander-in-chefs-top-hat", apron: "commander-in-chefs-suit",
    groups: {
      navy: "#2f4474 #212f55 #4a86d8 #4f8fe0", red: "#d8412f #9c2a2a #e2492c #ff8a2b #e2472b",
      white: "#fefcf1 #e4d3b0 #fffdf2", gold: "#f2b632 #c17a22 #ffd44f #fff0a0",
    },
    palettes: {
      Evergreen: { navy: "#1f5c40", red: "#4f9c4a", white: "#fff6dc" },
      Blackout: { navy: "#2a2834", red: "#4a4858", white: "#d8d4dc" },
      "Royal Purple": { navy: "#4a2a7c", red: "#a45ad8", white: "#f6f0ff", gold: "#c8d0e0" },
      "Rosé": { navy: "#8c2f58", red: "#f07a9c", white: "#fff4f4", gold: "#f0b09c" },
      Creamsicle: { navy: "#c25a24", red: "#ff9a3a", white: "#fffaf0", gold: "#5fc4c0" },
    },
  },
  {
    id: "temple", name: "Temple Guardian", hat: "temple-guardians-mask", apron: "temple-guardians-armor",
    groups: {
      stone: "#9aa08c #6d7465 #c8ccb4", moss: "#5c9a4a #3f7038", gold: "#f2b632 #c17a22 #fff0a0 #ffe48a",
      cloth: "#3f7a45 #2a5636", crystal: "#7fe04a #a4d47c #e8ffc0 #d8ff7a #e8ffd0",
      plume: "#e2492c #9c2a2a", plume2: "#1f7a7c #14575c", teeth: "#ece4cd", gem: "#5ff0c0 #d6ffee #d8fff0", wood: "#7a4428 #a4643a",
    },
    palettes: {
      "Obsidian Idol": { stone: "#474354", moss: "#e2502c", cloth: "#8c2a2a", crystal: "#ff8a2b", plume: "#ff5a2b", plume2: "#ffb03a", gem: "#ff7a4a", teeth: "#d8d0c8" },
      "Jade Idol": { stone: "#5cb890", moss: "#2f8068", cloth: "#1f6a5c", crystal: "#c0ffe0", plume: "#f8f4e0", plume2: "#ffd44f", gem: "#ff8fbd" },
      "Marble Idol": { stone: "#d2ccc8", moss: "#e08aa4", cloth: "#c2527c", crystal: "#ffb4d0", plume: "#e0608c", plume2: "#ffc4d4", gem: "#ff8fbd", teeth: "#fffaf4", wood: "#a4786c" },
      "Sandstone Idol": { stone: "#e0a868", moss: "#c2683a", gold: "#3fb8b4", cloth: "#2f6a8c", crystal: "#6ae4f0", plume: "#2f8cc0", plume2: "#f4e4b8", gem: "#ffe07a", teeth: "#fff4dc" },
      "Moonstone Idol": { stone: "#8a90c4", moss: "#7a4fc0", gold: "#d0d8ea", cloth: "#4a2f8c", crystal: "#d0a0ff", plume: "#b45fe0", plume2: "#5a8ce8", gem: "#a4f0ff", wood: "#5a4a7a" },
    },
  },
  {
    id: "starry-wizard", name: "Starry Wizard", hat: "starry-wizards-hat", apron: "starry-wizards-robe",
    groups: { ...cosmos, violet: cosmos.violet.replace(" #46308a", ""), robe: "#46308a", wood: "#7a4428 #a4643a", cream: "#fff6da #fffdf2" },
    palettes: {
      "Ember Wizard": { sky: "#5c1a24", violet: "#c2402c", pink: "#ffcc4a", blue: "#ff8a3a", robe: "#8c2a28", gold: "#ffd87a" },
      "Emerald Wizard": { sky: "#17483c", violet: "#2f9460", pink: "#c4f08a", blue: "#4fc4b4", robe: "#236a4c" },
      "Frost Wizard": { sky: "#4a86c8", violet: "#84c0f0", pink: "#f0faff", blue: "#b4ecf8", robe: "#a8d0f0", gold: "#c4d4ea", wood: "#6a7ca8" },
      "White Wizard": { sky: "#e8e4ee", violet: "#c4b8dc", pink: "#ffe4a4", blue: "#a8c8e8", robe: "#d8d0e8", wood: "#a87a4c" },
      "Rose Wizard": { sky: "#7c2454", violet: "#d8589c", pink: "#ffe0ec", blue: "#ffa4b8", robe: "#a83a78", gold: "#f4c0a0" },
    },
  },
  {
    id: "corrupted-wizard", name: "Corrupted Wizard", hat: "corrupted-wizards-hat", apron: "corrupted-wizards-robe",
    groups: {
      black: "#262431 #17151f #4a4658", toxic: "#7fe04a #b8ff70 #e8ffc0",
      robe: "#7a45a8 #552c7c", rune: "#d870ff #d18cf0",
    },
    palettes: {
      "Blood Pact": { toxic: "#f0304a", robe: "#7a1a30", rune: "#ffb0a0" },
      Soulfire: { black: "#1c2638", toxic: "#4fe4f5", robe: "#2a5c98", rune: "#c4f8ff" },
      Hellfire: { black: "#30201f", toxic: "#ff8a1f", robe: "#a8341f", rune: "#ffe07a" },
      Redeemed: { black: "#ece8f0", toxic: "#f2b632", robe: "#8fb8e8", rune: "#fff6cf" },
      "Rose Hex": { black: "#3a1f38", toxic: "#ff7ac4", robe: "#c24a90", rune: "#ffe0f4" },
    },
  },
  {
    id: "midnight-reaper", name: "Midnight Reaper", hat: "midnight-reapers-hood", apron: "midnight-reapers-robe",
    groups: {
      robe: "#46308a #2e1f60 #7a62c4", void: "#262431 #17151f", glow: "#5ff0c0 #23a88a #1c4246 #154f50",
      bone: "#fffdf2 #ecdcb4 #ece4cd #b3a07a", blade: "#d3dbe6 #657080 #8c97a6", wood: "#a4643a", gold: "#f2b632 #ffe48a",
    },
    palettes: {
      "Crimson Reaper": { robe: "#8c1c30", glow: "#ffb03a", blade: "#e0c8c4", wood: "#4c3a44" },
      "White Reaper": { robe: "#d8d2e2", glow: "#ff4a5c", blade: "#a8b0c4", wood: "#8c8894" },
      "Harvest Reaper": { robe: "#c2702a", glow: "#a8f05a", void: "#2c201c", blade: "#f0d890", wood: "#5c3a24" },
      "Spring Reaper": { robe: "#f088b4", glow: "#fff08a", void: "#5c2448", blade: "#ffe0ec", wood: "#7a9c4a", gold: "#8fd48a" },
      "Deep Reaper": { robe: "#1f6a78", glow: "#8fb0ff", void: "#14222e", blade: "#a8f0e4", wood: "#5c6a7a" },
    },
  },
  {
    id: "vampire", name: "Vampire Count", hat: "vampire-counts-collar", apron: "vampire-counts-cape",
    groups: {
      black: "#262431 #17151f #4a4658", blood: "#b5263f #d8412f", gold: "#f2b632 #c17a22 #d98a3a #fff0a0", shirt: "#fffaf0",
    },
    palettes: {
      "Sapphire Count": { blood: "#2f5fd0", gold: "#c0cce0", black: "#1f2438" },
      "Absinthe Count": { blood: "#5cb03a", black: "#23302a" },
      "Ghost Count": { black: "#e0dce8", blood: "#a8b4d8", gold: "#8c94b0" },
      "Violet Count": { blood: "#a048d8", black: "#2a1f38", gold: "#f0b4a4" },
      "Crimson Count": { black: "#8c1c30", blood: "#2c2836", gold: "#f4d48a" },
    },
  },
  {
    id: "sandcastle", name: "Sandcastle and Tidemark", hat: "sandcastle-crown", apron: "tidemark-armor",
    groups: {
      sand: "#ecc987 #c4955a #fff6da #a87a45 #e4bd80", water: "#6acaff #8fd4f0 #3a7ca5", shell: "#ff8fbd #d0588e",
      red: "#e2492c #9c2a2a #ff9a4a", gold: "#f2b632 #c17a22 #ffd44f #fff0a0", mint: "#5ff0c0",
    },
    palettes: {
      "Black Sand": { sand: "#55505f", water: "#3fc4d0", shell: "#ff7a5a", red: "#f0a02f", gold: "#e8e4ec" },
      "Pink Sand": { sand: "#ffb8c0", water: "#7ae0d4", shell: "#f0607c", red: "#a04a9c", gold: "#ffcf6a" },
      "Moonlit Sand": { sand: "#94a4dc", water: "#4a5cc0", shell: "#d4b4ff", red: "#6a4ab8", gold: "#d8e0f0" },
      "Glass Sand": { sand: "#9ce0c4", water: "#4aa8e0", shell: "#fff4b8", red: "#2f8c78", gold: "#f4fff4", mint: "#ff8fbd" },
      "Red Sand": { sand: "#d8794a", water: "#ffcf7a", shell: "#4fb8b0", red: "#7a2f4c", gold: "#fff0c4" },
    },
  },
  {
    id: "endless-summer", name: "Endless Wave and Summer", hat: "endless-wave-crown", apron: "endless-summer-wetsuit",
    groups: {
      water: "#2aa7c0 #8fd4f0 #1b6a8e #4fc4cc #8ff0e8 #cfeef4", sun: "#f2b632 #ffd44f #fff0a0 #c17a22", orange: "#ff8a2b #cc5a24",
      suit: "#2f4474 #212f55", pink: "#ff5f8a #ff8fbd #c8405a", purple: "#7a45a8 #a866c8", coconut: "#b56f3d #7d4a37", red: "#e2492c",
    },
    palettes: {
      "Sunset Swell": { water: "#f0705a", sun: "#ffe07a", orange: "#ffb04a", suit: "#6a2458", pink: "#ff8a6a", purple: "#c2407c" },
      "Night Glow": { water: "#2f3f9c", sun: "#b8c8f8", orange: "#8a7af0", suit: "#1f1c3c", pink: "#4fe8e0", purple: "#3f8ce0", red: "#5ff0c0" },
      "Emerald Tide": { water: "#2fa86c", sun: "#ffe45a", orange: "#c4dc3a", suit: "#1f4a3c", pink: "#6ad08a", purple: "#1f8074", red: "#ff8a5a" },
      "Pink Lagoon": { water: "#f07cb0", sun: "#ffe8a0", orange: "#ffb48a", suit: "#a83a78", pink: "#fff0f4", purple: "#ffa0c8", red: "#e0304e" },
      "Storm Surge": { water: "#6a7c94", sun: "#f4f060", orange: "#a8b4c8", suit: "#262c38", pink: "#dce4f0", purple: "#4a566c", red: "#f4f060" },
    },
  },
  {
    id: "coral-throne", name: "Coral Throne", hat: "coral-throne-crown", apron: "coral-throne-regalia",
    groups: {
      coral: "#ff695b #ff8b89 #bd3648 #d64555", mint: "#5ff0c0 #23a88a #c8fff0", scales: "#4a8fbd #2f5f8c #1d6f88 #154f68",
      pink: "#ff8fbd", gold: "#f2b632 #c17a22 #fff0a0", red: "#e2492c",
    },
    palettes: {
      "Pearl Reef": { coral: "#f4e6e0", mint: "#ffc4d4", scales: "#c898b8", pink: "#fff0f4", gold: "#e8b0a0" },
      "Violet Reef": { coral: "#a45ae8", mint: "#ff9ad8", scales: "#5a48b8", pink: "#e0c4ff", gold: "#d0d8ea" },
      "Golden Reef": { coral: "#ffb52a", mint: "#fff0a0", scales: "#b8542f", pink: "#ffd08a", gold: "#d8752f" },
      "Abyssal Reef": { coral: "#3a4a8c", mint: "#4ff0ff", scales: "#2f3870", pink: "#6a7ae0", gold: "#8ff0d8" },
      "Kelp Reef": { coral: "#5cb04a", mint: "#ffe07a", scales: "#2f6a54", pink: "#c0e08a" },
    },
  },
  {
    id: "rooster", name: "Golden Rooster", hat: "golden-rooster-crest", apron: "sunrise-rooster-coat",
    groups: {
      plume: "#f2b632 #c17a22 #ffd44f #b8641a #ffe9a0 #ffd070 #8a4418 #fff0a0", comb: "#e2492c #9c2a2a #ff9a4a",
      beak: "#ff9638 #d4622a", tail: "#1f7a7c #14575c", cream: "#fffaf0 #d9cdb8",
    },
    palettes: {
      "Silver Rooster": { plume: "#c4cddc", beak: "#ffb03a", tail: "#4a5a8c", comb: "#e0304e" },
      "Midnight Rooster": { plume: "#4a4470", beak: "#f2b632", comb: "#a848e0", tail: "#2fc4b0", cream: "#dcd8f0" },
      Peacock: { plume: "#2a9c94", beak: "#f2b632", comb: "#3a5ad8", tail: "#8a3fc0", cream: "#e4fff0" },
      Flamingo: { plume: "#ff94b4", beak: "#5c4058", comb: "#e0407c", tail: "#ff6a5a", cream: "#fff4f4" },
      Phoenix: { plume: "#e8502a", beak: "#ffd44f", comb: "#ffc02a", tail: "#7a1f4c", cream: "#ffecc4" },
    },
  },
  {
    id: "candy-castle", name: "Candy Castle", hat: "candy-castle-crown", apron: "candy-castle-regalia",
    groups: {
      pink: "#ff8fbd #d0588e #ecc8d6 #ffb6d4", cream: "#fffaf0 #fffdf5 #fefcf1 #e4d3b0 #d9cdb8", mint: "#9be4be #3d9a72",
      stripe: "#ff5468", cone: "#e0a458 #c17f3c", gold: "#f2b632 #ffd44f", heart: "#e2492c #d8412f #9c2a2a",
    },
    palettes: {
      "Blue Raspberry": { pink: "#5ab4ff", mint: "#c4a8ff", stripe: "#2f6ae0", cone: "#7a8ce0", heart: "#2f5fd0", cream: "#f4faff" },
      "Mint Chip": { pink: "#7ad8b0", mint: "#8c5c44", stripe: "#2f9c74", cone: "#6e4634", heart: "#5c3828" },
      "Grape Soda": { pink: "#b07af0", mint: "#ffc4f0", stripe: "#7a3cc8", cone: "#8a5ab0", heart: "#d0408f", cream: "#faf4ff" },
      "Lemon Drop": { pink: "#ffe05a", mint: "#ffb87a", stripe: "#f0a02f", cone: "#e08a4a", heart: "#f0702f", gold: "#8fd06a" },
      Licorice: { pink: "#e03a4c", cream: "#4a4454", mint: "#2c2834", stripe: "#ff3a4c", cone: "#6a6274", heart: "#ff5468", gold: "#dcd8e0" },
    },
  },
  {
    id: "chocolate-fountain", name: "Chocolate Fountain", hat: "chocolate-fountain-hat", apron: "chocolatiers-coat",
    groups: {
      gold: "#f2b632 #c17a22 #ffd44f #ffe07a #d08a24", chocolate: "#7d4a2c #5c3420 #3d2016 #2c160f #d69a68",
      coat: "#b56f3d #7d4a37 #a4643a #a8641a #e6a457", berry: "#e2492c #9c2a2a #c8405a #ff9a4a", leaf: "#7dbe62",
      cream: "#fffaf0 #fff6cf", pink: "#ff8fbd #ff8fc0 #ffd0e4",
    },
    palettes: {
      "White Chocolate": { gold: "#cf8f58", chocolate: "#e8cfa4", coat: "#f2dfbe", berry: "#e0486c" },
      "Ruby Chocolate": { gold: "#f4c8b0", chocolate: "#c2486c", coat: "#e888a4", berry: "#8c1f48", pink: "#fff0f4" },
      "Mint Chocolate": { gold: "#8fe0bc", chocolate: "#4a2c22", coat: "#5a3a2e", berry: "#2f9c78", leaf: "#c4f0a0", pink: "#d8fff0" },
      "Dark Chocolate": { gold: "#c8cfdc", chocolate: "#2c2026", coat: "#4a3a44", berry: "#c22a4a", leaf: "#6a9c7a" },
      "Blueberry Truffle": { gold: "#a8b8f0", chocolate: "#3a3578", coat: "#6a68c0", berry: "#3a5ae0", leaf: "#8fd4a8", pink: "#d4c4ff" },
    },
  },
];
