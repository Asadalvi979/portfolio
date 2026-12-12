import { readData } from "./apiHelper";

/**
 * Journal visibility — the single source of truth for "does the Journal
 * exist in navigation yet?"
 *
 * The Journal (blog) is hidden everywhere (nav, mobile menu, universe map,
 * footer) while there are 0 published posts, and appears automatically the
 * moment the first post is published. The predicate is the same one the
 * blog index uses (`src/app/blog/page.js`): a post counts when
 * `post.published` is truthy. The count is read from the same data source
 * the blog reads — `readData("posts.json")`, i.e. Redis in production,
 * `src/data/posts.json` locally — never from a hardcoded flag.
 *
 * Server components call `getPublishedPostCount()` and pass the resulting
 * boolean down as `hasJournal`; client components never re-derive it.
 */
export function countPublishedPosts(posts) {
  return (Array.isArray(posts) ? posts : []).filter((p) => p.published).length;
}

export async function getPublishedPostCount() {
  return countPublishedPosts(await readData("posts.json"));
}

export async function hasPublishedPosts() {
  return (await getPublishedPostCount()) > 0;
}
