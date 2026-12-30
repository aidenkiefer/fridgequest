import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { lootBoxLook, lootBoxLooks } from "./loot-art.ts";

const root = new URL("../../../", import.meta.url);
const migrations = new URL("supabase/migrations/", root);

test("every loot box in the database has its own art", () => {
  const sql = readdirSync(migrations).map((name) => readFileSync(new URL(name, migrations), "utf8")).join("\n");
  const ids = new Set(sql.match(new RegExp(`'(${lootBoxLooks.join("|")})-\\d+'`, "g")).map((id) => id.slice(1, -1)));
  assert.equal(new Set([...ids].map(lootBoxLook)).size, lootBoxLooks.length);
  assert.equal(lootBoxLook("mystery-1"), "strawberry");
});

test("the loot art in the app matches the drawings it was copied from", () => {
  const files = readdirSync(new URL("public/art/loot/", root)).sort();
  const parts = ["base", "closed", "lid", "mouth", "open-base", "splash"];
  const expected = lootBoxLooks.flatMap((look) => parts.map((part) => `${look}-${part}.png`));
  assert.deepEqual(files, [...expected, "crumbs-16.png", "crumbs-32.png"].sort());
  for (const file of files) {
    assert.deepEqual(
      readFileSync(new URL(`public/art/loot/${file}`, root)),
      readFileSync(new URL(`art-source/loot/out/${file}`, root)),
      file,
    );
  }
});
