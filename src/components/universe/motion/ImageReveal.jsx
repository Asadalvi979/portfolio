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
 * The reveal starts when the frame scrolls into view (amount 0.12) and
 * plays once. The same 3200ms safety net as MaskedReveal forces the image
 * visible if the observer or animation never fires — a screenshot must
 * never stay hidden behind an animation. With reduced motion the image
 * renders statically, fully visible, from the first paint.
 *
 * @param {object} props
 * @param {React.ReactNode} props.children — the image / preview element.
 * @param {number} [props.delay=0] — start delay in seconds.
 * @param {number} [props.duration] — mask duration in seconds; default
 *   the 600ms screenshot-reveal token.
 * @param {string} [props.className] — classes on the masked frame.
 */
export function ImageReveal({
  children,
  delay = 0,
  duration = MOTION.screenshotReveal.duration,
  className = "",
}) {
  const { reduced } = useMotion();
  const [forceVisible, setForceVisible] = useState(false);

  // Safety net: a screenshot must never stay masked if the animation
  // never runs (observer unsupported, animation interrupted, tab hidden
  // mid-reveal). After 3200ms the mask is dropped unconditionally.
  useEffect(() => {
    const timer = window.setTimeout(() => setForceVisible(true), 3200);
    return () => window.clearTimeout(timer);
  }, []);

  if (reduced || forceVisible) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={`overflow-hidden ${className}`}
      initial={{ clipPath: "inset(0 0 100% 0)" }}
      whileInView={{ clipPath: "inset(0 0 0% 0)" }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration, ease: EASE_CINEMATIC, delay }}
    >
      <motion.div
        className="h-full w-full will-change-transform"
        initial={{ scale: 1.14 }}
        whileInView={{ scale: 1 }}
        viewport={{ once: true, amount: 0.12 }}
        transition={{ duration: duration * 1.5, ease: EASE_CINEMATIC, delay }}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}
