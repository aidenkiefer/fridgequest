import assert from "node:assert/strict";
import test from "node:test";
import { makeCanvas, setPixel } from "../tools/lib/canvas.mjs";
import { HEIGHT, WIDTH } from "../tools/lib/config.mjs";
import { PALETTES, PATTERNS } from "../tools/lib/palettes.mjs";
import { silhouette, validateItem, validateManifest } from "../tools/lib/validate.mjs";

const ctx = { palettes: PALETTES, patterns: PATTERNS };
const W = [255, 255, 255];

// A good hat front: a 10x4 box with its lower edge at y=14, centered on x=20.
function box(x0, y0, x1, y1) {
  const outline = makeCanvas(WIDTH, HEIGHT);
  const cloth = makeCanvas(WIDTH, HEIGHT);
  for (let y = y0; y < y1; y += 1) {
    for (let x = x0; x < x1; x += 1) {
      const edge = x === x0 || y === y0 || x === x1 - 1 || y === y1 - 1;
      setPixel(edge ? outline : cloth, x, y, [1, 2, 3]);
    }
  }
  return { outline, cloth };
}

const goodItem = () => ({
  slug: "test-hat",
  slot: "hat",
  baseTemplate: "chef-40x44-v1",
  palette: "cream",
  pattern: "plain",
  anchors: { centerX: 20, browY: 14 },
  dimensions: [40, 44],
  source: { kind: "local-test-fixture", label: "x" },
  provenance: { origin: "x", author: "x", status: "x" },
});
const goodLayers = () => ({ front: box(15, 10, 25, 14) });
const check = (change = () => {}, layerChange = () => {}) => {
  const item = goodItem();
  const layers = goodLayers();
  change(item);
  layerChange(layers);
  return validateItem(item, layers, ctx);
};
const has = (errors, text) => assert.ok(errors.some((line) => line.includes(text)), `${text} in ${JSON.stringify(errors)}`);

test("a clean item passes", () => assert.deepEqual(check(), []));

test("silhouette is the outline plus what it encloses", () => {
  const { outline } = box(15, 10, 25, 14);
  assert.equal(silhouette(outline).size, 8 * 2);
});

test("wrong dimensions are rejected", () => {
  has(check((item) => (item.dimensions = [32, 32])), "dimensions");
  has(check(() => {}, (layers) => (layers.front.cloth = makeCanvas(32, 32))), "is 32x32, expected 40x44");
});

test("partial alpha is rejected", () => {
  has(check(() => {}, (layers) => setPixel(layers.front.cloth, 20, 11, W, 128)), "partial alpha at (20,11)");
});

test("mask pixels outside the silhouette are rejected", () => {
  has(check(() => {}, (layers) => setPixel(layers.front.cloth, 2, 2, W)), "outside the outline silhouette at (2,2)");
  has(check(() => {}, (layers) => (layers.front.details = Object.assign(makeCanvas(WIDTH, HEIGHT), {}), setPixel(layers.front.details, 15, 10, W))), "details: 1 mask pixel(s) outside");
});

test("an open outline and uncovered interior are reported", () => {
  has(check(() => {}, (layers) => setPixel(layers.front.outline, 15, 12, [0, 0, 0], 0)), "not a closed shape");
  has(check(() => {}, (layers) => setPixel(layers.front.cloth, 20, 11, W, 0)), "covered by neither cloth nor details");
});

test("light and shade must sit in the cloth and not overlap", () => {
  has(check(() => {}, (layers) => (layers.front.light = makeCanvas(WIDTH, HEIGHT), setPixel(layers.front.light, 20, 11, W), layers.front.shade = makeCanvas(WIDTH, HEIGHT), setPixel(layers.front.shade, 20, 11, W))), "light and shade overlap");
});

test("anchors out of bounds, off-slot, or not matching the art are rejected", () => {
  has(check((item) => (item.anchors.browY = 99)), "out of bounds");
  has(check((item) => (item.anchors.centerX = -2)), "out of bounds");
  has(check((item) => (item.anchors.browY = 4)), "does not match the hat slot");
  has(check((item) => (item.anchors.browY = 15)), "front outline measures 14");
  has(check((item) => delete item.anchors.centerX), "centerX: missing");
  has(check((item) => (item.anchors.wobble = 1)), "not an anchor of the hat slot");
  has(check(() => {}, (layers) => (layers.front = box(10, 10, 25, 14))), "centerX: says 20 but the front outline measures 17.5");
});

test("unknown palette, pattern, slot and template are rejected", () => {
  has(check((item) => (item.palette = "neon")), 'palette: unknown id "neon"');
  has(check((item) => (item.pattern = "zigzag")), 'pattern: unknown id "zigzag"');
  has(check((item) => (item.slot = "shoes")), "unknown slot");
  has(check((item) => (item.baseTemplate = "other")), "baseTemplate");
});

test("missing provenance, source and layers are rejected", () => {
  has(check((item) => delete item.provenance), "provenance.origin: missing");
  has(check((item) => (item.provenance.status = " ")), "provenance.status: missing");
  has(check((item) => delete item.source), "source.kind: missing");
  has(check(() => {}, (layers) => delete layers.front.cloth), "layers.front.cloth: missing");
  has(check(() => {}, (layers) => delete layers.front), "layers.front: missing");
});

test("duplicate slugs are rejected", () => {
  const items = [goodItem(), goodItem()];
  const errors = validateManifest(items, ctx, () => ({ layers: goodLayers() }));
  has(errors, 'duplicate slug "test-hat"');
});


test("apron rear layers and fractional pattern origins are rejected", () => {
  const errors = check((item) => {
    item.slot = "apron";
    item.anchors = { centerX: 20, topY: 30, hemY: 38 };
    item.patternOrigin = [0.5, 0];
  }, (layers) => {
    layers.front = box(15, 30, 25, 38);
    layers.rear = layers.front;
  });
  has(errors, "only hats");
  has(errors, "patternOrigin");
});
