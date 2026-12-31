import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { colorLooks, isThemed, lootBoxLook, lootBoxLooks, themedLooks } from "./loot-art.ts";

const root = new URL("../../../", import.meta.url);
const migrations = new URL("supabase/migrations/", root);

test("every color box in the database has its own art", () => {
  const sql = readdirSync(migrations).map((name) => readFileSync(new URL(name, migrations), "utf8")).join("\n");
  const ids = new Set(sql.match(new RegExp(`'(${colorLooks.join("|")})-\\d+'`, "g")).map((id) => id.slice(1, -1)));
  assert.equal(new Set([...ids].map(lootBoxLook)).size, colorLooks.length);
  assert.equal(lootBoxLook("mystery-1"), "strawberry");
});

test("every themed box finds its own art", () => {
  for (const look of themedLooks) assert.equal(lootBoxLook(`${look}-1`), look);
  assert.equal(isThemed("deep-sea"), true);
  assert.equal(isThemed("garden"), false);
});

test("the loot art in the app matches the drawings it was copied from", () => {
  const files = readdirSync(new URL("public/art/loot/", root)).sort();
  const parts = ["base", "closed", "lid", "mouth", "open-base", "splash"];
  const expected = [
    ...lootBoxLooks.flatMap((look) => parts.map((part) => `${look}-${part}.png`)),
    ...themedLooks.flatMap((look) => [`${look}-set-a.png`, `${look}-set-b.png`]),
  ];
  assert.deepEqual(files, [...expected, "crumbs-16.png", "crumbs-32.png", "puff.png"].sort());
  for (const file of files) {
    assert.deepEqual(
      readFileSync(new URL(`public/art/loot/${file}`, root)),
      readFileSync(new URL(`art-source/loot/out/${file}`, root)),
      file,
    );
  }
});
