// Ancient Kingdoms: from the market steps to the throne.
import { COLORS, costume, face, INK, mod, oval, robe, themed, THEMES, torso } from "../costume-kit.mjs";

Object.assign(THEMES, {
  nemes: { label: "Pharaoh Stripe", cell: (x, y) => (mod(y + Math.abs(x + 0.5 - 40) * 0.35, 6) < 3 ? ["#2f5aa0", "#213f78"] : null) },
  scales: { label: "Lamellar", cell: (x, y) => (mod(y, 5) === 4 || mod(x + (mod(Math.floor(y / 5), 2) ? 2 : 0), 4) === 0 ? ["#6d4027", "#4c2b1b"] : null) },
  lacing: { label: "Lacing", cell: (x, y) => (mod(y, 6) > 3 ? ["#d8412f", "#9c2a2a"] : mod(x, 4) === 1 && mod(y, 6) < 2 ? ["#f2b632", "#c17a22"] : null) },
});

export default [
  ...costume("uncommon", {
    hat: ["Beggar’s Cap", (p) => {
      p.add((dx, y) => oval(dx, y, -2, 17, 30, 13.5 + Math.sin(dx * 0.4) * 1.2, 2.2), "cocoa", { cx: -2, cy: 16, rx: 31, ry: 14 });
      p.band("cocoa", 21, 28, 27);
      p.block(5, 8, 15, 17, "olive");
      p.dots([[4, 10], [4, 13], [15, 10], [15, 13], [7, 7], [11, 7], [7, 17], [11, 17]], COLORS.l);
    }],
    clothes: ["Beggar’s Robes", (p) => {
      p.robe("khaki", { lines: (dx, y) => Math.abs(dx - 4 - (y - 60) * 0.12) < 0.5 && y > 66 });
      p.block(-13, 77, -5, 84, "cocoa");
      p.block(6, 64, 13, 70, "olive");
      p.dots([[-14, 79], [-14, 82], [-5, 79], [-5, 82], [5, 66], [13, 67], [8, 70], [11, 70]], COLORS.l);
      p.belt("sand", 73.5);
      p.block(-3.5, 75, -1, 83, "sand");
    }, { wear: { sleeves: "khaki", legs: "cocoa" } }],
  }),
  ...costume("uncommon", {
    hat: ["Laurel Wreath", (p) => {
      const arc = (dx) => 36 - Math.sqrt(Math.max(0, 1 - (dx / 31) ** 2)) * 18;
      for (let i = 6; i >= 0; i -= 1) for (const side of [-1, 1]) {
        const x = 3 + i * 4;
        p.add((dx, y) => { const [u, v] = [(dx * side - x) * 0.8 + (y - arc(x)) * 0.6, (y - arc(x)) * 0.8 - (dx * side - x) * 0.6]; return (u / 3) ** 2 + (v / 6) ** 2 < 1; }, i % 2 ? "basil" : "forest", { flat: true });
      }
      p.ball(0, 19, 3.4, 3.4, "gold");
    }, { open: true }],
    clothes: ["Toga", (p) => {
      p.robe("linen", { lines: (dx, y) => y > 76 && mod(Math.floor(dx + 40), 7) === 0 });
      p.add((dx, y) => robe(dx, y) && dx > -17 + (y - 60) * 0.95 && dx < -8 + (y - 60) * 1.15 && y > 59, "linen", { flat: true });
      p.add((dx, y) => robe(dx, y) && Math.abs(dx + 13 - (y - 60) * 1.0) < 1.9, "velvet", { flat: true });
      p.ball(-9, 65, 3.2, 3.2, "gold");
    }, { wear: { legs: "sand" } }],
  }),
  ...costume("uncommon", {
    hat: ["Centurion’s Helm", (p) => {
      // A crest from ear to ear.
      p.add((dx, y) => oval(dx, y, 0, 14, 25, 18, 2.2) && y < 14, "ember", { cy: 8, rx: 26, ry: 18, lines: (dx, y) => mod(Math.floor(dx + 40), 5) === 0 && y < 8 });
      p.hood("copper", { open: (dx, y) => Math.abs(dx) < 21 && y > 27 && !(Math.abs(dx) > 17 && y > 44), top: 6, bottom: 60, rx: 29.5 });
      p.add((dx, y) => y > 21.5 && y < 28 && Math.abs(dx) < 30, "gold", { flat: true });
      p.studs([[24, 34], [24, 52], [0.6, 24]], "#fff0a0", "#97502f");
    }],
    clothes: ["Centurion’s Armor", (p) => {
      p.cape("ember");
      p.body("ember", 86);
      p.pair((dx, y) => y > 76 && y < 84 && mod(Math.floor(dx), 5) !== 4 && dx < 16.5, "leather", { flat: true });
      p.add((dx, y) => torso(77)(dx, y), "iron", { cy: 67, rx: 18, ry: 16, shine: false, lines: (dx, y) => mod(Math.floor(y), 4) === 1 || Math.abs(dx) < 0.6 });
      p.belt("gold", 75);
      p.studs([[0.6, 76]], "#fff0a0", "#97502f");
    }, { wear: { sleeves: "ember", legs: "sand" } }],
  }),
  ...costume("uncommon", {
    hat: ["Steppe Rider’s Hat", (p) => {
      p.add((dx, y) => y > -3 && y < 24 && Math.abs(dx) < 3 + 23 * ((y + 3) / 27) ** 0.75, "teal", { cy: 18, rx: 27, ry: 24, lines: (dx, y) => Math.abs(Math.abs(dx) - (y + 3) * 0.32) < 0.5 });
      p.ball(0, -2, 4, 4, "ember");
      p.add((dx, y) => (Math.abs(dx) < 31 && Math.abs(y - 23.5) < 5.4 + Math.sin(dx * 1.4) * 0.7) || (Math.abs(Math.abs(dx) - 28) < 4 + Math.sin(y) * 0.6 && y > 23 && y < 46), "fur", { cy: 24, rx: 32, ry: 14, shine: false });
    }],
    clothes: ["Steppe Rider’s Armor", (p) => {
      p.body("teal", 86.5);
      p.add((dx, y) => torso(80)(dx, y) && y > 60, themed("fur", "scales"), { cy: 68, rx: 18, ry: 22, shine: false });
      p.strap(1, "ember", 2.6);
      p.belt("ember", 75);
      p.ball(0, 77, 3, 3, "gold");
      p.pair((dx, y) => oval(dx, y, 9, 60, 8, 5) && y > 57, "fur", { flat: true });
    }, { wear: { sleeves: "teal", legs: "cocoa", gloves: "leather" } }],
  }),
  ...costume("uncommon", {
    hat: ["Viking Raider’s Helm and Beard", (p) => {
      // A braided beard below the mouth, then the helm with its eye guard.
      p.add((dx, y) => { const d = Math.abs(dx); return d < 25 && y > 47 + Math.max(0, 9 - d) * 0.9 - Math.max(0, d - 15) * 0.8 && y < 66 - (d / 25) ** 2 * 14 && !(d < 6 && y < 55.5); }, "tangerine", { cy: 54, rx: 26, ry: 14, shine: false, lines: (dx, y) => mod(Math.floor(Math.abs(dx)), 6) === 3 && y > 57 });
      for (const side of [-1, 1]) { p.ball(side * 6, 67, 3.4, 4, "tangerine"); p.block(side * 6 - 2.4, 69, side * 6 + 2.4, 73, "gold"); }
      p.dome("iron", { rx: 29, top: 1, base: 27, lines: (dx) => Math.abs(Math.abs(dx) - 12) < 0.5 });
      p.band("copper", 22, 28, 29, { flat: true });
      p.add((dx, y) => Math.abs(dx) < 3 && y > 21 && y < 45 - Math.abs(dx), "copper", { flat: true });
      p.studs([[8, 24], [18, 24]], "#fff0a0", "#97502f");
    }],
    clothes: ["Viking Raider’s Furs", (p) => {
      p.body("cocoa", 85);
      p.add((dx, y) => y > 57 && y < 70 + Math.sin(dx * 1.1) * 1.4 - Math.abs(dx) * 0.12 && Math.abs(dx) < 16.6, "fur", { cy: 62, rx: 18, ry: 12, shine: false, lines: (dx, y) => mod(Math.floor(dx * 1.3 + y * 2), 11) === 0 });
      p.belt("leather", 75);
      p.ball(0, 77, 3.6, 3.6, "iron");
      p.studs([[7, 76], [12, 76]], "#e8f1f4", "#657080");
    }, { wear: { sleeves: "olive", legs: "leather", gloves: "leather" } }],
  }),
  ...costume("rare", {
    hat: ["Samurai’s Kabuto", (p) => {
      // Neck plates flare out, then the bowl and a gold crescent.
      p.pair((dx, y) => dx > 20 && dx < 27 + (y - 22) * 0.36 && y > 22 && y < 52, themed("soot", "lacing"), { cx: 26, cy: 36, rx: 10, ry: 18, shine: false });
      p.dome("soot", { rx: 28.5, top: 4, base: 27, lines: (dx) => mod(Math.floor(Math.abs(dx)), 7) === 6 });
      p.add((dx, y) => Math.abs(dx) < 31 && y > 21 + Math.abs(dx) * 0.05 && y < 28 + Math.abs(dx) * 0.12, "velvet", { flat: true });
      p.add((dx, y) => oval(dx, y, 0, 3, 21, 16) && !oval(dx, y, 0, -3, 17.5, 15.5) && y > -5, "gold", { cy: 8, rx: 22, ry: 12, shine: false });
      p.ball(0, 19, 4, 4, "gold");
    }],
    clothes: ["Samurai’s Armor", (p) => {
      p.body("soot", 86);
      p.add((dx, y) => torso(75)(dx, y), themed("soot", "lacing"), { cy: 66, rx: 18, ry: 16, shine: false });
      p.pair((dx, y) => y > 76 && y < 85 && dx > 0.5 && dx < 16.8 && mod(Math.floor(dx), 8) !== 7, themed("soot", "lacing"), { flat: true });
      p.belt("gold", 73.5);
      p.art([".yy..yy.", "yyyyyyyy", ".yyyyyy.", "..yyyy..", ".yy..yy."], 40, 73, COLORS, true);
    }, { wear: { sleeves: "velvet", legs: "soot", gloves: "soot" } }],
  }),
  ...costume("legendary", {
    hat: ["Golden Pharaoh’s Nemes", (p) => {
      p.add((dx, y) => { const d = Math.abs(dx); return !face()(dx, y) && y < 74 && (oval(dx, y, 0, 33, 31.5, 29, 2.6) && y < 40 || (y > 30 && d < 31 + (y - 30) * 0.12 && d > 20)); }, themed("gold", "nemes"), { cy: 34, rx: 34, ry: 42, shine: false });
      p.band("gold", 20.5, 26, 27.5, { flat: true });
      // The cobra.
      p.add((dx, y) => oval(dx, y, 0, 10, 6 - Math.max(0, y - 10) * 0.25, 8.5, 2), "gold", { cy: 9, rx: 7, ry: 9, lines: (dx, y) => y > 9 && mod(Math.floor(y), 3) === 0 && Math.abs(dx) < 2.6 });
      p.dots([[-3, 6], [2, 6]], INK);
      p.dots([[-1, 11], [0, 11]], COLORS.r);
      p.ball(0, 22.5, 3, 3, "glow");
      p.sweep(0.5, 12);
      p.twinkle([[0, 21], [-5, 5], [6, 8]]);
    }],
    clothes: ["Golden Pharaoh’s Regalia", (p) => {
      p.robe("linen", { lines: (dx, y) => y > 78 && mod(Math.floor(dx + 40), 5) === 0 });
      p.add((dx, y) => y > 75 && y < 87 && Math.abs(dx) < 5.6, themed("gold", "nemes"), { flat: true });
      // A broad collar in rings of gold, blue and red.
      [["gold", 15.5], ["blueberry", 13], ["gold", 10.6], ["ember", 8.4]].forEach(([color, r]) => p.add((dx, y) => y > 57 && oval(dx, y, 0, 57.5, r + 1.6, r), color, { flat: true }));
      p.belt("gold", 75);
      p.add((dx, y) => Math.abs(dx) + Math.abs(y - 77) * 1.1 < 4.6, "glow", { flat: true });
      // Crook and flail.
      p.rod((grow) => (dx, y) => (Math.abs(dx - 28) < 2 + grow && y > 55 && y < 87) || (Math.abs(Math.hypot(dx - 32.6, y - 55) - 4.6) < 2 + grow && y < 56.6), "gold");
      for (const y of [60, 66, 72, 78, 84]) p.fill((dx, v) => Math.abs(dx - 28) < 1.2 && Math.abs(v - y) < 1.4, "#2f5aa0");
      p.pole([-27, 87], [-31, 58], "gold", 2.1);
      for (const [x, y] of [[-37.4, 72], [-33.6, 74]]) { p.pole([-31, 58], [x, y - 3], "blueberry", 1.6); p.ball(x, y, 2.3, 3.2, "ember", { flat: true }); }
      p.sweep(0.4);
      p.twinkle([[0, 77], [-32, 62], [10, 66]]);
    }, { wear: { legs: "gold" } }],
  }),
  ...costume("rare", {
    hat: ["Gladiator Champion’s Helm", (p) => {
      // Goes with the Six-Pack Apron. A tall crest, a winged brow and laurels.
      p.add((dx, y) => oval(dx, y, 0, 17, 13 - Math.max(0, y) * 0.1, 23) && y < 12, "ember", { cy: 4, rx: 14, ry: 18, lines: (dx, y) => mod(Math.floor(dx + 40), 4) === 0 && y < 6 });
      p.add((dx, y) => oval(dx, y, 0, 27, 29.5, 23, 2.3) && y < 63 && y > 3 && !(face(1.6)(dx, y) && y > 27) && !(y > 60 - Math.abs(dx) * 0.3 && Math.abs(dx) < 14) && (y < 32 || Math.abs(dx) > 16), "gold", { cy: 22, rx: 31, ry: 30 });
      p.pair((dx, y) => dx > 17 && dx < 28 - Math.max(0, y - 50) * 0.7 && y > 30 && y < 61 && !(oval(dx, y, 0, 42, 20.5, 16)), "gold", { cx: 24, cy: 40, rx: 8, ry: 18 });
      p.pair((dx, y) => Math.abs(dx - 24) < 1.4 && y > 36 && y < 50, "ember", { flat: true });
      p.add((dx, y) => Math.abs(dx) < 34 && Math.abs(y - 25 + Math.abs(dx) * 0.08) < 3.8 - Math.abs(dx) * 0.03, "gold", { cy: 24, rx: 36, ry: 6 });
      p.add((dx, y) => Math.abs(dx) < 3.4 && y > 1 && y < 24, "gold", { flat: true });
      for (const side of [-1, 1]) for (let i = 0; i < 4; i += 1) p.add((dx, y) => { const [u, v] = [dx * side - 9 - i * 4.6, y - 17.4 + i * 1.6]; return (u * 0.8 + v * 0.6) ** 2 / 14 + (v * 0.8 - u * 0.6) ** 2 / 3.4 < 1; }, "basil", { flat: true });
      p.ball(0, 17, 4, 4, "ember"); p.dots([[-2, 15], [-1, 15]], "#ffb0a0");
      p.studs([[30, 23]], "#fff0a0", "#c17a22");
    }],
  }),
];
