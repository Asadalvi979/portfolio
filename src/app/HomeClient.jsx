"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  CelestialBackground,
  UniverseButton,
  Chip,
  SectionHeading,
} from "@/components/universe";
import UniverseMap from "@/components/universe/UniverseMap";
import { getNavLinks } from "@/components/universe/destinations";
import {
  DESTINATION_VARIANTS,
  MOTION,
  revealDelay,
  useReducedMotion,
} from "@/lib/universe-motion";

/**
 * HomeClient — The Origin (Stage 2 rewrite).
 *
 * The Origin is the central universe, NOT a traditional long-scrolling
 * portfolio: cinematic celestial background, central identity, the
 * UniverseMap destination selector, a plain link-list alternative, résumé
 * access, and a compact preview of selected work. The old long-scroll
 * sections (HeroSection, TechStackSection, AboutPreview, FeaturedProjects,
 * ServicesSection) and the Lenis smooth-scroll wiring are gone with the
 * old homepage; their files were deleted in Stage A (they were unmounted
 * since Stage 2 and held the obsolete "Coding Hours 2000+" stat).
 *
 * Copy — screens' exact hero copy, kept because it is truthful:
 * "Full Stack Developer & Software Engineering student at Riphah
 * International University, crafting thoughtful digital systems across web
 * and mobile." The screens' eyebrow carried precise coordinates for
 * Sahiwal (30.6682° N, 73.1114° E); precise coordinates are never
 * published, so the eyebrow reads "Sahiwal, Pakistan" instead — the
 * verified home city, no surveyed position claimed.
 *
 * Content truth: project previews come from live projects.json (currently
 * CampNect + FoodLynk only — the screens' Green Mart / RGB Color Screen
 * worlds do not exist in the data, so they are not shown). Each preview
 * links to its own /projects/[id] page. No Stitch imagery is used: project
 * visuals are typographic monogram discs, never hotlinked placeholder
 * image URLs. Tech chips are the projects' real
 * `technologies` arrays, rendered as stored. No numerical stats anywhere.
 */

function ProjectMonogram({ title }) {
  const initials = title
    .split(/[\s-]+/)
    .map((word) => word[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
  return (
    <span
      aria-hidden="true"
      className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-universe-primary/50 bg-gradient-to-br from-universe-primary/80 via-universe-primary-container/60 to-universe-secondary/40 font-headline text-title-lg text-universe-surface-container-lowest"
    >
      {initials}
    </span>
  );
}

export default function HomeClient({ projectsData, profile, hasJournal }) {
  const reducedMotion = useReducedMotion();
  const projects = Array.isArray(projectsData) ? projectsData : [];
  const plainLinks = getNavLinks({ hasJournal });

  return (
    <CelestialBackground
      variant="origin"
      className="bg-universe-surface-container-lowest"
    >
      <div className="universe-container flex flex-col gap-12 py-12 md:gap-16 md:py-16">
        {/* Central identity core */}
        {/*
          Origin entrance — slow celestial settle (Stage 7): the identity
          core fades in from 16px below with a whisper of scale over
          600ms (orbital-drift token), its lines settling one after
          another in 60ms steps. Reduced motion renders it instantly.
        */}
        <motion.section
          aria-labelledby="origin-title"
          className="relative z-10 mx-auto flex max-w-xl flex-col items-center gap-4 rounded-xl border border-universe-outline-variant/60 bg-universe-surface-container-lowest/85 px-6 py-8 text-center md:px-8"
          variants={{
            hidden: DESTINATION_VARIANTS.settle.hidden,
            show: {
              ...DESTINATION_VARIANTS.settle.show,
              transition: {
                ...DESTINATION_VARIANTS.settle.show.transition,
                staggerChildren: MOTION.staggerStep,
              },
            },
          }}
          initial={reducedMotion ? false : "hidden"}
          animate="show"
        >
          <motion.span
            variants={DESTINATION_VARIANTS.settle}
            className="font-label text-label-md uppercase tracking-widest text-universe-secondary"
          >
            <span className="hidden sm:inline">Origin · Sahiwal, Pakistan</span>
            <span className="sm:hidden">Origin · Sahiwal</span>
          </motion.span>
          <motion.h1
            variants={DESTINATION_VARIANTS.settle}
            id="origin-title"
            className="font-display text-display-lg-mobile text-universe-on-surface text-balance md:text-display-lg"
          >
            {profile?.name ?? "Asadullah Sadiq"}
          </motion.h1>
          <motion.p
            variants={DESTINATION_VARIANTS.settle}
            className="max-w-md font-body text-body-md text-universe-on-surface-variant text-pretty md:text-body-lg"
          >
            Full Stack Developer &amp; Software Engineering student at Riphah
            International University, crafting thoughtful digital systems
            across web and mobile.
          </motion.p>
          <motion.div
            variants={DESTINATION_VARIANTS.settle}
            className="flex flex-col items-center gap-3 pt-2 sm:flex-row"
          >
            <UniverseButton href="/projects">
              Explore My Universe
              <span aria-hidden="true">→</span>
            </UniverseButton>
            <UniverseButton variant="secondary" href="/resume">
              View Résumé
            </UniverseButton>
          </motion.div>
        </motion.section>

        {/* Interactive destination selector — the map caption for the
            Project Galaxy is built from the live project titles so it
            never names projects that do not exist (Stage 7). */}
        <UniverseMap
          hasJournal={hasJournal}
          projectTitles={projects.map((p) => p.title)}
        />

        {/* Conventional navigation alternative — plain links, no motion. */}
        <nav
          aria-label="All destinations (plain list)"
          className="relative z-10 mx-auto flex max-w-xl flex-col items-center gap-3 text-center"
        >
          <span className="font-label text-label-md text-universe-on-surface-variant">
            Prefer a plain list?
          </span>
          <ul className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
            {plainLinks.map((link) => (
              <li key={link.key}>
                <Link
                  href={link.href}
                  className="font-body text-body-md text-universe-on-surface-variant underline decoration-universe-outline-variant underline-offset-4 transition-colors duration-state-change ease-state-change hover:text-universe-primary hover:decoration-universe-primary"
                >
                  {link.label}
                </Link>
              </li>
            ))}
            <li>
              <Link
                href="/resume"
                className="font-body text-body-md text-universe-on-surface-variant underline decoration-universe-outline-variant underline-offset-4 transition-colors duration-state-change ease-state-change hover:text-universe-primary hover:decoration-universe-primary"
              >
                Résumé
              </Link>
            </li>
          </ul>
        </nav>

        {/* Compact preview of selected work (live data only). */}
        <section aria-labelledby="selected-work-title" className="relative z-10">
          <SectionHeading
            eyebrow="Selected Work · Project Galaxy"
            title="Worlds Built in Code"
            description="A first look at the projects — each one opens into its own world."
            align="center"
          />
          {projects.length === 0 ? (
            <p className="mt-8 text-center font-body text-body-md text-universe-on-surface-variant">
              No projects published yet.
            </p>
          ) : (
            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
              {projects.map((project, i) => (
                <motion.article
                  key={project.id}
                  initial={reducedMotion ? false : { opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-80px" }}
                  transition={{
                    duration: MOTION.surfaceEnter.duration,
                    ease: MOTION.surfaceEnter.ease,
                    delay: reducedMotion ? 0 : revealDelay(i),
                  }}
                  className="flex flex-col gap-4 rounded-xl border border-universe-outline-variant bg-universe-surface-container-low p-6"
                >
                  <div className="flex items-start gap-4">
                    <ProjectMonogram title={project.title} />
                    <div className="flex min-w-0 flex-col gap-1">
                      <span className="font-label text-label-sm text-universe-primary">
                        World {String(i + 1).padStart(2, "0")}
                      </span>
                      <h3 className="font-headline text-headline-md text-universe-on-surface">
                        {project.title}
                      </h3>
                    </div>
                  </div>
                  <p className="font-body text-body-md text-universe-on-surface-variant text-pretty">
                    {project.description}
                  </p>
                  {Array.isArray(project.technologies) && project.technologies.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {project.technologies.slice(0, 4).map((tech) => (
                        <Chip key={tech}>{tech}</Chip>
                      ))}
                    </div>
                  ) : null}
                  <div className="mt-auto pt-2">
                    <Link
                      href={`/projects/${project.id}`}
                      className="inline-flex items-center gap-2 font-body text-label-lg text-universe-primary transition-colors duration-state-change ease-state-change hover:text-universe-on-surface"
                    >
                      Explore Project
                      <span aria-hidden="true">→</span>
                    </Link>
                  </div>
                </motion.article>
              ))}
            </div>
          )}
          <div className="mt-8 text-center">
            <UniverseButton variant="secondary" href="/projects">
              Browse All Projects
              <span aria-hidden="true">→</span>
            </UniverseButton>
          </div>
        </section>
      </div>
    </CelestialBackground>
  );
}
