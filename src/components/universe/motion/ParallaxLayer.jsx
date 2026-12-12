"use client";

import { usePointerParallax } from "./usePointerParallax";

/**
 * ParallaxLayer — a decorative layer with layered pointer parallax
 * (Stage B, Premium Cinematic Motion Upgrade).
 *
 * A thin client wrapper around `usePointerParallax`: the hook's rAF
 * transform is written to this wrapper div, never to the animated
 * layer inside it — so a layer that already has its own CSS ambient
 * animation (nebula drift, starfield drift) keeps that animation
 * untouched on its own element, and the parallax composes on top.
 *
 * Depth is per layer (background stars shallow, nebula deeper, orbital
 * field deepest) so the sky has real depth on desktop. Fine-pointer
 * only, paused/reduced-motion aware — all inside the hook.
 *
 * @param {object} props
 * @param {number} [props.depth=8] — max translate in px at the edges.
 * @param {string} [props.className] — positioning on the wrapper div
 *   (e.g. "absolute -inset-3": the 12px bleed means a ±10px parallax
 *   shift never exposes an edge of the layer).
 * @param {React.ReactNode} props.children
 */
export function ParallaxLayer({ depth = 8, className = "", children }) {
  const { ref } = usePointerParallax({ depth });
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
