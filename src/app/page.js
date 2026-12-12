import { readData } from "@/lib/apiHelper";
import { countPublishedPosts } from "@/lib/journal";
import { toPublicProjects } from "@/lib/public-project";
import HomeClient from "./HomeClient";

// Content comes from Redis and is editable via the dashboard, so this page
// must render per-request instead of being frozen at build time.
export const dynamic = "force-dynamic";

export default async function Home() {
  const [projectsData, profile, posts] = await Promise.all([
    readData("projects.json"),
    readData("profile.json"),
    readData("posts.json"),
  ]);

  // Only the public rendering fields cross into the client (see
  // src/lib/public-project.js) — full records never enter the RSC payload.
  return (
    <HomeClient
      projectsData={toPublicProjects(projectsData)}
      profile={profile ?? {}}
      hasJournal={countPublishedPosts(posts) > 0}
    />
  );
}
