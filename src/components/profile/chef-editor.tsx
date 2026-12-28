"use client";

import { type FormEvent, useState, useTransition } from "react";
import { saveProfile } from "@/app/profile/actions";
import {
  hairColors,
  options,
  skins,
  type Chef,
} from "@/lib/profile/chef";
import { ChefAvatar } from "./chef-avatar";

const groups = [
  ["skin", "Skin color"],
  ["hairColor", "Hair color"],
  ["hairstyle", "Hairstyle"],
  ["expression", "Expression"],
] as const;

const swatches: Partial<Record<(typeof groups)[number][0], Record<string, string>>> =
  {
    skin: Object.fromEntries(
      Object.entries(skins).map(([key, value]) => [key, value.face]),
    ),
    hairColor: Object.fromEntries(
      Object.entries(hairColors).map(([key, value]) => [key, value.hair]),
    ),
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

  function save(event: FormEvent<HTMLFormElement>) {
    // A function-valued form action resets the radio group after submission.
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
      <div className="flex h-36 items-center justify-center gap-3 rounded-xl border-3 border-border bg-[#bcf1df] bg-[repeating-conic-gradient(#ffffff40_0%_25%,transparent_0%_50%)] bg-size-[32px_32px] p-1 sm:h-96 sm:py-16">
        <Sparkles className="mb-10 w-7" />
        <ChefAvatar chef={chef} />
        <Sparkles className="mt-10 w-7 rotate-180" />
      </div>
      <fieldset disabled={pending} className="grid min-w-0 gap-3">
        <label className="grid gap-1 font-bold">
          <span>
            Chef name{" "}
            <span className="text-sm font-normal text-muted">(optional)</span>
          </span>
          <input
            type="text"
            name="display_name"
            autoComplete="nickname"
            value={name}
            onChange={(event) => setName(event.target.value)}
            maxLength={60}
            className="min-h-11 w-full rounded-lg border-2 border-border bg-[#fffdf5] px-3 font-normal focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#244e92]"
          />
        </label>
        <p className="text-sm text-muted">
          Every chef wears a white apron and a white chef’s hat.
        </p>
        {groups.map(([field, label]) => (
          <fieldset
            key={field}
            className="grid min-w-0 grid-cols-2 gap-2 sm:grid-cols-3"
          >
            <legend className="mb-1 font-bold">{label}</legend>
            {Object.entries(options[field]).map(([value, text]) => (
              <label key={value} className="cursor-pointer">
                <input
                  type="radio"
                  name={field}
                  value={value}
                  checked={chef[field] === value}
                  onChange={() => setChef({ ...chef, [field]: value })}
                  className="peer sr-only"
                />
                <span className="flex min-h-11 items-center justify-center gap-1 rounded-lg border-2 border-border bg-[#fffdf5] px-1 text-sm font-semibold shadow-[0_2px_0_var(--border)] peer-checked:translate-y-0.5 peer-checked:bg-[#ffdf80] peer-checked:shadow-none peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#244e92] active:translate-y-0.5">
                  {swatches[field]?.[value] && (
                    <span
                      aria-hidden="true"
                      className="h-3 w-3 shrink-0 rounded-sm border border-border"
                      style={{ backgroundColor: swatches[field]?.[value] }}
                    />
                  )}
                  {chef[field] === value && (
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
