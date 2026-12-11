import { readData } from "@/lib/apiHelper";
import BlogClient from "./BlogClient";

// Posts live in Redis and change via the dashboard, so this page must
// render per-request instead of being frozen at build time.
export const dynamic = "force-dynamic";

export const metadata = {
  title: "The Journal — Field Notes from the Cosmos",
  description:
    "Editorial writing by Asadullah Sadiq on software engineering, full-stack architecture, and lessons learned while building CampNect.",
  alternates: { canonical: "/blog" },
  openGraph: {
    title: "The Journal — Field Notes by Asadullah Sadiq",
    description:
      "Full-stack development articles, tutorials, and project build experiences.",
    url: "/blog",
    images: [{ url: "/og/blog-listing.png", width: 1200, height: 630, alt: "The Journal — Field Notes by Asadullah Sadiq" }],
  },
};

export default async function Blog() {
  const posts = await readData("posts.json");
  const published = (Array.isArray(posts) ? posts : [])
    .filter((p) => p.published)
    .sort((a, b) => (b.date || "").localeCompare(a.date || ""));

  return <BlogClient posts={published} />;
}
