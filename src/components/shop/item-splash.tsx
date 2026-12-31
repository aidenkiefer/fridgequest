import { chefHeight, chefWidth, garmentArt, hatLift, pixelPaths } from "@/lib/profile/chef-pixels";
import { cosmetics, type CosmeticId } from "@/lib/quests/catalog";
import { kitchenWall } from "@/lib/quests/kitchen-wall";
import type { Rarity } from "@/lib/quests/loot-box";
import { isShiny } from "@/lib/quests/shinies";
import shiny from "./shiny.module.css";

// 128x96 art, centered. Set --plate to a larger whole multiple where the box is wider than that.
const plate = "bg-center bg-[length:var(--plate,128px_96px)] [image-rendering:pixelated]";

/** Each rarity keeps its colors and backdrop wherever a piece is shown. */
export const rarityStyle: Record<Rarity, { art: string; label: string }> = {
  common: { art: `bg-[#f2dfc3] bg-[url(/art/ui-kit/item-splash/item-splash-common.png)] ${plate}`, label: "bg-[#fff4de] text-[#603b2c]" },
  uncommon: { art: `bg-[#a8d9b1] bg-[url(/art/ui-kit/item-splash/item-splash-uncommon.png)] ${plate}`, label: "bg-[#e6f6dd] text-[#254f39]" },
  rare: { art: `bg-[#a4cdec] bg-[url(/art/ui-kit/item-splash/item-splash-rare.png)] ${plate}`, label: "bg-[#e2f2ff] text-[#254766]" },
  legendary: { art: `bg-[#f8ce73] bg-[url(/art/ui-kit/item-splash/item-splash-legendary.png)] ${plate}`, label: "bg-[#fff1b8] text-[#664019]" },
  // The module adds the orange frame, its glow and the label's sparkle.
  shiny: { art: `${shiny.tile} bg-[#ffab60] bg-[url(/art/ui-kit/item-splash/item-splash-shiny.png)] ${plate}`, label: shiny.label },
};

const paletteKeys = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";

function WearableSplash({ id }: { id: CosmeticId }) {
  const layer = garmentArt(id);
  if (!layer) return null;

  // Crop the catalog's registered layer to the garment for the standalone splash.
  const colors = layer.colors.split(" ");
  const pixels: (string | undefined)[] = new Array(chefWidth * (chefHeight + hatLift));
  let left = chefWidth;
  let right = 0;
  let top = chefHeight;
  let bottom = 0;

  for (const [y, row] of layer.rows.split("/").entries()) {
    let x = 0;
    for (const [, count, key] of row.matchAll(/(\d*)(\D)/g)) {
      const end = x + Number(count || 1);
      if (key !== ".") {
        pixels.fill(colors[paletteKeys.indexOf(key)], (y + hatLift) * chefWidth + x, (y + hatLift) * chefWidth + end);
        left = Math.min(left, x);
        right = Math.max(right, end);
        top = Math.min(top, y);
        bottom = Math.max(bottom, y + 1);
      }
      x = end;
    }
  }

  if (right <= left || bottom <= top) return null;
  return (
    <svg
      aria-hidden="true"
      className="relative h-[78%] w-[76%] max-w-52 drop-shadow-[0_4px_0_#44233628]"
      viewBox={`${left} ${top} ${right - left} ${bottom - top}`}
      shapeRendering="crispEdges"
    >
      {pixelPaths(pixels).map(({ fill, d }) => <path key={fill} fill={fill} d={d} />)}
    </svg>
  );
}

/** One cosmetic on its own, without a chef. */
export function ItemSplash({ id }: { id: CosmeticId }) {
  const piece = cosmetics[id];
  if (piece.slot !== "background") return <><WearableSplash id={id} />{isShiny(id) && <span aria-hidden="true" className={shiny.mark} />}</>;

  return (
    <span
      aria-hidden="true"
      className="relative h-[62%] w-[68%] max-w-40 rounded-md border-[3px] border-border shadow-[3px_4px_0_#44233638]"
      style={kitchenWall(id)}
    />
  );
}
