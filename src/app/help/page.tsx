import type { ReactNode } from "react";
import Link from "next/link";
import { destinations } from "@/components/app-shell";
import { FeedbackCard } from "@/components/help/feedback-card";
import { KitchenScene } from "@/components/kitchen-scene";
import { parseFeedbackLink } from "@/lib/help/feedback-link";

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
    guide: "Browse starter and personal recipes. Cook now lists meals your pantry can already make. Share a personal recipe so friends can clone it.",
  },
  Cooking: {
    tone: "cooking",
    guide: "Follow each step, run timers, and check items off. Keep this screen open while you cook.",
  },
  Friends: {
    tone: "friends",
    guide: "Add friends with a code, see meals they post, and clone a shared recipe.",
  },
  Profile: {
    tone: "profile",
    guide: "Design your chef, then save finished meals to your cooking log.",
  },
};

export default function HelpPage() {
  // Written out in full so Next can inline it at build time. A change needs a redeploy.
  const configured = process.env.NEXT_PUBLIC_FEEDBACK_URL;
  const feedback = parseFeedbackLink(configured);
  if (configured?.trim() && !feedback) {
    // Never log the value: a rejected one may hold a password or token.
    console.warn("NEXT_PUBLIC_FEEDBACK_URL was rejected, so Help hides the feedback link.");
  }

  return (
    <div className="kitchen-help-page">
      <section className="kitchen-help-hero kitchen-card pixel-frame">
        <div>
          <h1>Kitchen guide</h1>
          <p>Track the kitchen, cook what you can make, and save the meal.</p>
        </div>
        <KitchenScene />
      </section>
      {feedback && <FeedbackCard link={feedback} />}
      <ol className="kitchen-help-grid">
        {extras.map(({ href, label, tone, guide, icon }) => (
          <li key={href}>
            <Link href={href} className="kitchen-help-card kitchen-card pixel-frame" data-tone={tone}>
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
              className="kitchen-help-card kitchen-card pixel-frame"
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
      <p className="text-center text-sm text-muted">
        Recipe data: <a className="underline" href="https://www.themealdb.com/">TheMealDB</a>
      </p>
    </div>
  );
}
