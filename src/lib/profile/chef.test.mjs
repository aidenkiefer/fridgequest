import assert from "node:assert/strict";
import test from "node:test";
import {
  lockedLook,
  looks,
  options,
  parseProfile,
  readChef,
  tagName,
  withPresentation,
} from "./chef.ts";

function profileForm(name = "  Mo  ") {
  const form = new FormData();
  form.set("display_name", name);
  form.set("presentation", "androgynous");
  form.set("skin", "caramel");
  form.set("hairColor", "paprika");
  form.set("eyeColor", "matcha");
  form.set("hairstyle", "curls");
  form.set("expression", "blink");
  form.set("apron", "mint");
  form.set("hat", "beret");
  return form;
}

test("new chefs use defaults and unknown choices fall back independently", () => {
  const defaults = {
    presentation: "androgynous",
    skin: "latte",
    hairColor: "cocoa",
    eyeColor: "cocoa",
    hairstyle: "swoop",
    expression: "calm",
  };
  assert.deepEqual(readChef(null), defaults);
  assert.deepEqual(
    readChef({
      hairstyle: "braids",
      expression: "unrecognized",
      skin_color: "darkChocolate",
      hair_color: "sesame",
      eye_color: "blueberry",
    }),
    {
      presentation: "woman",
      skin: "darkChocolate",
      hairColor: "sesame",
      eyeColor: "blueberry",
      hairstyle: "braids",
      expression: "smile",
    },
  );
});

test("older saved profiles keep a matching look and ignore clothing", () => {
  assert.deepEqual(
    readChef({
      hairstyle: "curls",
      expression: "grin",
    }),
    {
      presentation: "androgynous",
      skin: "latte",
      hairColor: "cocoa",
      eyeColor: "cocoa",
      hairstyle: "curls",
      expression: "wonder",
    },
  );
  assert.deepEqual(
    readChef({
      hairstyle: "default",
      expression: "default",
      skin_color: "default",
      hair_color: "black",
    }),
    {
      presentation: "androgynous",
      skin: "latte",
      hairColor: "espresso",
      eyeColor: "cocoa",
      hairstyle: "swoop",
      expression: "calm",
    },
  );
  assert.equal(readChef({ skin_color: "deep" }).skin, "darkChocolate");
  assert.equal(readChef({ skin_color: "fair" }).skin, "milk");
});

test("each presentation keeps three hairstyles and three expressions", () => {
  for (const presentation of Object.keys(looks)) {
    assert.equal(Object.keys(looks[presentation].hairstyle).length, 3);
    assert.equal(Object.keys(looks[presentation].expression).length, 3);
  }
  const switched = withPresentation(readChef({ hairstyle: "braids" }), "man");
  assert.equal(switched.presentation, "man");
  assert.equal(switched.hairstyle, "short");
  assert.equal(switched.expression, "smirk");
});

test("only appearance fields are submitted, with locked clothing and an optional trimmed name", () => {
  const form = profileForm();
  form.set("id", "ignored");
  form.set("onboarded_at", "ignored");
  const saved = parseProfile(form);
  assert.deepEqual(saved, {
    display_name: "Mo",
    presentation: "androgynous",
    skin_color: "caramel",
    hair_color: "paprika",
    eye_color: "matcha",
    hairstyle: "curls",
    expression: "blink",
    apron: lockedLook.apron,
    hat: lockedLook.hat,
  });
  assert.deepEqual(readChef(saved), {
    presentation: "androgynous",
    skin: "caramel",
    hairColor: "paprika",
    eyeColor: "matcha",
    hairstyle: "curls",
    expression: "blink",
  });
  assert.equal(parseProfile(profileForm("   ")).display_name, null);
  assert.equal(
    parseProfile(profileForm("a".repeat(12))).display_name.length,
    12,
  );
  assert.equal(parseProfile(profileForm("a".repeat(13))), null);
  assert.equal(tagName("Remy"), "Remy");
  assert.equal(tagName("TwelveChars!"), "TwelveChars!");
  assert.equal(tagName("LongerChefName"), "LongerChefNa…");
});

test("missing and unsupported choices cannot be saved", () => {
  for (const field of [
    "presentation",
    "skin",
    "hairColor",
    "eyeColor",
    "hairstyle",
    "expression",
  ]) {
    const form = profileForm();
    form.delete(field);
    assert.equal(parseProfile(form), null);
    form.set(field, "constructor");
    assert.equal(parseProfile(form), null);
  }
  const mismatched = profileForm();
  mismatched.set("hairstyle", "braids");
  assert.equal(parseProfile(mismatched), null);
  assert.equal(Object.hasOwn(options.skin, "fair"), false);
});
