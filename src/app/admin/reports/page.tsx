import { AdminPage } from "@/components/admin/admin-page";
import { Reports } from "@/components/admin/reports";
import { parseReports } from "@/lib/admin/admin";

export default function AdminReportsPage() {
  return (
    <AdminPage
      load={async (supabase) => {
        const { data } = await supabase.rpc("admin_reports").throwOnError();
        const reports = parseReports(data);
        const paths = [...new Set(reports.flatMap(({ photoPath }) => photoPath ?? []))];
        const links = paths.length ? (await supabase.storage.from("meal-photos").createSignedUrls(paths, 600)).data : null;
        const photos = new Map(links?.map(({ path, signedUrl }) => [path, signedUrl]));
        return <Reports reports={reports.map((report) => ({ ...report, photo: photos.get(report.photoPath) || null }))} />;
      }}
    />
  );
}
