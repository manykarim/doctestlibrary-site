import { defineCollection, defineContentConfig } from '@nuxt/content'

export default defineContentConfig({
  collections: {
    docs: defineCollection({ type: 'page', source: 'docs/**/*.md' }),
    // Component samples for /styleguide; not pages of their own.
    samples: defineCollection({ type: 'page', source: 'samples/*.md' }),
  },
})
