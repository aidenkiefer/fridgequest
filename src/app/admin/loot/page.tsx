import { AdminPage } from "@/components/admin/admin-page";
import { LootBoxes } from "@/components/admin/loot-boxes";
import { parseCatalog, parsePlayers } from "@/lib/admin/admin";
import { parseOdds, rarityPrices } from "@/lib/admin/odds";

export default function AdminLootPage() {
  return (
    <AdminPage
      load={async (supabase) => {
        const [catalogRow, players, templates] = await Promise.all([
          supabase.rpc("admin_catalog").throwOnError(),
          supabase.rpc("admin_players").throwOnError(),
          supabase.rpc("admin_loot_odds").throwOnError(),
        ]);
        const catalog = parseCatalog(catalogRow.data);
        return (
          <LootBoxes boxes={catalog.boxes} players={parsePlayers(players.data)} templates={parseOdds(templates.data)}
            prices={rarityPrices(catalog.pieces)} />
        );
      }}
    />
  );
}
