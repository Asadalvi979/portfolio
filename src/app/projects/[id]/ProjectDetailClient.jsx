"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  CelestialBackground,
  UniverseButton,
  Chip,
  PlanetEmblem,
  IllustrativePreview,
  ProjectLinkButtons,
} from "@/components/universe";
import { getSafeLiveUrl, getSafeSourceUrl } from "@/lib/project-links";
import { MOTION, Reveal, useReducedMotion } from "@/lib/universe-motion";

/**
 * ProjectDetailClient — Project World template (Stage 3).
 *
 * One reusable template for EVERY project, from the CampNect screen's
 * structure: hero (planet emblem + title + description + safe links),
 * large cinematic cover, Problem / Solution, Core Capabilities (features),
 * Technology Stack, Role & Context, Interface Gallery (desktop + mobile),
 * related worlds, Return to Project Galaxy.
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
 * IMAGERY — no real screenshots exist yet, so the cover and gallery slots
 * use labelled illustrative compositions ("Illustrative preview — not a
 * screenshot"). When `screenshots` / `image` entries exist they render
 * ONLY if they are local paths (starting with "/"); external URLs are
 * never hotlinked and are skipped. When no images exist, the gallery shows
 * an honest text note — never empty boxes.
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

export default function ProjectDetailClient({ project, related = [], index = 0 }) {
  const reducedMotion = useReducedMotion();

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
  const others = Array.isArray(related) ? related : [];

  return (
    <CelestialBackground variant="section" className="bg-universe-surface-container-lowest">
      <div className="universe-container flex flex-col gap-12 py-12 md:py-16">
        {/* Back link */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: MOTION.surfaceEnter.duration, ease: MOTION.surfaceEnter.ease }}
          className="relative z-10"
        >
          <Link
            href="/projects"
            className="inline-flex min-h-[44px] items-center gap-2 font-body text-body-md text-universe-on-surface-variant transition-colors duration-state-change ease-state-change hover:text-universe-primary"
          >
            <span aria-hidden="true">←</span> Return to Project Galaxy
          </Link>
        </motion.div>

        {/*
          Project World entrance (Stage 7) — cover expand + facts stagger:
          the hero rises in, the cinematic cover expands from scale 0.98
          over 600ms, and each fact block (Problem/Solution, capabilities,
          stack, role, gallery, related worlds) rises in as it scrolls
          into view. Reduced motion: everything static.
        */}
        <motion.header
          initial={reducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: MOTION.surfaceEnter.duration, ease: MOTION.surfaceEnter.ease }}
          className="relative z-10 flex flex-col gap-6"
        >
          <div className="flex items-start gap-5">
            <PlanetEmblem project={project} size="lg" selected />
            <div className="min-w-0 pt-1">
              <span className="font-label text-label-md text-universe-primary">
                World {String((index ?? 0) + 1).padStart(2, "0")} · Project World
              </span>
              <h1 className="mt-2 font-display text-display-md-mobile text-universe-on-surface text-balance md:text-display-md">
                {project.title}
              </h1>
            </div>
          </div>
          <p className="max-w-3xl font-body text-body-lg text-universe-on-surface-variant text-pretty">
            {project.description}
          </p>
          <ProjectLinkButtons project={project} />
        </motion.header>

        {/* Cinematic cover */}
        <Reveal variant="expand" delay={0.12} className="relative z-10">
          <section aria-label="Project cover">
          {coverImage ? (
            <figure>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={coverImage}
                alt={`${project.title} — project image supplied with the project record`}
                className="aspect-[16/9] w-full rounded-xl border border-universe-outline-variant object-cover"
              />
              <figcaption className="mt-2 font-label text-label-md text-universe-on-surface-variant">
                Project image supplied with the project record
              </figcaption>
            </figure>
          ) : (
            <IllustrativePreview project={project} variant="desktop" caption="Application Cover" />
          )}
          </section>
        </Reveal>

        {/* Problem / Solution — optional, render only when the data exists */}
        {project.problem || project.solution ? (
          <Reveal variant="rise" whileInView className="relative z-10">
          <section className="grid gap-6 md:grid-cols-2" aria-label="Problem and solution">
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

        {/* Core Capabilities — optional */}
        {features.length > 0 ? (
          <Reveal variant="rise" whileInView className="relative z-10">
          <section aria-labelledby="features-title">
            <span className="font-label text-label-md text-universe-primary">Core Capabilities</span>
            <h2 id="features-title" className="mt-2 font-headline text-headline-lg-mobile text-universe-on-surface md:text-headline-lg">
              Key Features
            </h2>
            <div className="mt-6 grid gap-6 sm:grid-cols-2">
              {features.map((feature, i) => (
                <FeatureCard key={i} feature={feature} index={i} />
              ))}
            </div>
          </section>
          </Reveal>
        ) : null}

        {/* Technology Stack */}
        {Array.isArray(project.technologies) && project.technologies.length > 0 ? (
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
        {project.role || project.context ? (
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
              {desktopShots.length > 0 ? (
                <div>
                  <h3 className="mb-4 font-label text-label-md text-universe-on-surface-variant">Desktop View</h3>
                  <div className="grid gap-6 md:grid-cols-2">
                    {desktopShots.map((shot, i) => (
                      <figure key={i}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={shot.src}
                          alt={shot.alt || `${project.title} — desktop view`}
                          className="aspect-[16/10] w-full rounded-xl border border-universe-outline-variant object-cover"
                        />
                        {shot.caption ? (
                          <figcaption className="mt-2 font-label text-label-md text-universe-on-surface-variant">{shot.caption}</figcaption>
                        ) : null}
                      </figure>
                    ))}
                  </div>
                </div>
              ) : null}
              {mobileShots.length > 0 ? (
                <div>
                  <h3 className="mb-4 font-label text-label-md text-universe-on-surface-variant">Mobile View</h3>
                  <div className="flex flex-wrap gap-6">
                    {mobileShots.map((shot, i) => (
                      <figure key={i} className="w-full max-w-[220px]">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={shot.src}
                          alt={shot.alt || `${project.title} — mobile view`}
                          className="aspect-[9/16] w-full rounded-xl border border-universe-outline-variant object-cover"
                        />
                        {shot.caption ? (
                          <figcaption className="mt-2 font-label text-label-md text-universe-on-surface-variant">{shot.caption}</figcaption>
                        ) : null}
                      </figure>
                    ))}
                  </div>
                </div>
              ) : null}
              <p className="font-label text-label-md text-universe-on-surface-variant">
                Images shown as supplied in the project record.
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
            <div className="mt-6 grid gap-6 sm:grid-cols-2">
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
            <span className="font-label text-label-md text-universe-primary">Continue Exploring the Galaxy</span>
            <h2 id="related-title" className="mt-2 font-headline text-headline-lg-mobile text-universe-on-surface md:text-headline-lg">
              Other Worlds
            </h2>
            <div className="mt-6 grid gap-6 md:grid-cols-2">
              {others.map((other) => (
                <Link
                  key={other.id}
                  href={`/projects/${other.id}`}
                  className="group flex items-center gap-4 rounded-xl border border-universe-outline-variant bg-universe-surface-container-low p-6 transition-colors duration-state-change ease-state-change hover:border-universe-primary/60"
                >
                  <PlanetEmblem project={other} size="sm" />
                  <span className="min-w-0">
                    <span className="block font-label text-label-md text-universe-primary">Project World</span>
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
