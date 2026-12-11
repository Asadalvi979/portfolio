"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { MOTION, revealDelay, useReducedMotion } from "@/lib/universe-motion";
import { getNavLinks } from "./destinations";

/**
 * UniverseNav — the shared Digital Universe header.
 *
 * From the screens: sticky top bar, hairline bottom border, 36px
 * champagne-ringed "AS" monogram + "Asadullah Sadiq" / "Digital Universe"
 * wordmark, Lato-bold nav links, active item in champagne with a 2px
 * champagne underline.
 *
 * Deviations from the Stitch screens, by brief:
 * - Mobile uses a full-screen animated overlay menu (hamburger trigger)
 *   instead of the screens' horizontally scrollable nav row: the row hid
 *   destinations off-screen with no affordance, and the overlay is the
 *   accessible pattern (Escape to close, focus returned to the trigger).
 * - Skills is NOT a nav link in Stage 2 (it lives in the UniverseMap;
 *   its full screen is a later stage). Journal appears only when
 *   `hasJournal` is true (see src/lib/journal.js).
 *
 * Theme: NO theme toggle is rendered. Dark is the approved primary theme
 * and the universe tokens are dark-only — the old ThemeToggle flips the
 * `dark` class on <html>, which would put the light old-page palette
 * against dark-only universe surfaces. The toggle component is left in
 * place (src/components/ThemeToggle.jsx) for a later stage to revisit if
 * a light universe theme is ever designed; until then the header stays
 * dark-only by design.
 */

function MapIcon({ className = "" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="3.2" />
      <ellipse cx="12" cy="12" rx="9" ry="3.8" transform="rotate(-24 12 12)" />
      <ellipse cx="12" cy="12" rx="9" ry="3.8" transform="rotate(24 12 12)" />
    </svg>
  );
}

function isActive(pathname, href) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function UniverseNav({ hasJournal = false }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const triggerRef = useRef(null);
  const panelRef = useRef(null);
  const reducedMotion = useReducedMotion();
  const links = getNavLinks({ hasJournal });

  const close = useCallback(() => setOpen(false), []);

  // Close on route change.
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // Escape closes; focus returns to the trigger. Light focus trap: Tab
  // cycles inside the overlay while it is open.
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        close();
        return;
      }
      if (event.key !== "Tab" || !panelRef.current) return;
      const focusable = panelRef.current.querySelectorAll(
        'a[href], button:not([disabled])'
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
  }, [open, close]);

  // Focus the first link when the menu opens; return focus to the trigger
  // when it closes (but not on first mount, when it was never open).
  const wasOpenRef = useRef(false);
  useEffect(() => {
    if (open) {
      wasOpenRef.current = true;
      const first = panelRef.current?.querySelector("a[href]");
      first?.focus();
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
      if (wasOpenRef.current) {
        wasOpenRef.current = false;
        triggerRef.current?.focus();
      }
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [open ]);

  return (
    <>
      <header className="sticky top-0 z-30 w-full border-b border-universe-outline-variant/50 bg-universe-surface-container-lowest/90 backdrop-blur">
        <div className="mx-auto flex max-w-universe-outer items-center justify-between gap-6 px-5 py-4 lg:px-12">
          <Link
            href="/"
            className="flex items-center gap-2.5 text-universe-on-surface transition-colors duration-state-change ease-state-change hover:text-universe-primary"
            aria-label="Asadullah Sadiq — back to the Origin"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-universe-primary/40 bg-universe-surface-container-high font-headline text-title-md text-universe-primary">
              AS
            </span>
            <span className="flex flex-col leading-none">
              <span className="font-title text-title-md text-universe-on-surface">
                Asadullah Sadiq
              </span>
              <span className="hidden font-label text-label-sm text-universe-on-surface-variant sm:block">
                Digital Universe
              </span>
            </span>
          </Link>

          <nav aria-label="Primary destinations" className="hidden items-center gap-6 lg:flex">
            {links.map((link) => {
              const active = isActive(pathname, link.href);
              return (
                <Link
                  key={link.key}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={`inline-flex min-h-[44px] items-center border-b-2 pb-1 font-body text-label-lg transition-colors duration-state-change ease-state-change ${
                    active
                      ? "border-universe-primary text-universe-primary"
                      : "border-transparent text-universe-on-surface-variant hover:text-universe-on-surface"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="hidden items-center gap-3 lg:flex">
            <Link
              href="/resume"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-universe-outline-variant bg-universe-surface-container-high px-4 py-2 font-body text-label-lg text-universe-on-surface transition-colors duration-state-change ease-state-change hover:border-universe-primary hover:text-universe-primary"
            >
              Résumé
            </Link>
            <Link
              href="/#destinations"
              aria-label="Universe Map — jump to the destination selector on the Origin"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-universe-outline-variant bg-universe-surface-container-low text-universe-primary transition-colors duration-state-change ease-state-change hover:border-universe-primary"
            >
              <MapIcon className="h-5 w-5" />
            </Link>
          </div>

          <div className="flex items-center gap-3 lg:hidden">
            <Link
              href="/#destinations"
              aria-label="Universe Map — jump to the destination selector on the Origin"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-universe-outline-variant bg-universe-surface-container-low text-universe-primary transition-colors duration-state-change ease-state-change hover:border-universe-primary"
            >
              <MapIcon className="h-5 w-5" />
            </Link>
            <button
              ref={triggerRef}
              type="button"
              onClick={() => setOpen(true)}
              aria-expanded={open}
              aria-controls="universe-mobile-menu"
              aria-label="Open menu"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-universe-outline-variant bg-universe-surface-container-low text-universe-on-surface transition-colors duration-state-change ease-state-change hover:border-universe-primary hover:text-universe-primary"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="h-5 w-5" aria-hidden="true">
                <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="universe-mobile-menu"
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            className="fixed inset-0 z-50 flex flex-col bg-universe-surface-container-lowest/95 backdrop-blur"
            initial={reducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reducedMotion ? undefined : { opacity: 0 }}
            transition={{ duration: MOTION.surfaceEnter.duration, ease: MOTION.surfaceEnter.ease }}
          >
            <div className="flex items-center justify-between px-5 py-4">
              <span className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-full border border-universe-primary/40 bg-universe-surface-container-high font-headline text-title-md text-universe-primary">
                  AS
                </span>
                <span className="font-title text-title-md text-universe-on-surface">
                  Asadullah Sadiq
                </span>
              </span>
              <button
                type="button"
                onClick={close}
                aria-label="Close menu"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-universe-outline-variant bg-universe-surface-container-low text-universe-on-surface transition-colors duration-state-change ease-state-change hover:border-universe-primary hover:text-universe-primary"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="h-5 w-5" aria-hidden="true">
                  <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
                </svg>
              </button>
            </div>

            <nav aria-label="Mobile destinations" className="flex flex-1 flex-col justify-center gap-2 px-5">
              {[...links, { key: "resume", label: "Résumé", href: "/resume" }].map((link, i) => {
                const active = isActive(pathname, link.href);
                return (
                  <motion.div
                    key={link.key}
                    initial={reducedMotion ? false : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: MOTION.surfaceEnter.duration,
                      ease: MOTION.surfaceEnter.ease,
                      delay: reducedMotion ? 0 : revealDelay(i),
                    }}
                  >
                    <Link
                      href={link.href}
                      aria-current={active ? "page" : undefined}
                      onClick={close}
                      className={`flex items-center justify-between rounded-xl border px-5 py-4 font-headline text-headline-md transition-colors duration-state-change ease-state-change ${
                        active
                          ? "border-universe-primary/50 bg-universe-surface-container-low text-universe-primary"
                          : "border-universe-outline-variant bg-universe-surface-container-low text-universe-on-surface hover:border-universe-primary"
                      }`}
                    >
                      {link.label}
                      <span aria-hidden="true" className="font-label text-label-md text-universe-on-surface-variant">
                        {String(i + 1).padStart(2, "0")} →
                      </span>
                    </Link>
                  </motion.div>
                );
              })}
            </nav>

            <p className="px-5 pb-8 text-center font-body text-body-sm text-universe-on-surface-variant">
              Software Engineering Student · Riphah International University
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
