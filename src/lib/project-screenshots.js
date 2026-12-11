/**
 * Known real screenshots (Stage B) — the real interface captures for the
 * projects that have them, keyed by normalised project title.
 *
 * The PNGs live at public/projects/*.png once the owner drops them into
 * the repo (see the Stage B ZIP:
 * ~/workspace/digital-universe-work/screenshots/
 * digital-universe-project-screenshots.zip). Until then the files do not
 * exist and every slot falls back to the labelled illustrative preview —
 * see src/components/universe/ProjectVisual.jsx. Nothing here invents a
 * screenshot: FoodLynk and rgb-color-screen have no live site and no
 * captures, so they have no entry and keep their illustrative previews.
 *
 * Destination paths (do not rename):
 *   public/projects/campnect-desktop.png
 *   public/projects/campnect-mobile.png
 *   public/projects/campnect-login-desktop.png
 *   public/projects/green-mart-desktop.png
 *   public/projects/green-mart-mobile.png
 *
 * The map is keyed by title, not id, so it works for records from either
 * data source (local src/data/projects.json fallback in dev, production
 * Redis in prod) without inventing or duplicating project records.
 */

const KNOWN_SCREENSHOTS = {
  campnect: {
    image: "/projects/campnect-desktop.png",
    screenshots: [
      {
        src: "/projects/campnect-desktop.png",
        device: "desktop",
        alt: "CampNect — desktop home view",
        caption: "Desktop — home",
      },
      {
        src: "/projects/campnect-login-desktop.png",
        device: "desktop",
        alt: "CampNect — desktop sign-in view",
        caption: "Desktop — sign in",
      },
      {
        src: "/projects/campnect-mobile.png",
        device: "mobile",
        alt: "CampNect — mobile view",
        caption: "Mobile",
      },
    ],
  },
  "green mart": {
    image: "/projects/green-mart-desktop.png",
    screenshots: [
      {
        src: "/projects/green-mart-desktop.png",
        device: "desktop",
        alt: "Green Mart — desktop storefront view",
        caption: "Desktop — storefront",
      },
      {
        src: "/projects/green-mart-mobile.png",
        device: "mobile",
        alt: "Green Mart — mobile view",
        caption: "Mobile",
      },
    ],
  },
};

/**
 * Title alias: the Stitch card title is "Green Mart Grocery", while the
 * stored record may be titled "Green Mart" — both forms map to the same
 * real captures, so the screenshots never silently fall back to the
 * illustration over a title spelling.
 */
KNOWN_SCREENSHOTS["green mart grocery"] = KNOWN_SCREENSHOTS["green mart"];

function normaliseTitle(value) {
  return typeof value === "string" ? value.trim().toLowerCase() : "";
}

/**
 * Fill in a project's image/screenshots from the known-captures map when
 * the record does not already define them. A record value always wins —
 * if the owner later sets image/screenshots via the dashboard, this never
 * overwrites them. Returns a shallow copy; the original record is untouched.
 */
export function withKnownScreenshots(project) {
  if (!project || typeof project !== "object") return project;
  const known = KNOWN_SCREENSHOTS[normaliseTitle(project.title)];
  if (!known) return project;
  const out = { ...project };
  if (typeof out.image !== "string" || out.image.trim() === "") {
    out.image = known.image;
  }
  if (!Array.isArray(out.screenshots) || out.screenshots.length === 0) {
    out.screenshots = known.screenshots;
  }
  return out;
}

/**
 * First screenshot src for a serialised public project and device
 * ("desktop" | "mobile"), or null when the project has none. Callers pass
 * the result to ProjectVisual, which falls back to the illustrative
 * preview when the file is absent.
 */
export function firstScreenshotSrc(project, device) {
  if (!project || typeof project !== "object") return null;
  const wanted = device === "mobile" ? "mobile" : "desktop";
  const shots = Array.isArray(project.screenshots) ? project.screenshots : [];
  const match = shots.find((s) => s && s.device === wanted && typeof s.src === "string");
  if (match) return match.src;
  // No screenshot of the wanted device: the cover image is the desktop
  // capture for projects that have one.
  if (wanted === "desktop" && typeof project.image === "string") return project.image;
  return null;
}
