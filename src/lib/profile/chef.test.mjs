import assert from "node:assert/strict";
import test from "node:test";
import {
  looks,
  options,
  parseProfile,
  readChef,
  tagName,
  withPresentation,
} from "./chef.ts";
import { chefPixels } from "./chef-pixels.ts";

function profileForm(name = "  Mo  ") {
  const form = new FormData();
  form.set("display_name", name);
  form.set("presentation", "androgynous");
  form.set("skin", "caramel");
  form.set("hairColor", "paprika");
  form.set("eyeColor", "matcha");
  form.set("hairstyle", "curls");
  form.set("expression", "blink");
  form.set("name_color", "blue");
  form.set("personality", "fancy");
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
    nameColor: "red",
    personality: "bold",
    apron: "white",
    hat: "toque",
    background: "cream",
  };
  assert.deepEqual(readChef(null), defaults);
  assert.deepEqual(
    readChef({
      hairstyle: "braids",
      expression: "unrecognized",
      skin_color: "darkChocolate",
      hair_color: "sesame",
      eye_color: "blueberry",
      name_color: "purple",
      personality: "fancy",
    }),
    {
      presentation: "woman",
      skin: "darkChocolate",
      hairColor: "sesame",
      eyeColor: "blueberry",
      hairstyle: "braids",
      expression: "smile",
      nameColor: "purple",
      personality: "fancy",
      apron: "white",
      hat: "toque",
      background: "cream",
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
      nameColor: "red",
      personality: "bold",
      apron: "white",
      hat: "toque",
      background: "cream",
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
      nameColor: "red",
      personality: "bold",
      apron: "white",
      hat: "toque",
      background: "cream",
    },
  );
  assert.equal(readChef({ skin_color: "deep" }).skin, "darkChocolate");
  assert.equal(readChef({ apron: "strawberry", hat: "baker" }).apron, "strawberry");
  assert.equal(readChef({ apron: "strawberry", hat: "baker" }).hat, "baker");
  assert.equal(readChef({ skin_color: "fair" }).skin, "milk");
  assert.equal(readChef({ name_color: "gold" }).nameColor, "red");
  assert.equal(readChef({ personality: "loud" }).personality, "bold");
});

test("each presentation keeps the starter looks and adds more hairstyles and expressions", () => {
  for (const presentation of Object.keys(looks)) {
    assert.equal(Object.keys(looks[presentation].hairstyle).length, 6);
    assert.equal(Object.keys(looks[presentation].expression).length, 6);
  }
  assert.equal(looks.woman.hairstyle.ponytail, "Ponytail");
  assert.equal(looks.androgynous.hairstyle.locs, "Locs");
  assert.equal(looks.man.hairstyle.fade, "Fade");
  assert.equal(looks.woman.expression.shy, "Shy");
  assert.equal(looks.androgynous.expression.sleepy, "Sleepy");
  assert.equal(looks.man.expression.cool, "Cool");
  const switched = withPresentation(readChef({ hairstyle: "braids" }), "man");
  assert.equal(switched.presentation, "man");
  assert.equal(switched.hairstyle, "short");
  assert.equal(switched.expression, "smirk");
  const kept = withPresentation(
    readChef({
      presentation: "woman",
      hairstyle: "bun",
      expression: "proud",
    }),
    "woman",
  );
  assert.equal(kept.hairstyle, "bun");
  assert.equal(kept.expression, "proud");
});

test("only appearance fields are submitted, with an optional trimmed name", () => {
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
    name_color: "blue",
    personality: "fancy",
  });
  assert.deepEqual(readChef(saved), {
    presentation: "androgynous",
    skin: "caramel",
    hairColor: "paprika",
    eyeColor: "matcha",
    hairstyle: "curls",
    expression: "blink",
    nameColor: "blue",
    personality: "fancy",
    apron: "white",
    hat: "toque",
    background: "cream",
  });
  assert.equal(parseProfile(profileForm("   ")).display_name, null);
  assert.equal(
    parseProfile(profileForm("a".repeat(12))).display_name.length,
    12,
  );
  assert.equal(parseProfile(profileForm("a".repeat(13))), null);
  const broader = profileForm();
  broader.set("hairstyle", "shag");
  broader.set("expression", "determined");
  assert.equal(parseProfile(broader).hairstyle, "shag");
  assert.equal(parseProfile(broader).expression, "determined");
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
    "name_color",
    "personality",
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

test("a chef without a hat shows the hair a hat would cover", () => {
  const chef = { ...readChef(null), presentation: "man", hairstyle: "fauxhawk" };
  const painted = (look) => chefPixels(look).slice(0, 80 * 27).filter(Boolean);
  const cocoa = "#7e4241";
  assert.ok(!painted(chef).includes(cocoa));
  assert.ok(painted({ ...chef, hat: null }).includes(cocoa));
});
