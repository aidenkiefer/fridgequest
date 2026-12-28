import Link from "next/link";
import { destinations } from "@/components/app-shell";

const shortcuts = {
  "/pantry": "Check ingredients",
  "/recipes": "Find a meal",
  "/cooking": "Follow the steps",
  "/profile": "Chef & cooking log",
};

function Arrow() {
  return (
    <svg aria-hidden="true" viewBox="0 0 12 12" fill="currentColor" shapeRendering="crispEdges">
      <path d="M5 1h2v2h2v2h2v2H9v2H7v2H5V9h2V7H1V5h6V3H5Z" />
    </svg>
  );
}

// A small, decorative pixel scene — independent of the user's actual kitchen.
function KitchenScene() {
  return (
    <svg aria-hidden="true" className="kitchen-scene" viewBox="0 0 164 94" fill="#482835" shapeRendering="crispEdges">
      <defs>
        <pattern id="tiles" width="10" height="10" patternUnits="userSpaceOnUse">
          <path fill="#f2bc6e" d="M0 0h10v1H1v9H0Z" />
          <path fill="#fff4c7" d="M1 1h9v1H2v8H1Z" />
        </pattern>
        <pattern id="awning" width="16" height="12" patternUnits="userSpaceOnUse">
          <path fill="#ff6956" d="M0 0h8v10H0Z" />
          <path fill="#dd4652" d="M0 7h8v3H0Z" />
          <path fill="#ffefbf" d="M8 0h8v10H8Z" />
          <path fill="#ffc88d" d="M8 7h8v3H8Z" />
          <path d="M0 9h1v1h6V9h2v1h6V9h1v3H0Z" />
        </pattern>
        <g id="spark">
          <path fill="#ec8a32" d="M3 0h1v2h1v1h2v1H5v1H4v2H3V5H2V4H0V3h2V2h1Z" />
          <path fill="#fffbea" d="M3 2h1v3H3ZM2 3h3v1H2Z" />
        </g>
      </defs>
      <path fill="url(#tiles)" d="M35 28h129v40H35Z" />
      {/* Sunny window, trees and a striped valance */}
      <path d="M63 12h67v45H63Z" />
      <path fill="#d38150" d="M65 14h63v41H65Z" />
      <path fill="#82d9f8" d="M68 16h57v37H68Z" />
      <path fill="#b6eff6" d="M68 33h57v20H68Z" />
      <path fill="#fffdf2" d="M72 31h4v-3h3v-2h7v2h2v3h4v2H72Zm32 6h4v-3h3v-2h6v2h4v3h4v2h-21Z" />
      <path fill="#90cd68" d="M68 40h6v-3h5v3h5v4h9v3h7v-2h6v-3h4v2h6v-3h5v-3h4v15H68Z" />
      <path fill="#53b378" d="M68 46h5v-3h8v2h5v2h3v2h7v2h6v-3h4v-2h6v2h3v-3h5v-2h5v10H68Z" />
      <path fill="#ffeaa6" d="M75 46h2v2h-2Zm5 3h2v2h-2Zm39-2h2v2h-2Z" />
      <path fill="#a95c42" d="M94 18h5v37h-5Z" />
      <path fill="#ffca7c" d="M95 18h2v36h-2ZM65 52h63v2H65Z" />
      <path d="M60 54h73v5H60Zm0-46h73v6H60Z" />
      <path fill="#e38d52" d="M62 55h69v2H62Zm0-45h69v2H62Z" />
      <path fill="url(#awning)" d="M64 12h64v12H64Z" />
      {/* Hanging shelf and jam jars */}
      <path d="M138 25h26v5h-26Zm3-12h9v12h-9Zm12-3h9v15h-9Z" />
      <path fill="#e38d52" d="M140 26h24v2h-24Z" />
      <path fill="#fff5dc" d="M143 15h5v8h-5Zm12-3h5v11h-5Z" />
      <path fill="#ee5548" d="M142 14h7v2h-7Zm1 5h5v4h-5Z" />
      <path fill="#65af80" d="M154 11h7v2h-7Zm1 6h5v6h-5Z" />
      <path d="M143 30h2v8h2v7h-6v-7h2Zm12 0h2v8h2v2h1v5h-2v2h-4v-2h-2v-5h1v-2h2Z" />
      <path fill="#b9c5ce" d="M142 39h4v5h-4Zm12 1h4v5h-4Z" />
      {/* Worktop, cabinets and oven */}
      <path d="M51 63h113v31H51Z" />
      <path fill="#d5784a" d="M53 65h111v4H53Zm4 6h107v23H57Z" />
      <path fill="#ffcf7a" d="M53 65h111v2H53Zm11 9h28v20H64Zm31 0h12v20H95Zm54 0h15v20h-15Z" />
      <path fill="#f3a95d" d="M66 76h24v18H66Zm31 0h8v18h-8Zm54 0h13v18h-13Z" />
      <path d="M71 77h9v3h-9Zm28 0h3v3h-3Zm54 0h7v3h-7Zm-44-6h38v23h-38Z" />
      <path fill="#ffefcb" d="M111 71h34v23h-34Z" />
      <path d="M114 81h28v13h-28Zm0-8h4v4h-4Zm7 0h4v4h-4Zm17 0h4v4h-4Z" />
      <path fill="#8592ab" d="M116 86h24v8h-24Zm1-4h22v1h-22Z" />
      <path fill="#ff7a59" d="M115 74h2v2h-2Zm7 0h2v2h-2Zm17 0h2v2h-2Z" />
      {/* Simmering stockpot */}
      <path d="M115 54h3v-3h6v-3h7v3h6v3h3v3h4v4h-5v3h-22v-3h-5v-4h3Z" />
      <path fill="#da4050" d="M117 55h21v1h-21Zm2 3h18v5h-18Z" />
      <path fill="#ff7551" d="M120 53h15v2h-15Zm-1 5h15v4h-15Z" />
      <path fill="#ffefc3" d="M121 58h2v3h-2Zm5-8h3v1h-3Z" />
      <path fill="#fffbea" d="M116 48v-4h2v-3h-2v-4h2v4h2v4h-2v3Zm6-4v-4h2v-4h-2v-4h2v4h2v4h-2v4Z" />
      {/* Basil plant and tomatoes */}
      <path d="M79 51h5v-5h-3v-8h6v2h3v5h2v-3h3v-2h6v7h-3v3h-5v3h5v5h-2v6H82v-6h-2v-5h-1v-2h-3v-5h6v2h3v3Z" />
      <path fill="#67ae51" d="M83 40h3v2h2v6h-2v-3h-3Zm10 5h3v-3h3v4h-3v2h-3ZM78 47h3v2h3v3h-3v-2h-3Z" />
      <path fill="#fff8da" d="M82 54h14v2H82Zm2 4h10v4H84Z" />
      <path fill="#65ada4" d="M84 60h10v2H84Z" />
      <path d="M96 58h2v-2h7v2h3v5H96Z" />
      <path fill="#f64e41" d="M98 59h8v4h-8Z" />
      <path fill="#548949" d="M100 55h2v2h2v1h-5v-1h1Z" />
      {/* Mint fridge with a magnet, note and little smile */}
      <path d="M20 94V28h2v-4h3v-2h39v2h3v3h2v67Z" />
      <path fill="#48a69b" d="M22 94V28h2v-3h40v2h3v67Z" />
      <path fill="#8edfc3" d="M22 94V28h2v-3h35v2h3v67Z" />
      <path fill="#baf5d2" d="M23 48V28h2v-3h33v2h2v21Zm0 6h37v40H23Z" />
      <path fill="#faffdf" d="M25 39V28h2v-1h27v1H28v2h-1v9Zm0 18h2v29h-2Z" />
      <path d="M21 50h47v3H21Zm30-10h5v8h-5Zm0 16h5v14h-5Z" />
      <path fill="#fff1bf" d="M53 42h1v4h-1Zm0 16h1v10h-1Z" />
      <path d="M33 37h3v5h-3Zm12 0h3v5h-3Zm-7 5h2v1h2v-1h2v2h-1v1h-4v-1h-1Z" />
      <path fill="#fb9287" d="M30 42h5v2h-5Zm17 0h4v2h-4Z" />
      <path fill="#6ebba0" d="M31 62h14v15H31Z" />
      <path fill="#fff6cb" d="M30 61h14v14H30Z" />
      <path fill="#c98969" d="M32 67h9v1h-9Zm0 3h6v1h-6Z" />
      <path fill="#eb4654" d="M34 59h2v1h1v-1h2v3h-1v1h-1v1h-1v-1h-1v-1h-1Z" />
      <use href="#spark" x="8" y="49" />
      <use href="#spark" x="28" y="10" />
      <use href="#spark" x="71" y="28" />
      <use href="#spark" x="10" y="78" />
    </svg>
  );
}

export default function Home() {
  return (
    <>
      <section className="kitchen-hero kitchen-card pixel-frame">
        <div className="kitchen-welcome">
          <h1>What’s cooking?</h1>
          <p>Find a meal to make with what’s already in your kitchen.</p>
          <Link href="/recipes" className="kitchen-button pixel-frame">
            Browse recipes <Arrow />
          </Link>
        </div>
        <KitchenScene />
      </section>
      <section className="kitchen-shortcuts" aria-labelledby="shortcuts">
        <h2 id="shortcuts">My kitchen</h2>
        <ul>
          {destinations.map(({ href, label, icon }) => (
            <li key={href}>
              <Link href={href} className="kitchen-card">
                <span className="kitchen-art">{icon}</span>
                <span className="kitchen-label">{label} <Arrow /></span>
                <span className="kitchen-detail">{shortcuts[href]}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
