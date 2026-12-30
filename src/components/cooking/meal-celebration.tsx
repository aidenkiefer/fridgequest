"use client";

import { useEffect, useRef } from "react";
import { playSound } from "@/lib/sound";
import type { Chef } from "@/lib/profile/chef";
import { CheeringChef } from "./cheering-chef";
import { PixelDish } from "./pixel-dish";
import { button, pixel } from "./styles";
import styles from "./celebration.module.css";

const bits = [
  { left: "8%", delay: "0ms", rest: "18%", color: "#ff695b" },
  { left: "18%", delay: "180ms", rest: "42%", color: "#ffe181" },
  { left: "28%", delay: "90ms", rest: "12%", color: "#6acaff" },
  { left: "39%", delay: "260ms", rest: "55%", color: "#5ed8a2" },
  { left: "51%", delay: "40ms", rest: "28%", color: "#ffbf69" },
  { left: "62%", delay: "210ms", rest: "48%", color: "#ff695b" },
  { left: "73%", delay: "120ms", rest: "16%", color: "#ffe181" },
  { left: "84%", delay: "300ms", rest: "36%", color: "#6acaff" },
  { left: "12%", delay: "340ms", rest: "64%", color: "#5ed8a2" },
  { left: "46%", delay: "150ms", rest: "70%", color: "#ffbf69" },
  { left: "68%", delay: "80ms", rest: "60%", color: "#ff695b" },
  { left: "91%", delay: "240ms", rest: "22%", color: "#ffe181" },
] as const;

export function MealCelebration({
  chef,
  title,
  onContinue,
}: {
  chef: Chef;
  title: string;
  onContinue: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const modal = dialog.current!;
    // showModal keeps Tab inside and makes the page behind inert.
    modal.showModal();
    heading.current?.focus();
    playSound("chime");
    return () => modal.close();
  }, []);

  return (
    <dialog
      ref={dialog}
      className={styles.overlay}
      aria-labelledby="quest-complete"
      onCancel={(event) => {
        event.preventDefault();
        onContinue();
      }}
    >
      <div className={styles.stage}>
        <div className={styles.confetti} aria-hidden="true">
          {bits.map((bit) => (
            <span
              key={`${bit.left}-${bit.delay}`}
              className={styles.bit}
              style={{
                left: bit.left,
                background: bit.color,
                ["--bit" as string]: bit.color,
                ["--delay" as string]: bit.delay,
                ["--rest" as string]: bit.rest,
              }}
            />
          ))}
        </div>
        <h2
          id="quest-complete"
          ref={heading}
          tabIndex={-1}
          className={`${pixel.className} ${styles.stamp}`}
        >
          Quest Complete
        </h2>
        <div className={styles.cast}>
          <CheeringChef chef={chef} />
          <div className={styles.dish}>
            <PixelDish title={title} size={112} caption={false} />
            <span className={`${styles.dishSpark} ${styles.dishSparkA}`} />
            <span className={`${styles.dishSpark} ${styles.dishSparkB}`} />
          </div>
        </div>
        <p className="sr-only" role="status">
          Meal saved. Your chef is cheering.
        </p>
        <button
          type="button"
          className={`${button} w-full max-w-sm bg-[#9be4be]`}
          onClick={onContinue}
        >
          See your meal
        </button>
      </div>
    </dialog>
  );
}
