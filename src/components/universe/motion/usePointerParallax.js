"use client";

import { useEffect, useRef } from "react";
import { useMotion } from "./MotionProvider";

/**
 * usePointerParallax — layered pointer parallax, rAF-throttled, transform
 * only (Stage A, Premium Cinematic Motion Upgrade).
 *
 * Attach the returned `ref` to any element. While the pointer moves over
 * the page, the element translates by a small fraction of the pointer's
 * offset from the element's own centre — `depth` pixels at the edges
 * (default 12px; the V2-B scroll-parallax factor was 0.06 of travel, the
 * same restrained idea). The transform is written straight to the DOM node
 * inside `requestAnimationFrame`, so no React re-render happens per frame.
 * On pointer leave the element eases back to centre over 600ms
 * (orbital-drift token).
 *
 * Disabled — element stays exactly where it is — when:
 * - the pointer is coarse (touch devices; `matchMedia("(pointer: fine)"`),
 * - the OS prefers reduced motion,
 * - ambient motion is paused via `MotionProvider`,
 * - the `disabled` option is true.
 *
 * Only `transform` is ever written; opacity is untouched. Never used on
 * text the visitor is reading — parallax belongs to decorative layers
 * (backgrounds, orbital fields, planet discs).
 *
 * @param {object} [options]
 * @param {number} [options.depth=12] — max translate in px at the edges.
 * @param {boolean} [options.disabled=false] — force off.
 * @returns {{ ref: React.RefObject }} — attach `ref` to the element.
 */
export function usePointerParallax({ depth = 12, disabled = false } = {}) {
  const ref = useRef(null);
  const { reduced, paused } = useMotion();
  const stateRef = useRef({ reduced, paused, disabled, depth });
  stateRef.current = { reduced, paused, disabled, depth };

  useEffect(() => {
    const element = ref.current;
    if (!element) return undefined;
    if (
      typeof window === "undefined" ||
      !window.matchMedia("(pointer: fine)").matches
    ) {
      return undefined; // touch / coarse pointer: no parallax, ever.
    }

    let rafId = 0;
    let pending = null;

    const apply = () => {
      rafId = 0;
      if (!pending) return;
      const { x, y } = pending;
      pending = null;
      const { reduced: isReduced, paused: isPaused, disabled: isDisabled, depth: d } =
        stateRef.current;
      if (isReduced || isPaused || isDisabled) {
        element.style.transform = "";
        return;
      }
      // Stage B — off-screen guard: never spend frames (or leave a stale
      // offset) on a layer the visitor cannot see. When it scrolls back
      // into view the next pointermove re-applies the offset.
      const rect = element.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight) return;
      element.style.transform = `translate3d(${(x * d).toFixed(2)}px, ${(y * d).toFixed(2)}px, 0)`;
    };

    const onPointerMove = (event) => {
      const rect = element.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) return;
      // Normalised offset from the element centre, -1 … 1 on each axis.
      const x = Math.max(-1, Math.min(1, ((event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2)) || 0));
      const y = Math.max(-1, Math.min(1, ((event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2)) || 0));
      pending = { x, y };
      if (!rafId) rafId = requestAnimationFrame(apply);
    };

    const onPointerLeave = () => {
      pending = null;
      if (rafId) cancelAnimationFrame(rafId);
      rafId = 0;
      // Ease back to centre; the transition is set inline so it applies
      // only to this return trip, not to the rAF-driven movement.
      element.style.transition = "transform 600ms cubic-bezier(0.22, 1, 0.36, 1)";
      element.style.transform = "";
      window.setTimeout(() => {
        element.style.transition = "";
      }, 650);
    };

    const onPointerEnter = () => {
      element.style.transition = "";
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    element.addEventListener("pointerenter", onPointerEnter);
    element.addEventListener("pointerleave", onPointerLeave);
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      element.removeEventListener("pointerenter", onPointerEnter);
      element.removeEventListener("pointerleave", onPointerLeave);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return { ref };
}
