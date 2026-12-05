<script setup lang="ts">
import { sectionLabel } from '~/utils/sections'
import { resolveTokens } from '~/utils/tokens'

definePageMeta({ layout: 'docs' })

const route = useRoute()
const path = computed(() => route.path.replace(/\/$/, ''))
const { data: doc } = await useAsyncData(`doc-${path.value}`, async () => {
  const page = await queryCollection('docs').path(path.value).first()
  return page ? resolveTokens(page) : null
})
if (!doc.value) throw createError({ statusCode: 404, statusMessage: 'Page not found', fatal: true })
usePageMeta({ title: doc.value.title, description: doc.value.description })
</script>

<template>
  <article v-if="doc" class="doc" data-pagefind-body>
    <nav class="breadcrumb" aria-label="Breadcrumb" data-pagefind-ignore>
      <ol>
        <li><NuxtLink to="/docs">Guides</NuxtLink></li>
        <li>{{ sectionLabel(doc.section) }}</li>
        <li aria-current="page">
          {{ doc.title }}
        </li>
      </ol>
    </nav>
    <header class="doc-header">
      <p class="eyebrow">
        {{ sectionLabel(doc.section) }}
      </p>
      <h1>{{ doc.title }}</h1>
      <p class="doc-lede" data-pagefind-meta="summary">
        {{ doc.description }}
      </p>
      <p class="doc-meta">
        <Verified v-if="doc.verified" :version="doc.verified" />
        <Since v-if="doc.since" :v="doc.since" />
      </p>
    </header>
    <DocToc class="doc-toc-aside" :links="doc.body?.toc?.links ?? []" />
    <ContentRenderer :value="doc" class="doc-body prose" />
  </article>
</template>
