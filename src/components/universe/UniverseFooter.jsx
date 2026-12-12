import Link from "next/link";
import { AmbientMotionToggle } from "./motion/MotionProvider";

/**
 * UniverseFooter — the shared Digital Universe footer, slim one-row form
 * from the Stitch screens: the identity line on the left, three links on
 * the right (Projects / Send Signal / Résumé). The earlier two-tier block
 * (brand card + email + social icons + Destinations column + © bar +
 * "Back to Origin") is gone — it added visual weight at the bottom of
 * every page and the screens have none of it. Contact details live on
 * The Signal page, not in the footer; nothing here is data-driven, so no
 * props are needed.
 */
export default function UniverseFooter() {
  return (
    <footer className="relative z-20 w-full border-t border-universe-outline-variant/50 bg-universe-surface-container-lowest/90">
      <div className="mx-auto flex max-w-universe-outer flex-col items-start justify-between gap-3 px-5 py-5 sm:flex-row sm:items-center lg:px-12">
        <p className="font-body text-body-sm text-universe-on-surface-variant">
          Asadullah Sadiq · Software Engineering Student at Riphah
          International University · Sahiwal, Pakistan
        </p>
        <nav aria-label="Footer" className="flex flex-wrap items-center gap-6">
          <Link
            href="/projects"
            className="inline-flex min-h-[44px] items-center font-body text-body-md text-universe-on-surface-variant transition-colors duration-state-change ease-state-change hover:text-universe-primary"
          >
            Projects
          </Link>
          <Link
            href="/contact"
            className="inline-flex min-h-[44px] items-center font-body text-body-md text-universe-on-surface-variant transition-colors duration-state-change ease-state-change hover:text-universe-primary"
          >
            Send Signal
          </Link>
          <Link
            href="/resume"
            className="inline-flex min-h-[44px] items-center font-body text-body-md text-universe-on-surface-variant transition-colors duration-state-change ease-state-change hover:text-universe-primary"
          >
            Résumé
          </Link>
          {/*
            Stage A: the ambient-motion pause control, placed discreetly
            among the footer links in the same quiet style. It freezes /
            resumes decorative motion (stars, nebula, orbital drift) and
            hides itself when the OS prefers reduced motion.
          */}
          <AmbientMotionToggle />
        </nav>
      </div>
    </footer>
  );
}
