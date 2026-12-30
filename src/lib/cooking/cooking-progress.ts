type Progress = { step: number; checked: boolean[] };

let activeRecipe: string | null = null;
const sessions = new Map<string, Progress>();
const listeners = new Set<() => void>();

export const noCookingRecipe = () => null;
export const noCookingProgress = () => undefined;
export const getActiveCookingRecipe = () => activeRecipe;
export const getCookingProgress = (id: string) => sessions.get(id);

export function watchCookingProgress(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

export function saveCookingProgress(id: string, progress: Progress) {
  activeRecipe = id;
  sessions.set(id, progress);
  for (const listener of listeners) listener();
}

export function clearCookingProgress(id: string) {
  sessions.delete(id);
  if (activeRecipe === id) activeRecipe = null;
  for (const listener of listeners) listener();
}
