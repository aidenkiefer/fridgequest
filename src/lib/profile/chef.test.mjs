import assert from "node:assert/strict";
import test from "node:test";
import { lockedLook, options, parseProfile, readChef } from "./chef.ts";

function profileForm(name = "  Mo  ") {
  const form = new FormData();
  form.set("display_name", name);
  form.set("skin", "tan");
  form.set("hairColor", "auburn");
  form.set("hairstyle", "curls");
  form.set("expression", "wink");
  form.set("apron", "mint");
  form.set("hat", "beret");
  return form;
}

test("new chefs use defaults and unknown choices fall back independently", () => {
  const defaults = {
    skin: "default",
    hairColor: "default",
    hairstyle: "default",
    expression: "default",
  };
  assert.deepEqual(readChef(null), defaults);
  assert.deepEqual(
    readChef({
      hairstyle: "braids",
      expression: "unrecognized",
      skin_color: "deep",
      hair_color: "silver",
    }),
    {
      skin: "deep",
      hairColor: "silver",
      hairstyle: "braids",
      expression: "default",
    },
  );
});

test("older saved profiles keep hair and expression and ignore clothing", () => {
  assert.deepEqual(
    readChef({
      hairstyle: "curls",
      expression: "grin",
    }),
    {
      skin: "default",
      hairColor: "default",
      hairstyle: "curls",
      expression: "grin",
    },
  );
});

test("only appearance fields are submitted, with locked clothing and an optional trimmed name", () => {
  const form = profileForm();
  form.set("id", "ignored");
  form.set("onboarded_at", "ignored");
  const saved = parseProfile(form);
  assert.deepEqual(saved, {
    display_name: "Mo",
    skin_color: "tan",
    hair_color: "auburn",
    hairstyle: "curls",
    expression: "wink",
    apron: lockedLook.apron,
    hat: lockedLook.hat,
  });
  assert.deepEqual(readChef(saved), {
    skin: "tan",
    hairColor: "auburn",
    hairstyle: "curls",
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
