"use client";

import { AnimatePresence, motion } from "framer-motion";
import { EASE_CINEMATIC, MOTION } from "@/lib/universe-motion";
import { useMotion } from "./MotionProvider";

/**
 * TravelTransition — the reusable destination-transition wrapper
 * (Stage A, Premium Cinematic Motion Upgrade).
 *
 * The camera-like travel feel for moving between destinations: the incoming
 * content arrives from slightly farther away — a whisper of scale (1.04 →
 * 1) plus a 12px rise and a fade — over the 500–800ms destination token
 * (default 650ms) on the shared cinematic easing. When a `destination`
 * label is given, the incoming content also carries a brief champagne
 * highlight: the label fades in above the content and out again, so the
 * visitor always knows which world they just entered. The highlight is
 * `aria-hidden` and purely visual; the real destination is announced by
 * the page heading itself.
 *
 * VISUAL ONLY, by design:
 * - Real Next.js navigation is untouched. There is no router interception,
 *   no `setTimeout` before navigation, no artificial delay of any kind —
 *   the existing `UniverseMap` 450ms pre-navigation timer is NOT repeated
 *   here, and later stages should replace it with this wrapper instead.
 * - No long full-screen overlays: the wrapper animates the content itself,
 *   and content is interactive from the first frame (the animation only
 *   affects opacity/transform).
 * - Back navigation and direct URL access are unaffected: the wrapper is
 *   enter-only for page content (exit applies only when the parent keeps
 *   the wrapper mounted across a `travelKey` change, e.g. tab swaps inside
 *   a page — the outgoing content fades in 300ms, never blocking the
 *   incoming one thanks to `mode="popLayout"`).
 * - With reduced motion the wrapper renders its children statically with
 *   no animation at all — and, critically, through the SAME element
 *   type: the reduced branch is `initial={false}` on the same motion.div,
 *   never a plain div. Stage B fix: the old early return (`if (reduced)
 *   return <div>`) swapped element types when the provider's `reduced`
 *   flag flipped post-hydration, which unmounted and remounted the
 *   ENTIRE page underneath it — restarting every CSS entrance animation
 *   and resetting any page state. (Found by Stage B browser verification:
 *   the reduced-motion Origin measured opacity 0 on every card right
 *   after hydration, while the same page measured opacity 1 a moment
 *   earlier.) The label is likewise suppressed when reduced, so no
 *   decorative fade ever plays for a reduced-motion visitor.
 *
 * @param {object} props
 * @param {React.ReactNode} props.children
 * @param {string} [props.travelKey] — when this changes, the old content
 *   exits and the new content enters (keyed swap). Omit for a plain
 *   mount-enter wrapper.
 * @param {string} [props.destination] — label shown in the brief
 *   selected-destination highlight (e.g. "Project Galaxy").
 * @param {"in" | "out"} [props.direction="in"] — camera direction.
 *   "in" (default): travelling TO a destination — the content arrives
 *   from slightly closer (scale 1.04 → 1), the camera pushing forward
 *   into the new world. "out": returning to the Origin — the content
 *   arrives from slightly farther away (scale 0.97 → 1), the camera
 *   pulling back out to the whole universe. Stage B shell wiring passes
 *   "out" for pathname "/" and "in" everywhere else.
 * @param {number} [props.duration] — seconds; default the 650ms token.
 * @param {string} [props.className]
 */
export function TravelTransition({
  children,
  travelKey,
  destination,
  direction = "in",
  duration = MOTION.destination.duration,
  className = "",
}) {
  const { reduced } = useMotion();
  const isOut = direction === "out";

  return (
    <AnimatePresence mode="popLayout">
      <motion.div
        key={travelKey ?? "travel"}
        className={className}
        initial={
          reduced
            ? false
            : isOut
              ? { opacity: 0, scale: 0.97, y: -8 }
              : { opacity: 0, scale: 1.04, y: 12 }
        }
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={
          reduced
            ? undefined
            : isOut
              ? { opacity: 0, scale: 1.02, y: 6 }
              : { opacity: 0, scale: 0.99, y: -6 }
        }
        transition={{ duration, ease: EASE_CINEMATIC }}
      >
        {destination && !reduced ? (
          <motion.p
            aria-hidden="true"
            className="pointer-events-none mb-4 text-center font-label text-label-md uppercase tracking-widest text-universe-primary"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 1, 0] }}
            transition={{ duration: Math.min(duration + 0.9, 1.6), times: [0, 0.25, 0.75, 1] }}
          >
            {destination}
          </motion.p>
        ) : null}
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
