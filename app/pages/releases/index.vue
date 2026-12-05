<script setup lang="ts">
const { data: releases } = await useAsyncData('releases', () =>
  queryCollection('releases').select('version', 'date', 'path').all())
const byVersion = (a: string, b: string) => {
  const pa = a.split('.').map(Number)
  const pb = b.split('.').map(Number)
  return pb[0] - pa[0] || pb[1] - pa[1] || pb[2] - pa[2]
}
const sorted = computed(() => [...(releases.value ?? [])].sort((a, b) => byVersion(a.version, b.version)))

usePageMeta({
  title: 'Releases',
  description: 'Release notes of every DocTest release, the Robot Framework library for visual and content testing, newest first.',
})
</script>

<template>
  <div>
    <p class="eyebrow">
      Releases
    </p>
    <h1>Release notes</h1>
    <p class="doc-lede">
      DocTest is a Robot Framework library for visual and content testing.
      These are the notes of each release, imported from GitHub, newest first.
      Behavior changes are listed at the top of a release's notes.
    </p>
    <ul class="keyword-list">
      <li v-for="r in sorted" :key="r.version">
        <NuxtLink :to="r.path">DocTest {{ r.version }}</NuxtLink>
        <span>{{ r.date }}</span>
      </li>
    </ul>
  </div>
</template>
