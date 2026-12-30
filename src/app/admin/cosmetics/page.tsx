import { AdminPage } from "@/components/admin/admin-page";
import { Cosmetics } from "@/components/admin/cosmetics";
import { parseCatalog, parsePlayers } from "@/lib/admin/admin";

export default function AdminCosmeticsPage() {
  return (
    <AdminPage
      load={async (supabase) => {
        const [catalog, players] = await Promise.all([
          supabase.rpc("admin_catalog").throwOnError(),
          supabase.rpc("admin_players").throwOnError(),
        ]);
        return <Cosmetics catalog={parseCatalog(catalog.data)} players={parsePlayers(players.data)} />;
      }}
    />
  );
}
