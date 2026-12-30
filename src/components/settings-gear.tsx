"use client";

import { usePathname } from "next/navigation";
import { KitchenDialog } from "@/components/kitchen-dialog";
import { NavigationSprite } from "@/components/navigation-sprite";
import { SettingsPanel } from "@/components/settings-panel";

export function SettingsGear() {
  const pathname = usePathname();
  if (pathname === "/settings") {
    return <span className="kitchen-settings" aria-current="page" aria-label="Settings"><NavigationSprite name="settings" /></span>;
  }
  return (
    <KitchenDialog key={pathname} title="Settings" buttonLabel="Settings" buttonClass="kitchen-settings"
      buttonText={<NavigationSprite name="settings" />}>
      <SettingsPanel />
    </KitchenDialog>
  );
}
