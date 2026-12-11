"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion as useFramerReducedMotion } from "framer-motion";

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

/* ------------------------------------------------------------------ */
/* Stage 7 — per-destination entrance choreography.                    */
/*                                                                     */
/* Each destination gets ONE distinct entrance language, all inside    */
/* the motion tokens (state 150ms / surface-enter 320ms / orbital     */
/* drift 600ms) and all transform/opacity only. Every variant is used  */
/* through <Reveal> below, which renders the static state instantly    */
/* when reduced motion is preferred — content never depends on an      */
/* animation having run.                                               */
/*                                                                     */
/*   Origin (settle)      slow celestial settle: fade + 16px rise +   */
/*                        a whisper of scale, 600ms orbital drift.     */
/*   Galaxy (sweep)       orbital sweep-in: fade + 16px slide from    */
/*                        the left, 600ms orbital drift.               */
/*   Project World        cover expand (scale 0.98 -> 1, 600ms) +     */
/*   (expand / rise)      facts stagger (12px rise, 320ms, 60ms step) */
/*   Constellation        star-by-star ignition: scale 0.6 -> 1 +     */
/*   (ignite)             fade, 320ms, staggered 80ms per star.       */
/*   Journey (trail)      orbit-trail draw: the spine scales in from  */
/*                        the top (600ms) while milestones rise in.    */
/*   Personal World       portrait-frame reveal: frame settles from   */
/*   (portrait)           scale 0.98, 600ms, monogram fades after.     */
/*   Signal (channel)     channel-by-channel: each channel rises in   */
/*                        turn, 320ms, 80ms step.                      */
/*   Journal (essay)      essay-line reveal: title, meta and body     */
/*                        lines rise in reading order, 320ms.          */
/* ------------------------------------------------------------------ */

export const DESTINATION_VARIANTS = {
  settle: {
    hidden: { opacity: 0, y: 16, scale: 0.995 },
    show: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: { duration: MOTION.orbitalDrift.duration, ease: MOTION.orbitalDrift.ease },
    },
  },
  sweep: {
    hidden: { opacity: 0, x: -16 },
    show: {
      opacity: 1,
      x: 0,
      transition: { duration: MOTION.orbitalDrift.duration, ease: MOTION.orbitalDrift.ease },
    },
  },
  expand: {
    hidden: { opacity: 0, scale: 0.98 },
    show: {
      opacity: 1,
      scale: 1,
      transition: { duration: MOTION.orbitalDrift.duration, ease: MOTION.orbitalDrift.ease },
    },
  },
  rise: {
    hidden: { opacity: 0, y: 12 },
    show: {
      opacity: 1,
      y: 0,
      transition: { duration: MOTION.surfaceEnter.duration, ease: MOTION.surfaceEnter.ease },
    },
  },
  ignite: {
    hidden: { opacity: 0, scale: 0.6 },
    show: {
      opacity: 1,
      scale: 1,
      transition: { duration: MOTION.surfaceEnter.duration, ease: MOTION.surfaceEnter.ease },
    },
  },
  fade: {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { duration: MOTION.orbitalDrift.duration, ease: MOTION.orbitalDrift.ease },
    },
  },
};

/**
 * Reveal — the one entrance wrapper for destination choreography.
 *
 * Renders a motion.div with the named destination variant. When reduced
 * motion is preferred, `initial={false}` so the content renders in its
 * final static state with no movement at all. `delay` staggers siblings
 * (seconds, in 60ms steps via revealDelay). With `whileInView` the
 * reveal waits until the block scrolls into view (once); otherwise it
 * plays on mount. Only transform/opacity are ever animated.
 */
export function Reveal({
  variant = "rise",
  delay = 0,
  whileInView = false,
  className = "",
  children,
}) {
  const reduced = useReducedMotion();
  const base = DESTINATION_VARIANTS[variant] ?? DESTINATION_VARIANTS.rise;
  const variants = {
    hidden: base.hidden,
    show: {
      ...base.show,
      transition: { ...base.show.transition, delay: reduced ? 0 : delay },
    },
  };
  const shared = {
    className,
    variants,
    initial: reduced ? false : "hidden",
  };
  if (whileInView) {
    return (
      <motion.div {...shared} animate={undefined} whileInView="show" viewport={{ once: true, margin: "-80px" }}>
        {children}
      </motion.div>
    );
  }
  return (
    <motion.div {...shared} animate="show">
      {children}
    </motion.div>
  );
}
