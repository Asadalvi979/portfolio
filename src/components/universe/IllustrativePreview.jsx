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
 * @param {"aspect" | "fixed" | "fixed-sm" | "cover"} [props.sizing="aspect"] — see ProjectVisual;
 *   "fixed" (h-64) / "fixed-sm" (h-56) / "cover" (h-48 mobile, h-80
 *   desktop) keep a real screenshot and its illustrative neighbour at
 *   the same height in every pairing.
 * @param {function} [props.onExpand] — when provided, the preview becomes
 *   a button that opens the lightbox.
 */
export default function IllustrativePreview({ project, variant = "desktop", caption, className = "", sizing = "aspect", onExpand }) {
  const hue = planetHue(project);
  const isMobile = variant === "mobile";
  const label = caption ?? (isMobile ? "Mobile" : "Desktop Interface");

  const frameClass =
    sizing === "fixed"
      ? "h-64 w-full"
      : sizing === "fixed-sm"
        ? "h-56 w-full"
        : sizing === "cover"
          ? "h-48 w-full md:h-80"
          : isMobile
            ? "mx-auto aspect-[9/16] w-full max-w-[220px]"
            : "aspect-[16/10] w-full";

  const body = (
    <>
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
      {onExpand ? (
        <span
          aria-hidden="true"
          className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full border border-universe-outline-variant bg-universe-surface-container-lowest/80 text-base leading-none text-universe-on-surface"
        >
          ⤢
        </span>
      ) : null}
    </>
  );

  return (
    <figure className={className}>
      {onExpand ? (
        <button
          type="button"
          onClick={onExpand}
          aria-label={`Expand ${project?.title ?? "project"} ${label.toLowerCase()} preview`}
          className={`relative block w-full cursor-zoom-in overflow-hidden rounded-xl border border-universe-outline-variant bg-universe-surface-container-low text-left transition-colors duration-state-change ease-state-change hover:border-universe-primary/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-universe-primary ${frameClass}`}
        >
          {body}
        </button>
      ) : (
        <div
          aria-hidden="true"
          className={`relative overflow-hidden rounded-xl border border-universe-outline-variant bg-universe-surface-container-low ${frameClass}`}
        >
          {body}
        </div>
      )}
      <figcaption className="mt-2 flex flex-wrap items-baseline gap-x-2 font-label text-label-md text-universe-on-surface-variant">
        <span>{label}</span>
        <span className="text-universe-primary">Illustrative preview — not a screenshot</span>
      </figcaption>
    </figure>
  );
}
