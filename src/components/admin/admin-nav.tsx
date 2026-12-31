"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const pages = [
  ["/admin", "Users"],
  ["/admin/loot", "Loot boxes"],
  ["/admin/cosmetics", "Cosmetics"],
  ["/admin/shop", "Shop"],
  ["/admin/quests", "Quests"],
  ["/admin/reports", "Reports"],
] as const;

export function AdminNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Admin" className="flex flex-wrap gap-2">
      {pages.map(([href, label]) => (
        <Link
          key={href}
          href={href}
          aria-current={pathname === href ? "page" : undefined}
          className="inline-flex min-h-11 items-center rounded-xl border-2 border-border bg-card px-3 font-bold hover:bg-[#fff0bd] aria-[current=page]:bg-[#ffd476]"
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
