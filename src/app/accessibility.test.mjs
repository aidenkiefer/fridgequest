// Guards for docs/accessibility.md. These read the stylesheets, not a browser:
// they catch a changed token or a new unguarded animation, not layout problems.
import { strict as assert } from "node:assert";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";

const read = (path) =>
  readFileSync(new URL(`../../${path}`, import.meta.url), "utf8").replace(
    /\/\*[\s\S]*?\*\//g,
    "",
  );

const globals = read("src/app/globals.css");
const pantry = read("src/components/pantry/pantry.module.css");

function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a, b) {
  const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (high + 0.05) / (low + 0.05);
}

function token(name) {
  const value = globals.match(new RegExp(`--${name}:\\s*(#[0-9a-f]{6})`, "i"));
  assert.ok(value, `--${name} is a six-digit color`);
  return value[1];
}

function atLeast(minimum, foreground, background) {
  const ratio = contrast(foreground, background);
  assert.ok(
    ratio >= minimum,
    `${foreground} on ${background} is ${ratio.toFixed(2)}:1, needs ${minimum}:1`,
  );
}

// Flat fills that sit behind text or focus rings, including gingham squares.
const surfaces = () => [
  token("background"),
  token("card"),
  token("butter"),
  "#fdf1d9", // cream under both page gingham stripes
  "#ffe9a0", // hero and header cards
  "#ffe098", // cooking step header
];

test("body and secondary text reach 4.5:1 on cream, butter and card", () => {
  for (const surface of surfaces()) {
    atLeast(4.5, token("foreground"), surface);
    atLeast(4.5, token("muted"), surface);
  }
  atLeast(4.5, token("card"), token("accent"));
  // Large display type only.
  atLeast(3, token("accent"), "#ffe098");
});

test("pantry freshness badges reach 4.5:1", () => {
  const badge = (state) => {
    const rule = pantry.match(
      new RegExp(`${state}[^{}]*\\{([^}]*)\\}`),
    )?.[1];
    assert.ok(rule, `badge rule ${state}`);
    return {
      background: rule.match(/background:\s*(#[0-9a-f]{6})/i)[1],
      color: rule.match(/(?<![-\w])color:\s*(#[0-9a-f]{6})/i)?.[1],
    };
  };
  for (const state of ['"fresh"', '"soon"', '"today"']) {
    const { color = token("foreground"), background } = badge(state);
    atLeast(4.5, color, background);
  }
});

test("focus rings reach 3:1 against the surfaces around them", () => {
  const rings = [
    "src/app/globals.css",
    "src/app/pixel-frame.css",
    "src/components/pantry/pantry.module.css",
    "src/app/recipes/new/recipe.module.css",
    "src/components/profile/presentation-slider.module.css",
  ].flatMap((path) =>
    [...read(path).matchAll(/outline:\s*3px solid (#[0-9a-f]{6})/gi)].map(
      (match) => match[1],
    ),
  );
  assert.ok(rings.length >= 5, "check at least the original five focus rings");
  for (const ring of rings) {
    for (const surface of surfaces()) atLeast(3, ring, surface);
  }
});

function splitReducedMotion(css) {
  let reduced = "";
  let rest = "";
  let from = 0;
  const query = /@media \(prefers-reduced-motion: reduce\)\s*\{/g;
  for (let match; (match = query.exec(css)); ) {
    let depth = 1;
    let end = query.lastIndex;
    for (; depth; end++) depth += css[end] === "{" ? 1 : css[end] === "}" ? -1 : 0;
    rest += css.slice(from, match.index);
    reduced += css.slice(query.lastIndex, end - 1);
    from = end;
  }
  return { reduced, rest: rest + css.slice(from) };
}

const selectors = (css, declaration) =>
  [...css.matchAll(/([^{};]+)\{([^{}]*)\}/g)]
    .filter(([, , body]) => declaration.test(body))
    .flatMap(([, list]) => list.split(","))
    .map((selector) => selector.trim().replace(/\s+/g, " "));

test("every CSS animation is switched off for reduced motion", () => {
  const files = readdirSync(new URL("../", import.meta.url), { recursive: true })
    .filter((path) => path.endsWith(".css"))
    .map((path) => `src/${path}`);
  let animated = 0;
  for (const file of files) {
    const { reduced, rest } = splitReducedMotion(read(file));
    const off = new Set(selectors(reduced, /animation:\s*none/));
    for (const selector of selectors(rest, /animation:\s*(?!none)/)) {
      animated++;
      assert.ok(off.has(selector), `${file}: ${selector} still animates`);
    }
  }
  assert.ok(animated > 10, "the stylesheet scan found the known animations");
});
