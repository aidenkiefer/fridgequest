"use client";

import { usePathname, useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { KitchenLoader } from "@/components/kitchen-loader";
import { popStateCancels } from "@/lib/navigation-transition";

const TRANSITION_MS = 500;
const NAV_TIMEOUT_MS = 8000;

type Phase = "idle" | "enter" | "hold" | "exit";

function currentRouteKey() {
  return `${window.location.pathname}${window.location.search}`;
}

function loaderLabel(pathname: string) {
  if (pathname.startsWith("/recipes/new")) return "Opening your recipe book…";
  if (pathname.startsWith("/recipes")) return "Opening your recipes…";
  if (pathname.startsWith("/pantry/setup")) return "Loading kitchen setup…";
  if (pathname.startsWith("/grocery")) return "Opening your grocery list…";
  if (pathname.startsWith("/pantry")) return "Opening your pantry…";
  if (pathname.startsWith("/cooking")) return "Loading recipe…";
  if (pathname.startsWith("/shop")) return "Opening the shop…";
  if (pathname.startsWith("/profile/inbox")) return "Opening your inbox…";
  if (pathname.startsWith("/profile")) return "Loading your chef…";
  if (pathname.startsWith("/login")) return "Checking your account…";
  return "Opening the kitchen…";
}

function destinationReady(startKey: string) {
  if (currentRouteKey() === startKey) return false;
  const page = document.querySelector(".kitchen-page");
  if (!page) return false;
  return !page.querySelector(".kitchen-loader");
}

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function KitchenNavTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>("idle");
  const [label, setLabel] = useState("Opening the kitchen…");
  const phaseRef = useRef<Phase>("idle");
  const startKeyRef = useRef("");
  const pendingHrefRef = useRef<string | null>(null);
  const reducedRef = useRef(false);
  const focusPathRef = useRef(pathname);

  const updatePhase = useCallback((next: Phase) => {
    phaseRef.current = next;
    setPhase(next);
  }, []);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      reducedRef.current = media.matches;
    };
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  // A route change hides the old page. If focus went with it, put it on the new
  // page's main region so the next Tab does not skip the new content.
  useEffect(() => {
    if (phase !== "idle" || focusPathRef.current === pathname) return;
    const frame = requestAnimationFrame(() => {
      focusPathRef.current = pathname;
      const active = document.activeElement;
      if (active && active !== document.body && active.checkVisibility()) return;
      document.getElementById("main")?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [phase, pathname]);

  useEffect(() => {
    function onClick(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
      }
      const target = event.target;
      if (!(target instanceof Element)) return;
      const anchor = target.closest("a");
      if (!anchor) return;
      if (anchor.target && anchor.target !== "_self") return;
      if (anchor.hasAttribute("download")) return;
      const href = anchor.getAttribute("href");
      if (!href) return;
      if (href === "#main" && anchor.classList.contains("kitchen-skip")) {
        const main = document.getElementById("main");
        if (!main) return;
        event.preventDefault();
        // Move focus without adding a history entry for the skip link.
        main.focus();
        main.scrollIntoView({ block: "start" });
        return;
      }
      if (href.startsWith("#")) return;
      let url: URL;
      try {
        url = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }
      if (url.origin !== window.location.origin) return;
      const nextKey = `${url.pathname}${url.search}`;
      if (nextKey === currentRouteKey()) return;
      if (reducedRef.current || prefersReducedMotion()) return;
      if (phaseRef.current !== "idle") return;
      event.preventDefault();
      pendingHrefRef.current = `${url.pathname}${url.search}${url.hash}`;
      startKeyRef.current = currentRouteKey();
      setLabel(loaderLabel(url.pathname));
      updatePhase("enter");
    }

    // Back and forward restore a cached page at once, so they get no transition:
    // by now the router may already have swapped pages. Fragment links such as
    // "Skip to content" fire popstate too and must not cover the page.
    function onPopState() {
      const phase = phaseRef.current;
      if (!popStateCancels(phase, startKeyRef.current, currentRouteKey())) return;
      pendingHrefRef.current = null;
      updatePhase("exit");
    }

    document.addEventListener("click", onClick, true);
    window.addEventListener("popstate", onPopState);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("popstate", onPopState);
    };
  }, [updatePhase]);

  useEffect(() => {
    if (phase !== "enter") return;
    const timer = window.setTimeout(() => updatePhase("hold"), TRANSITION_MS);
    return () => window.clearTimeout(timer);
  }, [phase, updatePhase]);

  useEffect(() => {
    if (phase !== "hold") return;
    const pendingHref = pendingHrefRef.current;
    if (pendingHref) {
      pendingHrefRef.current = null;
      router.push(pendingHref);
    }

    let cancelled = false;
    const started = performance.now();

    function check() {
      if (cancelled) return;
      if (
        destinationReady(startKeyRef.current) ||
        performance.now() - started > NAV_TIMEOUT_MS
      ) {
        updatePhase("exit");
        return;
      }
      requestAnimationFrame(check);
    }

    check();
    return () => {
      cancelled = true;
    };
  }, [phase, pathname, router, updatePhase]);

  useEffect(() => {
    if (phase !== "exit") return;
    const timer = window.setTimeout(() => updatePhase("idle"), TRANSITION_MS);
    return () => window.clearTimeout(timer);
  }, [phase, updatePhase]);

  const busy = phase === "enter" || phase === "hold";

  return (
    <div
      className={`kitchen-stage${phase === "idle" ? "" : ` is-${phase}`}`}
      aria-busy={phase !== "idle" || undefined}
    >
      <div
        className="kitchen-page"
        aria-hidden={busy || undefined}
        inert={busy || undefined}
      >
        {children}
      </div>
      {phase !== "idle" && (
        <div
          className="kitchen-loader-layer"
          aria-hidden={phase === "exit" || undefined}
        >
          <KitchenLoader label={label} />
        </div>
      )}
    </div>
  );
}
