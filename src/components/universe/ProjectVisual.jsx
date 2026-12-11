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
 */
export default function ProjectVisual({
  project,
  src,
  alt,
  variant = "desktop",
  caption,
  className = "",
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
      />
    );
  }

  return (
    <figure className={className}>
      <div
        className={`overflow-hidden rounded-xl border border-universe-outline-variant bg-universe-surface-container-low ${
          isMobile ? "mx-auto aspect-[9/16] w-full max-w-[220px]" : "aspect-[16/10] w-full"
        }`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          ref={imgRef}
          src={src}
          alt={alt || `${project?.title ?? "Project"} — ${label.toLowerCase()}`}
          onError={() => setFailed(true)}
          className="h-full w-full object-cover object-top"
        />
      </div>
      <figcaption className="mt-2 flex flex-wrap items-baseline gap-x-2 font-label text-label-md text-universe-on-surface-variant">
        <span>{label}</span>
        <span className="text-universe-primary">Real screenshot</span>
      </figcaption>
    </figure>
  );
}
