import type { ReactNode } from "react";
import Link from "next/link";
import { BottomNav } from "@/components/bottom-nav";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-full flex-1 flex-col">
      <header className="border-b-4 border-border bg-card px-4 py-3">
        <div className="mx-auto flex max-w-3xl items-center justify-between">
          <Link href="/" className="text-lg font-bold tracking-wide">
            FridgeQuest
          </Link>
          <p className="text-sm text-muted">Solo cooking loop</p>
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-4 py-5 pb-24">
        {children}
      </main>
      <BottomNav />
    </div>
  );
}
