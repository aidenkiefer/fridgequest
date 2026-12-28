"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

export function HelpLink({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  return (
    <Link
      href="/help"
      className="kitchen-help"
      aria-label="Help"
      aria-current={pathname === "/help" ? "page" : undefined}
    >
      {children}
    </Link>
  );
}
