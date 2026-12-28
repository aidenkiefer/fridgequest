import {
  costLabel,
  effortLabel,
  flavorLabel,
  kitchenTagLabel,
  topFlavors,
  type DishTags,
  type IngredientTags,
} from "@/lib/tags/types";
import styles from "./tags.module.css";

type Chip = { key: string; label: string; kind: string };

export function DishTagChips({
  tags,
  compact = false,
}: {
  tags: DishTags;
  compact?: boolean;
}) {
  const chips: Chip[] = [
    { key: "cost", label: costLabel[tags.cost], kind: "cost" },
    { key: "effort", label: effortLabel[tags.effort], kind: "effort" },
    ...topFlavors(tags.flavor, compact ? 1 : 2).map((flavor) => ({
      key: flavor,
      label: flavorLabel[flavor],
      kind: "flavor",
    })),
    ...tags.tags.slice(0, compact ? 2 : 4).map((tag) => ({
      key: tag,
      label: kitchenTagLabel[tag],
      kind: tag === "vegetarian" || tag === "vegan" || tag === "high-protein" ? "diet" : "texture",
    })),
  ];
  return <ChipList chips={chips} />;
}

export function IngredientTagChips({
  tags,
  compact = false,
}: {
  tags: IngredientTags;
  compact?: boolean;
}) {
  const chips: Chip[] = [
    { key: "cost", label: costLabel[tags.cost], kind: "cost" },
    ...topFlavors(tags.flavor, compact ? 1 : 2).map((flavor) => ({
      key: flavor,
      label: flavorLabel[flavor],
      kind: "flavor",
    })),
    ...tags.tags.slice(0, compact ? 2 : 4).map((tag) => ({
      key: tag,
      label: kitchenTagLabel[tag],
      kind: tag === "vegetarian" || tag === "vegan" || tag === "high-protein" ? "diet" : "texture",
    })),
  ];
  return <ChipList chips={chips} />;
}

export function PairingChips({
  pairs,
  swaps,
  names,
}: {
  pairs: readonly string[];
  swaps: readonly string[];
  names: ReadonlyMap<string, string>;
}) {
  const chips: Chip[] = [
    ...pairs.slice(0, 3).map((id) => ({
      key: `pair-${id}`,
      label: names.get(id) ?? id,
      kind: "pair",
    })),
    ...swaps.slice(0, 2).map((id) => ({
      key: `swap-${id}`,
      label: names.get(id) ?? id,
      kind: "swap",
    })),
  ];
  if (!chips.length) return null;
  return <ChipList chips={chips} />;
}

function ChipList({ chips }: { chips: Chip[] }) {
  if (!chips.length) return null;
  return (
    <ul className={styles.chips}>
      {chips.map((chip) => (
        <li key={chip.key} className={styles.chip} data-kind={chip.kind}>
          {chip.label}
        </li>
      ))}
    </ul>
  );
}
