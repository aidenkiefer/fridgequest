// Writes the review page and manifest: review/index.html and manifest.json.
//   node art-source/ui-kit/review.mjs
//   node art-source/ui-kit/review.mjs --sheet    also photograph it as review/contact-sheet.png
// The page holds its own copies of the art, so it opens straight from disk.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { eachOpaque, getPixel } from "../cosmetics/tools/lib/canvas.mjs";
import { encodePng } from "../cosmetics/tools/lib/png.mjs";
import { chefArt } from "../../src/lib/profile/chef-art.ts";
import { chefHeight, chefPaths, chefWidth, hatLift, pixelPaths } from "../../src/lib/profile/chef-pixels.ts";
import { moments as recipes, sprites as sheets } from "../../src/components/art/reward-moments.ts";
import { cosmetics } from "../../src/lib/quests/catalog.ts";
import { kit } from "./kit.mjs";
import { rarity } from "./palette.mjs";

const here = new URL("./", import.meta.url);
const art = kit();
const data = (bytes) => `data:image/png;base64,${Buffer.from(bytes).toString("base64")}`;
const file = (path) => data(readFileSync(new URL(`../../public/art/${path}.png`, here)));
const src = Object.fromEntries(Object.entries(art).map(([name, { image }]) => [name, data(encodePng(image))]));
const size = (name) => art[name].image;

// ---- Manifest --------------------------------------------------------------
const hex = (rgb) => "#" + [...rgb].slice(0, 3).map((v) => v.toString(16).padStart(2, "0")).join("");
const sourceOf = (name) => name.startsWith("empty/") ? "empty.mjs" : name.startsWith("notepad/") ? "binding.mjs" : /item-splash|chrome|impact-ring|stamp-plate/.test(name) ? "kit.mjs" : "grids.mjs";
const manifest = {
  made: "Drawn by hand and by script for this kit. No generated images.",
  root: "public/art/ui-kit",
  reused: {
    "chef-tabs/chef-tab-pencil": "public/art/icons/pencil.png, unchanged. It reads beside the other five tabs, so there is no second copy.",
    "Gift inbox navigation": "public/art/icons/inbox.png stays the closed inbox. gift-claim is only for the claim action.",
    "Crumbs in the quest arc": "public/art/loot/crumbs-16.png",
    "Dishes, cosmetics and crates": "Existing art, used as foregrounds only.",
    "add-to-list badge": "The green plus from public/art/icons/new-recipe.png, on a new basket.",
    "Not reused": "nav/pantry.png is a closed fridge with no action, status/ready.png is a badge rather than a tick, status/expiring.png is an alarm clock that already means expiry, and icons/grocery.png is a full bag.",
  },
  assets: Object.fromEntries(Object.entries(art).map(([name, { image, use, frames, frameWidth }]) => {
    const used = new Set();
    eachOpaque(image, (x, y) => used.add(hex(getPixel(image, x, y))));
    return [name, {
      width: image.width, height: image.height,
      ...(frames && { frames, frameWidth, frameHeight: image.height, order: "left to right" }),
      use, source: `art-source/ui-kit/${sourceOf(name)}`, palette: [...used].sort(),
    }];
  })),
};
writeFileSync(new URL("manifest.json", here), `${JSON.stringify(manifest, null, 2)}\n`);

// ---- Foregrounds from the app ----------------------------------------------
const keys = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
const svg = (paths, box, extra = "") => `<svg viewBox="${box}" shape-rendering="crispEdges" ${extra}>${paths.map(({ fill, d }) => `<path fill="${fill}" d="${d}"/>`).join("")}</svg>`;
function wearable(id) {
  const layer = chefArt.clothes[id];
  const inks = layer.colors.split(" ");
  const pixels = new Array(chefWidth * (chefHeight + hatLift));
  let [l, r, t, b] = [chefWidth, 0, 999, 0];
  layer.rows.split("/").forEach((row, y) => {
    let x = 0;
    for (const [, count, key] of row.matchAll(/(\d*)(\D)/g)) {
      const end = x + Number(count || 1);
      if (key !== ".") {
        pixels.fill(inks[keys.indexOf(key)], (y + hatLift) * chefWidth + x, (y + hatLift) * chefWidth + end);
        [l, r, t, b] = [Math.min(l, x), Math.max(r, end), Math.min(t, y), Math.max(b, y + 1)];
      }
      x = end;
    }
  });
  return svg(pixelPaths(pixels), `${l} ${t} ${r - l} ${b - t}`, 'class="wear"');
}
const wall = "lemon-grove";
const swatch = `<span class="wall" style="background:${cosmetics[wall].fill} url(${file(`walls/${wall}`)}) 0 0/${cosmetics[wall].tile * 2}px auto"></span>`;
const pieces = { "Pale hat": wearable("toque"), "Dark and many colors": wearable("vampire-counts-cape"), "Kitchen wall": swatch };
const chef = svg(chefPaths({ skin: "latte", hairColor: "cocoa", eyeColor: "cocoa", hairstyle: "bob", expression: "smile", apron: "white", hat: "toque" }), `0 0 ${chefWidth} ${chefHeight + hatLift}`, 'class="chef"');

// ---- Page pieces -----------------------------------------------------------
const pic = (name, scale = 1, { frame, title } = {}) => {
  const { height } = size(name);
  const { frames = 1, frameWidth = size(name).width } = art[name];
  return `<i class="px" ${title ? `title="${title}"` : ""} style="width:${frameWidth * scale}px;height:${height * scale}px;background:url(${src[name]}) ${-(frame ?? 0) * frameWidth * scale}px 0/${frameWidth * frames * scale}px auto no-repeat"></i>`;
};
const glyphs = Object.keys(art).filter((name) => name.startsWith("actions/") && !name.endsWith("strip"));
const cell = (name) => `<figure>${pic(name)}${pic(name, 2)}<span class="off">${pic(name, 2)}</span><figcaption>${name.split("/")[1]}</figcaption></figure>`;
const tabs = [["presentation", "Presentation"], ["head", "Head"], ["hair", "Hair"], ["eye", "Eyes"], ["expression", "Expression"], ["pencil", "Name & style"]];
const tabPic = (name, scale) => name === "pencil" ? `<i class="px" style="width:${16 * scale}px;height:${16 * scale}px;background:url(${file("icons/pencil")}) 0 0/100%"></i>` : pic(`chef-tabs/chef-tab-${name}`, scale);
const tabRow = (scale, selected) => `<div class="tabs">${tabs.map(([name, label]) => `<div class="tab ${selected ? "on" : ""}">${tabPic(name, scale)}<small>${label}</small></div>`).join("")}</div>`;
const skin = (state, body, wide) => `<button class="skin ${wide ? "wide" : ""}" ${state === "disabled" ? "disabled" : ""} style="border-image-source:url(${src[`chrome/button-${state}`]})"><span style="${state === "pressed" ? "transform:translateY(4px)" : ""}">${body}</span></button>`;
const spots = [
  ["empty-grocery", "Your list is empty", "Pick a recipe and add what you’re missing.", "Find a recipe"],
  ["empty-ready-recipes", "Nothing ready with these filters", "Clear a filter, or see what’s nearly there.", "Clear filters"],
  ["empty-gift-inbox", "No gifts to claim right now", "To send one, tap anything in your inventory.", "Go to inventory"],
];
const crops = [["shop", "Shop card, 2×"], ["tile", "Inventory tile, 1×"], ["gift", "80 px gift, 1×"]];
const plates = Object.entries(rarity).map(([name, { label, ink }]) => `<div class="plates"><h3>${name}</h3>${crops.map(([crop, title]) => `<div class="crops"><small>${title}</small>${Object.values(pieces).map((piece) => `<span class="plate ${crop}" style="background-image:url(${src[`item-splash/item-splash-${name}`]})">${piece}</span>`).join("")}</div>`).join("")}<b class="rarity" style="background:${label};color:${ink}">${name}</b></div>`).join("");

const framed = Object.keys(art).filter((name) => art[name].frames);
const strips = framed.map((name) => {
  const { frames } = art[name];
  const small = art[name].frameWidth <= 8 ? 5 : art[name].frameWidth <= 16 ? 4 : 2;
  const still = { "effects/sparkle": 2, "effects/ribbon-unfurl": 3, "actions/step-check-strip": 2 }[name];
  return `<figure class="strip"><div>${Array.from({ length: frames }, (_, n) => `<span class="${still === n ? "still" : ""}">${pic(name, small, { frame: n })}</span>`).join("")}</div><figcaption>${name.split("/")[1]}</figcaption></figure>`;
}).join("");

const stages = {
  "meal-saved": `<div class="cast">${chef}<img class="px dish" src="${file("dishes/pasta")}" width="96" height="96" alt="" data-anchor></div>`,
  "quest-completed": `<div class="card" data-anchor><b>Cook three meals</b><span>3 of 3</span></div>`,
  "gift-claimed": `<div class="row"><span class="plate gift" data-anchor style="background-image:url(${src["item-splash/item-splash-rare"]})">${pieces["Pale hat"]}</span><p>From Sam<br><b>White toque</b></p></div>`,
};
const sprites = Object.fromEntries(Object.entries(sheets).map(([name, { src: path, width, height, frames }]) =>
  [name, { src: data(readFileSync(new URL(`../../public${path}`, here))), w: width, h: height, frames }]));

const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>FridgeQuest UI art kit</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Jersey+10&family=Nunito:wght@500;800&display=swap">
<style>
:root{--ink:#482835;--card:#fffdf2;color-scheme:light}
*{box-sizing:border-box}
body{margin:0;padding:20px;color:#412334;font:500 15px/1.4 Nunito,system-ui,sans-serif;background:#fff8e4;background-image:linear-gradient(90deg,#eba05513 50%,transparent 50%),linear-gradient(#eba05513 50%,transparent 50%);background-size:32px 32px}
main{max-width:1160px;margin:auto;display:grid;gap:20px}
h1,h2,h3{font-family:"Jersey 10",ui-monospace,monospace;font-weight:400;line-height:1;margin:0}h1{font-size:44px}h2{font-size:32px}h3{font-size:24px}.plates h3{text-transform:capitalize}
p{margin:0}section{background:var(--card);border:3px solid var(--ink);border-radius:12px;box-shadow:0 4px 0 var(--ink);padding:16px;display:grid;gap:14px;min-width:0}
.px,svg,.plate{image-rendering:pixelated}.px{display:inline-block;flex:none}
small,figcaption{font-size:13px}figure{margin:0}
.grid{display:flex;flex-wrap:wrap;gap:10px}
.grid figure{display:grid;grid-template-columns:auto auto auto;gap:4px 10px;align-items:center;justify-content:start;padding:10px;border-radius:8px;background:#fff8e4;min-width:150px}.grid figcaption{grid-column:1/-1}.grid .off{opacity:.45;filter:saturate(.3)}
.gingham{background-color:#fff8e4;background-image:linear-gradient(90deg,#eba05533 50%,transparent 50%),linear-gradient(#eba05533 50%,transparent 50%);background-size:16px 16px;padding:12px;display:flex;flex-wrap:wrap;gap:14px;border-radius:8px}
.tabs{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:4px;border-bottom:3px solid var(--ink);max-width:560px}.tab{display:grid;justify-items:center;align-content:center;gap:3px;min-height:64px;padding:6px 2px;border:2px solid var(--ink);border-bottom:0;border-radius:8px 8px 0 0;background:#fffdf5;text-align:center}.tab small{font-size:11px;line-height:1.1}.tab.on{background:#ffdf80}
.skin{border:12px solid;border-image-slice:6 fill;border-image-width:12px;border-image-repeat:stretch;background:none;image-rendering:pixelated;min-width:48px;min-height:48px;padding:0 0 4px;font:400 22px/1 "Jersey 10",monospace;color:#412334;display:inline-grid;place-items:center}.skin span{display:flex;align-items:center;gap:8px}.skin.wide{min-width:210px}.skin:disabled{color:#6a5752}.skin:disabled .px{opacity:.5}
.line{display:flex;flex-wrap:wrap;gap:12px;align-items:center}
.spots{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:12px}.spot{display:grid;justify-items:center;text-align:center;gap:8px;padding:16px;border:3px solid var(--ink);border-radius:12px;background:#fffdf2}.spot b{font-size:17px;line-height:1.2}
.plates{display:grid;gap:8px;border-top:2px dashed #e4c590;padding-top:12px}.crops{display:flex;flex-wrap:wrap;gap:10px;align-items:center}.crops small{flex:0 0 116px}
.plate{position:relative;display:grid;place-items:center;overflow:hidden;border:3px solid var(--ink);border-radius:12px;background-position:center;flex:none}
.shop{width:176px;height:104px;background-size:256px 192px}.tile,.gift{width:80px;height:80px;background-size:128px 96px}.tile{border-radius:8px}
.wear{height:78%;width:76%;filter:drop-shadow(0 4px 0 #44233628)}.wall{width:68%;height:62%;border:3px solid var(--ink);border-radius:6px;box-shadow:3px 4px 0 #44233638;image-rendering:pixelated}
.rarity{justify-self:start;font:400 18px/1 "Jersey 10",monospace;text-transform:uppercase;padding:3px 10px;border:2px solid var(--ink)}
.strips{display:flex;flex-wrap:wrap;gap:16px}.strip div{display:flex;gap:4px}.strip span{padding:4px;border:2px solid #e4c590;background:#fff8e4;display:grid}.strip .still{border-color:#43804a;background:#e6f6dd}
.events{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:14px}
.event{display:grid;gap:8px;align-content:start}.stage{position:relative;height:250px;overflow:hidden;display:grid;place-items:center;border:3px solid var(--ink);border-radius:12px;background:#fff8e4}
.stage .fx{position:absolute;inset:0;pointer-events:none}.fx i{position:absolute;display:none;place-items:center;font:400 22px/1 "Jersey 10",monospace;color:#ba3141;font-style:normal}
.cast{display:flex;align-items:flex-end;gap:14px}.chef{height:118px}.dish{margin-top:60px}.card{display:grid;gap:6px;justify-items:center;padding:34px 40px;border:3px solid var(--ink);border-radius:12px;background:#e6f6dd;min-width:260px}.row{display:flex;gap:14px;align-items:center;padding:18px;border:3px solid var(--ink);border-radius:12px;background:#fffdf2;margin-top:20px}
.go{min-height:44px;padding:0 16px;font:400 22px/1 "Jersey 10",monospace;color:#412334;background:#ffd476;border:3px solid var(--ink);border-radius:8px;box-shadow:0 3px 0 var(--ink);cursor:pointer}.go:active{transform:translateY(3px);box-shadow:none}.go:focus-visible{outline:3px solid #2056b5;outline-offset:3px}
.film{display:flex;gap:4px;overflow-x:auto}.film .stage{flex:none;width:190px;height:160px;border-width:2px;border-radius:6px}.film .stage>*:not(small){zoom:.62}.film small{position:absolute;left:5px;top:3px;font-weight:800;z-index:2}.film .rest{border-color:#43804a;border-width:4px}
label{display:flex;gap:8px;align-items:center;min-height:44px}input{width:20px;height:20px}
@media(max-width:560px){body{padding:10px}section{padding:12px}.crops small{flex-basis:100%}.shop{width:150px;height:92px}}
</style></head><body><main>
<header><h1>UI art kit</h1><p>Everything at whole-number sizes. A green frame marks the still picture used when motion is reduced.</p></header>

<section id="glyphs"><h2>Action glyphs</h2><p>Each at 1×, 2×, and 2× disabled.</p><div class="grid">${glyphs.map(cell).join("")}</div><div class="gingham">${glyphs.map((name) => pic(name) + pic(name, 2)).join("")}</div></section>

<section id="tabs"><h2>Edit Chef tabs</h2><h3>Normal, 2× then 1×</h3>${tabRow(2)}${tabRow(1)}<h3>Selected, 2× then 1×</h3>${tabRow(2, true)}${tabRow(1, true)}</section>

<section id="buttons"><h2>Button skin</h2><p>24×24 with 6 px slices, shown at 2×: default, pressed, disabled.</p>
<div class="line">${["default", "pressed", "disabled"].map((state) => skin(state, pic("actions/filter", 2))).join("")}</div>
<div class="line">${["default", "pressed", "disabled"].map((state) => skin(state, `${pic("actions/add-to-list", 2)}Add missing`, true)).join("")}</div></section>

<section id="empty"><h2>Empty screens</h2><p>64×64, shown at 2×.</p><div class="spots">${spots.map(([name, title, text, action]) => `<div class="spot">${pic(`empty/${name}`, 2)}<b>${title}</b><p>${text}</p><button class="go" type="button" tabindex="-1">${action}</button></div>`).join("")}</div></section>

<section id="backdrops"><h2>Item backdrops</h2><p>One 128×96 picture per rarity, centered in three crops, behind a pale hat, a dark cape and a kitchen wall.</p>${plates}</section>

<section id="frames"><h2>Effect frames</h2><div class="strips">${strips}<figure class="strip"><div><span>${pic("effects/stamp-plate", 2)}</span></div><figcaption>stamp-plate</figcaption></figure></div></section>

<section id="motion"><h2>Reward moments</h2><p>These play the same data the app uses. The loot box has its own, in the app.</p>
<label><input type="checkbox" id="reduce"> Show the still version instead</label>
<div class="events">${Object.entries(recipes).map(([id, recipe]) => `<div class="event"><h3>${recipe.title}</h3><div class="stage" data-stage="${id}">${stages[id]}</div><button class="go" type="button" data-play="${id}">Play</button></div>`).join("")}
<div class="event"><h3>Meal and quest together</h3><div class="stage" id="both"></div><button class="go" type="button" data-play="both">Play</button></div></div></section>

<section id="film"><h2>Moment by moment</h2>${Object.entries(recipes).map(([id, recipe]) => `<h3>${recipe.title}, ${recipe.lasts} ms</h3><div class="film" data-film="${id}"></div>`).join("")}<h3>Meal and quest together</h3><div class="film" data-film="both"></div></section>
</main>
<script>
const recipes=${JSON.stringify(recipes)},sprites=${JSON.stringify(sprites)},stages=${JSON.stringify(stages)};
function rig(stage,id){
  const {scale,layers}=recipes[id],fx=document.createElement("div");fx.className="fx";stage.append(fx);
  const made=layers.map(layer=>{const el=document.createElement("i"),s=sprites[layer.sprite];if(layer.label)el.textContent=layer.label;el.style.background="url("+s.src+") no-repeat";el.style.imageRendering="pixelated";fx.append(el);return[layer,el,s]});
  const zoom=stage.closest(".film")?.62:1;
  return time=>{const a=stage.querySelector("[data-anchor]").getBoundingClientRect(),b=stage.getBoundingClientRect(),mx=(a.left+a.width/2-b.left-stage.clientLeft)/zoom,my=(a.top+a.height/2-b.top-stage.clientTop)/zoom;
    for(const[layer,el,s]of made){let at=null;
      if(time===null||(time>=recipes[id].lasts))at=layer.still?[0,...layer.still]:null;
      else if(!(layer.until<=time)){for(const step of layer.steps)if(step[0]<=time)at=step}else if(layer.still)at=[0,...layer.still];
      el.style.display=at?"grid":"none";if(!at)continue;
      const z=at[4]??layer.scale??scale;el.style.width=s.w*z+"px";el.style.height=s.h*z+"px";el.style.backgroundSize=s.w*s.frames*z+"px auto";el.style.backgroundPosition=-at[3]*s.w*z+"px 0";
      el.style.left=Math.round(mx+at[1]*scale-s.w*z/2)+"px";el.style.top=Math.round(my+at[2]*scale-s.h*z/2)+"px"}}}
const still=()=>document.getElementById("reduce").checked||matchMedia("(prefers-reduced-motion: reduce)").matches;
const run=(show,ms)=>new Promise(done=>{if(still()){show(null);return done()}const from=performance.now();(function tick(now){const t=Math.max(0,now-from);show(t);t<ms+20?requestAnimationFrame(tick):done()})(from)});
const shows={};for(const el of document.querySelectorAll("[data-stage]")){shows[el.dataset.stage]=rig(el,el.dataset.stage);shows[el.dataset.stage](null)}
const both=document.getElementById("both");let turn=0;
async function playBoth(){const mine=++turn;both.innerHTML=stages["meal-saved"];await run(rig(both,"meal-saved"),500);await new Promise(r=>setTimeout(r,1100));if(mine!==turn)return;both.innerHTML=stages["quest-completed"];await run(rig(both,"quest-completed"),600)}
both.innerHTML=stages["meal-saved"];rig(both,"meal-saved")(null);
document.addEventListener("click",e=>{const id=e.target.dataset?.play;if(id==="both")playBoth();else if(id)run(shows[id],recipes[id].lasts)});
document.getElementById("reduce").onchange=()=>Object.values(shows).forEach(s=>s(null));
function film(el,id,times){for(const t of times){const f=document.createElement("div");f.className="stage"+(t===null?" rest":"");f.innerHTML=stages[id]+"<small>"+(t===null?"Still":t+" ms")+"</small>";el.append(f);rig(f,id)(t)}}
for(const el of document.querySelectorAll("[data-film]")){const id=el.dataset.film;if(id==="both"){film(el,"meal-saved",[240,null]);film(el,"quest-completed",[200,null])}else film(el,id,[20,Math.round(recipes[id].lasts*.3),Math.round(recipes[id].lasts*.55),Math.round(recipes[id].lasts*.8),null])}
</script></body></html>
`;
mkdirSync(new URL("review/", here), { recursive: true });
const page = new URL("review/index.html", here);
writeFileSync(page, html);
console.log("Review page and manifest written.");

if (process.argv.includes("--sheet")) {
  const { chromium } = createRequire(new URL("../../qa/recipe-smoke/package.json", here))("playwright");
  const browser = await chromium.launch();
  const tab = await browser.newPage({ viewport: { width: 1200, height: 900 } });
  await tab.goto(page.href);
  await tab.evaluate(() => document.fonts.ready);
  await tab.screenshot({ path: fileURLToPath(new URL("review/contact-sheet.png", here)), fullPage: true });
  await browser.close();
  console.log("Contact sheet written.");
}
