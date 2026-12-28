import {
  eyeColors,
  hairColors,
  options,
  skins,
  type Chef,
} from "@/lib/profile/chef";
import { cosmetics } from "@/lib/quests/catalog";

const ink = "#442336";
const sclera = "#fff9e6";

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

  return (
    <>
      {closed ? (
        <>
          <path d="M13 20h1v-1h3v1h1v2h-1v-1h-3v1h-1zm10 0h1v-1h3v1h1v2h-1v-1h-3v1h-1z" />
        </>
      ) : (
        <>
          <path d="M13 18h4v5h-4z" />
          <path fill={sclera} d="M14 19h2v3h-2z" />
          <path fill={iris} d="M14 20h2v2h-2z" />
          <path fill={sclera} d="M14 19h1v1h-1z" />
          {wink ? (
            <path d="M23 20h2v-1h2v1h-1v1h1v1h-4z" />
          ) : (
            <>
              <path d="M23 18h4v5h-4z" />
              <path fill={sclera} d="M24 19h2v3h-2z" />
              <path fill={iris} d="M24 20h2v2h-2z" />
              <path fill={sclera} d="M24 19h1v1h-1z" />
            </>
          )}
        </>
      )}
      {expression === "grin" || expression === "laugh" ? (
        <>
          <path d="M17 23h6v3h-1v1h-4v-1h-1z" />
          <path fill="#ff8b89" d="M19 25h2v1h-2z" />
        </>
      ) : expression === "wonder" ? (
        <>
          <path d="M18 23h4v4h-4z" />
          <path fill={sclera} d="M19 24h2v2h-2z" />
        </>
      ) : expression === "steady" ? (
        <path d="M18 25h4v1h-4z" />
      ) : expression === "smirk" ? (
        <path d="M16 26h3v1h3v-2h4v2h1v2h-5v-1h-6z" />
      ) : expression === "calm" || expression === "blink" ? (
        <path d="M18 25h4v1h-1v1h-2v-1h-1z" />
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

  return (
    <>
      <path d="M11 14h18v2H11z" />
      <path fill={hair} d="M12 14h16v1H12z" />
    </>
  );
}

export function ChefAvatar({
  chef,
  className = "h-full w-auto",
  mood = "idle",
}: {
  chef: Chef;
  className?: string;
  mood?: "idle" | "sweat";
}) {
  const { skin, hairColor, hairstyle, expression, eyeColor } = chef;
  const { face, shade, hand, blush } = skins[skin];
  const { hair, shine } = hairColors[hairColor];
  const worried = mood === "sweat";
  const apron = cosmetics[chef.apron];
  const hat = cosmetics[chef.hat];
  const apronCloth = apron.slot === "apron" ? apron.cloth : "#fffdf5";
  const apronHem = apron.slot === "apron" ? apron.hem : "#e4d3b0";
  const hatCloth = hat.slot === "hat" ? hat.cloth : "#fefcf1";
  const hatBand = hat.slot === "hat" ? hat.band : "#efe4c8";
  const label = `Chef: ${options.skin[skin]} skin, ${options.hairColor[hairColor]} ${options.hairstyle[hairstyle]} hair, ${options.eyeColor[eyeColor]} eyes, ${apron.name}, ${hat.name}, ${worried ? "sweating" : options.expression[expression]}`;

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
      <path fill={apronHem} d="M15 30h10v5h2v4H13v-4h2z" />
      <path fill={apronCloth} d="M16 30h8v5h1v2H15v-2h1z" />
      <path fill="#f3e2b8" d="M17 33h2v1h2v-1h2v2h-1v1h-1v1h-2v-1h-1v-1h-1z" />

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
      <Hair hairstyle={hairstyle} hair={hair} shine={shine} />

      {chef.hat === "bandana" ? (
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
