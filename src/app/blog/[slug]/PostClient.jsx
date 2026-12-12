"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  CelestialBackground,
  Chip,
  EmptyState,
  SectionHeading,
} from "@/components/universe";
import PostContent from "@/components/PostContent";
import { getPostImage } from "@/lib/post-image";
import { MOTION, useReducedMotion } from "@/lib/universe-motion";

/**
 * Journal article detail (Stage 5).
 *
 * Derived from the approved Journal layout + universe tokens — there is
 * no separate Stitch detail screen, so no new creative direction is
 * introduced: celestial background, Cormorant title, mono publication
 * metadata, and the existing PostContent renderer (its colours are the
 * universe tokens; its rendering logic is untouched).
 *
 * CONTENT TRUTH: the post record carries a date and tags but no
 * read-time field, so no read time is shown. An image renders only when
 * the record supplies one. Related articles are other real published
 * posts only; the section is omitted when there are none.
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

export default function PostClient({ post, related = [], children }) {
  const reducedMotion = useReducedMotion();

  if (!post) {
    return (
      <CelestialBackground
        variant="section"
        className="bg-universe-surface-container-lowest"
      >
        <div className="universe-container py-12 md:py-16">
          <EmptyState
            title="Article not found"
            description="This essay may have been moved, or it is not published yet."
            actionLabel="Return to The Journal"
            actionHref="/blog"
          />
        </div>
      </CelestialBackground>
    );
  }

  const image = getPostImage(post);
  const others = Array.isArray(related) ? related : [];

  return (
    <CelestialBackground
      variant="section"
      className="bg-universe-surface-container-lowest"
    >
      {children}
      <div className="universe-container flex flex-col gap-12 py-12 md:py-16">
        <div className="mx-auto flex w-full max-w-3xl flex-col gap-8">
          {/*
            Journal article entrance — essay-line reveal (Stage 7): the
            title, metadata, standfirst and body reveal in reading order,
            each line rising 12px over 320ms. Reduced motion: all static.
          */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: MOTION.surfaceEnter.duration, ease: MOTION.surfaceEnter.ease }}
          >
            <Link
              href="/blog"
              className="inline-flex min-h-[44px] w-fit items-center gap-2 font-body text-label-lg text-universe-on-surface-variant transition-colors duration-state-change ease-state-change hover:text-universe-primary"
            >
              ← Return to The Journal
            </Link>
          </motion.div>

          <article className="flex flex-col gap-6">
            <header className="flex flex-col gap-4">
              <motion.span
                initial={reducedMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: MOTION.surfaceEnter.duration, ease: MOTION.surfaceEnter.ease, delay: reducedMotion ? 0 : 0.06 }}
                className="font-label text-label-md text-universe-primary"
              >
                The Journal
              </motion.span>
              <motion.h1
                initial={reducedMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: MOTION.surfaceEnter.duration, ease: MOTION.surfaceEnter.ease, delay: reducedMotion ? 0 : 0.12 }}
                className="font-display text-display-md-mobile text-balance text-universe-on-surface md:text-display-md"
              >
                {post.title}
              </motion.h1>
              <motion.div
                initial={reducedMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: MOTION.surfaceEnter.duration, ease: MOTION.surfaceEnter.ease, delay: reducedMotion ? 0 : 0.18 }}
                className="flex flex-wrap items-center gap-x-4 gap-y-2"
              >
                {post.date ? (
                  <span className="font-label text-label-md text-universe-on-surface-variant">
                    {formatDate(post.date)}
                  </span>
                ) : null}
                <span className="font-body text-body-sm text-universe-on-surface-variant">
                  By Asadullah Sadiq
                </span>
              </motion.div>
              {post.tags?.length > 0 ? (
                <motion.div
                  initial={reducedMotion ? false : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: MOTION.surfaceEnter.duration, ease: MOTION.surfaceEnter.ease, delay: reducedMotion ? 0 : 0.24 }}
                  className="flex flex-wrap gap-2"
                >
                  {post.tags.map((tag) => (
                    <Chip key={tag} variant="tag">
                      {tag}
                    </Chip>
                  ))}
                </motion.div>
              ) : null}
            </header>

            {image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <motion.img
                src={image}
                alt={post.title}
                initial={reducedMotion ? false : { opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: MOTION.orbitalDrift.duration, ease: MOTION.orbitalDrift.ease, delay: reducedMotion ? 0 : 0.18 }}
                className="w-full rounded-xl border border-universe-outline-variant object-cover"
              />
            ) : null}

            {post.description ? (
              <motion.p
                initial={reducedMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: MOTION.surfaceEnter.duration, ease: MOTION.surfaceEnter.ease, delay: reducedMotion ? 0 : 0.24 }}
                className="border-l-2 border-universe-primary/50 pl-4 font-body text-body-lg text-universe-on-surface-variant text-pretty"
              >
                {post.description}
              </motion.p>
            ) : null}

            <motion.div
              initial={reducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: MOTION.surfaceEnter.duration, ease: MOTION.surfaceEnter.ease, delay: reducedMotion ? 0 : 0.3 }}
              className="font-body"
            >
              <PostContent content={post.content} />
            </motion.div>
          </article>
        </div>

        {others.length > 0 ? (
          <section
            aria-label="Continue reading"
            className="flex flex-col gap-6 border-t border-universe-outline-variant/60 pt-12"
          >
            <SectionHeading
              size="headline"
              eyebrow="Continue Reading"
              title="More Field Notes"
            />
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {others.map((other, i) => (
                <motion.div
                  key={other.slug}
                  initial={reducedMotion ? false : { opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-80px" }}
                  transition={{
                    duration: MOTION.surfaceEnter.duration,
                    ease: MOTION.surfaceEnter.ease,
                    delay: reducedMotion ? 0 : i * MOTION.staggerStep,
                  }}
                >
                <Link
                  href={`/blog/${other.slug}`}
                  className="group flex h-full min-h-[44px] flex-col gap-2 rounded-xl border border-universe-outline-variant bg-universe-surface-container-low p-6 transition-colors duration-state-change ease-state-change hover:border-universe-primary/60"
                >
                  {other.date ? (
                    <span className="font-label text-label-sm text-universe-outline">
                      {formatDate(other.date)}
                    </span>
                  ) : null}
                  <span className="font-headline text-headline-md text-universe-on-surface transition-colors duration-state-change ease-state-change group-hover:text-universe-primary">
                    {other.title}
                  </span>
                  {other.description ? (
                    <span className="font-body text-body-md text-universe-on-surface-variant">
                      {other.description}
                    </span>
                  ) : null}
                </Link>
                </motion.div>
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </CelestialBackground>
  );
}
