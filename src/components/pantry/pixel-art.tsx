import { dishArt } from "@/components/art/dish-art";
import { formatLook, ingredientArt } from "@/components/art/ingredient-families";
import { PixelImage } from "@/components/art/pixel-image";
import { SpritePaths } from "@/components/art/sprite-paths";
import type { PantryKind } from "./inventory";

/** Catalog icons drawn as PNGs instead of sprite grids. */
const pngIcons = new Set(["cheddar", "spinach", "tofu"]);

// Sprite grids live in src/components/art. Provenance: docs/art-provenance.md.
/**
 * `name` lets a custom item or an undrawn id show a likely container, and `look`
 * is the picture a cook chose. Keep `size` a multiple of 16.
 */
export function IngredientIcon({
  id,
  name,
  look,
  size = 48,
}: {
  id?: string;
  name?: string;
  look?: string | null;
  size?: number;
}) {
  if (id && pngIcons.has(id)) {
    return <PixelImage src={`/art/ingredients/${id}.png`} width={48} />;
  }
  const { key, sprite } = ingredientArt(id, name, look);
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      // A flex parent must not squeeze the icon below its whole-number scale.
      className="shrink-0"
      data-sprite={key}
      aria-hidden
    >
      <SpritePaths sprite={sprite} />
    </svg>
  );
}

/**
 * A leftover or ready meal without a catalog ingredient: the picture the cook
 * chose, or its container in the color of the dish it is named after.
 */
export function MealIcon({
  kind,
  name,
  look,
  size = 48,
}: {
  kind: Extract<PantryKind, "leftover" | "ready_meal">;
  name: string;
  look?: string | null;
  size?: number;
}) {
  if (look) return <IngredientIcon name={name} look={look} size={size} />;
  const fill = dishArt(name)?.fill;
  const leftover = kind === "leftover";
  if (!fill) {
    return <PixelImage src={`/art/ingredients/${leftover ? "leftovers" : "ready-meal"}.png`} width={size} />;
  }
  return (
    <IngredientIcon look={formatLook([leftover ? "tub" : "tray", fill, "plain", "lime"])} size={size} />
  );
}

export function EmptyShelf({ className }: { className?: string }) {
  return <PixelImage src="/art/scenes/empty-shelf.png" width={216} height={136} className={className} />;
}
