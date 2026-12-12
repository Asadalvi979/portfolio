"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { EASE_CINEMATIC, MOTION } from "@/lib/universe-motion";
import { useMotion } from "./MotionProvider";

/**
 * ImageReveal — a masked screenshot/image reveal (Stage A, Premium
 * Cinematic Motion Upgrade).
 *
 * The V2-B image-reveal pattern, retimed to the 450–700ms screenshot token
 * (default 600ms): the frame unmasks with `clip-path: inset(0 0 100% 0)` →
 * `inset(0 0 0% 0)` while the image inside de-zooms from `scale(1.14)` →
 * 1 over a slightly longer 900ms, so the picture settles instead of
 * snapping. Transform/clip-path only; layout never shifts.
 *
 * The reveal starts when the frame scrolls into view and plays once.
 * The viewport uses `margin: "-80px"` — the same trigger the proven
 * <Reveal> wrapper uses. (An earlier `amount: 0.12` threshold never
 * fired on mount for elements already in view in this app — verified
 * live in Stage C: previews stayed masked until the 3200ms safety net.
 * Do not switch this back to `amount` without re-verifying in the
 * browser.)
 *
 * Safety net: after 3200ms the final state is forced through `animate`
 * on the SAME motion elements — never by swapping the wrapper for a
 * plain div. A swap would unmount/remount the whole subtree and detach
 * nodes other components hold references to (found live in Stage C:
 * the lightbox's opener button was detached by the net firing mid-
 * dialog, so Escape closed the dialog but focus never returned).
 * With reduced motion the image renders statically, fully visible,
 * from the first paint (plain div from the first render — no swap, no
 * hazard).
 *
 * @param {object} props
 * @param {React.ReactNode} props.children — the image / preview element.
 * @param {number} [props.delay=0] — start delay in seconds.
 * @param {number} [props.duration] — mask duration in seconds; default
 *   the 600ms screenshot-reveal token.
 * @param {string} [props.className] — classes on the masked frame.
 * @param {boolean} [props.playOnMount=false] — when true, the reveal
 *   plays on mount (`animate`) instead of waiting for scroll into view.
 *   Use it for visuals that remount per selection or arrive already in
 *   view (Galaxy preview, mobile featured card, Project World cover):
 *   `whileInView` is unreliable for elements already in view at mount
 *   on mobile — verified live in Stage C, it only fires on scroll-entry
 *   there, so a remounting panel would sit masked until the safety net.
 *   Below-fold cards (Visual Gallery, mobile All Worlds) keep the
 *   default scroll-triggered behaviour, which fires reliably on
 *   scroll-entry on both desktop and mobile.
 */
export function ImageReveal({
  children,
  delay = 0,
  duration = MOTION.screenshotReveal.duration,
  className = "",
  playOnMount = false,
}) {
  const { reduced } = useMotion();
  const [forceVisible, setForceVisible] = useState(false);

  // Safety net: a screenshot must never stay masked if the animation
  // never runs (observer unsupported, animation interrupted, tab hidden
  // mid-reveal). After 3200ms the final state is forced (see the
  // `animate` props below) — the element type never changes, so no
  // subtree ever remounts.
  useEffect(() => {
    const timer = window.setTimeout(() => setForceVisible(true), 3200);
    return () => window.clearTimeout(timer);
  }, []);

  if (reduced) {
    return <div className={className}>{children}</div>;
  }

  // Mount-driven reveal: plays as soon as the frame mounts — for
  // remounting panels (Galaxy preview, featured card, world cover).
  // `animate` always runs on mount, so no observer and no safety net
  // are needed on this path.
  if (playOnMount) {
    return (
      <motion.div
        className={`overflow-hidden ${className}`}
        initial={{ clipPath: "inset(0 0 100% 0)" }}
        animate={{ clipPath: "inset(0 0 0% 0)" }}
        transition={{ duration, ease: EASE_CINEMATIC, delay }}
      >
        <motion.div
          className="h-full w-full will-change-transform"
          initial={{ scale: 1.14 }}
          animate={{ scale: 1 }}
          transition={{ duration: duration * 1.5, ease: EASE_CINEMATIC, delay }}
        >
          {children}
        </motion.div>
      </motion.div>
    );
  }

  return (
    <motion.div
      className={`overflow-hidden ${className}`}
      initial={{ clipPath: "inset(0 0 100% 0)" }}
      whileInView={{ clipPath: "inset(0 0 0% 0)" }}
      animate={forceVisible ? { clipPath: "inset(0 0 0% 0)" } : undefined}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration, ease: EASE_CINEMATIC, delay }}
    >
      <motion.div
        className="h-full w-full will-change-transform"
        initial={{ scale: 1.14 }}
        whileInView={{ scale: 1 }}
        animate={forceVisible ? { scale: 1 } : undefined}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: duration * 1.5, ease: EASE_CINEMATIC, delay }}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}
