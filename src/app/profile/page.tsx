import Link from "next/link";
import { PlaceholderPage } from "@/components/placeholder-page";

export default function ProfilePage() {
  return (
    <>
      <PlaceholderPage
        title="Profile"
        summary="Chef avatar, kitchen setup, and the personal cooking log will live here."
      />
      <Link href="/login" className="mt-4 self-start py-3 font-bold underline">
        Sign in or manage account
      </Link>
    </>
  );
}
