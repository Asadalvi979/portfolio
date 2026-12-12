"use client";

import { useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  CelestialBackground,
  SectionHeading,
  Chip,
  EmptyState,
} from "@/components/universe";
import { DESTINATION_VARIANTS, MOTION, Reveal, useReducedMotion } from "@/lib/universe-motion";
import { starPosition } from "@/lib/skill-constellation";

/**
 * Skill Constellation — interactive star chart (Stage 4).
 *
 * Data contract (see src/lib/skill-constellation.js): `categories` are a
 * presentation-only grouping of the owner's stored skill NAMES. The stored
 * `level` values never reach this component. A category description renders
 * ONLY when a stored record carries one (none do today). Related projects
 * are derived by shared technology strings; when none match, the
 * "Applied In" block is omitted entirely.
 *
 * Accessibility: the chart stars are real <button>s (44px targets) and the
 * category chips below are real buttons too; arrow keys move between
 * constellations. The stars and chips carry full aria-labels, so the chart
 * needs no separate plain list — Stitch has none either, and the extra
 * "All Technologies" text grid was removed in the fidelity round.
 */

function chartLines(count) {
  // Consecutive chain, plus the Stitch-style cross-link 0 -> 2.
  const pairs = [];
  for (let i = 0; i + 1 < count; i += 1) pairs.push([i, i + 1]);
  if (count > 2) pairs.push([0, 2]);
  if (count > 4) pairs.push([1, 4]);
  return pairs;
}

export default function SkillsClient({ categories, relatedByCategory }) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const starRefs = useRef([]);
  const reducedMotion = useReducedMotion();

  if (!Array.isArray(categories) || categories.length === 0) {
    return (
      <CelestialBackground variant="section" className="bg-universe-surface-container-lowest">
        <div className="universe-container flex min-h-[60vh] flex-col gap-8 py-12 md:py-16">
          <SectionHeading
            eyebrow="Destination 02 · Skill Constellation"
            title="Connected Craft & Engineering"
            level="h1"
            description="Select a star cluster to illuminate the technologies and engineering tools Asadullah uses to build full-stack applications."
          />
          <EmptyState
            title="No skills published yet"
            description="Skills appear here once they are added via the dashboard."
          />
        </div>
      </CelestialBackground>
    );
  }

  const selected = categories[selectedIndex] ?? categories[0];
  const related = relatedByCategory?.[selected.id] ?? [];
  const count = categories.length;

  const focusConstellation = (index) => {
    const next = (index + count) % count;
    setSelectedIndex(next);
    starRefs.current[next]?.focus();
  };

  const onStarKeyDown = (event) => {
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      focusConstellation(selectedIndex + 1);
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      focusConstellation(selectedIndex - 1);
    }
  };

  const panelMotion = reducedMotion
    ? {}
    : {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        transition: {
          duration: MOTION.orbitalDrift.duration,
          ease: MOTION.orbitalDrift.ease,
        },
      };

  return (
    <CelestialBackground variant="section" className="bg-universe-surface-container-lowest">
      <div className="universe-container flex flex-col gap-12 py-12 md:py-16 xl:py-20">
        {/*
          Constellation entrance — star-by-star ignition (Stage 7): the
          chart lines draw in first, then each star ignites in turn
          (scale 0.6 -> 1, 320ms, 80ms apart). The detail panel keeps
          its orbital-drift fade on selection change. Reduced motion:
          stars and lines render in their final state instantly.
        */}
        <Reveal variant="fade">
          <SectionHeading
            eyebrow="Destination 02 · Skill Constellation"
            title="Connected Craft & Engineering"
            level="h1"
            description="Select a star cluster to illuminate the technologies and engineering tools Asadullah uses to build full-stack applications."
          />
        </Reveal>

        <section
          aria-label="Skill constellation chart"
          className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8"
        >
          {/* Star chart */}
          <div className="relative flex min-h-[420px] flex-col justify-between overflow-hidden rounded-xl border border-universe-outline-variant bg-universe-surface-container-lowest p-6 lg:col-span-7 lg:p-8">
            <div className="z-10 flex items-center justify-between">
              <span className="font-label text-label-md text-universe-tertiary">
                Celestial Star Chart
              </span>
              <span className="font-label text-label-sm text-universe-outline">
                {count} {count === 1 ? "Discipline" : "Disciplines"}
              </span>
            </div>

            {/* Chart: SVG lines (decorative) + real button stars on top. */}
            <div
              className="relative my-auto h-72 w-full"
              role="group"
              aria-label="Constellations — use arrow keys to move between them"
              onKeyDown={onStarKeyDown}
            >
              <svg
                className="absolute inset-0 h-full w-full"
                viewBox="0 0 640 300"
                preserveAspectRatio="none"
                fill="none"
                aria-hidden="true"
              >
                {chartLines(count).map(([a, b], i) => {
                  const p1 = starPosition(a);
                  const p2 = starPosition(b);
                  return (
                    <motion.line
                      key={i}
                      x1={(p1.x / 100) * 640}
                      y1={(p1.y / 100) * 300}
                      x2={(p2.x / 100) * 640}
                      y2={(p2.y / 100) * 300}
                      stroke={categories[a]?.color ?? "#9FCAFE"}
                      strokeOpacity={0.4}
                      strokeWidth="1.5"
                      initial={reducedMotion ? false : { pathLength: 0, opacity: 0 }}
                      animate={{ pathLength: 1, opacity: 1 }}
                      transition={{
                        duration: MOTION.orbitalDrift.duration,
                        ease: MOTION.orbitalDrift.ease,
                        delay: reducedMotion ? 0 : 0.1 + i * 0.08,
                      }}
                    />
                  );
                })}
              </svg>
              {categories.map((category, index) => {
                const spot = starPosition(index);
                const isSelected = index === selectedIndex;
                return (
                  <motion.button
                    key={category.id}
                    ref={(el) => {
                      starRefs.current[index] = el;
                    }}
                    type="button"
                    onClick={() => setSelectedIndex(index)}
                    aria-pressed={isSelected}
                    aria-label={`${category.title} constellation, ${category.technologies.length} ${category.technologies.length === 1 ? "technology" : "technologies"}`}
                    variants={{
                      hidden: DESTINATION_VARIANTS.ignite.hidden,
                      show: {
                        ...DESTINATION_VARIANTS.ignite.show,
                        transition: {
                          ...DESTINATION_VARIANTS.ignite.show.transition,
                          delay: reducedMotion ? 0 : 0.3 + index * 0.08,
                        },
                      },
                    }}
                    initial={reducedMotion ? false : "hidden"}
                    animate="show"
                    whileHover={
                      reducedMotion
                        ? undefined
                        : {
                            scale: 1.1,
                            transition: {
                              duration: MOTION.stateChange.duration,
                              ease: MOTION.stateChange.ease,
                            },
                          }
                    }
                    className="absolute flex h-11 w-11 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-4"
                    style={{ left: `${spot.x}%`, top: `${spot.y}%`, x: "-50%", y: "-50%" }}
                  >
                    {isSelected ? (
                      <>
                        <span
                          aria-hidden="true"
                          className="absolute h-9 w-9 rounded-full border"
                          style={{ borderColor: category.color, opacity: 0.5 }}
                        />
                        {/*
                          Selection ripple — the newly selected star sends
                          one expanding halo ring out (600ms orbital-drift,
                          transform/opacity only). Keyed by constellation
                          so it replays on every selection change, never
                          on mount for an unselected star. Reduced motion:
                          the star renders selected with no ripple.
                        */}
                        {!reducedMotion ? (
                          <motion.span
                            key={`ripple-${category.id}`}
                            aria-hidden="true"
                            className="absolute h-9 w-9 rounded-full border"
                            style={{ borderColor: category.color }}
                            initial={{ scale: 0.8, opacity: 0.7 }}
                            animate={{ scale: 2.1, opacity: 0 }}
                            transition={{
                              duration: MOTION.orbitalDrift.duration,
                              ease: MOTION.orbitalDrift.ease,
                            }}
                          />
                        ) : null}
                      </>
                    ) : null}
                    <span
                      aria-hidden="true"
                      className="block h-[18px] w-[18px] rounded-full transition-transform duration-state-change ease-state-change"
                      style={{
                        transform: isSelected ? "scale(1)" : "scale(0.78)",
                        backgroundColor: category.color,
                        opacity: isSelected ? 1 : 0.75,
                      }}
                    />
                  </motion.button>
                );
              })}
            </div>

            {/* Category selector (Stitch button row). */}
            <div className="z-10 flex flex-wrap items-center gap-2" role="group" aria-label="Constellation categories">
              {categories.map((category, index) => (
                <Chip
                  key={category.id}
                  variant="filter"
                  selected={index === selectedIndex}
                  onClick={() => setSelectedIndex(index)}
                >
                  {category.label}
                </Chip>
              ))}
            </div>
          </div>

          {/* Detail panel */}
          <motion.article
            key={selected.id}
            {...panelMotion}
            aria-live="polite"
            className="flex flex-col justify-between gap-6 rounded-xl border border-universe-outline-variant bg-universe-surface-container-low p-6 lg:col-span-5 lg:p-8"
          >
            <div className="flex flex-col gap-4">
              <span className="font-label text-label-md text-universe-primary">
                Constellation {String(selectedIndex + 1).padStart(2, "0")} · Illuminated
              </span>
              <h2 className="font-headline text-headline-lg text-universe-on-surface">
                {selected.title}
              </h2>
              {/* Description renders ONLY from a stored record (none today). */}
              {selected.description ? (
                <p className="font-body text-body-md text-universe-on-surface-variant text-pretty">
                  {selected.description}
                </p>
              ) : null}
              <div className="pt-2">
                <span className="mb-3 block font-label text-label-sm text-universe-outline">
                  Associated Technologies
                </span>
                <div className="flex flex-wrap gap-2">
                  {selected.technologies.map((name, techIndex) => (
                    <Chip
                      key={name}
                      variant={techIndex < 2 ? "gold" : "tag"}
                    >
                      {name}
                    </Chip>
                  ))}
                </div>
              </div>
            </div>

            {/* Related projects: derived by shared technology strings only.
                Omitted entirely when no stored project matches. */}
            {related.length > 0 ? (
              <div className="rounded-lg border border-universe-outline-variant/60 bg-universe-surface-container p-4">
                <span className="mb-1 block font-label text-label-sm text-universe-secondary">
                  Applied In
                </span>
                <p className="font-body text-body-sm text-universe-on-surface">
                  {related.map((project, i) => (
                    <span key={project.id}>
                      {i > 0 ? ", " : null}
                      <a
                        href={`/projects/${project.id}`}
                        className="underline decoration-universe-outline-variant underline-offset-2 hover:text-universe-primary"
                      >
                        {project.title}
                      </a>
                    </span>
                  ))}
                </p>
              </div>
            ) : null}
          </motion.article>
        </section>
      </div>
    </CelestialBackground>
  );
}
