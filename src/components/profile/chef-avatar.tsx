import { options, type Chef } from "@/lib/profile/chef";
import { chefHeight, chefPaths, chefWidth } from "@/lib/profile/chef-pixels";
import { cosmetics } from "@/lib/quests/catalog";

/** The chef in their saved apron and hat. Tall hats rise slightly above the box. */
export function ChefAvatar({
  chef,
  className = "h-full w-auto",
  mood = "idle",
}: {
  chef: Chef;
  className?: string;
  mood?: "idle" | "sweat";
}) {
  const { skin, hairColor, hairstyle, expression, eyeColor } = chef;
  const label = `Chef: ${options.skin[skin]} skin, ${options.hairColor[hairColor]} ${options.hairstyle[hairstyle]} hair, ${options.eyeColor[eyeColor]} eyes, ${cosmetics[chef.apron].name}, ${cosmetics[chef.hat].name}, ${mood === "sweat" ? "sweating" : options.expression[expression]}`;

  return (
    <svg
      viewBox={`0 0 ${chefWidth} ${chefHeight}`}
      role="img"
      aria-label={label}
      shapeRendering="crispEdges"
      overflow="visible"
      className={className}
    >
      {chefPaths(chef, mood).map(({ fill, d }) => (
        <path key={fill} fill={fill} d={d} />
      ))}
    </svg>
  );
}
