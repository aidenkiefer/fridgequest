import assert from "node:assert/strict";
import { test } from "node:test";
import { boxesWith, odds, parseCatalog, parsePlayers, parseReports, parseShopPlan, pieceLook } from "./admin.ts";

const box = (id, ready) => ({
  id, name: "Garden Box", price: 100, ready,
  chances: [
    { rarity: "common", per_thousand: 900, items: ["mint", "mint-toque", "berry"] },
    { rarity: "rare", per_thousand: 100, items: ["baker"] },
  ],
});

test("the catalog keeps what this version can draw", () => {
  const catalog = parseCatalog({
    pieces: [
      { id: "mint", price: 30, rarity: "common", shape: "apron", distribution: "shop", starter: false },
      { id: "night-pantry", price: 170, rarity: "rare", shape: "kitchen", distribution: "shop", starter: false },
      { id: "piece-from-the-future", price: 30, rarity: "common", shape: "x", distribution: "shop", starter: false },
    ],
    boxes: [box("garden-2", true), box("garden-1", false)],
    sets: [{ id: "lava-forge", name: "Lava Forge", items: ["lava-horned-helmet", "lava-forge-apron"] }],
  });
  assert.deepEqual(catalog.pieces.map(({ id, inRotation }) => [id, inRotation]), [["mint", true], ["night-pantry", false]]);
  assert.deepEqual(catalog.boxes.map(({ id, ready }) => [id, ready]), [["garden-2", true], ["garden-1", false]]);
  assert.equal(catalog.sets[0].items.length, 2);
  assert.deepEqual(parseCatalog(null), { pieces: [], boxes: [], sets: [] });

  // Only boxes on sale count, and a rarity's chance is shared by its pieces.
  assert.deepEqual(boxesWith(catalog.boxes, "mint"), [{ id: "garden-2", name: "Garden Box", perThousand: 300 }]);
  assert.deepEqual(boxesWith(catalog.boxes, "gingham"), []);
});

test("odds read as percentages", () => {
  assert.equal(odds(75), "7.5%");
  assert.equal(odds(250 / 13), "1.92%");
  assert.equal(odds(1000), "100%");
});

test("a shop plan tells automatic picks from an admin's own", () => {
  const plan = parseShopPlan({
    week_start: "2026-12-28", week_ends_at: "2027-01-04T06:00:00Z", month_start: "2026-12-01", month_ends_at: "2027-01-01T06:00:00Z",
    auto: { pieces: ["mint"], boxes: ["garden-2", "cocoa-2"], set: "lava-forge" },
    picked: { pieces: null, boxes: ["lemon-2"], set: null },
    next_boxes: ["lemon-2"], next_sets: [],
  });
  assert.deepEqual(plan.picked, { pieces: null, boxes: ["lemon-2"], set: null });
  assert.deepEqual(plan.auto.pieces, ["mint"]);
  assert.equal(parseShopPlan({ week_start: "2026-12-28" }), null);
});

test("players and reports fill in what is missing", () => {
  assert.deepEqual(parsePlayers([{ id: "p1", name: null, email: "a@example.test", crumbs: 5, admin: true }, null]), [
    { id: "p1", name: "No name yet", email: "a@example.test", joinedAt: null, signedInAt: null, crumbs: 5, admin: true },
  ]);
  const [report, ...rest] = parseReports([
    { id: "r1", kind: "comment", reason: "spam", created_at: "2026-12-30T00:00:00Z", text: null },
    { id: "r2", kind: "recipe", reason: "spam", created_at: "2026-12-30T00:00:00Z" },
  ]);
  assert.equal(rest.length, 0);
  assert.equal(report.text, null);
  assert.equal(report.reporter, "A deleted account");
});

test("a piece shows its own colors and the pattern in its name", () => {
  assert.equal(pieceLook("apple-hat-berry-gingham").pattern, "Gingham");
  assert.equal(pieceLook("apple-hat-berry-plain").pattern, "Solid");
  assert.equal(pieceLook("teal-diagonal-ribbon-picnic-boater").pattern, "Diagonal stripes");
  assert.equal(pieceLook("berry-ribbon-picnic-boater").pattern, null);
  assert.equal(pieceLook("lava-forge-apron").pattern, null);
  assert.ok(pieceLook("lava-forge-apron").colors.length > 1);
  assert.ok(pieceLook("night-pantry").colors.every((color) => /^#[0-9a-f]{6}$/.test(color)));
});
