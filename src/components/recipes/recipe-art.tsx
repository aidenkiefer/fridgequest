export function RecipePot({ size = 64 }: { size?: number }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 32 32"
      shapeRendering="crispEdges"
    >
      <path fill="#d4aa79" d="M5 27h22v2H5z" />
      <path fill="#aa8167" d="M9 3h2v3H9v2h2v2H8V5h1zM21 1h2v4h-2v2h2v2h-4V4h2z" />
      <path
        fill="#48293a"
        d="M13 6h6v3h4v1h3v2h2v3h3v4h-4v5h-2v2h-2v2H9v-2H7v-2H5v-5H1v-4h3v-3h2v-2h3V9h4z"
      />
      <path fill="#fa6756" d="M15 7h2v2h-2zM10 10h12v1h3v2H7v-2h3zM7 16h18v7h-2v2H9v-2H7z" />
      <path fill="#ffb67e" d="M9 11h8v1H9zM8 16h15v1H8zM9 18h2v3H9z" />
      <path fill="#be3948" d="M23 16h2v7h-2v2H9v-2h14z" />
      <path fill="#ffdc89" d="M5 13h22v1H5zM2 16h3v1H2zM27 16h3v1h-3z" />
      <path fill="#fff8df" d="M14 18h2v1h1v-1h2v3h-1v1h-1v1h-1v-1h-1v-1h-1z" />
      <path fill="#48293a" d="M3 5h1v2h2v1H4v2H3V8H1V7h2zM28 3h1v2h2v1h-2v2h-1V6h-2V5h2z" />
    </svg>
  );
}

export function StatusIcon({ ready }: { ready: boolean }) {
  return (
    <svg aria-hidden="true" width="16" height="16" viewBox="0 0 12 12" shapeRendering="crispEdges">
      <path fill="currentColor" d="M2 0h8v2h2v8h-2v2H2v-2H0V2h2z" />
      <path fill={ready ? "#9de9bc" : "#ffce77"} d="M2 1h8v1h1v8h-1v1H2v-1H1V2h1z" />
      <path
        fill="currentColor"
        d={
          ready
            ? "M2 5h2v1h1v1h1V5h1V4h1V3h2v2H9v1H8v1H7v1H6v1H4V8H3V7H2z"
            : "M5 2h2v5H5zM5 8h2v2H5z"
        }
      />
    </svg>
  );
}
