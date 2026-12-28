import Link from "next/link";

const routes = [
  { href: "/pantry", label: "Pantry", blurb: "See what is in the kitchen." },
  { href: "/recipes", label: "Recipes", blurb: "Browse meals you can cook." },
  { href: "/cooking", label: "Cooking", blurb: "Follow a recipe while you cook." },
  { href: "/profile", label: "Profile", blurb: "Your chef and cooking log." },
] as const;

export default function Home() {
  return (
    <section className="flex flex-col gap-4">
      <div className="rounded-2xl border-4 border-border bg-card p-5 shadow-[4px_4px_0_#5a3344]">
        <h1 className="text-2xl font-bold">FridgeQuest</h1>
        <p className="mt-3 text-base leading-7 text-muted">
          Scaffold for the solo cooking loop. Use the tabs below to open each
          placeholder route.
        </p>
      </div>
      <ul className="grid gap-3 sm:grid-cols-2">
        {routes.map((route) => (
          <li key={route.href}>
            <Link
              href={route.href}
              className="block rounded-2xl border-4 border-border bg-card p-4 shadow-[4px_4px_0_#5a3344]"
            >
              <span className="text-lg font-semibold">{route.label}</span>
              <span className="mt-1 block text-sm text-muted">{route.blurb}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
