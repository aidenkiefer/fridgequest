import type { MealSticker } from "@/lib/friends/cheers";

const ink = "#482835";

export function FoodSticker({
  sticker,
  size = 28,
}: {
  sticker: MealSticker;
  size?: number;
}) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
    >
      {sprite(sticker)}
    </svg>
  );
}

function sprite(sticker: MealSticker) {
  switch (sticker) {
    case "tomato":
      return (
        <>
          <path fill={ink} d="M5 2h6v1h2v2h1v6h-1v2h-2v1H5v-1H3v-2H2V5h1V3h2z" />
          <path fill="#eb5452" d="M5 4h6v1h1v6h-1v1H5v-1H4V5h1z" />
          <path fill="#7dbe62" d="M7 2h2v2H7z" />
          <path fill="#ffd0c8" d="M6 6h2v1H6z" />
        </>
      );
    case "egg":
      return (
        <>
          <path fill={ink} d="M5 2h6v1h1v2h1v6h-1v2h-2v1H6v-1H4v-2H3V5h1V3h1z" />
          <path fill="#fff6d4" d="M6 3h4v1h1v2h1v5h-1v1H5v-1H4V6h1V4h1z" />
          <path fill="#f4b15a" d="M6 8h4v3H6z" />
        </>
      );
    case "chili":
      return (
        <>
          <path fill={ink} d="M9 1h3v2h1v3h-1v2h-1v2h-1v2H8v1H5v-1H4V9h1V7h1V5h1V3h2z" />
          <path fill="#d63b3b" d="M10 3h1v3h-1v2h-1v2H8v1H6V9h1V7h1V5h2z" />
          <path fill="#7dbe62" d="M9 2h2v1H9z" />
        </>
      );
    case "cake":
      return (
        <>
          <path fill={ink} d="M3 6h10v1h1v6H2V7h1zm4-4h2v3H7z" />
          <path fill="#ffe08a" d="M3 8h10v4H3z" />
          <path fill="#ff9bb0" d="M3 7h10v2H3z" />
          <path fill="#fffdf2" d="M4 9h8v1H4z" />
          <path fill="#ff695b" d="M7 3h2v2H7z" />
        </>
      );
    case "dumpling":
      return (
        <>
          <path fill={ink} d="M3 6h10v1h1v5h-1v2H3v-2H2V7h1z" />
          <path fill="#f3d7a1" d="M4 7h8v1h1v4h-1v1H4v-1H3V8h1z" />
          <path fill="#e4d3b0" d="M5 6h1v2H5zm2 0h1v2H7zm2 0h1v2H9z" />
        </>
      );
    case "lemon":
      return (
        <>
          <path fill={ink} d="M4 4h8v1h1v6h-1v1H4v-1H3V5h1z" />
          <path fill="#ffe952" d="M5 5h6v1h1v4h-1v1H5v-1H4V6h1z" />
          <path fill="#fff6d4" d="M6 6h2v1H6z" />
        </>
      );
  }
}
