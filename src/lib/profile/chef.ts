import {
  mapCosmetic,
  starterLook,
  type CosmeticId,
} from "../quests/catalog.ts";

export const nameLimit = 12;

export const presentations = ["woman", "androgynous", "man"] as const;
export type Presentation = (typeof presentations)[number];

export const nameColors = {
  red: { label: "Red", fill: "#ba3141" },
  green: { label: "Green", fill: "#2a7a3c" },
  blue: { label: "Blue", fill: "#2458a0" },
  purple: { label: "Purple", fill: "#6d3d8f" },
  orange: { label: "Orange", fill: "#c85a12" },
} as const;
export type NameColor = keyof typeof nameColors;

export const personalities = {
  bold: { label: "Bold" },
  fancy: { label: "Fancy" },
} as const;
export type Personality = keyof typeof personalities;

export const options = {
  skin: {
    milk: "Milk",
    almond: "Almond",
    egg: "Egg",
    latte: "Latte",
    caramel: "Caramel",
    chocolate: "Chocolate",
    darkChocolate: "Dark Chocolate",
  },
  hairColor: {
    cocoa: "Cocoa",
    espresso: "Espresso",
    paprika: "Paprika",
    honey: "Honey",
    sesame: "Sesame",
  },
  eyeColor: {
    cocoa: "Cocoa",
    honey: "Honey",
    matcha: "Matcha",
    blueberry: "Blueberry",
    tea: "Tea",
  },
  hairstyle: {
    braids: "Braids",
    bob: "Bob",
    waves: "Waves",
    ponytail: "Ponytail",
    bun: "Bun",
    pixie: "Pixie",
    swoop: "Swoop",
    curls: "Curls",
    crop: "Crop",
    undercut: "Undercut",
    locs: "Locs",
    shag: "Shag",
    short: "Short",
    sidepart: "Side part",
    buzz: "Buzz",
    fade: "Fade",
    pompadour: "Pompadour",
    fauxhawk: "Fauxhawk",
  },
  expression: {
    smile: "Smile",
    wink: "Wink",
    grin: "Grin",
    shy: "Shy",
    proud: "Proud",
    focused: "Focused",
    calm: "Calm",
    blink: "Blink",
    wonder: "Wonder",
    happy: "Happy",
    sleepy: "Sleepy",
    determined: "Determined",
    smirk: "Smirk",
    steady: "Steady",
    laugh: "Laugh",
    cool: "Cool",
    surprised: "Surprised",
    gentle: "Gentle",
  },
};

export const looks = {
  woman: {
    hairstyle: {
      braids: "Braids",
      bob: "Bob",
      waves: "Waves",
      ponytail: "Ponytail",
      bun: "Bun",
      pixie: "Pixie",
    },
    expression: {
      smile: "Smile",
      wink: "Wink",
      grin: "Grin",
      shy: "Shy",
      proud: "Proud",
      focused: "Focused",
    },
  },
  androgynous: {
    hairstyle: {
      swoop: "Swoop",
      curls: "Curls",
      crop: "Crop",
      undercut: "Undercut",
      locs: "Locs",
      shag: "Shag",
    },
    expression: {
      calm: "Calm",
      blink: "Blink",
      wonder: "Wonder",
      happy: "Happy",
      sleepy: "Sleepy",
      determined: "Determined",
    },
  },
  man: {
    hairstyle: {
      short: "Short",
      sidepart: "Side part",
      buzz: "Buzz",
      fade: "Fade",
      pompadour: "Pompadour",
      fauxhawk: "Fauxhawk",
    },
    expression: {
      smirk: "Smirk",
      steady: "Steady",
      laugh: "Laugh",
      cool: "Cool",
      surprised: "Surprised",
      gentle: "Gentle",
    },
  },
} as const;

export const skins = {
  milk: { face: "#fff4e4", shade: "#e6d0b6", hand: "#f7ead8", blush: "#f0b4aa" },
  almond: { face: "#f0c9a4", shade: "#d2a078", hand: "#e6bc94", blush: "#e09080" },
  egg: { face: "#f3dc9a", shade: "#d2b56a", hand: "#ead08c", blush: "#e0a070" },
  latte: { face: "#e8c09a", shade: "#c49268", hand: "#dcb08a", blush: "#d88878" },
  caramel: { face: "#c4844e", shade: "#9a5c30", hand: "#b47440", blush: "#c46858" },
  chocolate: { face: "#8a4e32", shade: "#5c301e", hand: "#7a4228", blush: "#a05048" },
  darkChocolate: {
    face: "#4e2c20",
    shade: "#2e1812",
    hand: "#422418",
    blush: "#7a3c38",
  },
} as const;

export const hairColors = {
  cocoa: { hair: "#7e4241", shine: "#c4704c", shade: "#5f2f35" },
  espresso: { hair: "#4a2f3b", shine: "#7a5564", shade: "#38222e" },
  paprika: { hair: "#a33a2a", shine: "#d46a4c", shade: "#7c2a28" },
  honey: { hair: "#d4a24a", shine: "#f0d48a", shade: "#ad7634" },
  sesame: { hair: "#8f868c", shine: "#d2cbd0", shade: "#6d636c" },
} as const;

export const eyeColors = {
  cocoa: "#8a5038",
  honey: "#d99a2c",
  matcha: "#5f9e48",
  blueberry: "#4a74c0",
  tea: "#a8703a",
} as const;

export const lockedLook = starterLook;

export type Chef = {
  presentation: Presentation;
  skin: keyof typeof options.skin;
  hairColor: keyof typeof options.hairColor;
  eyeColor: keyof typeof options.eyeColor;
  hairstyle: keyof typeof options.hairstyle;
  expression: keyof typeof options.expression;
  nameColor: NameColor;
  personality: Personality;
  apron: CosmeticId;
  hat: CosmeticId;
  background: CosmeticId;
};

/** A chef as drawn. No hat leaves the whole hairstyle showing. */
export type DrawnChef = Omit<Chef, "hat"> & { hat: CosmeticId | null };

type ChefRow = {
  presentation?: string | null;
  hairstyle?: string | null;
  expression?: string | null;
  skin_color?: string | null;
  hair_color?: string | null;
  eye_color?: string | null;
  name_color?: string | null;
  personality?: string | null;
  apron?: string | null;
  hat?: string | null;
  kitchen_background?: string | null;
};

// Older saved keys, kept so an existing profile still loads a matching look.
const skinAliases: Record<string, Chef["skin"]> = {
  default: "latte",
  fair: "milk",
  tan: "caramel",
  brown: "chocolate",
  deep: "darkChocolate",
};

const hairAliases: Record<string, Chef["hairColor"]> = {
  default: "cocoa",
  black: "espresso",
  auburn: "paprika",
  blonde: "honey",
  silver: "sesame",
};

const hairstyleAliases: Record<string, Chef["hairstyle"]> = {
  default: "swoop",
};

const expressionSlots: Record<string, 0 | 1 | 2> = {
  default: 0,
  smile: 0,
  wink: 1,
  grin: 2,
};

function isKey<T extends Record<string, unknown>>(
  table: T,
  value: unknown,
): value is keyof T & string {
  return typeof value === "string" && Object.hasOwn(table, value);
}

function isPresentation(value: unknown): value is Presentation {
  return presentations.includes(value as Presentation);
}

function mapSkin(value: unknown): Chef["skin"] {
  if (isKey(options.skin, value)) return value;
  if (typeof value === "string" && skinAliases[value]) return skinAliases[value];
  return "latte";
}

function mapHairColor(value: unknown): Chef["hairColor"] {
  if (isKey(options.hairColor, value)) return value;
  if (typeof value === "string" && hairAliases[value]) {
    return hairAliases[value];
  }
  return "cocoa";
}

function mapEyeColor(value: unknown): Chef["eyeColor"] {
  return isKey(options.eyeColor, value) ? value : "cocoa";
}

function mapNameColor(value: unknown): NameColor {
  return isKey(nameColors, value) ? value : "red";
}

function mapPersonality(value: unknown): Personality {
  return isKey(personalities, value) ? value : "bold";
}

function mapHairstyle(value: unknown): Chef["hairstyle"] | null {
  if (isKey(options.hairstyle, value)) return value;
  if (typeof value === "string" && hairstyleAliases[value]) {
    return hairstyleAliases[value];
  }
  return null;
}

function presentationForHairstyle(
  hairstyle: Chef["hairstyle"],
): Presentation | null {
  for (const presentation of presentations) {
    if (Object.hasOwn(looks[presentation].hairstyle, hairstyle)) {
      return presentation;
    }
  }
  return null;
}

function firstHairstyle(presentation: Presentation): Chef["hairstyle"] {
  return Object.keys(looks[presentation].hairstyle)[0] as Chef["hairstyle"];
}

function expressionKeys(presentation: Presentation) {
  return Object.keys(looks[presentation].expression) as Chef["expression"][];
}

function mapExpression(
  value: unknown,
  presentation: Presentation,
): Chef["expression"] {
  const keys = expressionKeys(presentation);
  if (typeof value === "string" && keys.includes(value as Chef["expression"])) {
    return value as Chef["expression"];
  }
  if (typeof value === "string" && value in expressionSlots) {
    return keys[expressionSlots[value]];
  }
  return keys[0];
}

export function lookFor(presentation: Presentation) {
  return looks[presentation];
}

export function withPresentation(
  chef: Chef,
  presentation: Presentation,
): Chef {
  const look = looks[presentation];
  return {
    ...chef,
    presentation,
    hairstyle: Object.hasOwn(look.hairstyle, chef.hairstyle)
      ? chef.hairstyle
      : firstHairstyle(presentation),
    expression: Object.hasOwn(look.expression, chef.expression)
      ? chef.expression
      : expressionKeys(presentation)[0],
  };
}

export function tagName(name: string) {
  const chars = Array.from(name.trim());
  if (chars.length === 0) return "";
  if (chars.length <= nameLimit) return chars.join("");
  return `${chars.slice(0, nameLimit).join("")}…`;
}

// A new profile has no row. Older saved looks keep a matching hairstyle.
// Missing or unknown appearance keys fall back independently. Unknown clothes fall back to the starter look.
export function readChef(row: ChefRow | null): Chef {
  const hairstyle = mapHairstyle(row?.hairstyle) ?? "swoop";
  const presentation = isPresentation(row?.presentation)
    ? row.presentation
    : (presentationForHairstyle(hairstyle) ?? "androgynous");
  const fittedHairstyle = Object.hasOwn(looks[presentation].hairstyle, hairstyle)
    ? hairstyle
    : firstHairstyle(presentation);

  return {
    presentation,
    skin: mapSkin(row?.skin_color),
    hairColor: mapHairColor(row?.hair_color),
    eyeColor: mapEyeColor(row?.eye_color),
    hairstyle: fittedHairstyle,
    expression: mapExpression(row?.expression, presentation),
    nameColor: mapNameColor(row?.name_color),
    personality: mapPersonality(row?.personality),
    apron: mapCosmetic("apron", row?.apron),
    hat: mapCosmetic("hat", row?.hat),
    background: mapCosmetic("background", row?.kitchen_background),
  };
}

export function parseProfile(form: FormData) {
  const name = form.get("display_name");
  const presentation = form.get("presentation");
  const skin = form.get("skin");
  const hairColor = form.get("hairColor");
  const eyeColor = form.get("eyeColor");
  const hairstyle = form.get("hairstyle");
  const expression = form.get("expression");
  const nameColor = form.get("name_color");
  const personality = form.get("personality");

  if (
    typeof name !== "string" ||
    Array.from(name.trim()).length > nameLimit ||
    !isPresentation(presentation) ||
    !isKey(options.skin, skin) ||
    !isKey(options.hairColor, hairColor) ||
    !isKey(options.eyeColor, eyeColor) ||
    !isKey(looks[presentation].hairstyle, hairstyle) ||
    !isKey(looks[presentation].expression, expression) ||
    !isKey(nameColors, nameColor) ||
    !isKey(personalities, personality)
  ) {
    return null;
  }

  return {
    display_name: name.trim() || null,
    presentation,
    skin_color: skin,
    hair_color: hairColor,
    eye_color: eyeColor,
    hairstyle,
    expression,
    name_color: nameColor,
    personality,
  };
}
