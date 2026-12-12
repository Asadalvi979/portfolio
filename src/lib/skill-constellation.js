/**
 * Skill Constellation — grouping + related-project derivation (Stage 4).
 *
 * CONTENT TRUTH — read before changing this file:
 *
 * 1. The dashboard's skills records are FLAT: `{ name, level }` only
 *    (see src/app/dashboard/skills/page.js — the form has no category or
 *    description field). There are NO stored categories and NO stored
 *    descriptions. The five Stitch categories (Frontend, Backend, Databases,
 *    Development Tools, Design) and their descriptions are sample copy and
 *    are NOT reproduced here.
 * 2. The constellations below are therefore a PRESENTATION-ONLY grouping of
 *    stored skill names. No technology name is added, renamed, or claimed
 *    that is not already a stored record. If a record ever carries a
 *    `category` (and/or `description`) field, that stored value wins and the
 *    mapping below is bypassed for that record. An unmapped name falls into
 *    "Other Technologies" so a future dashboard-added skill is never dropped.
 * 3. The stored `level` values are NEVER returned by this module and NEVER
 *    rendered anywhere on the site — no percentages, no bars, no
 *    "expert/advanced" labels. The page strips `level` before data reaches
 *    the client at all.
 * 4. Related projects are DERIVED, never asserted: a project is related to a
 *    constellation when its stored `technologies` array shares a technology
 *    string with the constellation's technologies (case-insensitive,
 *    trimmed). If no project matches, the caller omits the related-projects
 *    section entirely.
 */

/** Token colours, cycled per constellation (champagne / blue / silver). */
export const CONSTELLATION_COLORS = ["#F5D592", "#9FCAFE", "#CED7FF", "#D8B979"];

/**
 * Presentation-only mapping from a stored skill name to a constellation.
 * Keyed by exact stored name (case-insensitive lookup); this classifies
 * what the owner already recorded, it does not invent new skills.
 */
const NAME_TO_CATEGORY = {
  // Frontend — technologies used to build web interfaces.
  html: { id: "frontend", label: "Frontend", title: "Frontend Engineering" },
  css: { id: "frontend", label: "Frontend", title: "Frontend Engineering" },
  javascript: { id: "frontend", label: "Frontend", title: "Frontend Engineering" },
  bootstrap: { id: "frontend", label: "Frontend", title: "Frontend Engineering" },
  // Backend — server-side technologies.
  django: { id: "backend", label: "Backend", title: "Backend & APIs" },
  php: { id: "backend", label: "Backend", title: "Backend & APIs" },
  // Databases — persistent data stores.
  mysql: { id: "databases", label: "Databases", title: "Databases & Data Modeling" },
  // Programming languages not tied to one layer of the stack.
  "c++": { id: "programming", label: "Programming", title: "Programming Languages" },
};

const FALLBACK_CATEGORY = {
  id: "other",
  label: "Other Technologies",
  title: "Other Technologies",
};

/** Normalise a technology string for comparison: trim + lowercase. */
export function normalizeTech(value) {
  return typeof value === "string" ? value.trim().toLowerCase() : "";
}

/**
 * Group flat skill records into constellations.
 * Returns `[{ id, label, title, color, description, technologies }]`
 * in first-appearance order. `description` is set ONLY when a stored
 * record carries one; otherwise it is null and the UI renders no
 * description. `level` is deliberately dropped from every entry.
 */
export function groupSkills(skills) {
  const list = Array.isArray(skills) ? skills : [];
  const groups = new Map();

  for (const skill of list) {
    const name = typeof skill === "string" ? skill : skill?.name;
    if (!name || typeof name !== "string") continue;

    const storedCategory =
      typeof skill?.category === "string" && skill.category.trim()
        ? {
            id: normalizeTech(skill.category).replace(/[^a-z0-9]+/g, "-"),
            label: skill.category.trim(),
            title: skill.category.trim(),
          }
        : null;
    const mapped = NAME_TO_CATEGORY[normalizeTech(name)] ?? FALLBACK_CATEGORY;
    const category = storedCategory ?? mapped;

    if (!groups.has(category.id)) {
      groups.set(category.id, {
        id: category.id,
        label: category.label,
        title: category.title,
        color: CONSTELLATION_COLORS[groups.size % CONSTELLATION_COLORS.length],
        description: null,
        technologies: [],
      });
    }
    const group = groups.get(category.id);
    if (!group.technologies.includes(name)) group.technologies.push(name);
    if (typeof skill?.description === "string" && skill.description.trim()) {
      group.description = skill.description.trim();
    }
  }

  return [...groups.values()];
}

/**
 * Derive the projects related to a constellation.
 * A project is related when its stored `technologies` array shares at
 * least one technology string (normalised) with the constellation's
 * technologies. Returns the matching project records, in record order.
 */
export function relatedProjectsForCategory(technologies, projects) {
  const techSet = new Set(
    (Array.isArray(technologies) ? technologies : []).map(normalizeTech).filter(Boolean),
  );
  if (techSet.size === 0) return [];
  return (Array.isArray(projects) ? projects : []).filter((project) =>
    (Array.isArray(project?.technologies) ? project.technologies : []).some((tech) =>
      techSet.has(normalizeTech(tech)),
    ),
  );
}

/**
 * Deterministic star positions for the chart, one per constellation.
 * Coordinates are percentages of the chart box so the layout scales from
 * mobile to desktop. Order follows the category order; positions are
 * fixed (not random) so the chart is stable across renders.
 */
const STAR_SPOTS = [
  { x: 18, y: 26 },
  { x: 48, y: 20 },
  { x: 78, y: 30 },
  { x: 33, y: 72 },
  { x: 66, y: 74 },
  { x: 50, y: 48 },
];

export function starPosition(index) {
  return STAR_SPOTS[index % STAR_SPOTS.length];
}
