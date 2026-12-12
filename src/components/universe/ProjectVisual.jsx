"use client";

import { useEffect, useRef, useState } from "react";
import IllustrativePreview from "./IllustrativePreview";
import { ImageReveal } from "./motion";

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
 * @param {"aspect" | "fixed" | "fixed-sm" | "cover"} [props.sizing="aspect"] — "fixed"
 *   renders desktop and mobile in the SAME fixed-height frame (h-64, the
 *   Stitch Galaxy Map preview height) so the two previews sit side by
 *   side with balanced proportions and aligned captions; "fixed-sm" is
 *   the same idea at h-56 (the Stitch Visual Gallery card height);
 *   "cover" is the Stitch Project World cover/pair height (h-48 mobile,
 *   h-80 desktop); "aspect" keeps the per-device aspect boxes (16/10
 *   desktop, 9/16 mobile) used by the mobile featured card.
 * @param {function} [props.onExpand] — when provided, the preview becomes
 *   a button that opens the lightbox; omitted for non-expandable uses.
 * @param {boolean} [props.reveal=false] — Stage C: wrap the preview in
 *   the masked screenshot reveal (clip-path, 600ms screenshot token,
 *   V2-B pattern) so a selection change unmasks the new capture in one
 *   coordinated beat with the panel. The reveal plays once per mount —
 *   a screenshot is never animated continuously while being inspected.
 * @param {number} [props.revealDelay=0] — reveal start delay in seconds
 *   (e.g. 0.08 so the mobile shot unmasks just after the desktop one).
 * @param {boolean} [props.playOnMount=false] — forward to ImageReveal:
 *   play the reveal on mount instead of on scroll into view. For
 *   visuals that remount per selection or arrive already in view.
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
  reveal = false,
  revealDelay = 0,
  playOnMount = false,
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

  // No capture wired for this project, or the file failed to load:
  // the honest labelled illustration, never a broken image.
  // With `reveal`, the grid/frame class moves to the ImageReveal wrapper
  // (below) and the illustration itself takes no outer class.
  const visual = (!src || failed) ? (
    <IllustrativePreview
      project={project}
      variant={variant}
      caption={caption}
      className={reveal ? "" : className}
      sizing={sizing}
      onExpand={onExpand}
    />
  ) : (
    <VisualFigure
      frame={frame}
      frameClass={frameClass}
      label={label}
      project={project}
      onExpand={onExpand}
      className={reveal ? "" : className}
    />
  );

  if (reveal) {
    return (
      <ImageReveal delay={revealDelay} playOnMount={playOnMount} className={className}>
        {visual}
      </ImageReveal>
    );
  }

  return visual;
}

function VisualFigure({ frame, frameClass, label, project, onExpand, className }) {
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
