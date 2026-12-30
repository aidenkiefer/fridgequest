// Shared constants for the cosmetic pilot. The canvas is the chef's own viewBox.
export const WIDTH = 40;
export const HEIGHT = 44;
export const TEMPLATE = "chef-40x44-v1";

// Layer roles inside one part (front, or rear for hats that sit behind hair).
export const REQUIRED_ROLES = ["outline", "cloth"];
export const OPTIONAL_ROLES = ["light", "shade", "details"];
export const PARTS = ["front", "rear"];

// Where each slot must sit, as inclusive [min, max] ranges. Numbers come from the
// current renderer: apron bib starts at y=30 and ends at the leg tops, hats are
// centred on x=20 with their lower edge between y=13 (toque 14, bandana 15, baker 17).
export const SLOT_ANCHORS = {
  apron: { centerX: [20, 20], topY: [30, 30], hemY: [38, 40] },
  hat: { centerX: [20, 20], browY: [13, 17] },
};

export const REQUIRED_TEXT = {
  source: ["kind", "label"],
  provenance: ["origin", "author", "status"],
};
