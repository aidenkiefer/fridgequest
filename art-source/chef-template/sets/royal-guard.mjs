// Royal Guard: the castle and everyone in it.
import { belt, cape, COLORS, costume, CUSTOM, face, hat, horn, INK, mod, outfit, oval, PALETTES, plain, robe, slugOf, themed, torso, wide } from "../costume-kit.mjs";

const PLUME = COLORS;
const HATS = {
  "kettle-helm": hat(({ add, put, studs }, { cloth }) => {
    // A mail coif frames the face, and the pointed helm sits on it.
    add((dx, y) => oval(dx, y, 0, 38, 30, 28, 2.5) && y > 20 && y < 63 && !face()(dx, y), themed("iron", "mail"), { cy: 38, rx: 31, ry: 30, shine: false });
    add((dx, y) => y < 25 && y > 1 && Math.abs(dx) < 25 * Math.min(1, ((y - 1) / 24) ** 0.62), cloth, { cy: 20, rx: 27, ry: 22 });
    add((dx, y) => Math.abs(dx) < 2.6 && y > -2 && y < 23, cloth, { flat: true });
    add((dx, y) => Math.abs(dx) < 33 && Math.abs(y - 23.5 - Math.abs(dx) * 0.16) < 3.4 - Math.abs(dx) * 0.03, cloth, { cy: 25, rx: 36, ry: 9 });
    studs([[9, 19], [17, 20]], "#e8f1f4", "#657080");
    for (let x = 14; x < 32; x += 1) put(x, Math.round(22.5 + (40 - x) * 0.16), PALETTES[cloth.palette].light);
  }),
  "feather-cap": hat(({ add }, { cloth, trim }) => {
    // The feather stands behind the cap.
    add(horn([16, 18], [31, 12], [31, -1], 6, 3.4), trim, { cx: 26, cy: 8, rx: 13, ry: 16, shine: false, lines: (dx, y) => y > 1 && horn([16, 18], [31, 12], [31, -1], 0.7, 0.7)(dx, y) });
    add((dx, y) => oval(dx, y, -1.5, 18, 30, 13, 2.2), cloth, { cx: -2, cy: 17, rx: 31, ry: 13 });
    add((dx, y) => y > 21.5 && y < 29 && Math.abs(dx) < 27, cloth, { cy: 25, rx: 28, ry: 8, shine: false });
    add((dx, y) => oval(dx, y, 17, 24, 3.6, 3.6), "gold", { cx: 17, cy: 24, rx: 4, ry: 4 });
  }),
  "jester-cap": hat(({ add }, { cloth, trim }) => {
    add(horn([-4, 17], [-24, -6], [-34, 19], 13, 3), cloth, { cx: -14, cy: 14, rx: 26, ry: 18 });
    add(horn([4, 17], [24, -6], [34, 19], 13, 3), trim, { cx: 18, cy: 14, rx: 20, ry: 18 });
    add(horn([0, 18], [0, 6], [0, -1], 11, 3), "velvet", { cy: 12, rx: 12, ry: 16 });
    for (const [x, y] of [[-34.5, 22], [34.5, 22], [0, -2]]) add((dx, v) => oval(dx, v, x, y, 3.7, 3.7), "gold", { cx: x, cy: y, rx: 4, ry: 4, lines: (dx, v) => Math.abs(dx - x) < 0.6 && v > y + 0.4 });
    for (let i = -3; i <= 3; i += 1) add((dx, y) => Math.abs(dx - i * 8) < 4.2 - Math.max(0, y - 26) * 0.8 && y > 21 && y < 31, mod(i, 2) ? cloth : trim, { flat: true });
  }),
  "ranger-hood": hat(({ add, art }, { cloth }) => {
    const opening = (dx, y) => oval(dx, y, 0, 42, 23, 21.5 + Math.max(0, 6 - Math.abs(dx)) * 0.35, 2.2);
    // Leaf ears, then the hood with its point.
    for (const side of [-1, 1]) add((dx, y) => { const d = dx * side; return d > 24 && d < 39.5 && Math.abs(y - 41 + (d - 24) * 0.5) < 5.4 * Math.sqrt(Math.max(0, (39.5 - d) / 15)); }, "olive", { cx: side * 31, cy: 38, rx: 9, ry: 7, shine: false, lines: (dx, y) => Math.abs(y - 41 + (dx * side - 24) * 0.5) < 0.5 && dx * side < 37 });
    add((dx, y) => (oval(dx, y, 0, 36, 30, 31, 2.4) || oval(dx, y, 0, 12, 13 - Math.max(0, 10 - y) * 1.1, 14, 2)) && y < 62 && !opening(dx, y), cloth, { cy: 34, rx: 31, ry: 34 });
    add((dx, y) => !opening(dx, y) && oval(dx, y, 0, 42, 25.8, 24.4, 2.2) && y < 62, "leather", { flat: true });
    art(["..l..", ".leE.", ".leE.", "leEEe", "leEEe", ".eEe.", "..E.."], 40, 14, PLUME, true);
  }),
  "executioner-hood": hat(({ add }, { cloth }) => {
    const holes = (dx, y) => oval(Math.abs(dx), y, 10.2, 40.5, 6.6, 6.2, 2.6);
    add((dx, y) => (oval(dx, y, 0, 37, 30.5, 31, 2.5) || oval(dx, y, 0, 13, 9 - Math.max(0, 8 - y), 13, 2)) && y < 63 - Math.abs(dx) * 0.16 && !holes(dx, y), cloth, {
      cy: 34, rx: 31, ry: 34, lines: (dx, y) => Math.abs(dx) < 0.6 && y > 8 && y < 33,
    });
  }),
  "golden-helm": hat(({ add, art }, { cloth, trim }) => {
    // A long plume falls behind the helm, which keeps the face open.
    add(horn([2, 8], [26, -12], [36, 24], 7.5, 3), trim, { cx: 18, cy: 6, rx: 22, ry: 20, lines: (dx, y) => mod(Math.round(dx * 0.8 + y * 0.6), 9) === 0 && dx > 8 });
    const opening = (dx, y) => Math.abs(dx) < 21.5 && y > 29 && y < 57.5 && !(Math.abs(dx) < 2.2 && y < 37 - Math.abs(dx) * 1.4);
    add((dx, y) => (oval(dx, y, 0, 35, 31, 32, 2.5) && y < 62 - Math.max(0, 9 - Math.abs(dx)) * 0.4) && !opening(dx, y), cloth, { cy: 34, rx: 32, ry: 34 });
    add((dx, y) => Math.abs(dx) < 2.9 && y > 1 && y < 30, cloth, { flat: true });
    // The raised visor, with breathing slits.
    add((dx, y) => oval(dx, y, 0, 24, 29.5, 8.5, 3) && y < 30, cloth, { cy: 22, rx: 30, ry: 10, lines: (dx, y) => Math.abs(y - 23) < 0.6 && Math.abs(dx) > 6 && Math.abs(dx) < 22 && mod(Math.floor(dx), 5) !== 0 });
    for (const side of [-1, 1]) add((dx, y) => oval(dx, y, side * 27.5, 27, 4.2, 4.2), "ermine", { cx: side * 27.5, cy: 27, rx: 4.6, ry: 4.6 });
    art([".r.r.", "rwrrR", "rrrrR", ".rrR.", "..R.."], 40, 20, PLUME, true);
  }),
};

const OUTFITS = {
  "guard-tabard": outfit(({ add, art, studs }, { cloth, trim }) => {
    add(torso(84), themed("iron", "mail"), { cy: 70, rx: 18, ry: 30, shine: false });
    add((dx, y) => y > 57 && y < 86 && Math.abs(dx) < 11.5, cloth, { cy: 68, rx: 12, ry: 26, shine: false });
    add(belt(75), trim, { flat: true });
    studs([[1, 76]], "#fff0a0", "#c17a22");
    art(["..g..", ".ggg.", "ggggg", "g.g.g", "..g..", "..g.."], 40, 66, PLUME);
  }),
  "page-doublet": outfit(({ add, studs }, { cloth, trim }) => {
    add(torso(81), cloth, { cy: 68, rx: 18, ry: 30, shine: false, lines: (dx, y) => Math.abs(dx) < 0.6 && y > 66 });
    add((dx, y) => y > 74 && y < 84 && Math.abs(dx) < 16.8 && !(Math.abs(dx) < 1.2 && y > 79), cloth, { cy: 76, rx: 18, ry: 12, shine: false, lines: (dx, y) => mod(Math.floor(Math.abs(dx)), 6) === 5 && y > 78 });
    add(belt(73), "leather", { flat: true });
    add((dx, y) => y > 59 && y < 67.5 - Math.abs(Math.abs(dx) - 5.5) * 0.5 && Math.abs(dx) < 12, trim, { flat: true, lines: (dx) => Math.abs(dx) < 0.6 });
    studs([[2.6, 69]], "#fff0a0", "#c17a22");
    studs([[0.6, 74]], "#fff0a0", "#c17a22");
  }),
  "jester-motley": outfit(({ add, studs }, { cloth }) => {
    add(torso(84), cloth, { cy: 70, rx: 18, ry: 30, shine: false });
    for (const [x, color] of [[-12, "velvet"], [12, "velvet"], [-6, "gold"], [6, "gold"], [0, "purple"]]) {
      add((dx, y) => y > 57 && y < 70 && Math.abs(dx - x) < 4.2 - Math.max(0, y - 63) * 0.62, color, { flat: true });
    }
    studs([[0, 70], [6, 70], [12, 70]], "#fff0a0", "#c17a22");
    add(belt(77), "velvet", { flat: true });
  }),
  "ranger-cloak": outfit(({ add, art, studs }, { cloth, trim }) => {
    add(cape, cloth, { cy: 72, rx: 30, ry: 26, shine: false });
    add(torso(83), trim, { cy: 68, rx: 18, ry: 30, shine: false });
    add((dx, y) => Math.abs(dx - (y - 70) * 0.9) < 2.4 && y > 60 && y < 80 && torso(83)(dx, y), "leather", { flat: true });
    add(belt(75), "leather", { flat: true });
    studs([[0.6, 76]], "#fff0a0", "#c17a22");
    // The cloak's two edges meet at a leaf clasp.
    for (const side of [-1, 1]) add((dx, y) => { const d = dx * side; return y > 58 && y < 86 && d < 17 && d > Math.min(13, 1 + Math.max(0, y - 66) * 0.95); }, cloth, { cx: side * 10, cy: 68, rx: 12, ry: 24, shine: false });
    art(["..l..", ".leE.", "leEEe", ".eEe.", "..E.."], 40, 63, PLUME, true);
  }),
  "executioner-harness": outfit(({ add, studs }, { cloth, trim }) => {
    add(torso(85), cloth, { cy: 68, rx: 18, ry: 30, shine: false });
    for (const side of [-1, 1]) add((dx, y) => Math.abs(dx * side - (74 - y) * 0.95) < 2.3 && y > 58 && y < 77 && torso(85)(dx, y), trim, { flat: true });
    add((dx, y) => y > 74 && y < 80 && Math.abs(dx) < wide(y), trim, { flat: true });
    add((dx, y) => oval(dx, y, 0, 67.5, 4.2, 4.2, 3), "iron", { cy: 67.5, rx: 4.6, ry: 4.6 });
    add((dx, y) => Math.abs(dx) < 4 && y > 73.5 && y < 81 && !(Math.abs(dx) < 1.6 && y > 76 && y < 79), "iron", { flat: true });
    studs([[8, 77], [13, 77]], "#e8f1f4", "#657080");
  }),
  "golden-armor": outfit(({ add, art, studs, pole }, { cloth, trim }) => {
    // A longsword in one hand and a heart shield in the other.
    pole([30, 80], [35, 50], "chrome", 2.4); pole([25, 77], [36, 79], "gold", 1.9); pole([29, 84], [30, 79], "leather", 1.9);
    add(cape, trim, { cy: 72, rx: 30, ry: 26, shine: false });
    add((dx, y) => { const d = Math.abs(dx + 30); return y > 64 && d < 9.4 && y < 87 - (d / 9.4) ** 2 * 9; }, cloth, { cx: -30, cy: 72, rx: 11, ry: 13 });
    add((dx, y) => { const d = Math.abs(dx + 30); return y > 67 && d < 6.6 && y < 83 - (d / 6.6) ** 2 * 7; }, trim, { flat: true });
    art(["gg.gg", "ggggg", ".ggg.", "..g.."], 10, 72, PLUME);
    add((dx, y) => y > 74 && y < 86.5 && Math.abs(dx) < 17.5 && !(Math.abs(dx) < 1 && y > 82), themed("iron", "mail"), { cy: 78, rx: 19, ry: 14, shine: false });
    // Skirt plates, then the breastplate with its ridge and crest.
    for (const side of [-1, 1]) add((dx, y) => { const d = dx * side; return d > 1.4 && d < 17.6 && y > 75 && y < 85.5 - Math.abs(d - 9) * 0.35; }, cloth, { cx: side * 9, cy: 78, rx: 9, ry: 9, lines: (dx, y) => Math.abs(y - 80) < 0.6 });
    add((dx, y) => torso(77)(dx, y) && y < 77 - Math.abs(dx) * 0.12, cloth, { cy: 67, rx: 18, ry: 14 });
    add((dx, y) => y > 57 && y < 65 && Math.abs(dx) < 13, cloth, { flat: true });
    add(belt(75), "leather", { flat: true });
    art(["rr.rr", "rwrrR", "rrrrR", ".rrR.", "..R.."], 40, 67, PLUME, true);
    studs([[0.6, 76]], "#fff0a0", "#c17a22");
    studs([[10, 68], [10, 72]], "#fff0a0", "#c17a22");
  }),
};
Object.assign(CUSTOM, HATS, OUTFITS);

const piece = (slot) => (name, rarity, shape, rest = {}) => ({ name, slot, rarity, shape, ...rest });
const [H1, A1] = [piece("hat"), piece("apron")];
export default [
  H1("Guard’s Kettle Helm", "uncommon", "kettle-helm", { cloth: plain("iron") }),
  A1("Guard’s Tabard", "uncommon", "guard-tabard", { cloth: plain("velvet"), trim: plain("leather"), wear: { sleeves: "iron", legs: "charcoal" } }),
  H1("Page’s Feather Cap", "uncommon", "feather-cap", { cloth: plain("forest"), trim: plain("ermine") }),
  A1("Page’s Doublet", "uncommon", "page-doublet", { cloth: plain("forest"), trim: plain("ermine"), wear: { sleeves: "forest", legs: "bone" } }),
  H1("Jester’s Cap", "uncommon", "jester-cap", { cloth: plain("purple"), trim: plain("gold") }),
  A1("Jester’s Motley", "uncommon", "jester-motley", { cloth: themed("purple", "harlequin"), wear: { sleeves: "purple", legs: "gold" } }),
  H1("Elf Ranger’s Hood", "uncommon", "ranger-hood", { cloth: plain("forest") }),
  A1("Elf Ranger’s Cloak", "uncommon", "ranger-cloak", { cloth: plain("forest"), trim: plain("olive"), wear: { sleeves: "olive", legs: "leather", gloves: "leather" } }),
  H1("Executioner’s Hood", "uncommon", "executioner-hood", { cloth: plain("soot") }),
  A1("Executioner’s Harness", "uncommon", "executioner-harness", { cloth: plain("soot"), trim: plain("leather"), wear: { legs: "soot", gloves: "leather" } }),
  H1("Golden Knight’s Helm", "rare", "golden-helm", { cloth: plain("gold"), trim: plain("velvet") }),
  A1("Golden Knight’s Armor", "rare", "golden-armor", { cloth: plain("gold"), trim: plain("velvet"), wear: { sleeves: "gold", legs: "gold", gloves: "iron" } }),
].map((design) => ({ slug: slugOf(design.name), ...design })).concat(costume("rare", {
  hat: ["Dark Knight’s Helm", (p) => {
    // Curved horns, and eyes that glow in a closed visor.
    p.pair(horn([20, 14], [38, 12], [34, -5], 7, 1.8), "bone", { cx: 30, cy: 8, rx: 12, ry: 14 });
    p.hood("soot", { open: () => false, rx: 31, top: 3, bottom: 64 });
    p.add((dx, y) => Math.abs(dx) < 3 && y > 0 && y < 64, "purple", { flat: true });
    p.pair((dx, y) => dx > 2 && dx < 22 && y > 35 + dx * -0.16 + 2 && y < 45 - dx * 0.2, "coal", { flat: true });
    for (let i = 0; i < 7; i += 1) for (const side of [-1, 1]) { const x = side * (7 + i) - (side < 0 ? 1 : 0); p.dots([[x, 40 - (i >> 1)], [x, 39 - (i >> 1)]], i > 1 && i < 6 ? "#ff9af0" : "#c050d8"); }
    for (const y of [50, 53, 56]) for (const side of [-1, 1]) for (let i = 0; i < 9; i += 1) p.dots([[side * (7 + i), y]], INK);
    p.pair((dx, y) => Math.abs(dx - 25) < 2.4 && y > 26 && y < 31, "iron", { flat: true });
  }],
  clothes: ["Dark Knight’s Armor", (p) => {
    p.cape("purple");
    p.body("coal", 86.5);
    p.pair((dx, y) => dx > 1.4 && dx < 17 && y > 76 && y < 85.5 - Math.abs(dx - 9) * 0.35, "soot", { cx: 9, cy: 78, rx: 9, ry: 9 });
    p.add((dx, y) => torso(77)(dx, y), "soot", { cy: 67, rx: 18, ry: 14 });
    p.belt("purple", 75);
    p.art([".w.w.", "wwwww", "wkwkw", ".www.", ".w.w."], 40, 66, { ...COLORS, w: "#ece4cd" }, true);
  }, { wear: { sleeves: "soot", legs: "soot", gloves: "purple" } }],
}), costume("legendary", {
  hat: ["Royal Crown", (p) => {
    // Velvet under gold arches, an ermine brim, and a cross on an orb.
    p.dome("velvet", { rx: 25, top: 0, base: 22 });
    for (const side of [-1, 1]) p.rod((grow) => (dx, y) => y < 20 && dx * side > -2 && Math.abs(Math.hypot(dx / 20, (y - 21) / 21) - 1) * 20 < 1.8 + grow, "gold");
    for (const x of [-25, -12.5, 0, 12.5, 25]) {
      p.add((dx, y) => y > 5 && y < 21 && Math.abs(dx - x) < (y - 4) * 0.42, "gold", { cx: x, cy: 14, rx: 7, ry: 10, shine: false });
      p.ball(x, 5.6, 2.7, 2.7, "ermine", { flat: true });
      p.ball(x, 14.6, 2.3, 2.6, x ? "glow" : "ember", { flat: true });
    }
    p.ball(0, -0.4, 4, 3.6, "gold");
    p.art([".g.", "ggg", ".g."], 40, -6, COLORS, true);
    p.band("gold", 17.5, 26, 28.5, { shine: true });
    for (const [x, cloth] of [[-21, "ember"], [-14, "ermine"], [-7.5, "sky"], [7.5, "sky"], [14, "ermine"], [21, "ember"]]) p.ball(x, 21.6, Math.abs(x) === 14 ? 2 : 2.7, Math.abs(x) === 14 ? 2 : 2.7, cloth, { flat: true });
    p.add((dx, y) => Math.abs(dx) + Math.abs(y - 21.6) < 5.4, "ember", { flat: true }); p.dots([[-1, 20], [0, 20], [-1, 21]], "#ffb0a0");
    p.band(themed("ermine", "ermine"), 25, 31.4, 30);
      p.sweep();
      p.twinkle([[-25, 14], [0, 22], [13, 13], [-13, 13], [25, 14], [0, -3]]);
  }],
  clothes: ["Ermine Mantle", (p) => {
    const train = (dx, y) => y > 60 && Math.abs(dx) < 23 + (y - 62) * 0.5 && y < 87.5;
    p.add(train, themed("velvet", "brocade"), { cy: 72, rx: 34, ry: 26, shine: false });
    p.add((dx, y) => train(dx, y) && (y > 82.5 || Math.abs(dx) > 19 + (y - 62) * 0.5), themed("ermine", "ermine"), { flat: true });
    // Scepter and orb.
    p.pole([27, 87], [32, 60], "gold", 2.2);
    p.ball(32.6, 55, 5, 5, "ember"); p.art([".g.", "ggg", ".g."], 73, 46, COLORS, true); p.block(28.6, 59, 36.4, 62.4, "gold");
    p.ball(-31, 77, 7, 7, "gold"); p.fill((dx, y) => Math.hypot(dx + 31, y - 77) < 5.8 && (Math.abs(y - 77) < 1 || (Math.abs(dx + 31) < 1 && y < 77)), "#b5263f");
    p.art([".g.", "ggg", ".g."], 9, 66, COLORS, true);
    p.robe(themed("gold", "brocade"));
    p.pair((dx, y) => robe(dx, y) && dx > 6.4 + Math.max(0, y - 68) * 0.14, "velvet", { cx: 12, cy: 70, rx: 10, ry: 30, shine: false });
    p.pair((dx, y) => robe(dx, y) && y > 66 && Math.abs(dx - 7.6 - Math.max(0, y - 68) * 0.14) < 2.4, themed("ermine", "ermine"), { flat: true });
    p.add((dx, y) => oval(dx, y, 0, 59, 17, 11, 2.4) && y > 57, themed("ermine", "ermine"), { cy: 62, rx: 18, ry: 13, shine: false });
    // The chain of office.
    for (const [x, y] of [[-12, 64.6], [-8.4, 68], [8.4, 68], [12, 64.6]]) p.ball(x, y, 2.2, 2.2, "gold", { flat: true });
    p.ball(0, 71, 4.8, 4.8, "gold"); p.add((dx, y) => Math.abs(dx) + Math.abs(y - 71) < 3.6, "sky", { flat: true });
      p.sweep(0.35);
      p.twinkle([[0, 71], [33, 54], [-31, 74]]);
  }, { wear: { sleeves: "velvet", legs: "bone", gloves: "ermine" } }],
}), costume("legendary", {
  hat: ["Royal Tiara", (p) => {
    // Loops of gold with a jewel hanging in each.
    const line = (dx) => 35 - Math.sqrt(Math.max(0, 1 - (dx / 30) ** 2)) * 16;
    const loops = [[21, 19, 4.6, 5.6, "candy"], [11.6, 14, 5.4, 8, "glow"], [0, 9, 6.6, 11.6, "sky"]];
    for (const [d, cy, rx, ry, gem] of loops) for (const x of d ? [-d, d] : [0]) {
      p.rod((grow) => (dx, y) => Math.abs(Math.hypot((dx - x) / rx, (y - cy) / ry) - 1) * rx < 1.5 + grow, "gold");
      p.ball(x, cy - ry - 0.6, 2.4, 2.4, "ermine", { flat: true });
      p.add((dx, y) => { const t = (y - cy + ry * 0.36) / (ry * 0.9); return t > 0 && t < 1.25 && Math.abs(dx - x) < rx * 0.5 * Math.sin(Math.min(1, t * 0.8 + 0.12) * Math.PI) + 0.6; }, gem, { flat: true });
    }
    p.add((dx, y) => Math.abs(dx) < 28 && y > line(dx) - 2.4 && y < line(dx) + 3.2, "gold", { cy: 22, rx: 30, ry: 12, shine: false });
    for (const x of [-24, -16, -8, 0, 8, 16, 24]) p.ball(x, line(x) + 0.6, 2.1, 2.1, x % 16 ? "ember" : "ermine", { flat: true });
      p.sweep();
      p.twinkle([[0, 8], [-11, 14], [21, 19], [11, 14], [-22, 19]]);
  }, { open: true }],
  clothes: ["Jeweled Court Gown", (p) => {
    // A lace collar stands behind the chin, over a wide brocade skirt.
    p.pair((dx, y) => dx > 12 && Math.hypot(dx * 0.98, y - 66) < 35 && y > 45 + (36 - dx) * 0.7 && y < 70 - (dx - 14) * 0.5, "ermine", { flat: true, lines: (dx, y) => mod(Math.floor(Math.atan2(y - 70, Math.abs(dx)) * 11), 3) === 0 && Math.abs(dx) > 25 });
    const skirt = (dx, y) => y > 70 && y < 87.5 && Math.abs(dx) < 15 + (y - 70) ** 0.8 * 1.9;
    p.add(skirt, themed("purple", "brocade"), { cy: 76, rx: 32, ry: 20, shine: false, lines: (dx, y) => y > 76 && [16, 22].some((d) => Math.abs(Math.abs(dx) - d * (0.5 + (y - 70) / 32)) < 0.5) });
    p.add((dx, y) => skirt(dx, y) && y > 83.4 - Math.abs(Math.sin(dx * 0.4)) * 2, "ermine", { flat: true });
    // A folding fan.
    p.add((dx, y) => { const r = Math.hypot(dx - 28, y - 79); return r < 14 && r > 3 && y < 78 - Math.abs(dx - 30) * 0.3 && dx > 20; }, "candy", { flat: true, lines: (dx, y) => mod(Math.floor(Math.atan2(y - 79, dx - 28) * 5), 2) === 0 });
    p.body("purple", 78);
    p.add((dx, y) => (robe(dx, y) && Math.abs(dx) < Math.max(2, 9 - (y - 60) * 0.42) && y < 78) || (skirt(dx, y) && y > 76 && Math.abs(dx) < 2 + (y - 76) * 0.8), themed("gold", "brocade"), { flat: true });
    p.belt("gold", 74);
    for (const y of [66, 71]) p.ball(0, y, 2.4, 2.4, y > 70 ? "glow" : "candy", { flat: true });
    p.ball(0, 76.4, 3.2, 3, "sky", { flat: true });
    for (const [x, y] of [[-13, 62], [-10, 64], [-7, 65], [7, 65], [10, 64], [13, 62]]) p.art(["ww", "wW"], 40 + x, y - 1, COLORS, true);
      p.sweep(0.3);
      p.twinkle([[-24, 80], [0, 76], [20, 82], [-10, 84], [1, 66], [27, 84], [12, 80]]);
  }, { wear: { sleeves: "purple", legs: "purple", gloves: "ermine" } }],
}));
