// Placeholder gift box, drawn as grids so the lid can move by itself.
// k ink; c box with light l and shade s; r ribbon with shade R.
const lid = [
  "......kkkk....kkkk......",
  ".....krrrrk..krrRRk.....",
  ".....krkkrrkkrrkkRk.....",
  "......kkrrrrrrRRkk......",
  ".kkkkkkkkrrrrRRkkkkkkkk.",
  "klllllllcrrrrRRcccccsssk",
  "kccccccccrrrrRRcccccsssk",
  "kkkkkkkkkkkkkkkkkkkkkkkk",
];
const base = [
  ".kkkkkkkkkkkkkkkkkkkkkk.",
  ".ksssssssRRRRRRsssssssk.",
  ...Array<string>(8).fill(".klccccccrrrrRRccccsssk."),
  ".ksssssssRRRRRRsssssssk.",
  ".kkkkkkkkkkkkkkkkkkkkkk.",
];

type Look = { c: string; l: string; s: string; r: string; R: string };

const looks: Record<string, Look> = {
  strawberry: { c: "#ff8b89", l: "#ffc0bc", s: "#d64555", r: "#fffdf5", R: "#e4d3b0" },
  lemon: { c: "#ffd44f", l: "#fff1bf", s: "#e99a2c", r: "#ff9638", R: "#d4622a" },
  garden: { c: "#7dbe62", l: "#c5e88a", s: "#43804a", r: "#fff1bf", R: "#e4c590" },
  blueberry: { c: "#6acaff", l: "#b4e6ff", s: "#3a7ca5", r: "#a866a8", R: "#70407a" },
  cocoa: { c: "#b56f3d", l: "#e6a457", s: "#7d4a37", r: "#fffdf5", R: "#e4d3b0" },
};

function path(rows: readonly string[], key: string, top: number) {
  let d = "";
  rows.forEach((row, y) => {
    for (const run of row.matchAll(new RegExp(`${key}+`, "g"))) {
      d += `M${run.index} ${top + y}h${run[0].length}v1h-${run[0].length}z`;
    }
  });
  return d;
}

function Part({ rows, top, look, className }: { rows: readonly string[]; top: number; look: Look; className?: string }) {
  const fills = { k: "#442336", ...look };
  return (
    <g className={className}>
      {Object.entries(fills).map(([key, fill]) => (
        <path key={key} fill={fill} d={path(rows, key, top)} />
      ))}
    </g>
  );
}

/** Box ids are a color family and a version, such as garden-1. */
export function LootBoxArt({ id, className, lidClassName }: { id: string; className?: string; lidClassName?: string }) {
  const look = looks[id.replace(/-\d+$/, "")] ?? looks.strawberry;
  return (
    <svg viewBox="0 0 24 19" aria-hidden="true" shapeRendering="crispEdges" className={className} overflow="visible">
      <Part rows={base} top={7} look={look} />
      <Part rows={lid} top={0} look={look} className={lidClassName} />
    </svg>
  );
}
