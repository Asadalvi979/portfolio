import { planetHue } from "@/lib/project-links";

/**
 * IllustrativePreview — a LARGE application preview built only from CSS/SVG
 * shapes in the project's own planet hue: a browser/app chrome frame with
 * abstract content blocks (hero band, text lines, cards). It is an
 * illustration, never a screenshot — every instance carries the label
 * "Illustrative preview — not a screenshot" so Stitch-generated art is
 * never presented as a real capture. Real screenshots (local assets only)
 * replace this in a later stage; until then this is the honest visual.
 *
 * @param {object} props
 * @param {object} props.project
 * @param {"desktop" | "mobile"} [props.variant="desktop"]
 * @param {string} [props.caption] — e.g. "Desktop Interface" / "Mobile"
 * @param {string} [props.className]
 */
export default function IllustrativePreview({ project, variant = "desktop", caption, className = "" }) {
  const hue = planetHue(project);
  const isMobile = variant === "mobile";
  const label = caption ?? (isMobile ? "Mobile" : "Desktop Interface");

  return (
    <figure className={className}>
      <div
        aria-hidden="true"
        className={`overflow-hidden rounded-xl border border-universe-outline-variant bg-universe-surface-container-low ${
          isMobile ? "mx-auto aspect-[9/16] w-full max-w-[220px]" : "aspect-[16/10] w-full"
        }`}
      >
        {/* Chrome bar */}
        <div className="flex items-center gap-2 border-b border-universe-outline-variant bg-universe-surface-container px-3 py-2">
          <span className="h-2.5 w-2.5 rounded-full bg-universe-tertiary/70" />
          <span className="h-2.5 w-2.5 rounded-full bg-universe-secondary/70" />
          <span className="h-2.5 w-2.5 rounded-full bg-universe-primary/80" />
          <span className="ml-2 hidden min-w-0 flex-1 truncate rounded-full bg-universe-surface-container-lowest px-3 py-1 font-label text-label-sm text-universe-on-surface-variant sm:block">
            {project?.title ?? "Project"}
          </span>
        </div>
        {/* Abstract app body — hero band, lines, cards in the planet hue */}
        <div className="flex h-full flex-col gap-3 p-4 pb-10">
          <div
            className="h-1/3 w-full rounded-lg"
            style={{ background: `linear-gradient(135deg, hsl(${hue} 70% 55% / 0.55), hsl(${hue} 65% 35% / 0.35))` }}
          />
          <div className="h-2.5 w-3/4 rounded-full bg-universe-on-surface/25" />
          <div className="h-2.5 w-1/2 rounded-full bg-universe-on-surface/15" />
          <div className={`grid gap-3 ${isMobile ? "grid-cols-1" : "grid-cols-3"}`}>
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="rounded-lg border border-universe-outline-variant/70 bg-universe-surface-container p-3"
              >
                <div
                  className="mb-2 h-8 w-8 rounded-full"
                  style={{ background: `hsl(${hue} 70% 55% / 0.5)` }}
                />
                <div className="h-2 w-full rounded-full bg-universe-on-surface/20" />
                <div className="mt-1.5 h-2 w-2/3 rounded-full bg-universe-on-surface/10" />
              </div>
            ))}
          </div>
        </div>
      </div>
      <figcaption className="mt-2 flex flex-wrap items-baseline gap-x-2 font-label text-label-md text-universe-on-surface-variant">
        <span>{label}</span>
        <span className="text-universe-primary">Illustrative preview — not a screenshot</span>
      </figcaption>
    </figure>
  );
}
