type CatalogName = { id: string; name: string };

export function catalogIngredientLabel({ id, name }: CatalogName) {
  return id === "scallions" ? `${name} (green onion)` : name;
}

export function matchesCatalogName(entry: CatalogName, search: string) {
  const label = catalogIngredientLabel(entry).toLowerCase();
  const query = search.trim().toLowerCase();
  return label.includes(query) || (entry.id === "scallions" && query === "green onions");
}
