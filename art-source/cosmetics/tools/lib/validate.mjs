// Validation for cosmetic items. Every function returns a list of plain-English
// problems; an empty list means the item is good. Nothing here touches the disk.
import { HEIGHT, OPTIONAL_ROLES, REQUIRED_ROLES, REQUIRED_TEXT, SLOT_ANCHORS, TEMPLATE, WIDTH } from "./config.mjs";
import { alphaAt, bounds } from "./canvas.mjs";

const key = (x, y) => y * WIDTH + x;

// Silhouette = outline plus everything it encloses. Flood fill from the border
// through non-outline pixels; whatever the fill cannot reach is interior.
export function silhouette(outline) {
  const { width, height } = outline;
  const outside = new Uint8Array(width * height);
  const stack = [];
  const push = (x, y) => {
    if (x < 0 || y < 0 || x >= width || y >= height) return;
    const at = y * width + x;
    if (outside[at] || alphaAt(outline, x, y) > 0) return;
    outside[at] = 1;
    stack.push([x, y]);
  };
  for (let x = 0; x < width; x += 1) {
    push(x, 0);
    push(x, height - 1);
  }
  for (let y = 0; y < height; y += 1) {
    push(0, y);
    push(width - 1, y);
  }
  while (stack.length) {
    const [x, y] = stack.pop();
    push(x + 1, y);
    push(x - 1, y);
    push(x, y + 1);
    push(x, y - 1);
  }
  const interior = new Set();
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (!outside[y * width + x] && alphaAt(outline, x, y) === 0) interior.add(key(x, y));
    }
  }
  return interior;
}

function pixelsOf(layer, test = () => true) {
  const found = new Set();
  for (let y = 0; y < layer.height; y += 1) {
    for (let x = 0; x < layer.width; x += 1) {
      if (alphaAt(layer, x, y) > 0 && test(x, y)) found.add(key(x, y));
    }
  }
  return found;
}

const where = (set, limit = 4) => {
  const spots = [...set].slice(0, limit).map((at) => `(${at % WIDTH},${Math.floor(at / WIDTH)})`);
  return `${spots.join(" ")}${set.size > limit ? ` and ${set.size - limit} more` : ""}`;
};

function checkPart(name, part, errors) {
  const roles = [...REQUIRED_ROLES, ...OPTIONAL_ROLES];
  for (const role of roles) {
    const layer = part[role];
    if (!layer) continue;
    const label = `${name}/${role}`;
    if (layer.width !== WIDTH || layer.height !== HEIGHT) {
      errors.push(`${label}: is ${layer.width}x${layer.height}, expected ${WIDTH}x${HEIGHT}`);
      return;
    }
    const partial = [];
    for (let y = 0; y < HEIGHT; y += 1) {
      for (let x = 0; x < WIDTH; x += 1) {
        const alpha = alphaAt(layer, x, y);
        if (alpha !== 0 && alpha !== 255) partial.push(key(x, y));
      }
    }
    if (partial.length) errors.push(`${label}: partial alpha at ${where(new Set(partial))}`);
  }
  if (!part.outline || !part.cloth || errors.some((line) => line.startsWith(`${name}/`))) return;

  const inside = silhouette(part.outline);
  if (inside.size === 0) {
    errors.push(`${name}/outline: encloses no pixels (outline is not a closed shape)`);
    return;
  }
  const cloth = pixelsOf(part.cloth);
  const details = part.details ? pixelsOf(part.details) : new Set();
  const stray = (set) => new Set([...set].filter((at) => !inside.has(at)));
  for (const [role, set] of [["cloth", cloth], ["light", pixelsOf(part.light ?? emptyLike())], ["shade", pixelsOf(part.shade ?? emptyLike())], ["details", details]]) {
    const outside = stray(set);
    if (outside.size) errors.push(`${name}/${role}: ${outside.size} mask pixel(s) outside the outline silhouette at ${where(outside)}`);
  }
  const light = pixelsOf(part.light ?? emptyLike());
  const shade = pixelsOf(part.shade ?? emptyLike());
  for (const [role, set] of [["light", light], ["shade", shade]]) {
    const loose = new Set([...set].filter((at) => !cloth.has(at)));
    if (loose.size) errors.push(`${name}/${role}: ${loose.size} pixel(s) not inside the cloth mask at ${where(loose)}`);
  }
  const both = new Set([...light].filter((at) => shade.has(at)));
  if (both.size) errors.push(`${name}: light and shade overlap at ${where(both)}`);
  const holes = new Set([...inside].filter((at) => !cloth.has(at) && !details.has(at)));
  if (holes.size) errors.push(`${name}: ${holes.size} interior pixel(s) covered by neither cloth nor details at ${where(holes)}`);
}

function emptyLike() {
  return { width: WIDTH, height: HEIGHT, data: new Uint8Array(WIDTH * HEIGHT * 4) };
}

function checkAnchors(item, front, errors) {
  const expected = SLOT_ANCHORS[item.slot];
  const anchors = item.anchors;
  if (!anchors || typeof anchors !== "object") {
    errors.push("anchors: missing");
    return;
  }
  for (const [name, [min, max]] of Object.entries(expected)) {
    const value = anchors[name];
    const axis = name.endsWith("X") ? WIDTH : HEIGHT;
    if (!Number.isInteger(value)) {
      errors.push(`anchors.${name}: missing or not an integer`);
    } else if (value < 0 || value > axis) {
      errors.push(`anchors.${name}: ${value} is out of bounds (0..${axis})`);
    } else if (value < min || value > max) {
      errors.push(`anchors.${name}: ${value} does not match the ${item.slot} slot (expected ${min === max ? min : `${min}..${max}`})`);
    }
  }
  for (const name of Object.keys(anchors)) {
    if (!(name in expected)) errors.push(`anchors.${name}: not an anchor of the ${item.slot} slot`);
  }
  const box = front?.outline && front.outline.width === WIDTH ? bounds(front.outline) : null;
  if (!box) return;
  const [minX, minY, maxX, maxY] = box;
  const actual = { centerX: (minX + maxX + 1) / 2, topY: minY, hemY: maxY + 1, browY: maxY + 1 };
  for (const name of Object.keys(expected)) {
    if (Number.isInteger(anchors[name]) && anchors[name] !== actual[name]) {
      errors.push(`anchors.${name}: says ${anchors[name]} but the front outline measures ${actual[name]}`);
    }
  }
}

function missingText(group, fields, item, errors) {
  const record = item[group];
  for (const field of fields) {
    if (typeof record?.[field] !== "string" || !record[field].trim()) {
      errors.push(`${group}.${field}: missing`);
    }
  }
}

// ctx: { palettes, patterns }. `layers` is { front: { outline, cloth, ... }, rear? }.
export function validateItem(item, layers, ctx) {
  const errors = [];
  if (typeof item.slug !== "string" || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(item.slug)) {
    errors.push("slug: must be lowercase words joined by hyphens");
  }
  if (!Object.hasOwn(SLOT_ANCHORS, item.slot)) {
    errors.push(`slot: unknown slot "${item.slot}" (expected ${Object.keys(SLOT_ANCHORS).join(" or ")})`);
  }
  if (item.baseTemplate !== TEMPLATE) errors.push(`baseTemplate: "${item.baseTemplate}" is not ${TEMPLATE}`);
  if (!Array.isArray(item.dimensions) || item.dimensions[0] !== WIDTH || item.dimensions[1] !== HEIGHT) {
    errors.push(`dimensions: ${JSON.stringify(item.dimensions)} must be [${WIDTH}, ${HEIGHT}]`);
  }
  if (!Object.hasOwn(ctx.palettes, item.palette)) errors.push(`palette: unknown id "${item.palette}"`);
  if (!Object.hasOwn(ctx.patterns, item.pattern)) errors.push(`pattern: unknown id "${item.pattern}"`);
  for (const [group, fields] of Object.entries(REQUIRED_TEXT)) missingText(group, fields, item, errors);
  if (!layers?.front) errors.push("layers.front: missing");
  if (layers?.rear && item.slot !== "hat") errors.push("layers.rear: only hats can have a rear layer");
  if (item.patternOrigin !== undefined &&
    (!Array.isArray(item.patternOrigin) || item.patternOrigin.length !== 2 ||
      !item.patternOrigin.every(Number.isSafeInteger))) {
    errors.push("patternOrigin: expected two integer coordinates");
  }
  for (const [name, part] of Object.entries(layers ?? {})) {
    for (const role of REQUIRED_ROLES) {
      if (!part[role]) errors.push(`layers.${name}.${role}: missing`);
    }
    checkPart(name, part, errors);
  }
  if (Object.hasOwn(SLOT_ANCHORS, item.slot)) checkAnchors(item, layers?.front, errors);
  return errors;
}

export function validateManifest(items, ctx, loadLayers = () => ({})) {
  const errors = [];
  const seen = new Set();
  for (const item of items) {
    const found = [];
    if (seen.has(item.slug)) found.push(`slug: duplicate slug "${item.slug}"`);
    seen.add(item.slug);
    const loaded = loadLayers(item);
    found.push(...(loaded.errors ?? []));
    found.push(...validateItem(item, loaded.layers, ctx));
    errors.push(...found.map((line) => `${item.slug ?? "(no slug)"}: ${line}`));
  }
  return errors;
}
