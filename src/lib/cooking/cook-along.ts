const uuid =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function isUuid(value: unknown): value is string {
  return typeof value === "string" && uuid.test(value);
}

export type CookAlongFriend = {
  id: string;
  name: string;
};

export type CookAlongTag = {
  mealId: string;
  cookId: string;
};

export function parseTagCookAlongRequest(request: unknown): {
  mealId: string;
  friendId: string;
} | null {
  if (!request || typeof request !== "object") return null;
  const { mealId, friendId } = request as Record<string, unknown>;
  if (!isUuid(mealId) || !isUuid(friendId)) return null;
  return { mealId, friendId };
}

export function cookAlongLabel(names: readonly string[]) {
  const unique = [...new Set(names.map((name) => name.trim()).filter(Boolean))];
  if (!unique.length) return null;
  if (unique.length === 1) return `With ${unique[0]}`;
  if (unique.length === 2) return `With ${unique[0]} and ${unique[1]}`;
  return `With ${unique[0]} and ${unique.length - 1} more`;
}

export function tagsByMeal(rows: { meal_id: unknown; cook_id: unknown }[] | null) {
  const tags = new Map<string, string[]>();
  for (const row of rows ?? []) {
    if (!isUuid(row.meal_id) || !isUuid(row.cook_id)) continue;
    const list = tags.get(row.meal_id) ?? [];
    if (!list.includes(row.cook_id)) list.push(row.cook_id);
    tags.set(row.meal_id, list);
  }
  return tags;
}
