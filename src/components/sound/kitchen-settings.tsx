"use client";

import { SoundToggle } from "./sound-toggle";
import styles from "./sound.module.css";

// Portable settings block. When the header gear modal is on main, render
// <SoundToggle /> inside that dialog and remove this Help mount.
export function KitchenSettings() {
  return (
    <section className={`${styles.panel} kitchen-card pixel-frame`} aria-labelledby="kitchen-settings-heading">
      <h2 id="kitchen-settings-heading">Kitchen settings</h2>
      <SoundToggle />
    </section>
  );
}
