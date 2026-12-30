// Rasterize the first chef (chef-40x44.tsx), which the app drew before the 80x88 template.
//
// 1. The app's TypeScript sources are transpiled in memory with the repo's own
//    `typescript` package and run with React's server renderer. Nothing is copied.
// 2. The resulting SVG is parsed with a small reader for the subset the chef uses
//    (<path> with M/m/H/h/V/v/L/l/Z, fill, and <g transform="translate scale">).
// 3. New pieces go in through the renderer's own apron and hat layers, so the
//    sheet stacks them exactly as the app did.
import { existsSync, readFileSync, statSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { hexToRgb } from "./palettes.mjs";
import { HEIGHT, WIDTH } from "./config.mjs";
import { getPixel, makeCanvas, setPixel } from "./canvas.mjs";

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
  const { ChefAvatar } = load(join(root, "art-source/cosmetics/tools/lib/chef-40x44.tsx"));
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

// One path per color, one run per row. Pixels never overlap, so order is free.
export function layerPaths(canvas) {
  const runs = new Map();
  for (let y = 0; y < canvas.height; y += 1) {
    for (let x = 0; x < canvas.width; ) {
      const [r, g, b, a] = getPixel(canvas, x, y);
      let end = x + 1;
      if (a) {
        while (end < canvas.width && getPixel(canvas, end, y).join() === [r, g, b, a].join()) end += 1;
        const fill = `#${[r, g, b].map((part) => part.toString(16).padStart(2, "0")).join("")}`;
        runs.set(fill, `${runs.get(fill) ?? ""}M${x} ${y}h${end - x}v1h-${end - x}z`);
      }
      x = end;
    }
  }
  return [...runs].map(([fill, d]) => ({ fill, d }));
}

export function renderMarkup(chef, wear = {}) {
  const { React, renderToStaticMarkup, ChefAvatar } = loadApp();
  return renderToStaticMarkup(React.createElement(ChefAvatar, { chef, ...wear }));
}

// `wear` is ChefAvatar's own { apron, hat }: a layer, null for nothing, or
// undefined for the piece the chef has saved.
export function renderElements(chef, wear = {}) {
  const { elements, viewBox } = parseSvg(renderMarkup(chef, wear));
  if (viewBox.join() !== `0,0,${WIDTH},${HEIGHT}`) throw new Error(`Chef viewBox changed: ${viewBox}`);
  return elements;
}

// Rasterize the chef wearing only the given layers (colored 40x44 RGBA canvases).
export function renderChef(chef, { apron, hatRear, hatFront } = {}, stats) {
  const canvas = makeCanvas(WIDTH, HEIGHT);
  const hat = (hatFront || hatRear) && {
    front: hatFront ? layerPaths(hatFront) : [],
    rear: hatRear && layerPaths(hatRear),
  };
  paint(canvas, renderElements(chef, { apron: apron ? layerPaths(apron) : null, hat: hat || null }), stats);
  return canvas;
}

export function renderFull(chef, stats) {
  const canvas = makeCanvas(WIDTH, HEIGHT);
  paint(canvas, renderElements(chef), stats);
  return canvas;
}
