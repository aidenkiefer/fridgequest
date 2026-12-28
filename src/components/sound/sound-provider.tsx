"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { createClient } from "@/lib/supabase/client";
import {
  playSound,
  readSoundOn,
  setSoundEnabled,
  writeSoundOn,
} from "@/lib/sound";

const SoundContext = createContext({
  on: false,
  setOn: (next: boolean) => {
    void next;
  },
});

async function signedInUserId() {
  const supabase = createClient();
  if (!supabase) return null;
  const { data } = await supabase.auth.getUser();
  if (!data.user || data.user.is_anonymous) return null;
  return data.user.id;
}

export function SoundProvider({ children }: { children: ReactNode }) {
  const [userId, setUserId] = useState<string | null>(null);
  const [on, setOnState] = useState(false);

  useEffect(() => {
    let cancelled = false;
    signedInUserId().then((id) => {
      if (cancelled) return;
      setUserId(id);
      const next = readSoundOn(id);
      setOnState(next);
      setSoundEnabled(next);
    });

    const supabase = createClient();
    const subscription = supabase?.auth.onAuthStateChange((event, session) => {
      const id =
        event === "SIGNED_OUT" || !session?.user || session.user.is_anonymous
          ? null
          : session.user.id;
      setUserId(id);
      const next = readSoundOn(id);
      setOnState(next);
      setSoundEnabled(next);
    });

    return () => {
      cancelled = true;
      subscription?.data.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    function onClick(event: MouseEvent) {
      const target = event.target;
      if (!(target instanceof Element)) return;
      if (!target.closest("button, a, summary")) return;
      playSound("bloop");
    }
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  const value = useMemo(
    () => ({
      on,
      setOn(next: boolean) {
        writeSoundOn(userId, next);
        setSoundEnabled(next);
        setOnState(next);
        if (next) playSound("bloop");
      },
    }),
    [on, userId],
  );

  return <SoundContext.Provider value={value}>{children}</SoundContext.Provider>;
}

export function useSound() {
  return useContext(SoundContext);
}
