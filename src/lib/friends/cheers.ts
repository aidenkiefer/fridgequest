const uuid =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function isUuid(value: unknown): value is string {
  return typeof value === "string" && uuid.test(value);
}

function cookName(displayName: string | null | undefined) {
  const name = displayName?.trim();
  return name ? name : "Chef";
}

export const mealStickers = [
  "tomato",
  "egg",
  "chili",
  "cake",
  "dumpling",
  "lemon",
] as const;

export type MealSticker = (typeof mealStickers)[number];

export const stickerLabels: Record<MealSticker, string> = {
  tomato: "Tomato",
  egg: "Egg",
  chili: "Chili",
  cake: "Cake",
  dumpling: "Dumpling",
  lemon: "Lemon",
};

export type MealLikeRow = {
  meal_id: unknown;
  user_id: unknown;
};

export type MealCommentRow = {
  id: unknown;
  meal_id: unknown;
  user_id: unknown;
  author_name: unknown;
  body: unknown;
  created_at: unknown;
};

export type MealStickerRow = {
  meal_id: unknown;
  user_id: unknown;
  sticker: unknown;
};

export type MealComment = {
  id: string;
  cookId: string;
  authorName: string;
  body: string;
  createdAt: string;
  mine: boolean;
};

export type StickerTally = {
  sticker: MealSticker;
  count: number;
  mine: boolean;
};

export type MealCheer = {
  likeCount: number;
  liked: boolean;
  mySticker: MealSticker | null;
  stickers: StickerTally[];
  comments: MealComment[];
};

export function isMealSticker(value: unknown): value is MealSticker {
  return (
    typeof value === "string" &&
    (mealStickers as readonly string[]).includes(value)
  );
}

export function normalizeComment(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const body = value.trim().replaceAll(/\s+/g, " ");
  if (body.length < 1 || body.length > 280) return null;
  return body;
}

export function emptyCheer(): MealCheer {
  return {
    likeCount: 0,
    liked: false,
    mySticker: null,
    stickers: [],
    comments: [],
  };
}

export function groupMealCheers({
  mealIds,
  viewerId,
  likes,
  comments,
  stickers,
}: {
  mealIds: string[];
  viewerId: string;
  likes: MealLikeRow[] | null;
  comments: MealCommentRow[] | null;
  stickers: MealStickerRow[] | null;
}): Map<string, MealCheer> {
  const grouped = new Map(mealIds.map((id) => [id, emptyCheer()]));

  for (const row of likes ?? []) {
    if (!isUuid(row.meal_id) || !isUuid(row.user_id)) continue;
    const cheer = grouped.get(row.meal_id);
    if (!cheer) continue;
    cheer.likeCount += 1;
    if (row.user_id === viewerId) cheer.liked = true;
  }

  for (const row of comments ?? []) {
    if (!isUuid(row.id) || !isUuid(row.meal_id) || !isUuid(row.user_id)) {
      continue;
    }
    if (typeof row.body !== "string" || !row.body.trim()) continue;
    if (
      typeof row.created_at !== "string" ||
      Number.isNaN(Date.parse(row.created_at))
    ) {
      continue;
    }
    const cheer = grouped.get(row.meal_id);
    if (!cheer) continue;
    cheer.comments.push({
      id: row.id,
      cookId: row.user_id,
      authorName: cookName(
        typeof row.author_name === "string" ? row.author_name : null,
      ),
      body: row.body.trim(),
      createdAt: row.created_at,
      mine: row.user_id === viewerId,
    });
  }

  for (const cheer of grouped.values()) {
    cheer.comments.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  }

  const stickerCounts = new Map<string, Map<MealSticker, StickerTally>>();
  for (const row of stickers ?? []) {
    if (!isUuid(row.meal_id) || !isUuid(row.user_id) || !isMealSticker(row.sticker)) {
      continue;
    }
    const cheer = grouped.get(row.meal_id);
    if (!cheer) continue;
    if (row.user_id === viewerId) cheer.mySticker = row.sticker;
    let tallies = stickerCounts.get(row.meal_id);
    if (!tallies) {
      tallies = new Map();
      stickerCounts.set(row.meal_id, tallies);
    }
    const current = tallies.get(row.sticker) ?? {
      sticker: row.sticker,
      count: 0,
      mine: false,
    };
    current.count += 1;
    if (row.user_id === viewerId) current.mine = true;
    tallies.set(row.sticker, current);
  }

  for (const [mealId, tallies] of stickerCounts) {
    const cheer = grouped.get(mealId);
    if (!cheer) continue;
    cheer.stickers = mealStickers.flatMap((sticker) => {
      const tally = tallies.get(sticker);
      return tally ? [tally] : [];
    });
  }

  return grouped;
}
