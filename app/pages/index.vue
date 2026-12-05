<script setup lang="ts">
import { resolveTokens } from '~/utils/tokens'

const { data: page } = await useAsyncData('landing', async () => {
  const doc = await queryCollection('landing').path('/').first()
  return doc ? resolveTokens(doc) : null
})
usePageMeta({
  title: 'DocTest',
  description: page.value?.description ?? 'DocTest is a Robot Framework library for visual and content testing.',
})
</script>

<template>
  <ContentRenderer v-if="page" :value="page" class="landing prose-wide" data-pagefind-body />
</template>

<style scoped>
.landing :deep(h2) { margin-top: var(--space-7); }
.landing :deep(.terminal-block),
.landing :deep(.code-plate) { max-width: 760px; }
</style>
