"use client";

import Link, { useLinkStatus } from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

type Tab = {
  href: string;
  label: string;
  icon: ReactNode;
};

function tabIsActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  // Cooking always starts from a recipe and has no tab of its own.
  if (href === "/recipes" && pathname === "/cooking") return true;
  return pathname === href || pathname.startsWith(`${href}/`);
}

function TabPending() {
  const { pending } = useLinkStatus();
  if (!pending) return null;
  return <span className="kitchen-nav-pending" aria-hidden="true" />;
}

function TabLink({ href, label, icon, active }: Tab & { active: boolean }) {
  return (
    <Link href={href} aria-current={active ? "page" : undefined}>
      <TabPending />
      {icon}
      {label}
    </Link>
  );
}

export function BottomNav({ tabs }: { tabs: readonly Tab[] }) {
  const pathname = usePathname();

  return (
    <nav aria-label="Main" className="kitchen-nav">
      <ul className="kitchen-width">
        {tabs.map((tab) => (
          <li key={tab.href}>
            <TabLink {...tab} active={tabIsActive(pathname, tab.href)} />
          </li>
        ))}
      </ul>
    </nav>
  );
}
