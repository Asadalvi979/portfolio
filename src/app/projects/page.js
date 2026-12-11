import { readData } from "@/lib/apiHelper";
import { toPublicProjects } from "@/lib/public-project";
import ProjectsClient from "./ProjectsClient";

export const dynamic = "force-dynamic";

export default async function Projects() {
  const [projects, categories] = await Promise.all([
    readData("projects.json"),
    readData("categories.json"),
  ]);

  // Only the public rendering fields cross into the client (see
  // src/lib/public-project.js) — full records never enter the RSC payload.
  return (
    <ProjectsClient
      projectsData={toPublicProjects(projects)}
      categories={Array.isArray(categories) ? categories : []}
    />
  );
}
