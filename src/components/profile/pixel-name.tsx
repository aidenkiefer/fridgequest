"use client";

import { useEffect, useRef } from "react";

const pixel = 3;

function renderPixelName(
  text: string,
  fontFamily: string,
  color: string,
  size: number,
) {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  const primary = fontFamily.split(",")[0]?.trim() || fontFamily;
  ctx.font = `${size}px ${primary}`;
  const metrics = ctx.measureText(text);
  const pad = pixel;
  const srcW = Math.ceil(metrics.width) + pad * 2;
  const srcH = Math.ceil(size * 1.45) + pad;
  canvas.width = srcW;
  canvas.height = srcH;
  ctx.font = `${size}px ${primary}`;
  ctx.fillStyle = color;
  ctx.textBaseline = "middle";
  ctx.fillText(text, pad, srcH / 2);

  const smallW = Math.max(1, Math.round(srcW / pixel));
  const smallH = Math.max(1, Math.round(srcH / pixel));
  const small = document.createElement("canvas");
  small.width = smallW;
  small.height = smallH;
  const smallCtx = small.getContext("2d");
  if (!smallCtx) return canvas;
  smallCtx.imageSmoothingEnabled = true;
  smallCtx.drawImage(canvas, 0, 0, smallW, smallH);
  const image = smallCtx.getImageData(0, 0, smallW, smallH);
  const [red, green, blue] = hexToRgb(color);
  for (let i = 0; i < image.data.length; i += 4) {
    if (image.data[i + 3] > 90) {
      image.data[i] = red;
      image.data[i + 1] = green;
      image.data[i + 2] = blue;
      image.data[i + 3] = 255;
    } else {
      image.data[i + 3] = 0;
    }
  }
  smallCtx.putImageData(image, 0, 0);

  const big = document.createElement("canvas");
  big.width = smallW * pixel;
  big.height = smallH * pixel;
  const bigCtx = big.getContext("2d");
  if (!bigCtx) return canvas;
  bigCtx.imageSmoothingEnabled = false;
  bigCtx.drawImage(small, 0, 0, big.width, big.height);
  return big;
}

function hexToRgb(color: string): [number, number, number] {
  const value = color.replace("#", "");
  return [
    Number.parseInt(value.slice(0, 2), 16),
    Number.parseInt(value.slice(2, 4), 16),
    Number.parseInt(value.slice(4, 6), 16),
  ];
}

export function PixelName({
  text,
  fontFamily,
  color,
  offsetY = 0,
}: {
  text: string;
  fontFamily: string;
  color: string;
  offsetY?: number;
}) {
  const wrapRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    let cancelled = false;

    async function paint() {
      if (!wrap || !canvas) return;
      const primary = fontFamily.split(",")[0]?.trim() || fontFamily;
      try {
        await document.fonts.load(`48px ${primary}`);
      } catch {
        await document.fonts.ready;
      }
      if (cancelled) return;
      const limit = Math.max(40, wrap.clientWidth);
      const heightLimit = Math.max(24, wrap.clientHeight);
      let size = 48;
      let drawn = renderPixelName(text, fontFamily, color, size);
      while (
        size > 18 &&
        (drawn.width > limit || drawn.height > heightLimit)
      ) {
        size -= 1;
        drawn = renderPixelName(text, fontFamily, color, size);
      }
      canvas.width = drawn.width;
      canvas.height = drawn.height;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(drawn, 0, 0);
    }

    void paint();
    const observer = new ResizeObserver(() => {
      void paint();
    });
    observer.observe(wrap);
    return () => {
      cancelled = true;
      observer.disconnect();
    };
  }, [text, fontFamily, color]);

  return (
    <span
      ref={wrapRef}
      className="flex min-h-0 w-full flex-1 items-center justify-center"
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="max-w-full"
        style={{
          imageRendering: "pixelated",
          transform: offsetY ? `translateY(${offsetY}px)` : undefined,
        }}
      />
      <span className="sr-only">{text}</span>
    </span>
  );
}
