// Palette ramps and tiled patterns. Colors reuse the app's own cloth colors
// (src/lib/quests/catalog.ts) so a recolor stays inside the existing look.
export const PALETTES = {
  cream: {
    label: "Cream",
    base: "#fffdf5",
    light: "#ffffff",
    shade: "#e4d3b0",
    accent: "#ffc9a8",
    accentShade: "#d9a47c",
  },
  berry: {
    label: "Berry",
    base: "#ff8b89",
    light: "#ffc0bc",
    shade: "#d64555",
    accent: "#fffdf5",
    accentShade: "#e4d3b0",
  },
  mint: {
    label: "Mint",
    base: "#9be4be",
    light: "#d2f6e3",
    shade: "#3d9a72",
    accent: "#fffdf5",
    accentShade: "#b9dccb",
  },
  sky: {
    label: "Sky",
    base: "#6acaff",
    light: "#b4e6ff",
    shade: "#3a7ca5",
    accent: "#fffdf5",
    accentShade: "#a9cde0",
  },
};

// Tile cells: "0" keeps the base ramp, "1" uses the accent ramp.
export const PATTERNS = {
  plain: { label: "Plain", tile: ["0"] },
  gingham: { label: "Gingham", tile: ["1100", "1100", "0011", "0011"] },
  dots: { label: "Dots", tile: ["0000", "0100", "0000", "0001"] },
  stripes: { label: "Stripes", tile: ["0011"] },
};

export function hexToRgb(hex) {
  if (!/^#[0-9a-f]{6}$/i.test(hex)) throw new Error(`Bad color ${hex}`);
  return [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16));
}

export function patternCell(pattern, x, y, origin = [0, 0]) {
  const rows = pattern.tile;
  const row = rows[(((y - origin[1]) % rows.length) + rows.length) % rows.length];
  return row[(((x - origin[0]) % row.length) + row.length) % row.length] === "1";
}
