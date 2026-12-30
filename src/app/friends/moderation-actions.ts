"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { isUuid } from "@/lib/friends/friends";
import { reportReasons, type ModerationFeedback, type ReportKind } from "@/lib/friends/moderation";
import { getAuthenticatedUser } from "@/lib/supabase/server";

export async function reportFriendContent(
  kind: ReportKind,
  targetId: string,
  _previous: ModerationFeedback | null,
  form: FormData,
): Promise<ModerationFeedback> {
  const reason = form.get("reason");
  if (!reportReasons.some((option) => option.value === reason) || typeof reason !== "string") {
    return { status: "error", message: "Choose a reason for reporting." };
  }
  if (!isUuid(targetId) || (kind !== "profile" && kind !== "photo" && kind !== "comment")) {
    return { status: "error", message: "That content is unavailable." };
  }

  const account = await getAuthenticatedUser();
  if (!account) return { status: "error", message: "Sign in to submit a report." };

  const { error } = await account.supabase.rpc("report_content", {
    p_kind: kind,
    p_target_id: targetId,
    p_reason: reason,
  });
  if (error) {
    return {
      status: "error",
      message: error.code === "42501"
        ? "That content is unavailable."
        : "Couldn’t submit your report. Try again.",
    };
  }

  return { status: "success", message: "Report submitted privately." };
}

export async function blockFriendCook(cookId: string): Promise<ModerationFeedback> {
  const failure = { status: "error", message: "Couldn’t block that cook. Try again." } as const;
  if (!isUuid(cookId)) return failure;
  const account = await getAuthenticatedUser();
  if (!account) return { status: "error", message: "Sign in to block a cook." };

  const { error } = await account.supabase.rpc("block_cook", { p_cook_id: cookId });
  if (error) return failure;

  revalidatePath("/friends");
  revalidatePath("/friends/[cookId]", "page");
  revalidatePath("/profile");
  revalidatePath("/profile/log");
  revalidatePath("/cooking");
  revalidatePath("/recipes/[id]", "page");
  redirect("/friends");
}

export async function unblockFriendCook(cookId: string): Promise<ModerationFeedback> {
  const failure = { status: "error", message: "Couldn’t unblock that cook. Try again." } as const;
  if (!isUuid(cookId)) return failure;
  const account = await getAuthenticatedUser();
  if (!account) return { status: "error", message: "Sign in to unblock a cook." };

  const { error } = await account.supabase.rpc("unblock_cook", { p_cook_id: cookId });
  if (error) return failure;

  revalidatePath("/friends");
  revalidatePath("/friends/[cookId]", "page");
  revalidatePath("/profile");
  revalidatePath("/profile/log");
  return { status: "success", message: "Cook unblocked." };
}
