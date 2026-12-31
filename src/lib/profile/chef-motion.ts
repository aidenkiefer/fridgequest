// How Legendary clothes move. Each has a file of changes in public/art/chef-motion,
// written by art-source/chef-template/export-app.mjs.
import { cosmetics } from "../quests/catalog.ts";
import { isShiny, shinies } from "../quests/shinies.ts";
import type { DrawnChef } from "./chef.ts";
import { chefHeight, chefPixels, chefWidth, garmentFrames, hatLift, type ChefLayer, type GarmentFrame, type Pixels } from "./chef-pixels.ts";

const frameCount = 16;
const loaded = new Map<string, Promise<GarmentFrame[]>>();
const pictures = new Map<string, Promise<string[]>>();

/** The worn pieces that move. */
export function movingPieces(chef: Pick<DrawnChef, "apron" | "hat">) {
  return (["apron", "hat"] as const).filter((slot) => {
    const id = chef[slot];
    if (!id) return false;
    const piece = cosmetics[id];
    return "rarity" in piece && (piece.rarity === "legendary" || piece.rarity === "shiny");
  });
}

function loadGarment(id: string) {
  let frames = loaded.get(id);
  if (!frames) {
    frames = fetch(`/art/chef-motion/${isShiny(id) ? shinies[id].shinyOf : id}.json`).then(async (response) => {
      if (!response.ok) throw new Error(`No motion for ${id}`);
      return garmentFrames(id, (await response.json()) as [ChefLayer, ChefLayer | null][]);
    });
    loaded.set(id, frames);
    frames.catch(() => loaded.delete(id));
  }
  return frames;
}

function picture(pixels: Pixels) {
  const canvas = document.createElement("canvas");
  canvas.width = chefWidth;
  canvas.height = chefHeight + hatLift;
  const pen = canvas.getContext("2d")!;
  const image = pen.createImageData(canvas.width, canvas.height);
  pixels.forEach((color, at) => {
    if (!color) return;
    const value = parseInt(color.slice(1), 16);
    image.data.set([value >> 16, (value >> 8) & 255, value & 255, 255], at * 4);
  });
  pen.putImageData(image, 0, 0);
  return canvas.toDataURL();
}

/** Sixteen pictures of the chef, as tall as the canvas plus its hat room. Recent looks are kept. */
export function chefFrames(chef: DrawnChef) {
  const { skin, hairColor, eyeColor, hairstyle, expression, apron, hat } = chef;
  const key = [skin, hairColor, eyeColor, hairstyle, expression, apron, hat].join();
  let frames = pictures.get(key);
  if (!frames) {
    const slots = movingPieces(chef);
    frames = Promise.all(slots.map((slot) => loadGarment(chef[slot]!))).then((garments) =>
      Array.from({ length: frameCount }, (_, frame) =>
        picture(chefPixels(chef, "idle", Object.fromEntries(slots.map((slot, i) => [slot, garments[i][frame]])))),
      ),
    );
    if (pictures.size >= 8) pictures.delete(pictures.keys().next().value!);
    pictures.set(key, frames);
    frames.catch(() => pictures.delete(key));
  }
  return frames;
}
