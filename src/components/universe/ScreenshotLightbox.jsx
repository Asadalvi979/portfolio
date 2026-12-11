"use client";

import { useEffect, useRef } from "react";
import IllustrativePreview from "./IllustrativePreview";

/**
 * ScreenshotLightbox — an expanded view of a project preview (Stage 3,
 * Galaxy fidelity round).
 *
 * A plain, robust dialog: click the backdrop or the Close button, or press
 * Escape, to close. Focus moves to the Close button on open and returns
 * to the element that opened the lightbox on close; Tab is kept inside
 * the dialog while it is open. Body scrolling is locked while open.
 * No animation, so prefers-reduced-motion needs no special case.
 *
 * A real screenshot renders large (object-contain, never cropped); a
 * project with no capture renders the same labelled illustrative preview
 * at large size, so the lightbox never invents a screenshot.
 *
 * @param {object} props
 * @param {object|null} props.item — { project, src, alt, label, variant }
 *   or null when closed. `src` null means "illustrative preview".
 * @param {function} props.onClose
 */
export default function ScreenshotLightbox({ item, onClose }) {
  const dialogRef = useRef(null);
  const closeRef = useRef(null);
  const openerRef = useRef(null);

  const open = Boolean(item);

  // Remember the opener and focus the Close button when the dialog opens.
  useEffect(() => {
    if (!open) return undefined;
    openerRef.current = document.activeElement;
    closeRef.current?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
      const opener = openerRef.current;
      if (opener && typeof opener.focus === "function") opener.focus();
    };
  }, [open ]);

  // Escape closes; Tab cycles inside the dialog.
  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab" || !dialogRef.current) return;
      const focusable = dialogRef.current.querySelectorAll(
        'button, [href], [tabindex]:not([tabindex="-1"])'
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const { project, src, alt, label, variant } = item;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8"
      role="dialog"
      aria-modal="true"
      aria-label={`${project?.title ?? "Project"} — ${label ?? "preview"} enlarged`}
    >
      {/* Backdrop — click to close. */}
      <button
        type="button"
        aria-label="Close preview"
        onClick={onClose}
        className="absolute inset-0 cursor-default bg-black/80"
      />
      <div
        ref={dialogRef}
        className="relative flex max-h-full w-full max-w-4xl flex-col gap-3 overflow-auto rounded-xl border border-universe-outline-variant bg-universe-surface-container-lowest p-4 sm:p-6"
      >
        <div className="flex items-center justify-between gap-4">
          <p className="min-w-0 truncate font-label text-label-md text-universe-on-surface-variant">
            <span className="text-universe-primary">{project?.title ?? "Project"}</span>
            {" — "}
            {label ?? "Preview"}
          </p>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-full border border-universe-outline-variant bg-universe-surface-container-high px-4 py-2 font-body text-label-lg text-universe-on-surface transition-colors duration-state-change ease-state-change hover:border-universe-primary hover:text-universe-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-universe-primary"
          >
            <span aria-hidden="true">✕</span> Close
          </button>
        </div>
        {src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={src}
            alt={alt || `${project?.title ?? "Project"} — ${label?.toLowerCase() ?? "preview"}`}
            className="max-h-[75vh] w-full rounded-lg border border-universe-outline-variant bg-universe-surface-container-low object-contain"
          />
        ) : (
          <IllustrativePreview
            project={project}
            variant={variant ?? "desktop"}
            caption={label}
            className="w-full"
          />
        )}
        <p className="font-label text-label-md text-universe-on-surface-variant">
          {src ? "Real screenshot" : "Illustrative preview — not a screenshot"}
          {" · Press Escape or click outside to close."}
        </p>
      </div>
    </div>
  );
}
