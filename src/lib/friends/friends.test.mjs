import assert from "node:assert/strict";
import test from "node:test";
import {
  cookName,
  friendProfilePath,
  isKitchenRecipe,
  normalizeFriendCode,
  otherCookId,
  requestFriendResult,
  toFeedMeal,
  toFriendRecipe,
  visiblePhotoPaths,
} from "./friends.ts";

const meal = {
  id: "a0000000-0000-4000-8000-000000000001",
  user_id: "b0000000-0000-4000-8000-000000000002",
  title: "  Golden Skillet Eggs  ",
  photo_path: null,
  cooked_at: "2026-12-28T10:15:00.000Z",
  posted_at: "2026-12-28T10:20:00.000Z",
};

test("accept a friend code and reject lookalikes", () => {
  assert.equal(normalizeFriendCode(" abcd2345 "), "ABCD2345");
  assert.equal(normalizeFriendCode("ABCD2345"), "ABCD2345");
  assert.equal(normalizeFriendCode("ABCD01IO"), null);
  assert.equal(normalizeFriendCode("short"), null);
});

test("keep a posted meal and drop private or incomplete rows", () => {
  assert.deepEqual(toFeedMeal(meal), {
    id: meal.id,
    cookId: meal.user_id,
    title: "Golden Skillet Eggs",
    photoPath: null,
    cookedAt: meal.cooked_at,
    postedAt: meal.posted_at,
    recipeId: null,
  });
  assert.equal(
    toFeedMeal({
      ...meal,
      recipe_id: "c0000000-0000-4000-8000-000000000003",
    })?.recipeId,
    "c0000000-0000-4000-8000-000000000003",
  );
  assert.equal(toFeedMeal({ ...meal, posted_at: null }), null);
  assert.equal(toFeedMeal({ ...meal, title: "   " }), null);
  assert.equal(
    toFeedMeal({ ...meal, photo_path: "../secret.jpg" }),
    null,
  );
});

test("name a cook, find the other friend, and collect photo paths", () => {
  assert.equal(cookName("  Miso  "), "Miso");
  assert.equal(cookName(""), "Chef");
  assert.equal(
    otherCookId(
      {
        id: meal.id,
        requester_id: meal.user_id,
        addressee_id: "c0000000-0000-4000-8000-000000000003",
        status: "accepted",
      },
      meal.user_id,
    ),
    "c0000000-0000-4000-8000-000000000003",
  );
  assert.deepEqual(
    visiblePhotoPaths([
      { photoPath: null },
      { photoPath: `${meal.user_id}/dish.jpg` },
    ]),
    [`${meal.user_id}/dish.jpg`],
  );
});

test("keep kitchen recipes to starters and the viewer, and map a friend recipe", () => {
  const viewer = "c0000000-0000-4000-8000-000000000003";
  assert.equal(isKitchenRecipe(null, viewer), true);
  assert.equal(isKitchenRecipe(viewer, viewer), true);
  assert.equal(isKitchenRecipe(meal.user_id, viewer), false);
  assert.equal(friendProfilePath(meal.user_id), `/friends/${meal.user_id}`);
  assert.deepEqual(
    toFriendRecipe({ id: meal.id, title: "  Miso toast  " }),
    { id: meal.id, title: "Miso toast" },
  );
  assert.equal(toFriendRecipe({ id: "nope", title: "Miso toast" }), null);
  assert.equal(toFriendRecipe({ id: meal.id, title: "   " }), null);
});

test("map friend-request errors without leaking internals", () => {
  assert.equal(requestFriendResult("pending", null), "pending");
  assert.equal(
    requestFriendResult(null, { message: "cook_not_found" }),
    "missing",
  );
  assert.equal(
    requestFriendResult(null, { message: "invalid_friend_code" }),
    "invalid",
  );
});
