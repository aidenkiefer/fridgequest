export function PixelHeart({
  filled,
  size = 28,
}: {
  filled: boolean;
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
      <path
        fill="#482835"
        d="M2 3h4v1h1v1h2V4h1V3h4v1h1v4h-1v1h-1v1h-1v1h-1v1H9v1H7v-1H5v-1H4v-1H3V9H2V8H1V4h1z"
      />
      <path
        fill={filled ? "#ff695b" : "#fff1bf"}
        d="M3 4h3v1h1v1h2V5h1V4h3v1h1v3h-1v1h-1v1h-1v1H9v1H7v-1H5v-1H4V9H3V8H2V5h1z"
      />
      {filled && <path fill="#ffd0c8" d="M4 5h2v1H4z" />}
    </svg>
  );
}
