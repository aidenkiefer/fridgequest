import { catalogIngredientTags } from "./catalog.ts";
import { starterDishTags } from "./dishes.ts";
import { flavorKeys, type IngredientTags } from "./types.ts";

export type CatalogRecord = { id: string; name: string; category: string };

export function ingredientUpdateSql(item: CatalogRecord) {
  const tags = catalogIngredientTags(item.id, item.name, item.category);
  return `update public.ingredients set
  cost_tier = ${tags.cost},
  flavor_sweet = ${tags.flavor.sweet},
  flavor_savory = ${tags.flavor.savory},
  flavor_salty = ${tags.flavor.salty},
  flavor_sour = ${tags.flavor.sour},
  flavor_spicy = ${tags.flavor.spicy},
  flavor_umami = ${tags.flavor.umami},
  kitchen_tags = ${sqlTextArray(tags.tags)}
where id = ${sqlString(item.id)};`;
}

export function recipeUpdateSql(id: string) {
  const tags = starterDishTags[id];
  if (!tags) return "";
  return `update public.recipes set
  cost_tier = ${tags.cost},
  effort = ${sqlString(tags.effort)},
  minutes = ${tags.minutes},
  flavor_sweet = ${tags.flavor.sweet},
  flavor_savory = ${tags.flavor.savory},
  flavor_salty = ${tags.flavor.salty},
  flavor_sour = ${tags.flavor.sour},
  flavor_spicy = ${tags.flavor.spicy},
  flavor_umami = ${tags.flavor.umami},
  kitchen_tags = ${sqlTextArray(tags.tags)}
where id = ${sqlString(id)}::uuid;`;
}

export function linkInsertSql(
  items: readonly CatalogRecord[],
): string {
  const ids = new Set(items.map((item) => item.id));
  const rows: string[] = [];
  for (const item of items) {
    const tags = catalogIngredientTags(item.id, item.name, item.category);
    addLinks(rows, item.id, tags, ids);
  }
  if (!rows.length) return "";
  return `insert into public.ingredient_links (ingredient_id, related_id, kind)
select v.ingredient_id, v.related_id, v.kind
from (
  values
    ${rows.join(",\n    ")}
) as v(ingredient_id, related_id, kind)
where exists (select 1 from public.ingredients i where i.id = v.ingredient_id)
  and exists (select 1 from public.ingredients i where i.id = v.related_id)
on conflict do nothing;`;
}

export function tagBackfillSql(items: readonly CatalogRecord[]) {
  return [
    "-- Backfill catalog tags, starter dish tags, and pairings.",
    ...items.map(ingredientUpdateSql),
    ...Object.keys(starterDishTags).map(recipeUpdateSql),
    linkInsertSql(items),
  ]
    .filter(Boolean)
    .join("\n\n");
}

function addLinks(
  rows: string[],
  id: string,
  tags: IngredientTags,
  ids: Set<string>,
) {
  for (const related of tags.pairs) {
    if (related !== id && ids.has(related)) {
      rows.push(`(${sqlString(id)}, ${sqlString(related)}, 'synergy')`);
      rows.push(`(${sqlString(related)}, ${sqlString(id)}, 'synergy')`);
    }
  }
  for (const related of tags.swaps) {
    if (related !== id && ids.has(related)) {
      rows.push(`(${sqlString(id)}, ${sqlString(related)}, 'substitute')`);
    }
  }
}

function sqlString(value: string) {
  return `'${value.replaceAll("'", "''")}'`;
}

function sqlTextArray(values: readonly string[]) {
  if (!values.length) return `'{}'::text[]`;
  return `array[${values.map(sqlString).join(", ")}]::text[]`;
}

export function flavorColumnsSql() {
  return flavorKeys
    .map(
      (key) =>
        `flavor_${key} smallint not null default 0 check (flavor_${key} between 0 and 5)`,
    )
    .join(",\n  ");
}
