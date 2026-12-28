import { spritePaths, type Sprite } from "./pixel-grid";

export function SpritePaths({ sprite }: { sprite: Sprite }) {
  return spritePaths(sprite).map(({ fill, d }) => <path key={fill} fill={fill} d={d} />);
}
