import Link from "next/link";
import { CrumbBalance } from "@/components/quests/crumb-balance";
import { homeAccount, homeCalendar } from "@/lib/home/load";
import { loadQuestBoard, loadQuestList } from "@/lib/quests/load";
import { QuestPanel } from "./quest-panel";
import { QuestStarter } from "./quest-starter";
import { sectionAction } from "./section-title";

const failed = <QuestPanel note={<p role="alert">Couldn’t load your quests. Refresh to try again.</p>} />;

export async function HomeQuests() {
  const account = await homeAccount();
  if (!account) {
    const quests = await loadQuestList();
    return (
      <QuestPanel quests={quests ?? []} showProgress={false} note={!quests && <p>Sign in to see today’s quests.</p>}
        action={<Link href="/login?next=/" className={sectionAction}>Sign in to start</Link>} />
    );
  }
  const calendar = await homeCalendar().catch(() => undefined);
  if (calendar === undefined) return failed;
  if (!calendar) return <QuestStarter />;

  const [board, activity] = await Promise.all([
    loadQuestBoard(calendar.timeZone),
    account.supabase.from("crumb_activity").select("source, event_key, amount_hundredths, created_at")
      .eq("user_id", account.user.id).order("created_at", { ascending: false }).order("event_key").limit(12),
  ]);
  if (!board) return failed;
  return (
    <QuestPanel quests={board.quests}
      action={<CrumbBalance crumbs={board.crumbs} activity={activity.data ?? []} titles={board.questTitles} />} />
  );
}
