import { options, type DrawnChef } from "@/lib/profile/chef";
import { chefHeight, chefPaths, chefWidth, hatLift } from "@/lib/profile/chef-pixels";
import { cosmetics } from "@/lib/quests/catalog";
import styles from "./chef-avatar.module.css";

/** The chef in their saved apron and hat. Tall hats rise slightly above the box. */
export function ChefAvatar({
  chef,
  className = "h-full w-auto",
  mood = "idle",
  frames,
}: {
  chef: DrawnChef;
  className?: string;
  mood?: "idle" | "sweat";
  /** Pictures to play in place of the still chef. See MovingChef. */
  frames?: readonly string[];
}) {
  const { skin, hairColor, hairstyle, expression, eyeColor } = chef;
  const label = `Chef: ${options.skin[skin]} skin, ${options.hairColor[hairColor]} ${options.hairstyle[hairstyle]} hair, ${options.eyeColor[eyeColor]} eyes, ${cosmetics[chef.apron].name}, ${chef.hat ? cosmetics[chef.hat].name : "no hat"}, ${mood === "sweat" ? "sweating" : options.expression[expression]}`;

  return (
    <svg
      viewBox={`0 0 ${chefWidth} ${chefHeight}`}
      role="img"
      aria-label={label}
      shapeRendering="crispEdges"
      overflow="visible"
      className={className}
    >
      {frames
        ? frames.map((frame, i) => (
            <image
              key={i}
              href={frame}
              y={-hatLift}
              width={chefWidth}
              height={chefHeight + hatLift}
              className={styles.frame}
              style={{ animationDelay: `${i * 150}ms` }}
            />
          ))
        : chefPaths(chef, mood).map(({ fill, d }) => <path key={fill} fill={fill} d={d} />)}
    </svg>
  );
}
