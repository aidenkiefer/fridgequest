import { Pixelify_Sans } from "next/font/google";

export const pixel = Pixelify_Sans({ subsets: ["latin"], weight: "700" });

export const card =
  "rounded-2xl border-[3px] border-border bg-card shadow-[0_4px_var(--border)]";

export const button = `${pixel.className} flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl border-[3px] border-border px-3 py-2 text-lg shadow-[0_3px_0_var(--border)] focus-visible:outline-3 focus-visible:outline-offset-4 enabled:active:translate-y-[3px] enabled:active:shadow-none disabled:cursor-default disabled:opacity-50`;

export const primaryLink = `${button} bg-[#ffbf69] active:translate-y-[3px] active:shadow-none`;
