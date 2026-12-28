import type { ReactNode } from "react";
import Link from "next/link";
import { destinations } from "@/components/app-shell";

export const metadata = { title: "Help | FridgeQuest" };

function Sprite({ children }: { children: ReactNode }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="#482835" shapeRendering="crispEdges">
      {children}
    </svg>
  );
}

const extras = [
  {
    href: "/login",
    label: "Account",
    tone: "account",
    guide: "Sign in before pantry items, recipes, and your chef are saved.",
    icon: (
      <Sprite>
        <path d="M2 0h6v1h1v1h1v1h9v1h1v5h-4V7h-1v2h-4V7h-1v1H9v1H8v1H2V9H1V8H0V2h1V1h1Z" />
        <path fill="#ffcc63" d="M2 2h1V1h4v1h1v1h1v1h10v4h-2V6h-3v2h-2V6H9v1H8v1H7v1H3V8H2V7H1V3h1Z" />
        <path d="M3 3h3v4H3Z" />
        <path fill="#fffdf2" d="M4 4h1v2H4Zm6 0h8v1h-8Z" />
      </Sprite>
    ),
  },
  {
    href: "/pantry/setup",
    label: "Staples",
    tone: "staples",
    guide: "Pick the salt, oil, rice, eggs, and other basics you usually keep.",
    icon: (
      <Sprite>
        <path d="M7 3h10v2h1v5h1v4h1v7H4v-7h1v-4h1V5h1Z" />
        <path fill="#85b8c4" d="M8 5h8v3H8Zm0 5h8v4h2v5H6v-5h2Z" />
        <path fill="#fffeea" d="M9 5h2v2H9Zm-2 9h3v1h2v-2h4v5H7Z" />
      </Sprite>
    ),
  },
] as const;

const guides: Record<string, { tone: string; guide: string }> = {
  Pantry: {
    tone: "pantry",
    guide: "Add what you have, with quantity and expiration. Sort by date, category, or most used.",
  },
  Recipes: {
    tone: "recipes",
    guide: "Browse starter and personal recipes. Cook now lists meals your pantry can already make.",
  },
  Cooking: {
    tone: "cooking",
    guide: "Follow each step, run timers, and check items off. Keep this screen open while you cook.",
  },
  Profile: {
    tone: "profile",
    guide: "Design your chef, then save finished meals to your cooking log.",
  },
};

export default function HelpPage() {
  return (
    <div className="kitchen-help-page">
      <section className="kitchen-help-hero kitchen-card">
        <div>
          <h1>Kitchen guide</h1>
          <p>Track the kitchen, cook what you can make, and save the meal.</p>
        </div>
        <svg
          aria-hidden="true"
          className="kitchen-scene"
          viewBox="0 0 164 94"
          fill="#482835"
          shapeRendering="crispEdges"
        >
          <path fill="#f2bc6e" d="M35 28h129v40H35Z" />
          <path d="M63 12h67v45H63Z" />
          <path fill="#82d9f8" d="M68 16h57v37H68Z" />
          <path fill="#90cd68" d="M68 40h57v13H68Z" />
          <path fill="#53b378" d="M68 46h57v7H68Z" />
          <path d="M51 63h113v31H51Z" />
          <path fill="#d5784a" d="M53 65h111v4H53Zm4 6h107v23H57Z" />
          <path fill="#ffcf7a" d="M64 74h28v20H64Zm31 0h12v20H95Zm54 0h15v20h-15Z" />
          <path d="M20 94V28h2v-4h3v-2h39v2h3v3h2v67Z" />
          <path fill="#48a69b" d="M22 94V28h2v-3h40v2h3v67Z" />
          <path fill="#8edfc3" d="M22 94V28h2v-3h35v2h3v67Z" />
          <path fill="#baf5d2" d="M23 48V28h2v-3h33v2h2v21Zm0 6h37v40H23Z" />
          <path d="M21 50h47v3H21Zm30-10h5v8h-5Zm0 16h5v14h-5Z" />
          <path d="M33 37h3v5h-3Zm12 0h3v5h-3Zm-7 5h2v1h2v-1h2v2h-1v1h-4v-1h-1Z" />
          <path fill="#fb9287" d="M30 42h5v2h-5Zm17 0h4v2h-4Z" />
        </svg>
      </section>
      <ol className="kitchen-help-grid">
        {extras.map(({ href, label, tone, guide, icon }) => (
          <li key={href}>
            <Link href={href} className="kitchen-help-card kitchen-card" data-tone={tone}>
              <span className="kitchen-art">{icon}</span>
              <span>
                <h2>{label}</h2>
                <p>{guide}</p>
              </span>
            </Link>
          </li>
        ))}
        {destinations.map(({ href, label, icon }) => (
          <li key={href}>
            <Link
              href={href}
              className="kitchen-help-card kitchen-card"
              data-tone={guides[label].tone}
            >
              <span className="kitchen-art">{icon}</span>
              <span>
                <h2>{label}</h2>
                <p>{guides[label].guide}</p>
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}
