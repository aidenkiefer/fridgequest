import Image from "next/image";
import Link from "next/link";
import { destinations } from "@/components/app-shell";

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
        <Image
          src="/art/scenes/home-kitchen.png"
          alt=""
          width={164}
          height={94}
          loading="eager"
          unoptimized
          className="kitchen-scene home-kitchen-scene"
        />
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
          <li>
            <Link href="/grocery" className="kitchen-card">
              <span className="kitchen-art">
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="#482835" shapeRendering="crispEdges">
                  <path d="M4 4h3l2 10h10l2-7H8" />
                  <path fill="#ffd476" d="M8 8h11l-1.4 5H9.2Z" />
                  <path d="M9 18h2v2H9Zm8 0h2v2h-2Z" />
                  <path fill="#b6e6f7" d="M10 10h2v2h-2Zm4 0h2v2h-2Z" />
                </svg>
              </span>
              <span className="kitchen-label">Grocery <Arrow /></span>
            </Link>
          </li>
        </ul>
      </section>
    </>
  );
}
