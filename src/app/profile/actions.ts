"use server";

import { revalidatePath } from "next/cache";
import { parseProfile } from "@/lib/profile/chef";
import { getAuthenticatedUser } from "@/lib/supabase/server";

export async function saveProfile(form: FormData) {
  const auth = await getAuthenticatedUser();
  if (!auth) {
    return { error: "Sign in again from Account to save your chef." };
  }

  const profile = parseProfile(form);
  if (!profile) {
    return {
      error:
        "Choose a look for each option and use up to 60 characters for your name.",
    };
  }

  // Leave onboarded_at to kitchen setup, including on subsequent edits.
  const { error } = await auth.supabase
    .from("profiles")
    .upsert({ id: auth.user.id, ...profile }, { onConflict: "id" });
  if (error) {
    return { error: "Couldn’t save your chef. Please try again." };
  }

  revalidatePath("/profile");
  return { error: null };
}
