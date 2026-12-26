import { defineCollection } from "astro:content";
import { z } from "astro/zod";
import { glob } from "astro/loaders";
import { SERIES_IDS } from "@/config/series";
import { TAG_IDS } from "@/config/tags";
import { SLUG_PATTERN } from "@/lib/reserved-slugs";

/** Actionable message for the description length rule (search snippets + social previews). */
const descriptionLength = (issue: { input?: unknown }) =>
  `description must be 40-160 characters for search/social previews (got ${String(issue.input).length})`;

const posts = defineCollection({
  // Each post is a directory: src/content/posts/<dir>/index.mdx. Entry id = <dir>.
  loader: glob({
    pattern: "*/index.mdx",
    base: "./src/content/posts",
    generateId: ({ entry }) => entry.split("/")[0]!,
  }),
  schema: ({ image }) =>
    z
      .object({
        title: z
          .string()
          .min(1, "title is required")
          // A post's title is its whole <title> — BaseLayout drops the " · <site>" suffix on
          // articles — so this is the full length Google gets, and it truncates past ~60.
          .max(60, {
            error: (issue) =>
              `title must be at most 60 characters — it is the post's entire <title> and search results cut off past ~60 (got ${String(issue.input).length})`,
          }),
        /** Defaults to the post directory name. Set explicitly to override. */
        slug: z.string().regex(SLUG_PATTERN).optional(),
        description: z
          .string()
          .min(40, { error: descriptionLength })
          .max(160, { error: descriptionLength }),
        publishedAt: z.coerce.date(),
        updatedAt: z.coerce.date().optional(),
        series: z.enum(SERIES_IDS).optional(),
        seriesOrder: z.number().int().positive().optional(),
        tags: z.array(z.enum(TAG_IDS)).default([]),
        draft: z.boolean().default(false),
        /** Path to the repo that is authoritative for this post's domain facts (contract: .claude/skills/write-post — Authority). */
        authority: z.string().min(1).optional(),
        // The 2.5:1 ratio is checked in validatePosts (image() is still a path here, not metadata).
        hero: z.object(
          { src: image(), alt: z.string().min(1) },
          {
            error:
              "hero is required (1500x600 image next to index.mdx + meaningful alt); copy src/assets/hero-placeholder.png until you have one",
          },
        ),
        /** Makes the hero a play button that opens this YouTube video in a lightbox (song notes). */
        heroVideo: z
          .object({
            youtube: z.string().regex(/^[\w-]{11}$/, {
              error: "heroVideo.youtube is the 11-character video id, not a URL",
            }),
            title: z.string().min(1),
          })
          .optional(),
        ogImage: image().optional(),
      })
      .refine((d) => d.series || d.seriesOrder === undefined, {
        message: "seriesOrder requires series",
        path: ["seriesOrder"],
      })
      .refine((d) => !d.updatedAt || d.updatedAt >= d.publishedAt, {
        message: "updatedAt must not precede publishedAt",
        path: ["updatedAt"],
      }),
});

export const collections = { posts };
