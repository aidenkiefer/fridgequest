import assert from "node:assert/strict";
import test from "node:test";
import {
  cosmetics,
  isQuickMeal,
  mapCosmetic,
  quests,
  recipeMinutes,
  starterLook,
} from "./catalog.ts";
import { parseQuestBoard } from "./board.ts";

test("daily and weekly quests stay low-pressure and named from the brief", () => {
  assert.equal(quests["cook-meal"].cadence, "daily");
  assert.equal(quests["quick-meal"].title, "Cook a meal under 20 minutes");
  assert.equal(quests["rescue-expiring"].target, 2);
  assert.equal(quests["cook-three"].cadence, "weekly");
});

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
        progress: 0.55,
        complete: false,
        period: "2026-12-28",
      },
    ],
  });
  assert.equal(board?.crumbs, 18);
  assert.equal(board?.equipped.apron, "strawberry");
  assert.equal(board?.shop[0]?.owned, true);
  assert.equal(board?.inventory.strawberry, 3);
  assert.equal(board?.shop[0]?.price, 55);
  assert.equal(board?.quests[0]?.progress, 0.55);
  assert.equal(board?.quests[0]?.complete, false);
  assert.equal(parseQuestBoard({ crumbs: 1 }), null);
});
