import type { ReactNode } from "react";

export default function RecipesLayout({ children }: { children: ReactNode }) {
  return <div className="recipe-library-layout">{children}</div>;
}
