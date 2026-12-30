"use client";

import { useRef, useState } from "react";
import { attachMealPhoto } from "@/app/cooking/actions";
import {
  isMealPhotoType,
  mealPhotoBucket,
  mealPhotoMaxBytes,
  mealPhotoObjectPath,
} from "@/lib/cooking/photo";
import { createClient } from "@/lib/supabase/client";
import { PostMealButton } from "@/components/friends/post-meal-button";
import type { CookAlongFriend } from "@/lib/cooking/cook-along";
import { CookAlongPicker } from "./cook-along-picker";
import { PixelDish } from "./pixel-dish";
import { button } from "./styles";

export function MealPhoto({
  mealId,
  title,
  friends,
}: {
  mealId: string;
  title: string;
  friends: CookAlongFriend[];
}) {
  const input = useRef<HTMLInputElement>(null);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [status, setStatus] = useState<"idle" | "saving" | "error">("idle");
  const [message, setMessage] = useState<string | null>(null);

  async function attach(file: File | undefined) {
    if (!file) return;
    if (!isMealPhotoType(file.type)) {
      setStatus("error");
      setMessage("Use a JPEG, PNG, or WebP photo.");
      return;
    }
    if (file.size > mealPhotoMaxBytes) {
      setStatus("error");
      setMessage("Choose a photo smaller than 5 MB.");
      return;
    }

    setStatus("saving");
    setMessage(null);
    try {
      const supabase = createClient();
      if (!supabase) throw new Error("unconfigured");
      const { data: auth, error: authError } = await supabase.auth.getUser();
      if (authError || !auth.user) throw new Error("signed_out");

      const photoPath = mealPhotoObjectPath(auth.user.id, mealId, file.type);
      if (!photoPath) throw new Error("invalid_photo");

      const uploaded = await supabase.storage
        .from(mealPhotoBucket)
        .upload(photoPath, file, { contentType: file.type, upsert: true });
      if (uploaded.error) throw uploaded.error;

      const saved = await attachMealPhoto({ mealId, photoPath });
      setPhotoUrl(saved.photoUrl);
      setStatus("idle");
    } catch {
      setStatus("error");
      setMessage("We couldn’t save that photo. Try again.");
    } finally {
      if (input.current) input.current.value = "";
    }
  }

  return (
    <section className="space-y-4 border-t-2 border-dashed border-border pt-4">
      <p role="status">Meal saved.</p>
      {photoUrl ? (
        // Signed storage URLs are short-lived and stay on the cook's own path.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={photoUrl}
          alt={`${title} photo`}
          className="mx-auto max-h-72 w-full rounded-2xl border-[3px] border-border object-cover shadow-[0_3px_0_var(--border)]"
        />
      ) : (
        <PixelDish title={title} />
      )}
      <input
        ref={input}
        className="sr-only"
        // The visible button below opens this; an invisible Tab stop would hide focus.
        tabIndex={-1}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        aria-label={photoUrl ? "Replace meal photo" : "Add a meal photo"}
        onChange={(event) => attach(event.target.files?.[0])}
      />
      <button
        type="button"
        className={`${button} w-full bg-[#ffbf69]`}
        disabled={status === "saving"}
        onClick={() => input.current?.click()}
      >
        {status === "saving"
          ? "Saving photo…"
          : photoUrl
            ? "Replace photo"
            : "Add a photo"}
      </button>
      {message && (
        <p role="alert">{message}</p>
      )}
      <CookAlongPicker mealId={mealId} friends={friends} taggedIds={[]} />
      <PostMealButton mealId={mealId} posted={false} />
    </section>
  );
}
