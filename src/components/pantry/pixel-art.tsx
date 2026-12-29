import { ingredientSpriteKey, ingredientSprites } from "@/components/art/ingredient-sprites";
import { SpritePaths } from "@/components/art/sprite-paths";

// Sprite grids live in src/components/art. Provenance: docs/art-provenance.md.
export function IngredientIcon({ id }: { id?: string }) {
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
  return (
    <svg
      width="216"
      height="136"
      viewBox="0 0 54 34"
      fill="var(--foreground)"
      shapeRendering="crispEdges"
      aria-hidden
      className={className}
    >
      <path
        fill="#ffbc3b"
        d="M8 12h1v2h2v1H9v2H8v-2H6v-1h2zM43 4h1v2h2v1h-2v2h-1V7h-2V6h2zM15 4h1v1h-1zm30 14h2v2h-2z"
      />
      <path d="M14 7h8v1h3v2h2V7h2V5h3V4h7v6h-2v2h-3v1h-5v5h-4v-3h-5v-1h-3v-2h-2v-2h-1z" />
      <path
        fill="#5db78a"
        d="M16 8h6v1h2v2h2v3h-5v-1h-3v-2h-2zm12 0h2V6h3V5h5v4h-2v2h-3v1h-5z"
      />
      <path fill="#b3e58b" d="M16 8h6v1h2v1h-6V9h-2zm14-2h3V5h5v1h-3v1h-3v1h-2z" />
      {/* The fallback crate without its produce: rows 6 down, resting on the shelf. */}
      <g transform="translate(11 12) scale(2)">
        <SpritePaths sprite={ingredientSprites.unknown.slice(6)} />
      </g>
      <path d="M4 30h46v2H4z" />
      <path fill="#bf7745" d="M5 31h44v1H5z" />
    </svg>
  );
}
