import { defineCollection, defineContentConfig, z } from '@nuxt/content'
import { SECTION_IDS } from './app/utils/sections'

export default defineContentConfig({
  collections: {
    docs: defineCollection({
      type: 'page',
      source: 'docs/**/*.md',
      schema: z.object({
        // title and description are part of every page; the output check
        // fails on a page without them.
        section: z.enum(SECTION_IDS),
        order: z.number(),
        // DocTest version this page was last checked against.
        verified: z.string().optional(),
        // Release that introduced what the page describes, if recent.
        since: z.string().optional(),
      }),
    }),
    // Release notes imported from GitHub (scripts/build-releases.mjs).
    releases: defineCollection({
      type: 'page',
      source: 'releases/*.md',
      schema: z.object({ version: z.string(), date: z.string(), url: z.string() }),
    }),
    // Authored pages outside the guides.
    pages: defineCollection({ type: 'page', source: 'community.md' }),
    // The landing page.
    landing: defineCollection({ type: 'page', source: 'index.md' }),
    // Authored overviews shown above each library's generated reference.
    libraries: defineCollection({
      type: 'page',
      source: 'libraries/*.md',
      schema: z.object({ summary: z.string() }),
    }),
    // Component samples for /styleguide; not pages of their own.
    samples: defineCollection({ type: 'page', source: 'samples/*.md' }),
  },
})
