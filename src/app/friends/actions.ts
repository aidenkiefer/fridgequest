"use server";

import { revalidatePath } from "next/cache";
import {
  isMealSticker,
  normalizeComment,
  type MealCheer,
  type MealSticker,
} from "@/lib/friends/cheers";
import { cheerFor, loadMealCheers } from "@/lib/friends/load-cheers";
import {
  isUuid,
  normalizeFriendCode,
  requestFriendResult,
} from "@/lib/friends/friends";
import { getAuthenticatedUser } from "@/lib/supabase/server";

function refreshFriends() {
  revalidatePath("/friends");
  revalidatePath("/profile");
  revalidatePath("/profile/log");
  revalidatePath("/cooking");
}

export async function loadFriendInvitation() {
  const account = await getAuthenticatedUser();
  if (!account) return { status: "signed-out" } as const;
  const { data, error } = await account.supabase.rpc("ensure_friend_code");
  if (error || typeof data !== "string") return { status: "unavailable" } as const;
  return { status: "ready", code: data } as const;
}

export async function requestFriend(
  _previous: { error: string | null; message?: string } | null,
  form: FormData,
) {
  const code = normalizeFriendCode(form.get("code"));
  if (!code) return { error: "Enter an 8-character friend code." };

  const account = await getAuthenticatedUser();
  if (!account) return { error: "Sign in to add a friend." };

  const { data, error } = await account.supabase.rpc("request_friend", {
    p_code: code,
  });
  const result = requestFriendResult(data, error);
  if (result === "invalid") return { error: "Enter an 8-character friend code." };
  if (result === "missing") return { error: "No cook uses that friend code." };
  if (result === "error") return { error: "Couldn’t send that request. Try again." };

  refreshFriends();
  if (result === "accepted") return { error: null, message: "You are now friends." };
  if (result === "already_friends") {
    return { error: null, message: "You are already friends." };
  }
  return { error: null, message: "Request sent." };
}

export async function acceptFriend(form: FormData) {
  const id = form.get("id");
  if (!isUuid(id)) return;

  const account = await getAuthenticatedUser();
  if (!account) return;

  const { error } = await account.supabase.rpc("accept_friend", {
    p_friendship_id: id,
  });
  if (error) return;

  refreshFriends();
}

export async function declineFriend(form: FormData) {
  const id = form.get("id");
  if (!isUuid(id)) return;

  const account = await getAuthenticatedUser();
  if (!account) return;

  const { error } = await account.supabase.rpc("decline_friend", {
    p_friendship_id: id,
  });
  if (error) return;

  refreshFriends();
}

export async function removeFriend(form: FormData) {
  const id = form.get("id");
  if (!isUuid(id)) return;

  const account = await getAuthenticatedUser();
  if (!account) return;

  const { error } = await account.supabase.rpc("remove_friend", {
    p_other_id: id,
  });
  if (error) return;

  refreshFriends();
}

export async function postMeal(mealId: string) {
  if (!isUuid(mealId)) throw new Error("invalid_meal");

  const account = await getAuthenticatedUser();
  if (!account) throw new Error("authentication_required");

  const { data, error } = await account.supabase
    .from("meals")
    .update({ posted_at: new Date().toISOString() })
    .eq("id", mealId)
    .eq("user_id", account.user.id)
    .is("posted_at", null)
    .select("id")
    .maybeSingle();
  if (error || !data) throw new Error("post_meal_failed");

  refreshFriends();
  return { posted: true };
}

export async function unpostMeal(mealId: string) {
  if (!isUuid(mealId)) throw new Error("invalid_meal");

  const account = await getAuthenticatedUser();
  if (!account) throw new Error("authentication_required");

  const { data, error } = await account.supabase
    .from("meals")
    .update({ posted_at: null })
    .eq("id", mealId)
    .eq("user_id", account.user.id)
    .select("id")
    .maybeSingle();
  if (error || !data) throw new Error("unpost_meal_failed");

  refreshFriends();
  return { posted: false };
}

async function requireCheerAccount() {
  const account = await getAuthenticatedUser();
  if (!account) throw new Error("authentication_required");
  return account;
}

async function mealCheer(
  account: NonNullable<Awaited<ReturnType<typeof getAuthenticatedUser>>>,
  mealId: string,
): Promise<MealCheer> {
  const cheers = await loadMealCheers(account.supabase, [mealId], account.user.id);
  return cheerFor(cheers, mealId);
}

export async function toggleMealLike(mealId: string) {
  if (!isUuid(mealId)) throw new Error("invalid_meal");
  const account = await requireCheerAccount();

  const existing = await account.supabase
    .from("meal_likes")
    .select("meal_id")
    .eq("meal_id", mealId)
    .eq("user_id", account.user.id)
    .maybeSingle();
  if (existing.error) throw new Error("like_failed");

  if (existing.data) {
    const { error } = await account.supabase
      .from("meal_likes")
      .delete()
      .eq("meal_id", mealId)
      .eq("user_id", account.user.id);
    if (error) throw new Error("like_failed");
  } else {
    const { error } = await account.supabase.from("meal_likes").insert({
      meal_id: mealId,
    });
    if (error) throw new Error("like_failed");
  }

  refreshFriends();
  const cheer = await mealCheer(account, mealId);
  return { liked: cheer.liked, likeCount: cheer.likeCount };
}

export async function setMealSticker(mealId: string, sticker: string) {
  if (!isUuid(mealId) || !isMealSticker(sticker)) {
    throw new Error("invalid_sticker");
  }
  const account = await requireCheerAccount();

  const existing = await account.supabase
    .from("meal_stickers")
    .select("sticker")
    .eq("meal_id", mealId)
    .eq("user_id", account.user.id)
    .maybeSingle();
  if (existing.error) throw new Error("sticker_failed");

  if (existing.data?.sticker === sticker) {
    const { error } = await account.supabase
      .from("meal_stickers")
      .delete()
      .eq("meal_id", mealId)
      .eq("user_id", account.user.id);
    if (error) throw new Error("sticker_failed");
  } else if (existing.data) {
    const { error } = await account.supabase
      .from("meal_stickers")
      .update({ sticker })
      .eq("meal_id", mealId)
      .eq("user_id", account.user.id);
    if (error) throw new Error("sticker_failed");
  } else {
    const { error } = await account.supabase.from("meal_stickers").insert({
      meal_id: mealId,
      sticker,
    });
    if (error) throw new Error("sticker_failed");
  }

  refreshFriends();
  const cheer = await mealCheer(account, mealId);
  return {
    mySticker: cheer.mySticker as MealSticker | null,
    stickers: cheer.stickers,
  };
}

export async function addMealComment(mealId: string, body: unknown) {
  if (!isUuid(mealId)) throw new Error("invalid_meal");
  const text = normalizeComment(body);
  if (!text) throw new Error("invalid_comment");
  const account = await requireCheerAccount();

  const { error } = await account.supabase.from("meal_comments").insert({
    meal_id: mealId,
    body: text,
  });
  if (error) throw new Error("comment_failed");

  refreshFriends();
  const cheer = await mealCheer(account, mealId);
  return { comments: cheer.comments };
}

export async function removeMealComment(commentId: string) {
  if (!isUuid(commentId)) throw new Error("invalid_comment");
  const account = await requireCheerAccount();

  const existing = await account.supabase
    .from("meal_comments")
    .select("id, meal_id")
    .eq("id", commentId)
    .eq("user_id", account.user.id)
    .maybeSingle();
  if (existing.error || !existing.data || !isUuid(existing.data.meal_id)) {
    throw new Error("comment_failed");
  }

  const { error } = await account.supabase
    .from("meal_comments")
    .delete()
    .eq("id", commentId)
    .eq("user_id", account.user.id);
  if (error) throw new Error("comment_failed");

  refreshFriends();
  const cheer = await mealCheer(account, existing.data.meal_id);
  return { comments: cheer.comments };
}
