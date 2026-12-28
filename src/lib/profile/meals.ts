const uuid =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const photoPath =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\/[^/]+$/i;

export type MealRow = {
  id: unknown;
  title: unknown;
  photo_path: unknown;
  cooked_at: unknown;
  posted_at?: unknown;
};

export type LoggedMeal = {
  id: string;
  title: string;
  photoPath: string | null;
  cookedAt: string;
  postedAt: string | null;
};

export function toLoggedMeal(row: MealRow): LoggedMeal | null {
  if (typeof row.id !== "string" || !uuid.test(row.id)) return null;
  if (typeof row.title !== "string" || !row.title.trim()) return null;
  if (
    typeof row.cooked_at !== "string" ||
    Number.isNaN(Date.parse(row.cooked_at))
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

  let postedAt: string | null = null;
  if (row.posted_at != null) {
    if (
      typeof row.posted_at !== "string" ||
      Number.isNaN(Date.parse(row.posted_at))
    ) {
      return null;
    }
    postedAt = row.posted_at;
  }

  return {
    id: row.id,
    title: row.title.trim(),
    photoPath: photo,
    cookedAt: row.cooked_at,
    postedAt,
  };
}

export function toLoggedMeals(rows: MealRow[] | null): LoggedMeal[] {
  return (rows ?? []).flatMap((row) => {
    const meal = toLoggedMeal(row);
    return meal ? [meal] : [];
  });
}

export function formatCookedAt(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export function ownedPhotoPaths(meals: LoggedMeal[], userId: string) {
  const prefix = `${userId}/`;
  return [
    ...new Set(
      meals.flatMap((meal) =>
        meal.photoPath?.startsWith(prefix) ? [meal.photoPath] : [],
      ),
    ),
  ];
}
