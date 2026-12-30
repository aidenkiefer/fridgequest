import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { io } from "next/cache";
import { PixelImage } from "@/components/art/pixel-image";
import { AddFriend } from "@/components/friends/add-friend";
import { ResumeCooking } from "@/components/cooking/resume-cooking";
import { HomeExpiry } from "@/components/pantry/home-expiry";
import { quietAction } from "@/components/kitchen-dialog";
import { parseGifts } from "@/lib/quests/gifts";
import { getAuthenticatedUser } from "@/lib/supabase/server";

async function PantryExpiry() {
  await io();
  const account = await getAuthenticatedUser();
  if (!account) return null;
  const { data } = await account.supabase.from("pantry_items").select("expires_on")
    .eq("user_id", account.user.id).not("expires_on", "is", null);
  const dates = (data ?? []).flatMap((item) => item.expires_on ? [item.expires_on] : []);
  return dates.length ? <HomeExpiry dates={dates} /> : null;
}

async function WaitingGifts() {
  await io();
  const account = await getAuthenticatedUser();
  if (!account) return null;
  const { data } = await account.supabase.rpc("gift_inbox");
  const count = parseGifts(data).filter((gift) => gift.received).length;
  if (!count) return null;
  return (
    <Link href="/profile/inbox" className={quietAction}>
      <PixelImage src="/art/icons/inbox.png" width={16} />
      {count} {count === 1 ? "gift" : "gifts"} from friends to claim
    </Link>
  );
}

function Arrow() {
  return (
    <svg aria-hidden="true" viewBox="0 0 12 12" fill="currentColor" shapeRendering="crispEdges">
      <path d="M5 1h2v2h2v2h2v2H9v2H7v2H5V9h2V7H1V5h6V3H5Z" />
    </svg>
  );
}

export default function Home() {
  return (
    <>
      <section className="kitchen-hero kitchen-card pixel-frame">
        <div className="kitchen-welcome">
          <h1>What’s cooking?</h1>
          <ResumeCooking><Arrow /></ResumeCooking>
          <Suspense fallback={null}><PantryExpiry /></Suspense>
          <Suspense fallback={null}><WaitingGifts /></Suspense>
        </div>
        <Image
          src="/art/scenes/home-kitchen.png"
          alt=""
          width={164}
          height={94}
          loading="eager"
          unoptimized
          className="kitchen-scene home-kitchen-scene"
        />
      </section>
      <nav aria-label="Kitchen shortcuts" className="flex flex-wrap gap-x-2 border-b border-border/20 py-2">
        <Link className={quietAction} href="/grocery">Grocery list</Link>
        <Link className={quietAction} href="/quests">Quests</Link>
        <AddFriend returnTo="/" />
      </nav>
    </>
  );
}
