// The 40×44 chef the app drew until the 80×88 template replaced it. The batch 1
// and 2 art tools still preview pieces on it. The app's chef is in
// src/components/profile/chef-avatar.tsx.
import { options, skins, type Chef } from "@/lib/profile/chef";
import { cosmetics } from "@/lib/quests/catalog";

type WearableLayer = readonly { fill: string; d: string }[];

const hairColors = {
  cocoa: { hair: "#7e4241", shine: "#c4704c" },
  espresso: { hair: "#2b1a22", shine: "#5c3d48" },
  paprika: { hair: "#a33a2a", shine: "#d46a4c" },
  honey: { hair: "#d4a24a", shine: "#f0d48a" },
  sesame: { hair: "#8f868c", shine: "#d2cbd0" },
};
const eyeColors = {
  cocoa: "#5a3224",
  honey: "#c4922a",
  matcha: "#4f8a3c",
  blueberry: "#3a5a9c",
  tea: "#8a5a28",
};

const ink = "#442336";
const sclera = "#fff9e6";

function OpenEye({
  x,
  iris,
  tall = false,
  lookDown = false,
}: {
  x: number;
  iris: string;
  tall?: boolean;
  lookDown?: boolean;
}) {
  const top = tall ? 17 : 18;
  const height = tall ? 6 : 5;
  return (
    <>
      <path d={`M${x} ${top}h4v${height}h-4z`} />
      <path fill={sclera} d={`M${x + 1} ${top + 1}h2v${tall ? 4 : 3}h-2z`} />
      <path
        fill={iris}
        d={`M${x + 1} ${lookDown ? top + 3 : top + 2}h2v2h-2z`}
      />
      <path fill={sclera} d={`M${x + 1} ${top + 1}h1v1h-1z`} />
    </>
  );
}

function LidEye({ x, iris }: { x: number; iris: string }) {
  return (
    <>
      <path d={`M${x} 19h4v3h-4z`} />
      <path fill={sclera} d={`M${x + 1} 20h2v2h-2z`} />
      <path fill={iris} d={`M${x + 1} 21h2v1h-2z`} />
    </>
  );
}

function ClosedEye({ x }: { x: number }) {
  return <path d={`M${x} 20h1v-1h3v1h1v2h-1v-1h-3v1h-1z`} />;
}

function Eyes({
  expression,
  iris,
}: {
  expression: Chef["expression"];
  iris: string;
}) {
  const closed =
    expression === "grin" || expression === "blink" || expression === "laugh";
  const wink = expression === "wink";
  const sleepy = expression === "sleepy" || expression === "cool";
  const shy = expression === "shy";
  const focused = expression === "focused" || expression === "determined";
  const surprised = expression === "surprised";

  return (
    <>
      {closed ? (
        <>
          <ClosedEye x={13} />
          <ClosedEye x={23} />
        </>
      ) : sleepy || focused ? (
        <>
          <LidEye x={13} iris={iris} />
          <LidEye x={23} iris={iris} />
        </>
      ) : (
        <>
          <OpenEye x={13} iris={iris} tall={surprised} lookDown={shy} />
          {wink ? (
            <path d="M23 20h2v-1h2v1h-1v1h1v1h-4z" />
          ) : (
            <OpenEye x={23} iris={iris} tall={surprised} lookDown={shy} />
          )}
        </>
      )}
      {expression === "grin" ||
      expression === "laugh" ||
      expression === "happy" ||
      expression === "proud" ? (
        <>
          <path d="M17 23h6v3h-1v1h-4v-1h-1z" />
          <path fill="#ff8b89" d="M19 25h2v1h-2z" />
        </>
      ) : expression === "wonder" || expression === "surprised" ? (
        <>
          <path d="M18 23h4v4h-4z" />
          <path fill={sclera} d="M19 24h2v2h-2z" />
        </>
      ) : expression === "steady" || expression === "determined" ? (
        <path d="M18 25h4v1h-4z" />
      ) : expression === "smirk" || expression === "cool" ? (
        <path d="M16 26h3v1h3v-2h4v2h1v2h-5v-1h-6z" />
      ) : expression === "shy" ? (
        <path d="M19 25h2v1h-2z" />
      ) : expression === "gentle" ? (
        <path d="M17 25h1v1h4v-1h1v1h-1v1h-4v-1h-1z" />
      ) : expression === "calm" ||
        expression === "blink" ||
        expression === "sleepy" ? (
        <path d="M18 25h4v1h-1v1h-2v-1h-1z" />
      ) : expression === "focused" ? (
        <path d="M17 25h6v1h-6z" />
      ) : (
        <path d="M17 24h1v1h4v-1h1v2h-1v1h-4v-1h-1z" />
      )}
    </>
  );
}

function Hair({
  hairstyle,
  hair,
  shine,
}: {
  hairstyle: Chef["hairstyle"];
  hair: string;
  shine: string;
}) {
  if (hairstyle === "swoop") {
    return (
      <>
        <path d="M9 13h2v-2h3V9h12v2h3v2h2v8h-2v-3h-3v-2h-4v1h-3v1h-5v-1h-2v4H9z" />
        <path
          fill={hair}
          d="M9 15h3v-3h3v-1h10v1h3v3h3v4h-1v-2h-3v-2h-5v1h-3v1h-5v-1h-3v3H9z"
        />
        <path fill={shine} d="M13 14h5v1h-5zm6 0h2v1h-2z" />
      </>
    );
  }

  if (hairstyle === "curls") {
    return (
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
    );
  }

  if (hairstyle === "braids") {
    return (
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
            <path fill="#f3e2b8" d="M4 28h4v2H4z" />
          </g>
        ))}
      </>
    );
  }

  if (hairstyle === "bob") {
    return (
      <>
        <path d="M6 14h4v12H6zm24 0h4v12h-4zM10 13h20v4H10z" />
        <path fill={hair} d="M7 15h3v10H7zm23 0h3v10h-3zM11 14h18v3H11z" />
        <path fill={shine} d="M8 17h2v5H8zm22 0h2v5h-2zm-14-2h8v1h-8z" />
      </>
    );
  }

  if (hairstyle === "waves") {
    return (
      <>
        <path d="M4 14h5v4H7v4h2v4H7v4H4zm27 0h5v16h-3v-4h-2v-4h2v-4h-2zM9 13h22v4H9z" />
        <path
          fill={hair}
          d="M5 15h3v3H6v4h2v4H6v3H5zm27 0h3v14h-2v-3h-2v-4h2v-4h-2zM10 14h20v3H10z"
        />
        <path fill={shine} d="M6 20h2v4H6zm26 1h2v4h-2zm-16-6h8v1h-8z" />
      </>
    );
  }

  if (hairstyle === "crop") {
    return (
      <>
        <path d="M8 14h3v6H8zm21 0h3v6h-3zM11 13h18v4H11z" />
        <path fill={hair} d="M9 15h2v4H9zm20 0h2v4h-2zM12 14h16v3H12z" />
        <path fill={shine} d="M16 14h7v1h-7z" />
      </>
    );
  }

  if (hairstyle === "short") {
    return (
      <>
        <path d="M8 14h3v4H8zm21 0h3v4h-3zM10 12h20v4H10z" />
        <path fill={hair} d="M9 15h2v2H9zm20 0h2v2h-2zM11 13h18v2H11z" />
        <path fill={shine} d="M15 13h8v1h-8z" />
      </>
    );
  }

  if (hairstyle === "sidepart") {
    return (
      <>
        <path d="M7 13h4v8H7zm22 1h3v4h-3zM10 12h14v5H10zm12 0h8v3h-8z" />
        <path fill={hair} d="M8 14h3v6H8zm21 1h2v2h-2zM11 13h12v4H11zm11 0h7v2h-7z" />
        <path fill={shine} d="M20 13h6v1h-6z" />
      </>
    );
  }

  if (hairstyle === "ponytail") {
    return (
      <>
        <path d="M8 13h3v7H8zm21 0h3v5h-3zM10 12h20v4H10z" />
        <path fill={hair} d="M9 14h2v5H9zm20 0h2v3h-2zM11 13h18v3H11z" />
        <path d="M29 16h5v3h2v8h-2v4h-4v-4h-1v-8h1z" />
        <path fill={hair} d="M30 17h3v3h1v6h-1v3h-2v-3h-1v-6h1z" />
        <path fill={shine} d="M14 13h7v1h-7zm18 6h2v4h-2z" />
        <path fill="#f3e2b8" d="M30 20h4v2h-4z" />
      </>
    );
  }

  if (hairstyle === "bun") {
    return (
      <>
        <path d="M8 14h3v6H8zm21 0h3v6h-3zM10 13h20v4H10z" />
        <path fill={hair} d="M9 15h2v4H9zm20 0h2v4h-2zM11 14h18v3H11z" />
        <path d="M30 12h8v8h-2v2h-6v-2h-1v-6h1z" />
        <path fill={hair} d="M31 13h6v6h-2v1h-4v-1h-1v-4h1z" />
        <path fill={shine} d="M32 14h3v2h-3zM14 14h6v1h-6z" />
      </>
    );
  }

  if (hairstyle === "pixie") {
    return (
      <>
        <path d="M7 14h4v6H7zm22 0h4v5h-4zM9 12h10v6H9zm9 0h13v3H18z" />
        <path fill={hair} d="M8 15h3v4H8zm21 0h3v3h-3zM10 13h8v5h-8zm8 0h12v2H18z" />
        <path fill={shine} d="M12 13h6v1h-6z" />
      </>
    );
  }

  if (hairstyle === "undercut") {
    return (
      <>
        <path d="M7 15h2v4H7zm24 0h2v4h-2zM9 11h22v6H9z" />
        <path fill={hair} d="M8 16h1v2H8zm23 0h1v2h-1zM10 12h20v4H10z" />
        <path fill={shine} d="M14 12h8v1h-8z" />
      </>
    );
  }

  if (hairstyle === "locs") {
    return (
      <>
        <path d="M8 13h3v4H8zm21 0h3v4h-3zM10 12h20v4H10z" />
        <path fill={hair} d="M9 14h2v2H9zm20 0h2v2h-2zM11 13h18v3H11z" />
        {[0, 1].map((side) => (
          <g
            key={side}
            transform={side ? "translate(40 0) scale(-1 1)" : undefined}
          >
            <path d="M4 17h5v14H4z" />
            <path fill={hair} d="M5 18h3v12H5z" />
            <path fill={shine} d="M6 20h1v6H6z" />
          </g>
        ))}
      </>
    );
  }

  if (hairstyle === "shag") {
    return (
      <>
        <path d="M5 14h4v3H7v4h2v5H6v3H4v-6h1v-4H4v-5h1zm26 0h5v5h-1v4h1v6h-3v-3h-2v-5h2v-4h-2zM9 12h22v5H9z" />
        <path
          fill={hair}
          d="M6 15h2v3H7v3h1v4H6v-3H5v-4h1zm26 0h3v8h-2v-3h-1v-3h1v-2zM10 13h20v3H10z"
        />
        <path fill={shine} d="M7 18h1v3H7zm24 1h1v3h-1zm-16-5h7v1h-7z" />
      </>
    );
  }

  if (hairstyle === "fade") {
    return (
      <>
        <path d="M9 14h2v3H9zm20 0h2v3h-2zM10 12h20v4H10z" />
        <path fill={hair} d="M10 15h1v1h-1zm19 0h1v1h-1zM11 13h18v2H11z" />
        <path fill={shine} d="M16 13h7v1h-7z" />
      </>
    );
  }

  if (hairstyle === "pompadour") {
    return (
      <>
        <path d="M6 12h5v7H6zm23 1h5v5h-5zM8 11h24v6H8z" />
        <path fill={hair} d="M7 13h3v5H7zm24 1h3v3h-3zM9 12h22v4H9z" />
        <path fill={shine} d="M12 12h8v1h-8z" />
      </>
    );
  }

  if (hairstyle === "fauxhawk") {
    return (
      <>
        <path d="M8 14h3v4H8zm21 0h3v4h-3zM16 11h8v7h-8z" />
        <path fill={hair} d="M9 15h2v2H9zm20 0h2v2h-2zM17 12h6v5h-6z" />
        <path fill={shine} d="M18 13h3v2h-3z" />
      </>
    );
  }

  return (
    <>
      <path d="M11 14h18v2H11z" />
      <path fill={hair} d="M12 14h16v1H12z" />
    </>
  );
}

/** `rear` is the part of a hat behind the hair. */
export type WearableHat = { front: WearableLayer; rear?: WearableLayer };

function Layer({ paths }: { paths: WearableLayer }) {
  return paths.map(({ fill, d }, index) => <path key={index} fill={fill} d={d} />);
}

/**
 * The chef in their saved apron and hat. Pass `apron` or `hat` to draw a layered
 * piece in its place, or null to draw nothing there.
 */
export function ChefAvatar({
  chef,
  className = "h-full w-auto",
  mood = "idle",
  apron: apronOverride,
  hat: hatOverride,
}: {
  chef: Chef;
  className?: string;
  mood?: "idle" | "sweat";
  apron?: WearableLayer | null;
  hat?: WearableHat | null;
}) {
  const { skin, hairColor, hairstyle, expression, eyeColor } = chef;
  const { face, shade, hand, blush } = skins[skin];
  const { hair, shine } = hairColors[hairColor];
  const worried = mood === "sweat";
  const apron = cosmetics[chef.apron];
  const hat = cosmetics[chef.hat];
  const apronLayer = apronOverride;
  const hatLayers = hatOverride;
  const apronCloth = "hem" in apron ? apron.cloth : "#fffdf5";
  const apronHem = "hem" in apron ? apron.hem : "#e4d3b0";
  const hatCloth = "band" in hat ? hat.cloth : "#fefcf1";
  const hatBand = "band" in hat ? hat.band : "#efe4c8";
  // Name only the saved clothes that are drawn.
  const clothes = `${apronOverride === undefined ? `${apron.name}, ` : ""}${hatOverride === undefined ? `${hat.name}, ` : ""}`;
  const label = `Chef: ${options.skin[skin]} skin, ${options.hairColor[hairColor]} ${options.hairstyle[hairstyle]} hair, ${options.eyeColor[eyeColor]} eyes, ${clothes}${worried ? "sweating" : options.expression[expression]}`;

  return (
    <svg
      viewBox="0 0 40 44"
      role="img"
      aria-label={label}
      shapeRendering="crispEdges"
      fill={ink}
      className={className}
    >
      <path d="M13 29h14v2h2v2h2v5h-2v1h-2v4h-6v-3h-2v3h-6v-4h-2v-1H9v-5h2v-2h2z" />
      <path fill="#fff9e6" d="M13 31h14v2h2v2H11v-2h2z" />
      <path fill={hand} d="M11 35h3v2h-3zm15 0h3v2h-3z" />
      {apronLayer === undefined ? (
        <>
          <path fill={apronHem} d="M15 30h10v5h2v4H13v-4h2z" />
          <path fill={apronCloth} d="M16 30h8v5h1v2H15v-2h1z" />
          <path fill="#f3e2b8" d="M17 33h2v1h2v-1h2v2h-1v1h-1v1h-2v-1h-1v-1h-1z" />
        </>
      ) : (
        apronLayer && <Layer paths={apronLayer} />
      )}

      <path d="M12 10h16v2h3v2h2v6h2v5h-2v1h-2v2h-2v2h-5v1h-8v-1h-5v-2H9v-2H7v-1H5v-5h2v-6h2v-2h3z" />
      <path fill={shade} d="M7 21h26v3h-4v3h-2v1h-4v1h-6v-1h-4v-1h-2v-3H7z" />
      <path fill={face} d="M10 16h20v9h-2v2h-4v1h-8v-1h-4v-2h-2z" />
      <path fill={blush} d="M11 23h4v2h-4zm14 0h4v2h-4z" />

      <Eyes expression={worried ? "wonder" : expression} iris={eyeColors[eyeColor]} />
      {worried ? (
        <>
          <path fill="#7ec8ea" d="M28 16h2v3h-1v1h-2v-2h1z" />
          <path fill="#d7f4ff" d="M29 17h1v1h-1z" />
        </>
      ) : null}
      {hatLayers?.rear && <Layer paths={hatLayers.rear} />}
      <Hair hairstyle={hairstyle} hair={hair} shine={shine} />

      {hatLayers !== undefined ? (
        hatLayers && <Layer paths={hatLayers.front} />
      ) : chef.hat === "bandana" ? (
        <>
          <path d="M8 12h24v3H8zm22 2h4v6h-2v2h-3v-3h1z" />
          <path fill={hatCloth} d="M9 13h22v2H9zm21 2h3v4h-2v1h-1z" />
          <path fill={hatBand} d="M10 14h20v1H10z" />
        </>
      ) : chef.hat === "baker" ? (
        <>
          <path d="M10 8h20v2h2v5h-2v2H10v-2H8v-5h2z" />
          <path fill={hatCloth} d="M11 9h18v2h1v3h-1v1H11v-1h-1v-3h1z" />
          <path fill={hatBand} d="M12 13h16v2H12z" />
        </>
      ) : (
        <>
          <path d="M7 5h2V3h6V2h2V1h6v1h2v1h6v2h2v5h-2v2h-3v2H12v-2H9v-2H7z" />
          <path
            fill={hatCloth}
            d="M9 6h2V5h5V4h2V3h4v1h2v1h5v1h2v3h-2v1h-3v2H14v-2h-3V9H9z"
          />
          <path fill={hatBand} d="M14 10h12v2H14z" />
        </>
      )}
    </svg>
  );
}
