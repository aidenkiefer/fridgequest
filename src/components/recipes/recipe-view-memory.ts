// The last search, sort and filters in this tab, so "Back to recipes" returns to them.
const key = "fridgequest:recipe-view";

export function rememberRecipeView(search: string) {
  try {
    sessionStorage.setItem(key, search);
  } catch {
    // Storage can be blocked. Back then opens the plain list.
  }
}

export function rememberedRecipesHref() {
  try {
    const search = sessionStorage.getItem(key);
    return search ? `/recipes?${search}` : "/recipes";
  } catch {
    return "/recipes";
  }
}
