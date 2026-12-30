/**
 * Which recipes each use may open. Viewing leaves the choice to row security, which
 * also lets mutual friends read a shared or posted recipe. Cooking stays with
 * starters and the cook's own, the only ones `complete_meal` accepts.
 */
export type RecipeUse = "view" | "cook";

export function limitRecipeAccess<Query extends { or(filters: string): Query }>(
  query: Query,
  use: RecipeUse,
  userId: string,
): Query {
  return use === "cook" ? query.or(`user_id.is.null,user_id.eq.${userId}`) : query;
}
