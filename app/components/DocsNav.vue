<!--
  Guide navigation. Wide screens show the full list; narrow screens show the
  same list folded in a <details> element (closed), so it works without
  JavaScript and does not push the page down. CSS shows one of the two.
-->
<script setup lang="ts">
import { SECTIONS } from '~/utils/sections'

const { data: guides } = await useAsyncData('docs-nav', () =>
  queryCollection('docs').select('title', 'path', 'section', 'order').order('order', 'ASC').all())

const groups = computed(() => SECTIONS
  .map(s => ({ ...s, pages: (guides.value ?? []).filter(g => g.section === s.id) }))
  .filter(s => s.pages.length))

const route = useRoute()
const isCurrent = (path: string) => route.path.replace(/\/$/, '') === path
</script>

<template>
  <nav aria-label="Guides">
    <details class="nav-fold">
      <summary>All guides</summary>
      <DocsNavList :groups="groups" :is-current="isCurrent" />
    </details>
    <DocsNavList class="nav-full" :groups="groups" :is-current="isCurrent" />
  </nav>
</template>
