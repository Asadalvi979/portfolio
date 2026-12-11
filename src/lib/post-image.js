/**
 * getPostImage — the only image a post may render.
 *
 * Client-safe (no server imports): both the blog index and the article
 * detail are client components and need this guard.
 *
 * The dashboard stores no image field today, so current records carry no
 * image and render none. If a future record supplies `image`, it renders
 * only when it is a local path ("/...") or an http(s) URL already in the
 * record. Placeholder hosts are rejected outright — no hotlinked
 * placeholders, ever.
 */
export function getPostImage(post) {
  const src = typeof post?.image === "string" ? post.image.trim() : "";
  if (!src) return null;
  if (src.startsWith("/")) return src;
  if (src.startsWith("https://") || src.startsWith("http://")) {
    try {
      const host = new URL(src).hostname.toLowerCase();
      // Reject placeholder image hosts (incl. the Stitch export host).
      if (host.endsWith("googleusercontent.com")) return null;
    } catch {
      return null;
    }
    return src;
  }
  return null;
}
