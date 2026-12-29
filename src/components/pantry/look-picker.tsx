import { dishArt } from "@/components/art/dish-art";
import {
  formatLook,
  guessLook,
  type Look,
} from "@/components/art/ingredient-families";
import { palette } from "@/components/art/pixel-grid";
import type { SpriteTemplate } from "@/components/art/sprite-templates";
import { ramps, type Pattern, type RampName } from "@/components/art/sprite-tint";
import { IngredientIcon } from "./pixel-art";
import styles from "./pantry.module.css";

/** Label and starting color for each shape, in the order shown. */
const shapes: Record<SpriteTemplate, readonly [label: string, fill: RampName]> = {
  jar: ["Jar", "tan"],
  bottle: ["Bottle", "brown"],
  can: ["Can", "red"],
  bag: ["Bag", "tan"],
  carton: ["Carton", "sky"],
  bowl: ["Bowl", "red"],
  tub: ["Food container", "orange"],
  tray: ["Meal tray", "cream"],
  loaf: ["Bread", "cream"],
  cheese: ["Cheese", "yellow"],
  block: ["Block", "yellow"],
  meat: ["Meat", "tan"],
  round: ["Round fruit or vegetable", "red"],
  citrus: ["Citrus", "yellow"],
  pepper: ["Pepper", "green"],
  root: ["Root vegetable", "orange"],
  bulb: ["Bulb", "tan"],
  tuber: ["Potato", "tan"],
  greens: ["Greens", "green"],
};

/** The ramps that stay easy to tell apart as swatches. */
const colors = {
  white: "White",
  cream: "Cream",
  yellow: "Yellow",
  gold: "Gold",
  orange: "Orange",
  red: "Red",
  crimson: "Dark red",
  pink: "Pink",
  plum: "Purple",
  sky: "Blue",
  lime: "Light green",
  green: "Green",
  deep: "Dark green",
  tan: "Tan",
  brown: "Brown",
  cocoa: "Dark brown",
} as const satisfies Partial<Record<RampName, string>>;

const patterns: Record<Pattern, string> = {
  plain: "Plain",
  flecks: "Speckled",
  bands: "Striped",
};

const entries = <K extends string, V>(record: Record<K, V>) => Object.entries(record) as [K, V][];

/** A can is mostly label, so its label takes the chosen color too. Tubs keep a green lid. */
function makeLook(shape: SpriteTemplate, fill: RampName, pattern: Pattern): Look {
  return [shape, fill, pattern, shape === "can" ? fill : shape === "tub" ? "lime" : "red"];
}

/** Choose a custom item's shape, color and pattern. Null follows the item name. */
export function LookPicker({
  look,
  name,
  onChange,
}: {
  look: Look | null;
  name: string;
  onChange: (look: Look | null) => void;
}) {
  const [shape, fill, pattern = "plain"] = look ?? [];
  const guess = guessLook(name);
  const dish = dishArt(name)?.fill;

  function chooseShape(next: SpriteTemplate) {
    const named = next === "tub" || next === "tray" ? dish : guess?.[0] === next && guess[1];
    const start = named || shapes[next][1];
    onChange(makeLook(next, fill ?? start, pattern));
  }

  return (
    <div className={styles.looks}>
      <fieldset>
        <legend>Picture</legend>
        <div className={styles.choices}>
          <label className={styles.choice} data-wide>
            <input type="radio" name="look-shape" checked={!look} onChange={() => onChange(null)} />
            Auto
          </label>
          {entries(shapes).map(([key, [label, start]]) => (
            <label className={styles.choice} key={key}>
              <input
                type="radio"
                name="look-shape"
                checked={shape === key}
                onChange={() => chooseShape(key)}
              />
              <IngredientIcon look={formatLook(makeLook(key, fill ?? start, pattern))} size={32} />
              <span className="sr-only">{label}</span>
            </label>
          ))}
        </div>
      </fieldset>
      {shape && fill ? (
        <>
          <fieldset>
            <legend>Color</legend>
            <div className={styles.choices}>
              {entries(colors).map(([key, label]) => (
                <label className={styles.choice} key={key}>
                  <input
                    type="radio"
                    name="look-color"
                    checked={fill === key}
                    onChange={() => onChange(makeLook(shape, key, pattern))}
                  />
                  <span
                    className={styles.swatch}
                    style={{ backgroundColor: palette[ramps[key][1]] }}
                  />
                  <span className="sr-only">{label}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend>Pattern</legend>
            <div className={styles.patterns}>
              {entries(patterns).map(([key, label]) => (
                <label className={styles.choice} key={key}>
                  <input
                    type="radio"
                    name="look-pattern"
                    checked={pattern === key}
                    onChange={() => onChange(makeLook(shape, fill, key))}
                  />
                  <IngredientIcon look={formatLook(makeLook(shape, fill, key))} size={32} />
                  {label}
                </label>
              ))}
            </div>
          </fieldset>
        </>
      ) : (
        <p className={styles.note}>
          Auto picks a picture from the item name. Choose a shape to set its color and pattern.
        </p>
      )}
    </div>
  );
}
