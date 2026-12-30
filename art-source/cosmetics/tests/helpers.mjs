import { baseChef, renderFull, renderMarkup } from "../tools/lib/chef.mjs";
import { combos } from "../tools/lib/sheet.mjs";

export { baseChef, combos };

export const paintedChef = (chef) => ({ pixels: renderFull(chef).data, markup: renderMarkup(chef) });
