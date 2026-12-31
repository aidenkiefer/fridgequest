// The hats and aprons from the first batches. The costume sets are in sets/, and boxes.mjs
// joins them all.
import { NAMED_DESIGNS, VARIATION_DESIGNS } from "./classics.mjs";
import { GEAR_DESIGNS } from "./gear.mjs";
import { SHAPE_DESIGNS } from "./shapes.mjs";
import { SUMMER_DESIGNS } from "./summer.mjs";

export const PIECES = [...VARIATION_DESIGNS, ...NAMED_DESIGNS, ...GEAR_DESIGNS, ...SHAPE_DESIGNS, ...SUMMER_DESIGNS];

// The shape name the shop uses to keep a week varied (cosmetics.shape in the database).
// Pieces that look the same from a distance share one.
const LOOKALIKES = {
  "stitch-pocket-apron": "pocket-apron", "market-pocket-apron": "pocket-apron",
  "classic-apron": "bib-apron", "novelty-apron": "bib-apron", "badge-overalls": "kitchen-overalls",
};
export const shopShape = ({ shape }) => LOOKALIKES[shape] ?? shape;
