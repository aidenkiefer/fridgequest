// Original pantry sprites, drawn on a 16px grid.
function sprite(id?: string) {
  switch (id) {
    case "milk":
      return (
        <>
          <path d="M4 1h8v3l2 3v8H2V7l2-3z" />
          <path fill="#fff8df" d="M5 2h6v2H5zm0 3h4L7 8v6H3V8z" />
          <path fill="#7ec4eb" d="M10 5h1l2 3v6H8V8zm-7 4h4v3H3z" />
          <path fill="#4591bf" d="M8 9h5v3H8z" />
        </>
      );
    case "eggs":
      return (
        <>
          <path d="M5 2h4v1h1v2h3v2h1v2h1v4h-1v1h-1v1H8v-1H4v-1H2v-2H1V8h1V6h1V4h2z" />
          <path fill="#efad71" d="M5 4h1V3h2v1h1v2H8v2H7v2H6v3H4v-1H3v-2H2V8h1V6h2z" />
          <path fill="#ffe5b9" d="M10 6h2v1h1v2h1v4h-2v1H9v-1H8v-3h1V8h1z" />
          <path fill="#fffbee" d="M10 9h1v2H9v-1h1zM5 6h1v2H4V7h1z" />
        </>
      );
    case "oil":
      return (
        <>
          <path d="M5 1h6v3h-1v2h2v1h1v7h-1v1H4v-1H3V7h1V6h2V4H5z" />
          <path fill="#80b76d" d="M6 2h4v1H6z" />
          <path fill="#fff3bf" d="M7 4h2v3h2v1h1v5H4V8h1V7h2z" />
          <path fill="#efa32e" d="M4 9h8v4h-1v1H5v-1H4z" />
          <path fill="#ffe952" d="M4 9h6v4H4z" />
          <path fill="#fffeea" d="M5 8h1v4H5z" />
        </>
      );
    case "bread":
      return (
        <>
          <path d="M3 3h10v1h2v2h1v3h-1v1h-1v4H2v-4H1V9H0V6h1V4h2z" />
          <path fill="#d37a42" d="M3 4h10v1h1v1h1v3h-2v4H3V9H1V6h1V5h1z" />
          <path fill="#f8b554" d="M3 4h6v1h2v4H9v4H3V9H1V6h1V5h1z" />
          <path fill="#ffebae" d="M4 5h4v1h2v2H8v4H4V8H2V6h2z" />
        </>
      );
    case "rice":
      return (
        <>
          <path d="M6 3h4v1h2v1h1v2h3v4h-2v2h-2v2H4v-2H2v-2H0V7h3V5h1V4h2z" />
          <path fill="#fff9ed" d="M6 4h4v1h2v2H4V5h2z" />
          <path fill="#f37563" d="M1 8h14v2h-2v2h-2v2H5v-2H3v-2H1z" />
          <path fill="#ffd69a" d="M2 9h12v1H2zM5 6h2v1H5zm4-1h1v1H9z" />
        </>
      );
    case "salt":
      return (
        <>
          <path d="M5 1h6v1h1v4h1v2h1v6h-1v1H3v-1H2V8h1V6h1V2h1z" />
          <path fill="#90b5c6" d="M5 2h6v3H5zM5 6h6v1h1v2h1v5H3V9h1V7h1z" />
          <path fill="#fffcf2" d="M4 9h2V8h2v1h4v4H4z" />
          <path d="M6 3h1v1H6zm3 0h1v1H9z" />
        </>
      );
    default:
      return (
        <>
          <path d="M1 3h14v2h1v3h-1v6H1V8H0V5h1z" />
          <path fill="#ffc66a" d="M2 4h12v1H2zm-1 2h14v1H1zm1 3h12v4H2z" />
          <path fill="#d5824e" d="M2 8h12v1H2zm1 4h10v1H3zm7-3h2v3h-2z" />
          <path d="M5 9h1v2H5zm5 0h1v2h-1zm-3 2h2v1H7z" />
          <path fill="#ee7d62" d="M3 11h2v1H3zm8 0h2v1h-2z" />
        </>
      );
  }
}

export function IngredientIcon({ id }: { id?: string }) {
  return (
    <svg
      width="48"
      height="48"
      viewBox="0 0 16 16"
      fill="var(--foreground)"
      shapeRendering="crispEdges"
      aria-hidden
    >
      {sprite(id)}
    </svg>
  );
}

export function EmptyShelf({ className }: { className?: string }) {
  return (
    <svg
      width="216"
      height="136"
      viewBox="0 0 54 34"
      fill="var(--foreground)"
      shapeRendering="crispEdges"
      aria-hidden
      className={className}
    >
      <path
        fill="#ffbc3b"
        d="M8 12h1v2h2v1H9v2H8v-2H6v-1h2zM43 4h1v2h2v1h-2v2h-1V7h-2V6h2zM15 4h1v1h-1zm30 14h2v2h-2z"
      />
      <path d="M14 7h8v1h3v2h2V7h2V5h3V4h7v6h-2v2h-3v1h-5v5h-4v-3h-5v-1h-3v-2h-2v-2h-1z" />
      <path
        fill="#5db78a"
        d="M16 8h6v1h2v2h2v3h-5v-1h-3v-2h-2zm12 0h2V6h3V5h5v4h-2v2h-3v1h-5z"
      />
      <path fill="#b3e58b" d="M16 8h6v1h2v1h-6V9h-2zm14-2h3V5h5v1h-3v1h-3v1h-2z" />
      <g transform="translate(11 8) scale(2)">{sprite()}</g>
      <path d="M4 30h46v2H4z" />
      <path fill="#bf7745" d="M5 31h44v1H5z" />
    </svg>
  );
}
