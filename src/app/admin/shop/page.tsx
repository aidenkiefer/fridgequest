import { AdminPage } from "@/components/admin/admin-page";
import { ShopEditor } from "@/components/admin/shop-editor";
import { parseCatalog, parseShopPlan } from "@/lib/admin/admin";

export default function AdminShopPage() {
  return (
    <AdminPage
      load={async (supabase) => {
        const [catalog, shop] = await Promise.all([
          supabase.rpc("admin_catalog").throwOnError(),
          supabase.rpc("admin_shop").throwOnError(),
        ]);
        const plan = parseShopPlan(shop.data);
        if (!plan) throw new Error("The shop plan could not be read.");
        return <ShopEditor key={plan.weekStart + plan.monthStart} plan={plan} catalog={parseCatalog(catalog.data)} />;
      }}
    />
  );
}
