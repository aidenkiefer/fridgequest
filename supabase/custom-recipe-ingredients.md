# Custom recipe ingredient database contract

## Columns

| Table | Fields to read | Writes |
| --- | --- | --- |
| `recipe_ingredients` | `recipe_id`, `position`, `ingredient_id`, `custom_name`, `custom_name_key`, `quantity`, `unit`, `raw_measure` | Use `save_personal_recipe` for personal recipes. The existing primary key is `(recipe_id, position)`. |
| `pantry_items` | `ingredient_id`, `custom_name`, `custom_name_key`, `quantity`, `unit`, `expires_on`, `recipe_usage` | The payload for pantry writes stays the same. |
| `grocery_items` | `id`, `ingredient_id`, `custom_name`, `custom_name_key`, `quantity`, `unit` | Add recipe shortages and stock purchased items through the existing RPCs. |

`ingredient_id` and `custom_name` are nullable and exactly one is set per line. A catalog line uses its catalog ID and the joined ingredient metadata. A custom line uses `custom_name` for display. The catalog relation can be null on a custom line.

`custom_name_key` is read-only and null for catalog lines. Postgres derives it from the display name by collapsing runs of whitespace, trimming, and lowercasing. Select this field on both recipe and pantry rows and compare it directly in TypeScript so matching uses the database’s normalization. Keep catalog IDs and custom keys in separate namespaces. Combine each identity with its exact `count`, `g`, or `ml` unit.

## RPC inputs and return values

| Function | Inputs | Returns |
| --- | --- | --- |
| `save_personal_recipe` | `p_title: text`, `p_ingredients: jsonb`, `p_steps: jsonb`, optional `p_recipe_id: uuid` | The saved recipe UUID. Supplying an owned recipe ID replaces its ordered ingredients and steps in a transaction. |
| `clone_recipe` | `p_recipe_id: uuid` | The caller’s private copy UUID, with original ingredient positions and custom names. Repeating the copy returns the existing copy. |
| `complete_meal` | `p_recipe_id: uuid`, `p_request_id: uuid`, optional `p_time_zone: text` (defaults to `UTC`), optional `p_photo_path: text` | The meal UUID. Retrying with the same request ID and recipe returns the same meal. |
| `add_recipe_missing_to_grocery` | `p_recipe_id: uuid`, `p_today: date` (the cook’s local date) | The number of distinct ingredient-and-unit shortages added or increased. |
| `stock_grocery_item` | `p_item_id: uuid` | The new pantry lot UUID. The grocery row is removed in the same transaction. |
| `read_shared_grocery_list` | `p_token: text` | Rows with `name`, `quantity`, and `unit` for catalog and custom items. |

Example `save_personal_recipe` payload with both kinds of ingredient:

```json
{
  "p_title": "Jam toast",
  "p_ingredients": [
    { "ingredient_id": "bread", "quantity": 2, "unit": "count" },
    { "custom_name": "Dragonfruit jam", "quantity": 30, "unit": "g" }
  ],
  "p_steps": [{ "instruction": "Toast the bread and spread with jam." }]
}
```

Omit the unused identity field or send it as JSON null. The RPC collapses whitespace and trims custom display names, preserving case. The resulting name must have 1–100 characters. Existing catalog payloads work as before. Ingredient and step arrays each allow 1–100 entries.

## Matching and visibility

Group requirements by identity and unit before comparing them with the total pantry stock for each group. Include only the cook’s lots with `recipe_usage` of `ingredient` or `addon_only` and an expiry that is null or at least the cook’s local date. A recipe is ready only when each group has enough. A grocery shortage is demand minus eligible stock, when positive. Catalog and custom identities never match each other.

Completion consumes eligible lots by earliest expiry, then lot ID, with undated lots last. An insufficient group rolls back the entire completion. Grocery upserts keep one row per list, identity, and unit. Custom rows keep the first display spelling on that list. Checking off a custom grocery item creates an eligible regular custom pantry lot with the same display name, amount, and unit.

Custom recipe lines follow the parent recipe’s RLS for owners and mutually connected friends. A friend can read or copy the names when the parent is shared or visible through a posted meal. The copy starts private. Pantry and grocery rows are owner-only. The existing share token exposes only the grocery names, amounts, and units.

## Application handoff and release order

- The recipe editor in `src/app/recipes/new/*` should send the appropriate identity and load custom display names on edit.
- In `src/lib/recipes/snapshot.ts`, select custom names and keys on requirements and eligible pantry rows. Include custom pantry lots in the stock query. In `snapshot-map.ts` and `matching.ts`, carry both identities through display, readiness, shortages, and expiry ordering.
- In `src/lib/profile/kitchen.ts`, use `custom_name` for display and `custom_name_key` for grouping when the profile consumes custom recipe lines. Keep the existing catalog IDs for catalog statistics.
- This PR includes the grocery reader for custom rows. Apply and verify `20261229041000_custom_recipe_ingredients.sql` on hosted Supabase before merging or deploying this PR, because the grocery read selects a new column. During the migration-to-deploy window, the current application continues sending catalog payloads through the existing RPC signatures.
- Enable custom recipe writes after the recipe editor and the recipe and pantry readers and matchers have shipped. Keep that order for rollbacks too. Once custom lines exist, app versions deployed over that data must be able to read them.
