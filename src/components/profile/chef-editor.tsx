"use client";

import { type FormEvent, type KeyboardEvent, type ReactNode, useId, useState, useTransition } from "react";
import { saveProfile } from "@/app/profile/actions";
import {
  eyeColors,
  hairColors,
  lookFor,
  nameColors,
  nameLimit,
  options,
  personalities,
  presentations,
  skins,
  tagName,
  withPresentation,
  type Chef,
  type DrawnChef,
  type Personality,
  type Presentation,
} from "@/lib/profile/chef";
import { chefPaths } from "@/lib/profile/chef-pixels";
import { kitchenWall } from "@/lib/quests/kitchen-wall";
import { MovingChef } from "./moving-chef";
import { pacifico, permanentMarker } from "./name-tag-fonts";
import { PixelName } from "./pixel-name";
import sliderStyles from "./presentation-slider.module.css";

const tabs = [
  { id: "body", label: "Presentation and skin color" },
  { id: "hairstyle", label: "Hairstyle" },
  { id: "hairColor", label: "Hair color" },
  { id: "eyeColor", label: "Eye color" },
  { id: "expression", label: "Expression" },
  { id: "name", label: "Name and personality" },
] as const;
type Tab = (typeof tabs)[number]["id"];

const swatches = {
  skin: Object.fromEntries(
    Object.entries(skins).map(([key, value]) => [key, value.face]),
  ),
  hairColor: Object.fromEntries(
    Object.entries(hairColors).map(([key, value]) => [key, value.hair]),
  ),
  eyeColor: eyeColors,
};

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

/** A close-up of the chef being edited, for the tab icons. */
function CloseUp({ chef, viewBox }: { chef: DrawnChef; viewBox: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox={viewBox}
      shapeRendering="crispEdges"
      className="h-8 w-8"
    >
      {chefPaths(chef).map(({ fill, d }) => (
        <path key={fill} fill={fill} d={d} />
      ))}
    </svg>
  );
}

function Choice({
  name,
  value,
  text,
  checked,
  swatch,
  onChange,
}: {
  name: string;
  value: string;
  text: string;
  checked: boolean;
  swatch?: string;
  onChange: () => void;
}) {
  return (
    <label className="cursor-pointer">
      <input
        type="radio"
        name={name}
        value={value}
        checked={checked}
        onChange={onChange}
        className="peer sr-only"
      />
      <span className={`flex min-h-11 items-center justify-center rounded-lg border-2 border-border bg-[#fffdf5] px-1 text-center text-sm leading-tight font-semibold ${swatch ? "flex-col gap-0.5 py-0.5" : "gap-1"} shadow-[0_2px_0_var(--border)] peer-checked:translate-y-0.5 peer-checked:bg-[#ffdf80] peer-checked:shadow-none peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#244e92] active:translate-y-0.5`}>
        {(swatch || checked) && (
          <span className="flex items-center gap-1">
            {swatch && (
              <span
                aria-hidden="true"
                className="h-3 w-3 shrink-0 rounded-sm border border-border"
                style={{ backgroundColor: swatch }}
              />
            )}
            {checked && (
              <svg
                aria-hidden="true"
                viewBox="0 0 9 7"
                className="w-3 shrink-0"
                fill="currentColor"
              >
                <path d="M0 3h2v1h1v1h1V3h1V2h1V1h1V0h2v2H8v1H7v1H6v1H5v1H4v1H2V6H1V5H0z" />
              </svg>
            )}
          </span>
        )}
        {text}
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
  const [tab, setTab] = useState<Tab>("body");
  const tabId = useId();
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState("");
  const [saved, setSaved] = useState(false);
  const look = lookFor(chef.presentation);
  const nameChars = Array.from(name.trim());
  const nameTooLong = nameChars.length > nameLimit;
  const plate = tagName(name);
  const nameFont =
    chef.personality === "fancy"
      ? pacifico.style.fontFamily
      : permanentMarker.style.fontFamily;

  // Most hats cover the hair, so the chef takes theirs off while it is being picked.
  const bareheaded: DrawnChef = { ...chef, hat: null };
  const shown = tab === "hairstyle" || tab === "hairColor" ? bareheaded : chef;

  const icons: Record<Tab, ReactNode> = {
    body: <GenderMarks presentation={chef.presentation} />,
    hairstyle: <CloseUp chef={bareheaded} viewBox="8 6 64 50" />,
    hairColor: (
      <span
        className="h-6 w-6 rounded-sm border-2 border-border"
        style={{ backgroundColor: swatches.hairColor[chef.hairColor] }}
      />
    ),
    eyeColor: <CloseUp chef={chef} viewBox="23 34 14 14" />,
    expression: <CloseUp chef={bareheaded} viewBox="22 33 36 26" />,
    name: (
      <span
        className="text-2xl leading-none"
        style={{ fontFamily: nameFont, color: nameColors[chef.nameColor].fill }}
      >
        {nameChars[0] ?? "A"}
      </span>
    ),
  };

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
    className: `col-start-1 row-start-1 grid min-w-0 content-start gap-3 ${tab === id ? "" : "invisible"}`,
  });

  const choices = (
    field: "skin" | "hairColor" | "eyeColor" | "hairstyle" | "expression",
    label: string,
  ) => {
    const list: Record<string, string> =
      field === "hairstyle" || field === "expression"
        ? look[field]
        : options[field];
    const colors: Record<string, string> | undefined =
      field === "hairstyle" || field === "expression"
        ? undefined
        : swatches[field];
    return (
      <fieldset
        className={`grid min-w-0 gap-2 ${field === "skin" ? "grid-cols-4 sm:grid-cols-3" : "grid-cols-3"}`}
      >
        <legend className="mb-1 font-bold">{label}</legend>
        {Object.entries(list).map(([value, text]) => (
          <Choice
            key={value}
            name={field}
            value={value}
            text={text}
            checked={chef[field] === value}
            swatch={colors?.[value]}
            onChange={() => setChef({ ...chef, [field]: value })}
          />
        ))}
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
      className="grid gap-3 sm:grid-cols-[5fr_8fr] sm:gap-4"
      onChange={() => {
        setMessage("");
        setSaved(false);
      }}
    >
      <div
        className="flex h-[clamp(8rem,calc(88dvh-27.5rem-max(1rem,env(safe-area-inset-bottom))),24rem)] w-full items-center justify-between gap-2 overflow-hidden rounded-xl border-3 border-border px-2 py-3 sm:h-full sm:flex-col"
        style={kitchenWall(chef.background)}
      >
        <div className="flex h-full min-h-0 min-w-0 flex-1 items-center justify-center gap-2 sm:w-full">
          <Sparkles className={`mb-12 w-6 shrink-0 ${tab === "name" ? "max-sm:hidden" : ""}`} />
          <MovingChef
            chef={shown}
            className="h-full max-h-60 w-auto min-w-0"
          />
          <Sparkles className={`mt-12 w-6 shrink-0 rotate-180 ${tab === "name" ? "max-sm:hidden" : ""}`} />
        </div>
        {tab === "name" && (
          <div className="flex h-24 w-[56%] shrink-0 sm:w-full -rotate-1 flex-col items-center justify-center overflow-hidden rounded-sm border-3 border-border bg-[#fff4c4] px-3 py-1 text-center shadow-[3px_3px_0_var(--border)]">
            <p
              className="text-sm tracking-[0.22em] text-muted"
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
      </div>
      <fieldset disabled={pending} className="grid min-w-0 gap-3">
        <div
          role="tablist"
          aria-label="Chef options"
          className="grid grid-cols-6 gap-1 border-b-3 border-border"
          onKeyDown={moveTab}
        >
          {tabs.map(({ id, label }) => (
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
              className="flex h-12 min-w-0 cursor-pointer items-center justify-center overflow-hidden rounded-t-lg border-2 border-b-0 border-border bg-[#fffdf5] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#244e92] aria-selected:bg-[#ffdf80]"
            >
              {icons[id]}
            </button>
          ))}
        </div>
        <div className="grid min-w-0">
          <div {...panel("body")}>
            <fieldset className="grid gap-2">
              <legend className="sr-only">Presentation</legend>
              <input type="hidden" name="presentation" value={chef.presentation} />
              <div className="grid gap-1">
                <div className="grid grid-cols-3 place-items-center">
                  {presentations.map((stop) => (
                    <GenderMarks key={stop} presentation={stop} />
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
                      if (next) setChef(withPresentation(chef, next));
                    }}
                    className={sliderStyles.slider}
                  />
                </div>
              </div>
            </fieldset>
            {choices("skin", "Skin color")}
          </div>
          <div {...panel("hairstyle")}>{choices("hairstyle", "Hairstyle")}</div>
          <div {...panel("hairColor")}>{choices("hairColor", "Hair color")}</div>
          <div {...panel("eyeColor")}>{choices("eyeColor", "Eye color")}</div>
          <div {...panel("expression")}>
            {choices("expression", "Expression")}
          </div>
          <div {...panel("name")}>
            <label className="grid gap-1 font-bold">
              Chef name
              <input
                type="text"
                name="display_name"
                autoComplete="nickname"
                value={name}
                onChange={(event) => setName(event.target.value)}
                maxLength={nameTooLong ? undefined : nameLimit}
                className="min-h-11 w-full rounded-lg border-2 border-border bg-[#fffdf5] px-3 font-normal focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#244e92]"
              />
            </label>
            {nameTooLong && (
              <p className="text-sm font-semibold text-accent">
                This saved name is longer than {nameLimit} characters. Shorten it to
                save. The name tag shows the first {nameLimit}.
              </p>
            )}
            <fieldset>
              <legend className="mb-1 font-bold">Personality</legend>
              <div className="grid grid-cols-2 gap-2">
                {(Object.keys(personalities) as Personality[]).map((value) => (
                  <label key={value} className="cursor-pointer">
                    <input
                      type="radio"
                      name="personality"
                      value={value}
                      checked={chef.personality === value}
                      onChange={() => setChef({ ...chef, personality: value })}
                      className="peer sr-only"
                    />
                    <span className="flex min-h-11 items-center justify-center rounded-lg border-2 border-border bg-[#fffdf5] px-3 text-sm font-semibold shadow-[0_2px_0_var(--border)] peer-checked:translate-y-0.5 peer-checked:bg-[#ffdf80] peer-checked:shadow-none peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#244e92]">
                      {personalities[value].label}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
            <fieldset className="flex gap-2">
              <legend className="sr-only">Name color</legend>
              {(Object.keys(nameColors) as Array<keyof typeof nameColors>).map(
                (value) => (
                  <label key={value} className="cursor-pointer">
                    <input
                      type="radio"
                      name="name_color"
                      value={value}
                      checked={chef.nameColor === value}
                      aria-label={nameColors[value].label}
                      onChange={() => setChef({ ...chef, nameColor: value })}
                      className="peer sr-only"
                    />
                    <span
                      aria-hidden="true"
                      className="block h-7 w-7 rounded-sm border-2 border-border shadow-[0_2px_0_var(--border)] peer-checked:translate-y-0.5 peer-checked:shadow-none peer-checked:outline-3 peer-checked:outline-offset-2 peer-checked:outline-[#244e92] peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#244e92]"
                      style={{ backgroundColor: nameColors[value].fill }}
                    />
                  </label>
                ),
              )}
            </fieldset>
          </div>
        </div>
        <p
          role="status"
          className={message && !pending ? "text-center font-semibold" : "sr-only"}
        >
          {pending ? "" : saved ? "Chef saved!" : message}
        </p>
        <button
          type="submit"
          className="min-h-12 cursor-pointer rounded-xl border-3 border-border bg-[#75dfb9] font-mono text-lg font-bold shadow-[0_4px_0_var(--border)] focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-[#244e92] active:translate-y-1 active:shadow-none disabled:cursor-wait"
        >
          {pending ? "Saving…" : saved ? "Chef saved!" : "Save chef"}
        </button>
      </fieldset>
    </form>
  );
}
