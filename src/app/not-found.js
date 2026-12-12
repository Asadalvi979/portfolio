"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { CelestialBackground, UniverseButton } from "@/components/universe";

/**
 * Global 404 — Digital Universe tokens.
 *
 * Previously the legacy light/blue palette (bg-light-50, bright-blue
 * accent button), which broke the celestial luxury palette on every
 * mistyped URL and on missing project worlds (/projects/[id] calls
 * notFound() for unknown ids, e.g. Green Mart locally). Same structure
 * and copy, universe surfaces + champagne primary action.
 */
export default function NotFound() {
  const reducedMotion = useReducedMotion();
  // Stage 7: the 404 entrance respects reduced motion — static when
  // preferred, never hiding content behind an animation.
  const fadeUp = (delay = 0) => ({
    initial: reducedMotion ? false : { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.32, ease: [0.2, 0, 0, 1], delay: reducedMotion ? 0 : delay },
  });

  return (
    <CelestialBackground
      variant="section"
      className="bg-universe-surface-container-lowest"
    >
      <div className="flex min-h-[70vh] items-center justify-center px-4 py-16">
        <div className="max-w-md text-center">
          <motion.div {...fadeUp(0)} className="mb-8">
            <h1 className="font-display text-display-lg text-universe-primary">
              404
            </h1>
            <p className="mt-4 font-headline text-headline-lg text-universe-on-surface">
              Page Not Found
            </p>
            <p className="mt-2 font-body text-body-md text-universe-on-surface-variant">
              The page you are looking for does not exist or has been moved.
            </p>
          </motion.div>
          <motion.div
            {...fadeUp(0.12)}
            className="flex flex-col items-center justify-center gap-4 sm:flex-row"
          >
            <UniverseButton href="/">Go Home</UniverseButton>
            <UniverseButton variant="secondary" href="/projects">
              View Projects
            </UniverseButton>
          </motion.div>
        </div>
      </div>
    </CelestialBackground>
  );
}
