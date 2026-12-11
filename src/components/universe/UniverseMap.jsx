"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { MOTION, useReducedMotion } from "@/lib/universe-motion";
import OrbitalRings from "./OrbitalRings";
import { DESTINATION_ACCENTS, getUniverseDestinations } from "./destinations";

/**
 * UniverseMap — the Origin's interactive destination selector.
 *
 * Celestial nodes (one per destination) arranged as an orbital field on
 * desktop and a stacked card list on mobile. Each node is a real <button>:
 * hover/focus states, a visible selected state, fully keyboard operable.
 * Selecting a destination plays a short camera-like pan/fade (framer-motion,
 * transform/opacity only, orbital-drift 600ms token) and then navigates to
 * the destination's real route via Next.js navigation. With
 * prefers-reduced-motion the transition is skipped and navigation is
 * immediate. A plain link list (rendered by the homepage below the map)
 * covers visitors who prefer ordinary links — the map is never the only
 * way to travel.
 *
 * Projects (Primary Galaxy) is the strongest destination: first in DOM
 * order, largest node, champagne primary border.
 *
 * Journal appears only when `hasJournal` is true (see src/lib/journal.js).
 * No project imagery is used here: planet discs are CSS gradients, never
 * hotlinked Stitch URLs (the Stitch planet art is placeholder, not real
 * screenshots).
 */

function NodeIcon({ nodeKey, className = "" }) {
  const common = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "1.5",
    className,
    "aria-hidden": true,
  };
  switch (nodeKey) {
    case "projects":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="4" />
          <ellipse cx="12" cy="12" rx="9" ry="3.6" transform="rotate(-24 12 12)" />
        </svg>
      );
    case "skills":
      return (
        <svg {...common}>
          <circle cx="6" cy="7" r="1.4" fill="currentColor" stroke="none" />
          <circle cx="18" cy="6" r="1.4" fill="currentColor" stroke="none" />
          <circle cx="12" cy="13" r="1.4" fill="currentColor" stroke="none" />
          <circle cx="17" cy="18" r="1.4" fill="currentColor" stroke="none" />
          <path d="M7.2 7.8 11 12M13 12.4l3.6 4.4M7.4 7.2l9.2-.8" />
        </svg>
      );
    case "journey":
      return (
        <svg {...common}>
          <path d="M4 19C8 6 12 18 20 5" strokeLinecap="round" />
          <circle cx="4" cy="19" r="1.6" fill="currentColor" stroke="none" />
          <circle cx="20" cy="5" r="1.6" fill="currentColor" stroke="none" />
        </svg>
      );
    case "about":
      return (
        <svg {...common}>
          <circle cx="12" cy="8" r="3.4" />
          <path d="M5 20c1.2-3.4 3.8-5 7-5s5.8 1.6 7 5" strokeLinecap="round" />
        </svg>
      );
    case "contact":
      return (
        <svg {...common}>
          <circle cx="12" cy="14" r="1.6" fill="currentColor" stroke="none" />
          <path d="M8.5 10.5a5 5 0 0 1 7 0M5.8 7.8a9 9 0 0 1 12.4 0" strokeLinecap="round" />
        </svg>
      );
    case "journal":
      return (
        <svg {...common}>
          <path d="M5 19c4-1 9-5 11-11l2-3-4 1C8 8 5 14 5 19Z" strokeLinejoin="round" />
          <path d="M14 6l4 4" strokeLinecap="round" />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="8" />
          <circle cx="12" cy="12" r="2" fill="currentColor" stroke="none" />
        </svg>
      );
  }
}

export default function UniverseMap({ hasJournal = false, projectTitles = [] }) {
  const router = useRouter();
  const reducedMotion = useReducedMotion();
  const [selected, setSelected] = useState(null);
  const timerRef = useRef(null);
  const destinations = getUniverseDestinations({ hasJournal, projectTitles });

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const select = (destination) => {
    if (selected) return; // one course at a time
    setSelected(destination.key);
    if (reducedMotion) {
      router.push(destination.href);
      return;
    }
    timerRef.current = setTimeout(() => {
      router.push(destination.href);
    }, 450);
  };

  const selectedDestination = destinations.find((d) => d.key === selected);

  return (
    <section aria-label="Universe map" id="destinations" className="scroll-mt-24">
      <motion.div
        animate={
          selected && !reducedMotion
            ? { opacity: 0.35, scale: 1.03, y: -8 }
            : { opacity: 1, scale: 1, y: 0 }
        }
        transition={{ duration: MOTION.orbitalDrift.duration, ease: MOTION.orbitalDrift.ease }}
        className="relative"
      >
        <div className="relative flex flex-col gap-3 lg:h-[560px] lg:block">
          {/* Orbital rings behind the nodes (desktop field only). */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 hidden lg:flex lg:items-center lg:justify-center">
            <OrbitalRings className="h-[520px] w-[520px] opacity-70" rings={3} />
            <span className="absolute font-label text-label-md text-universe-on-surface-variant">
              Select a destination
            </span>
          </div>

          <span className="font-label text-label-md text-universe-outline lg:hidden">
            Celestial Destinations
          </span>

          {destinations.map((destination) => {
            const accent = DESTINATION_ACCENTS[destination.accent];
            const isSelected = selected === destination.key;
            return (
              <button
                key={destination.key}
                type="button"
                onClick={() => select(destination)}
                disabled={selected !== null && !isSelected}
                aria-pressed={isSelected}
                aria-describedby={isSelected ? "universe-map-status" : undefined}
                className={`group relative z-10 flex w-full items-center gap-4 rounded-xl border bg-universe-surface-container-low/95 p-4 text-left transition-colors duration-state-change ease-state-change focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-universe-primary lg:w-auto ${
                  destination.featured
                    ? "border-universe-primary/50 lg:p-5"
                    : "border-universe-outline-variant"
                } ${accent.border} ${
                  isSelected ? "border-universe-primary bg-universe-surface-container-high" : ""
                } ${destination.position}`}
              >
                {/* Planet disc — CSS gradient orb, not a Stitch image. */}
                <span
                  aria-hidden="true"
                  className={`flex shrink-0 items-center justify-center rounded-full border bg-gradient-to-br ${accent.orb} ${
                    destination.featured ? "h-14 w-14" : "h-12 w-12"
                  }`}
                >
                  <NodeIcon
                    nodeKey={destination.key}
                    className="h-6 w-6 text-universe-surface-container-lowest"
                  />
                </span>
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className={`font-label text-label-sm ${accent.eyebrow}`}>
                    {destination.index} · {destination.eyebrow}
                  </span>
                  <span className="font-headline text-title-lg text-universe-on-surface transition-colors duration-state-change ease-state-change group-hover:text-universe-primary">
                    {destination.title}
                  </span>
                  <span className="font-body text-body-sm text-universe-on-surface-variant">
                    {destination.caption}
                  </span>
                </span>
                <span
                  aria-hidden="true"
                  className={`shrink-0 font-body text-title-lg transition-transform duration-state-change ease-state-change ${
                    isSelected
                      ? "text-universe-primary"
                      : "text-universe-on-surface-variant group-hover:translate-x-1 group-hover:text-universe-primary"
                  }`}
                >
                  →
                </span>
              </button>
            );
          })}
        </div>
      </motion.div>

      <p
        id="universe-map-status"
        role="status"
        aria-live="polite"
        className="mt-4 min-h-5 text-center font-label text-label-md text-universe-primary"
      >
        {selectedDestination
          ? `Charting a course to ${selectedDestination.title}…`
          : ""}
      </p>
    </section>
  );
}
