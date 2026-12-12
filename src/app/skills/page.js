import { readData } from "@/lib/apiHelper";
import SkillsClient from "./SkillsClient";
import {
  groupSkills,
  relatedProjectsForCategory,
} from "@/lib/skill-constellation";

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
 * Skill Constellation (Stage 4).
 *
 * Content truth: only the skill NAMES from the owner's own skills.json are
 * rendered. The stored proficiency `level` values are stripped here, on the
 * server, so they never reach the client — no percentages, bars, or
 * proficiency labels anywhere. Categories are a presentation-only grouping
 * of those stored names (see src/lib/skill-constellation.js); the records
 * themselves carry no categories or descriptions. Related projects are
 * derived by shared technology strings, never asserted.
 */
export default async function Skills() {
  const [skills, projects] = await Promise.all([
    readData("skills.json"),
    readData("projects.json"),
  ]);
  const categories = groupSkills(Array.isArray(skills) ? skills : []);
  const projectList = Array.isArray(projects) ? projects : [];

  const relatedByCategory = {};
  for (const category of categories) {
    relatedByCategory[category.id] = relatedProjectsForCategory(
      category.technologies,
      projectList,
    ).map((project) => ({ id: project.id, title: project.title }));
  }

  return <SkillsClient categories={categories} relatedByCategory={relatedByCategory} />;
}
