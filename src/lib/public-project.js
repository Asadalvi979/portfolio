/**
 * Public project fields (Stage A) — the only project data that may cross
 * the server/client boundary into RSC flight payloads.
 *
 * The Stage 8 report flagged the flight payload including full project
 * records: `ProjectDetailClient` received the whole record plus every
 * related record. The pages now serialise through here instead, so the
 * client receives exactly what Galaxy + Project World rendering needs and
 * nothing else:
 *   id, slug (when present), title, description, category,
 *   technologies (always a normalised string array),
 *   github, live (ONLY when they pass the render-time allow-list in
 *   src/lib/project-links.js — a stale / placeholder / profile-root URL
 *   is omitted here, so it never reaches the client at all; the
 *   client-side guard still re-checks as defence in depth), image
 *   (only when it is a local path — external URLs are never hotlinked),
 *   problem, problemTitle, solution, solutionTitle, role, context,
 *   features, screenshots, subProjects (each serialised the same way,
 *   without further nesting).
 *
 * Rules:
 * - Missing / non-string scalar fields are omitted, never invented; the
 *   clients already render every optional field only when present.
 * - `technologies` is always present as an array (possibly empty), via
 *   normalizeTechnologies, so no client can crash on a missing value.
 * - `features` / `screenshots` keep only well-shaped entries; screenshot
 *   entries keep only local-path `src` values (external URLs are never
 *   hotlinked and are dropped here, matching the detail client's rule).
 * - Stage B: before serialising, known real captures are filled in from
 *   src/lib/project-screenshots.js (CampNect, Green Mart) when the record
 *   defines no image/screenshots of its own. A record value always wins
 *   over the map, and the filled-in paths pass through the same local-path
 *   checks below — the map is a default, never a bypass.
 * - This serialiser is for RSC props ONLY. The /api/projects routes keep
 *   returning full records unchanged — no API contract change.
 */

import { normalizeTechnologies } from "./project-fields";
import { getSafeLiveUrl, getSafeSourceUrl } from "./project-links";
import { withKnownScreenshots } from "./project-screenshots";

const PUBLIC_STRING_FIELDS = [
  "title",
  "description",
  "category",
  "problem",
  "problemTitle",
  "solution",
  "solutionTitle",
  "role",
  "context",
];

function isLocalPath(value) {
  return (
    typeof value === "string" && value.startsWith("/") && !value.startsWith("//")
  );
}

/** Keep only well-shaped features entries (string or { title, description }). */
function cleanFeatures(value) {
  if (!Array.isArray(value)) return [];
  return value.filter((entry) => {
    if (typeof entry === "string") return entry.trim() !== "";
    if (entry && typeof entry === "object") {
      return (
        typeof entry.title === "string" || typeof entry.description === "string"
      );
    }
    return false;
  });
}

/**
 * Keep only screenshot entries with a local-path src, normalised to
 * { src, device, alt, caption } — the shape ProjectDetailClient renders.
 */
function cleanScreenshots(value) {
  if (!Array.isArray(value)) return [];
  const out = [];
  for (const entry of value) {
    if (typeof entry === "string") {
      if (isLocalPath(entry)) {
        out.push({ src: entry, device: "desktop", alt: "", caption: "" });
      }
    } else if (entry && typeof entry === "object" && isLocalPath(entry.src)) {
      out.push({
        src: entry.src,
        device: entry.device === "mobile" ? "mobile" : "desktop",
        alt: typeof entry.alt === "string" ? entry.alt : "",
        caption: typeof entry.caption === "string" ? entry.caption : "",
      });
    }
  }
  return out;
}

/** Serialise one project record (or sub-project) to its public fields. */
export function toPublicProject(project) {
  if (!project || typeof project !== "object") return null;
  // Stage B: known real captures fill in only when the record has none.
  project = withKnownScreenshots(project);
  const out = { id: project.id ?? null };

  if (typeof project.slug === "string" && project.slug.trim() !== "") {
    out.slug = project.slug;
  }

  for (const field of PUBLIC_STRING_FIELDS) {
    const value = project[field];
    if (typeof value === "string" && value.trim() !== "") {
      out[field] = value;
    }
  }

  // Links: only the allow-listed URLs cross to the client. A stored URL
  // that fails the guard (stale host, "#", profile root, non-GitHub) is
  // omitted, so it never appears in the flight payload or page source —
  // the button is hidden by omission, and the client guard re-checks.
  const safeLive = getSafeLiveUrl(project);
  if (safeLive) out.live = safeLive;
  const safeSource = getSafeSourceUrl(project);
  if (safeSource) out.github = safeSource;

  // Cover image: local paths only, matching the detail client's rule.
  if (isLocalPath(project.image)) out.image = project.image;

  out.technologies = normalizeTechnologies(project.technologies);

  const features = cleanFeatures(project.features);
  if (features.length > 0) out.features = features;

  const screenshots = cleanScreenshots(project.screenshots);
  if (screenshots.length > 0) out.screenshots = screenshots;

  // Sub-projects (Mini Projects) are serialised the same way, one level
  // deep — they carry no sub-projects of their own.
  if (Array.isArray(project.subProjects) && project.subProjects.length > 0) {
    const subs = project.subProjects
      .map((sub) => {
        if (!sub || typeof sub !== "object") return null;
        const pub = toPublicProject(sub);
        if (pub) delete pub.subProjects;
        return pub;
      })
      .filter(Boolean);
    if (subs.length > 0) out.subProjects = subs;
  }

  return out;
}

/** Serialise a list of project records to their public fields. */
export function toPublicProjects(list) {
  if (!Array.isArray(list)) return [];
  return list.map(toPublicProject).filter(Boolean);
}
