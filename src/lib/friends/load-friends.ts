import {
  cookName,
  otherCookId,
  type FriendCook,
  type FriendshipRow,
} from "@/lib/friends/friends";
import type { getAuthenticatedUser } from "@/lib/supabase/server";

type KitchenClient = NonNullable<
  Awaited<ReturnType<typeof getAuthenticatedUser>>
>["supabase"];

const chefSelect =
  "id, display_name, presentation, hairstyle, skin_color, hair_color, eye_color, expression, name_color, personality";

type ProfileRow = {
  id: string;
  display_name: string | null;
  presentation: string | null;
  hairstyle: string | null;
  skin_color: string | null;
  hair_color: string | null;
  eye_color: string | null;
  expression: string | null;
  name_color: string | null;
  personality: string | null;
};

function toCook(row: ProfileRow | undefined, id: string): FriendCook {
  return {
    id,
    name: cookName(row?.display_name),
    chef: {
      presentation: row?.presentation,
      hairstyle: row?.hairstyle,
      skin_color: row?.skin_color,
      hair_color: row?.hair_color,
      eye_color: row?.eye_color,
      expression: row?.expression,
      name_color: row?.name_color,
      personality: row?.personality,
    },
  };
}

export async function loadFriendCooks(supabase: KitchenClient, ids: string[]) {
  if (!ids.length) return new Map<string, FriendCook>();
  const { data, error } = await supabase.from("profiles").select(chefSelect).in("id", ids);
  if (error) return null;
  const profiles = new Map((data ?? []).map((row) => [row.id, row]));
  return new Map(ids.map((id) => [id, toCook(profiles.get(id), id)]));
}

export async function loadFriendDirectory(supabase: KitchenClient, userId: string) {
  const [friendsResult, recipesResult] = await Promise.all([
    supabase.from("friendships").select("id, requester_id, addressee_id, status")
      .order("created_at", { ascending: false }),
    supabase.from("recipes").select("id, title, user_id").eq("source", "personal")
      .not("shared_at", "is", null).neq("user_id", userId).order("title"),
  ]);
  if (friendsResult.error) return null;
  const rows = (friendsResult.data ?? []).flatMap((row) => {
    const id = otherCookId(row, userId);
    return id ? [{ ...row, cookId: id }] : [];
  });
  const recipes = recipesResult.data ?? [];
  const ids = [...new Set([...rows.map((row) => row.cookId), ...recipes.flatMap((row) => row.user_id ? [row.user_id] : [])])];
  const cooks = await loadFriendCooks(supabase, ids);
  if (!cooks) return null;
  const incoming = rows.flatMap((row) => row.status === "pending" && row.addressee_id === userId
    ? [{ id: row.id, cook: cooks.get(row.cookId)! }] : []);
  const outgoing = rows.flatMap((row) => row.status === "pending" && row.requester_id === userId
    ? [{ id: row.id, cook: cooks.get(row.cookId)! }] : []);
  const friends = rows.flatMap((row) => row.status === "accepted" ? [cooks.get(row.cookId)!] : []);
  return {
    incoming, outgoing, friends, recipes: recipes.flatMap((row) => row.user_id ? [
      { id: row.id, title: row.title, cookName: cooks.get(row.user_id)?.name ?? "Chef" },
    ] : []),
  };
}

export async function loadAcceptedFriends(
  supabase: KitchenClient,
  userId: string,
): Promise<FriendCook[]> {
  const friendshipsResult = await supabase
    .from("friendships")
    .select("id, requester_id, addressee_id, status");
  if (friendshipsResult.error) return [];

  const ids = [
    ...new Set(
      ((friendshipsResult.data ?? []) as FriendshipRow[]).flatMap((row) => {
        if (row.status !== "accepted") return [];
        const other = otherCookId(row, userId);
        return other ? [other] : [];
      }),
    ),
  ];
  if (!ids.length) return [];

  const profilesResult = await supabase
    .from("profiles")
    .select(chefSelect)
    .in("id", ids);
  if (profilesResult.error) return [];

  const profiles = new Map(
    ((profilesResult.data ?? []) as ProfileRow[]).map((row) => [row.id, row]),
  );
  return ids.map((id) => toCook(profiles.get(id), id));
}

export async function loadCookNames(
  supabase: KitchenClient,
  ids: string[],
): Promise<Map<string, string>> {
  const names = new Map<string, string>();
  if (!ids.length) return names;
  const profilesResult = await supabase
    .from("profiles")
    .select("id, display_name")
    .in("id", ids);
  if (profilesResult.error) return names;
  for (const row of profilesResult.data ?? []) {
    if (typeof row.id === "string") names.set(row.id, cookName(row.display_name));
  }
  return names;
}
