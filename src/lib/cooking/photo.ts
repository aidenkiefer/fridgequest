const uuid =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const mealPhotoBucket = "meal-photos";
export const mealPhotoMaxBytes = 5 * 1024 * 1024;

const extensions = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
} as const;

export type MealPhotoType = keyof typeof extensions;

export function isMealPhotoType(value: string): value is MealPhotoType {
  return value in extensions;
}

export function mealPhotoObjectPath(
  userId: string,
  mealId: string,
  contentType: string,
): string | null {
  if (!uuid.test(userId) || !uuid.test(mealId) || !isMealPhotoType(contentType)) {
    return null;
  }
  return `${userId}/${mealId}.${extensions[contentType]}`;
}

export function parseAttachMealPhotoRequest(request: unknown): {
  mealId: string;
  photoPath: string;
} | null {
  if (!request || typeof request !== "object") return null;
  const { mealId, photoPath } = request as Record<string, unknown>;
  if (typeof mealId !== "string" || !uuid.test(mealId)) return null;
  if (typeof photoPath !== "string") return null;
  const match = photoPath.match(
    /^([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\.(jpg|png|webp)$/i,
  );
  if (!match || match[2].toLowerCase() !== mealId.toLowerCase()) return null;
  return { mealId, photoPath };
}

export function isOwnMealPhotoPath(photoPath: string, userId: string) {
  return photoPath.startsWith(`${userId}/`) && !photoPath.includes("..");
}
