"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  CelestialBackground,
  UniverseButton,
  Chip,
  SectionHeading,
  Tabs,
  PlanetEmblem,
  ProjectVisual,
  ScreenshotLightbox,
  EmptyState,
} from "@/components/universe";
import { EASE_CINEMATIC, MOTION, Reveal, useReducedMotion } from "@/lib/universe-motion";
import { categoryLabel, orbitLabel, resolvePlanetHues } from "@/lib/project-links";
import { firstScreenshotSrc } from "@/lib/project-screenshots";

/**
 * ProjectsClient — Project Galaxy (Stage 3, fidelity round).
 *
 * Stitch layout, restored:
 * - Header row: title + compact 2-tab pill group (Galaxy Map / Visual
 *   Gallery) at the header's right. No search box, no category filters —
 *   Stitch has none, and only a handful of projects exist.
 * - The "Plain List" alternative stays reachable for accessibility, but
 *   NOT as a third equal tab: a subtle "Plain list" text link beneath
 *   the tab group switches to the same plain table, and back.
 * - Galaxy Map (12-col: 5 selector / 7 preview): one planet per real
 *   project (procedural PlanetEmblem, size sm). Tap a planet and the
 *   whole preview updates — screenshots, title, description, tags,
 *   Explore action — with an orbital-drift transition (instant when
 *   reduced motion is preferred). Selected state is visible (champagne
 *   ring + "Selected" badge + aria-pressed). The selected-world panel
 *   is large, with a larger planet and a larger title.
 * - Preview proportions: desktop + mobile previews share ONE fixed-height
 *   frame (h-60) side by side, tops aligned, captions aligned — no more
 *   16/10-vs-9/16 height mismatch or large unused areas. Every preview
 *   is expandable: click (or keyboard-activate) to open the lightbox.
 * - Visual Gallery: LARGE image-first cards, 2-col grid — the real
 *   screenshot where one exists (CampNect, Green Mart), otherwise a
 *   labelled illustrative preview. Category label restored on each card,
 *   at most 3 tags, pill CTA (gold for the first world, outlined for
 *   the rest). Each Explore action links to THAT project's own
 *   /projects/[id] page.
 * - Mobile (below lg): Stitch's distinct composition — planet chip row
 *   → featured world card → "All Galaxy Worlds" list. No tabs, no
 *   search, no filters on mobile; the desktop Map/Gallery modes are
 *   untouched above lg.
 *
 * Large counts: the orbit list shows ORBITAL_PAGE_SIZE planets per page
 * (8). Above 8 projects it paginates (prev/next + page indicator) so the
 * composition never crowds; each planet keeps its own hue across pages.
 * Gallery and list need no pagination — a grid and a table grow
 * naturally with the record count.
 *
 * Copy is the screens' exact copy where truthful; technology chips are
 * the projects' real stored `technologies` arrays. No numerical stats,
 * no invented features, outcomes, dates or roles. FoodLynk and
 * rgb-color-screen keep labelled illustrative previews — no live site
 * exists for either, so no screenshot is fabricated for them.
 */

const ORBITAL_PAGE_SIZE = 8;

const MODES = [
  { id: "map", label: "Galaxy Map", panelId: "panel-galaxy-map" },
  { id: "gallery", label: "Visual Gallery", panelId: "panel-visual-gallery" },
];

/**
 * Stage C (Premium Cinematic Motion Upgrade) — Galaxy motion + "Enter a
 * Project World":
 * - Planets turn: each procedural surface spins slowly (PlanetEmblem,
 *   45–81s) and a moon dot laps its tilted ring (40–80s); the selected
 *   orb scales 6% over the 380ms selection token and its ring brightens
 *   on hover. Unselected orbit rows dim while a world is being entered.
 * - One coordinated selection transition: the outgoing preview settles
 *   out in 150ms, the incoming panel rises over 600ms, and both
 *   screenshots unmask with the clip-path reveal (600ms token, mobile
 *   80ms behind desktop) — title, screenshots and metadata change in
 *   the same beat, never staggered chaos. Screenshots animate only on
 *   selection change, never while being inspected.
 * - "Enter a Project World": clicking Explore Project plays a 320ms
 *   focus beat (selected planet spotlighted, ring flashes, other rows
 *   dim, a soft gold veil blooms from the button) and then navigates —
 *   routing is never held hostage: reduced motion navigates instantly,
 *   modifier/new-tab clicks keep the browser default, rapid clicks
 *   cannot queue a second navigation, and a 1500ms watchdog forces the
 *   navigation if the router ever fails to commit. The detail page
 *   reads the entering project from sessionStorage and plays its
 *   arrival beat (spotlight ring on the cover planet + coordinated
 *   cover reveal). Returning restores the previous selection + mode
 *   from sessionStorage (read after mount, so SSR and first paint
 *   always agree).
 * - Lightbox: backdrop fades 150ms, panel arrives scale 0.96 → 1 over
 *   320ms, exit fades 150ms (AnimatePresence); focus trap, Escape and
 *   focus return unchanged.
 */

// Session-persisted Galaxy state (Stage C): returning from a Project
// World restores the project that was being browsed and the view mode.
// sessionStorage (not localStorage) — the restore is per visit, and a
// stale selection from last week should not surprise a new visit.
const STORAGE_SELECTED_ID = "galaxy-selected-id";
const STORAGE_MODE = "galaxy-mode";
// The world being entered: written just before navigation, read once by
// the detail page for its arrival beat, then cleared.
const STORAGE_ENTERING = "galaxy-entering";
// Focus beat before navigation (ms): inside the 300–450ms selection
// token. Reduced motion skips the beat entirely and navigates at once.
const ENTER_BEAT_MS = 320;
// Watchdog: if the router has not committed by now, force a plain
// navigation so a failed push can never strand the visitor mid-beat.
const ENTER_WATCHDOG_MS = 1500;

export default function ProjectsClient({ projectsData, categories }) {
  const reducedMotion = useReducedMotion();
  const router = useRouter();
  const projects = useMemo(
    () => (Array.isArray(projectsData) ? projectsData : []),
    [projectsData]
  );
  const [mode, setMode] = useState("map");
  const [selectedId, setSelectedId] = useState(projects[0]?.id ?? null);
  const [orbitPage, setOrbitPage] = useState(0);
  const [lightbox, setLightbox] = useState(null);
  // Stage C — entering state: { id, x, y } while the focus beat plays
  // (x/y = centre of the Explore control that was activated, where the
  // gold veil blooms from). Null the rest of the time.
  const [entering, setEntering] = useState(null);
  // `hydrated` gates the persist effects below: the stored selection/mode
  // are restored in the effect above them, and nothing is written back
  // until that restore has run, so the defaults never clobber storage.
  const [hydrated, setHydrated] = useState(false);
  const enteringRef = useRef(null);
  const enterTimers = useRef([]);

  // Clear any pending enter timers on unmount (navigation normally
  // unmounts this page at the end of the beat; the cleanup covers the
  // watchdog path too).
  useEffect(
    () => () => {
      enterTimers.current.forEach((timer) => window.clearTimeout(timer));
      enterTimers.current = [];
    },
    []
  );

  // Restore the previous selection + browsing mode after mount (SSR-safe:
  // the server and first client paint render the defaults, then the
  // stored state applies — the same pattern as MotionProvider).
  useEffect(() => {
    try {
      const savedMode = window.sessionStorage.getItem(STORAGE_MODE);
      if (savedMode === "map" || savedMode === "gallery" || savedMode === "list") {
        setMode(savedMode);
      }
      const savedId = window.sessionStorage.getItem(STORAGE_SELECTED_ID);
      if (savedId) {
        const match = projects.find((p) => String(p.id) === savedId);
        if (match) setSelectedId(match.id);
      }
    } catch {
      // Storage unavailable: the defaults stand, nothing breaks.
    }
    setHydrated(true);
    // Run once on mount; `projects` is the server-passed list.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Persist the selection + mode for the return trip.
  useEffect(() => {
    if (!hydrated) return;
    try {
      if (selectedId != null) {
        window.sessionStorage.setItem(STORAGE_SELECTED_ID, String(selectedId));
      }
    } catch {
      // Ignore storage failures — the session state still applies.
    }
  }, [selectedId, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.sessionStorage.setItem(STORAGE_MODE, mode);
    } catch {
      // Ignore storage failures.
    }
  }, [mode, hydrated]);

  /**
   * enterProject — the signature "Enter a Project World" interaction
   * (Stage C). Sequence on the Galaxy: (1) the selected planet receives
   * visual focus (spotlight ring + other rows dim), (2) its orbital ring
   * illuminates briefly, (3) a soft gold veil blooms from the Explore
   * control, (4) the shell TravelTransition carries the visitor into
   * the world with its camera-like 650ms arrival. Navigation itself is
   * never compromised:
   * - Reduced motion: no beat at all — the plain link navigates at once
   *   (the handler returns without preventDefault).
   * - Modifier keys / middle-click / new-tab gestures: untouched, the
   *   browser default applies (preventDefault is never called).
   * - Rapid repeated clicks: the ref guard admits exactly one entry;
   *   later clicks during the beat are ignored, never queued.
   * - Router failure: a watchdog forces a plain location change at
   *   ENTER_WATCHDOG_MS if the page is still the Galaxy.
   * The entering project + timestamp are stored so the detail page can
   * play its arrival beat (spotlight on the cover planet).
   */
  const enterProject = (project, event) => {
    if (!project) return;
    if (reducedMotion) return;
    if (
      event &&
      (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0)
    ) {
      return;
    }
    if (event) event.preventDefault();
    if (enteringRef.current) return;
    const rect = event?.currentTarget?.getBoundingClientRect?.();
    const point = rect
      ? { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
      : { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const entry = { id: project.id, ...point };
    enteringRef.current = entry;
    setEntering(entry);
    // The entered world becomes the Galaxy selection, so returning
    // restores the world just visited (not the one selected before the
    // gallery/list/mobile Explore was used). Persisted by the effect
    // above, so the restore survives the navigation.
    setSelectedId(project.id);
    try {
      window.sessionStorage.setItem(
        STORAGE_ENTERING,
        JSON.stringify({ id: project.id, ts: Date.now() })
      );
    } catch {
      // Storage failure must not block navigation.
    }
    enterTimers.current.push(
      window.setTimeout(() => {
        router.push(`/projects/${project.id}`);
      }, ENTER_BEAT_MS)
    );
    enterTimers.current.push(
      window.setTimeout(() => {
        if (window.location.pathname === "/projects") {
          enteringRef.current = null;
          setEntering(null);
          window.location.assign(`/projects/${project.id}`);
        }
      }, ENTER_WATCHDOG_MS)
    );
  };

  // Keep the selection valid if the record list changes.
  useEffect(() => {
    if (projects.length > 0 && !projects.some((p) => p.id === selectedId)) {
      setSelectedId(projects[0].id);
    }
  }, [projects, selectedId]);

  const selectedIndex = Math.max(
    0,
    projects.findIndex((p) => p.id === selectedId)
  );
  const selected = projects[selectedIndex] ?? null;

  // Render-time hue guardrail: a later visible project whose hue lands
  // within 12° of an earlier one is nudged +37° (see resolvePlanetHues
  // in src/lib/project-links.js). planetHue() itself is unchanged, so a
  // project's identity stays stable across pages and visits.
  const planetHues = useMemo(() => resolvePlanetHues(projects), [projects]);

  const orbitPageCount = Math.max(1, Math.ceil(projects.length / ORBITAL_PAGE_SIZE));
  const safeOrbitPage = Math.min(orbitPage, orbitPageCount - 1);
  const visibleOrbits = projects.slice(
    safeOrbitPage * ORBITAL_PAGE_SIZE,
    safeOrbitPage * ORBITAL_PAGE_SIZE + ORBITAL_PAGE_SIZE
  );

  const openLightbox = (project, device) => {
    setLightbox({
      project,
      src: firstScreenshotSrc(project, device),
      label: device === "mobile" ? "Mobile" : "Desktop Interface",
      variant: device,
    });
  };

  const others = selected
    ? projects.filter((p) => p.id !== selected.id)
    : projects;

  return (
    <CelestialBackground variant="galaxy" className="bg-universe-surface-container-lowest">
      <div className="universe-container flex flex-col gap-10 py-12 md:py-16 xl:py-20">
        {/*
          Galaxy entrance — orbital sweep-in (Stage 7): the heading sweeps
          in from the left over 600ms (orbital-drift token), and each planet
          in the orbit list sweeps in behind the previous one. The
          selected-world preview keeps its existing orbital-drift
          transition. Reduced motion: all static.
        */}
        <div className="flex flex-wrap items-end justify-between gap-6">
          <Reveal variant="sweep">
            <SectionHeading
              eyebrow="Destination 01 · Project Galaxy"
              title="Worlds Built in Code"
              level="h1"
              description="Select a planet in orbit to inspect its application preview, or switch to the visual gallery to browse every project side by side."
            />
          </Reveal>

          {/* Compact 2-tab group + the demoted Plain List link (desktop only;
              mobile uses its own Stitch composition below, with no tabs). */}
          <div className="relative z-10 hidden flex-col items-end gap-2 lg:flex">
            <Tabs
              tabs={MODES}
              activeId={mode}
              onChange={setMode}
              ariaLabel="Project views"
            />
            {mode === "list" ? (
              <button
                type="button"
                onClick={() => setMode("map")}
                className="font-label text-label-md text-universe-on-surface-variant underline-offset-4 transition-colors duration-state-change ease-state-change hover:text-universe-primary hover:underline"
              >
                ← Back to the Galaxy Map
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setMode("list")}
                className="font-label text-label-md text-universe-on-surface-variant underline-offset-4 transition-colors duration-state-change ease-state-change hover:text-universe-primary hover:underline"
              >
                Plain list
              </button>
            )}
          </div>
        </div>

        {projects.length === 0 ? (
          <EmptyState
            title="No worlds in this orbit"
            description="No projects published yet."
          />
        ) : (
          <>
            {/* ---------- Galaxy Map / Visual Gallery / Plain List ----------
              Coordinated switching (Stage 4): the three desktop panels
              share ONE AnimatePresence (mode="wait") so a tab change
              travels — the outgoing panel settles out in 150ms and the
              incoming one rises in over 320ms (surface-enter token),
              instead of the two swapping instantly. Reduced motion:
              instant, no movement. The mobile composition below is
              outside this switch and never unmounts. */}
            <AnimatePresence mode="wait">
            {/* ---------- Galaxy Map (desktop) ---------- */}
            {mode === "map" && (
              <motion.div
                key="map"
                initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={
                  reducedMotion
                    ? undefined
                    : { opacity: 0, transition: { duration: MOTION.stateChange.duration, ease: MOTION.stateChange.ease } }
                }
                transition={
                  reducedMotion
                    ? { duration: 0 }
                    : { duration: MOTION.surfaceEnter.duration, ease: MOTION.surfaceEnter.ease }
                }
                role="tabpanel"
                id="panel-galaxy-map"
                aria-labelledby="tab-map"
                className="relative z-10 hidden grid-cols-12 gap-8 lg:grid"
              >
                {/* Orbit list — 5 cols */}
                <div className="col-span-5">
                  <p className="mb-4 flex items-center justify-between font-label text-label-md text-universe-on-surface-variant">
                    <span className="text-universe-secondary">
                      {projects.length} Active {projects.length === 1 ? "World" : "Worlds"}
                    </span>
                    <span>Click a planet to inspect</span>
                  </p>
                  <ul
                    className={`flex flex-col gap-3 ${entering ? "galaxy-entering" : ""}`}
                    role="list"
                  >
                    {visibleOrbits.map((project, orbitIndex) => {
                      const index = projects.findIndex((p) => p.id === project.id);
                      const isSelected = selected?.id === project.id;
                      const isEntering = entering?.id === project.id;
                      return (
                        <motion.li
                          key={project.id}
                          initial={reducedMotion ? false : { opacity: 0, x: -16 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{
                            duration: MOTION.orbitalDrift.duration,
                            ease: MOTION.orbitalDrift.ease,
                            delay: reducedMotion ? 0 : orbitIndex * MOTION.staggerStep,
                          }}
                        >
                          <button
                            type="button"
                            onClick={() => setSelectedId(project.id)}
                            aria-pressed={isSelected}
                            aria-label={`${project.title}, ${orbitLabel(index)}${isSelected ? ", selected" : ""}`}
                            className={`galaxy-orbit-row ${isEntering ? "galaxy-orbit-row--entering" : ""} group flex min-h-[64px] w-full items-center gap-4 rounded-xl border p-3 text-left transition-colors duration-state-change ease-state-change ${
                              isSelected
                                ? "border-universe-primary/60 bg-universe-surface-container"
                                : "border-universe-outline-variant bg-universe-surface-container-low hover:border-universe-primary/50"
                            }`}
                          >
                            <PlanetEmblem project={project} size="sm" selected={isSelected} spotlight={isEntering} hue={planetHues.get(project)} />
                            <span className="min-w-0 flex-1">
                              <span className="flex items-center justify-between gap-2">
                                <span
                                  className={`truncate font-headline text-title-md ${
                                    isSelected
                                      ? "text-universe-primary"
                                      : "text-universe-on-surface"
                                  }`}
                                >
                                  {project.title}
                                </span>
                                <span
                                  className={`shrink-0 font-label text-label-sm ${
                                    isSelected
                                      ? "text-universe-primary"
                                      : "text-universe-on-surface-variant/70"
                                  }`}
                                >
                                  {isSelected ? "Selected" : orbitLabel(index)}
                                </span>
                              </span>
                              <span className="mt-0.5 block font-body text-body-sm text-universe-on-surface-variant line-clamp-2">
                                {project.description}
                              </span>
                            </span>
                          </button>
                        </motion.li>
                      );
                    })}
                  </ul>
                  {orbitPageCount > 1 ? (
                    <div className="mt-4 flex items-center justify-between gap-3">
                      <UniverseButton
                        variant="secondary"
                        size="sm"
                        disabled={safeOrbitPage === 0}
                        onClick={() => setOrbitPage(safeOrbitPage - 1)}
                      >
                        ← Previous orbits
                      </UniverseButton>
                      <span className="font-label text-label-md text-universe-on-surface-variant">
                        Orbit page {safeOrbitPage + 1} of {orbitPageCount}
                      </span>
                      <UniverseButton
                        variant="secondary"
                        size="sm"
                        disabled={safeOrbitPage >= orbitPageCount - 1}
                        onClick={() => setOrbitPage(safeOrbitPage + 1)}
                      >
                        More orbits →
                      </UniverseButton>
                    </div>
                  ) : null}
                </div>

                {/* Selected-world preview — 7 cols, larger presence */}
                <div className="col-span-7">
                  <AnimatePresence mode="wait">
                    {selected ? (
                      <motion.article
                        key={selected.id}
                        initial={reducedMotion ? false : { opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={
                          reducedMotion
                            ? undefined
                            : { opacity: 0, transition: { duration: MOTION.stateChange.duration, ease: MOTION.stateChange.ease } }
                        }
                        transition={
                          reducedMotion
                            ? { duration: 0 }
                            : { duration: MOTION.orbitalDrift.duration, ease: MOTION.orbitalDrift.ease }
                        }
                        aria-live="polite"
                        className="flex flex-col gap-6 rounded-xl border border-universe-outline-variant bg-universe-surface-container-low p-6 md:p-8"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <span className="font-label text-label-md text-universe-primary">
                            Selected World · {orbitLabel(selectedIndex)}
                          </span>
                          <span className="rounded-full border border-universe-outline-variant bg-universe-surface-container-high px-3 py-1 font-label text-label-md text-universe-tertiary">
                            Desktop + Mobile
                          </span>
                        </div>
                        {/*
                          Balanced previews: both frames share one fixed
                          height (h-64, the Stitch preview height) and
                          align at the top, so the captions line up and no
                          large unused area remains beside either shot.
                          Click either shot to inspect it in the lightbox.
                        */}
                        <div className="grid grid-cols-12 items-start gap-4">
                          <ProjectVisual
                            project={selected}
                            src={firstScreenshotSrc(selected, "desktop")}
                            variant="desktop"
                            caption="Desktop Interface"
                            sizing="fixed"
                            reveal
                            playOnMount
                            onExpand={() => openLightbox(selected, "desktop")}
                            className="col-span-9"
                          />
                          <ProjectVisual
                            project={selected}
                            src={firstScreenshotSrc(selected, "mobile")}
                            variant="mobile"
                            caption="Mobile"
                            sizing="fixed"
                            reveal
                            playOnMount
                            revealDelay={0.08}
                            onExpand={() => openLightbox(selected, "mobile")}
                            className="col-span-3"
                          />
                        </div>
                        <div className="flex items-center gap-5">
                          {/* Stage C: the large planet settles into place
                              (scale 0.94 → 1, 380ms) once per selection —
                              the article remounts per selected project, so
                              the settle replays with the panel. */}
                          <span className="animate-planet-settle inline-flex">
                            <PlanetEmblem project={selected} size="lg" selected spotlight={entering?.id === selected.id} hue={planetHues.get(selected)} />
                          </span>
                          <div className="min-w-0">
                            <h3 className="font-headline text-headline-lg text-universe-on-surface">
                              {selected.title}
                            </h3>
                            <p className="mt-2 font-body text-body-md text-universe-on-surface-variant text-pretty">
                              {selected.description}
                            </p>
                          </div>
                        </div>
                        {Array.isArray(selected.technologies) && selected.technologies.length > 0 ? (
                          <div className="flex flex-wrap gap-2">
                            {selected.technologies.map((tech) => (
                              <Chip key={tech}>{tech}</Chip>
                            ))}
                          </div>
                        ) : null}
                        <div className="flex flex-wrap items-center gap-4">
                          <UniverseButton href={`/projects/${selected.id}`} onClick={(event) => enterProject(selected, event)}>
                            Explore Project
                            <span aria-hidden="true">→</span>
                          </UniverseButton>
                          <UniverseButton
                            variant="ghost"
                            onClick={() => setMode("gallery")}
                          >
                            Browse All in Gallery →
                          </UniverseButton>
                        </div>
                      </motion.article>
                    ) : null}
                  </AnimatePresence>
                </div>
              </motion.div>
            )}

            {/* ---------- Visual Gallery (desktop) ---------- */}
            {mode === "gallery" && (
              <motion.div
                key="gallery"
                initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={
                  reducedMotion
                    ? undefined
                    : { opacity: 0, transition: { duration: MOTION.stateChange.duration, ease: MOTION.stateChange.ease } }
                }
                transition={
                  reducedMotion
                    ? { duration: 0 }
                    : { duration: MOTION.surfaceEnter.duration, ease: MOTION.surfaceEnter.ease }
                }
                role="tabpanel"
                id="panel-visual-gallery"
                aria-labelledby="tab-gallery"
                className="relative z-10 hidden grid-cols-2 gap-6 lg:grid"
              >
                {projects.map((project, i) => {
                  const cat = categoryLabel(project, categories);
                  return (
                    <motion.article
                      key={project.id}
                      initial={reducedMotion ? false : { opacity: 0, y: 12 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, margin: "-80px" }}
                      transition={{
                        duration: MOTION.surfaceEnter.duration,
                        ease: MOTION.surfaceEnter.ease,
                        delay: reducedMotion ? 0 : i * MOTION.staggerStep,
                      }}
                      className="flex flex-col gap-4 rounded-xl border border-universe-outline-variant bg-universe-surface-container-low p-6"
                    >
                      <ProjectVisual
                        project={project}
                        src={firstScreenshotSrc(project, "desktop")}
                        variant="desktop"
                        sizing="fixed-sm"
                        reveal
                        revealDelay={0.1}
                        onExpand={() => openLightbox(project, "desktop")}
                      />
                      <div className="flex items-center justify-between gap-3">
                        <h3 className="font-headline text-headline-md text-universe-on-surface">
                          {project.title}
                        </h3>
                        {cat ? (
                          <span className="shrink-0 font-label text-label-sm text-universe-primary">
                            {cat}
                          </span>
                        ) : null}
                      </div>
                      <p className="font-body text-body-md text-universe-on-surface-variant text-pretty">
                        {project.description}
                      </p>
                      {Array.isArray(project.technologies) && project.technologies.length > 0 ? (
                        <div className="flex flex-wrap gap-2">
                          {project.technologies.slice(0, 3).map((tech) => (
                            <Chip key={tech}>{tech}</Chip>
                          ))}
                        </div>
                      ) : null}
                      <div className="mt-auto pt-2">
                        <UniverseButton
                          href={`/projects/${project.id}`}
                          variant={i === 0 ? "primary" : "secondary"}
                          onClick={(event) => enterProject(project, event)}
                        >
                          Explore Project
                          <span aria-hidden="true">→</span>
                        </UniverseButton>
                      </div>
                    </motion.article>
                  );
                })}
              </motion.div>
            )}

            {/* ---------- Plain List (desktop, via the text link) ---------- */}
            {mode === "list" && (
              <motion.div
                key="list"
                initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={
                  reducedMotion
                    ? undefined
                    : { opacity: 0, transition: { duration: MOTION.stateChange.duration, ease: MOTION.stateChange.ease } }
                }
                transition={
                  reducedMotion
                    ? { duration: 0 }
                    : { duration: MOTION.surfaceEnter.duration, ease: MOTION.surfaceEnter.ease }
                }
                role="tabpanel"
                id="panel-plain-list"
                aria-labelledby="tab-map"
                className="relative z-10 hidden overflow-x-auto rounded-xl border border-universe-outline-variant bg-universe-surface-container-low lg:block"
              >
                <table className="w-full min-w-[560px] border-collapse text-left">
                  <caption className="px-6 pb-2 pt-5 text-left font-label text-label-md text-universe-on-surface-variant">
                    All projects — plain list, same records as the Galaxy Map and Visual Gallery.
                  </caption>
                  <thead>
                    <tr className="border-b border-universe-outline-variant">
                      <th scope="col" className="px-6 py-3 font-label text-label-md text-universe-primary">World</th>
                      <th scope="col" className="px-6 py-3 font-label text-label-md text-universe-primary">Project</th>
                      <th scope="col" className="px-6 py-3 font-label text-label-md text-universe-primary">Technologies</th>
                      <th scope="col" className="px-6 py-3 font-label text-label-md text-universe-primary">
                        <span className="sr-only">Open</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {projects.map((project, i) => (
                      <tr
                        key={project.id}
                        className="border-b border-universe-outline-variant/60 last:border-b-0"
                      >
                        <td className="px-6 py-4 font-label text-label-md text-universe-on-surface-variant">
                          {orbitLabel(i)}
                        </td>
                        <td className="px-6 py-4">
                          <span className="block font-headline text-title-md text-universe-on-surface">
                            {project.title}
                          </span>
                          <span className="block max-w-md font-body text-body-sm text-universe-on-surface-variant">
                            {project.description}
                          </span>
                        </td>
                        <td className="px-6 py-4 font-body text-body-sm text-universe-on-surface-variant">
                          {Array.isArray(project.technologies) ? project.technologies.join(", ") : "—"}
                        </td>
                        <td className="px-6 py-4">
                          <Link
                            href={`/projects/${project.id}`}
                            onClick={(event) => enterProject(project, event)}
                            className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap font-body text-label-lg text-universe-primary hover:text-universe-on-surface"
                          >
                            Explore Project →
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </motion.div>
            )}
            </AnimatePresence>

            {/* ---------- Mobile Galaxy (Stitch mobile composition) ---------- */}
            <div className="relative z-10 flex flex-col gap-6 lg:hidden">
              {/* Planet chip row */}
              <div
                className={`flex items-center gap-3 overflow-x-auto pb-1 ${entering ? "galaxy-entering" : ""}`}
                role="group"
                aria-label="Select a project"
              >
                {projects.map((project, index) => {
                  const isSelected = selected?.id === project.id;
                  const isEntering = entering?.id === project.id;
                  return (
                    <button
                      key={project.id}
                      type="button"
                      onClick={() => setSelectedId(project.id)}
                      aria-pressed={isSelected}
                      aria-label={`${project.title}, ${orbitLabel(index)}${isSelected ? ", selected" : ""}`}
                      className={`galaxy-orbit-row ${isEntering ? "galaxy-orbit-row--entering" : ""} flex shrink-0 items-center gap-2.5 rounded-full border px-4 py-2.5 transition-colors duration-state-change ease-state-change ${
                        isSelected
                          ? "border-universe-primary bg-universe-surface-container"
                          : "border-universe-outline-variant bg-universe-surface-container-low hover:border-universe-primary/50"
                      }`}
                    >
                      <PlanetEmblem project={project} size="xs" selected={isSelected} spotlight={isEntering} hue={planetHues.get(project)} />
                      <span
                        className={`whitespace-nowrap font-label text-label-md ${
                          isSelected ? "text-universe-primary" : "text-universe-on-surface"
                        }`}
                      >
                        {project.title}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Featured world card */}
              <AnimatePresence mode="wait">
                {selected ? (
                  <motion.article
                    key={selected.id}
                    initial={reducedMotion ? false : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={
                      reducedMotion
                        ? undefined
                        : { opacity: 0, transition: { duration: MOTION.stateChange.duration, ease: MOTION.stateChange.ease } }
                    }
                    transition={
                      reducedMotion
                        ? { duration: 0 }
                        : { duration: MOTION.orbitalDrift.duration, ease: MOTION.orbitalDrift.ease }
                    }
                    aria-live="polite"
                    className="flex flex-col gap-4 rounded-xl border border-universe-outline-variant bg-universe-surface-container-low p-5"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="whitespace-nowrap font-label text-label-sm text-universe-primary">
                        {orbitLabel(selectedIndex)} · Featured World
                      </span>
                      <span className="whitespace-nowrap font-label text-label-sm text-universe-secondary">
                        Desktop + Mobile
                      </span>
                    </div>
                    <ProjectVisual
                      project={selected}
                      src={firstScreenshotSrc(selected, "desktop")}
                      variant="desktop"
                      reveal
                      playOnMount
                      onExpand={() => openLightbox(selected, "desktop")}
                    />
                    <div className="flex flex-col gap-1">
                      <h2 className="font-headline text-headline-lg-mobile text-universe-on-surface">
                        {selected.title}
                      </h2>
                      <p className="font-body text-body-md text-universe-on-surface-variant text-pretty">
                        {selected.description}
                      </p>
                    </div>
                    {Array.isArray(selected.technologies) && selected.technologies.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {selected.technologies.slice(0, 3).map((tech) => (
                          <Chip key={tech}>{tech}</Chip>
                        ))}
                      </div>
                    ) : null}
                    <UniverseButton
                      href={`/projects/${selected.id}`}
                      className="w-full"
                      onClick={(event) => enterProject(selected, event)}
                    >
                      Explore Project
                      <span aria-hidden="true">→</span>
                    </UniverseButton>
                  </motion.article>
                ) : null}
              </AnimatePresence>

              {/* All Galaxy Worlds — every world except the featured one */}
              <section className="flex flex-col gap-4">
                <span className="font-label text-label-md text-universe-secondary">
                  All Galaxy Worlds
                </span>
                {others.map((project) => (
                  <article
                    key={project.id}
                    className="flex flex-col gap-3 rounded-xl border border-universe-outline-variant bg-universe-surface-container-low p-5"
                  >
                    <ProjectVisual
                      project={project}
                      src={firstScreenshotSrc(project, "desktop")}
                      variant="desktop"
                      reveal
                      onExpand={() => openLightbox(project, "desktop")}
                    />
                    <h3 className="font-headline text-headline-md text-universe-on-surface">
                      {project.title}
                    </h3>
                    <p className="font-body text-body-sm text-universe-on-surface-variant">
                      {project.description}
                    </p>
                    <Link
                      href={`/projects/${project.id}`}
                      onClick={(event) => enterProject(project, event)}
                      className="inline-flex min-h-[44px] items-center gap-2 pt-1 font-label text-label-md text-universe-primary transition-colors duration-state-change ease-state-change hover:text-universe-on-surface"
                    >
                      Explore World
                      <span aria-hidden="true">→</span>
                    </Link>
                  </article>
                ))}
              </section>
            </div>
          </>
        )}
      </div>

      {/*
        "Enter a Project World" veil (Stage C) — while the 320ms focus beat
        plays, a soft dark veil settles over the Galaxy and a gold glow
        blooms from the Explore control that was activated, so the eye is
        already travelling into the world before the route changes.
        pointer-events-none: it can never block a click, and the shell
        TravelTransition takes over the moment the new page arrives.
      */}
      <AnimatePresence>
        {entering ? (
          <motion.div
            key="enter-veil"
            aria-hidden="true"
            data-entering-veil="true"
            className="pointer-events-none fixed inset-0 z-40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: MOTION.stateChange.duration, ease: EASE_CINEMATIC }}
          >
            <div className="absolute inset-0 bg-universe-surface-container-lowest/55" />
            <div
              className="absolute h-[560px] w-[560px] -translate-x-1/2 -translate-y-1/2 rounded-full"
              style={{
                left: entering.x,
                top: entering.y,
                background:
                  "radial-gradient(circle, hsl(42 80% 70% / 0.35) 0%, hsl(42 80% 70% / 0.12) 45%, transparent 70%)",
              }}
            />
          </motion.div>
        ) : null}
      </AnimatePresence>

      <AnimatePresence>
        {lightbox ? (
          <ScreenshotLightbox item={lightbox} onClose={() => setLightbox(null)} />
        ) : null}
      </AnimatePresence>
    </CelestialBackground>
  );
}
