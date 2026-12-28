import { options, type Chef } from "@/lib/profile/chef";

const aprons = {
  default: { cloth: "#f56154", hem: "#b03950" },
  mint: { cloth: "#5ed8a2", hem: "#21847d" },
  sky: { cloth: "#6acaff", hem: "#456cb6" },
};

const ink = "#442336";
const hair = "#7e4241";
const shine = "#c4704c";

export function ChefAvatar({ chef }: { chef: Chef }) {
  const { hairstyle, apron, hat, expression } = chef;
  const { cloth, hem } = aprons[apron];
  const label = `Chef: ${options.hairstyle[hairstyle]} hair, ${options.apron[apron]} apron, hat: ${options.hat[hat]}, ${options.expression[expression]}`;

  return (
    <svg
      viewBox="0 0 40 44"
      role="img"
      aria-label={label}
      shapeRendering="crispEdges"
      fill={ink}
      className="h-full w-auto"
    >
      {/* Boots, sleeves and apron */}
      <path d="M13 29h14v2h2v2h2v5h-2v1h-2v4h-6v-3h-2v3h-6v-4h-2v-1H9v-5h2v-2h2z" />
      <path fill="#fff9e6" d="M13 31h14v2h2v2H11v-2h2z" />
      <path fill="#ffbf8d" d="M11 35h3v2h-3zm15 0h3v2h-3z" />
      <path fill={hem} d="M15 30h10v5h2v4H13v-4h2z" />
      <path fill={cloth} d="M16 30h8v5h1v2H15v-2h1z" />
      <path fill="#fff9e6" d="M17 33h2v1h2v-1h2v2h-1v1h-1v1h-2v-1h-1v-1h-1z" />

      {/* Head and ears */}
      <path d="M12 10h16v2h3v2h2v6h2v5h-2v1h-2v2h-2v2h-5v1h-8v-1h-5v-2H9v-2H7v-1H5v-5h2v-6h2v-2h3z" />
      <path fill="#eb906e" d="M7 21h26v3h-4v3h-2v1h-4v1h-6v-1h-4v-1h-2v-3H7z" />
      <path fill="#ffcb97" d="M10 16h20v9h-2v2h-4v1h-8v-1h-4v-2h-2z" />
      <path fill="#fa857c" d="M11 23h4v2h-4zm14 0h4v2h-4z" />

      {/* Eyes and mouth */}
      {expression === "grin" ? (
        <>
          <path d="M13 20h1v-1h3v1h1v2h-1v-1h-3v1h-1zm9 0h1v-1h3v1h1v2h-1v-1h-3v1h-1zM17 23h6v3h-1v1h-4v-1h-1z" />
          <path fill="#ff8b89" d="M19 25h2v1h-2z" />
        </>
      ) : (
        <>
          <path d="M14 19h3v4h-3zm3 5h1v1h4v-1h1v2h-1v1h-4v-1h-1z" />
          <path
            d={
              expression === "wink"
                ? "M23 20h2v-1h2v1h-1v1h1v1h-4z"
                : "M23 19h3v4h-3z"
            }
          />
          <path
            fill="#fff9e6"
            d={
              expression === "wink"
                ? "M14 19h1v1h-1z"
                : "M14 19h1v1h-1zm9 0h1v1h-1z"
            }
          />
        </>
      )}

      {/* Hair silhouettes extend below the hat band */}
      {hairstyle === "default" && (
        <>
          <path d="M9 13h2v-2h3V9h12v2h3v2h2v8h-2v-3h-3v-2h-4v1h-3v1h-5v-1h-2v4H9z" />
          <path
            fill={hair}
            d="M9 15h3v-3h3v-1h10v1h3v3h3v4h-1v-2h-3v-2h-5v1h-3v1h-5v-1h-3v3H9z"
          />
          <path fill={shine} d="M13 14h5v1h-5zm6 0h2v1h-2z" />
        </>
      )}
      {hairstyle === "curls" && (
        <>
          <path d="M5 14h2v-2h4v-2h4V9h10v1h4v2h4v2h2v4h-2v3h-5v-3h-2v-1h-3v1h-6v-1h-3v1h-2v3H7v-3H5z" />
          <path
            fill={hair}
            d="M7 15h2v-2h4v-1h3v-1h8v1h3v1h4v2h2v2h-2v2h-2v-3h-5v-1h-2v2h-4v-2h-2v1h-5v3H9v-2H7z"
          />
          <path
            fill={shine}
            d="M8 15h2v1H8zm5-1h2v1h-2zm6 0h2v1h-2zm9 1h2v1h-2z"
          />
        </>
      )}
      {hairstyle === "braids" && (
        <>
          <path d="M9 14h2v-3h4V9h10v2h4v3h2v4H21v-2h-2v2H9z" />
          <path fill={hair} d="M9 15h3v-2h4v-2h8v2h4v2h3v2h-9v-2h-4v2H9z" />
          {[0, 1].map((side) => (
            <g
              key={side}
              transform={side ? "translate(40 0) scale(-1 1)" : undefined}
            >
              <path d="M5 19h5v8H9v4H8v2H3v-5h1v-3H3v-4h2z" />
              <path
                fill={hair}
                d="M6 20h2v5H6v-1H5v-2h1zm-1 6h3v2H5zm0 4h2v2H5z"
              />
              <path fill={shine} d="M6 21h2v1H6zm6-6h3v1h-3z" />
              <path fill={cloth} d="M4 28h4v2H4z" />
            </g>
          ))}
        </>
      )}

      {hat === "default" && (
        <>
          <path d="M7 5h2V3h6V2h2V1h6v1h2v1h6v2h2v5h-2v2h-3v2H12v-2H9v-2H7z" />
          <path
            fill="#fefcf1"
            d="M9 6h2V5h5V4h2V3h4v1h2v1h5v1h2v3h-2v1h-3v2H14v-2h-3V9H9z"
          />
          <path
            fill="#b7d7e4"
            d="M14 10h12v2H14zm2-3h1v3h-1zm7 0h1v3h-1zm6-1h2v3h-2z"
          />
        </>
      )}
      {hat === "beret" && (
        <>
          <path d="M6 9h2V7h4V5h5V3h3v2h5v1h3v2h2v5H11v-1H6z" />
          <path fill="#ff9e32" d="M8 9h5V7h11v1h3v2h1v1H8z" />
          <path fill="#ffe181" d="M13 8h5v1h-5z" />
        </>
      )}
    </svg>
  );
}
