"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { EASE_CINEMATIC, MOTION } from "@/lib/universe-motion";
import { useMotion } from "./MotionProvider";

/**
 * MaskedReveal — a masked line/word reveal for headings and the owner's
 * name (Stage A, Premium Cinematic Motion Upgrade).
 *
 * The V2-B proven pattern, adapted to framer-motion: each line sits in an
 * `overflow-hidden` mask and rises from `translateY(125%) rotate(1.2deg)`
 * to its resting place over ~1s on the shared cinematic easing
 * (`cubic-bezier(0.22, 1, 0.36, 1)`), staggered 80ms per line (or the
 * `delay` prop). The reveal starts when the element scrolls into view
 * (IntersectionObserver via framer-motion `whileInView`, amount 0.12 —
 * the V2-B threshold) and plays once.
 *
 * Stage B fix — the observer MUST sit on the mask wrapper, not on the
 * moving child: the child starts at translateY(125%) inside an
 * overflow-hidden mask, so an observer on the child itself measures zero
 * intersection (the mask clips it out) and the reveal never fires. The
 * wrapper's box is the visible line box, so it intersects normally, and
 * the rise is driven by variant propagation to the child. (Found by
 * Stage B browser verification: the owner's name stayed invisible on
 * the Origin while the reduced-motion static path rendered fine.)
 *
 * Safety net (from V2-B, kept deliberately): a 3200ms timer forces the
 * content visible even if the observer or the animation never fires, so
 * content never depends on an animation completing. With reduced motion
 * (OS setting or the visitor's pause choice) the mask is skipped entirely
 * and the text renders statically from the first paint — server and first
 * client render are identical, so there is no hydration mismatch.
 *
 * @param {object} props
 * @param {React.ReactNode} [props.children] — a single line, or one
 *   element per line when `lines` is not given.
 * @param {React.ReactNode[]} [props.lines] — one entry per masked line;
 *   each line gets its own mask and an extra 80ms stagger.
 * @param {number} [props.delay=0] — start delay in seconds.
 * @param {number} [props.duration] — seconds; default the ~1s entrance token.
 * @param {string} [props.className] — classes on the outer wrapper.
 * @param {string} [props.lineClassName] — classes on each masked line.
 */
export function MaskedReveal({
  children,
  lines,
  delay = 0,
  duration = MOTION.entrance.duration,
  className = "",
  lineClassName = "",
}) {
  const { reduced } = useMotion();
  const [forceVisible, setForceVisible] = useState(false);
  // Reduced motion only: the pause control freezes *ambient* motion
  // (stars, nebula, drift) — entrance reveals are one-shot state changes,
  // not ambient loops, so they are unaffected by it.
  const isStatic = reduced || forceVisible;

  // Safety net: content must never wait on an animation. After 3200ms
  // (V2-B's net) the mask is dropped unconditionally.
  useEffect(() => {
    const timer = window.setTimeout(() => setForceVisible(true), 3200);
    return () => window.clearTimeout(timer);
  }, []);

  const items = Array.isArray(lines) ? lines : [children];

  if (isStatic) {
    return (
      <span className={className}>
        {items.map((item, i) => (
          <span key={i} className={`block ${lineClassName}`}>
            {item}
          </span>
        ))}
      </span>
    );
  }

  return (
    <span className={className}>
      {items.map((item, i) => (
        <motion.span
          key={i}
          className={`block overflow-hidden ${lineClassName}`}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.12 }}
          variants={{ hidden: {}, show: {} }}
        >
          <motion.span
            className="block will-change-transform"
            variants={{
              hidden: { y: "125%", rotate: 1.2, opacity: 0 },
              show: {
                y: "0%",
                rotate: 0,
                opacity: 1,
                transition: {
                  duration,
                  ease: EASE_CINEMATIC,
                  delay: delay + i * 0.08,
                },
              },
            }}
          >
            {item}
          </motion.span>
        </motion.span>
      ))}
    </span>
  );
}
