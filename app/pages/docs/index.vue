<script setup lang="ts">
import { SECTIONS } from '~/utils/sections'

definePageMeta({ layout: 'docs' })

const { data: guides } = await useAsyncData('docs-index', () =>
  queryCollection('docs').select('title', 'description', 'path', 'section', 'order').order('order', 'ASC').all())
const groups = computed(() => SECTIONS
  .map(s => ({ ...s, pages: (guides.value ?? []).filter(g => g.section === s.id) }))
  .filter(s => s.pages.length))

usePageMeta({
  title: 'Guides',
  description: 'Guides for DocTest, the Robot Framework library for visual and content testing: setup, comparison, masks, tolerances, PDFs, print jobs, web apps, review and CI.',
})
</script>

<template>
  <div>
    <p class="eyebrow">
      Guides
    </p>
    <h1>DocTest guides</h1>
    <p class="doc-lede">
      DocTest is a Robot Framework library that compares documents, images,
      print jobs and web pages with a reference. These guides are organized
      by what you want to do; the keyword reference lists every argument.
    </p>
    <section v-for="group in groups" :key="group.id">
      <h2>{{ group.label }}</h2>
      <CardGrid>
        <Card v-for="page in group.pages" :key="page.path" :title="page.title" :to="page.path">
          {{ page.description }}
        </Card>
      </CardGrid>
    </section>
  </div>
</template>
