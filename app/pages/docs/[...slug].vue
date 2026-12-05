<script setup lang="ts">
const route = useRoute()
const path = computed(() => route.path.replace(/\/$/, ''))
const { data: doc } = await useAsyncData(`doc-${path.value}`, () => queryCollection('docs').path(path.value).first())
if (!doc.value) throw createError({ statusCode: 404, statusMessage: 'Page not found', fatal: true })
usePageMeta({ title: doc.value.title, description: doc.value.description })
</script>

<template>
  <main class="doc">
    <ContentRenderer v-if="doc" :value="doc" />
  </main>
</template>
