"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { usePrefersReducedMotion, useTabVisible } from "@/lib/universe-motion";

/**
 * MotionProvider — the shared ambient-motion state for the Digital Universe
 * (Stage A, Premium Cinematic Motion Upgrade).
 *
 * What it owns:
 * - `reduced`: the OS `prefers-reduced-motion` setting (live-updating).
 *   When on, every primitive renders its full static alternative — no
 *   movement at all, never a half-animation.
 * - `paused`: the visitor's own choice, toggled by `AmbientMotionToggle`
 *   and persisted in localStorage (`universe-motion-paused`). V2-B has no
 *   user-facing pause control; this fills that gap.
 * - `tabHidden`: true while the document tab is hidden, so ambient loops
 *   can pause instead of burning frames nobody sees.
 * - `ambientActive`: the single derived flag decorative motion reads —
 *   false when reduced, paused, or the tab is hidden.
 *
 * Hydration safety: the provider renders identically on server and first
 * client pass (`paused` starts false, `reduced` starts false). The stored
 * preference is read inside `useEffect` only, after mount, so a returning
 * visitor's stored "paused" never diverges from the server HTML. The
 * `data-motion-paused` attribute on <html> is likewise set in an effect;
 * `globals.css` uses it to freeze ambient CSS animations via
 * `animation-play-state: paused` (resume continues smoothly, never
 * restarts from frame zero).
 *
 * The context has a safe default value, so hooks work even if a component
 * renders outside the provider (e.g. in a test) — ambient motion is simply
 * treated as active.
 */

const STORAGE_KEY = "universe-motion-paused";

const MotionContext = createContext({
  reduced: false,
  paused: false,
  tabHidden: false,
  ambientActive: true,
  setPaused: () => {},
  togglePaused: () => {},
});

export function MotionProvider({ children }) {
  const reduced = usePrefersReducedMotion();
  const tabVisible = useTabVisible();
  const [paused, setPausedState] = useState(false);

  // Read the persisted preference after mount only — never during render,
  // so server HTML and the first client render always agree.
  useEffect(() => {
    try {
      if (window.localStorage.getItem(STORAGE_KEY) === "1") {
        setPausedState(true);
      }
    } catch {
      // Storage unavailable (private mode, blocked cookies): ambient
      // motion simply stays on; the toggle still works for the session.
    }
  }, []);

  // Persist the choice, and mirror it onto <html> so CSS ambient
  // animations (nebula/starfield/orbit drift, twinkle) freeze in place.
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, paused ? "1" : "0");
    } catch {
      // Ignore storage failures — the session state still applies.
    }
    document.documentElement.setAttribute(
      "data-motion-paused",
      paused ? "true" : "false",
    );
  }, [paused]);

  const setPaused = useCallback((value) => {
    setPausedState(Boolean(value));
  }, []);

  const togglePaused = useCallback(() => {
    setPausedState((previous) => !previous);
  }, []);

  const tabHidden = !tabVisible;
  const ambientActive = !reduced && !paused && !tabHidden;

  const value = useMemo(
    () => ({ reduced, paused, tabHidden, ambientActive, setPaused, togglePaused }),
    [reduced, paused, tabHidden, ambientActive, setPaused, togglePaused],
  );

  return <MotionContext.Provider value={value}>{children}</MotionContext.Provider>;
}

/** useMotion — read the shared motion state. Safe outside the provider. */
export function useMotion() {
  return useContext(MotionContext);
}

/**
 * useAmbientActive — the one flag decorative motion checks: true only when
 * the OS does not prefer reduced motion, the visitor has not paused ambient
 * motion, and the tab is visible.
 */
export function useAmbientActive() {
  return useContext(MotionContext).ambientActive;
}

/**
 * AmbientMotionToggle — the discreet, accessible pause control for ambient
 * motion. A quiet text button in the footer link style: it reads "Pause
 * motion" while ambient motion is running and "Resume motion" while paused,
 * with `aria-pressed` reflecting the paused state. It is a plain <button>,
 * keyboard operable, 44px touch target, and it changes nothing visual on
 * the page except freezing/resuming decorative animation.
 *
 * When the OS prefers reduced motion there is no ambient motion to pause,
 * so the control hides itself (the reduced-motion state already covers it).
 */
export function AmbientMotionToggle({ className = "" }) {
  const { reduced, paused, togglePaused } = useMotion();

  if (reduced) return null;

  return (
    <button
      type="button"
      onClick={togglePaused}
      aria-pressed={paused}
      aria-label={
        paused
          ? "Resume ambient motion (stars, nebula and orbital drift)"
          : "Pause ambient motion (stars, nebula and orbital drift)"
      }
      className={`inline-flex min-h-[44px] items-center font-body text-body-md text-universe-on-surface-variant transition-colors duration-state-change ease-state-change hover:text-universe-primary ${className}`}
    >
      <span
        aria-hidden="true"
        className={`mr-2 inline-block h-2 w-2 rounded-full ${
          paused
            ? "border border-universe-primary bg-transparent"
            : "bg-universe-primary"
        }`}
      />
      {paused ? "Resume motion" : "Pause motion"}
    </button>
  );
}
