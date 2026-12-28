export function cloneRecipeResult(
  data: unknown,
  error: { message?: string } | null,
): "ok" | "unavailable" | "error" {
  if (error?.message?.includes("recipe_unavailable")) return "unavailable";
  if (error) return "error";
  return typeof data === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(data)
    ? "ok"
    : "error";
}
