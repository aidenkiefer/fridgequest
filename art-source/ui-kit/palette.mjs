// One letter per color, shared by every grid in this folder. "." is clear.
// The colors are the art bible's, plus the interface mint and butter from globals.css.
export const colors = {
  k: "#482835", // plum ink
  W: "#fffdf2", c: "#fff1bf", C: "#e4c590", // cream
  y: "#ffd44f", Y: "#e99a2c", // yellow
  o: "#ff9638", O: "#d4622a", // orange
  p: "#ffc0a8", r: "#ff695b", R: "#bd3648", // berry
  l: "#c5e88a", g: "#7dbe62", G: "#43804a", // green
  m: "#ace7c8", M: "#6cbf9a", // mint
  b: "#8fd0f0", B: "#4a8fbd", // sky
  s: "#d5e3e8", S: "#8fa9b6", // steel
  t: "#e6a457", T: "#b56f3d", n: "#7d4a37", N: "#9a6a50", // toast
  v: "#a866a8", V: "#70407a", // plum
};

/** The base and accent pairs from `rarityStyle` in src/components/shop/item-splash.tsx. */
export const rarity = {
  common: { base: "#f2dfc3", accent: "#fff5df", label: "#fff4de", ink: "#603b2c" },
  uncommon: { base: "#a8d9b1", accent: "#e6f6d4", label: "#e6f6dd", ink: "#254f39" },
  rare: { base: "#a4cdec", accent: "#e0efff", label: "#e2f2ff", ink: "#254766" },
  legendary: { base: "#f8ce73", accent: "#fff1b2", label: "#fff1b8", ink: "#664019" },
  shiny: { base: "#ffab60", accent: "#ffe9c4", label: "#ffd3a1", ink: "#6b2c10" },
};
