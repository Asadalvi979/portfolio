"use client";

"use client";

import { Reveal } from "@/lib/universe-motion";
import {
  CelestialBackground,
  SectionHeading,
  UniverseButton,
} from "@/components/universe";

/**
 * Personal World — about (Stage 4).
 *
 * CONTENT TRUTH: biography comes ONLY from profile.json (name, title,
 * about, location, email, cv). Education facts render the stored
 * education.json records verbatim. Nothing else is claimed:
 * - No portrait photo: the owner's only portrait file is 150x150px and
 *   cannot be carried by the GitHub push path, so the Stitch portrait
 *   frame holds a visually consistent "AS" monogram plate instead. No
 *   hotlinked image, no invented photo.
 * - The Stitch Philosophy / Interests / Aspirations cards are sample copy
 *   (not the owner's words) and are OMITTED — they are not rebuilt from
 *   invented text.
 * - No generic numerical stats (coding hours, counts) anywhere.
 * - Résumé: links to /resume and, when the profile carries a CV file,
 *   a direct CV download link.
 * - The intro's student/Riphah mention comes from the stored education
 *   record ("Started BS Software Engineering" at "Riphah International
 *   University") — the degree and institution are read from data, never
 *   typed from Stitch copy.
 */
export default function AboutClient({ profile, educationData }) {
  const name = profile?.name || "Asadullah Sadiq";
  const title = profile?.title || "";
  const about = profile?.about || "";
  const location = profile?.location || "";
  const email = profile?.email || "";
  const cv = profile?.cv || "";
  const education = Array.isArray(educationData) ? educationData : [];

  // The Stitch intro names the degree + university; both come from the
  // stored education record when one names a BS/Bachelor programme at
  // Riphah — otherwise the intro falls back to the plain generated
  // sentence with no student claim.
  const degreeRecord = education.find(
    (record) =>
      /\bBS\b|bachelor/i.test(record?.title ?? "") &&
      /riphah/i.test(record?.institution ?? ""),
  );
  const degree = degreeRecord
    ? String(degreeRecord.title).replace(/^started\s+/i, "").trim()
    : null;
  const university = degreeRecord
    ? String(degreeRecord.institution).split(",")[0].trim()
    : null;
  const initials = name
    .split(" ")
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("");

  return (
    <CelestialBackground variant="section" className="bg-universe-surface-container-lowest">
      <div className="universe-container flex flex-col gap-12 py-12 md:py-16 xl:py-20">
        {/* Portrait frame + story */}
        {/*
          Personal World entrance — portrait-frame reveal (Stage 7): the
          portrait frame settles from scale 0.98 over 600ms, the monogram
          fades in after it, and the story column rises beside it. The
          verified-facts cards rise in as they scroll into view. Reduced
          motion: everything static.
        */}
        <section className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Monogram plate in the Stitch portrait frame. */}
          <div className="lg:col-span-5">
            <Reveal variant="expand">
            <div className="relative overflow-hidden rounded-xl border border-universe-outline-variant bg-universe-surface-container-lowest p-3">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full border border-universe-primary/30"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-20 -left-10 h-64 w-64 rounded-full border border-universe-secondary/20"
              />
              <div className="relative flex h-[320px] flex-col items-center justify-center gap-4 rounded-lg border border-universe-outline-variant/60 bg-universe-surface-container-low md:h-[460px]">
                <Reveal variant="fade" delay={0.2}>
                  <span className="flex h-32 w-32 items-center justify-center rounded-full border border-universe-primary/40 bg-universe-surface-container-high font-display text-display-md text-universe-primary md:h-40 md:w-40">
                    {initials}
                  </span>
                </Reveal>
                <span className="font-title text-title-md text-universe-on-surface">{name}</span>
                {location ? (
                  <span className="font-label text-label-md text-universe-on-surface-variant">
                    {location}
                  </span>
                ) : null}
              </div>
            </div>
            </Reveal>
          </div>

          <Reveal variant="rise" delay={0.12} className="flex flex-col gap-4 lg:col-span-7">
            <SectionHeading
              eyebrow="Destination 04 · Personal World"
              title="Building Meaningful Digital Experiences"
              level="h1"
            />
            <p className="font-body text-body-lg text-universe-on-surface-variant text-pretty">
              I am {name}
              {/full stack developer/i.test(title)
                ? ", a Full Stack Developer"
                : title
                  ? `, a ${title}`
                  : ""}
              {degree && university
                ? ` and ${degree} student at ${university}`
                : ""}
              {location ? `, based in ${location}` : ""}.
            </p>
            {about ? (
              <p className="font-body text-body-md text-universe-on-surface-variant text-pretty">
                {about}
              </p>
            ) : null}

            <div className="flex flex-wrap items-center gap-4 pt-4">
              <UniverseButton href="/resume" variant="primary">
                View Résumé
              </UniverseButton>
              <UniverseButton href="/contact" variant="secondary">
                Start a Conversation
              </UniverseButton>
              {cv ? (
                <UniverseButton href={cv} variant="ghost">
                  Download CV (PDF)
                </UniverseButton>
              ) : null}
            </div>
          </Reveal>
        </section>

        {/* Verified facts — stored records only. */}
        <section aria-label="Verified facts" className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {education.length > 0 ? (
            <Reveal variant="rise" whileInView>
            <article className="flex h-full flex-col gap-4 rounded-xl border border-universe-outline-variant bg-universe-surface-container-low p-6">
              <span className="font-label text-label-md text-universe-primary">Education</span>
              <ul className="flex flex-col gap-4">
                {education.map((record, index) => (
                  <li key={`${record.title}-${index}`} className="flex flex-col gap-1">
                    <h2 className="font-headline text-headline-md text-universe-on-surface">
                      {record.title}
                    </h2>
                    {record.institution ? (
                      <p className="font-label text-label-md text-universe-on-surface-variant">
                        {record.institution}
                        {record.year ? ` · ${record.year}` : ""}
                      </p>
                    ) : null}
                    {record.description ? (
                      <p className="font-body text-body-md text-universe-on-surface-variant text-pretty">
                        {record.description}
                      </p>
                    ) : null}
                  </li>
                ))}
              </ul>
              <a
                href="/experience"
                className="inline-flex min-h-[44px] w-fit items-center font-body text-label-lg text-universe-primary underline-offset-2 hover:underline"
              >
                See the full journey →
              </a>
            </article>
            </Reveal>
          ) : null}

          <Reveal variant="rise" whileInView delay={0.06}>
          <article className="flex h-full flex-col gap-4 rounded-xl border border-universe-outline-variant bg-universe-surface-container-low p-6">
            <span className="font-label text-label-md text-universe-secondary">Contact</span>
            <h2 className="font-headline text-headline-md text-universe-on-surface">
              {title || name}
            </h2>
            {location ? (
              <p className="font-body text-body-md text-universe-on-surface-variant">{location}</p>
            ) : null}
            {email ? (
              <p className="font-body text-body-md text-universe-on-surface-variant">
                <a
                  href={`mailto:${email}`}
                  className="text-universe-primary underline-offset-2 hover:underline"
                >
                  {email}
                </a>
              </p>
            ) : null}
            <a
              href="/contact"
              className="inline-flex min-h-[44px] w-fit items-center font-body text-label-lg text-universe-primary underline-offset-2 hover:underline"
            >
              Send a signal →
            </a>
          </article>
          </Reveal>
        </section>
      </div>
    </CelestialBackground>
  );
}
