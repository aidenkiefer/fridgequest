const uuid =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const friendCode = /^[A-HJ-NP-Z2-9]{8}$/;
const photoPath =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\/[^/]+$/i;

export type FriendshipStatus = "pending" | "accepted";

/** What a friend's chef looks like, including the apron, hat and wall they have equipped. */
type FriendChef = {
  presentation?: string | null;
  hairstyle?: string | null;
  expression?: string | null;
  skin_color?: string | null;
  hair_color?: string | null;
  eye_color?: string | null;
  name_color?: string | null;
  personality?: string | null;
  apron?: string | null;
  hat?: string | null;
  kitchen_background?: string | null;
};

export type FriendCook = {
  id: string;
  name: string;
  chef: FriendChef;
};

/** The profile columns to load for `toFriendCook`. */
export const friendCookColumns =
  "id, display_name, presentation, hairstyle, skin_color, hair_color, eye_color, expression, name_color, personality, apron, hat, kitchen_background";

export type FriendCookRow = Required<FriendChef> & {
  id: string;
  display_name: string | null;
};

export type FriendshipRow = {
  id: unknown;
  requester_id: unknown;
  addressee_id: unknown;
  status: unknown;
};

export type FeedMealRow = {
  id: unknown;
  user_id: unknown;
  title: unknown;
  photo_path: unknown;
  cooked_at: unknown;
  posted_at: unknown;
  recipe_id?: unknown;
};

export type FeedMeal = {
  id: string;
  cookId: string;
  title: string;
  photoPath: string | null;
  cookedAt: string;
  postedAt: string;
  recipeId: string | null;
};

export function normalizeFriendCode(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const code = value.trim().toUpperCase().replaceAll(/\s+/g, "");
  return friendCode.test(code) ? code : null;
}

export function isUuid(value: unknown): value is string {
  return typeof value === "string" && uuid.test(value);
}

export function cookName(displayName: string | null | undefined) {
  const name = displayName?.trim();
  return name ? name : "Chef";
}

/** Friends whose profile can't be read yet, such as pending requests, get the starter chef. */
export function toFriendCook(
  row: FriendCookRow | null | undefined,
  id: string,
): FriendCook {
  if (!row) return { id, name: cookName(null), chef: {} };
  const { display_name, ...chef } = row;
  return { id, name: cookName(display_name), chef };
}

export function friendProfilePath(cookId: string) {
  return `/friends/${cookId}`;
}

export function isKitchenRecipe(
  ownerId: string | null | undefined,
  viewerId: string,
) {
  return ownerId == null || ownerId === viewerId;
}

export type FriendRecipeRow = {
  id: unknown;
  title: unknown;
};

export type FriendRecipe = {
  id: string;
  title: string;
};

export function toFriendRecipe(row: FriendRecipeRow): FriendRecipe | null {
  if (!isUuid(row.id)) return null;
  if (typeof row.title !== "string" || !row.title.trim()) return null;
  return { id: row.id, title: row.title.trim() };
}

export function toFriendRecipes(rows: FriendRecipeRow[] | null): FriendRecipe[] {
  return (rows ?? []).flatMap((row) => {
    const recipe = toFriendRecipe(row);
    return recipe ? [recipe] : [];
  });
}

export function otherCookId(
  row: FriendshipRow,
  userId: string,
): string | null {
  if (!isUuid(row.requester_id) || !isUuid(row.addressee_id)) return null;
  if (row.requester_id === userId) return row.addressee_id;
  if (row.addressee_id === userId) return row.requester_id;
  return null;
}

export function toFeedMeal(row: FeedMealRow): FeedMeal | null {
  if (!isUuid(row.id) || !isUuid(row.user_id)) return null;
  if (typeof row.title !== "string" || !row.title.trim()) return null;
  if (
    typeof row.cooked_at !== "string" ||
    Number.isNaN(Date.parse(row.cooked_at))
  ) {
    return null;
  }
  if (
    typeof row.posted_at !== "string" ||
    Number.isNaN(Date.parse(row.posted_at))
  ) {
    return null;
  }

  let photo: string | null = null;
  if (row.photo_path != null) {
    if (typeof row.photo_path !== "string" || !photoPath.test(row.photo_path)) {
      return null;
    }
    photo = row.photo_path;
  }

  let recipeId: string | null = null;
  if (row.recipe_id != null) {
    if (!isUuid(row.recipe_id)) return null;
    recipeId = row.recipe_id;
  }

  return {
    id: row.id,
    cookId: row.user_id,
    title: row.title.trim(),
    photoPath: photo,
    cookedAt: row.cooked_at,
    postedAt: row.posted_at,
    recipeId,
  };
}

export function toFeedMeals(rows: FeedMealRow[] | null): FeedMeal[] {
  return (rows ?? []).flatMap((row) => {
    const meal = toFeedMeal(row);
    return meal ? [meal] : [];
  });
}

export function visiblePhotoPaths(meals: { photoPath: string | null }[]) {
  return [
    ...new Set(meals.flatMap((meal) => (meal.photoPath ? [meal.photoPath] : []))),
  ];
}

export function requestFriendResult(
  data: unknown,
  error: { message?: string } | null,
): "pending" | "accepted" | "already_friends" | "missing" | "invalid" | "error" {
  if (error?.message?.includes("invalid_friend_code")) return "invalid";
  if (error?.message?.includes("cook_not_found")) return "missing";
  if (error) return "error";
  if (data === "pending" || data === "accepted" || data === "already_friends") {
    return data;
  }
  return "error";
}
