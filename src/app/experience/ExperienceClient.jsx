"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  CelestialBackground,
  SectionHeading,
  Chip,
  EmptyState,
} from "@/components/universe";
import { MOTION, Reveal, useReducedMotion } from "@/lib/universe-motion";

/**
 * The Journey — orbital timeline (Stage 4).
 *
 * Every milestone renders ONLY from dashboard records:
 * - experience.json → position, company, duration, period, description
 * - education.json  → title, institution, year, description
 * - certifications.json → title, issuer, duration, description
 * Filter chips appear only for sections that have records; a section with
 * no records is hidden, never rendered as a placeholder. No dates,
 * employers, achievements, or "Confirmed" badges are invented — a field
 * renders only when the stored record carries it.
 */

function firstYear(value) {
  const match = typeof value === "string" ? value.match(/\b(19|20)\d{2}\b/) : null;
  return match ? Number(match[0]) : 0;
}

const KIND_STYLE = {
  experience: { dot: "border-universe-primary", fill: "bg-universe-primary", eyebrow: "text-universe-primary" },
  education: { dot: "border-universe-secondary", fill: "bg-universe-secondary", eyebrow: "text-universe-secondary" },
  certification: { dot: "border-universe-tertiary", fill: "bg-universe-tertiary", eyebrow: "text-universe-tertiary" },
};

const FILTERS = [
  { id: "all", label: "All Milestones" },
  { id: "education", label: "Education" },
  { id: "experience", label: "Experience" },
  { id: "certifications", label: "Certifications" },
];

export default function ExperienceClient({ experienceData, educationData, certificationData }) {
  const experience = useMemo(
    () => (Array.isArray(experienceData) ? experienceData : []),
    [experienceData],
  );
  const education = useMemo(
    () => (Array.isArray(educationData) ? educationData : []),
    [educationData],
  );
  const certifications = useMemo(
    () => (Array.isArray(certificationData) ? certificationData : []),
    [certificationData],
  );
  const reducedMotion = useReducedMotion();

  const availableFilters = useMemo(
    () =>
      FILTERS.filter((filter) => {
        if (filter.id === "all") return true;
        if (filter.id === "education") return education.length > 0;
        if (filter.id === "experience") return experience.length > 0;
        if (filter.id === "certifications") return certifications.length > 0;
        return false;
      }),
    [education.length, experience.length, certifications.length],
  );

  const [filter, setFilter] = useState("all");
  const activeFilter = availableFilters.some((f) => f.id === filter) ? filter : "all";

  const milestones = useMemo(() => {
    const items = [];
    for (const exp of experience) {
      if (!exp?.position) continue;
      items.push({
        kind: "experience",
        sortYear: firstYear(exp.period) || firstYear(exp.duration),
        eyebrow: "Experience",
        title: exp.position,
        meta: [exp.company, exp.period || exp.duration].filter(Boolean).join(" · "),
        description: exp.description || "",
      });
    }
    for (const edu of education) {
      if (!edu?.title) continue;
      items.push({
        kind: "education",
        sortYear: firstYear(edu.year),
        eyebrow: "Education",
        title: edu.title,
        meta: [edu.institution, edu.year].filter(Boolean).join(" · "),
        description: edu.description || "",
      });
    }
    // Newest first; stable within a year (experience before education).
    return items.sort((a, b) => b.sortYear - a.sortYear);
  }, [experience, education]);

  const visibleMilestones =
    activeFilter === "all"
      ? milestones
      : milestones.filter((item) => item.kind === activeFilter);
  const showCertifications =
    (activeFilter === "all" || activeFilter === "certifications") &&
    certifications.length > 0;
  const isEmpty = milestones.length === 0 && certifications.length === 0;

  const itemMotion = reducedMotion
    ? {}
    : {
        initial: { opacity: 0, y: 12 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, margin: "-80px" },
        transition: {
          duration: MOTION.surfaceEnter.duration,
          ease: MOTION.surfaceEnter.ease,
        },
      };

  // Orbit-trail draw (Stage 7): the timeline spine draws downward from
  // the top over 600ms (orbital-drift token, scaleY is transform-only)
  // while each milestone rises in behind it, 60ms apart.
  const spineMotion = reducedMotion
    ? {}
    : {
        initial: { scaleY: 0 },
        whileInView: { scaleY: 1 },
        viewport: { once: true, margin: "-80px" },
        transition: {
          duration: MOTION.orbitalDrift.duration,
          ease: MOTION.orbitalDrift.ease,
        },
      };

  return (
    <CelestialBackground variant="section" className="bg-universe-surface-container-lowest">
      <div className="universe-container flex flex-col gap-12 py-12 md:py-16">
        <Reveal variant="sweep">
        <section className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading
            eyebrow="Destination 03 · The Journey"
            title="Orbital Timeline & Milestones"
            description="Education, hands-on engineering experience, and verified milestones — structured to grow as new chapters unfold."
          />
          {availableFilters.length > 1 ? (
            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter milestones">
              {availableFilters.map((option) => (
                <Chip
                  key={option.id}
                  variant="filter"
                  selected={activeFilter === option.id}
                  onClick={() => setFilter(option.id)}
                >
                  {option.label}
                </Chip>
              ))}
            </div>
          ) : null}
        </section>
        </Reveal>

        {isEmpty ? (
          <EmptyState
            title="No milestones published yet"
            description="Education, experience, and certifications appear here once they are added via the dashboard."
          />
        ) : (
          <section aria-label="Orbital timeline" className="relative flex flex-col gap-6 pl-10">
            <motion.div
              {...spineMotion}
              style={{ transformOrigin: "top" }}
              className="absolute bottom-2 left-3.5 top-2 w-px bg-universe-outline-variant"
              aria-hidden="true"
            />
            {visibleMilestones.map((item, index) => {
              const style = KIND_STYLE[item.kind];
              return (
                <motion.article
                  key={`${item.kind}-${index}`}
                  {...itemMotion}
                  transition={{
                    ...itemMotion.transition,
                    delay: reducedMotion ? 0 : Math.min(index, 5) * MOTION.staggerStep,
                  }}
                  className="relative flex flex-col gap-2 rounded-xl border border-universe-outline-variant bg-universe-surface-container-low p-6"
                >
                  <span
                    aria-hidden="true"
                    className={`absolute -left-10 top-7 flex h-7 w-7 items-center justify-center rounded-full border-2 bg-universe-surface-container-lowest ${style.dot}`}
                  >
                    <span className={`h-2.5 w-2.5 rounded-full ${style.fill}`} />
                  </span>
                  <span className={`font-label text-label-md ${style.eyebrow}`}>{item.eyebrow}</span>
                  <h2 className="font-headline text-headline-md text-universe-on-surface">{item.title}</h2>
                  {item.meta ? (
                    <p className="font-label text-label-md text-universe-on-surface-variant">{item.meta}</p>
                  ) : null}
                  {item.description ? (
                    <p className="max-w-3xl font-body text-body-md text-universe-on-surface-variant text-pretty">
                      {item.description}
                    </p>
                  ) : null}
                </motion.article>
              );
            })}

            {showCertifications ? (
              <motion.article
                {...itemMotion}
                transition={{
                  ...itemMotion.transition,
                  delay: reducedMotion ? 0 : Math.min(visibleMilestones.length, 5) * MOTION.staggerStep,
                }}
                className="relative flex flex-col gap-4 rounded-xl border border-dashed border-universe-outline-variant bg-universe-surface-container-lowest p-6"
              >
                <span
                  aria-hidden="true"
                  className="absolute -left-10 top-7 flex h-7 w-7 items-center justify-center rounded-full border border-universe-outline-variant bg-universe-surface-container-lowest"
                >
                  <span className="h-2.5 w-2.5 rounded-full bg-universe-tertiary" />
                </span>
                <div className="flex flex-col gap-1">
                  <span className="font-label text-label-md text-universe-outline">
                    Certifications Orbit
                  </span>
                  <h2 className="font-headline text-title-lg text-universe-on-surface">
                    Verified Certifications &amp; Credentials
                  </h2>
                </div>
                <ul className="flex flex-col gap-4">
                  {certifications.map((cert, index) => (
                    <li
                      key={`${cert.title}-${index}`}
                      className="rounded-lg border border-universe-outline-variant/60 bg-universe-surface-container-low p-4"
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h3 className="font-title text-title-md text-universe-on-surface">
                          {cert.title}
                        </h3>
                        {cert.duration ? (
                          <span className="font-label text-label-sm text-universe-on-surface-variant">
                            {cert.duration}
                          </span>
                        ) : null}
                      </div>
                      {cert.issuer ? (
                        <p className="mt-1 font-label text-label-md text-universe-secondary">
                          {cert.issuer}
                        </p>
                      ) : null}
                      {cert.description ? (
                        <p className="mt-2 font-body text-body-sm text-universe-on-surface-variant text-pretty">
                          {cert.description}
                        </p>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </motion.article>
            ) : null}

            {visibleMilestones.length === 0 && !showCertifications ? (
              <p className="font-body text-body-md text-universe-on-surface-variant">
                No milestones in this category yet.
              </p>
            ) : null}
          </section>
        )}
      </div>
    </CelestialBackground>
  );
}
