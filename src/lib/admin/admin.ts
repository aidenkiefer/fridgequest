import { garmentArt } from "../profile/chef-pixels.ts";
import { cosmetics, isCosmeticId, type CosmeticId } from "../quests/catalog.ts";
import { boxRarities, parseLootBox, type LootBox, type Rarity } from "../quests/loot-box.ts";

export type Player = {
  id: string;
  name: string;
  email: string;
  joinedAt: string | null;
  signedInAt: string | null;
  crumbs: number;
  admin: boolean;
};

export type CatalogPiece = {
  id: CosmeticId;
  price: number;
  rarity: Rarity;
  shape: string;
  /** Whether the weekly shop picks it by itself. */
  inRotation: boolean;
  starter: boolean;
};

/** A box that is not ready was retired. Boxes players saved still open with its odds. */
export type CatalogBox = LootBox & { ready: boolean };
export type LegendarySet = { id: string; name: string; items: CosmeticId[] };
export type Catalog = { pieces: CatalogPiece[]; boxes: CatalogBox[]; sets: LegendarySet[] };

/** What the shop sells. Null means the automatic pick. */
export type ShopPicks = { pieces: CosmeticId[] | null; boxes: string[] | null; set: string | null };

export type ShopPlan = {
  weekStart: string;
  weekEndsAt: string;
  monthStart: string;
  monthEndsAt: string;
  auto: ShopPicks;
  picked: ShopPicks;
  nextBoxes: string[];
  nextSets: string[];
};

export type Report = {
  id: string;
  kind: "profile" | "photo" | "comment";
  reason: string;
  createdAt: string;
  reporter: string;
  reported: string;
  reportedEmail: string | null;
  /** The name, meal title or comment as it is now, or null once deleted. */
  text: string | null;
  photoPath: string | null;
};

type Row = Record<string, unknown>;
const record = (value: unknown): Row =>
  value && typeof value === "object" && !Array.isArray(value) ? (value as Row) : {};
const rows = (value: unknown): Row[] => (Array.isArray(value) ? value.map(record) : []);
const text = (value: unknown) => (typeof value === "string" && value ? value : null);
const count = (value: unknown) => (Number.isInteger(value) ? (value as number) : 0);
const strings = (value: unknown) => (Array.isArray(value) ? value.filter((one) => typeof one === "string") : []);

export function parsePlayers(value: unknown): Player[] {
  return rows(value).flatMap((row) => {
    const id = text(row.id);
    if (!id) return [];
    return [{
      id,
      name: text(row.name) ?? "No name yet",
      email: text(row.email) ?? "No email",
      joinedAt: text(row.joined_at),
      signedInAt: text(row.signed_in_at),
      crumbs: count(row.crumbs),
      admin: row.admin === true,
    }];
  });
}

/** Everything this version can draw. */
export function parseCatalog(value: unknown): Catalog {
  const row = record(value);
  return {
    pieces: rows(row.pieces).flatMap((piece) => {
      const rarity = boxRarities.find((one) => one === piece.rarity);
      // Players make Shinies themselves, so none can go in the shop or a quest.
      if (!isCosmeticId(piece.id) || !rarity) return [];
      return [{
        id: piece.id,
        price: count(piece.price),
        rarity,
        shape: text(piece.shape) ?? "",
        // The weekly shop only picks hats and aprons.
        inRotation: piece.distribution === "shop" && cosmetics[piece.id].slot !== "background",
        starter: piece.starter === true,
      }];
    }),
    boxes: rows(row.boxes).flatMap((entry) => {
      const box = parseLootBox(entry);
      return box ? [{ ...box, ready: entry.ready === true }] : [];
    }),
    sets: rows(row.sets).flatMap((entry) => {
      const [id, name] = [text(entry.id), text(entry.name)];
      return id && name ? [{ id, name, items: strings(entry.items).filter(isCosmeticId) }] : [];
    }),
  };
}

function parsePicks(value: unknown): ShopPicks {
  const row = record(value);
  return {
    pieces: Array.isArray(row.pieces) ? row.pieces.filter(isCosmeticId) : null,
    boxes: Array.isArray(row.boxes) ? strings(row.boxes) : null,
    set: text(row.set),
  };
}

export function parseShopPlan(value: unknown): ShopPlan | null {
  const row = record(value);
  const [weekStart, weekEndsAt, monthStart, monthEndsAt] =
    [row.week_start, row.week_ends_at, row.month_start, row.month_ends_at].map(text);
  if (!weekStart || !weekEndsAt || !monthStart || !monthEndsAt) return null;
  return {
    weekStart,
    weekEndsAt,
    monthStart,
    monthEndsAt,
    auto: parsePicks(row.auto),
    picked: parsePicks(row.picked),
    nextBoxes: strings(row.next_boxes),
    nextSets: strings(row.next_sets),
  };
}

export function parseReports(value: unknown): Report[] {
  return rows(value).flatMap((row) => {
    const [id, reason, createdAt] = [row.id, row.reason, row.created_at].map(text);
    const kind = (["profile", "photo", "comment"] as const).find((one) => one === row.kind);
    if (!id || !reason || !createdAt || !kind) return [];
    return [{
      id,
      kind,
      reason,
      createdAt,
      reporter: text(row.reporter) ?? "A deleted account",
      reported: text(row.reported) ?? "a deleted account",
      reportedEmail: text(row.reported_email),
      text: text(row.text),
      photoPath: text(row.photo_path),
    }];
  });
}

/** "7.5%" from 75 in 1,000. Small odds keep two places. */
export const odds = (perThousand: number) => `${Number((perThousand / 10).toFixed(2))}%`;

/** The boxes on sale that hold a piece, with its chance in each out of 1,000. */
export function boxesWith(boxes: readonly CatalogBox[], id: CosmeticId) {
  return boxes.flatMap((box) => {
    const chance = box.ready && box.chances.find(({ items }) => items.includes(id));
    return chance ? [{ id: box.id, name: box.name, perThousand: chance.perThousand / chance.items.length }] : [];
  });
}

const patterns: Record<string, string> = {
  plain: "Solid",
  gingham: "Gingham",
  check: "Check",
  dots: "Dots",
  bigdots: "Big dots",
  stripes: "Stripes",
  picnic: "Picnic check",
  breton: "Breton stripes",
  diagonal: "Diagonal stripes",
  argyle: "Argyle",
  houndstooth: "Houndstooth",
  camo: "Camo",
};

/**
 * The colors a piece is drawn with, and the pattern its id names. The database has no
 * color or pattern of its own yet, so a themed piece shows its colors only.
 */
export function pieceLook(id: CosmeticId) {
  const piece = cosmetics[id];
  const colors = piece.slot === "background"
    ? [piece.fill, ...("check" in piece ? [piece.check.slice(0, 7)] : [])]
    : (garmentArt(id)?.colors ?? "").split(" ").filter((color) => /^#[0-9a-f]{6}$/i.test(color) && color !== "#442336");
  // "picnic-boater" is a hat shape, not a pattern.
  const words = id.replace("picnic-boater", "").split("-");
  return { colors: [...new Set(colors)], pattern: words.map((word) => patterns[word]).find(Boolean) ?? null };
}

export const slotNames = { hat: "Hat", apron: "Apron", background: "Kitchen background" } as const;

/** "stitch-pocket-apron" as "Stitch pocket apron". */
export const shapeName = (shape: string) => {
  const words = shape.replaceAll("-", " ");
  return words.charAt(0).toUpperCase() + words.slice(1);
};
