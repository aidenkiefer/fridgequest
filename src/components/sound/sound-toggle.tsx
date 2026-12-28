"use client";

import { useSound } from "./sound-provider";
import styles from "./sound.module.css";

// Drop this into the gear settings modal when that lands.
export function SoundToggle() {
  const { on, setOn } = useSound();

  return (
    <button
      type="button"
      className={styles.toggle}
      aria-pressed={on}
      onClick={() => setOn(!on)}
    >
      <span className={styles.knob} data-on={on ? "true" : "false"} aria-hidden />
      {on ? "Sounds on" : "Sounds off"}
    </button>
  );
}
