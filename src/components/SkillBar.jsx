"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useInView } from "framer-motion";
import { useRef } from "react";

export default function SkillBar({ name, level, delay = 0 }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });
  // Stage 7: the bar renders at its final width instantly under reduced
  // motion (no width animation — width is a layout property, never
  // animated for reduced-motion visitors).
  const reducedMotion = useReducedMotion();
  const shown = reducedMotion || isInView;

  return (
    <div ref={ref} className="space-y-2">
      <div className="flex justify-between items-center">
        <span className="text-sm font-medium text-text-dark dark:text-text">{name}</span>
        <motion.span
          className="text-sm font-mono text-accent"
          initial={{ opacity: reducedMotion ? 1 : 0 }}
          animate={shown ? { opacity: 1 } : { opacity: 0 }}
          transition={{ delay: reducedMotion ? 0 : delay + 0.5 }}
        >
          {level}%
        </motion.span>
      </div>
      <div className="h-2 rounded-full bg-light-200 dark:bg-dark-200 overflow-hidden">
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-accent to-accent-light"
          initial={{ width: reducedMotion ? `${level}%` : 0 }}
          animate={shown ? { width: `${level}%` } : { width: 0 }}
          transition={{
            // Stage 7: inside the motion budget (600ms orbital drift);
            // the old 1.5s fill was outside the token range.
            duration: 0.6,
            delay: reducedMotion ? 0 : delay,
            ease: [0.22, 1, 0.36, 1],
          }}
        />
      </div>
    </div>
  );
}
