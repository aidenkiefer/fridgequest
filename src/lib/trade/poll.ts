"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/** Poll only while visible and discard any response superseded by a mutation refresh. */
export function useTradePoll<T>(load: () => Promise<T | undefined>, initial: T, interval: number, enabled = true) {
  const [data, setData] = useState(initial);
  const [offline, setOffline] = useState(false);
  const request = useRef({ version: 0, pending: 0 });

  const refresh = useCallback(async () => {
    const stamp = ++request.current.version;
    request.current.pending = stamp;
    let next: T | undefined;
    try {
      next = await load();
    } catch {
      next = undefined;
    }
    if (stamp === request.current.version) {
      request.current.pending = 0;
      setOffline(next === undefined);
      if (next !== undefined) setData(next);
    }
  }, [load]);

  useEffect(() => {
    if (!enabled) return;
    const activeRequest = request.current;
    const tick = () => {
      if (document.visibilityState === "visible" && activeRequest.pending === 0) void refresh();
    };
    const timer = setInterval(tick, interval);
    tick();
    document.addEventListener("visibilitychange", tick);
    return () => {
      activeRequest.version++;
      activeRequest.pending = 0;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [enabled, interval, refresh]);

  return { data, refresh, offline };
}
