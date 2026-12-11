"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  CelestialBackground,
  EmptyState,
  SectionHeading,
} from "@/components/universe";
import { getPostImage } from "@/lib/post-image";
import { MOTION, Reveal, useReducedMotion } from "@/lib/universe-motion";

/**
 * The Journal — blog index (Stage 5).
 *
 * Editorial layout from the Stitch Journal screen: a featured essay card
 * beside an archive index. Everything renders from real published posts
 * only (sorted newest-first by the server page).
 *
 * CONTENT TRUTH: with 0 published posts the index renders an honest
 * empty state — no Stitch sample essays are ever seeded or copied (the
 * sample titles in the screens are sample copy, not real posts). The
 * moment the owner publishes via the dashboard, the newest post becomes
 * the featured essay and the rest fill the archive index. The record
 * carries no read-time field, so none is shown; article images render
 * only when the record supplies one.
 */
function formatDate(date) {
  try {
    return new Date(date + "T00:00:00").toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  } catch {
    return date;
  }
}

function essayNumber(index) {
  return `Essay ${String(index + 1).padStart(2, "0")}`;
}

export default function BlogClient({ posts }) {
  const reducedMotion = useReducedMotion();
  const published = Array.isArray(posts) ? posts : [];
  const featured = published[0] || null;
  const archive = published.slice(1);
  const featuredImage = featured ? getPostImage(featured) : null;

  return (
    <CelestialBackground
      variant="section"
      className="bg-universe-surface-container-lowest"
    >
      <div className="universe-container flex flex-col gap-12 py-12 md:py-16 xl:py-20">
        {/*
          Journal entrance — essay-line reveal (Stage 7): the heading
          sweeps in, then the featured essay's lines reveal in reading
          order (meta, title, description, footer) and the archive index
          lines follow one by one. Reduced motion: all static.
        */}
        <div className="flex flex-wrap items-end justify-between gap-6">
          <Reveal variant="sweep">
            <SectionHeading
              eyebrow="Destination 06 · The Journal"
              title="Field Notes from the Cosmos"
              level="h1"
              description="Editorial writing on software engineering, full-stack architecture, and lessons learned while building CampNect."
            />
          </Reveal>
          {/*
            Stitch's visibility pill: the Journal only ever shows
            published articles, so the page states that plainly — at 0
            posts it explains the honest empty state below, and once
            posts exist it stays as the page's standing note.
          */}
          <span className="rounded-full bg-universe-secondary-container/40 px-4 py-2 font-label text-label-md text-universe-secondary">
            Visible when published articles exist
          </span>
        </div>

        {published.length === 0 ? (
          <EmptyState
            title="No field notes yet"
            description="The Journal opens the moment the first article is published. Until then, the projects tell the story."
            actionLabel="Explore the Project Galaxy"
            actionHref="/projects"
          />
        ) : (
          <section className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-12">
            {/* Featured essay */}
            <motion.article
              initial={reducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: MOTION.surfaceEnter.duration, ease: MOTION.surfaceEnter.ease }}
              className="flex flex-col gap-6 rounded-xl border border-universe-outline-variant bg-universe-surface-container-low p-6 md:p-8 lg:col-span-8"
            >
              {featuredImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={featuredImage}
                  alt={featured.title}
                  loading="lazy"
                  className="h-64 w-full rounded-lg border border-universe-outline-variant object-cover"
                />
              ) : null}
              <div className="flex flex-wrap items-center gap-4">
                <span className="font-label text-label-md text-universe-primary">
                  Featured Essay
                </span>
                {featured.date ? (
                  <span className="font-label text-label-sm text-universe-outline">
                    {formatDate(featured.date)}
                  </span>
                ) : null}
                {featured.tags?.length > 0 ? (
                  <span className="font-label text-label-sm text-universe-outline">
                    {featured.tags.join(" · ")}
                  </span>
                ) : null}
              </div>
              <h2 className="font-headline text-headline-lg-mobile text-balance text-universe-on-surface md:text-headline-lg">
                <Link
                  href={`/blog/${featured.slug}`}
                  className="transition-colors duration-state-change ease-state-change hover:text-universe-primary"
                >
                  {featured.title}
                </Link>
              </h2>
              {featured.description ? (
                <p className="font-body text-body-lg text-universe-on-surface-variant text-pretty">
                  {featured.description}
                </p>
              ) : null}
              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-universe-outline-variant/60 pt-4">
                <span className="font-body text-body-sm text-universe-on-surface-variant">
                  By Asadullah Sadiq
                </span>
                <Link
                  href={`/blog/${featured.slug}`}
                  className="inline-flex min-h-[44px] items-center font-body text-label-lg text-universe-primary underline-offset-2 hover:underline"
                >
                  Read the essay →
                </Link>
              </div>
            </motion.article>

            {/* Archive index */}
            <aside className="flex flex-col gap-4 lg:col-span-4">
              <div className="flex flex-col gap-4 rounded-xl border border-universe-outline-variant bg-universe-surface-container-lowest p-6">
                <span className="font-label text-label-md text-universe-secondary">
                  Archive Index
                </span>
                {archive.length === 0 ? (
                  <p className="font-body text-body-md text-universe-on-surface-variant">
                    More essays will appear here as they are published.
                  </p>
                ) : (
                  archive.map((post, i) => (
                    <motion.div
                      key={post.slug}
                      initial={reducedMotion ? false : { opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: MOTION.surfaceEnter.duration,
                        ease: MOTION.surfaceEnter.ease,
                        delay: reducedMotion ? 0 : 0.15 + i * MOTION.staggerStep,
                      }}
                    >
                    <Link
                      href={`/blog/${post.slug}`}
                      className={`flex flex-col gap-1 rounded-lg border p-4 transition-colors duration-state-change ease-state-change ${
                        i === 0
                          ? "border-universe-primary/50 bg-universe-surface-container"
                          : "border-universe-outline-variant bg-universe-surface-container-low hover:border-universe-primary/60"
                      }`}
                    >
                      <span
                        className={`font-label text-label-sm ${
                          i === 0
                            ? "text-universe-primary"
                            : "text-universe-outline"
                        }`}
                      >
                        {essayNumber(i + 1)}
                      </span>
                      <span className="font-title text-title-md text-universe-on-surface">
                        {post.title}
                      </span>
                      {post.date ? (
                        <span className="font-label text-label-sm text-universe-outline">
                          {formatDate(post.date)}
                        </span>
                      ) : null}
                    </Link>
                    </motion.div>
                  ))
                )}
              </div>
            </aside>
          </section>
        )}
      </div>
    </CelestialBackground>
  );
}
