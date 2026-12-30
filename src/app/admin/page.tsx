import { AdminPage } from "@/components/admin/admin-page";
import { Players } from "@/components/admin/players";
import { parsePlayers } from "@/lib/admin/admin";

export default function AdminUsersPage() {
  return (
    <AdminPage
      load={async (supabase) => {
        const { data } = await supabase.rpc("admin_players").throwOnError();
        return <Players players={parsePlayers(data)} />;
      }}
    />
  );
}
