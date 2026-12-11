import { readData } from "@/lib/apiHelper";
import { CelestialBackground, SectionHeading, Chip } from "@/components/universe";

// Skills live in Redis and change via the dashboard, so this page must
// render per-request instead of being frozen at build time.
export const dynamic = "force-dynamic";

export const metadata = {
  title: "Skills — Connected Craft & Engineering",
  description:
    "Technologies Asadullah Sadiq uses to build full-stack applications.",
  alternates: { canonical: "/skills" },
};

/**
 * Minimal Skill Constellation route (Stage 2).
 *
 * Purpose: give the UniverseMap's Skill Constellation node a real route to
 * navigate to. The full constellation screen (star chart, category
 * illumination, detail card) is a later stage's work.
 *
 * Content truth: only the skill NAMES from the owner's own skills.json are
 * rendered, as plain chips. The stored proficiency `level` values are
 * deliberately NOT shown — the inventory flags the skill lists as
 * unverified, and percentages/bars must never be presented as fact.
 */
export default async function Skills() {
  const skills = await readData("skills.json");
  const names = (Array.isArray(skills) ? skills : [])
    .map((skill) => (typeof skill === "string" ? skill : skill?.name))
    .filter(Boolean);

  return (
    <CelestialBackground
      variant="section"
      className="bg-universe-surface-container-lowest"
    >
      <div className="universe-container flex min-h-[60vh] flex-col gap-8 py-12 md:py-16">
        <SectionHeading
          eyebrow="Destination 02 · Skill Constellation"
          title="Connected Craft & Engineering"
          description="The technologies I use to build full-stack applications. The full constellation chart arrives with the next stage of the redesign."
        />
        {names.length === 0 ? (
          <p className="font-body text-body-md text-universe-on-surface-variant">
            No skills published yet.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2" role="list" aria-label="Technologies">
            {names.map((name) => (
              <span key={name} role="listitem">
                <Chip>{name}</Chip>
              </span>
            ))}
          </div>
        )}
      </div>
    </CelestialBackground>
  );
}
