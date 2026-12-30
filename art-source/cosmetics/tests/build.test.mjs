import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import test from "node:test";
import { parseSvg, pathPolygons } from "../tools/lib/chef.mjs";
import { fileURLToPath } from "node:url";
import { buildOutputs, loadManifest } from "../tools/build.mjs";
import { encodePng, decodePng } from "../tools/lib/png.mjs";
import { baseChef, chefLooks, layerPaths, renderChef, renderElements, renderFull } from "../tools/lib/chef.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const build = join(root, "tools", "build.mjs");

test("png codec round-trips", () => {
  const canvas = { width: 3, height: 2, data: Uint8Array.from({ length: 24 }, (_, i) => (i * 37) % 256) };
  const back = decodePng(encodePng(canvas));
  assert.deepEqual([back.width, back.height, Buffer.from(back.data)], [3, 2, Buffer.from(canvas.data)]);
});

test("the committed manifest validates and builds identical pixels twice", async () => {
  const manifest = { ...loadManifest(), outfits: [] };
  const a = await buildOutputs(manifest);
  const b = await buildOutputs(manifest);
  assert.deepEqual(a.errors, []);
  assert.equal(a.files.size, 8 * 2 + 4 + 1, "front + preview per item, 4 rears, index");
  for (const [name, content] of a.files) {
    const other = b.files.get(name);
    assert.ok(typeof content === "string" ? content === other : Buffer.compare(encodePng(content), encodePng(other)) === 0, name);
  }
});

test("a bare chef has no apron or hat, and registers to whole pixels", () => {
  const stats = { fractional: 0 };
  const chef = baseChef("woman", "bob");
  assert.equal(renderElements(chef).length - renderElements(chef, { apron: null, hat: null }).length, 6);
  const bare = renderChef(chef, {}, stats);
  const full = renderFull(chef, stats);
  assert.equal(stats.fractional, 0);
  // The old toque lives above y=14: the bare chef has nothing there.
  const top = (canvas) => canvas.data.slice(0, 40 * 9 * 4).some((value, i) => i % 4 === 3 && value);
  assert.equal(top(full), true);
  assert.equal(top(bare), false);
});

test("the CLI exits non-zero with a clear message on a bad fixture", () => {
  const dir = mkdtempSync(join(tmpdir(), "cosmetics-"));
  try {
    cpSync(join(root, "fixtures"), join(dir, "fixtures"), { recursive: true });
    const manifest = { ...loadManifest(), outfits: [] };
    manifest.items = manifest.items.slice(0, 2);
    manifest.items[1].slug = manifest.items[0].slug;
    manifest.items[1].layers.front.cloth = "fixtures/nope.png";
    writeFileSync(join(dir, "manifest.json"), JSON.stringify(manifest));
    const run = spawnSync(process.execPath, [build, "--manifest", join(dir, "manifest.json")], { encoding: "utf8" });
    assert.equal(run.status, 1);
    assert.match(run.stderr, /FAILED/);
    assert.match(run.stderr, /duplicate slug/);
    assert.match(run.stderr, /file not found \(fixtures\/nope\.png\)/);
    // and a good manifest passes through the same CLI and stays stable under --check
    manifest.items = manifest.items.slice(0, 1);
    writeFileSync(join(dir, "manifest.json"), JSON.stringify(manifest));
    execFileSync(process.execPath, [build, "--manifest", join(dir, "manifest.json")]);
    const first = readFileSync(join(dir, "out", `${manifest.items[0].slug}.front.png`));
    execFileSync(process.execPath, [build, "--check", "--manifest", join(dir, "manifest.json")]);
    execFileSync(process.execPath, [build, "--manifest", join(dir, "manifest.json")]);
    assert.deepEqual(readFileSync(join(dir, "out", `${manifest.items[0].slug}.front.png`)), first);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("a chef shape the rasterizer cannot draw is an error, not a silent gap", () => {
  assert.throws(() => parseSvg('<svg viewBox="0 0 40 44"><rect width="4" height="4"/></svg>'), /<rect>/);
});


test("each layer takes its own place: apron under the head, rear hat under the hair, front on top", () => {
  const solid = (fill) => [{ fill, d: "M0 0h40v44h-40z" }];
  const [apron, rear, front] = ["#010101", "#020202", "#030303"].map(solid);
  for (const [presentation, look] of Object.entries(chefLooks())) {
    let head;
    for (const hairstyle of Object.keys(look.hairstyle)) {
      const chef = baseChef(presentation, hairstyle);
      const bare = renderElements(chef, { apron: null, hat: null });
      const worn = renderElements(chef, { apron, hat: { front, rear } });
      const at = (fill) => worn.findIndex((element) => element.fill === fill);
      assert.equal(at("#010101"), 3, "after the body, jacket and hands");
      assert.equal(at("#030303"), worn.length - 1, hairstyle);
      // Everything before the rear hat is the same for every hairstyle, so only hair is above it.
      const below = worn.slice(0, at("#020202"));
      assert.deepEqual(below, (head ??= below), hairstyle);
      assert.ok(at("#030303") - at("#020202") > 1, hairstyle);
      assert.deepEqual(worn.filter(({ fill }) => !/^#0[123]0[123]0[123]$/.test(fill)), bare);
      // The saved hat and apron stay when only the other one is replaced.
      assert.equal(renderElements(chef, { apron: null }).length, renderElements(chef).length - 3);
      assert.equal(renderElements(chef, { hat: null }).length, renderElements(chef).length - 3);
    }
  }
});

test("layer paths draw back to the same pixels", () => {
  const { width, height } = { width: 40, height: 44 };
  const layer = { width, height, data: new Uint8Array(width * height * 4) };
  for (let i = 0; i < width * height; i += 1) {
    if (i % 7 && i % 3) layer.data.set([(i >> 3) % 5, 40, 200, 255], i * 4);
  }
  const bare = renderChef(baseChef("man", "fade"));
  const worn = renderChef(baseChef("man", "fade"), { hatFront: layer });
  for (let at = 0; at < layer.data.length; at += 4) {
    const want = layer.data[at + 3] ? layer.data : bare.data;
    assert.deepEqual(worn.data.slice(at, at + 4), want.slice(at, at + 4));
  }
  assert.ok(layerPaths(layer).every(({ fill, d }) => /^#[0-9a-f]{6}$/.test(fill) && d.startsWith("M")));
});

test("a rear hat layer sits behind Buzz, which uses fallback hair", () => {
  const chef = baseChef("man", "buzz");
  const rear = { width: 40, height: 44, data: new Uint8Array(40 * 44 * 4).fill(255) };
  const bare = renderChef(chef);
  const layered = renderChef(chef, { hatRear: rear });
  const hairPixel = (14 * 40 + 20) * 4;
  assert.deepEqual(layered.data.slice(hairPixel, hairPixel + 4), bare.data.slice(hairPixel, hairPixel + 4));
  assert.deepEqual(layered.data.slice(0, 4), rear.data.slice(0, 4));
});

test("duplicate and unsafe outfit IDs are rejected before export", async () => {
  const manifest = loadManifest();
  const first = manifest.outfits[0];
  manifest.outfits = [first, first, { ...first, id: "../escape" }];
  const { errors } = await buildOutputs(manifest);
  assert.match(errors.join("\n"), /duplicate id/);
  assert.match(errors.join("\n"), /id must be lowercase/);
});

test("unsupported SVG path commands fail instead of being read as line coordinates", () => {
  assert.throws(() => pathPolygons("M1 1 C2 2 3 3 4 4 Z", (point) => point), /Unsupported chef path/);
});
