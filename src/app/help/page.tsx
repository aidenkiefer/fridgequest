import type { ReactNode } from "react";
import Link from "next/link";
import { destinations } from "@/components/app-shell";
import { FeedbackCard } from "@/components/help/feedback-card";
import { NavigationSprite } from "@/components/navigation-sprite";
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
    href: "/settings",
    label: "Settings",
    tone: "account",
    guide: "Manage your account, sound, pantry reminders, and blocked cooks.",
    icon: <NavigationSprite name="settings" />,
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

const guides: Record<(typeof destinations)[number]["href"], { tone: string; guide: string }> = {
  "/pantry": {
    tone: "pantry",
    guide: "Add what you have, with quantity and expiration. Borders show how long food has left. Tap an item for its details.",
  },
  "/recipes": {
    tone: "recipes",
    guide: "Pick a meal, then search or filter, even by what is in your pantry. Ready now lists recipes your pantry already covers. Start cooking to follow each step with timers. Share a personal recipe so friends can clone it.",
  },
  "/shop": {
    tone: "shop",
    guide: "Spend Crumbs on aprons, hats, backgrounds, and loot boxes. Open a box now or save it in your inventory.",
  },
  "/friends": {
    tone: "friends",
    guide: "See meals your friends share. Add friends and manage requests from your profile.",
  },
  "/profile": {
    tone: "profile",
    guide: "Customize your chef, revisit your cooking log, and find quests and cosmetics.",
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
              data-tone={guides[href].tone}
            >
              <span className="kitchen-art">{icon}</span>
              <span>
                <h2>{label}</h2>
                <p>{guides[href].guide}</p>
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
