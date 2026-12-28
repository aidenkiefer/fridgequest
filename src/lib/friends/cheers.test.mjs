import assert from "node:assert/strict";
import test from "node:test";
import {
  groupMealCheers,
  isMealSticker,
  normalizeComment,
} from "./cheers.ts";

const mealId = "a0000000-0000-4000-8000-000000000001";
const nori = "b0000000-0000-4000-8000-000000000002";
const miso = "c0000000-0000-4000-8000-000000000003";

test("accept food stickers and reject lookalikes", () => {
  assert.equal(isMealSticker("tomato"), true);
  assert.equal(isMealSticker("heart"), false);
  assert.equal(isMealSticker("Tomato"), false);
});

test("trim a comment and reject empty or oversized notes", () => {
  assert.equal(normalizeComment("  extra  crispy  "), "extra crispy");
  assert.equal(normalizeComment("   "), null);
  assert.equal(normalizeComment("x".repeat(281)), null);
});

test("group likes, comments, and stickers for the signed-in cook", () => {
  const cheers = groupMealCheers({
    mealIds: [mealId],
    viewerId: nori,
    likes: [
      { meal_id: mealId, user_id: nori },
      { meal_id: mealId, user_id: miso },
    ],
    comments: [
      {
        id: "d0000000-0000-4000-8000-000000000004",
        meal_id: mealId,
        user_id: miso,
        author_name: "  Miso  ",
        body: "  Looks cozy  ",
        created_at: "2026-12-28T12:00:00.000Z",
      },
    ],
    stickers: [{ meal_id: mealId, user_id: nori, sticker: "chili" }],
  });

  assert.deepEqual(cheers.get(mealId), {
    likeCount: 2,
    liked: true,
    mySticker: "chili",
    stickers: [{ sticker: "chili", count: 1, mine: true }],
    comments: [
      {
        id: "d0000000-0000-4000-8000-000000000004",
        cookId: miso,
        authorName: "Miso",
        body: "Looks cozy",
        createdAt: "2026-12-28T12:00:00.000Z",
        mine: false,
      },
    ],
  });
});
