import { ingredientSpriteKey, ingredientSprites } from "@/components/art/ingredient-sprites";
import { PixelImage } from "@/components/art/pixel-image";
import { SpritePaths } from "@/components/art/sprite-paths";

/** Catalog icons drawn as PNGs instead of sprite grids. */
const pngIcons = new Set(["cheddar", "spinach", "tofu"]);

// Sprite grids live in src/components/art. Provenance: docs/art-provenance.md.
export function IngredientIcon({ id }: { id?: string }) {
  if (id && pngIcons.has(id)) {
    return <PixelImage src={`/art/ingredients/${id}.png`} width={48} />;
  }
  const key = ingredientSpriteKey(id);
  return (
    <svg
      width="48"
      height="48"
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      // A flex parent must not squeeze the icon below its whole-number 3x scale.
      className="shrink-0"
      data-sprite={key}
      aria-hidden
    >
      <SpritePaths sprite={ingredientSprites[key]} />
    </svg>
  );
}

export function EmptyShelf({ className }: { className?: string }) {
  return <PixelImage src="/art/scenes/empty-shelf.png" width={216} height={136} className={className} />;
}
