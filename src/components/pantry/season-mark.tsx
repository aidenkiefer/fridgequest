import type { Season } from "@/lib/pantry/season";
import { seasonMarks } from "@/lib/pantry/season";

export function SeasonMark({ season }: { season: Season }) {
  return (
    <svg
      viewBox="0 0 16 16"
      width="28"
      height="28"
      aria-label={seasonMarks[season]}
      shapeRendering="crispEdges"
      fill="#482835"
    >
      {season === "winter" ? (
        <>
          <path d="M7 1h2v14H7zM1 7h14v2H1z" />
          <path d="M3 3h2v2H3zm8 0h2v2h-2zM3 11h2v2H3zm8 0h2v2h-2z" />
          <path fill="#d7f1ff" d="M7 3h2v10H7zM3 7h10v2H3z" />
          <path fill="#8fd0f0" d="M4 4h1v1H4zm7 0h1v1h-1zM4 11h1v1H4zm7 0h1v1h-1z" />
        </>
      ) : season === "spring" ? (
        <>
          <path d="M7 8h2v7H7z" />
          <path fill="#6aa84f" d="M8 10h3v2H8z" />
          <path d="M5 3h6v2h2v4H3V5h2z" />
          <path fill="#ffb7d5" d="M6 4h4v1h1v3H5V5h1z" />
          <path fill="#ffe377" d="M7 6h2v2H7z" />
        </>
      ) : season === "summer" ? (
        <>
          <path d="M7 1h2v2H7zm0 12h2v2H7zM1 7h2v2H1zm12 0h2v2h-2zM3 3h2v2H3zm8 0h2v2h-2zM3 11h2v2H3zm8 0h2v2h-2z" />
          <path d="M5 5h6v6H5z" />
          <path fill="#ffcc58" d="M6 6h4v4H6z" />
        </>
      ) : (
        <>
          <path d="M8 2h2v2h2v2h2v4H12v2H9v2H7v-2H4V10H2V6h2V4h2V2z" />
          <path fill="#e07a3d" d="M8 4h2v2h2v3H10v2H8V9H5V6h2V5h1z" />
          <path fill="#f0b15a" d="M8 5h1v2h2v1H8z" />
        </>
      )}
    </svg>
  );
}
