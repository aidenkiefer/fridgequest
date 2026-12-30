"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NavigationSprite } from "@/components/navigation-sprite";

export function SettingsGear() {
  const pathname = usePathname();
  return (
    <Link
      href="/settings"
      className="kitchen-settings"
      aria-label="Settings"
      aria-current={pathname === "/settings" ? "page" : undefined}
    >
      <NavigationSprite name="settings" />
    </Link>
  );
}
