import Link from "next/link";
import { ChefAvatar } from "@/components/profile/chef-avatar";
import { readChef } from "@/lib/profile/chef";
import { button, card, pixel } from "./styles";

export function FriendsSignInNotice() {
  return (
    <section
      className={`${card} mx-auto flex w-full max-w-md flex-col items-center gap-3 px-6 py-10 text-center`}
    >
      <div className="h-28">
        <ChefAvatar chef={readChef(null)} />
      </div>
      <h1 className={`${pixel.className} text-4xl`}>Sign in to see your feed</h1>
      <Link href="/login?next=/friends" className={`${button} mt-3 bg-[#ffd476]`}>
        Sign in
      </Link>
    </section>
  );
}
