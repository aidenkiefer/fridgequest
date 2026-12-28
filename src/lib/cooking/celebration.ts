import type { Chef } from "@/lib/profile/chef";

// Meal-complete cheer uses a happy face. Androgynous looks can still grin here.
export function cheerChef(chef: Chef): Chef {
  return {
    ...chef,
    expression: chef.presentation === "man" ? "laugh" : "grin",
  };
}
