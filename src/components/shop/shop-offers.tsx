import { CrumbsIcon } from "@/components/art/crumbs-icon";
import { chefArt } from "@/lib/profile/chef-art";
import { chefHeight, chefWidth, hatLift, pixelPaths } from "@/lib/profile/chef-pixels";
import type { ShopItem } from "@/lib/quests/board";
import { cosmetics, type CosmeticId } from "@/lib/quests/catalog";

const rarityStyle: Record<ShopItem["rarity"], { art: string; label: string }> = {
  common: { art: "bg-[#f2dfc3] text-[#fff5df]", label: "bg-[#fff4de] text-[#603b2c]" },
  uncommon: { art: "bg-[#a8d9b1] text-[#e6f6d4]", label: "bg-[#e6f6dd] text-[#254f39]" },
  rare: { art: "bg-[#a4cdec] text-[#e0efff]", label: "bg-[#e2f2ff] text-[#254766]" },
  legendary: { art: "bg-[#f8ce73] text-[#fff1b2]", label: "bg-[#fff1b8] text-[#664019]" },
};

const paletteKeys = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";

function WearableSplash({ id }: { id: CosmeticId }) {
  const layer = chefArt.clothes[id];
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

function ItemSplash({ id }: { id: CosmeticId }) {
  const piece = cosmetics[id];
  if (piece.slot !== "background") return <WearableSplash id={id} />;

  return (
    <span
      aria-hidden="true"
      className="relative h-[62%] w-[68%] max-w-40 rounded-md border-[3px] border-border shadow-[3px_4px_0_#44233638]"
      style={{
        backgroundColor: piece.fill,
        backgroundImage: `conic-gradient(${piece.check} 25%, transparent 0 50%, ${piece.check} 0 75%, transparent 0)`,
        backgroundSize: "1.5rem 1.5rem",
      }}
    />
  );
}

export function ShopOffers({
  items,
  balance,
  pending,
  pixelClass,
  onPreview,
  onBuy,
  onWear,
}: {
  items: readonly ShopItem[];
  balance: number;
  pending: boolean;
  pixelClass: string;
  onPreview: (item: ShopItem) => void;
  onBuy: (item: ShopItem) => void;
  onWear: (item: ShopItem) => void;
}) {
  return (
    <ul className="grid grid-cols-2 gap-2.5 sm:gap-4">
      {items.map((item, index) => {
        const label = item.owned ? item.name : `${item.rarity} ${item.slot}, offer ${index + 1}`;
        const style = rarityStyle[item.rarity];
        return (
          <li key={item.id} className="min-w-0">
            <article className="grid overflow-hidden rounded-xl border-[3px] border-border bg-card shadow-[0_3px_var(--border)]">
              <button
                type="button"
                aria-label={`Try on ${label}`}
                aria-haspopup="dialog"
                className={`relative grid h-[clamp(5.5rem,26vw,10rem)] w-full cursor-pointer place-items-center overflow-hidden focus-visible:-outline-offset-4 ${style.art}`}
                onClick={() => onPreview(item)}
              >
                <span className="absolute size-[64%] rotate-45 rounded-sm bg-current opacity-60" aria-hidden="true" />
                <ItemSplash id={item.id} />
              </button>
              <p className={`${pixelClass} border-y-2 border-border py-0.5 text-center text-sm leading-5 tracking-wide uppercase ${style.label}`}>
                {item.rarity}
              </p>
              <button
                type="button"
                aria-label={item.owned ? `Wear ${label}` : `Buy ${label} for ${item.price} Crumbs`}
                className={`${pixelClass} m-1.5 inline-flex min-h-11 items-center justify-center gap-1.5 rounded-md border-2 border-border text-xl leading-none shadow-[0_2px_var(--border)] enabled:cursor-pointer enabled:hover:brightness-105 enabled:active:translate-y-0.5 enabled:active:shadow-none disabled:bg-[#ede0cd] disabled:text-[#6a5752] ${item.owned ? "bg-[#b7e8bb]" : "bg-[#ffd476]"}`}
                disabled={pending || (!item.owned && balance < item.price)}
                onClick={() => item.owned ? onWear(item) : onBuy(item)}
              >
                {item.owned ? "Wear" : <>{item.price} <CrumbsIcon /></>}
              </button>
            </article>
          </li>
        );
      })}
    </ul>
  );
}
