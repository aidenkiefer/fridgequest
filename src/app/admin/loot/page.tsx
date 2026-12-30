import { AdminPage } from "@/components/admin/admin-page";
import { LootBoxes } from "@/components/admin/loot-boxes";
import { parseCatalog, parsePlayers } from "@/lib/admin/admin";

export default function AdminLootPage() {
  return (
    <AdminPage
      load={async (supabase) => {
        const [catalog, players] = await Promise.all([
          supabase.rpc("admin_catalog").throwOnError(),
          supabase.rpc("admin_players").throwOnError(),
        ]);
        return <LootBoxes boxes={parseCatalog(catalog.data).boxes} players={parsePlayers(players.data)} />;
      }}
    />
  );
}
