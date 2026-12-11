import { readData } from "@/lib/apiHelper";
import { countPublishedPosts } from "@/lib/journal";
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

  return (
    <HomeClient
      projectsData={Array.isArray(projectsData) ? projectsData : []}
      profile={profile ?? {}}
      hasJournal={countPublishedPosts(posts) > 0}
    />
  );
}
