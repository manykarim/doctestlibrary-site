<script setup lang="ts">
definePageMeta({ layout: 'reference' })

const { data: index } = await useReferenceIndex()
const { data: overviews } = await useAsyncData('library-overviews', () =>
  queryCollection('libraries').select('path', 'summary').all())
const summary = (slug: string) => overviews.value?.find(o => o.path === `/libraries/${slug}`)?.summary ?? ''

usePageMeta({
  title: 'Keyword reference',
  description: 'Every keyword of the six DocTest libraries for Robot Framework, with arguments, types and defaults.',
})
</script>

<template>
  <div v-if="index">
    <p class="eyebrow">
      Keyword reference · DocTest {{ index.version }}
    </p>
    <h1>Keyword reference</h1>
    <p class="doc-lede">
      DocTest is a Robot Framework library made of six libraries you import
      separately. Each keyword page shows its arguments, types, defaults and
      documentation, generated from DocTest {{ index.version }}.
    </p>
    <ul class="library-list">
      <li v-for="lib in index.libraries" :key="lib.slug">
        <NuxtLink :to="`/keywords/${lib.slug}`" class="library-name">
          {{ lib.name }}
        </NuxtLink>
        <code class="library-import">Library    {{ lib.importName }}</code>
        <p>{{ summary(lib.slug) }}</p>
        <p class="library-count">
          {{ lib.keywords.length }} keywords<template v-if="lib.shared.length">
            and {{ lib.shared.length }} shared with {{ lib.shared[0].owner }}
          </template>
        </p>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.library-list {
  list-style: none;
  padding: 0;
  display: grid;
  gap: var(--space-4);
}

.library-list li {
  padding: var(--space-4);
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--panel);
}

.library-name {
  font: 600 1.2rem/1.3 var(--font-display);
  color: var(--ink);
  text-decoration: none;
  margin-right: var(--space-3);
}

.library-name:hover { color: var(--accent); }
.library-import { display: inline-block; max-width: 100%; font-size: 0.8rem; white-space: pre-wrap; overflow-wrap: anywhere; }
.library-list p { margin: var(--space-2) 0 0; color: var(--dim); }
.library-count { font-size: 0.85rem; color: var(--faint) !important; }
</style>
