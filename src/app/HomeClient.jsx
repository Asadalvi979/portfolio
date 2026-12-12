"use client";

import { motion } from "framer-motion";
import {
  CelestialBackground,
  UniverseButton,
} from "@/components/universe";
import UniverseMap from "@/components/universe/UniverseMap";
import { MaskedReveal } from "@/components/universe/motion/MaskedReveal";
import {
  DESTINATION_VARIANTS,
  MOTION,
  useElementVisible,
  useReducedMotion,
} from "@/lib/universe-motion";

/**
 * HomeClient — The Origin (fidelity round 2, Stage 1).
 *
 * The Origin is ONE cohesive universe composition, per the Stitch Origin
 * screen: a single orbital field (1184×680) whose ellipses surround the
 * central identity card, with the four destination cards at the field
 * corners and the Contact pill bottom-center. The hero is no longer a
 * separate band stacked above the map — it is rendered as UniverseMap's
 * child, centered INSIDE the field on desktop. On mobile the same
 * children stack in Stitch order: hero card first, then the
 * "Celestial Destinations" list (the mobile structure already matched
 * Stitch and is unchanged).
 *
 * There is deliberately NO project grid on this page: "Worlds Built in
 * Code" belongs to the Project Galaxy (`/projects`), and the duplicate
 * grid + plain-link list that used to sit below the map are deleted.
 * The homepage provides identity + universe navigation only. The single
 * gateway to the Galaxy is the hero's "Explore My Universe" button
 * (plus the Projects corner card, which is a map destination, not a
 * project record).
 *
 * Copy — screens' exact hero copy, kept because it is truthful:
 * "Full Stack Developer & Software Engineering student at Riphah
 * International University, crafting thoughtful digital systems across web
 * and mobile." The screens' eyebrow carried precise coordinates for
 * Sahiwal (30.6682° N, 73.1114° E); precise coordinates are never
 * published, so the eyebrow reads "Sahiwal, Pakistan" instead — the
 * verified home city, no surveyed position claimed.
 *
 * The hero carries ONE call to action, per Stitch ("Explore My Universe").
 * Résumé access is preserved in the nav pill, the footer links, and the
 * About destination — it is not repeated in the hero.
 *
 * Content truth: the Project Galaxy caption is built from the live
 * project titles so it never names projects that do not exist (Stage 7).
 * No Stitch imagery is used anywhere: planet discs are CSS gradients,
 * never hotlinked placeholder image URLs.
 */

export default function HomeClient({ projectsData, profile, hasJournal }) {
  const reducedMotion = useReducedMotion();
  const projects = Array.isArray(projectsData) ? projectsData : [];
  // Stage B — off-screen ambient freeze: while the hero is out of view
  // (the Origin is short, so this is mostly the scrolled-past state),
  // `.universe-ambient-off` pauses the CSS ambient loops mid-frame
  // (see globals.css). The observer tracks enter/leave (`once: false`).
  const [heroRef, heroVisible] = useElementVisible({ once: false });

  return (
    <CelestialBackground
      variant="origin"
      rings={false}
      entrance
      parallax
      className="bg-universe-surface-container-lowest"
    >
      <div
        ref={heroRef}
        className={`universe-container flex flex-col justify-center py-6 md:py-8 ${heroVisible ? "" : "universe-ambient-off"}`}
      >
        {/*
          Origin entrance — Stage B (Premium Cinematic Motion Upgrade),
          ~1s total, content IMMEDIATELY usable (never a gate):
          - the sky fades in over 1s (CelestialBackground `entrance`);
          - the orbital ellipses draw themselves in (UniverseMap /
            OrbitalDraw, 1s per ring, 120ms stagger);
          - the owner's name rises out of its mask (MaskedReveal, V2-B
            pattern, 1s, 50ms delay, 3200ms safety net);
          - eyebrow, copy and CTA settle in 60ms steps (600ms settle);
          - the destination cards appear in sequence, Project Galaxy
            last and illuminated (UniverseMap).
          Every interactive element is in the DOM and clickable from
          frame one — the entrance only ever animates opacity/transform
          of settling elements. Reduced motion renders everything
          statically, instantly (CSS entrances collapse via the media
          query; MaskedReveal + OrbitalDraw render their static form).
        */}
        <UniverseMap
          hasJournal={hasJournal}
          projectTitles={projects.map((p) => p.title)}
        >
          <motion.section
            aria-labelledby="origin-title"
            className="relative z-20 mx-auto flex w-full max-w-xl flex-col items-center gap-4 rounded-xl border border-universe-outline-variant/60 bg-universe-surface-container-lowest/85 px-6 py-8 text-center md:px-8"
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
            <h1
              id="origin-title"
              className="font-display text-display-lg-mobile text-universe-on-surface text-balance md:text-display-lg"
            >
              <MaskedReveal delay={0.05}>
                {profile?.name ?? "Asadullah Sadiq"}
              </MaskedReveal>
            </h1>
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
              className="pt-2"
            >
              <UniverseButton href="/projects">
                Explore My Universe
                <span aria-hidden="true">→</span>
              </UniverseButton>
            </motion.div>
          </motion.section>
        </UniverseMap>
      </div>
    </CelestialBackground>
  );
}
