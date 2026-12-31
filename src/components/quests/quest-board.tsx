import Link from "next/link";
import { Pixelify_Sans } from "next/font/google";
import type { QuestBoard } from "@/lib/quests/board";
import { CrumbBalance } from "./crumb-balance";
import { QuestGroups } from "./quest-groups";

const pixel = Pixelify_Sans({ subsets: ["latin"], weight: "700" });
const card =
  "rounded-2xl border-[3px] border-border bg-card shadow-[0_4px_var(--border)]";
const button = `${pixel.className} inline-flex min-h-12 items-center justify-center rounded-xl border-[3px] border-border px-4 text-lg shadow-[0_3px_var(--border)] active:translate-y-[3px] active:shadow-none`;

export function QuestNotice({
  title,
  body,
  href,
  action,
}: {
  title: string;
  body: string;
  href: string;
  action: string;
}) {
  return (
    <section
      className={`${card} mx-auto flex w-full max-w-md flex-col items-center gap-3 px-6 py-10 text-center`}
    >
      <h1 className={`${pixel.className} text-4xl`}>{title}</h1>
      <p className="max-w-sm text-lg">{body}</p>
      <Link href={href} className={`${button} mt-2 bg-[#ffbf69]`}>
        {action}
      </Link>
    </section>
  );
}

export function QuestList({ board }: { board: QuestBoard }) {
  const ordered = [...board.quests].sort((a, b) => Number(a.complete) - Number(b.complete));

  return (
    <section className="mx-auto grid w-full max-w-3xl gap-4">
      <header className={`${card} flex flex-wrap items-center justify-between gap-3 bg-[#ffe9a0] p-4 sm:p-5`}>
        <div>
          <p className="font-mono text-sm font-bold tracking-widest text-muted uppercase">
            Kitchen quests
          </p>
          <h1 className={`${pixel.className} text-4xl sm:text-5xl`}>Quests</h1>
        </div>
        <CrumbBalance crumbs={board.crumbs} activity={board.activity} titles={board.questTitles} />
      </header>

      <h2 className="sr-only">Your quests</h2>
      <QuestGroups quests={ordered} />

      <div className="flex flex-wrap justify-center gap-3">
        <Link href="/shop" className={`${button} bg-[#9be4be]`}>
          Cosmetic shop
        </Link>
        <Link href="/recipes" className={`${button} bg-[#ffbf69]`}>
          Cook a meal
        </Link>
      </div>
    </section>
  );
}
