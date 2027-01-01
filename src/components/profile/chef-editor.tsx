"use client";

import {
  type CSSProperties,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
  useId,
  useRef,
  useState,
  useTransition,
} from "react";
import { saveProfile } from "@/app/profile/actions";
import { PixelImage } from "@/components/art/pixel-image";
import {
  hairColors,
  lookFor,
  nameColors,
  nameLimit,
  options,
  personalities,
  presentations,
  tagName,
  withPresentation,
  type Chef,
  type DrawnChef,
  type Personality,
  type Presentation,
} from "@/lib/profile/chef";
import { chefPaths } from "@/lib/profile/chef-pixels";
import { hangDecor } from "@/lib/profile/wall-decor";
import { starterLook } from "@/lib/quests/catalog";
import { kitchenWall } from "@/lib/quests/kitchen-wall";
import { playSound } from "@/lib/sound";
import { ChefAvatar } from "./chef-avatar";
import styles from "./chef-editor.module.css";
import { pacifico, permanentMarker } from "./name-tag-fonts";
import { PixelName } from "./pixel-name";
import sliderStyles from "./presentation-slider.module.css";

const tabs = [
  { id: "presentation", label: "Presentation", icon: "/art/ui-kit/chef-tabs/chef-tab-presentation.png", tint: "#ffd3dc" },
  { id: "skin", label: "Skin color", icon: "/art/ui-kit/chef-tabs/chef-tab-head.png", tint: "#ffcea3" },
  { id: "hair", label: "Hairstyle and hair color", icon: "/art/ui-kit/chef-tabs/chef-tab-hair.png", tint: "#ffe9a0" },
  { id: "eyeColor", label: "Eye color", icon: "/art/ui-kit/chef-tabs/chef-tab-eye.png", tint: "#b6e6f7" },
  { id: "expression", label: "Expression", icon: "/art/ui-kit/chef-tabs/chef-tab-expression.png", tint: "#ace7c8" },
  { id: "name", label: "Name and personality", icon: "/art/icons/pencil.png", tint: "#e4d4f4" },
] as const;
type Tab = (typeof tabs)[number]["id"];
type Look = "skin" | "hairstyle" | "hairColor" | "eyeColor" | "expression";

const confetti = ["#ff695b", "#ffdf74", "#75dfb9", "#b6e6f7", "#e4d4f4", "#ffb569"];

const presentationStops: Record<
  Presentation,
  { label: string; value: number }
> = {
  woman: { label: "Woman", value: 0 },
  androgynous: { label: "Androgynous", value: 1 },
  man: { label: "Man", value: 2 },
};

function Sparkles({ className }: { className: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 28"
      className={className}
      fill="#fff8e8"
    >
      <path d="M6 0h2v4h2v2h4v2h-4v2H8v4H6v-4H4V8H0V6h4V4h2zM12 20h2v2h2v2h-2v2h-2v-2h-2v-2h2z" />
    </svg>
  );
}

function GenderMarks({ presentation }: { presentation: Presentation }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 28 16"
      className="h-5 w-9"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
    >
      {presentation !== "man" && (
        <>
          <circle cx={presentation === "woman" ? 14 : 10} cy="6" r="3.2" />
          <path
            d={
              presentation === "woman"
                ? "M14 9.2v5.2M11.6 12.2h4.8"
                : "M10 9.2v5.2M7.6 12.2h4.8"
            }
          />
        </>
      )}
      {presentation !== "woman" && (
        <>
          <circle cx={presentation === "man" ? 12 : 17} cy="8" r="3.2" />
          <path
            d={
              presentation === "man"
                ? "M14.4 5.6 19 1.2M16.2 1.2H19v2.8"
                : "M19.4 5.6 24 1.2M21.2 1.2H24v2.8"
            }
          />
        </>
      )}
    </svg>
  );
}

/** Red and cream stripes with a scalloped edge, like the shop's. */
function Awning() {
  const id = useId();
  return (
    <svg aria-hidden="true" className={styles.awning} shapeRendering="crispEdges">
      <pattern id={id} width="48" height="24" patternUnits="userSpaceOnUse">
        <path fill="#482835" d="M0 0h48v18h-3v3h-3v3H30v-3h-3v-3h-6v3h-3v3H6v-3H3v-3H0z" />
        <path fill="#ff695b" d="M0 0h24v15h-3v3h-3v3H6v-3H3v-3H0z" />
        <path fill="#fffdf2" d="M24 0h24v15h-3v3h-3v3H30v-3h-3v-3h-3z" />
        <path fill="#48283526" d="M0 0h48v3H0z" />
      </pattern>
      <rect width="100%" height="24" fill={`url(#${id})`} />
    </svg>
  );
}

function Check() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 8 8"
      className="size-3"
      shapeRendering="crispEdges"
    >
      <path
        fill="currentColor"
        d="M6 1h2v2H7v1H6v1H5v1H4v1H3V6H2V5H1V4H0V3h2v1h1v1h1V4h1V3h1z"
      />
    </svg>
  );
}

/** Part of the chef being edited. `fill` covers its box and trims what is left over. */
function CloseUp({
  chef,
  viewBox,
  fill = false,
  className,
}: {
  chef: DrawnChef;
  viewBox: string;
  fill?: boolean;
  className: string;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox={viewBox}
      preserveAspectRatio={fill ? "xMidYMid slice" : undefined}
      shapeRendering="crispEdges"
      className={className}
    >
      {chefPaths(chef).map(({ fill: color, d }) => (
        <path key={color} fill={color} d={d} />
      ))}
    </svg>
  );
}

function Choice({
  name,
  value,
  text,
  checked,
  art,
  className = "",
  onChange,
}: {
  name: string;
  value: string;
  text: string;
  checked: boolean;
  art: ReactNode;
  className?: string;
  onChange: () => void;
}) {
  return (
    <label className={`relative min-w-0 cursor-pointer ${className}`}>
      <input
        type="radio"
        name={name}
        value={value}
        checked={checked}
        onChange={onChange}
        className="sr-only"
      />
      <span className={styles.tile}>
        <span className={styles.art}>{art}</span>
        {text}
        {checked && (
          <span className={styles.badge}>
            <Check />
          </span>
        )}
      </span>
    </label>
  );
}

export function ChefEditor({
  initialChef,
  initialName,
}: {
  initialChef: Chef;
  initialName: string;
}) {
  const [chef, setChef] = useState(initialChef);
  const [name, setName] = useState(initialName);
  const [tab, setTab] = useState<Tab>("presentation");
  const tabId = useId();
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState("");
  const [saved, setSaved] = useState(false);
  // The editor mounts each time its drawer opens, so the wall gets two new pieces.
  const [decor] = useState(() => hangDecor());
  const stand = useRef<HTMLDivElement>(null);
  const look = lookFor(chef.presentation);
  const nameChars = Array.from(name.trim());
  const nameTooLong = nameChars.length > nameLimit;
  const plate = tagName(name);
  const nameFont =
    chef.personality === "fancy"
      ? pacifico.style.fontFamily
      : permanentMarker.style.fontFamily;

  // Hats and outfits cover the features being picked, so the chef wears only a plain apron here.
  const plain: DrawnChef = { ...chef, apron: starterLook.apron, hat: null };

  function hop(times = 1) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    stand.current?.animate(
      { translate: ["0 0", "0 -8px", "0 0"] },
      { duration: 240, iterations: times, easing: "steps(4, end)" },
    );
  }

  function pick(next: Partial<Chef>) {
    setChef({ ...chef, ...next });
    playSound("bloop");
    hop();
  }

  function moveTab(event: KeyboardEvent<HTMLDivElement>) {
    const at = tabs.findIndex(({ id }) => id === tab);
    const next = {
      ArrowLeft: at - 1,
      ArrowRight: at + 1,
      Home: 0,
      End: tabs.length - 1,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    const { id } = tabs[(next + tabs.length) % tabs.length];
    setTab(id);
    document.getElementById(`${tabId}-${id}`)?.focus();
  }

  // Every panel shares one grid cell, so the sheet keeps its height between tabs.
  // Unpicked panels stay in the form, because saving sends every choice.
  const panel = (id: Tab) => ({
    role: "tabpanel",
    id: `${tabId}-${id}-panel`,
    "aria-labelledby": `${tabId}-${id}`,
    className: `col-start-1 row-start-1 flex min-w-0 flex-col gap-2 ${tab === id ? "" : "invisible"}`,
  });

  // The pictures try each option on this chef, so only the open tab draws them.
  const picture = (field: Look, value: string) => {
    if (field === "hairColor") {
      return (
        <span
          className="size-full shadow-[inset_0_3px_#ffffff59]"
          style={{ backgroundColor: hairColors[value as Chef["hairColor"]].hair }}
        />
      );
    }
    if (tab !== (field === "hairstyle" ? "hair" : field)) return null;
    const wearer = { ...plain, [field]: value };
    if (field === "hairstyle" || field === "skin") {
      return (
        <CloseUp
          chef={wearer}
          viewBox={field === "skin" ? "8 4 64 56" : "0 4 80 56"}
          className="absolute inset-0 size-full"
        />
      );
    }
    return (
      <CloseUp
        chef={wearer}
        viewBox={field === "eyeColor" ? "18 24 44 30" : "18 30 44 28"}
        fill
        className="absolute inset-0 size-full"
      />
    );
  };

  const choices = (field: Look, label: string, hideLabel = false) => {
    const list: [string, string][] = Object.entries(
      field === "hairstyle" || field === "expression"
        ? look[field]
        : options[field],
    );
    return (
      <fieldset
        className={`flex min-w-0 flex-col ${field === "hairColor" ? "" : "flex-1"}`}
      >
        <legend className={hideLabel ? "sr-only" : styles.heading}>{label}</legend>
        <div
          className={field === "hairColor" ? "flex gap-1 text-xs" : `grid flex-1 auto-rows-fr gap-2 text-[0.8125rem] ${field === "skin" ? "grid-cols-12" : "grid-cols-6"}`}
        >
          {list.map(([value, text], at) => (
            <Choice
              key={value}
              name={field}
              value={value}
              text={text}
              checked={chef[field] === value}
              art={picture(field, value)}
              // Seven skins fill two rows, with room for the longer names. Five eye colors sit three over two.
              className={
                field === "skin"
                  ? at < 5
                    ? "col-span-3"
                    : at === 5
                      ? "col-span-4"
                      : "col-span-5"
                  : field === "hairColor"
                    ? "flex-auto"
                    : `col-span-2 ${list.length === 5 && at === 3 ? "col-start-2" : ""}`
              }
              onChange={() => pick({ [field]: value })}
            />
          ))}
        </div>
      </fieldset>
    );
  };

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (nameTooLong) {
      setTab("name");
      return;
    }
    const form = new FormData(event.currentTarget);
    startTransition(async () => {
      try {
        const result = await saveProfile(form);
        if (result.error) {
          setMessage(result.error);
        } else {
          setName(name.trim());
          setMessage("");
          setSaved(true);
          playSound("chime");
          hop(3);
        }
      } catch {
        setMessage(
          "Couldn’t save your chef. Check your connection and try again.",
        );
      }
    });
  }

  return (
    <form
      method="post"
      onSubmit={save}
      className="grid gap-3 sm:grid-cols-[1fr_2fr] sm:gap-4"
      onChange={() => {
        setMessage("");
        setSaved(false);
      }}
    >
      <div
        className={`${styles.stage} flex w-full items-end justify-center gap-3 px-3 pt-4 pb-3 sm:flex-col sm:items-center sm:justify-end`}
        style={kitchenWall(chef.background)}
      >
        <Sparkles
          className={`${styles.sparkle} absolute bottom-9 left-[7%] w-6 max-sm:[@media(max-height:44rem)]:hidden sm:top-[42%] sm:bottom-auto`}
        />
        <Sparkles
          className={`${styles.sparkle} absolute bottom-11 right-[7%] w-6 rotate-180 max-sm:[@media(max-height:44rem)]:hidden sm:top-[46%] sm:bottom-auto`}
        />
        {decor.map(({ name, x, y, reach }) => (
          <PixelImage
            key={name}
            src={`/art/decor/${name}.png`}
            width={96}
            className={styles.decor}
            style={{ "--x": `${x}%`, "--y": `${y}%`, "--reach": reach / 48 } as CSSProperties}
          />
        ))}
        <Awning />
        <div className={styles.floor} />
        <div
          className={`relative flex min-h-0 justify-center ${tab === "name" ? "h-[min(100%,9.5rem)] sm:h-auto" : "h-[min(100%,15rem)] sm:h-auto"}`}
        >
          <div className={styles.shadow} />
          <div ref={stand} className="flex h-full">
            <ChefAvatar
              chef={plain}
              className="h-full w-auto sm:h-auto sm:w-36"
            />
          </div>
        </div>
        {tab === "name" && (
          <div className="mb-5 flex h-[min(5rem,70%)] min-w-0 flex-1 -rotate-2 flex-col items-center justify-center overflow-hidden rounded-md border-3 border-border bg-[#fff4c4] px-3 py-1 text-center shadow-[inset_0_3px_#fffdf2,3px_3px_0_var(--border)] sm:mb-2 sm:h-20 sm:w-full sm:flex-none">
            <p
              className="text-sm tracking-[0.22em] text-muted max-sm:[@media(max-height:44rem)]:hidden"
              style={{ fontFamily: "var(--font-display), monospace" }}
            >
              HELLO, CHEF
            </p>
            <PixelName
              text={plate || "______"}
              fontFamily={nameFont}
              color={nameColors[chef.nameColor].fill}
              offsetY={chef.personality === "fancy" ? 5 : 0}
            />
          </div>
        )}
        {saved &&
          Array.from({ length: 14 }, (_, i) => (
            <i
              key={i}
              aria-hidden="true"
              className={styles.bit}
              style={
                {
                  left: `${4 + ((i * 37) % 92)}%`,
                  "--bit": confetti[i % confetti.length],
                  "--delay": `${(i * 90) % 520}ms`,
                } as CSSProperties
              }
            />
          ))}
      </div>
      <fieldset disabled={pending} className="min-w-0">
        <div
          role="tablist"
          aria-label="Chef options"
          className={styles.tabs}
          onKeyDown={moveTab}
        >
          {tabs.map(({ id, label, icon, tint }) => (
            <button
              key={id}
              type="button"
              role="tab"
              id={`${tabId}-${id}`}
              aria-label={label}
              aria-selected={tab === id}
              aria-controls={`${tabId}-${id}-panel`}
              tabIndex={tab === id ? 0 : -1}
              onClick={() => setTab(id)}
              className={styles.tab}
              style={{ "--tint": tint } as CSSProperties}
            >
              <PixelImage src={icon} width={32} />
            </button>
          ))}
        </div>
        <div
          className={styles.panels}
          style={
            {
              "--tint": tabs.find(({ id }) => id === tab)?.tint,
            } as CSSProperties
          }
        >
          <div {...panel("presentation")}>
            <fieldset className="my-auto">
              <legend className="sr-only">Presentation</legend>
              <input type="hidden" name="presentation" value={chef.presentation} />
              <div>
                <div className="grid grid-cols-3 place-items-center">
                  {presentations.map((stop) => (
                    <div key={stop} className="grid w-full place-items-center gap-1">
                      <CloseUp
                        chef={{ ...withPresentation(chef, stop), apron: plain.apron, hat: null }}
                        viewBox="0 4 80 56"
                        className={`h-20 w-full max-w-28 ${chef.presentation === stop ? "" : "opacity-50"}`}
                      />
                      <GenderMarks presentation={stop} />
                    </div>
                  ))}
                </div>
                <div className={sliderStyles.wrap}>
                  <div className={sliderStyles.track} aria-hidden="true" />
                  <div className={sliderStyles.notches} aria-hidden="true">
                    <span />
                    <span />
                    <span />
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={2}
                    step={1}
                    value={presentationStops[chef.presentation].value}
                    aria-valuetext={presentationStops[chef.presentation].label}
                    aria-label="Presentation"
                    onChange={(event) => {
                      const next = presentations[Number(event.target.value)];
                      if (next) pick(withPresentation(chef, next));
                    }}
                    className={sliderStyles.slider}
                  />
                </div>
              </div>
            </fieldset>
          </div>
          <div {...panel("skin")}>{choices("skin", "Skin color")}</div>
          <div {...panel("hair")}>
            {choices("hairstyle", "Hairstyle")}
            {choices("hairColor", "Hair color", true)}
          </div>
          <div {...panel("eyeColor")}>{choices("eyeColor", "Eye color")}</div>
          <div {...panel("expression")}>
            {choices("expression", "Expression")}
          </div>
          <div {...panel("name")}>
            <label className="relative block">
              <span className={styles.heading}>Chef name</span>
              <input
                type="text"
                name="display_name"
                autoComplete="nickname"
                value={name}
                onChange={(event) => setName(event.target.value)}
                maxLength={nameTooLong ? undefined : nameLimit}
                className="min-h-11 w-full rounded-xl border-3 border-border bg-card pr-12 pl-3 font-semibold shadow-[inset_0_3px_#48283514] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#2056b5]"
              />
              <PixelImage
                src="/art/icons/pencil.png"
                width={32}
                className="pointer-events-none absolute right-2 bottom-1.5"
              />
            </label>
            {nameTooLong && (
              <p className="text-sm font-semibold text-accent">
                This saved name is longer than {nameLimit} characters. Shorten it to
                save. The name tag shows the first {nameLimit}.
              </p>
            )}
            <fieldset>
              <legend className={styles.heading}>Personality</legend>
              <div className="grid grid-cols-2 gap-2">
                {(Object.keys(personalities) as Personality[]).map((value) => (
                  <label key={value} className="relative cursor-pointer">
                    <input
                      type="radio"
                      name="personality"
                      value={value}
                      checked={chef.personality === value}
                      onChange={() => pick({ personality: value })}
                      className="sr-only"
                    />
                    <span
                      className={`${styles.tile} items-center justify-center`}
                      style={{
                        font: "1.625rem / 1 var(--font-display), monospace",
                      }}
                    >
                      {personalities[value].label}
                      {chef.personality === value && (
                        <span className={styles.badge}>
                          <Check />
                        </span>
                      )}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
            <fieldset>
              <legend className="sr-only">Name color</legend>
              <div className="grid grid-cols-5 gap-2 pt-1">
                {(Object.keys(nameColors) as Array<keyof typeof nameColors>).map(
                  (value) => (
                    <label key={value} className="relative cursor-pointer">
                      <input
                        type="radio"
                        name="name_color"
                        value={value}
                        checked={chef.nameColor === value}
                        aria-label={nameColors[value].label}
                        onChange={() => pick({ nameColor: value })}
                        className="sr-only"
                      />
                      <span
                        aria-hidden="true"
                        className={styles.swatch}
                        style={{ backgroundColor: nameColors[value].fill }}
                      >
                        {chef.nameColor === value && <Check />}
                      </span>
                    </label>
                  ),
                )}
              </div>
            </fieldset>
          </div>
        </div>
        <p
          role="status"
          className={message && !pending ? "mt-3 text-center font-semibold" : "sr-only"}
        >
          {pending ? "" : saved ? "Chef saved!" : message}
        </p>
        <button
          type="submit"
          data-saved={saved || undefined}
          className={`${styles.save} mt-3.5 w-full`}
        >
          <PixelImage
            src={saved ? "/art/status/ready.png" : "/art/nav/profile.png"}
            width={32}
          />
          {pending ? "Saving…" : saved ? "Chef saved!" : "Save chef"}
        </button>
      </fieldset>
    </form>
  );
}
