"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  CelestialBackground,
  UniverseButton,
  Chip,
  PlanetEmblem,
  ProjectVisual,
  ProjectLinkButtons,
} from "@/components/universe";
import { ImageReveal } from "@/components/universe/motion";
import { categoryLabel, getSafeLiveUrl, getSafeSourceUrl, resolvePlanetHues } from "@/lib/project-links";
import { EASE_CINEMATIC, MOTION, Reveal, useReducedMotion } from "@/lib/universe-motion";

// Must match the key ProjectsClient writes just before navigation
// (Stage C "Enter a Project World"): { id, ts }. Read once on mount for
// the arrival beat, then cleared — a direct URL load never sees it.
const STORAGE_ENTERING = "galaxy-entering";

/**
 * ProjectDetailClient — Project World template (Stage 4, fidelity round).
 *
 * The Stitch Project World composition, restored: a contextual header row
 * (Return link left, "View Live Demo" gold pill right — only when the
 * record carries a verified live URL), then ONE cinematic cover card —
 * 40px planet emblem + "World 0X · <category>" eyebrow + 64px title +
 * description + link CTAs on the left, the h-80 cover image on the right.
 * Key Features (7 cols) sits beside Technology Stack (5 cols, Role &
 * Context at its foot) when both exist; the Interface Gallery pairs the
 * first desktop + mobile shots side by side (8/4, both h-80) per Stitch.
 *
 * One reusable template for EVERY project, from the CampNect screen's
 * structure. "View Live Demo" renders ONLY through the link allow-list:
 * CampNect's stored Railway URL is stale (verified host is
 * camp-nect.vercel.app), so no Live Demo pill renders for it until the
 * dashboard record is corrected — the pill is never faked.
 *
 * OPTIONAL FIELDS — the current record shape has no problem/solution,
 * features or role data, so these render ONLY when present in the record
 * (Stage 6 dashboard work — see the list at the bottom of this file):
 *   problem (string), problemTitle (string)
 *   solution (string), solutionTitle (string)
 *   features (array of strings, or { title, description } objects)
 *   role (string), context (string)
 *   screenshots (array of strings, or { src, device, alt, caption })
 *   image (string, local path only)
 * Nothing is invented when a field is absent: the section is hidden.
 *
 * IMAGERY — real screenshots where they exist (Stage B: the serialiser
 * fills in known captures for CampNect and Green Mart; the owner can also
 * set `image` / `screenshots` on the record via the dashboard). Every
 * image slot renders through ProjectVisual: the real capture when its
 * file exists, otherwise the labelled illustrative composition
 * ("Illustrative preview — not a screenshot") — the page never shows a
 * broken image. Screenshot entries render ONLY if they are local paths
 * (starting with "/"); external URLs are never hotlinked and are skipped.
 * When no images exist, the gallery shows an honest text note — never
 * empty boxes. FoodLynk and rgb-color-screen have no captures and keep
 * their illustrative previews.
 *
 * LINKS — Live Demo / Source Code go through the same allow-list as the
 * Galaxy (src/lib/project-links.js): unsafe or missing URLs render no
 * button. Sub-project links are checked the same way.
 *
 * OPTIONAL FIELDS FOR THE STAGE 6 DASHBOARD (add these to the project
 * record form; all optional, all rendered only when filled):
 *   problem, problemTitle, solution, solutionTitle,
 *   features[], role, context, screenshots[] (with device + caption)
 */

function isLocalPath(value) {
  return typeof value === "string" && value.startsWith("/") && !value.startsWith("//");
}

/** Normalise a screenshots entry to { src, device, alt, caption } | null. */
function normaliseShot(entry) {
  if (typeof entry === "string") {
    return { src: entry, device: "desktop", alt: "", caption: "" };
  }
  if (entry && typeof entry === "object" && typeof entry.src === "string") {
    return {
      src: entry.src,
      device: entry.device === "mobile" ? "mobile" : "desktop",
      alt: typeof entry.alt === "string" ? entry.alt : "",
      caption: typeof entry.caption === "string" ? entry.caption : "",
    };
  }
  return null;
}

function FeatureCard({ feature, index }) {
  const reducedMotion = useReducedMotion();
  const title = typeof feature === "object" ? feature.title : null;
  const body = typeof feature === "object" ? feature.description : feature;
  return (
    <motion.div
      initial={reducedMotion ? false : { opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{
        duration: MOTION.surfaceEnter.duration,
        ease: MOTION.surfaceEnter.ease,
        delay: reducedMotion ? 0 : index * MOTION.staggerStep,
      }}
      className="flex flex-col gap-2 rounded-xl border border-universe-outline-variant bg-universe-surface-container-low p-6"
    >
      <span className="font-label text-label-md text-universe-primary">
        {String(index + 1).padStart(2, "0")}
      </span>
      {title ? (
        <h3 className="font-headline text-title-lg text-universe-on-surface">{title}</h3>
      ) : null}
      {body ? (
        <p className="font-body text-body-md text-universe-on-surface-variant text-pretty">{body}</p>
      ) : null}
    </motion.div>
  );
}

export default function ProjectDetailClient({ project, related = [], index = 0, categories = [] }) {
  const reducedMotion = useReducedMotion();
  const others = useMemo(
    () => (Array.isArray(related) ? related : []),
    [related]
  );

  // Stage C arrival beat — true only when this page was reached through
  // the Galaxy's "Enter a Project World" interaction for THIS project
  // within the last 10s. The cover planet then carries the spotlight
  // ring (the ring-illuminate beat continuing into the world). Read
  // after mount (SSR-safe).
  //
  // The key is deliberately NOT consumed on first read: the shell
  // remounts page content ~900ms after a client-side navigation (the
  // TravelTransition handoff — verified on plain navigation too, not a
  // Stage C effect), which resets this component's state. Keeping the
  // key lets the remount replay the beat; the 10s timestamp expiry is
  // the guard, and a stale key (or one for another world) is removed
  // so it can never replay later.
  const [arrived, setArrived] = useState(false);
  useEffect(() => {
    try {
      const raw = window.sessionStorage.getItem(STORAGE_ENTERING);
      if (!raw) return;
      const data = JSON.parse(raw);
      const fresh =
        data?.id === project?.id && Date.now() - (data.ts || 0) < 10000;
      if (fresh) {
        setArrived(true);
      } else {
        window.sessionStorage.removeItem(STORAGE_ENTERING);
      }
    } catch {
      // Storage/parse failure: no arrival beat, page renders normally.
      try {
        window.sessionStorage.removeItem(STORAGE_ENTERING);
      } catch {
        // Ignore.
      }
    }
  }, [project?.id]);

  // Render-time hue guardrail, same as the Galaxy: a later visible
  // project whose hue lands within 12° of an earlier one is nudged +37°
  // (see resolvePlanetHues). planetHue() itself is unchanged. Hooks stay
  // above the early return below so hook order never changes.
  const planetHues = useMemo(
    () => resolvePlanetHues([project, ...others]),
    [project, others]
  );

  if (!project) {
    return (
      <CelestialBackground variant="section" className="bg-universe-surface-container-lowest">
        <div className="universe-container py-16 text-center">
          <h1 className="font-headline text-headline-lg text-universe-on-surface">Project not found.</h1>
          <p className="mt-2 font-body text-body-md text-universe-on-surface-variant">
            This world does not exist in the galaxy yet.
          </p>
          <div className="mt-6">
            <UniverseButton variant="secondary" href="/projects">
              ← Return to Project Galaxy
            </UniverseButton>
          </div>
        </div>
      </CelestialBackground>
    );
  }

  const features = Array.isArray(project.features) ? project.features : [];
  const shots = (Array.isArray(project.screenshots) ? project.screenshots : [])
    .map(normaliseShot)
    .filter((shot) => shot && isLocalPath(shot.src));
  const desktopShots = shots.filter((s) => s.device === "desktop");
  const mobileShots = shots.filter((s) => s.device === "mobile");
  const coverImage = isLocalPath(project.image) ? project.image : null;
  const hasSubProjects = Array.isArray(project.subProjects) && project.subProjects.length > 0;
  const catLabel = categoryLabel(project, categories);
  const liveUrl = getSafeLiveUrl(project);
  const hasFeatures = features.length > 0;
  const hasStack = Array.isArray(project.technologies) && project.technologies.length > 0;
  const hasRoleContext = Boolean(project.role || project.context);

  return (
    <CelestialBackground variant="section" className="bg-universe-surface-container-lowest">
      <div className="universe-container flex flex-col gap-12 py-12 md:py-16 xl:py-20">
        {/*
          Contextual header (Stitch): Return link left, "View Live Demo"
          gold pill right — the pill renders ONLY when the record carries
          a verified live URL (see getSafeLiveUrl; CampNect's stored
          Railway URL is stale, so no pill renders for it today).
        */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: MOTION.surfaceEnter.duration, ease: MOTION.surfaceEnter.ease }}
          className="relative z-10 flex flex-wrap items-center justify-between gap-4"
        >
          <Link
            href="/projects"
            className="inline-flex min-h-[44px] items-center gap-2 font-body text-body-md text-universe-on-surface-variant transition-colors duration-state-change ease-state-change hover:text-universe-primary"
          >
            <span aria-hidden="true">←</span> Return to Project Galaxy
          </Link>
          {liveUrl ? (
            <UniverseButton
              variant="primary"
              size="sm"
              href={liveUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              View Live Demo
              <span aria-hidden="true">↗</span>
            </UniverseButton>
          ) : null}
        </motion.div>

        {/*
          Project World entrance (Stage 7) — the cover card expands from
          scale 0.98 over 600ms, and each fact block (Problem/Solution,
          capabilities, stack, role, gallery, related worlds) rises in as
          it scrolls into view. Reduced motion: everything static.
        */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: MOTION.orbitalDrift.duration, ease: MOTION.orbitalDrift.ease, delay: reducedMotion ? 0 : 0.12 }}
          className="relative z-10"
        >
          {/* Cinematic cover card (Stitch): text left, cover right. */}
          <section
            aria-label="Project cover"
            className="rounded-3xl border border-universe-outline-variant bg-universe-surface-container-lowest p-6 md:p-8"
          >
            <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
              {/*
                Stage C arrival sequence — inside the cover's 600ms
                expand, the cover content reveals in reading order:
                eyebrow → title → description → CTAs (320ms rises,
                80ms steps), and the cover image unmasks last (ImageReveal,
                600ms token, 200ms delay). Reduced motion: everything
                static, initial={false}. Transform/opacity only.
              */}
              <div className="flex flex-col gap-5 lg:col-span-6">
                <motion.div
                  initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: MOTION.surfaceEnter.duration, ease: EASE_CINEMATIC, delay: reducedMotion ? 0 : 0.05 }}
                  className="flex items-center gap-4"
                >
                  <PlanetEmblem project={project} size="cover" selected spotlight={arrived} hue={planetHues.get(project)} />
                  <span className="font-label text-label-md text-universe-primary">
                    World {String((index ?? 0) + 1).padStart(2, "0")} · {catLabel ?? "Project World"}
                  </span>
                </motion.div>
                <motion.h1
                  initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: MOTION.surfaceEnter.duration, ease: EASE_CINEMATIC, delay: reducedMotion ? 0 : 0.12 }}
                  className="font-display text-display-lg-mobile text-universe-on-surface text-balance md:text-display-lg"
                >
                  {project.title}
                </motion.h1>
                <motion.p
                  initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: MOTION.surfaceEnter.duration, ease: EASE_CINEMATIC, delay: reducedMotion ? 0 : 0.2 }}
                  className="max-w-3xl font-body text-body-lg text-universe-on-surface-variant text-pretty"
                >
                  {project.description}
                </motion.p>
                <motion.div
                  initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: MOTION.surfaceEnter.duration, ease: EASE_CINEMATIC, delay: reducedMotion ? 0 : 0.28 }}
                >
                  <ProjectLinkButtons project={project} />
                </motion.div>
              </div>
              <div className="lg:col-span-6">
                <ProjectVisual
                  project={project}
                  src={coverImage}
                  variant="desktop"
                  caption="Application Cover"
                  sizing="cover"
                  reveal
                  playOnMount
                  revealDelay={0.2}
                />
              </div>
            </div>
          </section>
        </motion.div>

        {/* Problem / Solution — optional, render only when the data exists */}
        {project.problem || project.solution ? (
          <Reveal variant="rise" whileInView className="relative z-10">
          <section className="grid grid-cols-1 gap-6 md:grid-cols-2" aria-label="Problem and solution">
            {project.problem ? (
              <article className="flex flex-col gap-3 rounded-xl border border-universe-outline-variant bg-universe-surface-container-low p-6 md:p-8">
                <span className="font-label text-label-md text-universe-primary">The Problem</span>
                {project.problemTitle ? (
                  <h2 className="font-headline text-headline-md text-universe-on-surface">{project.problemTitle}</h2>
                ) : null}
                <p className="font-body text-body-md text-universe-on-surface-variant text-pretty">{project.problem}</p>
              </article>
            ) : null}
            {project.solution ? (
              <article className="flex flex-col gap-3 rounded-xl border border-universe-outline-variant bg-universe-surface-container-low p-6 md:p-8">
                <span className="font-label text-label-md text-universe-primary">The Solution</span>
                {project.solutionTitle ? (
                  <h2 className="font-headline text-headline-md text-universe-on-surface">{project.solutionTitle}</h2>
                ) : null}
                <p className="font-body text-body-md text-universe-on-surface-variant text-pretty">{project.solution}</p>
              </article>
            ) : null}
          </section>
          </Reveal>
        ) : null}

        {/*
          Key Features + Technology Stack — Stitch pairs them side by
          side (7 cols features / 5 cols stack, Role & Context at the
          stack card's foot) when both exist; when only one exists it
          keeps the full-width section. All three render only from
          stored record fields — nothing is invented.
        */}
        {hasFeatures && hasStack ? (
          <Reveal variant="rise" whileInView className="relative z-10">
          <section aria-label="Capabilities and technology" className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <article className="rounded-xl border border-universe-outline-variant bg-universe-surface-container-low p-6 md:p-8 lg:col-span-7">
              <span className="font-label text-label-md text-universe-primary">Core Capabilities</span>
              <h2 className="mt-2 font-headline text-headline-lg-mobile text-universe-on-surface md:text-headline-lg">
                Key Features
              </h2>
              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {features.map((feature, i) => (
                  <FeatureCard key={i} feature={feature} index={i} />
                ))}
              </div>
            </article>
            <article className="flex flex-col rounded-xl border border-universe-outline-variant bg-universe-surface-container-low p-6 md:p-8 lg:col-span-5">
              <span className="font-label text-label-md text-universe-primary">Architecture</span>
              <h2 className="mt-2 font-headline text-headline-lg-mobile text-universe-on-surface md:text-headline-lg">
                Technology Stack
              </h2>
              <div className="mt-6 flex flex-wrap gap-2">
                {project.technologies.map((tech) => (
                  <Chip key={tech}>{tech}</Chip>
                ))}
              </div>
              {hasRoleContext ? (
                <div className="mt-6 flex flex-1 flex-col justify-end">
                  <div className="rounded-lg border border-universe-outline-variant/60 bg-universe-surface-container p-4">
                    <span className="font-label text-label-md text-universe-primary">Role &amp; Context</span>
                    <p className="mt-2 font-body text-body-md text-universe-on-surface text-pretty">
                      {[project.role, project.context].filter(Boolean).join(" · ")}
                    </p>
                  </div>
                </div>
              ) : null}
            </article>
          </section>
          </Reveal>
        ) : (
          <>
            {/* Core Capabilities — optional */}
            {hasFeatures ? (
              <Reveal variant="rise" whileInView className="relative z-10">
              <section aria-labelledby="features-title">
                <span className="font-label text-label-md text-universe-primary">Core Capabilities</span>
                <h2 id="features-title" className="mt-2 font-headline text-headline-lg-mobile text-universe-on-surface md:text-headline-lg">
                  Key Features
                </h2>
                <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
                  {features.map((feature, i) => (
                    <FeatureCard key={i} feature={feature} index={i} />
                  ))}
                </div>
              </section>
              </Reveal>
            ) : null}

            {/* Technology Stack */}
            {hasStack ? (
              <Reveal variant="rise" whileInView className="relative z-10">
              <section aria-labelledby="stack-title">
                <span className="font-label text-label-md text-universe-primary">Architecture</span>
                <h2 id="stack-title" className="mt-2 font-headline text-headline-lg-mobile text-universe-on-surface md:text-headline-lg">
                  Technology Stack
                </h2>
                <div className="mt-6 flex flex-wrap gap-2">
                  {project.technologies.map((tech) => (
                    <Chip key={tech}>{tech}</Chip>
                  ))}
                </div>
              </section>
              </Reveal>
            ) : null}

            {/* Role & Context — optional */}
            {hasRoleContext ? (
              <Reveal variant="rise" whileInView className="relative z-10">
              <section aria-labelledby="role-title" className="rounded-xl border border-universe-outline-variant bg-universe-surface-container-low p-6 md:p-8">
                <span className="font-label text-label-md text-universe-primary">Role &amp; Context</span>
                <h2 id="role-title" className="sr-only">Role and context</h2>
                <p className="mt-2 font-body text-body-lg text-universe-on-surface text-pretty">
                  {[project.role, project.context].filter(Boolean).join(" · ")}
                </p>
              </section>
              </Reveal>
            ) : null}
          </>
        )}

        {/* Interface Gallery — honest empty state when no images exist */}
        <Reveal variant="rise" whileInView className="relative z-10">
        <section aria-labelledby="gallery-title">
          <span className="font-label text-label-md text-universe-primary">Interface Gallery</span>
          <h2 id="gallery-title" className="mt-2 font-headline text-headline-lg-mobile text-universe-on-surface md:text-headline-lg">
            Desktop &amp; Mobile Previews
          </h2>
          {shots.length === 0 ? (
            <p className="mt-4 max-w-2xl font-body text-body-md text-universe-on-surface-variant text-pretty">
              No interface captures published yet for this project. The cover above is an
              illustrative preview, not a screenshot — real captures will appear here once
              supplied.
            </p>
          ) : (
            <div className="mt-6 flex flex-col gap-8">
              {/*
                Stitch pairing: when both devices exist, the FIRST desktop
                + mobile shots sit side by side in one row — desktop 8
                cols, mobile 4 cols, both h-80 ("cover" sizing). Any
                further shots keep the existing per-device rows below.
                With only one device type, that device's own layout
                renders instead.
              */}
              {desktopShots.length > 0 && mobileShots.length > 0 ? (
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                  <div className="lg:col-span-8">
                    <h3 className="mb-4 font-label text-label-md text-universe-on-surface-variant">Desktop View</h3>
                    <ProjectVisual
                      project={project}
                      src={desktopShots[0].src}
                      alt={desktopShots[0].alt}
                      variant="desktop"
                      caption={desktopShots[0].caption || undefined}
                      sizing="cover"
                    />
                  </div>
                  <div className="lg:col-span-4">
                    <h3 className="mb-4 font-label text-label-md text-universe-on-surface-variant">Mobile View</h3>
                    <ProjectVisual
                      project={project}
                      src={mobileShots[0].src}
                      alt={mobileShots[0].alt}
                      variant="mobile"
                      caption={mobileShots[0].caption || undefined}
                      sizing="cover"
                    />
                  </div>
                </div>
              ) : desktopShots.length > 0 ? (
                <div>
                  <h3 className="mb-4 font-label text-label-md text-universe-on-surface-variant">Desktop View</h3>
                  <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                    {desktopShots.map((shot, i) => (
                      <ProjectVisual
                        key={i}
                        project={project}
                        src={shot.src}
                        alt={shot.alt}
                        variant="desktop"
                        caption={shot.caption || undefined}
                      />
                    ))}
                  </div>
                </div>
              ) : (
                <div>
                  <h3 className="mb-4 font-label text-label-md text-universe-on-surface-variant">Mobile View</h3>
                  <div className="flex flex-wrap gap-6">
                    {mobileShots.map((shot, i) => (
                      <ProjectVisual
                        key={i}
                        project={project}
                        src={shot.src}
                        alt={shot.alt}
                        variant="mobile"
                        caption={shot.caption || undefined}
                        className="w-full max-w-[220px]"
                      />
                    ))}
                  </div>
                </div>
              )}
              {/* "More" rows render ONLY under the paired layout above
                  (both devices present), where shot 0 of each device is
                  already shown in the 8/4 pair — otherwise the first
                  shot would render twice. */}
              {desktopShots.length > 0 && mobileShots.length > 0 && desktopShots.length > 1 ? (
                <div>
                  <h3 className="mb-4 font-label text-label-md text-universe-on-surface-variant">More Desktop Views</h3>
                  <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                    {desktopShots.slice(1).map((shot, i) => (
                      <ProjectVisual
                        key={i}
                        project={project}
                        src={shot.src}
                        alt={shot.alt}
                        variant="desktop"
                        caption={shot.caption || undefined}
                      />
                    ))}
                  </div>
                </div>
              ) : null}
              {desktopShots.length > 0 && mobileShots.length > 0 && mobileShots.length > 1 ? (
                <div>
                  <h3 className="mb-4 font-label text-label-md text-universe-on-surface-variant">More Mobile Views</h3>
                  <div className="flex flex-wrap gap-6">
                    {mobileShots.slice(1).map((shot, i) => (
                      <ProjectVisual
                        key={i}
                        project={project}
                        src={shot.src}
                        alt={shot.alt}
                        variant="mobile"
                        caption={shot.caption || undefined}
                        className="w-full max-w-[220px]"
                      />
                    ))}
                  </div>
                </div>
              ) : null}
              <p className="font-label text-label-md text-universe-on-surface-variant">
                Screenshots shown as supplied with the project record, or from the
                project&apos;s published captures.
              </p>
            </div>
          )}
        </section>
        </Reveal>

        {/* Mini Projects (sub-projects) — kept from the previous detail page */}
        {hasSubProjects ? (
          <Reveal variant="rise" whileInView className="relative z-10">
          <section aria-labelledby="subprojects-title">
            <h2 id="subprojects-title" className="font-headline text-headline-lg-mobile text-universe-on-surface md:text-headline-lg">
              Mini Projects
            </h2>
            <p className="mt-2 font-body text-body-md text-universe-on-surface-variant">
              {project.subProjects.length} individual projects in this collection
            </p>
            <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
              {project.subProjects.map((sub, i) => {
                const subLive = getSafeLiveUrl(sub);
                const subSource = getSafeSourceUrl(sub);
                return (
                  <article
                    key={i}
                    className="flex flex-col gap-3 rounded-xl border border-universe-outline-variant bg-universe-surface-container-low p-6"
                  >
                    <span className="font-label text-label-md text-universe-primary">{String(i + 1).padStart(2, "0")}</span>
                    <h3 className="font-headline text-title-lg text-universe-on-surface">{sub.title}</h3>
                    <p className="font-body text-body-md text-universe-on-surface-variant text-pretty">{sub.description}</p>
                    {Array.isArray(sub.technologies) && sub.technologies.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {sub.technologies.map((tech) => (
                          <Chip key={tech}>{tech}</Chip>
                        ))}
                      </div>
                    ) : null}
                    {subLive || subSource ? (
                      <div className="mt-auto flex flex-wrap gap-4 border-t border-universe-outline-variant/60 pt-4">
                        {subSource ? (
                          <a href={subSource} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[44px] items-center font-body text-body-md text-universe-on-surface-variant hover:text-universe-primary">Code ↗</a>
                        ) : null}
                        {subLive ? (
                          <a href={subLive} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[44px] items-center font-body text-body-md text-universe-primary hover:text-universe-on-surface">Live ↗</a>
                        ) : null}
                      </div>
                    ) : null}
                  </article>
                );
              })}
            </div>
          </section>
          </Reveal>
        ) : null}

        {/* Continue Exploring the Galaxy — other real records only */}
        {others.length > 0 ? (
          <Reveal variant="rise" whileInView className="relative z-10">
          <section aria-labelledby="related-title">
            <h2 id="related-title" className="font-headline text-headline-lg-mobile text-universe-on-surface md:text-headline-lg">
              Continue Exploring the Galaxy
            </h2>
            <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
              {others.map((other) => (
                <Link
                  key={other.id}
                  href={`/projects/${other.id}`}
                  className="group flex items-center gap-4 rounded-xl border border-universe-outline-variant bg-universe-surface-container-low p-6 transition-colors duration-state-change ease-state-change hover:border-universe-primary/60"
                >
                  <PlanetEmblem project={other} size="sm" hue={planetHues.get(other)} />
                  <span className="min-w-0">
                    <span className="block truncate font-headline text-title-lg text-universe-on-surface group-hover:text-universe-primary">
                      {other.title}
                    </span>
                    <span className="block truncate font-body text-body-sm text-universe-on-surface-variant">
                      {other.description}
                    </span>
                  </span>
                  <span aria-hidden="true" className="ml-auto shrink-0 font-body text-body-lg text-universe-primary">→</span>
                </Link>
              ))}
            </div>
          </section>
          </Reveal>
        ) : null}

        {/* Return */}
        <div className="relative z-10">
          <UniverseButton variant="secondary" href="/projects">
            ← Return to Project Galaxy
          </UniverseButton>
        </div>
      </div>
    </CelestialBackground>
  );
}
