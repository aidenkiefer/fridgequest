// The three 64x64 empty-screen pictures, drawn from shapes.
import { makeCanvas } from "../cosmetics/tools/lib/canvas.mjs";
import { any, cut, dots, line, lit, oval, piece, poly, rect } from "./shapes.mjs";

const ground = (c, l, r) => piece(c, oval((l + r) / 2, 58, (r - l) / 2, 3.4), (x, y) => (y < 58 ? "m" : "M"), null);

export function giftInbox() {
  const c = makeCanvas(64, 64);
  ground(c, 14, 50);
  piece(c, rect(29, 38, 35, 58), (x) => (x < 31 ? "v" : "V"));
  dots(c, "g", [25, 55], [25, 56], [26, 57], [39, 56], [38, 57], [40, 55]);
  // The long side, with a rounded roof.
  const roof = (x) => Math.round(13 + Math.max(0, x - 50) ** 1.6 * 0.4);
  piece(c, (x, y) => x >= 17 && x <= 56 && y >= roof(x) && y <= 41, (x, y) => {
    const down = y - roof(x);
    return down < 2 ? "W" : down < 13 && x < 55 ? "c" : "C";
  });
  line(c, "C", 27, 38, 56);
  // The door at the near end.
  const door = any(oval(16.5, 23, 10.4, 10.4), rect(6.1, 23, 26.9, 41));
  piece(c, door, lit("W", "W", "C"));
  piece(c, any(oval(16.5, 24, 6.6, 6.6), rect(10, 24, 23, 36)), lit("c", "c", "c"), "C");
  piece(c, rect(14, 27, 19, 29), (x, y) => (y === 27 ? "p" : "r"));
  // The flag, folded down along the side.
  piece(c, rect(32, 28, 50, 29), "R");
  piece(c, any(rect(43, 28, 51, 35)), lit("p", "r", "R", 1));
  piece(c, rect(32, 27, 34, 30), (x, y) => (y === 27 ? "W" : "y"));
  return c;
}

export function grocery() {
  const c = makeCanvas(64, 64);
  ground(c, 6, 58);
  // The list, folded once and standing behind the basket.
  piece(c, poly([37, 9], [49, 6], [49, 48], [37, 51]), (x) => (x < 39 ? "W" : "c"));
  piece(c, poly([49, 6], [60, 10], [60, 51], [49, 48]), (x) => (x > 58 ? "C" : "W"));
  for (const [y, color] of [[17, "r"], [24, "M"], [31, "b"]]) {
    dots(c, color, [40, y], [41, y], [40, y + 1], [41, y + 1]);
    dots(c, "N", [43, y], [44, y], [45, y], [46, y - 1]);
    dots(c, "N", [52, y], [53, y], [54, y], [55, y + 1], [56, y + 1]);
  }
  // The handle, then the open mouth, then the woven front.
  piece(c, cut(oval(24, 33, 17.5, 19.4), oval(24, 33, 13.5, 15.4)), (x, y) => (x < 14 || y < 15 ? "t" : "T"));
  piece(c, oval(24, 34, 20.5, 4.6), (x, y) => (y < 32 ? "n" : "#5c3433"));
  const front = poly([4, 36], [45, 36], [40, 57], [9, 57]);
  piece(c, front, (x, y, inside) => {
    if (!inside(x - 2, y)) return "t";
    if (!inside(x + 2, y) || y > 55) return "n";
    const [col, row] = [Math.floor(x / 4), Math.floor((y - 41) / 4)];
    if ((y - 41) % 4 === 3) return "n";
    return (col + row) % 2 ? "t" : "T";
  });
  piece(c, any(rect(3, 35, 45, 39)), (x, y) => (y === 35 ? "c" : y < 38 && x < 43 ? "t" : "T"));
  return c;
}

export function readyRecipes() {
  const c = makeCanvas(64, 64);
  ground(c, 6, 58);
  // The cover shows as a berry edge under two pages.
  piece(c, poly([3, 17], [31.5, 21], [60, 17], [60, 50], [31.5, 55], [3, 50]), (x, y) => (y > 49 ? "R" : "r"));
  const top = (x) => 14 + Math.round(5 * Math.sin((Math.min(x, 63 - x) - 6) / 25 * Math.PI / 2) ** 2);
  const page = (l, r) => (x, y) => x >= l && x <= r && y >= top(x) && y <= top(x) + 31;
  piece(c, page(6, 31), (x, y) => (y > top(x) + 29 || x > 28 ? "C" : x > 26 ? "c" : "W"));
  piece(c, page(32, 57), (x, y) => (y > top(x) + 29 || x > 55 ? "C" : x < 35 ? "c" : "W"));
  // A dish on the left page, a few plain lines on the right.
  piece(c, cut(oval(17, 29, 7.5, 7.5), rect(0, 0, 63, 28)), (x, y) => (x < 14 ? "b" : y > 33 ? "B" : "b"));
  line(c, "k", 8, 28, 26);
  dots(c, "C", [14, 25], [14, 24], [15, 23], [19, 25], [19, 24], [20, 23]);
  for (const [y, end] of [[25, 51], [30, 48], [35, 50]]) line(c, "N", 38, y, end);
  dots(c, "r", [38, 25], [39, 25], [40, 25], [41, 25]);
  // A measuring spoon in front: a flat rim, a deep bowl, and a hole in the handle.
  piece(c, cut(rect(44, 48, 62, 51), rect(58, 49, 60, 50)), (x, y) => (y === 48 ? "c" : y < 51 ? "y" : "Y"));
  piece(c, cut(oval(39, 49, 7.5, 8.2), rect(0, 0, 63, 47)), (x, y) => (y === 48 ? "c" : x < 35 ? "c" : x > 42 || y > 55 ? "Y" : "y"));
  return c;
}
