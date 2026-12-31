import { shinyArt } from "../profile/shiny-art.ts";
import { wearables } from "./wearables.ts";

type WearableId = keyof typeof wearables;

/** One Shiny version of a Legendary. `swap` lists the colors that change, as "from>to". */
export type ShinyColor = { color: string; name: string; swap: string };
export type ShinyId = `${string}-shiny-${string}`;
export type Shiny = {
  slot: "apron" | "hat";
  name: string;
  starter: false;
  rarity: "shiny";
  shinyOf: WearableId;
  /** The color's own name, such as "Strawberry Jam". */
  color: string;
  swap: string;
};

/** A Shiny is a piece of its own, drawn as its Legendary with some colors swapped. */
export function makeShinies(art: Readonly<Record<string, readonly ShinyColor[]>>): Record<ShinyId, Shiny> {
  return Object.fromEntries(
    Object.entries(art).flatMap(([id, colors]) => {
      const shinyOf = id as WearableId;
      const { slot, name } = wearables[shinyOf];
      return colors.map(({ color, name: colorName, swap }): [ShinyId, Shiny] => [
        `${id}-shiny-${color}`,
        { slot, name: `${name} (${colorName})`, starter: false, rarity: "shiny", shinyOf, color: colorName, swap },
      ]);
    }),
  );
}

export const shinies = makeShinies(shinyArt);
const shinyIds = Object.keys(shinies) as ShinyId[];

/** The Shinies a Legendary can become, in the order the picker shows them. */
export const shiniesOf = (id: string) => shinyIds.filter((one) => shinies[one].shinyOf === id);

export const isShiny = (id: string): id is ShinyId => Object.hasOwn(shinies, id);
