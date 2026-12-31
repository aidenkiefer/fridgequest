import { Suspense, type ReactNode } from "react";
import Link from "next/link";
import { BottomNav } from "@/components/bottom-nav";
import { KitchenNavTransition } from "@/components/kitchen-nav-transition";
import { NavigationSprite } from "@/components/navigation-sprite";
import { HelpLink } from "@/components/help-link";
import { TradeInviteBanner } from "@/components/trade/trade-entry";
import { SettingsGear } from "@/components/settings-gear";

// Keep the existing brand and staple illustrations in the header.
function Sprite({ children }: { children: ReactNode }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="#482835" shapeRendering="crispEdges">
      {children}
    </svg>
  );
}

const home = { href: "/", label: "Home", icon: <NavigationSprite name="home" /> };

export const destinations = [
  { href: "/pantry", label: "Pantry", icon: <NavigationSprite name="pantry" /> },
  { href: "/recipes", label: "Recipes", icon: <NavigationSprite name="recipes" /> },
  { href: "/shop", label: "Shop", icon: <NavigationSprite name="shop" /> },
  { href: "/friends", label: "Feed", icon: <NavigationSprite name="friends" /> },
  { href: "/profile", label: "Profile", icon: <NavigationSprite name="profile" /> },
] as const;

function Staples() {
  return (
    <div aria-hidden="true" className="kitchen-staples">
      <Sprite>
        <path d="M7 3h10v2h1v5h1v4h1v7H4v-7h1v-4h1V5h1Z" />
        <path fill="#85b8c4" d="M8 5h8v3H8Zm0 5h8v4h2v5H6v-5h2Z" />
        <path fill="#fffeea" d="M9 5h2v2H9Zm-2 9h3v1h2v-2h4v5H7Z" />
      </Sprite>
      <Sprite>
        <path d="M9 1h6v6h2v2h2v12h-1v1H6v-1H5V9h2V7h2Z" />
        <path fill="#ffbf30" d="M11 3h2v5h2v2h2v10H7V10h2V8h2Z" />
        <path fill="#fff2b5" d="M11 5h2v3h2v2H9V8h2ZM8 11h2v6H8Z" />
        <path fill="#598848" d="M12 15h1v-1h3v3h-2v1h-2Z" />
      </Sprite>
      <Sprite>
        <path d="M10 2h4v1h2v2h2v3h1v3h1v7h-2v2h-2v1H8v-1H6v-2H4v-7h1V8h1V5h2V3h2Z" />
        <path fill="#f4b879" d="M10 4h4v1h2v3h1v3h1v6h-2v2H8v-2H6v-6h1V8h1V5h2Z" />
        <path fill="#fff7d8" d="M10 4h4v2h1v8h-2v2H7v-5h1V8h1V6h1Z" />
      </Sprite>
      <Sprite>
        <path d="M8 4h8v2h3v2h2v2h2v5h-2v3h-3v2h-2v2H8v-2H6v-2H3v-3H1v-5h2V8h2V6h3Z" />
        <path fill="#fffdf0" d="M9 6h6v2h3v1h1v2H5V9h1V8h3Z" />
        <path fill="#6fb6ec" d="M3 13h18v1h-2v3h-3v1H8v-1H5v-3H3Z" />
        <path fill="#cef7fa" d="M4 13h10v1h-3v2H6v-2H4Z" />
      </Sprite>
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <>
      <a className="kitchen-skip" href="#main">Skip to content</a>
      <header className="kitchen-header">
        <div className="kitchen-width flex items-center justify-between">
          <Link href="/" className="kitchen-logo">
            <Sprite>
              <path d="M11 1h3v3h5v2h2v2h2v9h-2v2h-2v2h-4v1H8v-1H5v-2H3v-2H1V8h2V6h2V4h6Z" />
              <path fill="#d93649" d="M5 6h14v2h2v9h-2v2h-4v1H8v-1H5v-2H3V8h2Z" />
              <path fill="#ff6655" d="M5 6h13v2h1v7h-2v2H6v-1H3V8h2Z" />
              <path fill="#519650" d="M11 2h2v3h5v1h-4v1h1v2h-2V8h-2V7H9v1H7V6h2V5H6V4h5Z" />
              <path fill="#ffbf90" d="M4 9h2v2H4Zm1 5h2v1H5Zm12 0h2v1h-2Z" />
              <path d="M7 11h2v3H7Zm8 0h2v3h-2Zm-5 3h1v1h2v-1h1v2h-4Z" />
            </Sprite>
            <span>Fridge<span className="text-accent">Quest</span></span>
          </Link>
          <div className="kitchen-header-tools">
            <Staples />
            <Suspense
              fallback={
                <Link href="/settings" className="kitchen-settings" aria-label="Settings">
                  <NavigationSprite name="settings" />
                </Link>
              }
            >
              <SettingsGear />
            </Suspense>
            <Suspense
              fallback={
                <Link href="/help" className="kitchen-help" aria-label="Help">
                  <NavigationSprite name="help" />
                </Link>
              }
            >
              <HelpLink>
                <NavigationSprite name="help" />
              </HelpLink>
            </Suspense>
          </div>
        </div>
      </header>
      <main id="main" tabIndex={-1} className="kitchen-width flex flex-1 flex-col">
        <Suspense fallback={null}><TradeInviteBanner /></Suspense>
        <Suspense
          fallback={
            <div className="kitchen-stage">
              <div className="kitchen-page">{children}</div>
            </div>
          }
        >
          <KitchenNavTransition>{children}</KitchenNavTransition>
        </Suspense>
      </main>
      <Suspense
        fallback={
          <nav aria-label="Main" className="kitchen-nav">
            <ul className="kitchen-width">
              {[home, ...destinations].map((tab) => (
                <li key={tab.href}>
                  <Link href={tab.href}>
                    {tab.icon}
                    {tab.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        }
      >
        <BottomNav tabs={[home, ...destinations]} />
      </Suspense>
    </>
  );
}
