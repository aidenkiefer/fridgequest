import assert from "node:assert/strict";
import { test } from "node:test";
import { readChef } from "../profile/chef.ts";
import { cheerChef } from "./celebration.ts";

test("cheer keeps the cook's look and swaps in a happy face", () => {
  const woman = readChef({
    presentation: "woman",
    hairstyle: "bob",
    expression: "smile",
    skin_color: "caramel",
    hair_color: "honey",
    eye_color: "matcha",
  });
  const cheered = cheerChef(woman);
  assert.equal(cheered.expression, "grin");
  assert.equal(cheered.hairstyle, "bob");
  assert.equal(cheered.skin, "caramel");
  assert.equal(cheered.hairColor, "honey");

  assert.equal(
    cheerChef(readChef({ presentation: "man", hairstyle: "short", expression: "steady" }))
      .expression,
    "laugh",
  );
  assert.equal(
    cheerChef(
      readChef({
        presentation: "androgynous",
        hairstyle: "swoop",
        expression: "calm",
      }),
    ).expression,
    "grin",
  );
});
