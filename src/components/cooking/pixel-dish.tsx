import { dishArt } from "@/components/art/dish-art";
import { DishPlaceholder } from "@/components/profile/dish-art";
import { RecipePot } from "@/components/recipes/recipe-art";

export function PixelDish({
  title,
  size = 128,
  caption = true,
}: {
  title: string;
  size?: number;
  caption?: boolean;
}) {
  return (
    <figure className="flex flex-col items-center gap-2">
      <div className="rounded-2xl border-[3px] border-border bg-[#ffe098] p-3 shadow-[0_3px_0_var(--border)]">
        {dishArt(title) ? <DishPlaceholder size={size} title={title} /> : <RecipePot size={size} />}
      </div>
      {caption && (
        <figcaption className="text-sm font-semibold text-muted">
          Pixel dish for {title}
        </figcaption>
      )}
    </figure>
  );
}
