import { notFound } from "next/navigation";
import { readData } from "@/lib/apiHelper";
import { getPostImage } from "@/lib/post-image";
import PostClient from "./PostClient";

const SITE_URL = "https://www.asadullahsadiq.me";

export async function generateMetadata({ params }) {
  const posts = await readData("posts.json");
  const post = (Array.isArray(posts) ? posts : []).find(
    (p) => p.slug === params.slug
  );

  if (!post || !post.published) {
    return {
      title: "Article Not Found",
      robots: { index: false, follow: false },
    };
  }

  const image = getPostImage(post);

  return {
    title: post.title,
    description: post.description || `An article by Asadullah Sadiq: ${post.title}`,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.description,
      url: `/blog/${post.slug}`,
      publishedTime: post.date ? `${post.date}T00:00:00` : undefined,
      tags: post.tags,
      // Only a record-supplied local image is ever used as the share image.
      ...(image && image.startsWith("/")
        ? { images: [{ url: image, alt: post.title }] }
        : {}),
    },
  };
}

export default async function PostPage({ params }) {
  const posts = await readData("posts.json");
  const list = Array.isArray(posts) ? posts : [];
  const post = list.find((p) => p.slug === params.slug);

  // Stage 7 (Stage 6 remaining risk): an unpublished post must NOT render
  // by direct URL — same `published` predicate the index uses. A draft or
  // unpublished slug now returns the site 404 instead of the article.
  if (!post || !post.published) {
    notFound();
  }

  // Related articles: other real published posts, shared tags first, then
  // newest. Omitted entirely when there are none.
  const related =
    post && post.published
      ? list
          .filter((p) => p.published && p.slug !== post.slug)
          .map((p) => ({
            post: p,
            shared: (p.tags || []).filter((t) =>
              (post.tags || []).includes(t)
            ).length,
          }))
          .sort(
            (a, b) =>
              b.shared - a.shared ||
              (b.post.date || "").localeCompare(a.post.date || "")
          )
          .slice(0, 3)
          .map(({ post: p }) => p)
      : [];

  const articleSchema = post
    ? {
        "@context": "https://schema.org",
        "@type": "Article",
        headline: post.title,
        description: post.description,
        datePublished: post.date,
        author: {
          "@type": "Person",
          name: "Asadullah Sadiq",
          url: SITE_URL,
        },
        publisher: {
          "@type": "Person",
          name: "Asadullah Sadiq",
          url: SITE_URL,
        },
        mainEntityOfPage: `${SITE_URL}/blog/${post.slug}`,
        keywords: post.tags?.join(", "),
      }
    : null;

  return (
    <PostClient
      post={post && post.published ? post : null}
      related={related}
    >
      {articleSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
        />
      )}
    </PostClient>
  );
}
