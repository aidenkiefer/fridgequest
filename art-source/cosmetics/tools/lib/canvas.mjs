// Tiny RGBA canvas helpers. A canvas is { width, height, data: Uint8Array }.
export function makeCanvas(width, height) {
  return { width, height, data: new Uint8Array(width * height * 4) };
}

export function getPixel(canvas, x, y) {
  const at = (y * canvas.width + x) * 4;
  return canvas.data.subarray(at, at + 4);
}

export function setPixel(canvas, x, y, [r, g, b], a = 255) {
  const at = (y * canvas.width + x) * 4;
  canvas.data.set([r, g, b, a], at);
}

export function alphaAt(canvas, x, y) {
  return canvas.data[(y * canvas.width + x) * 4 + 3];
}

export function eachOpaque(canvas, visit) {
  for (let y = 0; y < canvas.height; y += 1) {
    for (let x = 0; x < canvas.width; x += 1) {
      if (alphaAt(canvas, x, y) > 0) visit(x, y);
    }
  }
}

export function bounds(canvas) {
  let box = null;
  eachOpaque(canvas, (x, y) => {
    box = box
      ? [Math.min(box[0], x), Math.min(box[1], y), Math.max(box[2], x), Math.max(box[3], y)]
      : [x, y, x, y];
  });
  return box;
}

// Paint opaque pixels of `top` over `base`. Alpha is binary in this pipeline.
export function overlay(base, top) {
  for (let at = 0; at < top.data.length; at += 4) {
    if (top.data[at + 3] > 0) base.data.set(top.data.subarray(at, at + 4), at);
  }
}

export function fill(canvas, rgb) {
  for (let y = 0; y < canvas.height; y += 1) {
    for (let x = 0; x < canvas.width; x += 1) setPixel(canvas, x, y, rgb);
  }
}

export function clone(canvas) {
  return { ...canvas, data: new Uint8Array(canvas.data) };
}

// Nearest-neighbor resize. Integer scales are exact; other sizes sample pixel centers.
export function resizeNearest(canvas, width, height) {
  const out = makeCanvas(width, height);
  for (let y = 0; y < height; y += 1) {
    const sy = Math.floor(((y + 0.5) * canvas.height) / height);
    for (let x = 0; x < width; x += 1) {
      const sx = Math.floor(((x + 0.5) * canvas.width) / width);
      out.data.set(getPixel(canvas, sx, sy), (y * width + x) * 4);
    }
  }
  return out;
}

export const scaleNearest = (canvas, n) =>
  resizeNearest(canvas, canvas.width * n, canvas.height * n);

export function blit(dst, src, left, top) {
  for (let y = 0; y < src.height; y += 1) {
    for (let x = 0; x < src.width; x += 1) {
      const dx = left + x;
      const dy = top + y;
      if (dx < 0 || dy < 0 || dx >= dst.width || dy >= dst.height) continue;
      if (src.data[(y * src.width + x) * 4 + 3] > 0) {
        dst.data.set(getPixel(src, x, y), (dy * dst.width + dx) * 4);
      }
    }
  }
}
