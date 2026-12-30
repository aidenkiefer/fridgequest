import type { Metadata } from "next";
import { SettingsPanel } from "@/components/settings-panel";

export const metadata: Metadata = { title: "Settings | FridgeQuest" };

export default function SettingsPage() {
  return (
    <section className="mx-auto grid w-full max-w-2xl gap-4">
      <h1 className="font-[family-name:var(--font-display)] text-4xl sm:text-5xl">Settings</h1>
      <SettingsPanel rootPage />
    </section>
  );
}
