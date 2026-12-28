import { Suspense, type ReactNode } from "react";
import Link from "next/link";
import { BottomNav } from "@/components/bottom-nav";
import { KitchenNavTransition } from "@/components/kitchen-nav-transition";
import { HelpLink } from "@/components/help-link";
import { SettingsGear } from "@/components/settings-gear";

// Original placeholder sprites. Keep the artwork on the server, including in the tab bar.
function Sprite({ children }: { children: ReactNode }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="#482835" shapeRendering="crispEdges">
      {children}
    </svg>
  );
}

const home = {
  href: "/",
  label: "Home",
  icon: (
    <Sprite>
      <path d="M2 10h2V8h2V6h2V4h2V2h4v2h2v2h2V4h3v6h2v4h-3v8H4v-8H1v-4Z" />
      <path fill="#fff2c1" d="M6 12h2v-2h2V8h4v2h2v2h2v8H6Z" />
      <path fill="#fd6559" d="M3 11h2V9h2V7h2V5h2V4h2v1h2v2h2v2h2v2h2v1h-3v-2h-2V8h-2V6h-4v2H8v2H6v2H3Z" />
      <path d="M9 14h1v-1h4v1h1v7H9Z" />
      <path fill="#db8650" d="M11 15h2v5h-2Z" />
    </Sprite>
  ),
};

export const destinations = [
  {
    href: "/pantry",
    label: "Pantry",
    icon: (
      <Sprite>
        <path d="M5 1h14v1h1v1h1v18h-2v2h-3v-2H8v2H5v-2H3V3h1V2h1Z" />
        <path fill="#59b7a1" d="M5 3h14v16H5Z" />
        <path fill="#a0ecd0" d="M5 3h12v14H5Z" />
        <path fill="#eaffdc" d="M6 3h10v1H7v3H6Zm0 8h1v5H6Z" />
        <path d="M4 8h16v2H4Zm4-3h2v2H8Zm0 6h2v4H8Z" />
        <path fill="#fff8d7" d="M13 11h4v4h-4Z" />
        <path fill="#eb5452" d="M14 10h2v2h-2Z" />
      </Sprite>
    ),
  },
  {
    href: "/recipes",
    label: "Recipes",
    icon: (
      <Sprite>
        <path d="M5 2h15v1h1v18H5v-1H3v-2H2V5h1V3h2Z" />
        <path fill="#d53f45" d="M4 5h1V4h14v10H5v1H4Z" />
        <path fill="#ff7561" d="M7 4h12v9H7Z" />
        <path fill="#ffb084" d="M7 4h11v1H7Z" />
        <path fill="#fff6d4" d="M5 16h14v3H5v-1H4v-1h1Zm5-9h2v1h1V7h2v3h-1v1h-1v1h-1v-1h-1v-1h-1Z" />
        <path fill="#3d8269" d="M14 17h3v6h-1v-1h-1v1h-1Z" />
      </Sprite>
    ),
  },
  {
    href: "/cooking",
    label: "Cooking",
    icon: (
      <Sprite>
        <path d="M8 5h1V3h6v2h1v1h3v2h2v2h2v4h-3v5h-2v2H6v-2H4v-5H1v-4h2V8h2V6h3Z" />
        <path fill="#f08b31" d="M6 12h12v6H6Zm0-5h12v2H6Z" />
        <path fill="#ffcc58" d="M6 12h9v5H6Zm2-5h7v1H8Z" />
        <path fill="#fff6d4" d="M7 12h2v3H7Zm3-7h4v1h-4Zm-5 4h14v1H5Z" />
      </Sprite>
    ),
  },
  {
    href: "/friends",
    label: "Friends",
    icon: (
      <Sprite>
        <path d="M3 6h7v1h1v2h1v6H9v2H8v2H6v2H4v-2H2v-2H1V9h1V7h1Z" />
        <path fill="#ff8aa0" d="M3 8h6v2h1v4H8v2H6v2H5v-2H3v-2H2v-4h1Z" />
        <path d="M14 6h7v1h1v2h1v6h-3v2h-1v2h-2v2h-2v-2h-2v-2h-1V9h1V7h1Z" />
        <path fill="#ffb3c0" d="M14 8h6v2h1v4h-2v2h-2v2h-1v-2h-2v-2h-1v-4h1Z" />
      </Sprite>
    ),
  },
  {
    href: "/profile",
    label: "Profile",
    icon: (
      <Sprite>
        <path d="M9 1h6v1h2v2h4v1h1v2h1v5h-2v2h-2v7H5v-7H3v-2H1V7h1V5h1V4h4V2h2Z" />
        <path fill="#d5bde2" d="M9 3h6v1h1v2h4v1h1v5h-2v1h-2v6H7v-6H5v-1H3V7h1V6h4V4h1Z" />
        <path fill="#fffefa" d="M9 3h6v1h1v2h4v1h1v3h-2v2h-3v2h-2v-3h-1v3h-3v-3H9v3H7v-3H5v-1H3V7h1V6h4V4h1ZM7 16h8v2H7Z" />
      </Sprite>
    ),
  },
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
            <SettingsGear />
            <Suspense
              fallback={
                <Link href="/help" className="kitchen-help" aria-label="Help">
                  <Sprite>
                    <path d="M8 2h8v2h2v2h2v6h-2v2h-2v2h-2v2h-4v-4h2v-2h2V8h-2V6H10v2H6V6h2V4h2V2Z" />
                    <path fill="#fff8e4" d="M9 4h6v1h1v1h1v4h-1v1h-2v2h-2v2h-2v-3h2v-2h2V7h-1V6H9V4Z" />
                    <path d="M10 19h4v3h-4Z" />
                    <path fill="#fff8e4" d="M11 20h2v1h-2Z" />
                  </Sprite>
                </Link>
              }
            >
              <HelpLink>
                <Sprite>
                  <path d="M8 2h8v2h2v2h2v6h-2v2h-2v2h-2v2h-4v-4h2v-2h2V8h-2V6H10v2H6V6h2V4h2V2Z" />
                  <path fill="#fff8e4" d="M9 4h6v1h1v1h1v4h-1v1h-2v2h-2v2h-2v-3h2v-2h2V7h-1V6H9V4Z" />
                  <path d="M10 19h4v3h-4Z" />
                  <path fill="#fff8e4" d="M11 20h2v1h-2Z" />
                </Sprite>
              </HelpLink>
            </Suspense>
          </div>
        </div>
      </header>
      <main id="main" tabIndex={-1} className="kitchen-width flex flex-1 flex-col">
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
