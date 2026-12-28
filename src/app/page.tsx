import Link from "next/link";
import { destinations } from "@/components/app-shell";
import { KitchenScene } from "@/components/kitchen-scene";

function Arrow() {
  return (
    <svg aria-hidden="true" viewBox="0 0 12 12" fill="currentColor" shapeRendering="crispEdges">
      <path d="M5 1h2v2h2v2h2v2H9v2H7v2H5V9h2V7H1V5h6V3H5Z" />
    </svg>
  );
}

export default function Home() {
  return (
    <>
      <section className="kitchen-hero kitchen-card pixel-frame">
        <div className="kitchen-welcome">
          <h1>What’s cooking?</h1>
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
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
