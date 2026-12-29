import Image from "next/image";

type NavigationIcon =
  | "home"
  | "pantry"
  | "recipes"
  | "cooking"
  | "friends"
  | "profile"
  | "help"
  | "settings";

export function NavigationSprite({ name }: { name: NavigationIcon }) {
  return (
    <Image
      src={`/art/nav/${name}.png`}
      alt=""
      width={16}
      height={16}
      loading="eager"
      unoptimized
      className="kitchen-nav-sprite"
    />
  );
}
