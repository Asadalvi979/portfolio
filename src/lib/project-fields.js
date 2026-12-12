/**
 * Optional project fields (Stage 6) — shared sanitizer for the projects API.
 *
 * The Project World template (src/app/projects/[id]/ProjectDetailClient.jsx)
 * renders these fields ONLY when present in the record; nothing is invented
 * when a field is absent. The dashboard exposes them as optional inputs.
 *
 *   problem, problemTitle, solution, solutionTitle (strings)
 *   features (array of strings, or { title, description } objects)
 *   role, context (strings)
 *   screenshots (array of local-path strings, or
 *     { src, device, alt, caption } objects; device is "desktop" | "mobile")
 *   image (string, local path only)
 *
 * Rules, in the same light style as the rest of the projects API (no
 * required-field changes, no rejection of existing records):
 * - A field is only touched when present in the request body; records that
 *   lack a field keep lacking it.
 * - Empty / invalid values become null (strings, image) or [] (arrays) so a
 *   bad value can never be stored and a cleared form field clears the record.
 * - `image` and screenshot `src` values must be local paths (starting with
 *   "/" but not "//"); external URLs are dropped, never stored — the site
 *   never hotlinks images.
 * - `technologies` is normalised to an array of trimmed strings (see
 *   normalizeTechnologies): a missing / null / string value becomes [] or
 *   a split list, so a bad value can never be stored and a cleared form
 *   field clears the record.
 * - Unknown fields pass through untouched, exactly as before.
 */
const OPTIONAL_STRING_FIELDS = [
  "problem",
  "problemTitle",
  "solution",
  "solutionTitle",
  "role",
  "context",
];

function cleanString(value) {
  return typeof value === "string" ? value.trim() : "";
}

function isLocalPath(value) {
  return (
    typeof value === "string" && value.startsWith("/") && !value.startsWith("//")
  );
}

/** Normalise one features entry to a string, an object, or null. */
function cleanFeature(entry) {
  if (typeof entry === "string") {
    const text = entry.trim();
    return text === "" ? null : text;
  }
  if (entry && typeof entry === "object") {
    const title = cleanString(entry.title);
    const description = cleanString(entry.description);
    if (title === "" && description === "") return null;
    return title === "" ? description : { title, description };
  }
  return null;
}

/** Normalise one screenshots entry to an object, or null. */
function cleanScreenshot(entry) {
  let src = null;
  let device = "desktop";
  let alt = "";
  let caption = "";
  if (typeof entry === "string") {
    src = entry;
  } else if (entry && typeof entry === "object") {
    src = entry.src;
    device = entry.device === "mobile" ? "mobile" : "desktop";
    alt = cleanString(entry.alt);
    caption = cleanString(entry.caption);
  } else {
    return null;
  }
  if (!isLocalPath(src)) return null;
  return { src, device, alt, caption };
}

/**
 * Normalise a `technologies` value to an array of trimmed, non-empty
 * strings. Accepts the stored array form, a comma-separated string (the
 * dashboard form's input shape), and anything else — missing, null, a
 * number, an object — as []. Non-string entries inside an array are
 * dropped, so a record can never carry a value the renderers cannot map
 * over. Used by the API sanitizer, the dashboard, and the public-field
 * serializer alike, so all three agree on the shape.
 */
export function normalizeTechnologies(value) {
  if (typeof value === "string") {
    return value
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
  }
  if (!Array.isArray(value)) return [];
  return value
    .filter((t) => typeof t === "string")
    .map((t) => t.trim())
    .filter(Boolean);
}

export function sanitizeProjectFields(body) {
  if (!body || typeof body !== "object") return {};
  const out = {};

  // `technologies` is the field the dashboard list/edit form assumes is an
  // array (Stage 8 report): a record that lacks it, or stores a string /
  // null / non-string entries, crashed `startEdit` (.join) and the list
  // (.map). Normalise here so a bad value can never be stored, exactly
  // like the optional fields below.
  if ("technologies" in body) {
    out.technologies = normalizeTechnologies(body.technologies);
  }

  for (const field of OPTIONAL_STRING_FIELDS) {
    if (field in body) {
      const value = cleanString(body[field]);
      out[field] = value === "" ? null : value;
    }
  }

  if ("features" in body) {
    out.features = Array.isArray(body.features)
      ? body.features.map(cleanFeature).filter(Boolean)
      : [];
  }

  if ("image" in body) {
    out.image = isLocalPath(body.image) ? body.image : null;
  }

  if ("screenshots" in body) {
    out.screenshots = Array.isArray(body.screenshots)
      ? body.screenshots.map(cleanScreenshot).filter(Boolean)
      : [];
  }

  return out;
}
