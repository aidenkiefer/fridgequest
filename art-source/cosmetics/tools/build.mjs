// Cosmetic asset pilot build. LOCAL TEST FIXTURES ONLY, not approved art.
//   node art-source/cosmetics/tools/build.mjs            write art-source/cosmetics/out/
//   node art-source/cosmetics/tools/build.mjs --check    verify out/ is up to date
// Add --manifest <file> to build another manifest (layer paths and out/ sit beside it).
// Exits 1 with a plain message when the manifest or any layer is invalid.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { overlay, makeCanvas, scaleNearest } from "./lib/canvas.mjs";
import { colorizePart } from "./lib/compose.mjs";
import { OPTIONAL_ROLES, PARTS, REQUIRED_ROLES } from "./lib/config.mjs";
import { PALETTES, PATTERNS } from "./lib/palettes.mjs";
import { decodePng, encodePng } from "./lib/png.mjs";
import { validateManifest } from "./lib/validate.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const PREVIEW_SCALE = 8;

export function loadManifest(file = join(root, "manifest.json")) {
  return JSON.parse(readFileSync(file, "utf8"));
}

// Reads every layer PNG an item names. Missing or unreadable files become errors.
export function loadLayers(item, base = root) {
  const layers = {};
  const errors = [];
  for (const [part, roles] of Object.entries(item.layers ?? {})) {
    if (!PARTS.includes(part)) {
      errors.push(`layers.${part}: unknown part (expected ${PARTS.join(" or ")})`);
      continue;
    }
    layers[part] = {};
    for (const [role, path] of Object.entries(roles)) {
      if (![...REQUIRED_ROLES, ...OPTIONAL_ROLES].includes(role)) {
        errors.push(`layers.${part}.${role}: unknown role`);
        continue;
      }
      const file = join(base, path);
      if (!existsSync(file)) {
        errors.push(`layers.${part}.${role}: file not found (${path})`);
        continue;
      }
      try {
        layers[part][role] = decodePng(readFileSync(file));
      } catch (error) {
        errors.push(`layers.${part}.${role}: ${path}: ${error.message}`);
      }
    }
  }
  return { layers, errors };
}

export function colorItem(item, layers) {
  const make = (part) =>
    part ? colorizePart(part, PALETTES[item.palette], PATTERNS[item.pattern], item.patternOrigin ?? [0, 0]) : undefined;
  return { front: make(layers.front), rear: make(layers.rear) };
}

const sha = (canvas) => createHash("sha256").update(canvas.data).digest("hex").slice(0, 16);

// Everything the build produces, as Map(path -> canvas | string).
export async function buildOutputs(manifest, base = root) {
  const ctx = { palettes: PALETTES, patterns: PATTERNS };
  const loaded = new Map(manifest.items.map((item) => [item.slug, loadLayers(item, base)]));
  const errors = validateManifest(manifest.items, ctx, (item) => loaded.get(item.slug));
  const bySlug = new Map(manifest.items.map((item) => [item.slug, item]));
  const outfitIds = new Set();
  for (const outfit of manifest.outfits ?? []) {
    if (typeof outfit.id !== "string" || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(outfit.id)) {
      errors.push(`outfit ${outfit.id}: id must be lowercase words joined by hyphens`);
    } else if (outfitIds.has(outfit.id)) {
      errors.push(`outfit ${outfit.id}: duplicate id`);
    }
    outfitIds.add(outfit.id);
    if (bySlug.get(outfit.apron)?.slot !== "apron") errors.push(`outfit ${outfit.id}: apron "${outfit.apron}" is not an apron item`);
    if (bySlug.get(outfit.hat)?.slot !== "hat") errors.push(`outfit ${outfit.id}: hat "${outfit.hat}" is not a hat item`);
  }
  if (errors.length) return { errors };

  const files = new Map();
  const colored = new Map();
  const index = { notice: manifest._notice, items: {}, sheets: {} };
  for (const item of manifest.items) {
    const { front, rear } = colorItem(item, loaded.get(item.slug).layers);
    colored.set(item.slug, { front, rear });
    const entry = { slot: item.slot, palette: item.palette, pattern: item.pattern, anchors: item.anchors, files: {} };
    files.set(`${item.slug}.front.png`, front);
    entry.files.front = { path: `${item.slug}.front.png`, pixels: sha(front) };
    const preview = makeCanvas(front.width, front.height);
    if (rear) {
      files.set(`${item.slug}.rear.png`, rear);
      entry.files.rear = { path: `${item.slug}.rear.png`, pixels: sha(rear) };
      overlay(preview, rear);
    }
    overlay(preview, front);
    files.set(`${item.slug}.preview-${PREVIEW_SCALE}x.png`, scaleNearest(preview, PREVIEW_SCALE));
    entry.files.preview = `${item.slug}.preview-${PREVIEW_SCALE}x.png`;
    index.items[item.slug] = entry;
  }

  if ((manifest.outfits ?? []).length) {
    const { contactSheet, combos, smallest } = await import("./lib/sheet.mjs");
    const stats = { fractional: 0 };
    for (const outfit of manifest.outfits) {
      const hat = colored.get(outfit.hat);
      const sheet = contactSheet(outfit.id.toUpperCase(), {
        apron: colored.get(outfit.apron).front,
        hatRear: hat.rear,
        hatFront: hat.front,
      }, stats);
      files.set(`contact-sheet-${outfit.id}.png`, sheet);
      index.sheets[outfit.id] = { path: `contact-sheet-${outfit.id}.png`, apron: outfit.apron, hat: outfit.hat, pixels: sha(sheet) };
    }
    index.registration = {
      combos: combos().length,
      fractionalCoordinatesInChefPaths: stats.fractional,
      smallestAppSizePx: smallest,
    };
  }
  files.set("index.json", `${JSON.stringify(index, null, 2)}\n`);
  return { files, errors: [] };
}

function listOut(dir) {
  return existsSync(dir) ? readdirSync(dir).filter((name) => /\.(png|json)$/.test(name)).sort() : [];
}

export async function main(argv) {
  const check = argv.includes("--check");
  const at = argv.indexOf("--manifest");
  const manifestFile = at >= 0 ? resolve(argv[at + 1]) : join(root, "manifest.json");
  const out = at >= 0 ? join(dirname(manifestFile), "out") : join(root, "out");
  const { files, errors } = await buildOutputs(loadManifest(manifestFile), dirname(manifestFile));
  if (errors.length) {
    console.error(`cosmetics build FAILED with ${errors.length} problem(s):`);
    for (const line of errors) console.error(`  - ${line}`);
    return 1;
  }
  if (check) {
    const problems = [];
    for (const [name, content] of files) {
      const file = join(out, name);
      if (!existsSync(file)) problems.push(`missing: out/${name}`);
      else if (typeof content === "string") {
        if (readFileSync(file, "utf8") !== content) problems.push(`out of date: out/${name}`);
      } else {
        const have = decodePng(readFileSync(file));
        const same = have.width === content.width && have.height === content.height && Buffer.compare(Buffer.from(have.data), Buffer.from(content.data)) === 0;
        if (!same) problems.push(`out of date: out/${name}`);
      }
    }
    for (const name of listOut(out)) if (!files.has(name)) problems.push(`unexpected file: out/${name}`);
    if (problems.length) {
      console.error(`cosmetics output is stale (run: node art-source/cosmetics/tools/build.mjs)`);
      for (const line of problems) console.error(`  - ${line}`);
      return 1;
    }
    console.log(`cosmetics output up to date (${files.size} files)`);
    return 0;
  }
  mkdirSync(out, { recursive: true });
  for (const name of listOut(out)) if (!files.has(name)) rmSync(join(out, name));
  for (const [name, content] of files) {
    writeFileSync(join(out, name), typeof content === "string" ? content : encodePng(content));
  }
  console.log(`wrote ${files.size} files to ${relative(process.cwd(), out) || "."}`);
  return 0;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  process.exit(await main(process.argv.slice(2)));
}
