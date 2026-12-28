// Fetch, curate and print SQL for TheMealDB starter recipes.
// node --experimental-strip-types src/lib/recipes/import-themealdb.mjs
import { writeFile } from "node:fs/promises";
import { curatedRecipesToSql, importEverydayRecipes } from "./themealdb.ts";

const { curated, skipped, listed } = await importEverydayRecipes(100);
const sql = curatedRecipesToSql(curated);
await writeFile(new URL("../../../supabase/themealdb-seed.sql", import.meta.url), sql);
console.log(
  JSON.stringify(
    {
      listed,
      imported: curated.length,
      titles: curated.map((recipe) => recipe.title),
      skippedParse: skipped.filter((row) => row.reason !== "unclear publisher rights" && row.reason !== "not everyday").slice(0, 40),
    },
    null,
    2,
  ),
);
if (curated.length < 1) process.exit(1);
