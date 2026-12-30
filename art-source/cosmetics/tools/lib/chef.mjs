// Rasterize the REAL chef renderer (src/components/profile/chef-avatar.tsx) at 40x44.
//
// 1. The app's TypeScript sources are transpiled in memory with the repo's own
//    `typescript` package and run with React's server renderer. Nothing is copied.
// 2. The resulting SVG is parsed with a small reader for the subset the chef uses
//    (<path> with M/m/H/h/V/v/L/l/Z, fill, and <g transform="translate scale">).
// 3. The renderer has no "no apron" or "no hat" option, so the old pieces are
//    cut out of the element list. They are found by diffing renders, and the
//    cut fails loudly if the renderer's structure changes. See README.
import { existsSync, readFileSync, statSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { hexToRgb } from "./palettes.mjs";
import { HEIGHT, WIDTH } from "./config.mjs";
import { makeCanvas, setPixel } from "./canvas.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../../../..");
const repoRequire = createRequire(join(root, "package.json"));

let appModules = null;

function loadApp() {
  if (appModules) return appModules;
  const ts = repoRequire("typescript");
  const cache = new Map();
  const pick = (base) =>
    [base, `${base}.ts`, `${base}.tsx`, join(base, "index.ts")].find(
      (file) => existsSync(file) && statSync(file).isFile(),
    );
  const load = (file) => {
    if (cache.has(file)) return cache.get(file).exports;
    const { outputText } = ts.transpileModule(readFileSync(file, "utf8"), {
      fileName: file,
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
        jsx: ts.JsxEmit.ReactJSX,
      },
    });
    const mod = { exports: {} };
    cache.set(file, mod);
    const localRequire = (spec) => {
      const base = spec.startsWith("@/")
        ? join(root, "src", spec.slice(2))
        : spec.startsWith(".")
          ? resolve(dirname(file), spec)
          : null;
      if (!base) return repoRequire(spec);
      const found = pick(base);
      if (!found) throw new Error(`Cannot resolve ${spec} from ${file}`);
      return load(found);
    };
    new Function("require", "module", "exports", outputText)(localRequire, mod, mod.exports);
    return mod.exports;
  };
  const React = repoRequire("react");
  const { renderToStaticMarkup } = repoRequire("react-dom/server");
  const { ChefAvatar } = load(join(root, "src/components/profile/chef-avatar.tsx"));
  const { looks } = load(join(root, "src/lib/profile/chef.ts"));
  appModules = { React, renderToStaticMarkup, ChefAvatar, looks };
  return appModules;
}

export function chefLooks() {
  return loadApp().looks;
}

export function baseChef(presentation, hairstyle, overrides = {}) {
  const look = chefLooks()[presentation];
  return {
    presentation,
    skin: "latte",
    hairColor: "cocoa",
    eyeColor: "cocoa",
    hairstyle,
    expression: Object.keys(look.expression)[0],
    nameColor: "red",
    personality: "bold",
    apron: "white",
    hat: "toque",
    background: "cream",
    ...overrides,
  };
}

const numbers = (text) => text.match(/[-+]?\d*\.?\d+/g)?.map(Number) ?? [];

// Returns { elements: [{ d, fill, transform }], viewBox }.
export function parseSvg(markup) {
  const svg = /<svg\b([^>]*)>/.exec(markup);
  if (!svg) throw new Error("Renderer output has no <svg>");
  const attr = (text, name) => new RegExp(`\\b${name}="([^"]*)"`).exec(text)?.[1];
  const viewBox = numbers(attr(svg[1], "viewBox") ?? "");
  const inkFill = attr(svg[1], "fill") ?? "#000000";
  const unsupported = /<(rect|circle|ellipse|line|polyline|polygon|use|image|text)\b/.exec(markup);
  if (unsupported) throw new Error(`Chef uses <${unsupported[1]}>, which this rasterizer cannot draw`);
  const elements = [];
  const groups = [];
  for (const [, closing, tag, rest] of markup.matchAll(/<(\/?)(g|path)\b([^>]*)>/g)) {
    if (tag === "g") {
      if (closing) groups.pop();
      else groups.push(attr(rest, "transform") ?? "");
    } else if (!closing) {
      elements.push({
        d: attr(rest, "d"),
        fill: attr(rest, "fill") ?? inkFill,
        transform: groups.filter(Boolean).join(" "),
      });
    }
  }
  return { elements, viewBox };
}

function transformOf(text) {
  let scale = [1, 1];
  let move = [0, 0];
  if (text) {
    const match = /^translate\(([^)]*)\) scale\(([^)]*)\)$/.exec(text.trim());
    if (!match) throw new Error(`Unsupported transform "${text}"`);
    move = numbers(match[1]);
    scale = numbers(match[2]);
  }
  return ([x, y]) => [x * scale[0] + move[0], y * scale[1] + move[1]];
}

// Path data -> closed polygons. Also counts non-integer coordinates.
export function pathPolygons(d, transform, stats = { fractional: 0 }) {
  if (!d || /[^MmLlHhVvZz0-9.,+\s-]/.test(d) || !/^[Mm]/.test(d.trim())) {
    throw new Error(`Unsupported chef path "${d}"`);
  }
  const polygons = [];
  let current = null;
  let at = [0, 0];
  let start = [0, 0];
  const move = (point) => {
    at = point;
    current.push(transform(point));
  };
  for (const [, cmd, args] of d.matchAll(/([MmLlHhVvZz])([^MmLlHhVvZz]*)/g)) {
    const n = numbers(args);
    stats.fractional += n.filter((value) => !Number.isInteger(value)).length;
    const lower = cmd.toLowerCase();
    const rel = cmd === lower;
    const pairs = lower === "m" || lower === "l";
    if (args.replace(/[-+]?\d*\.?\d+|[\s,]/g, "") || (lower === "z" ? n.length : !n.length || (pairs && n.length % 2))) {
      throw new Error(`Invalid chef path arguments for ${cmd}`);
    }
    if (lower === "z") {
      if (current) polygons.push(current);
      current = null;
      at = start;
      continue;
    }
    if (lower === "m") {
      if (current) polygons.push(current);
      current = [];
      const first = rel ? [at[0] + n[0], at[1] + n[1]] : [n[0], n[1]];
      start = first;
      move(first);
      for (let i = 2; i < n.length; i += 2) move(rel ? [at[0] + n[i], at[1] + n[i + 1]] : [n[i], n[i + 1]]);
    } else if (lower === "h") {
      for (const v of n) move([rel ? at[0] + v : v, at[1]]);
    } else if (lower === "v") {
      for (const v of n) move([at[0], rel ? at[1] + v : v]);
    } else {
      for (let i = 0; i < n.length; i += 2) move(rel ? [at[0] + n[i], at[1] + n[i + 1]] : [n[i], n[i + 1]]);
    }
  }
  if (current) polygons.push(current);
  return polygons;
}

function inside(polygons, px, py) {
  let winding = 0;
  for (const poly of polygons) {
    for (let i = 0; i < poly.length; i += 1) {
      const [x1, y1] = poly[i];
      const [x2, y2] = poly[(i + 1) % poly.length];
      if (y1 <= py !== y2 <= py) {
        const x = x1 + ((py - y1) / (y2 - y1)) * (x2 - x1);
        if (x > px) winding += y2 > y1 ? 1 : -1;
      }
    }
  }
  return winding !== 0;
}

// Paint elements in order onto `canvas`, sampling each pixel center (SVG fill).
export function paint(canvas, elements, stats) {
  for (const { d, fill, transform } of elements) {
    const polygons = pathPolygons(d, transformOf(transform), stats);
    const rgb = hexToRgb(fill);
    for (let y = 0; y < canvas.height; y += 1) {
      for (let x = 0; x < canvas.width; x += 1) {
        if (inside(polygons, x + 0.5, y + 0.5)) setPixel(canvas, x, y, rgb);
      }
    }
  }
}

export function renderElements(chef) {
  const { React, renderToStaticMarkup, ChefAvatar } = loadApp();
  const { elements, viewBox } = parseSvg(renderToStaticMarkup(React.createElement(ChefAvatar, { chef })));
  if (viewBox.join() !== `0,0,${WIDTH},${HEIGHT}`) throw new Error(`Chef viewBox changed: ${viewBox}`);
  return elements;
}

const same = (a, b) => a.d === b.d && a.fill === b.fill && a.transform === b.transform;
const commonPrefix = (lists) => {
  let n = 0;
  while (lists.every((list) => list[n] && same(list[n], lists[0][n]))) n += 1;
  return n;
};

// The chef cut into three runs so new layers can be spliced in render order:
//   head   body, hands, face (with the old apron removed)
//   hair   everything between the face and the old hat
// plus the indexes where the apron goes and where a rear hat layer goes.
export function chefParts(chef) {
  const withApron = (apron) => renderElements({ ...chef, apron });
  const withHat = (hat) => renderElements({ ...chef, hat });
  const full = renderElements(chef);

  const hatRuns = ["toque", "baker", "bandana"].map(withHat);
  const hatStart = commonPrefix(hatRuns);
  const hatTail = full.length - hatStart;
  if (hatTail !== 3 || hatRuns.some((run) => run.length - hatStart !== 3)) {
    throw new Error("Cannot locate the old hat in the renderer output");
  }

  const [white, berry] = [withApron("white"), withApron("strawberry")];
  const apronAt = white.findIndex((element, i) => !same(element, berry[i]));
  const knot = white[apronAt + 2];
  if (apronAt < 0 || white[apronAt + 1].fill === berry[apronAt + 1].fill || !knot || !knot.d.startsWith("M17 33") || !same(knot, berry[apronAt + 2])) {
    throw new Error("Cannot locate the old apron (hem, cloth, knot) in the renderer output");
  }

  // Buzz already uses the renderer's fallback hair, so an unknown hairstyle
  // does not give a reliable boundary. Compare real, differing hairstyles.
  const hairRuns = ["bob", "braids", "buzz"].map((hairstyle) => renderElements({ ...chef, hairstyle }));
  const hairAt = commonPrefix([full, ...hairRuns]);
  if (hairAt <= apronAt + 2 || hairAt >= hatStart) throw new Error("Cannot locate where the hair starts");

  const body = full.filter((_, i) => i < hatStart && (i < apronAt || i > apronAt + 2));
  return {
    elements: body,
    apronAt,
    hairAt: hairAt - 3,
    stripped: { hat: hatTail, apron: 3 },
  };
}

// Rasterize the chef with the old apron and hat removed and optional layers
// (colored 40x44 RGBA canvases) spliced in: apron over the body, hatRear behind
// the hair, hatFront over everything.
export function renderChef(chef, { apron, hatRear, hatFront } = {}, stats) {
  const { elements, apronAt, hairAt } = chefParts(chef);
  const canvas = makeCanvas(WIDTH, HEIGHT);
  const stamp = (layer) => {
    if (!layer) return;
    for (let at = 0; at < layer.data.length; at += 4) {
      if (layer.data[at + 3]) canvas.data.set(layer.data.subarray(at, at + 4), at);
    }
  };
  paint(canvas, elements.slice(0, apronAt), stats);
  stamp(apron);
  paint(canvas, elements.slice(apronAt, hairAt), stats);
  stamp(hatRear);
  paint(canvas, elements.slice(hairAt), stats);
  stamp(hatFront);
  return canvas;
}

export function renderFull(chef, stats) {
  const canvas = makeCanvas(WIDTH, HEIGHT);
  paint(canvas, renderElements(chef), stats);
  return canvas;
}
