import Link from "next/link";
import { pixel } from "@/components/friends/styles";
import { homeAccount } from "@/lib/home/load";

/** The way in from Home, for admins only. */
export async function AdminLink() {
  const account = await homeAccount();
  if (!account) return null;
  const { data } = await account.supabase.rpc("is_admin");
  if (data !== true) return null;
  return (
    <Link href="/admin" className={`${pixel.className} flex min-h-12 items-center justify-center rounded-xl border-[3px] border-border bg-[#d5dcf7] px-4 text-xl shadow-[0_3px_var(--border)] hover:brightness-105 active:translate-y-[3px] active:shadow-none`}>
      Admin dashboard
    </Link>
  );
}
