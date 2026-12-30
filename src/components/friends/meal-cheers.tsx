"use client";

import { useId, useState } from "react";
import {
  addMealComment,
  removeMealComment,
  setMealSticker,
  toggleMealLike,
} from "@/app/friends/actions";
import {
  mealStickers,
  stickerLabels,
  type MealCheer,
  type MealSticker,
} from "@/lib/friends/cheers";
import { quietAction } from "@/components/kitchen-dialog";
import { FoodSticker } from "./food-stickers";
import { BlockCookControl, ReportControl } from "./moderation-controls";
import { PixelHeart } from "./pixel-heart";
import { button, pixel } from "./styles";

export function MealCheers({
  mealId,
  cheer,
  compact = false,
}: {
  mealId: string;
  cheer: MealCheer;
  compact?: boolean;
}) {
  const [liked, setLiked] = useState(cheer.liked);
  const [likeCount, setLikeCount] = useState(cheer.likeCount);
  const [mySticker, setMySticker] = useState(cheer.mySticker);
  const [stickers, setStickers] = useState(cheer.stickers);
  const [comments, setComments] = useState(cheer.comments);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showStickers, setShowStickers] = useState(!compact);
  const [showComments, setShowComments] = useState(!compact);
  const stickersId = useId();
  const commentsId = useId();
  const stickerCount = stickers.reduce((sum, tally) => sum + tally.count, 0);

  async function like() {
    setBusy(true);
    setError(null);
    const previousLiked = liked;
    const previousCount = likeCount;
    const nextLiked = !liked;
    setLiked(nextLiked);
    setLikeCount((count) => count + (nextLiked ? 1 : -1));
    try {
      const result = await toggleMealLike(mealId);
      setLiked(result.liked);
      setLikeCount(result.likeCount);
    } catch {
      setLiked(previousLiked);
      setLikeCount(previousCount);
      setError("Couldn’t save that heart. Try again.");
    } finally {
      setBusy(false);
    }
  }

  async function react(sticker: MealSticker) {
    setBusy(true);
    setError(null);
    try {
      const result = await setMealSticker(mealId, sticker);
      setMySticker(result.mySticker);
      setStickers(result.stickers);
    } catch {
      setError("Couldn’t save that sticker. Try again.");
    } finally {
      setBusy(false);
    }
  }

  async function comment(form: FormData) {
    setBusy(true);
    setError(null);
    try {
      const result = await addMealComment(mealId, form.get("body"));
      setComments(result.comments);
      setDraft("");
    } catch {
      setError("Couldn’t save that comment. Try again.");
    } finally {
      setBusy(false);
    }
  }

  async function removeComment(commentId: string) {
    setBusy(true);
    setError(null);
    try {
      const result = await removeMealComment(commentId);
      setComments((current) => current.filter((row) => row.id !== commentId));
      if (result.comments) setComments(result.comments);
    } catch {
      setError("Couldn’t remove that comment. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          className={`${button} min-w-12 gap-2 bg-card px-3`}
          aria-pressed={liked}
          aria-label={liked ? "Unlike this meal" : "Like this meal"}
          disabled={busy}
          onClick={like}
        >
          <PixelHeart filled={liked} />
          <span>{likeCount}</span>
        </button>
        {compact && (
          <>
            <button type="button" className={quietAction} aria-expanded={showStickers} aria-controls={stickersId}
              onClick={() => setShowStickers(!showStickers)}>React{stickerCount > 0 ? ` (${stickerCount})` : ""}</button>
            <button type="button" className={quietAction} aria-expanded={showComments} aria-controls={commentsId}
              onClick={() => setShowComments(!showComments)}>Comments ({comments.length})</button>
          </>
        )}
        {!compact && stickers.map((tally) => (
          <span
            key={tally.sticker}
            className={`inline-flex min-h-12 items-center gap-1 rounded-xl border-[3px] border-border px-2 ${
              tally.mine ? "bg-[#ffe9a0]" : "bg-card"
            }`}
            title={stickerLabels[tally.sticker]}
          >
            <FoodSticker sticker={tally.sticker} />
            <span className={`${pixel.className} text-lg`}>{tally.count}</span>
          </span>
        ))}
      </div>

      <div id={stickersId} hidden={!showStickers}>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Food stickers">
          {mealStickers.map((sticker) => (
            <button
              key={sticker}
              type="button"
              className={`${button} min-w-12 bg-card px-2 ${
                mySticker === sticker ? "bg-[#ffe9a0]" : ""
              }`}
              aria-pressed={mySticker === sticker}
              aria-label={stickerLabels[sticker]}
              disabled={busy}
              onClick={() => react(sticker)}
            >
              <FoodSticker sticker={sticker} size={32} />
            </button>
          ))}
        </div>
      </div>

      <div id={commentsId} hidden={!showComments}>
        <div className="grid gap-3">
          {comments.length > 0 && (
            <ul className="grid gap-2">
              {comments.map((row) => (
                <li
                  key={row.id}
                  className="rounded-xl border-[3px] border-border bg-[#fff1bf] px-3 py-2"
                >
                  <p className={`${pixel.className} text-xl leading-none`}>
                    {row.authorName}
                  </p>
                  <p className="mt-1 text-base">{row.body}</p>
                  {row.mine ? (
                    <button
                      type="button"
                      className="mt-1 text-sm font-semibold underline underline-offset-4"
                      disabled={busy}
                      onClick={() => removeComment(row.id)}
                    >
                      Remove
                    </button>
                  ) : (
                    <div className="flex flex-wrap items-start gap-x-4">
                      <ReportControl kind="comment" targetId={row.id} />
                      <BlockCookControl cookId={row.cookId} name={row.authorName} />
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}

          <form action={comment} className="grid grid-cols-[1fr_auto] gap-2">
            <label className="sr-only" htmlFor={`comment-${mealId}`}>
              Comment
            </label>
            <input
              id={`comment-${mealId}`}
              className="min-h-12 rounded-xl border-2 border-border bg-background px-3"
              name="body"
              value={draft}
              maxLength={280}
              onChange={(event) => setDraft(event.target.value)}
              required
            />
            <button
              type="submit"
              className={`${button} bg-[#9be4be]`}
              disabled={busy || !draft.trim()}
            >
              Send
            </button>
          </form>
        </div>
      </div>
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
