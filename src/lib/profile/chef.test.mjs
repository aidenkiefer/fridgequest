import assert from "node:assert/strict";
import test from "node:test";
import { options, parseProfile, readChef } from "./chef.ts";

function profileForm(name = "  Mo  ") {
  const form = new FormData();
  form.set("display_name", name);
  form.set("hairstyle", "curls");
  form.set("apron", "mint");
  form.set("hat", "beret");
  form.set("expression", "wink");
  return form;
}

test("new chefs use defaults and unknown choices fall back independently", () => {
  const defaults = {
    hairstyle: "default",
    apron: "default",
    hat: "default",
    expression: "default",
  };
  assert.deepEqual(readChef(null), defaults);
  assert.deepEqual(
    readChef({ ...defaults, apron: "mint", hat: "unrecognized" }),
    { ...defaults, apron: "mint" },
  );
});

test("only profile fields are submitted, with an optional trimmed name", () => {
  const form = profileForm();
  form.set("id", "ignored");
  form.set("onboarded_at", "ignored");
  const saved = parseProfile(form);
  assert.deepEqual(saved, {
    display_name: "Mo",
    hairstyle: "curls",
    apron: "mint",
    hat: "beret",
    expression: "wink",
  });
  assert.deepEqual(readChef(saved), {
    hairstyle: "curls",
    apron: "mint",
    hat: "beret",
    expression: "wink",
  });
  assert.equal(parseProfile(profileForm("   ")).display_name, null);
  assert.equal(
    parseProfile(profileForm("a".repeat(60))).display_name.length,
    60,
  );
  assert.equal(parseProfile(profileForm("a".repeat(61))), null);
});

test("missing and unsupported choices cannot be saved", () => {
  for (const field of Object.keys(options)) {
    const form = profileForm();
    form.delete(field);
    assert.equal(parseProfile(form), null);
    form.set(field, "constructor");
    assert.equal(parseProfile(form), null);
  }
});
