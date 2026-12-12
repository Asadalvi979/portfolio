/**
 * Shared Digital Universe destinations.
 *
 * One definition feeds the desktop nav, the mobile menu, the footer and the
 * Origin's UniverseMap, so a destination can never exist in one place and
 * be missing (or mislinked) in another. Every href is a real Next.js route
 * that exists in `src/app`:
 *
 *   /            The Origin        /projects    Project Galaxy
 *   /skills      Skill Constellation /experience  The Journey
 *   /about       Personal World     /contact     The Signal
 *   /blog        The Journal (conditional)  /resume      Résumé
 *
 * Journal rule: `/blog` is appended ONLY when `hasJournal` is true (see
 * `src/lib/journal.js` — published-post count from posts.json). At 0
 * published posts the Journal destination does not exist anywhere.
 *
 * Screen-vs-reality notes:
 * - The Stitch screens label the first destination "Primary Galaxy" and
 *   caption it "CampNect, FoodLynk & more" — that caption is only true
 *   because projects.json currently holds exactly CampNect + FoodLynk.
 *   It is built from the live project titles by callers that pass
 *   `projectTitles` to getUniverseDestinations (Stage 7); with no live
 *   titles the caption falls back to the generic "Full-stack web
 *   applications" so it never names projects that do not exist.
 * - The screens' Journey caption "Riphah & Industry Internships" is kept
 *   verbatim. No dates, employer names or counts are invented (Phase 01
 *   F-08: the internship has no dates on record).
 * - Accents follow the screens: Projects = champagne primary (the
 *   strongest/most prominent destination), Skills = celestial blue,
 *   Journey = starlight silver, About/Contact = champagne.
 */

export const DESTINATION_ACCENTS = {
  primary: {
    eyebrow: "text-universe-primary",
    border: "hover:border-universe-primary",
    ring: "border-universe-primary/50",
    disc: "bg-universe-primary/15 border-universe-primary/50 text-universe-primary",
    orb: "from-universe-primary/80 via-universe-primary-container/60 to-universe-secondary/40",
  },
  secondary: {
    eyebrow: "text-universe-secondary",
    border: "hover:border-universe-secondary",
    ring: "border-universe-secondary/40",
    disc: "bg-universe-secondary-container/60 border-universe-secondary/50 text-universe-secondary",
    orb: "from-universe-secondary/80 via-universe-secondary-container/60 to-universe-tertiary/40",
  },
  tertiary: {
    eyebrow: "text-universe-tertiary",
    border: "hover:border-universe-tertiary",
    ring: "border-universe-tertiary/40",
    disc: "bg-universe-tertiary-container/20 border-universe-tertiary/50 text-universe-tertiary",
    orb: "from-universe-tertiary/70 via-universe-tertiary-container/50 to-universe-secondary/30",
  },
};

/** All map destinations, in screen order. Journal appended last when live. */
/**
 * Build the Project Galaxy caption from live project titles:
 * "A & B" for two, "A, B & more" above two, generic fallback at zero.
 */
function projectCaption(titles) {
  const names = (Array.isArray(titles) ? titles : []).filter(
    (t) => typeof t === "string" && t.trim()
  );
  if (names.length === 0) return "Full-stack web applications";
  if (names.length <= 2) return names.join(" & ");
  return `${names.slice(0, 2).join(", ")} & more`;
}

/** All map destinations, in screen order. Journal appended last when live. */
export function getUniverseDestinations({ hasJournal = false, projectTitles = [] } = {}) {
  const destinations = [
    {
      key: "projects",
      index: "01",
      eyebrow: "Primary Galaxy",
      title: "Projects",
      caption: projectCaption(projectTitles),
      href: "/projects",
      accent: "primary",
      featured: true,
      position:
        "lg:absolute lg:left-0 lg:top-6 lg:max-w-[300px]",
    },
    {
      key: "skills",
      index: "02",
      eyebrow: "Constellation",
      title: "Skills",
      caption: "Frontend, Backend & Tools",
      href: "/skills",
      accent: "secondary",
      position:
        "lg:absolute lg:right-0 lg:top-10 lg:max-w-[280px]",
    },
    {
      key: "journey",
      index: "03",
      eyebrow: "Orbital Path",
      title: "Journey",
      caption: "Riphah & Industry Internships",
      href: "/experience",
      accent: "tertiary",
      position:
        "lg:absolute lg:bottom-10 lg:left-4 lg:max-w-[280px]",
    },
    {
      key: "about",
      index: "04",
      eyebrow: "Personal World",
      title: "About",
      caption: "Philosophy & Résumé",
      href: "/about",
      accent: "primary",
      position:
        "lg:absolute lg:bottom-12 lg:right-0 lg:max-w-[280px]",
    },
    {
      key: "contact",
      index: "05",
      eyebrow: "The Signal",
      title: "Contact",
      caption: "Send a message across space",
      href: "/contact",
      accent: "primary",
      // Stitch renders Contact as a bottom-center pill on desktop
      // ("05 · Contact / Send Signal"), not a full card. UniverseMap
      // switches its rendering on this flag; mobile keeps the full card.
      pill: true,
      position:
        "lg:absolute lg:bottom-2 lg:left-1/2 lg:-translate-x-1/2",
    },
  ];

  if (hasJournal) {
    destinations.push({
      key: "journal",
      index: "06",
      eyebrow: "Field Notes",
      title: "Journal",
      caption: "Notes from the build",
      href: "/blog",
      accent: "secondary",
      position:
        "lg:absolute lg:left-1/2 lg:top-0 lg:-translate-x-1/2",
    });
  }

  return destinations;
}

/**
 * Desktop / mobile nav links. Stitch order:
 * Origin · Projects · Skills · Journey · About · Journal · Contact.
 * Journal appears only when `hasJournal` is true (see src/lib/journal.js).
 * The first link is labelled "Origin" (the screens' word for Home).
 */
export function getNavLinks({ hasJournal = false } = {}) {
  const links = [
    { key: "origin", label: "Origin", href: "/" },
    { key: "projects", label: "Projects", href: "/projects" },
    { key: "skills", label: "Skills", href: "/skills" },
    { key: "journey", label: "Journey", href: "/experience" },
    { key: "about", label: "About", href: "/about" },
    { key: "contact", label: "Contact", href: "/contact" },
  ];
  if (hasJournal) {
    // Journal sits between About and Contact, matching the screens' order.
    links.splice(5, 0, { key: "journal", label: "Journal", href: "/blog" });
  }
  return links;
}

/** Footer destination links: same set as the nav, plus Résumé. */
export function getFooterLinks({ hasJournal = false } = {}) {
  return [
    ...getNavLinks({ hasJournal }),
    { key: "resume", label: "Résumé", href: "/resume" },
  ];
}
