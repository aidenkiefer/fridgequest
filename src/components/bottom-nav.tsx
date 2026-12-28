"use client";

import Link from "next/link";
import { useSelectedLayoutSegment } from "next/navigation";
import type { ReactNode } from "react";

type Tab = {
  href: string;
  label: string;
  icon: ReactNode;
};

export function BottomNav({ tabs }: { tabs: readonly Tab[] }) {
  const segment = useSelectedLayoutSegment();

  return (
    <nav aria-label="Main" className="kitchen-nav">
      <ul className="kitchen-width">
        {tabs.map(({ href, label, icon }) => (
          <li key={href}>
            <Link
              href={href}
              aria-current={href === `/${segment ?? ""}` ? "page" : undefined}
            >
              {icon}
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
