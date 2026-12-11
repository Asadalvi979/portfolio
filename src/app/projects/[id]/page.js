import { notFound } from "next/navigation";
import { readData } from "@/lib/apiHelper";
import { toPublicProject, toPublicProjects } from "@/lib/public-project";
import ProjectDetailClient from "./ProjectDetailClient";

export default async function ProjectDetail({ params }) {
  const [projects, categories] = await Promise.all([
    readData("projects.json"),
    readData("categories.json"),
  ]);
  const list = Array.isArray(projects) ? projects : [];
  const index = list.findIndex((p) => p.id === Number(params.id));
  const project = index >= 0 ? list[index] : null;
  if (!project) notFound();
  // Related worlds: every OTHER real record, in record order. Each links
  // to its own /projects/[id] page — never a shared detail link.
  const related = project ? list.filter((p) => p.id !== project.id) : [];

  const breadcrumbSchema = project
    ? {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: "https://www.asadullahsadiq.me" },
          { "@type": "ListItem", position: 2, name: "Projects", item: "https://www.asadullahsadiq.me/projects" },
          { "@type": "ListItem", position: 3, name: project.title, item: `https://www.asadullahsadiq.me/projects/${project.id}` },
        ],
      }
    : null;

  return (
    <>
      {breadcrumbSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
        />
      )}
      {/*
        Only the public rendering fields cross into the client (see
        src/lib/public-project.js) — the full record and the full related
        records never enter the RSC payload.
      */}
      <ProjectDetailClient
        project={toPublicProject(project)}
        related={toPublicProjects(related)}
        index={index}
        categories={Array.isArray(categories) ? categories : []}
      />
    </>
  );
}
