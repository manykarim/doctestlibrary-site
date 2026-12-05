<script setup lang="ts">
const { data: page } = await useAsyncData('community', () => queryCollection('pages').path('/community').first())
usePageMeta({ title: page.value?.title ?? 'Community', description: page.value?.description ?? '' })
</script>

<template>
  <article v-if="page" data-pagefind-body>
    <p class="eyebrow">
      Community
    </p>
    <h1>{{ page.title }}</h1>
    <ContentRenderer :value="page" class="prose" />
  </article>
</template>
