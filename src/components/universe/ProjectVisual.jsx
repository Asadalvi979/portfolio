"use client";

import { useEffect, useRef, useState } from "react";
import IllustrativePreview from "./IllustrativePreview";

/**
 * ProjectVisual — a real project screenshot with a graceful fallback
 * (Stage B).
 *
 * Shows the real capture at `src` when the file exists. When `src` is
 * absent, or the file 404s / fails to load (the PNGs are not in the repo
 * yet — the owner drops them into public/projects/ from the Stage B ZIP),
 * the image swaps to the labelled IllustrativePreview instead. The page
 * NEVER shows a broken-image icon: the swap happens in the img onError
 * handler AND in a post-mount check — onError alone is not enough,
 * because a server-rendered img whose file 404s can fire its error
 * before React hydrates and attaches the handler (verified live: onError
 * missed the failure on first paint, the ref check catches it). The
 * fallback keeps the same aspect ratio so the layout does not shift.
 *
 * @param {object} props
 * @param {object} props.project — the project record (for the fallback preview)
 * @param {string|null} [props.src] — local screenshot path, e.g. "/projects/campnect-desktop.png"
 * @param {string} [props.alt]
 * @param {"desktop" | "mobile"} [props.variant="desktop"]
 * @param {string} [props.caption] — e.g. "Desktop Interface" / "Mobile"
 * @param {string} [props.className]
 * @param {"aspect" | "fixed"} [props.sizing="aspect"] — "fixed" renders
 *   desktop and mobile in the SAME fixed-height frame (h-60) so the two
 *   previews sit side by side with balanced proportions and aligned
 *   captions; "aspect" keeps the per-device aspect boxes (16/10 desktop,
 *   9/16 mobile) used by the gallery.
 * @param {function} [props.onExpand] — when provided, the preview becomes
 *   a button that opens the lightbox; omitted for non-expandable uses.
 */
export default function ProjectVisual({
  project,
  src,
  alt,
  variant = "desktop",
  caption,
  className = "",
  sizing = "aspect",
  onExpand,
}) {
  const [failed, setFailed] = useState(false);
  const imgRef = useRef(null);
  const isMobile = variant === "mobile";
  const label = caption ?? (isMobile ? "Mobile" : "Desktop Interface");

  // Post-mount check: a server-rendered img that 404s can fail before
  // hydration attaches onError, so re-check the already-loaded element.
  // Reset when the src changes so a new capture gets its own attempt.
  useEffect(() => {
    setFailed(false);
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth === 0) setFailed(true);
  }, [src]);

  // No capture wired for this project, or the file failed to load:
  // the honest labelled illustration, never a broken image.
  if (!src || failed) {
    return (
      <IllustrativePreview
        project={project}
        variant={variant}
        caption={caption}
        className={className}
        sizing={sizing}
        onExpand={onExpand}
      />
    );
  }

  const frameClass =
    sizing === "fixed"
      ? "h-60 w-full"
      : isMobile
        ? "mx-auto aspect-[9/16] w-full max-w-[220px]"
        : "aspect-[16/10] w-full";

  const frame = (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        ref={imgRef}
        src={src}
        alt={alt || `${project?.title ?? "Project"} — ${label.toLowerCase()}`}
        onError={() => setFailed(true)}
        className="h-full w-full object-cover object-top"
      />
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
          className={`relative block cursor-zoom-in overflow-hidden rounded-xl border border-universe-outline-variant bg-universe-surface-container-low transition-colors duration-state-change ease-state-change hover:border-universe-primary/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-universe-primary ${frameClass}`}
        >
          {frame}
        </button>
      ) : (
        <div
          className={`relative overflow-hidden rounded-xl border border-universe-outline-variant bg-universe-surface-container-low ${frameClass}`}
        >
          {frame}
        </div>
      )}
      <figcaption className="mt-2 flex flex-wrap items-baseline gap-x-2 font-label text-label-md text-universe-on-surface-variant">
        <span>{label}</span>
        <span className="text-universe-primary">Real screenshot</span>
      </figcaption>
    </figure>
  );
}
