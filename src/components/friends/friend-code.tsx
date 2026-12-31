"use client";

import { useState } from "react";
import { PixelImage } from "@/components/art/pixel-image";
import skin from "@/components/art/pixel-button.module.css";
import { pixel } from "./styles";

export function FriendCode({ code }: { code: string }) {
  const [notice, setNotice] = useState("");

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setNotice("Friend code copied.");
    } catch {
      setNotice("Couldn’t copy. Select the code to copy it manually.");
    }
  }

  return (
    <section className="flex flex-wrap items-center justify-between gap-3 border-t border-border/25 pt-4">
      <div>
        <p className="font-mono text-sm font-bold tracking-widest text-muted uppercase">
          Your friend code
        </p>
        <p className={`${pixel.className} text-4xl tracking-widest`}>{code}</p>
      </div>
      <button type="button" className={`${pixel.className} ${skin.button} text-lg`} onClick={copy}>
        <PixelImage src={`/art/ui-kit/actions/${notice === "Friend code copied." ? "step-check" : "copy-code"}.png`} width={32} />
        {notice === "Friend code copied." ? "Copied" : "Copy"}
      </button>
      <p role="status" className="basis-full text-sm empty:hidden">{notice}</p>
    </section>
  );
}
