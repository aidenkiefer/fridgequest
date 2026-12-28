const uuid =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const timeZoneName = /^[A-Za-z0-9_+\-/]{1,64}$/;
const photoPath = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\/[^/]+$/i;

export type CompleteMealRequest = {
  recipeId: string;
  requestId: string;
  timeZone: string;
  photoPath?: string;
};

export function parseCompleteMealRequest(
  request: unknown,
): CompleteMealRequest | null {
  if (!request || typeof request !== "object") return null;
  const { recipeId, requestId, timeZone, photoPath: photo } = request as Record<
    string,
    unknown
  >;
  if (typeof recipeId !== "string" || !uuid.test(recipeId)) return null;
  if (typeof requestId !== "string" || !uuid.test(requestId)) return null;
  if (typeof timeZone !== "string" || !timeZoneName.test(timeZone)) return null;
  if (photo === undefined) return { recipeId, requestId, timeZone };
  if (typeof photo !== "string" || !photoPath.test(photo)) return null;
  return { recipeId, requestId, timeZone, photoPath: photo };
}

export function completeMealResult(
  data: unknown,
  error: { message?: string } | null,
): "saved" | "insufficient_pantry" | "error" {
  if (error?.message?.includes("insufficient_pantry")) {
    return "insufficient_pantry";
  }
  if (error || typeof data !== "string" || !uuid.test(data)) return "error";
  return "saved";
}

export function completeMealId(data: unknown): string | null {
  return typeof data === "string" && uuid.test(data) ? data : null;
}
