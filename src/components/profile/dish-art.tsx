export function DishPlaceholder({ size = 88 }: { size?: number }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 32 32"
      shapeRendering="crispEdges"
    >
      <path fill="#d4aa79" d="M4 26h24v3H4z" />
      <path
        fill="#482835"
        d="M6 12h20v2h2v8h-2v2H6v-2H4v-8h2z"
      />
      <path fill="#fff6d4" d="M6 14h20v8H6z" />
      <path fill="#ffe08a" d="M8 16h16v4H8z" />
      <path fill="#f4b15a" d="M10 17h5v3h-5zm8 0h4v3h-4z" />
      <path fill="#7dbe62" d="M12 15h3v2h-3zm7 1h4v2h-4z" />
      <path fill="#eb5452" d="M18 16h2v2h-2z" />
      <path fill="#fffdf2" d="M9 18h2v1H9z" />
      <path fill="#482835" d="M14 8h4v2h-1v2h-2v-2h-1z" />
      <path fill="#c47645" d="M15 9h2v2h-2z" />
    </svg>
  );
}
