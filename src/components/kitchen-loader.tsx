type KitchenLoaderProps = {
  label: string;
};

export function KitchenLoader({ label }: KitchenLoaderProps) {
  return (
    <div className="kitchen-loader" role="status" aria-live="polite">
      <svg
        aria-hidden="true"
        className="kitchen-loader-art"
        viewBox="0 0 48 40"
        fill="#482835"
        shapeRendering="crispEdges"
      >
        <g className="kitchen-loader-spark kitchen-loader-spark-a">
          <path fill="#ec8a32" d="M6 6h1v2h1v1h2v1H8v1H7v2H6v-2H5v-1H3V9h2V8h1Z" />
          <path fill="#fffbea" d="M6 8h1v3H6ZM5 9h3v1H5Z" />
        </g>
        <g className="kitchen-loader-spark kitchen-loader-spark-b">
          <path fill="#ec8a32" d="M40 4h1v2h1v1h2v1h-2v1h-1v2h-1V9h-1V8h-2V7h2V6h1Z" />
          <path fill="#fffbea" d="M40 6h1v3h-1ZM39 7h3v1h-3Z" />
        </g>
        <g className="kitchen-loader-spark kitchen-loader-spark-c">
          <path fill="#ffbf42" d="M38 28h1v2h1v1h2v1h-2v1h-1v2h-1v-2h-1v-1h-2v-1h2v-1h1Z" />
        </g>

        <path d="M12 4h24v1h1v1h1v30h-2v2h-3v-2H15v2h-3v-2h-2V6h1V5h1Z" />
        <path fill="#48a69b" d="M13 6h22v28H13Z" />
        <path fill="#8edfc3" d="M13 6h20v26H13Z" />
        <path fill="#baf5d2" d="M14 7h16v10H14Zm0 14h18v11H14Z" />
        <path fill="#faffdf" d="M15 8h10v1H16v3h-1Zm0 16h1v7h-1Z" />
        <path d="M12 18h24v2H12Z" />
        <path d="M32 10h2v4h-2Zm0 12h2v6h-2Z" />
        <path fill="#fff1bf" d="M33 11h1v2h-1Zm0 12h1v4h-1Z" />

        <g className="kitchen-loader-door">
          <path d="M13 6h18v12H13Z" />
          <path fill="#59b7a1" d="M14 7h16v10H14Z" />
          <path fill="#a0ecd0" d="M14 7h14v8H14Z" />
          <path fill="#eaffdc" d="M15 8h8v1h-7v2h-1Z" />
          <path d="M26 10h2v4h-2Z" />
        </g>

        <g className="kitchen-loader-milk">
          <path d="M18 24h6v2l1 2v6h-8v-6l1-2Z" />
          <path fill="#fff8df" d="M19 25h4v1h-4Zm0 2h3l-1 2v4h-3v-4Z" />
          <path fill="#7ec4eb" d="M22 27h1l1 2v4h-3v-3Z" />
        </g>
        <g className="kitchen-loader-berry">
          <path d="M28 27h5v1h1v5h-1v1h-5v-1h-1v-5h1Z" />
          <path fill="#eb5452" d="M29 28h3v1h1v4h-1v1h-3v-1h-1v-4h1Z" />
          <path fill="#519650" d="M30 26h2v2h-2Z" />
        </g>
      </svg>
      <p className="kitchen-loader-label">{label}</p>
      <span className="kitchen-loader-dots" aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
    </div>
  );
}
