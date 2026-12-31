"use client";

import { useLayoutEffect, useRef } from "react";
import { moments, sprites, type Layer, type Moment, type MomentName } from "./reward-moments";

const baseScale = (moment: Moment, layer: Layer) => layer.scale ?? moment.scale;

function pose(moment: Moment, layer: Layer, x: number, y: number, frame: number, scale?: number) {
  const size = baseScale(moment, layer);
  return {
    opacity: 1,
    transform: `translate(${x * moment.scale}px, ${y * moment.scale}px) scale(${(scale ?? size) / size})`,
    backgroundPositionX: `${-frame * sprites[layer.sprite].width * size}px`,
  };
}

const rest = (moment: Moment, layer: Layer) => (layer.still ? pose(moment, layer, ...layer.still) : { opacity: 0 });

/**
 * Plays a reward's effect once when it appears, centered on its nearest positioned parent.
 * It is drawn at rest, so reduced motion only has to skip the playing. Decorative: say what
 * happened in text beside it.
 */
export function RewardMoment({ name, label, delay = 0 }: { name: MomentName; label?: string; delay?: number }) {
  const root = useRef<HTMLSpanElement>(null);
  const moment: Moment = moments[name];

  useLayoutEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const playing = moment.layers.map((layer, at) => {
      const held = { easing: "steps(1, end)" };
      const lasts = moment.lasts + delay;
      return root.current!.children[at].animate(
        [
          ...(layer.steps[0][0] + delay > 0 ? [{ offset: 0, opacity: 0, ...held }] : []),
          ...layer.steps.map(([ms, x, y, frame, scale]) => ({ offset: (ms + delay) / lasts, ...pose(moment, layer, x, y, frame, scale), ...held })),
          ...(layer.until && layer.until < moment.lasts ? [{ offset: (layer.until + delay) / lasts, opacity: 0, ...held }] : []),
          { offset: 1, ...rest(moment, layer) },
        ],
        { duration: lasts },
      );
    });
    return () => playing.forEach((animation) => animation.cancel());
  }, [moment, delay]);

  return (
    <span ref={root} aria-hidden="true" className="pointer-events-none absolute top-1/2 left-1/2 z-10">
      {moment.layers.map((layer, at) => {
        const { src, width, height, frames } = sprites[layer.sprite];
        const size = baseScale(moment, layer);
        return (
          <span
            key={at}
            className="absolute grid place-items-center [image-rendering:pixelated]"
            style={{
              width: width * size,
              height: height * size,
              left: (-width * size) / 2,
              top: (-height * size) / 2,
              background: `url(${src}) 0 0 / ${width * frames * size}px auto no-repeat`,
              ...rest(moment, layer),
            }}
          >
            {layer.label && label}
          </span>
        );
      })}
    </span>
  );
}
