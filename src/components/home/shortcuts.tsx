import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { PixelImage } from "@/components/art/pixel-image";
import { AddFriend } from "@/components/friends/add-friend";
import { homeAccount } from "@/lib/home/load";
import { parseGifts } from "@/lib/quests/gifts";

const shortcut =
  "relative flex min-h-20 min-w-0 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-[3px] border-border px-1 py-2 text-center text-[clamp(0.75rem,3.4vw,1rem)] leading-tight font-bold shadow-[0_3px_var(--border)] hover:brightness-105 active:translate-y-[3px] active:shadow-none";

function Badge({ count, label }: { count: number; label: string }) {
  if (!count) return null;
  return (
    <span className="absolute -top-2 -right-1 min-w-6 rounded-full border-2 border-border bg-accent px-1 text-xs leading-5 text-card">
      {count}<span className="sr-only"> {label}</span>
    </span>
  );
}

async function GroceryCount() {
  const account = await homeAccount();
  if (!account) return null;
  const { count } = await account.supabase.from("grocery_items")
    .select("id", { count: "exact", head: true }).eq("user_id", account.user.id);
  return <Badge count={count ?? 0} label="to buy" />;
}

async function GiftCount() {
  const account = await homeAccount();
  if (!account) return null;
  const { data } = await account.supabase.rpc("gift_inbox");
  return <Badge count={parseGifts(data).filter((gift) => gift.received).length} label="to claim" />;
}

function Shortcut({ href, icon, tone, children, badge }: {
  href: string;
  icon: `/art/${string}.png`;
  tone: string;
  children: ReactNode;
  badge?: ReactNode;
}) {
  return (
    <Link href={href} className={`${shortcut} ${tone}`}>
      <PixelImage src={icon} width={32} />
      {children}
      {badge && <Suspense fallback={null}>{badge}</Suspense>}
    </Link>
  );
}

export function Shortcuts() {
  return (
    <nav aria-label="Kitchen shortcuts" className="grid grid-cols-4 gap-2 sm:gap-3">
      <Shortcut href="/grocery" icon="/art/icons/grocery.png" tone="bg-[#d9f3c8]" badge={<GroceryCount />}>Grocery list</Shortcut>
      <Shortcut href="/recipes/new" icon="/art/icons/new-recipe.png" tone="bg-[#ffe0c2]">New recipe</Shortcut>
      <AddFriend returnTo="/" buttonClass={`${shortcut} bg-[#ffd3dc]`}
        buttonText={<><PixelImage src="/art/icons/heart.png" width={32} /> Add friend</>} />
      <Shortcut href="/profile/inbox" icon="/art/icons/inbox.png" tone="bg-[#e4d4f4]" badge={<GiftCount />}>Gift inbox</Shortcut>
    </nav>
  );
}
