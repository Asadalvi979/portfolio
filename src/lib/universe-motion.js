"use client";

import { useEffect, useState } from "react";
import { useReducedMotion as useFramerReducedMotion } from "framer-motion";

/**
 * Digital Universe motion tokens + helpers.
 * Source: design-system MD — state-change 150ms ease-out, surface-enter
 * 320ms cubic-bezier(0.2,0,0,1), orbital-drift 600ms cubic-bezier(0.22,1,0.36,1).
 * Only transform and opacity are ever animated. Page-level choreography is
 * NOT wired here — that belongs to later stages; these are the primitives.
 */

export const MOTION = {
  stateChange: { duration: 0.15, ease: "easeOut" },
  surfaceEnter: { duration: 0.32, ease: [0.2, 0, 0, 1] },
  orbitalDrift: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
  /** Stagger step between siblings in a reveal group (ms). */
  staggerStep: 0.06,
};

export const MOTION_CSS = {
  stateChange: "150ms ease-out",
  surfaceEnter: "320ms cubic-bezier(0.2, 0, 0, 1)",
  orbitalDrift: "600ms cubic-bezier(0.22, 1, 0.36, 1)",
};

/**
 * useReducedMotion — re-exports framer-motion's hook (it already tracks the
 * `(prefers-reduced-motion: reduce)` media query) so callers have one import.
 */
export const useReducedMotion = useFramerReducedMotion;

/**
 * usePrefersReducedMotion — framework-free equivalent, for code paths that
 * do not want the framer-motion dependency. Returns false on the server and
 * updates live if the OS setting changes.
 */
export function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(query.matches);
    const onChange = (event) => setReduced(event.matches);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  return reduced;
}

/**
 * Framer-motion variants for a staggered reveal group.
 * Usage:
 *   <motion.div variants={staggerContainer} initial="hidden" whileInView="show"
 *     viewport={{ once: true, margin: "-80px" }}>
 *     <motion.div variants={revealItem}>…</motion.div>
 *   </motion.div>
 * When reduced motion is preferred, pass `initial={false}` at the call site
 * (or check useReducedMotion) so content appears instantly.
 */
export const staggerContainer = {
  hidden: {},
  show: { transition: { staggerChildren: MOTION.staggerStep } },
};

export const revealItem = {
  hidden: { opacity: 0, y: 12 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: MOTION.surfaceEnter.duration, ease: MOTION.surfaceEnter.ease },
  },
};

export const fadeItem = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { duration: MOTION.surfaceEnter.duration, ease: MOTION.surfaceEnter.ease },
  },
};

/**
 * getStaggerStyle(index) — inline style for the CSS `.motion-stagger` group
 * pattern (see globals.css): children read `--universe-stagger-index` for
 * their animation-delay. Returns `{ "--universe-stagger-index": index }`.
 */
export function getStaggerStyle(index) {
  return { "--universe-stagger-index": index };
}

/**
 * revealDelay(index) — plain seconds value for framer-motion `transition.delay`
 * when staggering by hand.
 */
export function revealDelay(index) {
  return index * MOTION.staggerStep;
}
