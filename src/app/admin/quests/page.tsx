import { AdminPage } from "@/components/admin/admin-page";
import { Quests } from "@/components/admin/quests";
import { parseCatalog, parsePlayers } from "@/lib/admin/admin";
import { parseQuestPlan } from "@/lib/admin/quests";
import { kitchenCalendarDay } from "@/lib/profile/insights";

export default function AdminQuestsPage() {
  return (
    <AdminPage
      load={async (supabase) => {
        const [quests, catalog, players] = await Promise.all([
          supabase.rpc("admin_quests").throwOnError(),
          supabase.rpc("admin_catalog").throwOnError(),
          supabase.rpc("admin_players").throwOnError(),
        ]);
        return (
          <Quests plan={parseQuestPlan(quests.data)} catalog={parseCatalog(catalog.data)} players={parsePlayers(players.data)}
            today={kitchenCalendarDay(new Date(), "America/Chicago") ?? ""} />
        );
      }}
    />
  );
}
