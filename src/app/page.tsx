import Image from "next/image";
import { Suspense } from "react";
import { AdminLink } from "@/components/admin/admin-link";
import { ResumeCooking } from "@/components/cooking/resume-cooking";
import { HomeQuests } from "@/components/home/home-quests";
import { ReadyToCook, UseSoon } from "@/components/home/kitchen-today";
import { QuestPanel } from "@/components/home/quest-panel";
import { Shortcuts } from "@/components/home/shortcuts";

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
      <div className="mt-4 grid gap-6">
        <Shortcuts />
        <Suspense fallback={null}><AdminLink /></Suspense>
        <Suspense fallback={<QuestPanel />}><HomeQuests /></Suspense>
        <Suspense fallback={null}><UseSoon /></Suspense>
        <Suspense fallback={null}><ReadyToCook /></Suspense>
      </div>
    </>
  );
}
