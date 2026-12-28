import assert from "node:assert/strict";
import test from "node:test";
import {
  cookAlongLabel,
  parseTagCookAlongRequest,
  tagsByMeal,
} from "./cook-along.ts";

const mealId = "a0000000-0000-4000-8000-000000000001";
const friendId = "b0000000-0000-4000-8000-000000000002";

test("accept a meal and friend pair for a cook-along tag", () => {
  assert.deepEqual(parseTagCookAlongRequest({ mealId, friendId }), {
    mealId,
    friendId,
  });
  assert.equal(parseTagCookAlongRequest({ mealId: "nope", friendId }), null);
});

test("name the cooks on a shared meal", () => {
  assert.equal(cookAlongLabel([]), null);
  assert.equal(cookAlongLabel(["Miso"]), "With Miso");
  assert.equal(cookAlongLabel(["Miso", "Nori"]), "With Miso and Nori");
  assert.equal(cookAlongLabel(["Miso", "Nori", "Tofu"]), "With Miso and 2 more");
});

test("group tagged cooks by meal", () => {
  const tags = tagsByMeal([
    { meal_id: mealId, cook_id: friendId },
    { meal_id: mealId, cook_id: friendId },
    { meal_id: "bad", cook_id: friendId },
  ]);
  assert.deepEqual(tags.get(mealId), [friendId]);
  assert.equal(tags.size, 1);
});
