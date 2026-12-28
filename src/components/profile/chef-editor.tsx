"use client";

import { type FormEvent, useState, useTransition } from "react";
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
  type Personality,
  type Presentation,
} from "@/lib/profile/chef";
import { ChefAvatar } from "./chef-avatar";
import { pacifico, permanentMarker } from "./name-tag-fonts";
import { PixelName } from "./pixel-name";

const colorGroups = [
  ["skin", "Skin color"],
  ["hairColor", "Hair color"],
  ["eyeColor", "Eye color"],
] as const;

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
      <span className="flex min-h-11 items-center justify-center gap-1 rounded-lg border-2 border-border bg-[#fffdf5] px-1 text-sm font-semibold shadow-[0_2px_0_var(--border)] peer-checked:translate-y-0.5 peer-checked:bg-[#ffdf80] peer-checked:shadow-none peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#244e92] active:translate-y-0.5">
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
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState("");
  const look = lookFor(chef.presentation);
  const nameChars = Array.from(name.trim());
  const nameTooLong = nameChars.length > nameLimit;
  const plate = tagName(name);
  const nameFont =
    chef.personality === "fancy"
      ? pacifico.style.fontFamily
      : permanentMarker.style.fontFamily;

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    startTransition(async () => {
      try {
        const result = await saveProfile(form);
        if (result.error) {
          setMessage(result.error);
        } else {
          setName(name.trim());
          setMessage("Chef saved!");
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
      className="grid gap-3 sm:grid-cols-[2fr_3fr] sm:gap-6"
      onChange={() => setMessage("")}
    >
      <div className="grid gap-2 sm:flex sm:flex-col sm:items-center sm:justify-center sm:self-stretch">
        <div className="flex h-[32rem] w-full flex-col items-center justify-between gap-2 overflow-hidden rounded-xl border-3 border-border bg-[#bcf1df] bg-[repeating-conic-gradient(#ffffff40_0%_25%,transparent_0%_50%)] bg-size-[32px_32px] px-2 py-3 sm:h-[60%] sm:py-4">
          <div className="flex min-h-0 flex-1 items-center justify-center gap-2">
            <Sparkles className="mb-12 w-6 shrink-0 sm:mb-10 sm:w-7" />
            <ChefAvatar
              chef={chef}
              className="h-auto w-[min(78%,15rem)] sm:w-[min(78%,14rem)]"
            />
            <Sparkles className="mt-12 w-6 shrink-0 rotate-180 sm:mt-10 sm:w-7" />
          </div>
          <div className="flex h-[6.5rem] w-[min(100%,18.9rem)] shrink-0 -rotate-1 flex-col items-center justify-center overflow-hidden rounded-sm border-3 border-border bg-[#fff4c4] px-3 py-1.5 text-center shadow-[3px_3px_0_var(--border)]">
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
        </div>
        <fieldset className="flex justify-center gap-2">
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
        <fieldset className="grid gap-1">
          <legend className="text-center font-bold">Personality</legend>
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
      </div>
      <fieldset disabled={pending} className="grid min-w-0 gap-3">
        <label className="grid gap-1 font-bold">
          <span>
            Chef name{" "}
            <span className="text-sm font-normal text-muted">
              (optional, up to {nameLimit} characters)
            </span>
          </span>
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
        <p className="text-sm text-muted">
          Every chef wears a white apron and a white chef’s hat.
        </p>
        <fieldset className="grid gap-2">
          <legend className="mb-1 font-bold">Presentation</legend>
          <input type="hidden" name="presentation" value={chef.presentation} />
          <div className="grid gap-1">
            <div className="grid grid-cols-3 place-items-center">
              {presentations.map((stop) => (
                <GenderMarks key={stop} presentation={stop} />
              ))}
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
              className="h-11 w-full accent-[#ba3141]"
            />
          </div>
          <div className="grid grid-cols-3 text-center text-sm font-semibold">
            {presentations.map((presentation) => (
              <button
                key={presentation}
                type="button"
                onClick={() => setChef(withPresentation(chef, presentation))}
                className={`flex min-h-11 flex-col items-center justify-center gap-0.5 rounded-lg ${
                  chef.presentation === presentation
                    ? "bg-[#ffdf80]"
                    : "text-muted"
                }`}
              >
                <GenderMarks presentation={presentation} />
                {presentationStops[presentation].label}
              </button>
            ))}
          </div>
        </fieldset>
        {colorGroups.map(([field, label]) => (
          <fieldset
            key={field}
            className="grid min-w-0 grid-cols-2 gap-2 sm:grid-cols-3"
          >
            <legend className="mb-1 font-bold">{label}</legend>
            {Object.entries(options[field]).map(([value, text]) => (
              <Choice
                key={value}
                name={field}
                value={value}
                text={text}
                checked={chef[field] === value}
                swatch={swatches[field][value as keyof (typeof swatches)[typeof field]]}
                onChange={() => setChef({ ...chef, [field]: value })}
              />
            ))}
          </fieldset>
        ))}
        {(
          [
            ["hairstyle", "Hairstyle", look.hairstyle],
            ["expression", "Expression", look.expression],
          ] as const
        ).map(([field, label, choices]) => (
          <fieldset
            key={field}
            className="grid min-w-0 grid-cols-2 gap-2 sm:grid-cols-3"
          >
            <legend className="mb-1 font-bold">{label}</legend>
            {Object.entries(choices).map(([value, text]) => (
              <Choice
                key={value}
                name={field}
                value={value}
                text={text}
                checked={chef[field] === value}
                onChange={() => setChef({ ...chef, [field]: value })}
              />
            ))}
          </fieldset>
        ))}
        <button
          type="submit"
          className="mt-1 min-h-12 cursor-pointer rounded-xl border-3 border-border bg-[#75dfb9] font-mono text-lg font-bold shadow-[0_4px_0_var(--border)] focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-[#244e92] active:translate-y-1 active:shadow-none disabled:cursor-wait"
        >
          {pending ? "Saving…" : "Save chef"}
        </button>
        <p role="status" className="min-h-6 text-center font-semibold">
          {pending ? "" : message}
        </p>
      </fieldset>
    </form>
  );
}
