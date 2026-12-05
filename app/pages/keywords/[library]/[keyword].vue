<script setup lang="ts">
import type { KeywordPage } from '~/utils/reference'

definePageMeta({ layout: 'reference' })

const route = useRoute()
const library = String(route.params.library)
const name = String(route.params.keyword)
if (!/^[a-z0-9-]+$/.test(library) || !/^[a-z0-9-]+$/.test(name)) {
  throw createError({ statusCode: 404, statusMessage: 'Page not found', fatal: true })
}
const { data: kw, error } = await useReference<KeywordPage>(`keywords/${library}/${name}`)
if (error.value || !kw.value) throw createError({ statusCode: 404, statusMessage: 'Page not found', fatal: true })
const { data: index } = await useReferenceIndex()

usePageMeta({
  title: `${kw.value.name} · ${kw.value.library}`,
  description: `${kw.value.name}, a keyword of the DocTest.${kw.value.library} Robot Framework library: ${kw.value.shortdoc}`,
})
</script>

<template>
  <article v-if="kw" class="reference-page" data-pagefind-body>
    <nav class="breadcrumb" aria-label="Breadcrumb">
      <ol>
        <li><NuxtLink to="/keywords">Keywords</NuxtLink></li>
        <li><NuxtLink :to="`/keywords/${kw.librarySlug}`">{{ kw.library }}</NuxtLink></li>
        <li aria-current="page">
          {{ kw.name }}
        </li>
      </ol>
    </nav>
    <p class="eyebrow" data-pagefind-meta="kind">
      {{ kw.library }} keyword<template v-if="index">
        · DocTest {{ index.version }}
      </template>
    </p>
    <h1 data-pagefind-weight="10">
      {{ kw.name }}
    </h1>
    <!-- eslint-disable-next-line vue/no-v-html -->
    <p class="doc-lede" data-pagefind-meta="summary" v-html="kw.shortdocHtml" />
    <p class="keyword-meta">
      <span>Library <code>DocTest.{{ kw.library }}</code></span>
      <span v-for="tag in kw.tags" :key="tag" class="keyword-tag">{{ tag }}</span>
      <a v-if="kw.sourceUrl" :href="kw.sourceUrl">Source</a>
    </p>

    <h2 id="arguments">
      Arguments
    </h2>
    <ArgumentTable v-if="kw.args.length" :args="kw.args" :caption="`Arguments of ${kw.name}`" />
    <p v-else>
      This keyword takes no arguments.
    </p>
    <p v-if="kw.returnType">
      Returns <code>{{ kw.returnType }}</code>.
    </p>

    <h2 id="documentation">
      Documentation
    </h2>
    <DocSegments :segments="kw.segments" />
  </article>
</template>
