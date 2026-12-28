export const options = {
  hairstyle: { default: "Swoop", curls: "Curls", braids: "Braids" },
  apron: { default: "Tomato", mint: "Mint", sky: "Sky" },
  hat: { default: "Toque", beret: "Beret", none: "None" },
  expression: { default: "Smile", wink: "Wink", grin: "Grin" },
};

export type Chef = {
  [K in keyof typeof options]: keyof (typeof options)[K];
};

function isOption<K extends keyof Chef>(
  field: K,
  value: unknown,
): value is Chef[K] {
  return typeof value === "string" && Object.hasOwn(options[field], value);
}

// A new profile has no row. An older client may not recognize a newer key.
export function readChef(row: Record<keyof Chef, string> | null): Chef {
  return {
    hairstyle: isOption("hairstyle", row?.hairstyle)
      ? row.hairstyle
      : "default",
    apron: isOption("apron", row?.apron) ? row.apron : "default",
    hat: isOption("hat", row?.hat) ? row.hat : "default",
    expression: isOption("expression", row?.expression)
      ? row.expression
      : "default",
  };
}

export function parseProfile(form: FormData) {
  const name = form.get("display_name");
  const hairstyle = form.get("hairstyle");
  const apron = form.get("apron");
  const hat = form.get("hat");
  const expression = form.get("expression");

  if (
    typeof name !== "string" ||
    Array.from(name.trim()).length > 60 ||
    !isOption("hairstyle", hairstyle) ||
    !isOption("apron", apron) ||
    !isOption("hat", hat) ||
    !isOption("expression", expression)
  ) {
    return null;
  }

  return {
    display_name: name.trim() || null,
    hairstyle,
    apron,
    hat,
    expression,
  };
}
