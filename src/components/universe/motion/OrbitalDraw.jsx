"use client";

import { motion } from "framer-motion";
import { EASE_CINEMATIC } from "@/lib/universe-motion";
import { useMotion } from "./MotionProvider";

/**
 * OrbitalDraw — SVG path draw-in for orbital ellipses and rings
 * (Stage A, Premium Cinematic Motion Upgrade).
 *
 * The orbital ellipses/rings draw themselves in with a `stroke-dashoffset`
 * (framer-motion `pathLength`) animation on the shared cinematic easing,
 * staggered so the field is drawn one ring at a time. With reduced motion
 * the paths simply appear, fully drawn, with no animation — the geometry
 * is identical, only the entrance differs.
 *
 * Usage — wrap orbital SVG shapes in the group and use the provided
 * shape components (or any `motion.*` SVG element with the `drawChild`
 * variant):
 *
 *   <OrbitalDraw viewBox="0 0 1184 680" className="h-full w-full">
 *     <OrbitalEllipse cx={592} cy={340} rx={500} ry={270} dashed />
 *     <OrbitalEllipse cx={592} cy={340} rx={355} ry={190} stroke="#9FCAFE" />
 *     <OrbitalCircle cx={592} cy={340} r={145} stroke="#D8B979" />
 *   </OrbitalDraw>
 *
 * The draw starts when the SVG scrolls into view (`whileInView`, amount
 * 0.12) and plays once. `duration` is per shape (default 1s); the stagger
 * between shapes is 120ms.
 *
 * @param {object} props
 * @param {React.ReactNode} props.children — orbital shapes.
 * @param {string} [props.viewBox="0 0 720 720"]
 * @param {number} [props.duration=1] — seconds per shape.
 * @param {number} [props.delay=0] — start delay in seconds.
 * @param {string} [props.className]
 */

const drawChild = {
  hidden: { pathLength: 0, opacity: 0 },
  show: (custom) => ({
    pathLength: 1,
    opacity: 1,
    transition: {
      pathLength: { duration: custom.duration, ease: EASE_CINEMATIC, delay: custom.delay },
      opacity: { duration: 0.25, delay: custom.delay },
    },
  }),
};

const drawParent = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12 } },
};

export function OrbitalDraw({
  children,
  viewBox = "0 0 720 720",
  duration = 1,
  delay = 0,
  className = "",
}) {
  const { reduced } = useMotion();

  if (reduced) {
    // Static alternative: the full geometry, drawn, no animation.
    return (
      <svg aria-hidden="true" viewBox={viewBox} className={`pointer-events-none ${className}`} focusable="false">
        {children}
      </svg>
    );
  }

  return (
    <motion.svg
      aria-hidden="true"
      viewBox={viewBox}
      className={`pointer-events-none ${className}`}
      focusable="false"
      variants={drawParent}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.12 }}
    >
      {children}
    </motion.svg>
  );
}

/**
 * OrbitalEllipse — one orbital ellipse for use inside <OrbitalDraw>.
 * Outside <OrbitalDraw> it renders as a plain static ellipse. The `custom`
 * prop carries this shape's duration/delay into the draw variant; the
 * parent's stagger handles ordering.
 */
export function OrbitalEllipse({
  cx,
  cy,
  rx,
  ry,
  stroke = "#4D463A",
  strokeOpacity = 0.45,
  strokeWidth = 1,
  dashed = false,
  duration = 1,
  delay = 0,
}) {
  return (
    <motion.ellipse
      cx={cx}
      cy={cy}
      rx={rx}
      ry={ry}
      fill="none"
      stroke={stroke}
      strokeOpacity={strokeOpacity}
      strokeWidth={strokeWidth}
      strokeDasharray={dashed ? "4 6" : undefined}
      variants={drawChild}
      custom={{ duration, delay }}
    />
  );
}

/** OrbitalCircle — one orbital circle for use inside <OrbitalDraw>. */
export function OrbitalCircle({
  cx,
  cy,
  r,
  stroke = "#4D463A",
  strokeOpacity = 0.45,
  strokeWidth = 1,
  dashed = false,
  duration = 1,
  delay = 0,
}) {
  return (
    <motion.circle
      cx={cx}
      cy={cy}
      r={r}
      fill="none"
      stroke={stroke}
      strokeOpacity={strokeOpacity}
      strokeWidth={strokeWidth}
      strokeDasharray={dashed ? "4 6" : undefined}
      variants={drawChild}
      custom={{ duration, delay }}
    />
  );
}
