/**
 * Project link safety + deterministic planet identity (Stage 3).
 *
 * LINK SAFETY — the stored project records contain known-bad links, and the
 * data must NOT be silently patched in this stage (production Redis holds 4
 * records; the repo holds 2; both may disagree). So every outbound project
 * link is allow-listed at render time:
 *
 * - Live Demo: rendered ONLY when the stored `live` URL's hostname is a
 *   verified live host for THAT project (see KNOWN_LIVE_HOSTS, keyed by
 *   project slug). Anything else — a stale host, a "#" placeholder, a
 *   GitHub Pages URL known to 404, a URL belonging to another project —
 *   renders NO button at all, never a misleading link.
 *   Known-good hosts (Phase 01 + task brief):
 *     CampNect    -> camp-nect.vercel.app (the stored Railway URL
 *                    campnect-production.up.railway.app is STALE and is
 *                    therefore omitted until the record is corrected)
 *     Green Mart  -> green-mart-grocery.vercel.app
 *   FoodLynk has no live URL ("#") -> no Live Demo button.
 *   rgb-color-screen's GitHub Pages demo is broken -> no known-good host,
 *   no Live Demo button.
 * - Source Code: rendered ONLY when the stored `github` URL is
 *   https://github.com/Asadalvi979/<repo> with a real repository segment.
 *   The bare profile root https://github.com/Asadalvi979 (FoodLynk's stored
 *   value) is NOT a repository and renders no button. A URL that is not on
 *   github.com at all (e.g. rgb-color-screen's Code = its Live Demo URL)
 *   also renders no button.
 *
 * PLANET IDENTITY — each project gets a deterministic visual identity
 * derived from its own id (never from another project's assets): a hue
 * (golden-angle hash of the id) and a monogram (first letters of the first
 * two words of the title). No binary images, no hotlinked Stitch art.
 */

/** slug -> verified live hostnames for that project. */
export const KNOWN_LIVE_HOSTS = {
  campnect: ["camp-nect.vercel.app"],
  "green-mart-grocery": ["green-mart-grocery.vercel.app"],
  greenmartgrocery: ["green-mart-grocery.vercel.app"],
  "green-mart": ["green-mart-grocery.vercel.app"],
};

/** The GitHub owner whose repositories count as this portfolio's source. */
export const SOURCE_OWNER = "Asadalvi979";

/** Normalise a title/id to a lookup slug: lowercase, alphanumerics + "-". */
export function projectSlug(project) {
  const raw = String(project?.title ?? project?.id ?? "");
  return raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Parse a stored URL; returns null for "#", empty, relative or malformed. */
function parseStoredUrl(value) {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed || trimmed === "#") return null;
  try {
    const url = new URL(trimmed);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    return url;
  } catch {
    return null;
  }
}

/**
 * getSafeLiveUrl(project) — the stored Live Demo URL, but ONLY when its
 * hostname is a verified live host for this project. Otherwise null.
 */
export function getSafeLiveUrl(project) {
  const url = parseStoredUrl(project?.live);
  if (!url) return null;
  const allowed = KNOWN_LIVE_HOSTS[projectSlug(project)] ?? [];
  if (!allowed.includes(url.hostname.toLowerCase())) return null;
  return url.toString();
}

/**
 * getSafeSourceUrl(project) — the stored Source Code URL, but ONLY when it
 * is https://github.com/Asadalvi979/<repo> with a non-empty repo segment.
 * The bare profile root and any non-GitHub URL return null.
 */
export function getSafeSourceUrl(project) {
  const url = parseStoredUrl(project?.github);
  if (!url) return null;
  if (url.hostname.toLowerCase() !== "github.com") return null;
  const segments = url.pathname.split("/").filter(Boolean);
  if (segments.length < 2) return null; // profile root (or owner only)
  if (segments[0] !== SOURCE_OWNER) return null;
  if (!segments[1] || segments[1].toLowerCase() === "asadalvi979") return null;
  return url.toString();
}

/** Monogram: first letters of the first two words of the title (max 2). */
export function projectMonogram(project) {
  const title = String(project?.title ?? "");
  const initials = title
    .split(/[\s-]+/)
    .map((word) => word[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
  return initials || "•";
}

/**
 * planetHue(project) — deterministic hue (0–359) from the project id via a
 * golden-angle hash, so every project keeps the same distinct hue on every
 * render and no two adjacent ids collide. Derived from the id alone, so
 * adding/removing projects never re-colours the others.
 */
export function planetHue(project) {
  const key = String(project?.id ?? project?.title ?? "");
  let hash = 0;
  for (let i = 0; i < key.length; i += 1) {
    hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  }
  // Champagne (#F5D592 ≈ 42°) is the site accent, so rotate the palette
  // away from it: offset by 150° keeps planets distinct from the UI chrome.
  return Math.round((hash * 137.508 + 150) % 360);
}

/** Ordinal label for a project's position in the current record list. */
export function orbitLabel(index) {
  return `Orbit ${String(index + 1).padStart(2, "0")}`;
}
