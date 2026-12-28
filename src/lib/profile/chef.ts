export const options = {
  skin: {
    default: "Peach",
    fair: "Fair",
    tan: "Tan",
    brown: "Brown",
    deep: "Deep",
  },
  hairColor: {
    default: "Chestnut",
    black: "Black",
    auburn: "Auburn",
    blonde: "Blonde",
    silver: "Silver",
  },
  hairstyle: { default: "Swoop", curls: "Curls", braids: "Braids" },
  expression: { default: "Smile", wink: "Wink", grin: "Grin" },
};

export const skins = {
  default: { face: "#ffcb97", shade: "#eb906e", hand: "#ffbf8d", blush: "#fa857c" },
  fair: { face: "#ffe3c4", shade: "#e8b48a", hand: "#f3d0aa", blush: "#f0a090" },
  tan: { face: "#e0a36c", shade: "#b56e3e", hand: "#d49258", blush: "#d46a62" },
  brown: { face: "#b56b43", shade: "#7d4529", hand: "#a45d38", blush: "#c45a52" },
  deep: { face: "#7a4330", shade: "#4f291c", hand: "#6a3826", blush: "#a34a48" },
} as const;

export const hairColors = {
  default: { hair: "#7e4241", shine: "#c4704c" },
  black: { hair: "#2b1a22", shine: "#5c3d48" },
  auburn: { hair: "#a33a2a", shine: "#d46a4c" },
  blonde: { hair: "#d4a24a", shine: "#f0d48a" },
  silver: { hair: "#8f868c", shine: "#d2cbd0" },
} as const;

// MVP clothing stays locked. Later cosmetics can reopen these slots.
export const lockedLook = { apron: "white", hat: "toque" } as const;

export type Chef = {
  [K in keyof typeof options]: keyof (typeof options)[K];
};

type ChefRow = {
  hairstyle?: string | null;
  expression?: string | null;
  skin_color?: string | null;
  hair_color?: string | null;
};

function isOption<K extends keyof Chef>(
  field: K,
  value: unknown,
): value is Chef[K] {
  return typeof value === "string" && Object.hasOwn(options[field], value);
}

// A new profile has no row. Older saved looks keep hair and expression.
// Missing or unknown appearance keys fall back independently. Clothing is ignored.
export function readChef(row: ChefRow | null): Chef {
  return {
    skin: isOption("skin", row?.skin_color) ? row.skin_color : "default",
    hairColor: isOption("hairColor", row?.hair_color)
      ? row.hair_color
      : "default",
    hairstyle: isOption("hairstyle", row?.hairstyle)
      ? row.hairstyle
      : "default",
    expression: isOption("expression", row?.expression)
      ? row.expression
      : "default",
  };
}

export function parseProfile(form: FormData) {
  const name = form.get("display_name");
  const skin = form.get("skin");
  const hairColor = form.get("hairColor");
  const hairstyle = form.get("hairstyle");
  const expression = form.get("expression");

  if (
    typeof name !== "string" ||
    Array.from(name.trim()).length > 60 ||
    !isOption("skin", skin) ||
    !isOption("hairColor", hairColor) ||
    !isOption("hairstyle", hairstyle) ||
    !isOption("expression", expression)
  ) {
    return null;
  }

  return {
    display_name: name.trim() || null,
    skin_color: skin,
    hair_color: hairColor,
    hairstyle,
    expression,
    ...lockedLook,
  };
}
