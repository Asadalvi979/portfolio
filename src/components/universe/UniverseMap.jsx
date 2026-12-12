"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { MOTION, useReducedMotion } from "@/lib/universe-motion";
import { DESTINATION_ACCENTS, getUniverseDestinations } from "./destinations";
import {
  OrbitalCircle,
  OrbitalDraw,
  OrbitalEllipse,
  usePointerParallax,
} from "./motion";

/**
 * UniverseMap — the Origin's unified orbital field.
 *
 * Fidelity round 2: the Origin is ONE composition, per the Stitch Origin
 * screen. A single wide orbital field (1184×680, three ellipses exactly
 * as Stitch draws them — dashed gold outer, blue middle, gold inner)
 * surrounds the central identity card, which is rendered as this
 * component's `children` and centered INSIDE the field on desktop. The
 * four destination cards sit at the field corners; Contact is a
 * bottom-center pill, not a card. On mobile the same children stack in
 * Stitch order: hero card first, then the "Celestial Destinations" list.
 *
 * Atmospheric depth is CSS/SVG only: layered radial-gradient nebula
 * glows behind the field, a soft gold halo behind the hero, and small
 * star dots riding the orbital ellipses. No binary assets, no hotlinked
 * Stitch URLs (the Stitch planet art is login-gated placeholder imagery).
 *
 * Each node is a real <button>: hover/focus states, a visible selected
 * state, fully keyboard operable. Selecting a destination marks it
 * selected (border + orb scale + status text, the 300–450ms selection
 * token) and navigates to the destination's real route via Next.js
 * navigation IMMEDIATELY — Stage B removed the old 450ms artificial
 * pre-navigation timer. The camera-like travel feel is the field's
 * pan/fade during the route fetch plus the destination page's
 * TravelTransition arrival in LayoutContent; nothing ever delays the
 * navigation itself, with or without reduced motion.
 *
 * Projects (Primary Galaxy) is the strongest destination: first in DOM
 * order, largest node, champagne primary border, and a soft gold glow.
 *
 * Journal appears only when `hasJournal` is true (see src/lib/journal.js).
 * No project imagery is used here: planet discs are CSS gradients, never
 * hotlinked Stitch URLs.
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

/**
 * OrbitalField — the Stitch ellipse set, drawn to the same 1184×680
 * viewBox: dashed gold outer ellipse (rx 500 / ry 270), blue middle
 * ellipse (rx 355 / ry 190), gold inner circle (r 145). Small star dots
 * ride the ellipses so the field reads as a sky, not empty geometry.
 * Pure SVG, decorative.
 *
 * Stage B: the three rings draw themselves in with OrbitalDraw (1s per
 * ring on the cinematic easing, 120ms stagger, starting 50ms in) as
 * part of the ~1s Origin entrance. The star dots are plain children,
 * so they are present from the first frame; the two dots on the inner
 * gold circle keep riding their orbit (120s rotation, transform-only).
 * Reduced motion renders the full geometry statically, drawn.
 */
function OrbitalField({ className = "" }) {
  return (
    <OrbitalDraw
      viewBox="0 0 1184 680"
      duration={1}
      delay={0.05}
      className={`h-full w-full ${className}`}
    >
      <OrbitalEllipse
        cx={592}
        cy={340}
        rx={500}
        ry={270}
        stroke="#4D463A"
        strokeOpacity={0.45}
        strokeWidth={1}
        dashed
      />
      <OrbitalEllipse
        cx={592}
        cy={340}
        rx={355}
        ry={190}
        stroke="#9FCAFE"
        strokeOpacity={0.22}
        strokeWidth={1}
      />
      <OrbitalCircle
        cx={592}
        cy={340}
        r={145}
        stroke="#D8B979"
        strokeOpacity={0.25}
        strokeWidth={1}
      />
      {/* Star dots on the orbits (deterministic positions). The two dots
          on the inner gold circle ride their orbit: the group rotates
          once every 120s (transform-only `.animate-orbit-slow`, removed
          under reduced motion) so the field has gentle orbital motion
          while the ellipses themselves stay fixed. */}
      <circle cx="592" cy="70" r="2.5" fill="#F5D592" />
      <circle cx="1014" cy="212" r="2" fill="#9FCAFE" />
      <circle cx="170" cy="468" r="2" fill="#CED7FF" />
      <circle cx="318" cy="203" r="2" fill="#F5D592" />
      <circle cx="866" cy="477" r="2" fill="#9FCAFE" />
      <circle cx="592" cy="195" r="1.8" fill="#D8B979" />
      <g className="animate-orbit-slow">
        <circle cx="740" cy="340" r="1.8" fill="#CED7FF" />
        <circle cx="444" cy="340" r="1.8" fill="#F5D592" />
      </g>
    </OrbitalDraw>
  );
}

export default function UniverseMap({ hasJournal = false, projectTitles = [], children }) {
  const router = useRouter();
  const reducedMotion = useReducedMotion();
  const [selected, setSelected] = useState(null);
  const destinations = getUniverseDestinations({ hasJournal, projectTitles });
  // Stage B — layered pointer parallax on the decorative field (desktop,
  // fine-pointer only): the orbital ellipses sit deepest (14px) and the
  // atmospheric glows shallower (8px), so the field has real depth
  // against the sky layers behind it (stars 6, nebula 10). The hero card
  // and destination buttons are interactive — never parallaxed.
  const { ref: fieldParallaxRef } = usePointerParallax({ depth: 14 });
  const { ref: glowParallaxRef } = usePointerParallax({ depth: 8 });

  /**
   * Stage B — no-delay travel. The old 450ms artificial timer before
   * `router.push` is gone: selecting a destination sets the selected
   * state (card border + orb scale + "Charting a course…" status, the
   * 300–450ms selection token) and navigates IMMEDIATELY in the same
   * handler. The travel feel now comes from the shell: the field's
   * camera-like pan/fade plays during the route fetch, and the
   * destination page arrives through TravelTransition in LayoutContent
   * (650ms destination token, scale 1.04 → 1). Reduced motion navigates
   * identically — there is no animation left to gate. The old "one
   * course at a time" lockout is gone with the timer: a second click
   * simply navigates again (same route, harmless), and no button is
   * ever disabled — if a navigation ever fails, the visitor can still
   * pick any destination instead of being stranded.
   */
  const select = (destination) => {
    setSelected(destination.key);
    router.push(destination.href);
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
        {/*
          Desktop: one 680px orbital field; the hero child is flex-centered
          inside it, the destination cards are absolutely positioned at the
          corners, Contact is a bottom-center pill. Mobile: the same
          children stack — hero first, then the destination list.
        */}
        <div className="relative flex flex-col gap-3 lg:h-[680px] lg:items-center lg:justify-center">
          {/* Atmospheric depth — CSS radial glows only, behind the field.
              Layered pointer parallax (depth 8); the -inset-3 bleed means
              the shift never exposes an edge. */}
          <div
            ref={glowParallaxRef}
            aria-hidden="true"
            className="pointer-events-none absolute -inset-3 hidden lg:block"
          >
            <div
              className="absolute left-[8%] top-[6%] h-[300px] w-[380px] rounded-full"
              style={{
                background:
                  "radial-gradient(ellipse closest-side, rgba(159, 202, 254, 0.10), transparent 70%)",
              }}
            />
            <div
              className="absolute bottom-[4%] right-[6%] h-[280px] w-[360px] rounded-full"
              style={{
                background:
                  "radial-gradient(ellipse closest-side, rgba(245, 213, 146, 0.09), transparent 70%)",
              }}
            />
            {/* Soft halo behind the central hero card. */}
            <div
              className="absolute left-1/2 top-1/2 h-[420px] w-[640px] -translate-x-1/2 -translate-y-1/2 rounded-full"
              style={{
                background:
                  "radial-gradient(ellipse closest-side, rgba(245, 213, 146, 0.08), transparent 70%)",
              }}
            />
          </div>

          {/* Orbital ellipses (desktop field only), deepest parallax layer. */}
          <div
            ref={fieldParallaxRef}
            aria-hidden="true"
            className="pointer-events-none absolute -inset-3 hidden lg:block"
          >
            <OrbitalField className="h-full w-full" />
          </div>

          {/* Central identity — the hero card, centered inside the field. */}
          {children}

          <span className="font-label text-label-md text-universe-outline lg:hidden">
            Celestial Destinations
          </span>

          {destinations.map((destination, index) => {
            const accent = DESTINATION_ACCENTS[destination.accent];
            const isSelected = selected === destination.key;
            const isPill = destination.pill === true;
            // Stage B — coordinated entrance sequence (CSS, so reduced
            // motion collapses it to instant with no hydration risk):
            // cards rise + fade in 600ms, staggered 80ms apart, with
            // Project Galaxy arriving LAST (550ms) and illuminating.
            // The delay is inline so each card carries its own slot;
            // opacity never blocks clicks, so every card is usable from
            // frame one. Centered destinations (pill / Journal) use the
            // centered keyframe that carries their -50% X.
            const isCentered = destination.position.includes("-translate-x-1/2");
            const entranceDelay =
              destination.key === "projects" ? 0.55 : 0.15 + index * 0.08;
            // Gentle planetary rotation (30–90s ambient token): the orb's
            // gradient turns almost imperceptibly; the icon stays still.
            const spinDuration = destination.featured
              ? 45
              : 60 + (index % 3) * 10;
            return (
              <button
                key={destination.key}
                type="button"
                onClick={() => select(destination)}
                aria-pressed={isSelected}
                aria-describedby={isSelected ? "universe-map-status" : undefined}
                style={{ animationDelay: `${entranceDelay}s` }}
                className={`group relative z-10 flex w-full items-center gap-4 rounded-xl border bg-universe-surface-container-low/95 p-4 text-left transition-colors duration-state-change ease-state-change focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-universe-primary lg:w-auto ${
                  isCentered
                    ? "animate-destination-enter-centered"
                    : "animate-destination-enter"
                } ${
                  destination.featured
                    ? "border-universe-primary/50 lg:p-5 lg:shadow-[0_0_36px_rgba(245,213,146,0.10)]"
                    : "border-universe-outline-variant"
                } ${accent.border} ${
                  isSelected ? "border-universe-primary bg-universe-surface-container-high" : ""
                } ${destination.position} ${
                  isPill ? "lg:gap-2 lg:rounded-full lg:px-5 lg:py-2.5" : ""
                }`}
              >
                {/* Project Galaxy illumination — a soft gold wash inside
                    the featured card, fading in as the card arrives
                    last in the sequence (550ms delay, opacity only). */}
                {destination.featured ? (
                  <span
                    aria-hidden="true"
                    className="animate-galaxy-illuminate pointer-events-none absolute inset-0 rounded-xl"
                    style={{
                      animationDelay: "0.55s",
                      background:
                        "radial-gradient(ellipse closest-side, rgba(245, 213, 146, 0.16), transparent 70%)",
                    }}
                  />
                ) : null}
                {/* Planet disc — CSS gradient orb, not a Stitch image.
                    The gradient layer turns slowly (ambient spin) while
                    the icon stays fixed; the disc lifts slightly on
                    hover and grows when selected, so selection feedback
                    is visible on the planet itself, not just the card
                    border (150ms state-change token). */}
                <span
                  aria-hidden="true"
                  className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-full border transition-transform duration-state-change ease-state-change ${
                    destination.featured ? "h-14 w-14" : "h-12 w-12"
                  } ${isSelected ? "scale-110" : "group-hover:scale-105"} ${isPill ? "lg:hidden" : ""}`}
                >
                  <span
                    aria-hidden="true"
                    className={`animate-ambient-spin absolute inset-0 bg-gradient-to-br ${accent.orb}`}
                    style={{ "--ambient-spin-duration": `${spinDuration}s` }}
                  />
                  <NodeIcon
                    nodeKey={destination.key}
                    className="relative h-6 w-6 text-universe-surface-container-lowest"
                  />
                </span>
                <span
                  className={`flex min-w-0 flex-1 flex-col gap-0.5 ${isPill ? "lg:hidden" : ""}`}
                >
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
                  } ${isPill ? "lg:hidden" : ""}`}
                >
                  →
                </span>
                {/* Contact pill label — desktop only; mobile keeps the card. */}
                {isPill ? (
                  <span className="hidden items-center gap-2 lg:inline-flex">
                    <NodeIcon
                      nodeKey={destination.key}
                      className="h-5 w-5 text-universe-primary"
                    />
                    <span className="font-label text-label-md text-universe-on-surface transition-colors duration-state-change ease-state-change group-hover:text-universe-primary">
                      {destination.index} · {destination.title} / Send Signal
                    </span>
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      </motion.div>

      <p
        id="universe-map-status"
        role="status"
        aria-live="polite"
        className="mt-3 min-h-5 text-center font-label text-label-md text-universe-primary"
      >
        {selectedDestination
          ? `Charting a course to ${selectedDestination.title}…`
          : ""}
      </p>
    </section>
  );
}
