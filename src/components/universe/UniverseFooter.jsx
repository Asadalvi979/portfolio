import Link from "next/link";
import { FiGithub, FiMail } from "react-icons/fi";
import { FaWhatsapp } from "react-icons/fa";
import { getFooterLinks } from "./destinations";

/**
 * UniverseFooter — the shared Digital Universe footer.
 *
 * From the screens: hairline top border, left identity line
 * ("Asadullah Sadiq · Software Engineering Student at Riphah International
 * University · Sahiwal, Pakistan"), right destination links, copyright
 * line, "back to origin" link.
 *
 * Content truth: every contact detail and social link comes from the
 * `profile` / `socials` props, which the root layout reads from
 * src/data/profile.json + src/data/socials.json (Redis in production).
 * NOTHING here comes from the Stitch screens: the screens' email
 * contact@asadullahsadiq.me is unverified (the verified address on record
 * is asadullahsadiqalvi@gmail.com), and their GitHub/LinkedIn rows point
 * at generic homepages. Only the socials the owner actually lists are
 * rendered, with their real URLs.
 *
 * Journal appears in the destination links only when `hasJournal` is true
 * (see src/lib/journal.js).
 */

const SOCIAL_ICONS = {
  github: FiGithub,
  whatsapp: FaWhatsapp,
  mail: FiMail,
  email: FiMail,
};

const FALLBACK_PROFILE = {
  name: "Asadullah Sadiq",
  email: "asadullahsadiqalvi@gmail.com",
  location: "Sahiwal, Punjab, Pakistan",
};

export default function UniverseFooter({ profile, socials, hasJournal = false }) {
  const year = new Date().getFullYear();
  const safeProfile = { ...FALLBACK_PROFILE, ...(profile ?? {}) };
  const safeSocials = Array.isArray(socials) ? socials : [];
  const links = getFooterLinks({ hasJournal });

  return (
    <footer className="relative z-20 w-full border-t border-universe-outline-variant/50 bg-universe-surface-container-lowest/90">
      <div className="mx-auto flex max-w-universe-outer flex-col gap-6 px-5 py-8 lg:flex-row lg:items-start lg:justify-between lg:px-12">
        <div className="flex max-w-md flex-col gap-3">
          <Link
            href="/"
            className="flex items-center gap-2.5 text-universe-on-surface transition-colors duration-state-change ease-state-change hover:text-universe-primary"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-full border border-universe-primary/40 bg-universe-surface-container-high font-headline text-title-md text-universe-primary">
              AS
            </span>
            <span className="flex flex-col leading-none">
              <span className="font-title text-title-md text-universe-on-surface">
                Asadullah Sadiq
              </span>
              <span className="font-label text-label-sm text-universe-on-surface-variant">
                Digital Universe
              </span>
            </span>
          </Link>
          <p className="font-body text-body-sm text-universe-on-surface-variant">
            Asadullah Sadiq · Software Engineering Student at Riphah
            International University · Sahiwal, Pakistan
          </p>
          <p className="font-body text-body-sm text-universe-on-surface-variant">
            <a
              href={`mailto:${safeProfile.email}`}
              className="text-universe-on-surface transition-colors duration-state-change ease-state-change hover:text-universe-primary"
            >
              {safeProfile.email}
            </a>
          </p>
          <div className="flex items-center gap-3 pt-1">
            {safeSocials.map((social) => {
              const Icon = SOCIAL_ICONS[(social.icon ?? "").toLowerCase()];
              if (!Icon || !social.url) return null;
              return (
                <a
                  key={social.label}
                  href={social.url}
                  target={social.url.startsWith("mailto:") ? undefined : "_blank"}
                  rel={social.url.startsWith("mailto:") ? undefined : "noreferrer"}
                  aria-label={social.label}
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-universe-outline-variant bg-universe-surface-container-low text-universe-primary transition-colors duration-state-change ease-state-change hover:border-universe-primary"
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </a>
              );
            })}
          </div>
        </div>

        <nav aria-label="Footer destinations" className="flex flex-col gap-2">
          <span className="font-label text-label-md text-universe-on-surface-variant">
            Destinations
          </span>
          {links.map((link) => (
            <Link
              key={link.key}
              href={link.href}
              className="inline-flex min-h-[44px] w-fit items-center font-body text-body-md text-universe-on-surface-variant transition-colors duration-state-change ease-state-change hover:text-universe-primary"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>

      <div className="border-t border-universe-outline-variant/50">
        <div className="mx-auto flex max-w-universe-outer flex-col items-center justify-between gap-3 px-5 py-5 sm:flex-row lg:px-12">
          <p className="font-body text-body-sm text-universe-on-surface-variant">
            © {year} Asadullah Sadiq · Sahiwal, Pakistan
          </p>
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center font-label text-label-md text-universe-on-surface-variant transition-colors duration-state-change ease-state-change hover:text-universe-primary"
          >
            ↑ Back to Origin
          </Link>
        </div>
      </div>
    </footer>
  );
}
