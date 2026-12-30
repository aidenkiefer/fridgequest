// Sweet Tooth: joins the Cupcake Cap.
import { COLORS, INK, THEMES, costume, eyes, face, mod, oval, robe, themed, torso, wide } from "../costume-kit.mjs";
import "./breakfast-club.mjs"; // registers the waffle cloth

const SPRINKLE = [["#6acaff", "#3a7ca5"], ["#ffd44f", "#e09a2c"], ["#fffdf2", "#d9cdb8"], ["#7dbe62", "#4f8a48"], ["#a866a8", "#70407a"]];
Object.assign(THEMES, {
  sprinkles: { label: "Sprinkles", cell(x, y) { const [i, j] = [Math.floor(x / 5), Math.floor(y / 5)]; const n = mod(i * 7 + j * 11 + i * j * 3, 10); const [u, v] = [mod(x, 5), mod(y, 5)]; return n < 8 && (n % 2 ? u === 1 + (n % 3) && v > 0 && v < 3 : v === 1 + (n % 3) && u > 0 && u < 3) ? SPRINKLE[n % 5] : null; } },
  candyStripe: { label: "Candy Stripe", cell: (x, y) => (mod(x + y, 8) < 4 ? ["#ff6f7d", "#c8405a"] : null) },
  pinstripe: { label: "Pink Pinstripe", cell: (x) => (mod(x, 4) === 0 ? ["#ff8fbd", "#d0588e"] : null) },
  gumballs: { label: "Gumballs", cell(x, y) { const row = Math.floor(y / 5); const [u, v] = [mod(x + (mod(row, 2) ? 3 : 0), 6) - 2.5, mod(y, 5) - 2]; if (u * u + v * v > 5.4) return null; return [["#d8412f", "#9c2a2a"], ["#ffd44f", "#e09a2c"], ["#6acaff", "#3a7ca5"], ["#7dbe62", "#4f8a48"], ["#ff8fbd", "#d0588e"]][mod(Math.floor((x + (mod(row, 2) ? 3 : 0)) / 6) * 3 + row * 2, 5)]; } },
});
const drips = (base, amp) => (dx) => base + Math.sin(dx * 0.55) * amp + Math.cos(dx * 0.21) * amp * 0.5;

export default [
  ...costume("common", {
    hat: ["Soda Jerk’s Cap", (p) => {
      p.add((dx, y) => y < 27 && y > 6 + Math.abs(dx + 4) * 0.28 && Math.abs(dx) < 27, "candy", { cy: 18, rx: 29, ry: 18 });
      p.add((dx, y) => y < 28 && y > 15 + Math.abs(dx + 4) * 0.12 && Math.abs(dx) < 27.6, "linen", { flat: true });
      p.ball(13, 22, 3, 3, "strawberry");
    }],
    clothes: ["Soda Jerk’s Stripes", (p) => {
      p.body(themed("linen", "pinstripe"), 84);
      p.add((dx, y) => y > 72 && y < 86 && Math.abs(dx) < 15.4, "candy", { cy: 74, rx: 17, ry: 14, shine: false });
      p.pair((dx, y) => dx > 0 && dx < 7 && Math.abs(y - 66) < 1 + dx * 0.55, "berry", { flat: true });
      p.ball(0, 66, 1.9, 1.9, "strawberry", { flat: true });
      p.art([".r.", "www", "ppp", "ppp", ".s."], 40, 75, COLORS, true);
    }, { wear: { legs: "charcoal" } }],
  }),
  ...costume("common", {
    hat: ["Peppermint Beret", (p) => {
      p.add((dx, y) => oval(dx, y, 0, 15, 31, 14, 2.2), "ermine", { cy: 13, rx: 32, ry: 15 });
      p.fill((dx, y) => oval(dx, y, 0, 15, 29, 12, 2.2) && mod(Math.floor((Math.atan2((y - 13) * 2.2, dx) + Math.hypot(dx, (y - 13) * 2.2) * 0.05) / (Math.PI / 6) + 24), 2) === 0, "#e8455c", "#b02f4a");
      p.ball(0, 12, 3.4, 2.6, "ermine", { flat: true });
      p.band("strawberry", 21.5, 27.5, 26.5);
    }],
    clothes: ["Candy Cane Sweater", (p) => {
      p.body(themed("linen", "candyStripe"), 81);
      p.add((dx, y) => y > 78 && y < 83 && Math.abs(dx) < wide(y), "strawberry", { flat: true, lines: (dx) => mod(Math.floor(dx + 40), 3) === 0 });
      p.add((dx, y) => y > 58 && y < 66 && Math.abs(dx) < 11, "strawberry", { flat: true });
    }, { wear: { sleeves: "strawberry", legs: "basil" } }],
  }),
  ...costume("uncommon", {
    hat: ["Donut Hat", (p) => {
      p.add((dx, y) => oval(dx, y, 0, 15, 33, 14.5, 2.3), "toast", { cy: 14, rx: 34, ry: 16, shine: false });
      p.add((dx, y) => oval(dx, y, 0, 12, 31, 12.4, 2.3) || (Math.abs(dx) < 30 && y > 12 && y < drips(20, 2.4)(dx)), themed("candy", "sprinkles"), { cy: 10, rx: 33, ry: 14 });
      p.add((dx, y) => oval(dx, y, 0, 8, 8.6, 3.4), "toast", { flat: true });
      p.fill((dx, y) => oval(dx, y, 0, 8.6, 6, 1.8), INK);
    }],
    clothes: ["Donut Sweater", (p) => {
      p.body("mint", 82);
      p.add((dx, y) => { const r = Math.hypot(dx, y - 72); return r < 9.6 && r > 2.6; }, "toast", { flat: true });
      p.add((dx, y) => { const a = Math.atan2(y - 72, dx); const r = Math.hypot(dx, y - 72); return r < 8.4 + Math.sin(a * 7) * 0.8 && r > 2.6; }, themed("candy", "sprinkles"), { flat: true });
    }, { wear: { sleeves: "mint", legs: "cocoa" } }],
  }),
  ...costume("uncommon", {
    hat: ["Gumball Machine Hat", (p) => {
      p.add((dx, y) => oval(dx, y, 0, 13, 25, 17.5, 2.2) && y < 24, themed("ice", "gumballs"), { cy: 11, rx: 27, ry: 20, shine: false });
      p.add((dx, y) => y > -6 && y < 0 && Math.abs(dx) < 10, "ember", { flat: true });
      p.add((dx, y) => y > 21 && y < 29 && Math.abs(dx) < 25 + (y - 21) * 0.5, "ember", { cy: 23, rx: 29, ry: 7 });
      p.fill((dx, y) => { const r = Math.hypot((dx + 14) / 7, (y - 6) / 6); return r < 1 && r > 0.72 && dx < -14 && y < 7; }, "#ffffff");
    }],
    clothes: ["Gumball Machine Suit", (p) => {
      p.body("ember", 86.5);
      p.add((dx, y) => Math.abs(dx) < 10.5 && y > 62 && y < 74, "chrome", { cy: 66, rx: 12, ry: 9, shine: false });
      p.ball(0, 67.6, 3.6, 3.6, "iron");
      p.block(-1.6, 64, 1.6, 71.5, "chrome");
      p.block(-7, 76, 7, 84, "chrome");
      p.fill((dx, y) => Math.abs(dx) < 4.6 && y > 78 && y < 82, "#373b49");
      p.dots([[-2, 80], [-1, 80], [-2, 81], [-1, 81]], COLORS.y);
    }, { wear: { sleeves: "ember", legs: "ember", gloves: "linen" } }],
  }),
  ...costume("uncommon", {
    hat: ["Triple Scoop Hat", (p) => {
      p.ball(-13.5, 16, 14.5, 13, "candy");
      p.ball(13.5, 16, 14.5, 13, "mint");
      p.add((dx, y) => oval(dx, y, 0, 8, 14.5, 12.5) || (Math.abs(dx) < 14 && y > 8 && y < drips(17, 1.8)(dx)), "cream", { cy: 6, rx: 16, ry: 14 });
      p.ball(0, -3, 3.6, 3, "ember");
      p.add((dx, y) => Math.abs(dx) < 28 && y > 22 && y < 29, themed("toast", "waffle"), { flat: true });
      p.dots([[-6, 9], [5, 6], [-2, 13], [7, 12], [-17, 16], [-20, 12], [17, 14], [21, 18]], COLORS.n);
    }],
    clothes: ["Waffle Cone Suit", (p) => {
      p.body("linen", 80);
      p.add((dx, y) => y > 62 && y < 87 && Math.abs(dx) < 16.4 - Math.max(0, y - 66) * 0.32, themed("toast", "waffle"), { cy: 70, rx: 18, ry: 24, shine: false });
      p.add((dx, y) => y > 58 && Math.abs(dx) < 16.2 && y < drips(68, 2)(dx), "candy", { cy: 62, rx: 18, ry: 11 });
    }, { wear: { sleeves: "candy", legs: "toast" } }],
  }),
  ...costume("rare", {
    hat: ["Gingerbread Hood", (p) => {
      const open = face(-1);
      p.hood("toast", { open, rx: 31.5, top: 5, bottom: 64, n: 2.2 });
      // Icing runs in a wavy line around the face, with gumdrops on top.
      p.fill((dx, y) => { const a = Math.atan2((y - 40) / 0.95, dx); const r = Math.hypot(dx / 27.4, (y - 40) / 25.5); return Math.abs(r - 0.98 - Math.sin(a * 14) * 0.035) < 0.032 && y < 61; }, "#fffdf2", "#e8dcc4");
      for (const [x, color] of [[-11, "ember"], [0, "basil"], [11, "ember"]]) p.add((dx, y) => oval(dx, y, x, 9 + Math.abs(x) * 0.12, 4, 4.4) && y < 12.4 + Math.abs(x) * 0.12, color, { cx: x, cy: 8, rx: 5, ry: 5 });
    }],
    clothes: ["Gingerbread Suit", (p) => {
      p.body("toast", 86.5);
      p.fill((dx, y) => torso(84)(dx, y) && Math.abs(dx) < wide(y) - 1 && [80, 82].includes(Math.floor(y) + (mod(Math.floor(dx + 40), 4) < 2 ? 0 : 1)), "#fffdf2", "#e8dcc4");
      for (const [y, color] of [[66, "ember"], [73, "basil"]]) p.ball(0, y, 3, 3, color);
      p.pair((dx, y) => dx > 0 && dx < 8 && y > 58 && Math.abs(y - 61) < 1 + dx * 0.4, "ember", { flat: true });
    }, { wear: { sleeves: "toast", legs: "toast", gloves: "ermine" } }],
  }),
  ...costume("legendary", {
    hat: ["Candy Castle Hat", (p) => {
      // A tiered cake with cone towers, piped icing and a cherry.
      for (const side of [-1, 1]) {
        p.add((dx, y) => Math.abs(dx - side * 24) < 5.6 && y > 8 && y < 27, themed("linen", "candyStripe"), { flat: true });
        p.add((dx, y) => y > -5 && y < 10 && Math.abs(dx - side * 24) < (y + 5) * 0.5, "toast", { cx: side * 24, cy: 4, rx: 8, ry: 10, shine: false, lines: (dx, y) => mod(Math.floor(dx + y), 5) === 0 });
      }
      p.add((dx, y) => Math.abs(dx) < 11.5 && y > -1 && y < 12, "mint", { cy: 4, rx: 13, ry: 9 });
      p.add((dx, y) => Math.abs(dx) < 18.5 && y > 9 && y < 22, "candy", { cy: 14, rx: 20, ry: 10 });
      p.band("cream", 19, 29, 28.5);
      for (const [y, half] of [[1, 10], [11, 16], [21, 26]]) p.add((dx, v) => Math.abs(dx) < half + 1 && v > y - 2 && v < y + 1.6 + Math.abs(Math.sin(dx * 0.62)) * 2, "ermine", { flat: true });
      p.ball(0, -3, 3.4, 3, "ember");
      for (const [x, color] of [[-20, "tangerine"], [-10, "sky"], [0, "strawberry"], [10, "sky"], [20, "tangerine"]]) p.ball(x, 26, 2.4, 2.4, color, { flat: true });
    }],
    clothes: ["Candy Castle Coat", (p) => {
      p.cape("mint");
      p.robe(themed("candy", "sprinkles"));
      p.add((dx, y) => robe(dx, y) && Math.abs(dx) < 6, "cream", { flat: true });
      p.add((dx, y) => y > 57 && y < 68 + Math.abs(Math.sin(dx * 0.5)) * 2.4 && Math.abs(dx) < 16, "ermine", { cy: 62, rx: 18, ry: 11, shine: false });
      p.add((dx, y) => robe(dx, y) && y > 82 + Math.sin(dx * 0.8), "ermine", { flat: true });
      for (const [y, color] of [[73, "ember"], [79, "sky"]]) p.ball(0, y, 2.6, 2.6, color, { flat: true });
      p.art(["rr.rr", "rwrrR", "rrrrR", ".rrR.", "..R.."], 40, 62, COLORS, true);
    }, { wear: { sleeves: "candy", legs: "cream", gloves: "ermine" } }],
  }),
];
