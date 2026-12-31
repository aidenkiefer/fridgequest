import assert from "node:assert/strict";
import test from "node:test";
import {
  cosmetics,
  isQuickMeal,
  mapCosmetic,
  recipeMinutes,
  starterLook,
} from "./catalog.ts";
import { readFileSync } from "node:fs";
import { parseQuestBoard } from "./board.ts";
import { kitchenWall } from "./kitchen-wall.ts";

test("starter clothes stay free and shop cosmetics keep a slot", () => {
  assert.equal(cosmetics[starterLook.apron].starter, true);
  assert.equal(cosmetics[starterLook.hat].starter, true);
  assert.equal(cosmetics.strawberry.slot, "apron");
  assert.equal(cosmetics.baker.slot, "hat");
  assert.equal(cosmetics["butter-tile"].slot, "background");
  assert.equal(mapCosmetic("apron", "default"), "white");
  assert.equal(mapCosmetic("hat", "default"), "toque");
  assert.equal(mapCosmetic("apron", "toque"), "white");
  assert.equal(mapCosmetic("background", "night-pantry"), "night-pantry");
});

test("a meal is under 20 minutes only when its step timers add up", () => {
  assert.equal(recipeMinutes([{ timer_seconds: 180 }]), 3);
  assert.equal(isQuickMeal([{ timer_seconds: 180 }]), true);
  assert.equal(
    isQuickMeal([{ timer_seconds: 600 }, { timer_seconds: 600 }]),
    true,
  );
  assert.equal(
    isQuickMeal([{ timer_seconds: 600 }, { timer_seconds: 601 }]),
    false,
  );
  assert.equal(isQuickMeal([{ timer_seconds: null }]), false);
});

test("quest board parser keeps crumbs, shop stock, and quest progress", () => {
  const board = parseQuestBoard({
    crumbs: 18,
    today: "2026-12-28",
    week: "2026-W53",
    week_start: "2026-12-28",
    owned: ["white", "toque", "cream", "strawberry"],
    equipped: { apron: "strawberry", hat: "toque", background: "cream" },
    shop: [{ id: "strawberry", owned: true, price: 55, rarity: "uncommon" }],
    inventory: { strawberry: 3 },
    quests: [
      {
        id: "cook-meal",
        cadence: "daily",
        title: "Cook a meal today",
        target: 1,
        reward: 8,
        shape: "cook-meals",
        progress: 0.55,
        complete: false,
        period: "2026-12-28",
      },
      {
        id: "new-recipes",
        cadence: "weekly",
        title: "Try 2 new recipes this week",
        target: 2,
        reward: 0,
        progress: 2,
        complete: true,
        period: "2026-W53",
        prize: "lemon-grove",
      },
      { id: "b", cadence: "special", title: "Box", target: 1, reward: 0, reward_kind: "crate", reward_item: "castle-1", reward_name: "Castle Box", shape: "from-the-future" },
      { id: "c", cadence: "special", title: "Hat", target: 1, reward: 0, reward_kind: "cosmetic", reward_item: "baker" },
      { id: "d", cadence: "special", title: "New hat", target: 1, reward: 0, reward_kind: "cosmetic", reward_item: "not-drawn-yet" },
      { id: "e", cadence: "hourly", title: "No", target: 1, reward: 1 },
    ],
    quest_titles: { "cook-meal": "Cook a meal today" },
  });
  assert.equal(board?.crumbs, 18);
  assert.equal(board?.equipped.apron, "strawberry");
  assert.equal(board?.shop[0]?.owned, true);
  assert.equal(board?.inventory.strawberry, 3);
  assert.equal(board?.shop[0]?.price, 55);
  assert.equal(board?.quests[0]?.progress, 0.55);
  assert.equal(board?.quests[0]?.complete, false);
  assert.deepEqual(board?.quests.map(({ pay }) => pay), [
    { kind: "crumbs", amount: 8 },
    { kind: "piece", id: "lemon-grove", won: true },
    { kind: "box", id: "castle-1", name: "Castle Box" },
    { kind: "piece", id: "baker", won: false },
    { kind: "surprise", name: "New cosmetic" },
  ]);
  assert.deepEqual(board?.quests.map(({ shape }) => shape).slice(0, 3), ["cook-meals", null, null]);
  assert.equal(board?.questTitles["cook-meal"], "Cook a meal today");
  assert.deepEqual(parseQuestBoard({ crumbs: 1, today: "2026-12-28", week: "2026-W53", week_start: "2026-12-28", quests: [] })?.quests, [],
    "a board with every quest turned off still opens the shop");
  assert.equal(parseQuestBoard({ crumbs: 1 }), null);
});

test("every patterned background repeats its own picture at twice its size", () => {
  for (const [id, piece] of Object.entries(cosmetics)) {
    if (!("tile" in piece)) continue;
    const png = readFileSync(new URL(`../../../public/art/walls/${id}.png`, import.meta.url));
    assert.equal(png.readUInt32BE(16), piece.tile, id);
    assert.equal(kitchenWall(id).backgroundImage, `url(/art/walls/${id}.png)`);
    assert.equal(kitchenWall(id).backgroundSize, `${piece.tile * 2}px auto`);
  }
  assert.match(String(kitchenWall("berry-kitchen").backgroundImage), /conic-gradient/);
  assert.deepEqual(kitchenWall("white"), kitchenWall("cream"), "clothes never fill a wall");
});
