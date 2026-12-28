"use client";

import { useState } from "react";
import { button, card, pixel } from "./styles";

export function FriendCode({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <section className={`${card} flex flex-wrap items-center justify-between gap-3 p-4`}>
      <div>
        <p className="font-mono text-sm font-bold tracking-widest text-muted uppercase">
          Your friend code
        </p>
        <p className={`${pixel.className} text-4xl tracking-widest`}>{code}</p>
      </div>
      <button type="button" className={`${button} bg-[#ffbf69]`} onClick={copy}>
        {copied ? "Copied" : "Copy"}
      </button>
    </section>
  );
}
