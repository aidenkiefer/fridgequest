export const seasons = ["winter", "spring", "summer", "autumn"] as const;
export type Season = (typeof seasons)[number];

export const seasonMarks: Record<Season, string> = {
  winter: "Snowflake",
  spring: "Blossom",
  summer: "Sun",
  autumn: "Leaf",
};

// Northern-hemisphere kitchen seasons from the local calendar month.
export function seasonFor(date = new Date()): Season {
  const month = date.getMonth();
  if (month === 11 || month <= 1) return "winter";
  if (month <= 4) return "spring";
  if (month <= 7) return "summer";
  return "autumn";
}
