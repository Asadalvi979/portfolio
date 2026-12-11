"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  CelestialBackground,
  UniverseButton,
  Chip,
  SectionHeading,
  Tabs,
  PlanetEmblem,
  ProjectVisual,
  EmptyState,
} from "@/components/universe";
import { MOTION, Reveal, useReducedMotion } from "@/lib/universe-motion";
import { orbitLabel, resolvePlanetHues } from "@/lib/project-links";
import { firstScreenshotSrc } from "@/lib/project-screenshots";

/**
 * ProjectsClient — Project Galaxy (Stage 3).
 *
 * Three complementary views of the SAME dynamic project records, switched
 * with the Stage 1 Tabs (Galaxy Map / Visual Gallery / Plain List):
 *
 * - Galaxy Map: one planet per real project (deterministic hue + monogram,
 *   no binary images). Tap/click a planet to select it; the preview card
 *   updates — large illustrative preview, title, description, technology
 *   chips, Explore Project — with an orbital-drift transform/opacity
 *   transition (instant when reduced motion is preferred). Selected state
 *   is visible (champagne ring + "Selected" badge + aria-pressed).
 *   Explore is a separate tap from selection.
 * - Visual Gallery: image-rich cards with LARGE previews — the real
 *   screenshot where one exists (Stage B: CampNect, Green Mart), otherwise
 *   a labelled illustrative preview. Each fallback is labelled
 *   "Illustrative preview — not a screenshot". Never a Stitch image,
 *   never a hotlink, never a broken image (ProjectVisual swaps to the
 *   illustration when a capture file is absent).
 * - Plain List: a conventional accessible table of the same records — the
 *   always-available browsing alternative, with no decoration dependency.
 *
 * Every Explore Project action links to THAT project's own
 * /projects/[id] page (never a shared CampNect link — the Stitch export
 * bug is fixed by construction: each card/planet reads its own id).
 *
 * Large counts: the orbital layout shows ORBITAL_PAGE_SIZE planets per
 * page (8). Above 8 projects the orbit list paginates (prev/next + page
 * indicator) so the composition never crowds; each planet keeps its own
 * hue/monogram across pages. Gallery and list need no pagination — a grid
 * and a table grow naturally with the record count.
 *
 * Copy is the screens' exact copy where truthful; technology chips are the
 * projects' real stored `technologies` arrays. No numerical stats, no
 * invented features, outcomes, dates or roles.
 */

const ORBITAL_PAGE_SIZE = 8;

const MODES = [
  { id: "map", label: "Galaxy Map", panelId: "panel-galaxy-map" },
  { id: "gallery", label: "Visual Gallery", panelId: "panel-visual-gallery" },
  { id: "list", label: "Plain List", panelId: "panel-plain-list" },
];

export default function ProjectsClient({ projectsData, categories }) {
  const reducedMotion = useReducedMotion();
  const projects = useMemo(
    () => (Array.isArray(projectsData) ? projectsData : []),
    [projectsData]
  );
  const [mode, setMode] = useState("map");
  const [selectedId, setSelectedId] = useState(projects[0]?.id ?? null);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const [orbitPage, setOrbitPage] = useState(0);

  const filtered = useMemo(() => {
    let list = projects;
    if (activeCategory !== "all") {
      list = list.filter((p) => p.category === activeCategory);
    }
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      list = list.filter(
        (p) =>
          p.title?.toLowerCase().includes(query) ||
          p.description?.toLowerCase().includes(query) ||
          (Array.isArray(p.technologies) &&
            p.technologies.some(
              (t) => typeof t === "string" && t.toLowerCase().includes(query)
            ))
      );
    }
    return list;
  }, [projects, activeCategory, searchQuery]);

  // Keep the selection valid when the filter changes; reset paging too.
  useEffect(() => {
    setOrbitPage(0);
    if (filtered.length > 0 && !filtered.some((p) => p.id === selectedId)) {
      setSelectedId(filtered[0].id);
    }
  }, [filtered, selectedId]);

  const selectedIndex = Math.max(
    0,
    filtered.findIndex((p) => p.id === selectedId)
  );
  const selected = filtered[selectedIndex] ?? null;

  // Render-time hue guardrail: a later visible project whose hue lands
  // within 12° of an earlier one is nudged +37° (see resolvePlanetHues
  // in src/lib/project-links.js). planetHue() itself is unchanged, so a
  // project's identity stays stable across pages and visits.
  const planetHues = useMemo(() => resolvePlanetHues(filtered), [filtered]);

  const orbitPageCount = Math.max(1, Math.ceil(filtered.length / ORBITAL_PAGE_SIZE));
  const safeOrbitPage = Math.min(orbitPage, orbitPageCount - 1);
  const visibleOrbits = filtered.slice(
    safeOrbitPage * ORBITAL_PAGE_SIZE,
    safeOrbitPage * ORBITAL_PAGE_SIZE + ORBITAL_PAGE_SIZE
  );

  const filterCategories = (Array.isArray(categories) ? categories : []).filter(
    (c) => c.id !== "all"
  );

  return (
    <CelestialBackground variant="galaxy" className="bg-universe-surface-container-lowest">
      <div className="universe-container flex flex-col gap-10 py-12 md:py-16">
        {/*
          Galaxy entrance — orbital sweep-in (Stage 7): the heading sweeps
          in from the left over 600ms (orbital-drift token), the filters
          rise after it, and each planet in the orbit list sweeps in
          behind the previous one. The selected-world preview keeps its
          existing orbital-drift transition. Reduced motion: all static.
        */}
        <Reveal variant="sweep">
          <SectionHeading
            eyebrow="Destination 01 · Project Galaxy"
            title="Worlds Built in Code"
            description="Select a planet in orbit to inspect its application preview, or switch to the visual gallery to browse every project side by side."
          />
        </Reveal>

        {/* Search & category filter (applies to all three views) */}
        <Reveal
          variant="rise"
          delay={0.06}
          className="relative z-10 flex flex-col gap-4 sm:flex-row sm:items-center"
        >
          <label className="relative w-full max-w-md flex-1">
            <span className="sr-only">Search projects</span>
            <input
              type="search"
              placeholder="Search projects..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-xl border border-universe-outline-variant bg-universe-surface-container-low px-4 py-3 font-body text-body-md text-universe-on-surface placeholder:text-universe-on-surface-variant/60 focus:border-universe-primary focus:outline-none focus:ring-1 focus:ring-universe-primary"
            />
          </label>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
            <Chip
              variant="filter"
              selected={activeCategory === "all"}
              onClick={() => setActiveCategory("all")}
            >
              All Projects
            </Chip>
            {filterCategories.map((cat) => (
              <Chip
                key={cat.id}
                variant="filter"
                selected={activeCategory === cat.id}
                onClick={() => setActiveCategory(cat.id)}
              >
                {cat.label}
              </Chip>
            ))}
          </div>
        </Reveal>

        <div className="relative z-10">
          <Tabs tabs={MODES} activeId={mode} onChange={setMode} ariaLabel="Project views" />
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            title="No worlds in this orbit"
            description={
              projects.length === 0
                ? "No projects published yet."
                : "No projects match your search or filter."
            }
          />
        ) : (
          <>
            {/* ---------- Galaxy Map ---------- */}
            {mode === "map" && (
              <div
                role="tabpanel"
                id="panel-galaxy-map"
                aria-labelledby="tab-map"
                className="relative z-10 grid grid-cols-1 gap-8 lg:grid-cols-5"
              >
                {/* Orbit list */}
                <div className="lg:col-span-2">
                  <p className="mb-4 flex items-center justify-between font-label text-label-md text-universe-on-surface-variant">
                    <span>
                      {filtered.length} Active {filtered.length === 1 ? "World" : "Worlds"}
                    </span>
                    <span>Click a planet to inspect</span>
                  </p>
                  <ul className="flex flex-col gap-3" role="list">
                    {visibleOrbits.map((project, orbitIndex) => {
                      const index = filtered.findIndex((p) => p.id === project.id);
                      const isSelected = selected?.id === project.id;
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
                            className={`flex min-h-[64px] w-full items-center gap-4 rounded-xl border p-3 text-left transition-colors duration-state-change ease-state-change ${
                              isSelected
                                ? "border-universe-primary/60 bg-universe-surface-container-high"
                                : "border-universe-outline-variant bg-universe-surface-container-low hover:border-universe-primary/50"
                            }`}
                          >
                            <PlanetEmblem project={project} size="sm" selected={isSelected} hue={planetHues.get(project)} />
                            <span className="min-w-0 flex-1">
                              <span className="flex items-center gap-2">
                                <span className="truncate font-headline text-title-md text-universe-on-surface">
                                  {project.title}
                                </span>
                                {isSelected ? (
                                  <span className="shrink-0 rounded-full border border-universe-primary/40 bg-universe-surface-container-high px-2 py-0.5 font-label text-label-sm text-universe-primary">
                                    Selected
                                  </span>
                                ) : null}
                              </span>
                              <span className="block truncate font-body text-body-sm text-universe-on-surface-variant">
                                {orbitLabel(index)} · {project.description}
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

                {/* Selected-world preview */}
                <div className="lg:col-span-3">
                  <AnimatePresence mode="wait">
                    {selected ? (
                      <motion.article
                        key={selected.id}
                        initial={reducedMotion ? false : { opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={reducedMotion ? undefined : { opacity: 0 }}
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
                        <div className="grid grid-cols-1 gap-6 sm:grid-cols-5">
                          <ProjectVisual
                            project={selected}
                            src={firstScreenshotSrc(selected, "desktop")}
                            variant="desktop"
                            caption="Desktop Interface"
                            className="sm:col-span-3"
                          />
                          <ProjectVisual
                            project={selected}
                            src={firstScreenshotSrc(selected, "mobile")}
                            variant="mobile"
                            caption="Mobile"
                            className="sm:col-span-2"
                          />
                        </div>
                        <div className="flex items-start gap-4">
                          <PlanetEmblem project={selected} size="md" selected hue={planetHues.get(selected)} />
                          <div>
                            <h3 className="font-headline text-headline-lg-mobile text-universe-on-surface md:text-headline-lg">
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
                          <UniverseButton href={`/projects/${selected.id}`}>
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
              </div>
            )}

            {/* ---------- Visual Gallery ---------- */}
            {mode === "gallery" && (
              <div
                role="tabpanel"
                id="panel-visual-gallery"
                aria-labelledby="tab-gallery"
                className="relative z-10 grid grid-cols-1 gap-6 md:grid-cols-2"
              >
                {filtered.map((project, i) => (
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
                    />
                    <div className="flex items-start gap-4">
                      <PlanetEmblem project={project} size="sm" hue={planetHues.get(project)} />
                      <div className="min-w-0">
                        <span className="font-label text-label-md text-universe-primary">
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
                        {project.technologies.map((tech) => (
                          <Chip key={tech}>{tech}</Chip>
                        ))}
                      </div>
                    ) : null}
                    <div className="mt-auto pt-2">
                      <Link
                        href={`/projects/${project.id}`}
                        className="inline-flex min-h-[44px] items-center gap-2 font-body text-label-lg text-universe-primary transition-colors duration-state-change ease-state-change hover:text-universe-on-surface"
                      >
                        Explore Project
                        <span aria-hidden="true">→</span>
                      </Link>
                    </div>
                  </motion.article>
                ))}
              </div>
            )}

            {/* ---------- Plain List (accessible alternative) ---------- */}
            {mode === "list" && (
              <div
                role="tabpanel"
                id="panel-plain-list"
                aria-labelledby="tab-list"
                className="relative z-10 overflow-x-auto rounded-xl border border-universe-outline-variant bg-universe-surface-container-low"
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
                    {filtered.map((project, i) => (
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
                            className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap font-body text-label-lg text-universe-primary hover:text-universe-on-surface"
                          >
                            Explore Project →
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </div>
    </CelestialBackground>
  );
}
